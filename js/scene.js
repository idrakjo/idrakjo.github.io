/* مشهد إدراك ثلاثي الأبعاد
   ست محطات على دائرة والكاميرا تدور حولها مع تمرير الصفحة
   0 الكتاب والعين (الشعار)  1 الهدية  2 الدماغ  3 النقود  4 الدوسية  5 ورقة الامتحان
   الصفحة تخبر المشهد أين يقف عبر window.IDRAK  ولا يعرف المشهد شيئاً عن الروابط */
(function(){
const S = window.IDRAK, T3 = window.THREE, canvas = document.getElementById("stage");
if(!T3 || !canvas) return;
let renderer;
try{ renderer = new T3.WebGLRenderer({canvas, antialias:true, powerPreference:"high-performance"}); }catch(e){ return; }

const NIGHT = 0x081433, NAVY = 0x1C3F94, NAVYD = 0x0F2557, ORANGE = 0xF28A1E, CREAM = 0xFFF3E0;
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const RADIUS = 7.5, STEP = Math.PI/3;
renderer.toneMapping = T3.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T3.PCFSoftShadowMap;

const scene = new T3.Scene();
scene.background = new T3.Color(NIGHT);
scene.fog = new T3.Fog(NIGHT, 9, 24);
const cam = new T3.PerspectiveCamera(32, 1, .1, 60);

/* إضاءة محيطة تعطي المعادن انعكاساً دافئاً */
(function(){
  const s = new T3.Scene(); s.background = new T3.Color(0x0a1738);
  const panel = (c,k,x,y,z,w,h) => { const m = new T3.Mesh(new T3.PlaneGeometry(w,h), new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(k), side:T3.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m); };
  panel(0xffd9a8,7,0,6,2,5,3); panel(ORANGE,5,-6,1.5,-2,2,5); panel(0x5b83ff,3,6,2,-2,2,5); panel(0xffffff,3,2,2,7,3,2);
  const p = new T3.PMREMGenerator(renderer); scene.environment = p.fromScene(s,.03).texture; p.dispose();
})();

const std = (color, rough=.6, metal=0, extra) => new T3.MeshStandardMaterial(Object.assign({color, roughness:rough, metalness:metal, envMapIntensity:.55}, extra));
const mesh = (g, m, x=0, y=0, z=0) => { const o = new T3.Mesh(g,m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = true; return o; };
const canvasTex = (w,h,draw) => { const c = document.createElement("canvas"); c.width=w; c.height=h; const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; t.redraw = d => { (d||draw)(c.getContext("2d"),w,h); t.needsUpdate = true; }; t.redraw(); return t; };
const glowTex = canvasTex(128,128,(g,w)=>{ const r = g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); r.addColorStop(0,"rgba(255,190,110,1)"); r.addColorStop(.35,"rgba(242,138,30,.42)"); r.addColorStop(1,"rgba(242,138,30,0)"); g.fillStyle=r; g.fillRect(0,0,w,w); });
const glow = (s,o) => { const m = new T3.Sprite(new T3.SpriteMaterial({map:glowTex, blending:T3.AdditiveBlending, transparent:true, opacity:o, depthWrite:false, fog:false})); m.scale.setScalar(s); return m; };

/* الأرض */
const floor = mesh(new T3.CircleGeometry(40,64), std(0x0b1a44,.5,.25)); floor.rotation.x = -Math.PI/2; floor.castShadow = false; scene.add(floor);

const stations = [];
function station(i, plinth=1.95){
  const g = new T3.Group(), a = i*STEP;
  g.position.set(Math.sin(a)*RADIUS, 0, Math.cos(a)*RADIUS); g.rotation.y = a;
  const top = mesh(new T3.CylinderGeometry(plinth,plinth+.06,.2,72), std(0x122a68,.38,.3),0,.1,0);
  const ring = mesh(new T3.TorusGeometry(plinth,.022,8,96), std(ORANGE,.25,.9,{envMapIntensity:1.3}),0,.2,0); ring.rotation.x = Math.PI/2;
  g.add(top,ring); scene.add(g); stations[i] = g;
  const inner = new T3.Group(); inner.position.y = .2; g.add(inner); return inner;
}

/* ---------- 0 الكتاب والعين ---------- */
const book = station(0,2.15), eye = new T3.Group();
const pageY = x => { const u = Math.min(1,Math.max(0,x/1.6)); return .1 + .34*Math.pow(Math.sin(Math.PI*Math.pow(u,.55)),.9)*(1-.45*u) + .06*(1-u); };
const pageTex = flip => canvasTex(512,704,(g,w,h)=>{
  g.fillStyle="#FFF8EC"; g.fillRect(0,0,w,h);
  g.fillStyle="#1C3F94"; g.fillRect(flip?60:200,64,252,26);
  g.fillStyle="#F28A1E"; g.fillRect(flip?60:372,104,80,8);
  g.fillStyle="rgba(38,50,74,.42)";
  for(let y=150,i=0;y<h-70;y+=27,i++){ if(i>6&&i<12&&flip) continue; const cut = i%5===4 ? 170 : (i*37)%46; g.fillRect(60+cut,y,w-120-cut,7); }
  if(flip){ g.strokeStyle="#F28A1E"; g.lineWidth=9; g.beginPath(); g.arc(w/2,390,46,0,7); g.stroke(); g.fillStyle="#1C3F94"; g.beginPath(); g.arc(w/2,390,18,0,7); g.fill(); }
});
function leaf(side){
  const g = new T3.PlaneGeometry(1.6,2.2,28,1); g.rotateX(-Math.PI/2); g.translate(.8,0,0);
  const p = g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i); p.setY(i,pageY(x)); p.setX(i,x*side); }
  if(side<0){ const u=g.attributes.uv; for(let i=0;i<u.count;i++) u.setX(i,1-u.getX(i)); }
  g.computeVertexNormals();
  return mesh(g, std(0xffffff,.85,0,{map:pageTex(side<0), side:T3.DoubleSide}));
}
function pageBlock(side){
  const s = new T3.Shape(); s.moveTo(0,0); for(let i=0;i<=24;i++) s.lineTo(1.6*i/24*side, pageY(1.6*i/24)-.006); s.lineTo(1.6*side,0); s.closePath();
  const g = new T3.ExtrudeGeometry(s,{depth:2.18,bevelEnabled:false,curveSegments:1}); g.translate(0,0,-1.09);
  return mesh(g, std(0xEFE0C8,.9,0,{side:T3.DoubleSide}));
}
book.add(leaf(1),leaf(-1),pageBlock(1),pageBlock(-1), mesh(new T3.BoxGeometry(3.4,.06,2.4), std(NAVY,.45,.1),0,.02,0));
const ribbon = mesh(new T3.BoxGeometry(.1,.012,.7), std(ORANGE,.5),.12,.05,1.45); ribbon.rotation.x=.08; book.add(ribbon);
/* صفحة تنقلب */
const flipGeo = new T3.PlaneGeometry(1.52,2.12,22,1); flipGeo.rotateX(-Math.PI/2); flipGeo.translate(.76,0,0);
const flipBase = flipGeo.attributes.position.array.slice(), flipMesh = mesh(flipGeo, std(0xFFF8EC,.85,0,{side:T3.DoubleSide})); book.add(flipMesh);
function turnPage(k){
  const p = flipGeo.attributes.position, a = Math.PI*k, bend = Math.sin(a)*.75;
  for(let i=0;i<p.count;i++){ const r = flipBase[i*3], th = a - bend*(1-r/1.52)*.9 + bend*.25; const x = Math.cos(th)*r, lift = pageY(Math.abs(x))+.012; p.setX(i,x); p.setY(i, Math.max(lift, Math.sin(th)*r+.16)); }
  p.needsUpdate = true; flipGeo.computeVertexNormals();
}
/* العين */
const orb = mesh(new T3.SphereGeometry(.42,48,32), std(ORANGE,.22,.05,{emissive:ORANGE, emissiveIntensity:.5, envMapIntensity:1}));
const spark = mesh(new T3.SphereGeometry(.115,24,16), new T3.MeshBasicMaterial({color:0xffffff}),.17,.17,.34); spark.castShadow=false;
const arch = mesh(new T3.TubeGeometry(new T3.QuadraticBezierCurve3(new T3.Vector3(-1.28,-.22,0),new T3.Vector3(0,1.42,0),new T3.Vector3(1.28,-.22,0)),48,.135,18), std(CREAM,.35,.05));
const capG = new T3.SphereGeometry(.135,18,12); arch.add(new T3.Mesh(capG,arch.material),new T3.Mesh(capG,arch.material)); arch.children[0].position.set(-1.28,-.22,0); arch.children[1].position.set(1.28,-.22,0);
const orbGlow = glow(3,.75); orbGlow.position.z = -.2;
eye.add(orb,spark,arch,orbGlow); eye.position.set(0,1.45,0); book.add(eye);
const orbLight = new T3.PointLight(0xffa040,9,7,1.8); eye.add(orbLight); orbLight.position.y=-.1;

