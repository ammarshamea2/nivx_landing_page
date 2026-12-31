#!/usr/bin/env bash
# Builds the folder that is uploaded to nivx.org from the static site in site/.
# Usage: scripts/assemble-site.sh [output folder, default: out]
set -euo pipefail
cd "$(dirname "$0")/.."
out="${1:-out}"
rm -rf "$out"
mkdir -p "$out/ar" "$out/en"

# The server redirects / to /ar/, so the site is served from there unchanged.
cp -r site/. "$out/ar/"
# /ar without the slash is served too, where relative paths resolve from the root.
cp -r site/. "$out/"
cp app/favicon.ico "$out/favicon.ico"

# /en/ is the same site opened in English, through the site's own saved choice.
cp -r site/. "$out/en/"
sed -i "s#<script src=\"assets/js/main.js\"></script>#<script>try{localStorage.setItem('nivx-lang','en')}catch(e){}</script>\n&#" "$out/en/index.html"
grep -q "'nivx-lang','en'" "$out/en/index.html"

# Pages of the previous Next.js site now lead to the matching section.
stub() {
  mkdir -p "$out/$1"
  printf '<!DOCTYPE html>\n<html><head><meta charset="utf-8"><title>NIVX</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=%s"></head><body><a href="%s">NIVX</a></body></html>\n' "$2" "$2" > "$out/$1/index.html"
}
for l in ar en; do
  stub "$l/academy" "/$l/#academy"
  stub "$l/services" "/$l/#services"
  stub "$l/products" "/$l/#services"
  stub "$l/process" "/$l/#process"
  stub "$l/contact" "/$l/#contact"
  stub "$l/about" "/$l/"
  stub "$l/capabilities" "/$l/"
done
printf '<!DOCTYPE html>\n<html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>404 | NIVX</title></head><body><p>الصفحة غير موجودة</p><a href="/ar/">NIVX</a></body></html>\n' > "$out/404.html"
