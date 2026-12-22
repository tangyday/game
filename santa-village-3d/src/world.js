import * as T from './vendor/three.module.min.js';
import {makeHero} from './classic-hero.js';

export {T};
const gBox=new T.BoxGeometry(1,1,1), gBall=new T.SphereGeometry(.5,16,10), gCone=new T.ConeGeometry(.5,1,12), gRound=new T.CylinderGeometry(.5,.5,1,12), gRing=new T.TorusGeometry(.5,.082,6,20);
const matCache=new Map();
const color=(hex,glow=0)=>{const key=hex+':'+glow;if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color:hex,roughness:.82,emissive:glow?hex:0x000000,emissiveIntensity:glow}));return matCache.get(key)};
function piece(p,g,hex,x,y,z,w,h,d,glow=0){
 const m=new T.Mesh(g,color(hex,glow));m.position.set(x,y,z);m.scale.set(w,h,d);p.add(m);return m;
}
const box=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gBox,c,x,y,z,w,h,d,e);
const ball=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gBall,c,x,y,z,w,h,d,e);
const cone=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gCone,c,x,y,z,w,h,d,e);
const round=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gRound,c,x,y,z,w,h,d,e);
const ring=(p,c,x,y,z,w,h,d,e=0)=>piece(p,gRing,c,x,y,z,w,h,d,e);
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
function bend(p,c,a,b,r){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),diff=B.clone().sub(A),mid=A.clone().add(B).multiplyScalar(.5);
 const m=round(p,c,mid.x,mid.y,mid.z,r*2,diff.length(),r*2);
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),diff.normalize());return m;
}
const snow=0xf5f8fb,pine=0x437366,deep=0x204c47,lightPine=0x518879,red=0xbe4855,cream=0xffefe0,gold=0xf8c87c,wood=0x785358,lightWood=0xb98574;
const holly=[red,gold,0x96dac5,0xd38aa0,0xb0cbe7];
function starGeom(){
 const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.22:.49;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(!i)s.moveTo(x,y);else s.lineTo(x,y)}s.closePath();
 return new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.035,bevelThickness:.022,bevelSegments:1,steps:1,curveSegments:1});
}
const starG=starGeom(), star=(p,x,y,z,size,on=true)=>piece(p,starG,on?gold:0xb19b7e,x,y,z,size,size,size,on?.34:0);
function santaHat(p,y,x=0){
 const h=group(p,x,y,0);h.rotation.z=-.17;
 ball(h,cream,0,0,0,.72,.18,.69);cone(h,red,.018,.29,0,.62,.59,.62).rotation.z=.18;
 ball(h,red,-.12,.45,.02,.38,.31,.39);ball(h,cream,-.236,.565,.032,.21,.218,.213);return h;
}
function cat(parent,isNana=false){
 const actor=makeHero(T,isNana?'nana':'coco',false,true);
 actor.root.scale.setScalar(isNana?1.31:1.39);
 parent.add(actor.root);
 return actor;
}
function animateCat(c,dt,moving=false){
 const {x,z}=c.root.position;
 c.update(dt,{x,z,yaw:Math.PI-c.root.rotation.y,speed:moving?3.56:0});
}
function sleigh(p,x,z){
 const a=group(p,x,0,z),brass=0xd89955;
 box(a,0x8a4754,0,.45,0,2.21,.34,1.08);
 for(const zz of [-.64,.64]){
  box(a,brass,-.014,.135,zz,2.48,.135,.108);
  for(const xx of [-.69,.67])bend(a,brass,[xx,.17,zz],[xx,.45,zz],.07);
  const r=ring(a,brass,1.235,.355,zz,.54,.54,.64,.05);r.rotation.y=0;
  box(a,red,-.137,.773,zz*.83,1.92,.559,.128);
  box(a,cream,-.137,1.06,zz*.83,1.94,.075,.145);
  star(a,-.134,.82,zz+.08,.235);
 }
 box(a,red,-1.0,.979,0,.185,.94,1.18).rotation.z=.1;
 box(a,cream,-1.016,1.459,0,.229,.092,1.19);
 ball(a,0x693e49,-.65,.69,0,.63,.24,.89);
 gift(a,.1,.65,.1,.62,0x79a694);gift(a,.49,.65,-.23,.48,0xb47a92);
 return a;
}
function gift(p,x,y,z,s,hue,band=cream){
 const q=group(p,x,y,z);
 box(q,hue,0,s*.45,0,s,s*.9,s*.92);
 box(q,hue,0,s*.87,0,s*1.05,s*.15,s*.97);
 box(q,band,0,s*.48,0,s*.18,s*.97,s*.985);
 box(q,band,0,s*.48,0,s*1.066,s*.98,s*.16);
 ball(q,band,s*.105,s*1.01,0,s*.28,s*.13,s*.18).rotation.z=.43;
 ball(q,band,-s*.105,s*1.01,0,s*.28,s*.13,s*.18).rotation.z=-.43;
 ball(q,gold,0,s*.999,0,s*.13,s*.13,s*.16);
 return q;
}
function fir(p,x,z,s=1,decor=false){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 round(q,wood,0,.335,0,.37,.67,.37);
 for(let k=0;k<3;k++){
  const y=1.17+k*.69,w=2.45-k*.61;
  cone(q,k===0?deep:k===1?pine:lightPine,0,y,0,w,1.48,w);
  if(!decor){
   cone(q,0xe4eff5,-.003,y+.095,0,w*.89,1.31,w*.89);
  }
  if(decor){
   for(let i=0;i<(k===2?7:11);i++){
    const a=(i+.27*k)*6.283/(k===2?7:11),r=w*.402;
    ball(q,holly[(i+k*2)%holly.length],Math.cos(a)*r,y-.48+Math.cos(i*2.9)*.08,Math.sin(a)*r,.17,.184,.17,.16);
    if(i%2===0)ball(q,0xffdca9,Math.cos(a+.25)*(r*.9),y-.354,Math.sin(a+.25)*(r*.9),.085,.085,.085,.65);
   }
  }
 }
 return q;
}
function post(p,x,z){
 const q=group(p,x,0,z);round(q,0x56535e,0,.78,0,.115,1.55,.115);round(q,wood,0,.125,0,.31,.24,.31);
 box(q,0x34434d,0,1.48,0,.45,.13,.41);box(q,gold,0,1.71,0,.34,.41,.3,.75);
 cone(q,0x454450,0,1.989,0,.64,.33,.62);ball(q,snow,.073,2.047,0,.31,.119,.311);
 return q;
}
function cabin(p,x,z,s=1,paint=red){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 box(q,0x94868a,0,.153,0,3.64,.31,2.67);box(q,paint,0,1.19,0,3.47,1.99,2.54);
 for(let j=0;j<5;j++)box(q,wood,0,.35+j*.39,1.287,3.48,.055,.05);
 for(const xx of [-1.65,1.65])box(q,cream,xx,1.2,1.291,.10,2.00,.09);
 box(q,wood,0,.823,1.305,.87,1.6,.145);box(q,deep,0,.815,1.386,.71,1.46,.047);ball(q,gold,.261,.725,1.422,.082,.08,.09);
 for(const xx of [-1.02,1.02]){
  box(q,cream,xx,1.328,1.339,.82,.83,.17);box(q,gold,xx,1.328,1.45,.658,.667,.06,.71);
  box(q,wood,xx,1.325,1.49,.056,.67,.058);box(q,wood,xx,1.325,1.49,.66,.052,.056);
  box(q,snow,xx,.92,1.49,.89,.12,.25);
 }
 for(const d of [-1,1]){
  const roof=box(q,0x595365,d*.966,2.59,0,2.51,.176,3.05);
  roof.rotation.z=d*-.52;
  const whiteRoof=box(q,snow,d*.961,2.715,0,2.54,.122,3.09);
  whiteRoof.rotation.z=d*-.52;
  for(let i=0;i<6;i++)ball(q,snow,d*(1.99+i%2*.027),2.145+i%3*.037,-1.32+i*.53,.21,.18,.49);
 }
 box(q,0x8e5c5d,.89,2.89,-.58,.46,.83,.47);
 box(q,snow,.89,3.32,-.58,.54,.145,.53);
 return q;
}
function board(p,x,z,shade=wood){
 const q=group(p,x,0,z);
 for(const d of [-1,1])box(q,shade,d*.48,.67,0,.134,1.34,.17);
 box(q,shade,0,1.2,0,1.4,.66,.18);box(q,cream,0,1.19,.102,1.18,.49,.051);
 for(let i=0;i<3;i++)box(q,[red,deep,gold][i],-.35+i*.35,1.19,.154,.14,.17,.064);
 ball(q,snow,.09,1.541,0,1.32,.18,.2);
 return q;
}
function basket(p,x,z,s=.8){
 const q=group(p,x,0,z);q.scale.setScalar(s);
 round(q,lightWood,0,.34,0,1.11,.67,.89);
 for(let i=0;i<4;i++)round(q,wood,0,.15+i*.125,0,1.13,.04,.91);
 ball(q,red,-.22,.704,.04,.4,.38,.39);ball(q,gold,.16,.738,.01,.36,.36,.37);
 ball(q,0x6faba5,.052,.698,.275,.31,.31,.3);
 ring(q,lightWood,0,.73,-.013,1.07,1.08,.62);
 return q;
}
function snowman(p,x,z){
 const q=group(p,x,0,z);
 ball(q,snow,0,.435,0,1.07,.9,.98);ball(q,snow,0,1.015,0,.77,.71,.77);ball(q,snow,0,1.538,0,.69,.66,.69);
 round(q,0x33504e,0,1.859,0,.775,.091,.77);round(q,0x33504e,0,2.014,0,.562,.25,.53);
 round(q,red,0,1.225,0,.79,.105,.77);box(q,red,.19,1.107,.408,.144,.29,.11);
 for(const d of [-1,1]){ball(q,0x494451,d*.113,1.594,.32,.068,.072,.05);bend(q,wood,[d*.29,1.0,0],[d*.75,1.14,0],.041)}
 cone(q,0xe99a58,0,1.49,.413,.14,.245,.16).rotation.x=Math.PI/2;
 for(let i=0;i<3;i++)ball(q,0x6d5360,0,.55+i*.16,.441-i*.01,.07,.07,.05);
 return q;
}
function table(p,x,z,w=2.2){
 const q=group(p,x,0,z);box(q,lightWood,0,.91,0,w,.16,1.16);
 for(const xx of [-1,1])for(const zz of [-1,1])box(q,wood,xx*(w/2-.17),.425,zz*.43,.16,.85,.16);
 return q;
}
function mailbox(p,x,z){
 const q=group(p,x,0,z);box(q,wood,0,.49,0,.23,.97,.27);box(q,red,0,1.091,0,.91,.61,.7);
 round(q,red,0,1.39,0,.91,.7,.91).rotation.x=Math.PI/2;
 box(q,cream,0,1.21,.382,.61,.34,.052);box(q,wood,0,1.246,.418,.41,.052,.028);
 ball(q,snow,.118,1.824,0,.76,.14,.65);
 return q;
}
function softenBox(){
 const g=new T.BoxGeometry(1,1,1,4,4,4),p=g.attributes.position,n=g.attributes.normal;
 const v=new T.Vector3(),q=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  q.set(T.MathUtils.clamp(v.x,-.36,.36),T.MathUtils.clamp(v.y,-.36,.36),T.MathUtils.clamp(v.z,-.36,.36));
  v.sub(q).normalize();n.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,.14);p.setXYZ(i,q.x,q.y,q.z);
 }
 return g;
}
const softBox=softenBox(), gQuad=new T.PlaneGeometry(1,1);
const cushion=(p,c,x,y,z,w,h,d,e=0)=>piece(p,softBox,c,x,y,z,w,h,d,e);
const mm=0xd6ac72;
function curveMesh(p,c,pts,r,e=0,steps=14){
 const points=pts.map(q=>new T.Vector3(...q)),path=new T.CatmullRomCurve3(points);
 return piece(p,new T.TubeGeometry(path,steps,r,5,false),c,0,0,0,1,1,1,e);
}
function postalMark(p,x,y,z,k=1){
 const q=group(p,x,y,z);q.scale.setScalar(k);
 cushion(q,0xf9ead0,0,0,0,.88,.59,.086);
 bend(q,0x518582,[-.36,.215,.058],[0,-.064,.058],.023);
 bend(q,0x518582,[.36,.215,.058],[0,-.064,.058],.023);
 bend(q,0x518582,[-.34,-.207,.058],[-.119,.009,.058],.013);
 bend(q,0x518582,[.34,-.207,.058],[.119,.009,.058],.013);
 return q;
}
function parcelShelf(p,x,z,blue=false){
 const a=group(p,x,0,z),frame=blue?0x4c777e:0x885b59,board=blue?0x80aaa9:0xbe8a6f;
 cushion(a,frame,0,1.16,-.303,2.88,2.22,.16);
 for(const x1 of [-1.45,1.45])cushion(a,frame,x1,1.13,0,.14,2.25,.64);
 for(let r=0;r<3;r++){
  const y=.234+r*.75;
  cushion(a,board,0,y,0,2.95,.115,.72);
  for(let j=0;j<4;j++){
   const xx=-1.055+j*.704,s=.38+(r+j)%3*.055;
   if(blue){
    cushion(a,[0xc8ad88,0xe4cfab,0xb8cdca,0xcda99d][(j+r)%4],xx,y+.21,.084,.54,.312,.4);
    box(a,cream,xx+.06,y+.257,.297,.19,.085,.026);
    box(a,0x9a786a,xx+.02,y+.153,.297,.12,.036,.026);
   }else if((r+j)%4!==1)gift(a,xx,y+.08,.055,s,holly[(j+2*r)%holly.length]);
   else round(a,0xf2cea6,xx,y+.218,.102,.31,.28,.31);
  }
 }
 cushion(a,frame,0,2.369,0,3.03,.16,.77);
 if(blue)postalMark(a,0,2.415,.428,.63);
 return a;
}
function stainedWindow(p,x,y,z,w,h,frame,warm){
 const a=group(p,x,y,z);
 cushion(a,frame,0,0,0,w,h,.145);
 cushion(a,warm?0xf9ce98:0xa4cad2,0,0,.1,w-.18,h-.19,.066,warm?.43:.17);
 for(const ix of [-1,0,1])box(a,frame,ix*w*.294,0,.158,.06,h-.21,.058);
 box(a,frame,0,-.05,.16,w-.18,.048,.058);
 for(let k=0;k<6;k++){
  const xx=(k-2.5)*(w-.3)/6;
  const r=k%3===0?.22:.163;
  ball(a,cream,xx,-h*.38+.028*(k%2),.167,r,.135,r,.18);
 }
 cushion(a,frame,0,-h*.5-.03,.055,w+.15,.107,.27);
 return a;
}
function runner(p,x,z,w,d,c,edge){
 box(p,c,x,.015,z,w,.025,d);
 for(const v of [-1,1]){
  box(p,edge,x+v*w*.435,.031,z,.044,.009,d-.25);
  box(p,edge,x,.032,z+v*d*.452,w-.18,.009,.051);
 }
 for(let i=0;i<5;i++){
  const xx=x+Math.cos(i*1.256)*w*.325,zz=z+Math.sin(i*1.256)*d*.327;
  box(p,edge,xx,.033,zz,.165,.011,.165).rotation.y=Math.PI*.25;
 }
}
function garland(p,l,r,z,y,colorA=deep){
 const points=[];
 for(let i=0;i<=12;i++){
  const u=i/12;points.push([l+(r-l)*u,y-.28*Math.sin(Math.PI*u),z]);
 }
 curveMesh(p,colorA,points,.048,0,16);
 for(let i=0;i<points.length;i++){
  const [x,j,z]=points[i];
  ball(p,i%2?pine:0x719c83,x,j-.039,z,.21,.144,.153);
  if(i%2===1)ball(p,i%4===1?red:gold,x,j-.102,z+.077,.098,.112,.1,.22);
 }
}
function floorTiles(p,list,palette,w=.56,d=.42){
 // Split by palette so both WebGL and the 2D-surface rasterizer see the material colors.
 const bins=palette.map(()=>[]);
 for(let i=0;i<list.length;i++)bins[(i*7)%palette.length].push(list[i]);
 const dummy=new T.Object3D();
 bins.forEach((bin,j)=>{
  if(!bin.length)return;
  const g=new T.InstancedMesh(softBox,color(palette[j]),bin.length);
  bin.forEach(([x,z,s=1,ang=0],i)=>{
   dummy.position.set(x,.001,z);dummy.scale.set(w*s,.044,d*s);dummy.rotation.set(0,ang,0);dummy.updateMatrix();g.setMatrixAt(i,dummy.matrix);
  });
  g.instanceMatrix.needsUpdate=true;p.add(g);
 });
}
function crystal(p,x,z,k=1){
 const a=group(p,x,0,z),colors=[0x91bed2,0xa7cbdc,0xc3e3e4];
 a.scale.setScalar(k);
 for(let i=0;i<4;i++){
  const h=.45+.41*(1+Math.sin(i*4.112))*.5;
  const xx=Math.cos(i*2.54)*.24,zz=Math.sin(i*2.54)*.22;
  const body=piece(a,gCrystal,colors[i%3],xx,h*.45,zz,.20,h,.23,.035);
  body.rotation.z=(i-1.4)*.16;
 }
 return a;
}
const gCrystal=new T.CylinderGeometry(.0,.5,1,5,2);
function mountain(p,x,z,y,w,h,d,hex){
 const m=piece(p,gMountain,hex,x,y,z,w,h,d);m.rotation.y=.21+.23*Math.sin(x);
 const cap=piece(p,gMountain,0xd7e4f5,x-.02,y+h*.249,z-.012,w*.48,h*.531,d*.502);
 cap.rotation.copy(m.rotation);return m;
}
const gMountain=new T.ConeGeometry(.5,1,6,2);
function starsAbove(p,amp,z){
 const coords=[];
 for(let i=0;i<66;i++){
  const u=Math.sin(i*212.57)*14.5,v=3.4+Math.cos(i*223.7)*3.6+3.5;
  coords.push(u,v,z+.47*Math.sin(i*32.5));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 p.add(new T.Points(geo,new T.PointsMaterial({color:0xf9ebd7,size:amp,sizeAttenuation:true,transparent:true,opacity:.83})));
}
function aurora(p){
 // Lit points and ribbons are genuine geometry, not a fullscreen image.
 const palette=[[0x172e50,0x37968f,0x85dbc1,0x29374e],[0x172d49,0x5d67a1,0xa78dcb,0x243453]];
 for(let r=0;r<2;r++){
  const pts=[],clr=[],faces=[],steps=33;
  for(let j=0;j<=steps;j++){
   const t=j/steps,x=-15+t*30;
   const mid=4.53+r*.79+.58*Math.sin(t*5.6+r*.9)+.18*Math.cos(t*15.5);
   const left=Math.sin(t*Math.PI);
   for(let k=0;k<4;k++){
    pts.push(x,mid+(k-1.5)*.44*left,-10.9-r*.32+.93*Math.sin(t*4.9+r));
    const c=new T.Color(palette[r][k]);c.multiplyScalar(.55+.45*left);clr.push(c.r,c.g,c.b);
   }
   if(j)for(let k=0;k<3;k++){const i=(j-1)*4+k;faces.push(i,i+4,i+1,i+1,i+4,i+5)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(clr,3));g.setIndex(faces);g.computeVertexNormals();
  p.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.65,depthWrite:false,toneMapped:false})));
 }
}
function reindeerFlag(p,x,z,changes){
 const a=group(p,x,0,z);
 round(a,0x33575d,0,1.22,0,.096,2.44,.096);
 round(a,0xa8c1bb,0,.077,0,.36,.154,.36);
 ball(a,gold,0,2.478,0,.136,.138,.14,.35);
 const flag=group(a,.058,1.39,0);flag.scale.set(1.20,1.14,1);
 cushion(flag,0x4d9093,.442,-.269,0,.87,.546,.074);
 cushion(flag,0xe7dabc,.442,-.269,.034,.778,.453,.03);
 cushion(flag,0x4d9093,.442,-.269,.052,.734,.407,.035);
 const medal=group(flag,.483,-.273,.077);
 // Cream field and a stitched-looking, full 3D reindeer face.
 ball(medal,0xf3e1bf,0,0,.002,.399,.313,.021);
 for(const s of [-1,1]){
  ball(medal,0xa06c51,s*.098,.04,.04,.093,.057,.029).rotation.z=s*.34;
  ball(medal,0xefd6ad,s*.093,.047,.055,.051,.031,.013).rotation.z=s*.34;
  bend(medal,0x785243,[s*.054,.073,.029],[s*.094,.142,.027],.010);
  bend(medal,0x785243,[s*.079,.119,.028],[s*.120,.133,.026],.008);
  bend(medal,0x785243,[s*.090,.135,.028],[s*.089,.165,.026],.007);
 }
 ball(medal,0xb98357,0,-.011,.039,.163,.193,.066);
 ball(medal,0xf2ca9e,0,-.052,.077,.124,.084,.027);
 for(const s of [-1,1])ball(medal,0x3f3236,s*.040,.009,.073,.021,.032,.013);
 ball(medal,0x9f5261,0,-.034,.093,.045,.029,.019,.07);
 changes.push((time,done)=>{flag.position.y=done[5]?2.38:1.39;flag.rotation.y=Math.sin(time*3.1)*.08;flag.rotation.z=Math.sin(time*2.2)*.025});
 return a;
}
function plazaDecor(scene,obstacles){
 const pavers=[];
 for(let j=0;j<21;j++){
  const z=-7.8+j*.74;
  for(let k=-2;k<=2;k++){const x=.39*Math.sin(z*.46)+k*.67+.17*(j%2);pavers.push([x,z,1,(j%3-1)*.07]);}
 }
 for(let i=0;i<24;i++){
  const t=i*Math.PI/12;
  pavers.push([.2+Math.cos(t)*2.11,-1.37+Math.sin(t)*2.11,.9,Math.PI*.5-t]);
 }
 floorTiles(scene,pavers,[0xaebcd2,0xb7c6d6,0x9fadc6,0xc2cad8,0xb1bccb],.61,.636);
 for(const sx of [-1,1]){
  cabin(scene,sx*6.95,-7.88,sx===1?1.32:1.19,sx===1?0x8a536c:0xa16c7a);
  for(let i=0;i<7;i++)fir(scene,sx*(3.3+i*.843),-10.3+(i%3)*.79,.66+(i%3)*.19);
  for(const z of [-3.77,1.18,5.05])post(scene,sx*5.70,z);
  const bench=group(scene,sx*5.57,.0,2.08);bench.rotation.y=sx*-.41;
  cushion(bench,wood,0,.36,0,1.28,.14,.52);cushion(bench,snow,.03,.45,0,1.12,.071,.46);
  cushion(bench,wood,0,.695,-.219,1.18,.41,.123);
  for(const x of [-.487,.487])box(bench,0x715161,x,.169,.015,.116,.333,.155);
  obstacles.push({x:sx*5.57,z:2.08,r:.56});
 }
 for(let i=0;i<25;i++){const x=-6+i*.5,y=3.02+.022*x*x;if(i){const px=x-.5;bend(scene,0x927c87,[px,3.02+.022*px*px,-6.79],[x,y,-6.79],.014);}ball(scene,holly[i%5],x,y-.083,-6.79,.102,.141,.102,1.21);}
 for(let i=0;i<6;i++)mountain(scene,-16+i*6.48,-14.7,1.1,7.57,3.4+(i%3)*.54,4.69,0x9babc8);
 starsAbove(scene,.074,-15.6);
}
function workshopDecor(scene){
 box(scene,0xc69d83,0,-.041,0,18,.085,14);
 for(let i=-9;i<=9;i++)box(scene,0xa7786f,i*.94,-.001,0,.028,.014,13.95);
 for(let i=-8;i<=8;i++)box(scene,i%2?0xa56b69:0x975e65,i*1.05,1.32,-7.19,1.02,2.59,.15);
 box(scene,0x704f53,0,.146,-7.07,18,.283,.19);
 for(const x of [-6.7,0,6.7])stainedWindow(scene,x,1.735,-6.995,1.79,1.32,0x795b61,true);
 for(const x of [-3.43,3.44])parcelShelf(scene,x,-6.73,false);
 for(const x of [-6.84,6.82]){fir(scene,x,-3.7,.93,true);for(let j=0;j<3;j++)gift(scene,x+.29*j,.02,-3.0-.48*j,.43+j*.11,holly[j]);}
 garland(scene,-7.93,-.35,-6.69,2.86);garland(scene,.35,7.93,-6.69,2.86);
 runner(scene,0,1.04,3.17,7.69,0x6a8870,0xf2dcbc);
 for(const x of [-5.87,5.76]){const side=table(scene,x,2.45,1.27);for(let j=0;j<3;j++)round(side,holly[j],-.4+j*.36,1.07,-.05,.27,.19,.27);}
}
function postDecor(scene,obstacles){
 // A teal, open-front sorting room with an outdoor veranda to its right.
 box(scene,0x93b7b9,-3.49,-.040,-.46,8.45,.083,12.15);
 for(let j=0;j<12;j++){
  const z=-6.11+j*.97;
  box(scene,j%2?0x81a6ad:0x8eafb2,-3.37,.001,z,8.53,.013,.042);
 }
 runner(scene,-3.45,.53,2.38,8.23,0x4b807e,0xe5dbb6);
 for(let j=0;j<12;j++){
  const x=-7.2+j*.684;
  box(scene,j%2?0x769ea5:0x6c969d,x,1.22,-6.86,.66,2.44,.22);
 }
 box(scene,0xaad0c9,-3.49,.34,-6.79,8.4,.63,.27);
 box(scene,0xcfdad1,-3.48,2.50,-6.83,8.58,.147,.31);
 stainedWindow(scene,-6.10,1.68,-6.68,1.96,1.31,0x3e6e79,false);
 stainedWindow(scene,-2.16,1.68,-6.68,1.88,1.33,0x3e6e79,true);
 parcelShelf(scene,-4.15,-6.16,true);
 const sortingDesk=table(scene,-6.65,-3.62,1.47);
 for(let j=0;j<3;j++)cushion(sortingDesk,[0xe7c8a6,0xcadad5,0xe7dcba][j],-.40+j*.37,1.027+j*.012,.09,.342,.051,.49);
 obstacles.push({x:-6.65,z:-3.62,r:.58});
 garland(scene,-7.45,.14,-6.57,2.66,0x3c7475);
 for(const z of [-5.8,-3.15,.1,3.55])post(scene,5.91,z);
 for(const x of [6.4,7.75,9.44,-9])for(let z=-10.2;z<2;z+=3.58)fir(scene,x+(z%3)*.3,z,.59+.08*((x+z)%3),false);
 for(let j=0;j<8;j++)crystal(scene,6.8+(j%2)*.69,-5.8+j*1.09,.69+.11*(j%3));
 const porch=[];
 for(let z=-6.1;z<=4.7;z+=.63)for(let x=2.5;x<=5.15;x+=.57)porch.push([x+Math.sin(z)*.12,z,.92,.04]);
 floorTiles(scene,porch,[0x97bbc4,0xb6d0d4,0x9bb7c6,0xd5e4dd],.57,.61);
 const bellStand=group(scene,1.36,0,-6.71);
 for(const x of [-.74,.74]){box(bellStand,0x477985,x,1.232,0,.15,2.51,.17);ball(bellStand,snow,x,2.48,0,.28,.146,.26);}
 cushion(bellStand,0x598c94,0,2.26,0,1.53,.276,.31);postalMark(bellStand,0,2.26,.22,.52);
 for(let i=0;i<5;i++)mountain(scene,2.9+i*3.13,-13.2,.55,5.8,2.8+(i%2)*.6,3.1,0xb1cdd8);
}
function hillDecor(scene){
 const path=[];
 for(let i=0;i<17;i++){
  const z=-7.2+i*.85,x=.45+Math.sin((z+4.5)*.47)*.57;
  for(const d of [-1,1]){
   path.push([x+d*.45,z,1,.055*Math.sin(z*.7)]);
  }
 }
 floorTiles(scene,path,[0x99a8cf,0xa4b5d8,0xabbedb,0x869bc9],.63,.79);
 for(const sx of [-1,1]){
  for(let j=0;j<6;j++){
   const zz=-9+j*2.28,x=sx*(5.93+.58*(j%3));
   const drift=ball(scene,j%2?0xb4c7e7:0xc7d4f0,x,-.025,zz,4.2,1.43+(j%3)*.2,3.4);
   drift.rotation.y=zz*.17;
   if(j!==5)fir(scene,x+sx*.58,zz-.4,.78+.19*(j%4));
  }
  for(const z of [-5.8,-2.6,.6,3.8]){
   const x=sx*(2.38+.22*Math.sin(z*.6))+.45;
   round(scene,0x625b76,x,.41,z,.107,.84,.107);
   ball(scene,0xffd49c,x,.91,z,.183,.204,.183,.75);
   round(scene,0x8a7596,x,.245,z,.212,.086,.212);
  }
 }
 for(let i=0;i<10;i++)crystal(scene,(i%2===0?-1:1)*(5.31+.89*(i%3)),-6.15+i*1.11,.71+.16*(i%4));
 for(let j=0;j<9;j++){
  const x=-15+j*3.8+(j%3-1)*.41;
  mountain(scene,x,-14.4+(j%2)*.42,.55+(j%3)*.12,8.0,3.1+(j%4)*.51,5.4,j%2?0x5f78a6:0x778bb4);
 }
 const arch=group(scene,.48,0,-6.1);
 for(const s of [-1,1]){
  cushion(arch,0x675469,s*1.6,1.18,0,.265,2.36,.31);
  cushion(arch,0xd5bdd2,s*1.6,.17,0,.47,.34,.49);
  ball(arch,gold,s*1.6,2.435,.022,.223,.247,.223,.8);
 }
 curveMesh(arch,0x7c6986,[[-1.63,2.25,.01],[-1.2,2.72,.01],[0,2.94,.01],[1.2,2.72,.01],[1.63,2.25,.01]],.112,0,22);
 garland(arch,-1.29,1.29,.045,2.58,0x4f7773);
 star(arch,0,2.94,.17,.42,true);
 aurora(scene);starsAbove(scene,.105,-11.5);
}
function santa(p,x,z){
 const q=group(p,x,0,z);
 const body=group(q),head=group(q,.018,1.51,.044), arms=[];
 const coat=0xb94557,shirt=0xcf5a64,trim=0xffeee0,pinkFace=0xf0b592,rosy=0xdb8b86,beard=0xffefe3,hair=0xe8d9cd,boots=0x473a49,buckles=0xf6c77e;
 // Separate rounded surfaces for the coat, collar, cuff, boots and shirt trim.
 ball(body,coat,0,.710,0,.99,1.045,.722);
 cushion(body,shirt,0,1.020,.028,.641,.53,.489);
 ball(body,trim,0,.296,.0,.942,.144,.688);
 ball(body,trim,0,1.253,.044,.694,.154,.556);
 cushion(body,trim,0,.796,.371,.105,.694,.079);
 cushion(body,0x4c3b49,0,.578,.302,.87,.137,.195);
 cushion(body,buckles,.009,.578,.416,.216,.174,.056);
 cushion(body,0x5e464e,.009,.578,.453,.141,.106,.028);
 box(body,buckles,.022,.578,.468,.025,.107,.018);
 for(const y of [.733,.895,1.048])ball(body,buckles,0,y,.421,.058,.061,.043,.12);
 for(const d of [-1,1]){
  cushion(body,boots,d*.235,.101,.089,.348,.204,.429);
  cushion(body,0x68505c,d*.235,.031,.107,.358,.059,.443);
  cushion(body,coat,d*.231,.23,.025,.276,.256,.306);
  const arm=group(body,d*.362,1.03,.078);arm.rotation.z=d*.24;arm.rotation.x=-.13;arms.push(arm);
  ball(arm,coat,d*.077,-.122,.017,.292,.470,.292);
  ball(arm,trim,d*.080,-.305,.058,.264,.145,.270);
  ball(arm,0x8a4e5a,d*.077,-.408,.091,.241,.206,.256);
  ball(arm,0x9b5864,-d*.011,-.389,.185,.121,.129,.159);
 }
 ball(head,hair,0,-.079,-.034,.745,.668,.639);
 ball(head,pinkFace,0,.013,.065,.675,.59,.595);
 for(const d of [-1,1]){
  ball(head,pinkFace,d*.313,-.011,.059,.153,.205,.164);
  ball(head,rosy,d*.312,-.014,.119,.087,.109,.061);
  const eye=group(head,d*.146,.038,.315);eye.rotation.y=d*.282;
  ball(eye,0xfff3e2,0,0,.011,.133,.136,.065);
  ball(eye,0x77687f,0,-.004,.039,.078,.098,.037);
  ball(eye,0x433542,0,-.002,.058,.046,.067,.029);
  ball(eye,cream,-.016,.024,.076,.023,.023,.011,.14);
  ball(head,trim,d*.153,.126,.309,.158,.042,.054).rotation.z=d*.15;
  ball(head,rosy,d*.218,-.067,.289,.132,.087,.044);
  ball(head,hair,d*.283,-.151,.106,.202,.316,.219).rotation.z=d*.15;
 }
 // Scalloped beard terminates in a smooth curved point, with little relief veins.
 ball(head,beard,0,-.246,.132,.639,.427,.433);
 ball(head,trim,0,-.380,.179,.395,.381,.319).rotation.x=.13;
 ball(head,0xf3e2d6,0,-.480,.198,.229,.209,.245);
 for(const d of [-1,1]){
  ball(head,0xf9e8d9,d*.174,-.329,.234,.219,.291,.207).rotation.z=-d*.27;
  curveMesh(head,0xebd9d3,[[d*.163,-.218,.315],[d*.156,-.312,.342],[d*.094,-.406,.323]],.009,0,10);
 }
 ball(head,0x9f5a66,0,-.192,.361,.137,.075,.036);
 for(const d of [-1,1]){
  ball(head,trim,d*.075,-.137,.372,.185,.085,.111).rotation.z=d*.23;
  ball(head,beard,d*.146,-.146,.339,.143,.066,.086).rotation.z=d*.41;
 }
 ball(head,0xe39e90,0,-.060,.389,.148,.105,.131);
 ball(head,0xffc4a7,-.019,-.036,.443,.059,.038,.037);
 const bonnet=group(head,-.008,.272,-.027);
 bonnet.rotation.z=.16;
 ball(bonnet,trim,0,0,0,.735,.153,.675);
 ball(bonnet,shirt,-.050,.123,-.008,.640,.278,.567);
 cone(bonnet,coat,-.183,.253,-.021,.407,.417,.358).rotation.z=.63;
 ball(bonnet,coat,-.271,.299,.012,.285,.202,.263);
 ball(bonnet,trim,-.373,.306,.052,.193,.200,.205);
 // A broad, diffuse ground shadow works in the software renderer too.
 ball(q,0xa5b5d4,0,.015,.049,.91,.022,.61);
 q.userData.updateSanta=(time,done)=>{
  head.rotation.y=Math.sin(time*.73)*.11;head.rotation.z=Math.sin(time*.92)*.026;
  arms[1].rotation.z=done[6]?1.61+Math.sin(time*6.1)*.24:.24;
  arms[1].rotation.x=done[6]?-.62:-.13+Math.sin(time*1.45)*.025;
 };
 return q;
}
const zoneColors=[0x506582,0x7e595e,0x789da5,0x283958];
const zones=['별빛 광장','선물 공방','눈꽃 우체국','썰매 언덕'];
export {zones};
export function makeWorld(idx){
 const scene=new T.Scene();
 scene.background=new T.Color(zoneColors[idx]);
 scene.fog=new T.FogExp2(zoneColors[idx],[.031,.027,.035,.028][idx]);
 scene.userData.sky=[['#4a5c80','#7086a0'],['#8b6970','#b18b7d'],['#7399a8','#a6c6c9'],['#24314e','#56729a']][idx];
 scene.add(new T.HemisphereLight([0xffead8,0xffe6cf,0xe6faff,0xd7e6ff][idx],[0x888eb2,0xb5808e,0x7e9eb1,0x9998c8][idx],[1.68,1.57,1.72,1.59][idx]));
 const key=new T.DirectionalLight([0xffe2bd,0xffd0a0,0xe6f8ff,0xffd7b3][idx],[1.77,2.08,1.56,1.74][idx]);key.position.set(-6,11,8);scene.add(key);
 const fill=new T.DirectionalLight([0xb8d6ff,0xffded1,0xa6e5ed,0x96c6fc][idx],[.73,.53,.80,1.08][idx]);fill.position.set(4,4,-8);scene.add(fill);
 const obstacles=[], items=[], lamps=[], actors=[], changes=[];
 function prop(id,label,x,z,height,mesh,range=1.55,radius=0){
  items.push({id,label,x,z,he:height,mesh,range});
  if(radius)obstacles.push({x,z,r:radius});
  return mesh;
 }
 const ground=[0xb9c9e0,0xe0b19a,0xc6dcdf,0x9caed7];
 box(scene,ground[idx],0,-.285,0,43,.54,42);
 const interior=idx===1;
 [plazaDecor,workshopDecor,postDecor,hillDecor][idx](scene,obstacles);
 const gate=(id,n,x,z)=>{
  const prefab=group(scene,x,0,z);
  for(const side of [-1,1]){
   box(prefab,wood,side*.76,.95,0,.21,1.9,.22);
   ball(prefab,gold,side*.76,2.001,0,.22,.26,.22,.44);
  }
  box(prefab,deep,0,1.83,0,1.78,.39,.23);star(prefab,0,1.845,.139,.26);
  prop(id,n,x,z,2.37,prefab,1.34,0);
 };
 function nana(x,z,label='나나'){
  const n=cat(scene,true);n.root.position.set(x,0,z);n.root.rotation.y=.16;actors.push(n);
  prop('nana',label,x,z,2.23,n.root,1.48,.41);
 }
 if(idx===0){
  const t=fir(scene,.2,-1.37,1.49,true);const top=star(t,0,3.39,.015,.61);top.visible=false;
  lamps.push(top);
  prop('tree','마을 트리',.2,-1.37,5.17,t,2.29,1.55);
  prop('basket','장식 바구니',3.52,1.45,1.39,basket(scene,3.52,1.45,1.01),1.54,.56);
  prop('board','트리 장식 안내',-3.57,-.64,1.97,board(scene,-3.57,-.64),1.59,.52);
  nana(-2.87,3.06);
  gift(scene,-1.21,0,-.79,.55,0x8fa6c0);gift(scene,1.14,0,-.77,.6,0xa57191);gift(scene,.85,0,-.04,.455,0x69aa97);
  gate('next','선물 공방',3.05,-5.3);
 }else if(idx===1){
  const a=table(scene,3.13,-.29,2.4);
  gift(a,-.62,1,0,.58,0x78aa91);gift(a,.24,1,-.2,.45,0xbd6c73);gift(a,.8,1,.18,.38,0xe5c08a);
  prop('bench','포장 작업대',3.13,-.29,2.04,a,1.77,.85);
  const d=table(scene,-3.55,-1.71,1.46);
  box(d,0xeed4a3,0,1.022,0,.77,.062,.72);for(let j=0;j<3;j++)box(d,[red,pine,gold][j],-.22+j*.22,1.076,0,.145,.054,.36);
  prop('order','산타의 주문표',-3.55,-1.71,1.53,d,1.57,.65);
  const r=group(scene,-.38,0,-4.62);box(r,wood,0,.416,0,1.8,.835,.722);box(r,lightWood,0,.865,0,1.91,.134,.83);
  const packed=Array.from({length:3},(_,j)=>gift(r,-.53+j*.57,.93,0,.37,holly[j]));
  changes.push((t,done)=>packed.forEach(o=>o.visible=done[3]));
  prop('rack','완성 선반',-.38,-4.62,1.74,r,1.55,.59);
  nana(-3.12,2.96);
  gate('next','눈꽃 우체국',3.48,-5.53);gate('back','별빛 광장',-3.45,5.05);
 }else if(idx===2){
  snowman(scene,4.78,2.66);obstacles.push({x:4.78,z:2.66,r:.55});
  prop('mail','편지 우체통',-3.16,-.5,2.15,mailbox(scene,-3.16,-.5),1.53,.55);
  const mapX=-.38,mapZ=-3.62;
  const dispatchBoard=board(scene,mapX,mapZ,0x517b82);
  prop('map','배달 지도',mapX,mapZ,1.94,dispatchBoard,1.55,.54);
  const flag=reindeerFlag(scene,3.83,-4.22,changes);
  prop('flag','순록 배달 깃발',3.83,-4.22,2.76,flag,1.62,.38);
  nana(-2.7,2.8);
  for(let i=0;i<3;i++)gift(scene,-3.3+i*.61,0,-3.04,.49+i*.06,holly[i]);
  gate('next','썰매 언덕',1.53,-5.56);gate('back','선물 공방',-3.48,5.2);
 }else{
  for(let j=0;j<3;j++)gift(scene,-1.42-j*.52,0,-5.12+.03*j,.46+.11*j,holly[(j+2)%5]);
  const santaModel=santa(scene,-3.36,-1.8);santaModel.scale.setScalar(1.10);santaModel.rotation.y=.17;changes.push(santaModel.userData.updateSanta);prop('santa','산타 할아버지',-3.36,-1.8,2.66,santaModel,1.54,.55);
  const sled=sleigh(scene,.44,-4.05);
  prop('sleigh','산타의 썰매',.44,-4.05,1.97,sled,1.84,.9);
  changes.push((t,done,flight)=>{const amount=flight?Math.min(1.15,(performance.now()-flight)/1050):0;sled.position.y=amount*amount*2.1;sled.position.x=.44+amount*1.45;sled.rotation.z=amount*.14;});
  const control=table(scene,3.4,-.12,1.64);
  for(let i=0;i<3;i++){
   const tone=[0xe7a98d,0xf5d18b,0xa1cdd6][i],d=group(control,-.51+i*.51,1,0);
   round(d,wood,0,.032,0,.37,.074,.37);const light=ball(d,tone,0,.191,0,.291,.317,.291,.12);
   changes.push((t,done)=>{light.material=color(tone,done[6]?1.34:.12)});
  }
  prop('lights','썰매 신호등',3.4,-.12,1.83,control,1.56,.65);
  nana(-2.92,2.84);
  gate('back','눈꽃 우체국',-3.81,5.2);
 }
 const c=cat(scene);c.root.position.set(0,0,4.06);
 let lastAnimationAt=null;
 const flakes=interior?[]:Array.from({length:idx===2?24:36},(_,i)=>{
  const q=ball(scene,0xf8fcff,0,0,0,.035+(i%5)*.008,.035+(i%5)*.008,.035+(i%5)*.008,.35);
  return {q,x:Math.sin(i*423.39)*10.8,z:Math.cos(i*32.21)*10.7,h:i*3.21%7};
 });
 function update(t,moving,done,flight){
  for(const change of changes)change(t,done,flight);
  const dt=lastAnimationAt===null?0:Math.min(.065,Math.max(0,t-lastAnimationAt));lastAnimationAt=t;
  animateCat(c,dt,moving);for(const n of actors)animateCat(n,dt,false);
  for(const f of flakes){f.q.position.set((idx===2?Math.max(2.1,Math.abs(f.x)):f.x)+Math.sin(t*.6+f.h)*.42,(f.h+70-t*.62%7)%7,f.z+Math.cos(t*.7+f.h)*.28)}
  if(lamps[0]){lamps[0].visible=done[1];if(done[1])lamps[0].rotation.y=Math.sin(t*1.15)*.32;}
 }
 return {scene,items,obstacles,c,update};
}