/* ---------- 1 الهدية ---------- */
const gift = station(1), lid = new T3.Group();
{ const b = std(NAVY,.42,.12), r = std(ORANGE,.35,.25);
  const W=1.7,H=1.15; const wall=(w,d,x,z)=>gift.add(mesh(new T3.BoxGeometry(w,H,d),b,x,H/2,z));
  wall(W,.06,0,W/2-.03); wall(W,.06,0,-W/2+.03); wall(.06,W,W/2-.03,0); wall(.06,W,-W/2+.03,0);
  gift.add(mesh(new T3.BoxGeometry(.3,H+.005,W+.03),r,0,H/2,0).translateY(0));
  gift.children.pop();
  [[.3,.02,0,W/2+.005],[.3,.02,0,-W/2-.005],[.02,.3,W/2+.005,0],[.02,.3,-W/2-.005,0]].forEach(([w,d,x,z])=>gift.add(mesh(new T3.BoxGeometry(w,H,d),r,x,H/2,z)));
  lid.add(mesh(new T3.BoxGeometry(W+.14,.26,W+.14),b,0,.13,0), mesh(new T3.BoxGeometry(.31,.275,W+.16),r,0,.134,0), mesh(new T3.BoxGeometry(W+.16,.275,.31),r,0,.135,0));
  [-1,1].forEach(s=>{ const t = mesh(new T3.TorusGeometry(.25,.075,14,36),r,.27*s,.45,0); t.scale.set(1.15,.8,1.3); t.rotation.z=.45*s; lid.add(t); });
  lid.add(mesh(new T3.SphereGeometry(.12,20,14),r,0,.36,0)); gift.add(lid); }
