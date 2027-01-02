// Builds the folder that is uploaded to nivx.org from site/.
// Usage: node scripts/build-site.mjs [output folder, default: out]
//
// site/index.template.html  page structure, with {{key}} placeholders
// site/content/{ar,en}.json the text of each language
// site/config.json          WhatsApp number (digits only, with country code), YouTube channel, social links
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = join(root, "site");
const out = join(root, process.argv[2] ?? "out");
const SITE_URL = "https://nivx.org";

const read = (...p) => readFileSync(join(site, ...p), "utf8");
const write = (path, text) => {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), text);
};
const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const config = JSON.parse(read("config.json"));
const content = { ar: JSON.parse(read("content", "ar.json")), en: JSON.parse(read("content", "en.json")) };
const whatsapp = String(config.whatsapp ?? "");
if (whatsapp && !/^[1-9]\d{7,14}$/.test(whatsapp)) {
  throw new Error("site/config.json: whatsapp must be digits only, with the country code and no + or leading 0");
}

const youtube = String(config.youtube ?? "");
if (youtube && !/^https:\/\/(www\.)?youtube\.com\//.test(youtube)) {
  throw new Error("site/config.json: youtube must be a full https://www.youtube.com/ link");
}
const profiles = [youtube, ...config.social].filter(Boolean);

const numbered = (t, prefix, count) =>
  Array.from({ length: count }, (_, i) => ({ name: t[`${prefix}${i + 1}`], text: t[`${prefix}${i + 1}d`] }));

function jsonLd(lang, t) {
  const url = `${SITE_URL}/${lang}/`;
  const org = { "@id": `${SITE_URL}/#organization` };
  const graph = [
    {
      "@type": "Organization",
      ...org,
      name: "NIVX",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/assets/img/apple-touch-icon.png`,
      description: t.q1a,
      areaServed: ["Syria", "Arab world"],
      knowsLanguage: ["ar", "en"],
      knowsAbout: ["Python", "Telegram bots", "Web development", "Mobile apps", "ESP32", "REST APIs"],
      ...(profiles.length && { sameAs: profiles }),
      ...(whatsapp && {
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: `+${whatsapp}`,
          url: `https://wa.me/${whatsapp}`,
          availableLanguage: ["ar", "en"],
        },
      }),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: t.s_h,
        itemListElement: numbered(t, "s", 6).map((s) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: s.name, description: s.text, provider: org },
        })),
      },
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: "NIVX", url: `${SITE_URL}/`, inLanguage: ["ar", "en"], publisher: org },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: t.m_title,
      description: t.m_desc,
      inLanguage: lang,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: org,
      primaryImageOfPage: `${SITE_URL}/assets/img/og-${lang}.jpg`,
    },
    {
      "@type": "ItemList",
      name: t.a_h,
      itemListElement: numbered(t, "t", 4).map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Course",
          name: c.name,
          description: c.text,
          inLanguage: "ar",
          educationalLevel: [t.lv1, t.lv2, t.lv2, t.lv3][i],
          url: `${url}#academy`,
          provider: org,
        },
      })),
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      inLanguage: lang,
      mainEntity: Array.from({ length: 9 }, (_, i) => ({
        "@type": "Question",
        name: t[`q${i + 1}`],
        acceptedAnswer: { "@type": "Answer", text: t[`q${i + 1}a`] },
      })),
    },
  ];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

// The server sends no cache lifetime, so a changed file needs a changed address.
const versioned = (html) =>
  html.replace(/(src|href|data-scene)="(\/assets\/[^"]+\.(?:css|js))"/g, (_, attr, path) => {
    const hash = createHash("sha256").update(readFileSync(join(site, path))).digest("hex").slice(0, 8);
    return `${attr}="${path}?v=${hash}"`;
  });

