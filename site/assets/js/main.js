/* NIVX website: menu, service tabs, contact form, scroll motion (GSAP) */
{
const html=document.documentElement,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const G=window.gsap,ST=window.ScrollTrigger,anim=!!G&&!reduce;

/* ---------- mobile menu ---------- */
const burger=$('#burger'),menu=$('#menu');
function setMenu(open){
  menu.classList.toggle('open',open);
  burger.setAttribute('aria-expanded',open);
  burger.setAttribute('aria-label',open?burger.dataset.close:burger.dataset.open);
}
burger.addEventListener('click',()=>setMenu(burger.getAttribute('aria-expanded')!=='true'));
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('click',e=>{if(!e.target.closest('.nav'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);burger.focus()}});

/* ---------- service tabs ---------- */
const tabs=$$('.tab');
function pick(i,focus){
  tabs.forEach((t,n)=>{const on=n===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;$('#'+t.getAttribute('aria-controls')).hidden=!on});
  if(focus)tabs[i].focus();
  if(anim)G.fromTo($$('#pan'+(i+1)+'>*'),{opacity:0,y:18},{opacity:1,y:0,duration:.5,stagger:.06,ease:'power3.out',overwrite:true});
}
tabs.forEach((t,i)=>{
  t.addEventListener('click',()=>pick(i));
  t.addEventListener('keydown',e=>{
    const back=html.dir==='rtl'?'ArrowRight':'ArrowLeft',next=html.dir==='rtl'?'ArrowLeft':'ArrowRight',n=tabs.length;
    const to=e.key===next||e.key==='ArrowDown'?(i+1)%n:e.key===back||e.key==='ArrowUp'?(i+n-1)%n:e.key==='Home'?0:e.key==='End'?n-1:-1;
    if(to>=0){e.preventDefault();pick(to,true)}
  });
});

/* ---------- contact form: opens WhatsApp with the message written ---------- */
const form=$('#form'),note=$('#fnote'),el=form.elements;
let about='';
$$('[data-need]').forEach(a=>a.addEventListener('click',()=>{el.need.selectedIndex=a.dataset.need-1;about=a.dataset.about}));
el.need.addEventListener('change',()=>{about=''});
form.addEventListener('submit',e=>{
  e.preventDefault();
  const d=form.dataset;
  if(!d.wa){note.textContent=d.off;return}
  const bad=[el.name,el.msg].filter(x=>{const empty=!x.value.trim();x.setAttribute('aria-invalid',empty);return empty});
  if(bad.length){note.textContent=d.bad;bad[0].focus();return}
  const label=x=>x.closest('label').querySelector('span').textContent;
  const text=[d.hello,label(el.name)+': '+el.name.value.trim(),el.reach.value.trim()&&label(el.reach)+': '+el.reach.value.trim(),
    label(el.need)+' '+el.need.value+(about?' ('+about+')':''),label(el.msg)+': '+el.msg.value.trim()].filter(Boolean).join('\n');
  const url='https://wa.me/'+d.wa+'?text='+encodeURIComponent(text),again=document.createElement('a');
  window.open(url,'_blank','noopener');
  again.href=url;again.target='_blank';again.rel='noopener';again.textContent=d.again;
  note.replaceChildren(d.sent+' ',again);
});

/* ---------- sections fade in when reached, or at once when jumped past ---------- */
if(!reduce&&window.IntersectionObserver){
  html.classList.add('mo');
  const io=new IntersectionObserver(list=>list.forEach(e=>{
    if(e.isIntersecting||e.boundingClientRect.top<0){e.target.classList.add('in');io.unobserve(e.target)}
  }),{rootMargin:'0px 0px -6% 0px'});
  $$('.rv').forEach(x=>io.observe(x));
}

/* ---------- the floating WhatsApp button steps aside for the contact form ---------- */
const wa=$('.wa');
if(wa&&window.IntersectionObserver)new IntersectionObserver(l=>wa.classList.toggle('off-screen',l[0].isIntersecting)).observe(form);

/* ---------- GSAP: scroll motion ---------- */
try{if(anim){
  if(ST)G.registerPlugin(ST);
  if(ST){
    G.utils.toArray('.ghost').forEach(g=>G.fromTo(g,{xPercent:-10},{xPercent:6,ease:'none',scrollTrigger:{trigger:g.parentElement,start:'top bottom',end:'bottom top',scrub:true}}));
    G.fromTo('.pline',{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:'.proc',start:'top 75%',end:'bottom 55%',scrub:true}});
    G.set('.cl',{opacity:0,x:-14});G.set('.msg',{opacity:0,y:14,scale:.94});
    G.timeline({scrollTrigger:{trigger:'.stage',start:'top 78%',once:true}})
     .to('.cl',{opacity:1,x:0,duration:.35,stagger:.15})
     .to('.msg',{opacity:1,y:0,scale:1,duration:.45,stagger:.55,ease:'back.out(1.6)'},'+=0.25');
  }
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    $$('.tilt').forEach(c=>{
      c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;G.to(c,{rotationY:x*12,rotationX:-y*12,transformPerspective:800,duration:.4,ease:'power2.out'})});
      c.addEventListener('pointerleave',()=>G.to(c,{rotationY:0,rotationX:0,duration:.7,ease:'power3.out'}));
    });
    $$('.mag').forEach(b=>{
      const qx=G.quickTo(b,'x',{duration:.4,ease:'power3'}),qy=G.quickTo(b,'y',{duration:.4,ease:'power3'});
      b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();qx((e.clientX-r.left-r.width/2)*.25);qy((e.clientY-r.top-r.height/2)*.35)});
      b.addEventListener('pointerleave',()=>{qx(0);qy(0)});
    });
  }
}}catch(err){$$('.cl,.msg').forEach(x=>x.removeAttribute('style'))}

/* ---------- 3D scene: loaded after the page, skipped on slow or data-saving connections ---------- */
const net=navigator.connection||{};
if(!net.saveData&&!/2g|3g/.test(net.effectiveType||'')){
  const add=(src,next)=>{const s=document.createElement('script');s.src=src;if(next)s.onload=next;document.head.append(s)};
  const go=()=>add('/assets/vendor/three.min.js',()=>add(html.dataset.scene));
  const idle=()=>window.requestIdleCallback?requestIdleCallback(go,{timeout:1500}):setTimeout(go,300);
  if(document.readyState==='complete')idle();else addEventListener('load',idle);
}
}