const giftGlow = glow(2.6,0); giftGlow.position.y=1.25; gift.add(giftGlow);
const giftStars = []; { const sh = new T3.Shape(); for(let i=0;i<10;i++){ const a=i*Math.PI/5, r=i%2?.055:.13; sh[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r); } sh.closePath();
  const g = new T3.ExtrudeGeometry(sh,{depth:.035,bevelEnabled:false}); for(let i=0;i<9;i++){ const m = mesh(g, std(i%3?0xFFB24D:CREAM,.3,.3,{emissive:ORANGE,emissiveIntensity:.35})); m.userData={a:i*2.4,r:.25+.55*((i*7)%9)/9,h:.6+1.0*((i*5)%9)/9}; giftStars.push(m); gift.add(m); } }

/* ---------- 2 الدماغ ---------- */
const brainStage = station(2), brain = new T3.Group();
{ const hash=(x,y,z)=>{ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); };
  const sm=t=>t*t*(3-2*t), mix=(a,b,t)=>a+(b-a)*t;
  const noise=(x,y,z)=>{ const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),u=sm(x-X),v=sm(y-Y),w=sm(z-Z);
    return mix(mix(mix(hash(X,Y,Z),hash(X+1,Y,Z),u),mix(hash(X,Y+1,Z),hash(X+1,Y+1,Z),u),v),mix(mix(hash(X,Y,Z+1),hash(X+1,Y,Z+1),u),mix(hash(X,Y+1,Z+1),hash(X+1,Y+1,Z+1),u),v),w); };
  const mat = std(0xffffff,.42,0,{vertexColors:true, envMapIntensity:.8});
  const hi = new T3.Color(0xFFB877), lo = new T3.Color(0x9A3F0C), c = new T3.Color();
  const hemi = side => { const g = new T3.SphereGeometry(1,150,110), p=g.attributes.position, col=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++){ let x=p.getX(i),y=p.getY(i),z=p.getZ(i); const f=3.1, ox=side*9;
      const wx=noise(x*2+ox,y*2,z*2)*1.5, wy=noise(x*2,y*2+7,z*2+ox)*1.5;
      const n=noise(x*f+wx+ox+20,y*f+wy+20,z*f+20), ridge=Math.min(1,Math.abs(n-.5)*5.2), d=Math.sqrt(ridge);
      const r=.9+.12*d; c.copy(lo).lerp(hi,Math.min(1,d*1.05)); col.set([c.r,c.g,c.b],i*3);
      let X=x*.62*r, Y=y*.8*r, Z=z*1.12*r; if(X*side<0) X*=.18; if(Y<0) Y*=.72; if(Z<0) Y-=.05*Z*Z;
      p.setXYZ(i,X+side*.07,Y,Z); }
    /* التحام خط الخياطة */
    g.setAttribute("color",new T3.BufferAttribute(col,3)); g.computeVertexNormals();
    const nn=g.attributes.normal, W=151; for(let r=0;r<=110;r++){ const a=r*W,b=a+150; const vx=nn.getX(a)+nn.getX(b),vy=nn.getY(a)+nn.getY(b),vz=nn.getZ(a)+nn.getZ(b),l=Math.hypot(vx,vy,vz)||1; nn.setXYZ(a,vx/l,vy/l,vz/l); nn.setXYZ(b,vx/l,vy/l,vz/l); }
    return mesh(g,mat,side*.02,0,0); };
  brain.add(hemi(1),hemi(-1));
  const cb = mesh(new T3.SphereGeometry(.42,40,28), std(0xD9730A,.5),0,-.5,-.68); cb.scale.set(1.25,.72,.85); brain.add(cb);
  const stem = mesh(new T3.CylinderGeometry(.17,.12,.42,20), std(0xE79A55,.5),0,-.68,-.3); stem.rotation.x=.25; brain.add(stem);
  brain.position.y=1.42; brain.scale.setScalar(1.08); brainStage.add(brain); }