function page(lang) {
  const t = content[lang];
  const wa = (text) => `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
  const vars = {
    lang,
    dir: lang === "ar" ? "rtl" : "ltr",
    other: lang === "ar" ? "en" : "ar",
    url: `${SITE_URL}/${lang}/`,
    oglocale: lang === "ar" ? "ar_SY" : "en_US",
    font: lang === "ar" ? "arabic" : "latin",
    year: String(new Date().getUTCFullYear()),
    wa: whatsapp,
    formnote: whatsapp ? "" : `<p class="off">${escapeHtml(t.w_off)}</p>\n`,
    wabtn: whatsapp
      ? `<a class="wa" href="${escapeHtml(wa(t.w_hello))}" target="_blank" rel="noopener" aria-label="${escapeHtml(t.w_btn)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8.3 18.9z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.800-2.300-1.200-1 .9a6 6 0 0 1-2.100-2.100l.9-1-1.200-2.300z"/></svg></a>\n`
      : "",
    courses: youtube
      ? `<a class="btn" href="${escapeHtml(youtube)}" target="_blank" rel="noopener">${escapeHtml(t.yt_x)}</a>`
      : `<a class="btn" href="#contact" data-need="2" data-about="${escapeHtml(t.e1)}">${escapeHtml(t.e1x)}</a>`,
    jsonld: jsonLd(lang, t),
  };
  const html = read("index.template.html").replace(/\{\{(@?)(\w+)\}\}/g, (whole, special, key) => {
    const value = special ? vars[key] : t[key];
    if (value === undefined) throw new Error(`No value for ${whole} (${lang})`);
    return special ? value : escapeHtml(value);
  });
  return versioned(html);
}

const redirect = (to) =>
  `<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>NIVX</title><link rel="canonical" href="${SITE_URL}${to.split("#")[0]}"><meta http-equiv="refresh" content="0;url=${to}"></head><body><a href="${to}">NIVX</a></body></html>\n`;

function llmsTxt() {
  const t = content.en;
  const list = (items) => items.map((s) => `- ${s.name}: ${s.text}`).join("\n");
  return `# NIVX

> ${t.q1a}

${content.ar.q1a}

## Pages

- [العربية](${SITE_URL}/ar/): ${content.ar.m_desc}
- [English](${SITE_URL}/en/): ${t.m_desc}

## Academy tracks (taught in Arabic)

${list(numbered(t, "t", 4))}

## Services

${list(numbered(t, "s", 6))}

## Products

- ${t.pr1} (${t.pr1_for}): ${t.pr1d}
- ${t.pr2} (${t.pr2_for}): ${t.pr2d}

## Questions

${Array.from({ length: 9 }, (_, i) => `### ${t[`q${i + 1}`]}\n\n${t[`q${i + 1}a`]}`).join("\n\n")}
`;
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(site, "assets"), join(out, "assets"), { recursive: true });
cpSync(join(root, "app", "favicon.ico"), join(out, "favicon.ico"));

// The server redirects / to /ar/.
write("index.html", page("ar"));
for (const lang of ["ar", "en"]) {
  write(`${lang}/index.html`, page(lang));
  write(`${lang}/intro.html`, redirect("/intro.html"));
  // Pages of the previous Next.js site lead to the matching section.
  for (const [old, hash] of Object.entries({
    academy: "#academy", services: "#services", products: "#products", process: "#process",
    contact: "#contact", about: "#faq", capabilities: "#services",
  })) write(`${lang}/${old}/index.html`, redirect(`/${lang}/${hash}`));
}
write("intro.html", read("intro.html"));
write("404.html", redirect("/ar/").replace("<title>NIVX", "<title>404 | NIVX"));

write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const alternates = [["ar", "ar"], ["en", "en"], ["x-default", "ar"]]
  .map(([hl, l]) => `    <xhtml:link rel="alternate" hreflang="${hl}" href="${SITE_URL}/${l}/"/>`).join("\n");
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${["ar", "en"].map((l) => `  <url>\n    <loc>${SITE_URL}/${l}/</loc>\n${alternates}\n  </url>`).join("\n")}
</urlset>
`);
write("llms.txt", llmsTxt());

for (const file of ["assets/img/og-ar.jpg", "assets/img/og-en.jpg", "assets/img/apple-touch-icon.png"]) {
  if (!existsSync(join(out, file))) throw new Error(`Missing ${file}`);
}
console.log(`Built ${out}${whatsapp ? "" : " (no WhatsApp number in site/config.json: the contact form is off)"}`);
