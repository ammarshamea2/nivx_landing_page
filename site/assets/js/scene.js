/* NIVX website: the Three.js world behind the page. Loaded by main.js after three.min.js. */
{
const html=document.documentElement,$=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
try{
  const T=THREE,cv=$('#gl');
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  R.setClearColor(0x000000,0);R.outputEncoding=T.sRGBEncoding;
  const scene=new T.Scene();scene.fog=new T.FogExp2(0x050507,.045);
  const cam=new T.PerspectiveCamera(45,1,.1,100);cam.position.set(0,0,8);
  scene.add(new T.AmbientLight(0xffffff,.55));
  const dl=new T.DirectionalLight(0xffffff,.95);dl.position.set(3,4,6);scene.add(dl);
  const pl=new T.PointLight(0xe5262e,2.4,30);pl.position.set(-4,-2,4);scene.add(pl);

  // the NIVX mark, extruded from the same outline as the flat logo
  const U=p=>new T.Vector2((p[0]-298.5)/100,-(p[1]-355.5)/100);
  const shape=pts=>new T.Shape(pts.map(U));
  const D=.7,solid=(sh,mat)=>{const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}),mat);m.position.z=-D/2;return m};
  const mW=new T.MeshStandardMaterial({color:0xf4f4f6,metalness:.25,roughness:.42});
  const mK=new T.MeshStandardMaterial({color:0x09090c,metalness:.7,roughness:.35});
  const mR=new T.MeshBasicMaterial({color:0xe5262e});
  const outer=[[250,361],[399,361],[597,541],[597,711]],inner=[[266.8,368],[396.3,368],[590,544.1],[590,694]];
  const ring=shape(outer);ring.holes.push(new T.Path(inner.map(U)));
  const logo=new T.Group();
  logo.add(solid(shape([[0,9.4],[0,404],[180,577],[180,457],[98,371],[98,223],[250,361],[388.6,361]]),mW));
  logo.add(solid(shape([[456,97],[456,212],[511,273],[511,463],[597,541],[597,230]]),mW));
  logo.add(solid(shape([[0,0],[399,361],[388.6,361],[0,9.4]]),mR));
  logo.add(solid(ring,mR));
  logo.add(solid(shape(inner),mK));
  const gc=document.createElement('canvas');gc.width=gc.height=256;
  const gx=gc.getContext('2d'),gg=gx.createRadialGradient(128,128,0,128,128,128);
  gg.addColorStop(0,'rgba(229,38,46,.55)');gg.addColorStop(.5,'rgba(229,38,46,.14)');gg.addColorStop(1,'rgba(229,38,46,0)');
  gx.fillStyle=gg;gx.fillRect(0,0,256,256);
  const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(gc),blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
  glow.scale.set(17,17,1);glow.position.z=-2;
  const hero=new T.Group();hero.add(glow);hero.add(logo);scene.add(hero);

  // floating binary digits
  const small=innerWidth<860;
  const digit=ch=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.font='bold 50px monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(ch,32,35);return new T.CanvasTexture(c)};
  const dust=(n,color,size,op,ch)=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*26;a[i*3+1]=5-Math.random()*32;a[i*3+2]=-11+Math.random()*14}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));
    const p=new T.Points(g,new T.PointsMaterial({color,size,map:digit(ch),transparent:true,opacity:op,depthWrite:false}));scene.add(p);return p};
  const d1=dust(small?240:480,0xff4d55,.17,.6,'1'),d2=dust(small?200:420,0xffffff,.15,.38,'0');

  // floor grid
  const grid=new T.GridHelper(90,90,0xe5262e,0x1d1d26);grid.material.transparent=true;grid.material.opacity=.38;scene.add(grid);

  // code symbols, extruded in 3D, that drift past as the page scrolls
  const stroke=(pts,w)=>{const L=[],Rr=[],n=pts.length;
    for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[Math.min(n-1,i+1)];
      let ax=b[0]-a[0],ay=b[1]-a[1],bx=c[0]-b[0],by=c[1]-b[1];
      if(i===0){ax=bx;ay=by}if(i===n-1){bx=ax;by=ay}
      const la=Math.hypot(ax,ay),lb=Math.hypot(bx,by);ax/=la;ay/=la;bx/=lb;by/=lb;
      let nx=-(ay+by),ny=ax+bx;const nl=Math.hypot(nx,ny);nx/=nl;ny/=nl;
      const k=(w/2)/(nx*-ay+ny*ax);
      L.push([b[0]+nx*k,b[1]+ny*k]);Rr.push([b[0]-nx*k,b[1]-ny*k])}
    return L.concat(Rr.reverse())};
  const mD=new T.MeshStandardMaterial({color:0x15151c,metalness:.6,roughness:.4});
  const mE=new T.LineBasicMaterial({color:0xff4d55,transparent:true,opacity:.8});
  const glyph=(pts,w,red,x,y)=>{const g=new T.ExtrudeGeometry(new T.Shape(stroke(pts,w).map(q=>new T.Vector2(q[0],q[1]))),{depth:.3,bevelEnabled:false});
    const o=new T.Group();o.add(new T.Mesh(g,red?mR:mD));if(!red)o.add(new T.LineSegments(new T.EdgesGeometry(g),mE));o.position.set(x||0,y||0,-.15);return o};
  const flip=pts=>pts.map(q=>[-q[0],q[1]]);
  const LT=[[.38,.62],[-.3,0],[.38,-.62]],GT=flip(LT),LB=[[.42,1],[.08,1],[.08,.22],[-.2,0],[.08,-.22],[.08,-1],[.42,-1]],BAR=[[-.42,0],[.42,0]];
  const sym=(parts,y,sx)=>{const o=new T.Group();parts.forEach(q=>o.add(q));o.position.set(sx,y,-2.5);o.userData={sx,y};scene.add(o);return o};
  const box=(w,h,x,y)=>{const m=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,.3)),mE);m.position.set(x,y,0);return m};
  const cube=new T.Mesh(new T.BoxGeometry(.3,.3,.3),mR);
  const dot=new T.Mesh(new T.BoxGeometry(.14,.14,.3),mR);dot.position.set(-1.22,.8,0);
  const fl=[
    sym([glyph(LT,.2,false,-1.15),glyph([[.22,.8],[-.22,-.8]],.2,true),glyph(GT,.2,false,1.15)],-4.5,1),            // </>
    sym([glyph(LB,.18,false,-.75),cube,glyph(flip(LB),.18,false,.75)],-8,-1),                                       // { }
    sym([box(3,2,0,0),box(3,.4,0,.8),dot,glyph([[-.2,.36],[.18,0],[-.2,-.36]],.14,false,-.95,-.2),glyph([[-.32,0],[.32,0]],.14,true,-.2,-.56)],-11.5,1), // terminal >_
    sym([glyph(BAR,.18,false,-.7,.24),glyph(BAR,.18,false,-.7,-.24),glyph(GT,.2,true,.55)],-15,-1)                   // =>
  ];
  // a git branch graph beside the process steps
  const globe=new T.Group();
  const ln=(pts,color,op)=>new T.Line(new T.BufferGeometry().setFromPoints(pts.map(q=>new T.Vector3(q[0],q[1],0))),new T.LineBasicMaterial({color,transparent:true,opacity:op}));
  const node=(x,y,red)=>{const m=new T.Mesh(new T.IcosahedronGeometry(.17,1),red?mR:mW);m.position.set(x,y,0);return m};
  globe.add(ln([[0,-2.7],[0,2.7]],0xf4f4f6,.7),ln([[0,-1.35],[1.35,-.5],[1.35,.5],[0,1.35]],0xe5262e,1),ln([[0,0],[-1.35,.85],[-1.35,2.1]],0xe5262e,1));
  [-2.7,-1.35,0,1.35,2.7].forEach(y=>globe.add(node(0,y,false)));
  [[1.35,-.5],[1.35,.5],[-1.35,.85],[-1.35,2.1]].forEach(q=>globe.add(node(q[0],q[1],true)));
  globe.position.z=-3.5;scene.add(globe);

  // Each symbol sits in the empty space beside a heading and never over text.
  // It is scaled to that space, and left out when there is not enough of it.
  const SYM=[...fl,globe],SIZE=[[3.6,2],[2.6,2.2],[3.3,2.3],[2.9,1.6],[3.2,5.8]],HALF=Math.tan(cam.fov*Math.PI/360);
  let slots=[];
  function measure(){
    const rtl=html.dir==='rtl',vw=innerWidth;
    slots=[...document.querySelectorAll('[data-fx]')].map(el=>{
      const wrap=el.closest('.wrap'),w=wrap.getBoundingClientRect(),box=document.createRange();
      const lead=el.nextElementSibling&&el.nextElementSibling.matches('.lead')?el.nextElementSibling:el;
      box.setStartBefore(el);box.setEndAfter(lead);
      const text=el.matches('h2')?[el,lead].flatMap(n=>{const r=document.createRange();r.selectNodeContents(n);return[...r.getClientRects()]}):[el.getBoundingClientRect()];
      const from=rtl?w.left+20:Math.max(...text.map(r=>r.right))+40,to=rtl?Math.min(...text.map(r=>r.left))-40:w.right-20;
      const r=box.getBoundingClientRect();
      return{i:+el.dataset.fx,x:(from+to)/2,free:to-from,y:r.top+scrollY+r.height/2,h:r.height,show:vw>960&&to-from>190};
    });
  }
  measure();addEventListener('load',measure);if(document.fonts)document.fonts.ready.then(measure);
  new ResizeObserver(measure).observe(document.body);

  let tx=0,ty=0,mx=0,my=0;
  addEventListener('pointermove',e=>{tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1},{passive:true});
  const fit=()=>{const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,w<860?1.5:2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  fit();addEventListener('resize',()=>{fit();measure()});
  html.classList.add('gl');
  const clock=new T.Clock();let k=0;
  const frame=()=>{
    requestAnimationFrame(frame);
    if(document.hidden)return;
    const t=reduce?0:clock.getElapsedTime(),vh=innerHeight,sy=window.scrollY||0;
    const p=Math.min(1,sy/Math.max(1,html.scrollHeight-vh)),h=Math.min(1.4,sy/vh);
    const mob=innerWidth<860,side=html.dir==='rtl'?-1:1,s=mob?.25:.47;
    mx+=(tx-mx)*.05;my+=(ty-my)*.05;
    hero.position.x+=((mob?0:side*2.9)-hero.position.x)*.06;
    hero.position.y=(mob?1.5:.1)+h*6.5+Math.sin(t*.8)*.08;
    hero.scale.setScalar(s*(.5+.5*k));
    logo.rotation.y=(1-k)*-2.8+Math.sin(t*.5)*.3+mx*.45+h*1.3;
    logo.rotation.x=my*-.22+Math.sin(t*.4)*.05;
    cam.position.y=-p*20;cam.position.x=mx*.25;
    grid.position.y=cam.position.y-3.4;grid.position.z=(p*28)%1;
    d1.rotation.y=t*.012;d2.rotation.y=-t*.008;
    k+=(1-k)*(reduce?1:.035);
    SYM.forEach(m=>{m.visible=false});
    for(const q of slots){
      const m=SYM[q.i],y=q.y-sy;if(!q.show||y<-vh*.6||y>vh*1.6)continue;
      const unit=2*HALF*(cam.position.z-m.position.z)/vh,size=SIZE[q.i];
      m.visible=true;
      m.scale.setScalar(Math.min(1.15,q.free*.82*unit/size[0],Math.max(q.h,230)*unit/size[1]));
      m.position.x=cam.position.x+(q.x-innerWidth/2)*unit;
      m.position.y=cam.position.y+(vh/2-y)*unit+Math.sin(t*.6+q.i)*.08;
      m.rotation.y=Math.sin(t*.5+q.i*1.7)*.5;m.rotation.x=q.i<4?Math.sin(t*.35+q.i)*.15:0;
    }
    R.render(scene,cam);
  };
  frame();
}catch(err){html.classList.remove('gl')}
}