/* نبضات عصبية حول الدماغ */
const nerve = new T3.Group(); { const pts=[]; for(let i=0;i<26;i++){ const a=i*2.399, y=1-2*(i+.5)/26, r=Math.sqrt(1-y*y); pts.push(new T3.Vector3(Math.cos(a)*r*1.5,y*1.15,Math.sin(a)*r*1.6)); }
  const seg=[]; pts.forEach((a,i)=>pts.forEach((b,j)=>{ if(j>i&&a.distanceTo(b)<.95) seg.push(a,b); }));
  nerve.add(new T3.LineSegments(new T3.BufferGeometry().setFromPoints(seg), new T3.LineBasicMaterial({color:0x7FA0FF,transparent:true,opacity:.28})));
  pts.forEach(v=>{ const s=glow(.2,.9); s.position.copy(v); nerve.add(s); }); nerve.position.y=1.42; brainStage.add(nerve); }

/* ---------- 3 النقود ---------- */
const money = station(3), coinBig = new T3.Group();
{ const face = canvasTex(256,256,(g,w)=>{ g.fillStyle="#fff"; g.fillRect(0,0,w,w); g.strokeStyle="#999"; g.lineWidth=9; g.beginPath(); g.arc(128,128,104,0,7); g.stroke(); g.fillStyle="#777"; g.font="700 74px Tajawal,sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText("دينار",128,130); });
  const gold = std(0xFFA53A,.27,1,{envMapIntensity:1.5}), goldF = std(0xFFB347,.3,1,{envMapIntensity:1.5,map:face,bumpMap:face,bumpScale:1.5});
  const cg = new T3.CylinderGeometry(.4,.4,.1,48), stacks=[[-1.15,3],[-.38,6],[.4,10],[1.18,15]], total=stacks.reduce((a,s)=>a+s[1],0);
  const im = new T3.InstancedMesh(cg,[gold,goldF,goldF],total); im.castShadow=im.receiveShadow=true; const m=new T3.Matrix4(); let k=0;
  stacks.forEach(([x,n],s)=>{ for(let i=0;i<n;i++){ m.makeRotationY(i*1.3+s); m.setPosition(x+Math.sin(i*5+s)*.02,.05+i*.108,-.25+Math.cos(i*3+s)*.02); im.setMatrixAt(k++,m); } }); money.add(im);
  const backTex=face.clone(); backTex.center.set(.5,.5); backTex.rotation=Math.PI; const goldB=goldF.clone(); goldB.map=goldB.bumpMap=backTex;
  const b = mesh(new T3.CylinderGeometry(.58,.58,.11,64),[gold,goldF,goldB]); b.rotation.set(Math.PI/2,Math.PI/2,0); coinBig.add(b); coinBig.position.set(-.55,1.75,.35); money.add(coinBig);
  const pts=[[-1.15,.55],[-.38,.9],[.4,1.32],[1.18,1.86]].map(p=>new T3.Vector3(p[0],p[1],-.25));
  money.add(mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(pts),40,.022,8), std(CREAM,.3,0,{emissive:0xffe2b8,emissiveIntensity:.5}))); }

