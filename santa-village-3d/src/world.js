import * as T from './vendor/three.module.min.js';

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
const earGeo=(()=>{const s=new T.Shape();s.moveTo(-.25,-.18);s.quadraticCurveTo(-.24,.12,-.12,.51);s.quadraticCurveTo(-.08,.64,.015,.56);s.quadraticCurveTo(.15,.43,.25,-.14);s.closePath();return new T.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSize:.04,bevelThickness:.034,bevelSegments:2,steps:1,curveSegments:5})})();
function santaHat(p,y,x=0){
 const h=group(p,x,y,0);h.rotation.z=-.17;
 ball(h,cream,0,0,0,.72,.18,.69);cone(h,red,.018,.29,0,.62,.59,.62).rotation.z=.18;
 ball(h,red,-.12,.45,.02,.38,.31,.39);ball(h,cream,-.236,.565,.032,.21,.218,.213);return h;
}
export function cat(p,isNana=false){
 const root=group(p),rig=group(root);const fur=isNana?0xb88058:0xfffafa,dark=isNana?0x704737:0x9d9da8,white=isNana?0xf6d7ac:0xfffbf7;
 const gaze=0x292132, pink=0xc98186;
 ball(rig,red,0,.586,0,.69,.79,.49);ball(rig,cream,0,.335,0,.72,.124,.526);
 box(rig,0x483537,0,.465,.249,.522,.096,.026);box(rig,gold,0,.465,.269,.148,.112,.044);
 box(rig,0x66444a,0,.465,.295,.085,.059,.01);
 ball(rig,cream,0,.878,.012,.65,.145,.535);
 const legs=[],arms=[];
 for(const side of [-1,1]){
  const l=group(rig,side*.163,.35,.013);
  ball(l,red,0,-.09,0,.22,.27,.242);ball(l,white,0,-.249,.068,.252,.212,.34);legs.push(l);
  const arm=group(rig,side*.308,.74,.03);arm.rotation.z=side*.14;
  ball(arm,red,side*.062,-.14,.003,.243,.374,.245);
  ball(arm,cream,side*.102,-.264,.023,.213,.125,.222);
  ball(arm,white,side*.109,-.33,.03,.23,.2,.24);arms.push(arm);
 }
 const tail=group(rig,0,.41,-.23);
 const pts=[[0,0,0],[.11,.025,-.21],[.24,.08,-.4],[.365,.19,-.49],[.405,.32,-.535],[.37,.41,-.552]];
 for(let j=0;j<pts.length-1;j++){
  const cc=isNana?(j%2?fur:dark):(j===4?white:dark);
  bend(tail,cc,pts[j],pts[j+1],.106-j*.01);
  ball(tail,cc,...pts[j+1],.216-j*.02,.216-j*.02,.216-j*.02);
 }
 const head=group(rig,0,1.145,.015);
 ball(head,fur,0,0,0,.965,.77,.76);
 for(const s of [-1,1]){
  const e=group(head,s*.322,.229,-.072);e.rotation.z=-s*.24;
  piece(e,earGeo,fur,0,0,0,.69,.62,.88);piece(e,earGeo,0xedafb0,0,.021,.139,.44,.39,.33);
  ball(head,white,s*.246,-.142,.288,.365,.266,.216);
  const eye=ball(head,isNana?0x679463:gaze,s*.205,.038,.344,.225,.263,.123);eye.rotation.y=s*.18;
  ball(head,gaze,s*.205,.043,.391,isNana?.147:.188,.205,.071);
  ball(head,0xfff7e3,s*.205-.029,.098,.42,.054,.054,.027,.2);
  ball(head,0xe4cfbb,s*.205+.04,-.014,.419,.025,.024,.014,.06);
  ball(head,pink,s*.319,-.103,.369,.107,.058,.028);
  const mound=ball(head,dark,s*.127,.241,.292,isNana?.095:.147,isNana?.095:.105,.046);
  mound.rotation.z=s*.39;
  if(isNana){
   for(let i=0;i<3;i++){const h=ball(head,dark,s*(.393-i*.009),.158-i*.084,.231+i*.022,.157,.038,.056);h.rotation.z=s*-.31}
  }
  bend(head,0x744b50,[0,-.135,.424],[s*.056,-.18,.409],.012);
  bend(head,0x744b50,[s*.056,-.18,.409],[s*.113,-.166,.395],.012);
 }
 ball(head,pink,0,-.106,.422,.134,.088,.078);
 santaHat(head,.337,.032);
 return {root,rig,head,legs,arms,tail};
}
export function animateCat(c,time,moving=false){
 const gait=moving?Math.sin(time*11):0;
 c.legs[0].rotation.x=gait*.54;c.legs[1].rotation.x=-gait*.54;
 c.arms[0].rotation.x=-gait*.46;c.arms[1].rotation.x=gait*.46;
 c.tail.rotation.y=Math.sin(time*3)*.23;
 c.rig.position.y=moving?Math.abs(gait)*.058:Math.sin(time*2)*.012;
 c.head.rotation.z=moving?gait*.035:Math.sin(time*1.45)*.035;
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
function santa(p,x,z){
 const q=group(p,x,0,z);
 ball(q,red,0,.57,0,.83,1.01,.59);ball(q,cream,0,.25,.03,.8,.145,.614);
 box(q,0x493638,0,.458,.296,.696,.12,.065);box(q,gold,0,.465,.337,.18,.155,.054);
 ball(q,0xf2bea1,0,1.259,.055,.695,.656,.622);
 ball(q,cream,0,1.056,.254,.69,.52,.348);
 for(const d of [-1,1]){
  ball(q,0x473537,d*.144,1.36,.35,.079,.096,.045);
  ball(q,cream,d*.095,1.195,.434,.239,.105,.112).rotation.z=d*.28;
  bend(q,red,[d*.31,.85,0],[d*.5,.555,.114],.126);
  ball(q,cream,d*.505,.542,.124,.21,.117,.22);
  ball(q,0x73504f,d*.513,.435,.17,.213,.184,.21);
  ball(q,0x493638,d*.186,.113,.094,.27,.202,.405);
 }
 ball(q,0xe6a68f,0,1.282,.381,.128,.113,.113);
 santaHat(q,1.544,.02);return q;
}
const zoneColors=[0x55738b,0x665662,0x647589,0x4c6282];
const zones=['별빛 광장','선물 공방','눈꽃 우체국','썰매 언덕'];
export {zones};
export function makeWorld(idx){
 const scene=new T.Scene();scene.background=new T.Color(zoneColors[idx]);scene.fog=new T.FogExp2(zoneColors[idx],.041);
 scene.add(new T.HemisphereLight(0xfff3e1,0x828cb3,2.07));
 const key=new T.DirectionalLight(0xffe4c5,2.37);key.position.set(-6,11,8);scene.add(key);
 const fill=new T.DirectionalLight(0xb1cdf9,.82);fill.position.set(4,4,-8);scene.add(fill);
 const obstacles=[], items=[], lamps=[], actors=[], changes=[];
 function prop(id,label,x,z,height,mesh,range=1.55,radius=0){
  items.push({id,label,x,z,he:height,mesh,range});
  if(radius)obstacles.push({x,z,r:radius});
  return mesh;
 }
 const palette=[0xd7e7f4,0xe7c5b3,0xd9eaf4,0xd7e4fa];
 box(scene,palette[idx],0,-.29,0,45,.56,45);
 const interior=idx===1;
 if(interior){
  box(scene,0xc49382,0,-.041,0,18,.085,14);
  for(let i=-9;i<=9;i++)box(scene,0xb18077,i*.94,-.001,0,.036,.014,13.95);
  box(scene,0x7c5057,0,1.3,-7.35,18,2.6,.35);
  for(let i=-8;i<=8;i++)box(scene,i%2?0xa56b69:0x955f67,i*1.05,1.32,-7.15,1.01,2.58,.12);
  for(const x of [-5.2,0,5.2]){
   box(scene,wood,x,1.78,-7.06,2.3,1.3,.26);
   box(scene,gold,x,1.78,-6.9,2.06,1.08,.08,.28);
   box(scene,cream,x,1.78,-6.825,.091,1.09,.11);box(scene,cream,x,1.78,-6.825,2.07,.066,.11);
  }
  box(scene,0x658278,0,.017,-.1,4.8,.018,8.4);
  for(const x of [-2.24,2.24])box(scene,0xf0dac2,x,.029,-.1,.056,.016,8.34);
  for(const x of [-7,7]){fir(scene,x,-4.9,.83,true);for(let j=0;j<3;j++)gift(scene,x+.29*j,.02,-3.9-.52*j,.5+j*.08,holly[j]);}
 }else{
  for(let i=0;i<17;i++){
   const z=-8.48+i*1.035,x=Math.sin(z*.32)*.8;
   ball(scene,idx===3?0xb4cce3:0xb9cfdc,x,-.023,z,3.5,.085,1.79);
  }
  for(let i=0;i<30;i++){
   const side=i%2?1:-1,z=-11+(i%15)*1.575,x=side*(3.75+(i*7%9)*.68);
   if(Math.abs(x)<6.85&&z>-7&&z<6)continue;
   fir(scene,x,z,.55+(i%5)*.116);
  }
  for(let j=0;j<13;j++){
   const x=-18+j*3.05;
   ball(scene,j%2?0xc1d6e8:0xcee0ef,x,.15,-13.1+(j%3)*-.65,7.6,1.34+j%3*.63,6.9);
  }
  for(const z of [-4.7,-.3,4.2])for(const x of [-5.3,5.3])post(scene,x,z);
  for(let j=0;j<8;j++)ball(scene,snow,(j%2?-1:1)*(5.6+(j%4)*.61),-.04,-5.8+j*1.49,1.4,.286,1.3);
 }
 if(idx!==1){
  const yy=idx===3?3.05:3.27;
  for(let j=0;j<25;j++){
   const x=-6+j*.5,y=yy+.027*x*x;
   if(j) {const px=x-.5;bend(scene,0x967c81,[px,yy+.027*px*px,-6.55],[x,y,-6.55],.022);}
   ball(scene,holly[j%5],x,y-.093,-6.55,.126,.18,.126,1.5);
  }
 }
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
  cabin(scene,-6.8,-7.95,1.22,0x9c657f);cabin(scene,6.9,-8.05,1.27,0x8c5968);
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
  cabin(scene,3.23,-7.63,1.16,0x688c92);cabin(scene,-6.7,-8.44,1.33,0x9c6d79);
  snowman(scene,4.78,2.66);obstacles.push({x:4.78,z:2.66,r:.55});
  prop('mail','편지 우체통',-3.16,-.5,2.15,mailbox(scene,-3.16,-.5),1.53,.55);
  prop('map','배달 지도',3.44,-.95,1.95,board(scene,3.44,-.95),1.55,.54);
  const flag=group(scene,-.37,0,-4.43);
  round(flag,wood,0,1.0,0,.125,2,.125);round(flag,cream,0,.105,0,.448,.21,.448);
  ball(flag,gold,0,2.032,0,.16,.16,.16,.22);
  const fabric=group(flag,.05,.85,0);
  box(fabric,red,.35,-.188,0,.72,.44,.085);star(fabric,.286,-.188,.055,.225);
  changes.push((t,done)=>{fabric.position.y=done[5]?1.95+Math.sin(t*2.9)*.022:.85;fabric.rotation.y=Math.sin(t*3.4)*.13});
  prop('flag','우체국 배달 깃발',-.37,-4.43,2.49,flag,1.5,.37);
  nana(-2.7,2.8);
  for(let i=0;i<3;i++)gift(scene,-3.3+i*.61,0,-3.04,.49+i*.06,holly[i]);
  gate('next','썰매 언덕',3.54,-4.65);gate('back','선물 공방',-3.48,5.2);
 }else{
  cabin(scene,-6.16,-7.75,1.17,0x936677);snowman(scene,5.72,-3.42);
  const santaModel=santa(scene,-3.36,-1.8);prop('santa','산타 할아버지',-3.36,-1.8,2.37,santaModel,1.54,.55);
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
 const shadows=[c,...actors].map(ca=>{const sh=ball(scene,interior?0x92786c:0xa9bed5,ca.root.position.x,.014,ca.root.position.z,.84,.024,.55);return sh});
 const flakes=interior?[]:Array.from({length:39},(_,i)=>{
  const q=ball(scene,0xf8fcff,0,0,0,.035+(i%5)*.008,.035+(i%5)*.008,.035+(i%5)*.008,.35);
  return {q,x:Math.sin(i*423.39)*10.8,z:Math.cos(i*32.21)*10.7,h:i*3.21%7};
 });
 function update(t,moving,done,flight){
  for(const change of changes)change(t,done,flight);
  animateCat(c,t,moving);for(const n of actors)animateCat(n,t+1.2,false);
  [c,...actors].forEach((n,i)=>{shadows[i].position.x=n.root.position.x;shadows[i].position.z=n.root.position.z});
  for(const f of flakes){f.q.position.set(f.x+Math.sin(t*.6+f.h)*.42,(f.h+70-t*.62%7)%7,f.z+Math.cos(t*.7+f.h)*.28)}
  if(lamps[0]){lamps[0].visible=done[1];if(done[1])lamps[0].rotation.y=Math.sin(t*1.15)*.32;}
 }
 return {scene,items,obstacles,c,update};
}