/* ---------- 4 الدوسية ---------- */
const shelf = station(4), dossier = new T3.Group();
let coverName = S.product || "الدوسية";
const drawCover = (g,w,h) => { const b=g.createLinearGradient(0,0,w,h); b.addColorStop(0,"#2A53B8"); b.addColorStop(1,"#12296B"); g.fillStyle=b; g.fillRect(0,0,w,h);
  g.fillStyle="#F28A1E"; g.fillRect(0,h*.62,w,h*.2); g.fillStyle="#D9730A"; g.fillRect(0,h*.82,w,6);
  g.save(); g.translate(w/2-150,96); g.scale(2.5,2.5); g.lineCap="round"; g.lineWidth=11; g.strokeStyle="#fff"; g.stroke(new Path2D("M14 62 Q60 4 106 62")); g.fillStyle="#fff"; g.fill(new Path2D("M8 70 Q34 60 60 76 Q86 60 112 70 L112 84 Q86 74 60 92 Q34 74 8 84 Z")); g.fillStyle="#F28A1E"; g.beginPath(); g.arc(60,52,15,0,7); g.fill(); g.fillStyle="#fff"; g.beginPath(); g.arc(66,46,4.2,0,7); g.fill(); g.restore();
  g.textAlign="center"; g.textBaseline="middle"; g.direction="rtl"; g.fillStyle="#fff"; g.font="104px Lalezar,Tajawal,sans-serif"; g.fillText("إدراك",w/2,405);
  let fs=78; do{ g.font=fs+"px Lalezar,Tajawal,sans-serif"; fs-=4; }while(g.measureText(coverName).width>w-60&&fs>30); g.fillText(coverName,w/2,h*.725);
  g.font="700 32px Tajawal,sans-serif"; g.fillStyle="rgba(255,255,255,.85)"; g.fillText("الأستاذ يوسف العقيلي",w/2,h*.915); };
const cover = canvasTex(640,880,drawCover);
{ const paper=std(0xF3E6D0,.9), navy=std(NAVY,.4,.1), front=std(0xffffff,.38,.05,{map:cover});
  dossier.add(mesh(new T3.BoxGeometry(1.62,2.3,.3),paper,.02,0,0));
  dossier.add(mesh(new T3.BoxGeometry(1.7,2.36,.035),[navy,navy,navy,navy,front,navy],0,0,.165), mesh(new T3.BoxGeometry(1.7,2.36,.035),[navy,navy,navy,navy,navy,front],0,0,-.165), mesh(new T3.BoxGeometry(.04,2.36,.36),navy,-.84,0,0));
  dossier.position.y=1.32; shelf.add(dossier); }

/* ---------- 5 ورقة الامتحان ---------- */
const desk = station(5), sheet = new T3.Group();
const drawPaper = (g,w,h) => { g.fillStyle="#FFFAF3"; g.fillRect(0,0,w,h); g.fillStyle="#1C3F94"; g.fillRect(0,0,w,92); g.fillStyle="#fff"; g.font="54px Lalezar,Tajawal,sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.direction="rtl"; g.fillText("امتحان إدراك",w/2,50);
  for(let q=0;q<6;q++){ const y=160+q*92; g.fillStyle="rgba(38,50,74,.5)"; g.fillRect(150,y-26,w-210,11); const done=q<S.marks;
    for(let o=0;o<4;o++){ const x=w-90-o*104; g.beginPath(); g.arc(x,y+18,17,0,7); g.lineWidth=5; g.strokeStyle="#1C3F94"; g.stroke(); if(done&&o===(q*3+1)%4){ g.fillStyle="#F28A1E"; g.fill(); } }
    if(done){ g.strokeStyle="#2F8F68"; g.lineWidth=11; g.lineCap="round"; g.lineJoin="round"; g.beginPath(); g.moveTo(52,y); g.lineTo(74,y+22); g.lineTo(112,y-24); g.stroke(); } } };
const paperTex = canvasTex(560,720,drawPaper);
{ sheet.add(mesh(new T3.BoxGeometry(2.0,2.62,.07),std(0x8A4A14,.55),0,0,-.05)); const p=mesh(new T3.PlaneGeometry(1.8,2.32),std(0xffffff,.85,0,{map:paperTex}),0,-.07,.0); sheet.add(p);
  sheet.add(mesh(new T3.BoxGeometry(.62,.16,.12),std(0xC8D0E0,.25,1,{envMapIntensity:1.4}),0,1.2,.03)); sheet.rotation.x=-.32; sheet.position.set(0,1.32,-.1); desk.add(sheet); }
const pencil = new T3.Group();
{ const y=std(ORANGE,.4,.05); pencil.add(mesh(new T3.CylinderGeometry(.075,.075,1.25,6),y,0,.95,0), mesh(new T3.CylinderGeometry(.075,.014,.24,18),std(0xF1CFA0,.7),0,.205,0), mesh(new T3.ConeGeometry(.024,.08,12),std(0x1b2440,.5),0,.05,0), mesh(new T3.CylinderGeometry(.078,.078,.1,18),std(0xD5DBE6,.25,1),0,1.62,0), mesh(new T3.CylinderGeometry(.072,.072,.12,18),std(NAVY,.6),0,1.73,0));
  pencil.children[2].rotation.x=Math.PI; pencil.rotation.set(.75,0,-.6); sheet.add(pencil); }

/* غبار ضوئي */
const dust = (function(){ const n=260, a=new Float32Array(n*3); for(let i=0;i<n;i++){ const t=i*2.399, r=3+Math.sqrt(i/n)*9; a.set([Math.cos(t)*r,.3+((i*37)%100)/100*4.6,Math.sin(t)*r],i*3); }
  const g=new T3.BufferGeometry(); g.setAttribute("position",new T3.BufferAttribute(a,3)); const p=new T3.Points(g,new T3.PointsMaterial({map:glowTex,size:.09,transparent:true,opacity:.75,depthWrite:false,blending:T3.AdditiveBlending})); scene.add(p); return p; })();

/* الأضواء تتبع الكاميرا فيبقى كل مشهد مضاءً */
scene.add(new T3.HemisphereLight(0x7d9cff,0x1a0d02,.55));
const key = new T3.SpotLight(0xffe0b8,150,22,.5,.75,1.7); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.bias=-.0006; key.shadow.normalBias=.03; key.shadow.camera.near=2; key.shadow.camera.far=16; scene.add(key,key.target);
const rim = new T3.SpotLight(0xff8a2a,120,18,.7,.9,1.7); scene.add(rim,rim.target);
const fill = new T3.PointLight(0x6d92ff,16,12,1.6); scene.add(fill);

/* المحطات من جهة الكاميرا  hw نصف العرض  hh نصف الارتفاع  y مركز النظر  up ارتفاع الكاميرا  yaw زاوية جانبية */
const V = [
  {hw:1.75,hh:1.45,y:1.2,up:1.75,yaw:0},
  {hw:1.6, hh:1.72,y:1.4,up:1.7, yaw:.42},
  {hw:1.55,hh:1.35,y:1.5,up:.75, yaw:.75},
  {hw:1.6, hh:1.5,y:1.22,up:1.0, yaw:-.3},
  {hw:1.35,hh:1.45,y:1.45,up:.55,yaw:.0},
  {hw:1.45,hh:1.5, y:1.45,up:1.2,yaw:-.28},
  {hw:1.5, hh:1.05,y:1.35,up:2.5,yaw:0}
];
const lerp=(a,b,k)=>a+(b-a)*k, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ease=x=>x*x*(3-2*x);
let W=0,H=0,dpr=Math.min(devicePixelRatio||1, 1.75), t=S.t, sub=0, spin=0, spinTo=0, last=0, slow=0, frames=0, lastDraw=0, giftOpen=0, dirtyCover=null;
function size(){ W=canvas.clientWidth; H=canvas.clientHeight; renderer.setPixelRatio(dpr); renderer.setSize(W,H,false); cam.aspect=W/H; }
let rw=innerWidth; addEventListener("resize",()=>{ if(innerWidth!==rw || innerWidth>820){ rw=innerWidth; size(); } });

const pTar=new T3.Vector3();
function place(time){
  const i=Math.min(5,Math.floor(t)), k=ease(clamp(t-i)), a=V[i], b=V[i+1], L=n=>lerp(a[n],b[n],k);
  const wide=W/H>1.05, ang=t*STEP, tan=Math.tan(cam.fov*Math.PI/360);
  const room=wide?.72:lerp(.44,.36,sub), wroom=wide?.5:.94;
  let d=Math.max(L("hh")/(tan*room), L("hw")/(tan*cam.aspect*wroom));
  if(wide) d*=1+.3*sub;
  d*=1+.28*Math.sin(Math.PI*clamp(t-i));               /* الكاميرا تبتعد قليلاً بين المحطات */
  const sway=calm?0:Math.sin(time*.25)*.05, yaw=L("yaw")+sway+S.mx*.12;
  const cx=Math.sin(ang)*RADIUS, cz=Math.cos(ang)*RADIUS;
  cam.position.set(cx+Math.sin(ang+yaw)*d, L("y")+L("up")+(calm?0:Math.sin(time*.32)*.04)-S.my*.15, cz+Math.cos(ang+yaw)*d);
  pTar.set(cx,L("y"),cz); cam.lookAt(pTar);
  const ox=wide?W*lerp(.2,.27,sub):0, oy=wide?-H*.01:H*lerp(.215,.27,sub);
  cam.setViewOffset(W,H,ox,oy,W,H);
  scene.fog.near=d+1.5; scene.fog.far=d+15;
  const f=(dx,y,dz,o)=>o.position.set(cx+Math.sin(ang+dx)*dz,y,cz+Math.cos(ang+dx)*dz);
  f(.75,6.2,4.6,key); key.target.position.set(cx,.9,cz);
  f(Math.PI-.7,3.6,3.6,rim); rim.target.position.set(cx,1.1,cz);
  f(-1.2,1.8,4,fill);
}
function live(time,dt){
  const m=calm?0:1, near=n=>clamp(1-Math.abs((n===0&&t>3?t-6:t-n)));
  eye.position.y=1.45+Math.sin(time*1.1)*.05*m; eye.rotation.y=Math.sin(time*.5)*.16*m+S.mx*.35; orbGlow.material.opacity=.62+Math.sin(time*2)*.1*m;
  if(near(0)>0){ const c=calm?0:clamp(((time*.22)%1.6)); turnPage(ease(c)); flipMesh.visible=c>0&&c<1; }
  giftOpen=lerp(giftOpen, ease(clamp((near(1)-.45)/.5)), 1-Math.exp(-dt*5));
  lid.position.set(-.5*giftOpen,1.15+.72*giftOpen,-.15*giftOpen); lid.rotation.z=.5*giftOpen; giftGlow.material.opacity=.95*giftOpen;
  giftStars.forEach((s,i)=>{ const u=s.userData; s.visible=giftOpen>.03; s.position.set(Math.sin(u.a+time*.3*m)*u.r*(.4+giftOpen),.6+(u.h+Math.sin(time+i)*.06*m)*giftOpen,Math.cos(u.a+time*.3*m)*u.r); s.scale.setScalar(giftOpen); s.rotation.y=time*m+i; });
  brain.rotation.y=nerve.rotation.y=.25+time*.22*m; brain.position.y=1.42+Math.sin(time)*.03*m;
  nerve.children.forEach((s,i)=>{ if(i) s.material.opacity=.3+.65*Math.pow(.5+.5*Math.sin(time*2.2+i*1.7),3); });
  coinBig.rotation.y=time*.9*m+.3; coinBig.position.y=1.8+Math.sin(time*1.3)*.05*m;
  spin=lerp(spin,spinTo,1-Math.exp(-dt*5)); if(dirtyCover&&spinTo-spin<Math.PI*.75){ coverName=dirtyCover; dirtyCover=null; cover.redraw(); }
  dossier.rotation.y=spin-.32+Math.sin(time*.5)*.14*m; dossier.position.y=1.36+Math.sin(time*.9)*.03*m;
  const q=Math.max(0,S.marks-1), py=1.16-(160+q*92+18)/720*2.32-.07, px=((560-90-((q*3+1)%4)*104)/560-.5)*1.8;
  pencil.position.x=lerp(pencil.position.x,px,1-Math.exp(-dt*4)); pencil.position.y=lerp(pencil.position.y,py,1-Math.exp(-dt*4)); pencil.position.z=.03+(.5+.5*Math.sin(time*2.4))*.05*m;
  dust.rotation.y=time*.012*m;
}
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden||S.pause) { last=now; return; }
  const moving=Math.abs(S.t-t)>.0008||Math.abs(spinTo-spin)>.01;
  if(!moving&&now-lastDraw<31) return;                  /* 30 إطاراً عند السكون توفيراً للبطارية */
  if(calm&&!moving&&frames>4&&!S.dirty) return; S.dirty=false;
  const dt=Math.min(.06,(now-last)/1000||.016);
  if(moving&&last&&now-last>34){ if(++slow>24){ slow=0; if(dpr>1){ dpr=Math.max(1,dpr-.35); size(); } else if(renderer.shadowMap.enabled){ renderer.shadowMap.enabled=false; key.castShadow=false; scene.traverse(o=>{ if(o.material) [].concat(o.material).forEach(m=>m.needsUpdate=true); }); } } }
  last=lastDraw=now;
  t=S.jump||calm?S.t:lerp(t,S.t,1-Math.exp(-dt*6)); if(S.jump) S.jump=false;
  sub=lerp(sub,S.sub,1-Math.exp(-dt*6));
  if(S.product!==(dirtyCover||coverName)){ dirtyCover=S.product; spinTo+=Math.PI*2; }
  if(S.marks!==frame.m){ frame.m=S.marks; paperTex.redraw(); }
  const time=S.freeze!=null?S.freeze:now/1000; place(time); live(time,dt); renderer.render(scene,cam);
  if(++frames===2) document.documentElement.classList.add("lit");
}
size(); turnPage(0);
const go=()=>{ cover.redraw(); paperTex.redraw(); requestAnimationFrame(frame); };
Promise.race([Promise.all([document.fonts.load("40px Lalezar","إدراك"),document.fonts.load("700 32px Tajawal","يوسف")]),new Promise(r=>setTimeout(r,2500))]).then(go,go);
canvas.addEventListener("webglcontextlost",e=>{ e.preventDefault(); document.documentElement.classList.remove("lit"); S.pause=true; });
})();
