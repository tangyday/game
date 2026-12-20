// Nighttail joint rig, with café costumes and Coco/Nana guest palettes.
export function makeHero(H,variant="nana") {
 const root=new H.Group(), actor=new H.Group();root.name=variant;root.add(actor);
 const {PI,sin,cos,abs,max,min}=Math;
 const cap=(x,a,b)=>max(a,min(b,x)),mix=(x,y,k,dt)=>x+(y-x)*(1-Math.exp(-k*dt));
 const lit=new H.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0,emissive:0x15152c,emissiveIntensity:.14});
 const glow=new H.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 const shadowMat=new H.MeshBasicMaterial({color:0x090719,transparent:true,opacity:.41,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const cache=new Map(), cacheGeo=(k,f)=>{if(!cache.has(k))cache.set(k,f());return cache.get(k)};
 const entries=[],obj=(p,x=0,y=0,z=0)=>{const o=new H.Group();o.rotation.order='YXZ';o.position.set(x,y,z);p.add(o);o.parts=[[],[]];entries.push(o);return o;};
 const v=(x,y,z)=>new H.Vector3(x,y,z);
 const matrix=new H.Matrix4(), normal=new H.Matrix3(), rot=new H.Euler(0,0,0,'YXZ'), q=new H.Quaternion(), pp=v(0,0,0),nn=v(0,0,0),up=v(0,1,0);
 const colors=new Map();
 function geo(o,g,c,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0,override=null){
  matrix.copy(override||new H.Matrix4().compose(v(x,y,z),q.setFromEuler(rot.set(rx,ry,rz)),v(w,h,d)));
  normal.getNormalMatrix(matrix);
  let color=colors.get(c);if(!color){color=new H.Color('#'+c.replace(/^!/,'')).toArray();colors.set(c,color);}
  const pos=g.attributes.position,ns=g.attributes.normal,idx=g.index,glowing=c[0]==='!';
  let b=o.parts[+glowing][0];if(!b){b={p:[],n:[],c:[],i:[]};o.parts[+glowing].push(b);}
  const base=b.p.length/3;
  for(let j=0;j<pos.count;j++){
   pp.fromBufferAttribute(pos,j).applyMatrix4(matrix);b.p.push(pp.x,pp.y,pp.z);
   nn.fromBufferAttribute(ns,j).applyNormalMatrix(normal);b.n.push(nn.x,nn.y,nn.z);
   b.c.push(...color);
  }
  if(idx){for(let j=0;j<idx.count;j++)b.i.push(base+idx.array[j]);}
  else for(let j=0;j<pos.count;j++)b.i.push(base+j);
 }
 const sphere=(o,x,y,z,w,h,d,c,a=0,b=0,r=0,s=12)=>geo(o,cacheGeo('s'+s,()=>new H.SphereGeometry(1,s,max(5,Math.floor(s*.63)))),c,x,y,z,w,h,d,a,b,r);
 const bead=(o,x,y,z,r,c,n)=>sphere(o,x,y,z,r,r,r,c,0,0,0,n);
 const cyl=(t,n)=>cacheGeo('c'+t+'/'+n,()=>new H.CylinderGeometry(t,1,1,n));
 const cone=(o,x,y,z,b,t,h,c,n=14,rx=0,ry=0,rz=0)=>geo(o,cyl(t/b,n),c,x,y,z,b,h,b,rx,ry,rz);
 const rolled=cacheGeo('rounded',()=>{
  const g=new H.BoxGeometry(1,1,1,8,8,8),p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
   pp.fromBufferAttribute(p,i);nn.set(cap(pp.x,-.36,.36),cap(pp.y,-.36,.36),cap(pp.z,-.36,.36));
   pp.sub(nn).normalize();n.setXYZ(i,pp.x,pp.y,pp.z);nn.addScaledVector(pp,.14);p.setXYZ(i,nn.x,nn.y,nn.z);
  }return g;
 });
 const round=(o,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>geo(o,rolled,c,x,y,z,w,h,d,rx,ry,rz);
 const torus=(o,x,y,z,r,t,c,rx=0,ry=0,rz=0,n=16)=>geo(o,cacheGeo('t'+t/r+'/'+n,()=>new H.TorusGeometry(1,t/r,6,n)),c,x,y,z,r,r,r,rx,ry,rz);
 function rod(o,start,end,r,c,n=6){
  const a=v(...start),b=v(...end),delta=b.clone().sub(a),len=delta.length();
  geo(o,cyl(1,n),c,0,0,0,1,1,1,0,0,0,new H.Matrix4().compose(a.add(b).multiplyScalar(.5),q.setFromUnitVectors(up,delta.normalize()),v(r,len,r)));
 }
 const curve=(o,p,r,c,m=10,n=6)=>{const g=new H.TubeGeometry(new H.CatmullRomCurve3(p.map(x=>v(...x))),m,r,n,false);geo(o,g,c);g.dispose();};
 function cut(o,p,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,b=.055){
  const g=cacheGeo('p'+p.flat().join('/')+'/'+b,()=>{
   const s=new H.Shape();s.moveTo(...p[0]);p.slice(1).forEach(a=>s.lineTo(...a));s.closePath();
   return new H.ExtrudeGeometry(s,{depth:1,bevelEnabled:!!b,bevelSegments:2,bevelSize:b,bevelThickness:b,steps:1,curveSegments:2}).translate(0,0,-.5);
  });
  geo(o,g,c,x,y,z,w,h,d,rx,ry,rz);
 }
 const starPath=Array.from({length:10},(_,i)=>[sin(i*PI/5)*(i%2?.54:1),cos(i*PI/5)*(i%2?.54:1)]);
 const star=(o,x,y,z,r,c,ry=0)=>cut(o,starPath,x,y,z,r,r,r*.29,c,0,ry,0,.06);

 const pal={
 nana:['ae7850','855836','edbd77','669988','f2d5a6','729941'],
 coco:['f6ede5','ddd6cf','f5d38d','82acd3','90b5da','79bcdf'],
 orange:['e6a055','c07d44','f6cc72','dd916a','d68c77','cc963d'],
 tux:['423947','302936','e8b85f','b58fa4','b58fa4','77654b']
 }[variant];
 const [black,ink,gold,silk,clothes,iris]=pal,body=obj(actor,0,.46,0),head=obj(body,0,.525,0);
 const legs=[],arms=[],hands=[],ears=[],eyes=[],tail=[],tails=[];
 sphere(body,0,.085,0,.252,.341,.216,clothes,0,0,0,16);
 cone(body,0,.044,0,.252,.221,.205,clothes,16);
 if(variant!=='nana'){
  cone(body,0,-.054,0,.251,.248,.031,'583c3c',16);
  round(body,0,-.049,.246,.089,.07,.025,gold);
  for(let j=0;j<2;j++)bead(body,0,.07+j*.064,.232,.023,gold);
 }else{
  // Preserve the two bib buttons above the apron skirt, with the lower
  // button slightly higher than before to leave a clear gap to the pocket.
  bead(body,0,.082,.236,.023,gold);
  bead(body,0,.134,.232,.023,gold);
 }
 sphere(head,0,0,0,.43,.354,.341,black,0,0,0,22);
 cut(head,[[-.1,0],[.08,-.035],[.13,.12],[-.035,.055]],-.02,.313,-.026,.73,.58,.075,black,0,0,-.17,.02);
 const earShape=[[-.21,-.085],[-.16,.27],[-.118,.33],[-.06,.30],[.18,.04],[.16,-.07]];
 for(const i of [-1,1]){
  const leg=obj(actor,i*.126,.352,0),arm=obj(body,i*.244,.235,0),cuff=obj(arm,0,-.165,0);
  sphere(leg,0,-.104,0,.098,.161,.101,ink,0,0,0,11);
  sphere(leg,0,-.25,.036,.113,.108,.151,black);
  sphere(leg,0,-.30,.048,.108,.044,.138,ink);
  cone(leg,0,-.187,0,.106,.104,.04,'513440',10);
  sphere(arm,0,-.069,0,.104,.15,.105,clothes);
  cone(cuff,0,-.018,0,.09,.097,.064,'4a4151');
  sphere(cuff,0,-.119,.016,.095,.127,.103,black);
  sphere(cuff,i*.04,-.116,.094,.038,.053,.038,ink);
  legs.push(leg);arms.push(arm);hands.push(cuff);
  sphere(head,i*.251,-.059,.067,.174,.172,.187,black,0,0,0,14);
  const e=obj(head,i*.247,.204,-.029),p=earShape.map(([x,y])=>[-x*i,y]);
  cut(e,p,0,0,0,.88,.89,.184,black,0,0,0,.036);
  cut(e,p,i*.031,.032,.104,.54,.55,.013,'bd6574',0,0,0,.014);
  sphere(e,-i*.03,-.01,-.06,.143,.093,.079,black);
  // Nana's ears are left natural, without the old ring or bead accessory.
  ears.push(e);
  const eye=obj(head,.171*i,.006,.293);eye.rotation.y=.34*i;
  sphere(eye,0,0,.001,.084,.109,.039,iris,0,0,0,15);
  sphere(eye,0,-.005,.021,.078,.096,.032,'!'+iris,0,0,0,14);
  sphere(eye,-.007*i,.012,.042,.054,.083,.025,'!0d1121',0,0,0,15);
  sphere(eye,-.029,.053,.065,.022,.024,.009,'!fffef5',0,0,0,10);
  bead(eye,.028,.003,.061,.009,'!fffdf0');
  sphere(head,i*.273,-.06,.259,.044,.017,.019,'914b59',0,i*.54,0);
  for(let k=0;k<2;k++)rod(head,[i*.29,-.063-k*.034,.213],[i*.485,-.041-k*.09,.216],.0065,'454454',5);
  if(variant==='orange'||variant==='tux')sphere(head,i*.183,.145,.268,.044,.012,.01,ink,0,.35*i,.32*i);

  eyes.push(eye);
 }
 if(variant!=='coco'){
  for(const k of [-1,0,1])sphere(head,k*.086,.211+Math.abs(k)*.02,.258,.021,.071,.013,ink,-.32,k*.3,-k*.36);
 }else{
  // Coco's two soft grey forehead markings, shaped directly on the head surface.
  // Build shallow curved patches (not free-standing spheres) so they follow the fur.
  for(const k of [-1,1]){
   const centerX=k*.081,centerY=.250+(k===1?.003:0),angle=k*.20;
   const p=[],n=[],indices=[],segments=28,rings=5;
   function point(x,y){
    const z=.341*Math.sqrt(Math.max(0,1-(x/.43)**2-(y/.354)**2));
    const norm=v(x/(.43*.43),y/(.354*.354),z/(.341*.341)).normalize();
    p.push(x+norm.x*.004,y+norm.y*.004,z+norm.z*.004);n.push(norm.x,norm.y,norm.z);
   }
   point(centerX,centerY);
   for(let ring=1;ring<=rings;ring++)for(let j=0;j<segments;j++){
    const a=j*PI*2/segments,rad=ring/rings;
    const xx=cos(a)*.044*(.82+.18*sin(a))*(1+.05*cos(3*a)),yy=sin(a)*.053;
    point(centerX+rad*(xx*cos(angle)-yy*sin(angle)),centerY+rad*(xx*sin(angle)+yy*cos(angle)));
   }
   for(let j=0;j<segments;j++)indices.push(0,1+j,1+(j+1)%segments);
   for(let ring=1;ring<rings;ring++)for(let j=0;j<segments;j++){
    const a=1+(ring-1)*segments+j,b=1+(ring-1)*segments+(j+1)%segments,c=a+segments,d=b+segments;
    indices.push(a,c,b,b,c,d);
   }
   const patch=new H.BufferGeometry();
   patch.setAttribute('position',new H.Float32BufferAttribute(p,3));
   patch.setAttribute('normal',new H.Float32BufferAttribute(n,3));patch.setIndex(indices);
   geo(head,patch,'aaa4a3');patch.dispose();
  }
 }
 if(variant==='tux'||variant==='coco')sphere(head,0,-.096,.265,.223,.153,.104,'f8eee3',0,0,0,16);
 if(variant==='nana'){
  sphere(head,0,-.111,.257,.213,.143,.098,'e5bd97',0,0,0,16);
  round(body,0,.137,.212,.294,.239,.048,'739f8b');
  // Move the skirt and its single pocket slightly forward so the pale
  // torso cannot poke through the green apron in the gap above the pocket.
  round(body,0,-.005,.219,.434,.175,.06,'739f8b');
  round(body,0,-.026,.259,.179,.088,.025,'a4cdb1');
  round(body,-.068,.19,.244,.102,.040,.012,'fff0ca');
 }
 // Set facial details in front of the raised cream muzzle, not inside it.
 const smile=variant==='tux'?'!69444f':'!985c63';
 cut(head,[[-.83,.19],[-.38,.51],[.39,.51],[.83,.19],[0,-.54]],0,-.067,.383,.063,.044,.023,'!cf7886',0,0,0,.085);
 bead(head,-.011,-.063,.399,.006,'!f5c2c4');
 curve(head,[[0,-.079,.395],[0,-.094,.388],[0,-.101,.378]],.0075,smile,7,6);
 for(const i of [-1,1])curve(head,[[0,-.098,.383],[i*.021,-.117,.370],[i*.043,-.115,.367],[i*.061,-.103,.370]],.009,smile,10,6);
 if(variant!=='nana'){
  const scarf=obj(body,0,.275,0);
  sphere(scarf,0,0,0,.288,.118,.282,silk,0,0,0,16);
  cone(scarf,0,-.049,0,.251,.284,.053,silk,18);
  bead(scarf,.184,0,-.217,.092,silk);
  for(let i=0;i<2;i++){
   const fabric=obj(scarf,.18,0,-.212);
   round(fabric,0,-.164,-.053,.112,.346,.056,silk,.28);
   round(fabric,0,-.298,-.092,.114,.03,.059,gold,.28);tails.push(fabric);
  }
  bead(scarf,0,-.04,.283,.068,gold);bead(scarf,0,-.039,.331,.024,'!fff1a9');
 }else{
  round(body,-.105,.247,.184,.033,.135,.029,'739f8b',-.48,0,-.15);
  round(body,.105,.247,.184,.033,.135,.029,'739f8b',-.48,0,.15);
 }
 let joint=obj(body,.03,-.074,-.127);
 for(let i=0;i<8;i++){
  sphere(joint,0,0,-.059,.064+.008*sin(i*.48),.068,.109,variant==='coco'?(i===7?'fff3e7':'aba9ad'):(i%2?black:ink),0,0,0,9);
  tail.push(joint);if(i<7)joint=obj(joint,0,0,-.102);
 }

 for(const group of entries){
  group.parts.forEach(([b],i)=>{
   if(!b)return;
   const g=new H.BufferGeometry();
   g.setAttribute('position',new H.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new H.Float32BufferAttribute(b.n,3));g.setAttribute('color',new H.Float32BufferAttribute(b.c,3));g.setIndex(b.i);
   const mesh=new H.Mesh(g,i?glow:lit);mesh.castShadow=!i;group.add(mesh);
  });delete group.parts;
 }
 for(const g of cache.values())g.dispose();cache.clear();

 const size=32,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4,r=(x/(size-1)-.5)**2*4+(y/(size-1)-.5)**2*4;
  data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*max(0,1-r)**2.4);
 }
 const texture=new H.DataTexture(data,size,size);texture.minFilter=texture.magFilter=H.LinearFilter;texture.needsUpdate=true;
 shadowMat.map=texture;
 const shadow=new H.Mesh(new H.PlaneGeometry(1.62,1.1),shadowMat);
 shadow.rotation.x=-PI/2;shadow.position.set(0,.018,.05);root.add(shadow);

 let t=0,step=0,walking=0,running=0,joy=0,lookAngle=0;
 function update(dt, p={}){
  dt=cap(Number.isFinite(dt)?dt:0,0,.065);
  const {x=0,z=0,yaw=0,speed=0,run=false,interact=0,win=false,look=0}=p;
  const velocity=cap(speed,0,6);
  t+=dt;walking=mix(walking,cap(velocity/1.4,0,1),13,dt);
  running=mix(running,run&&velocity>.5?1:0,8,dt);joy=mix(joy,win?1:0,6,dt);
  lookAngle=mix(lookAngle,cap(look||0,-.7,.7),10,dt);
  if(velocity>.04)step+=dt*velocity*(3.2-running*.53);
  else step*=Math.exp(-2.5*dt);if(step>PI*2)step%=PI*2;
  root.position.set(x,0,z);root.rotation.y=PI-yaw;
  const cycle=sin(step),hop=abs(cycle),air=sin(t*2.8),idle=air*.011*(1-walking),bend=sin(cap(interact,0,1)*PI),beat=sin(t*7)*joy;
  actor.position.y=.014+joy*.155*max(0,sin(t*7))+.01*walking;
  actor.rotation.y=joy*.24*sin(t*3.5);
  shadowMat.opacity=.41-actor.position.y*.62;
  body.position.y=.46+idle+(hop-.25)*(.064+.042*running)*walking-.077*bend;
  body.rotation.set(.055*walking+.163*running+.26*bend,.108*cycle*walking-.32*bend,-.053*cycle*walking+beat*.145,'YXZ');
  body.scale.y=1+.013*air;
  head.position.y=.525+idle*.45;
  head.rotation.x=-body.rotation.x*.70+.037*air+.16*bend+.037*hop*walking;
  head.rotation.z=.039*sin(t*1.72)+beat*.12+.023*cycle*walking;
  head.rotation.y=lookAngle+.09*sin(t*.88)*(1-walking)-body.rotation.y*.58;
  const blink=t%4.7;
  for(let j=0;j<2;j++){
   const i=j?1:-1,leg=legs[j],arm=arms[j],hand=hands[j],ear=ears[j],eye=eyes[j];
   leg.rotation.x=-i*cycle*walking*(.71+running*.21)+joy*(j?.34:-.23)*(beat+.32);
   leg.position.y=.352+(hop-.32)*.039*walking+max(0,-i*cycle)*walking*.055;
   leg.position.z=i*cycle*walking*.037;
   arm.rotation.x=i*cycle*(.67+running*.39)*walking-(j?1.51:.7)*bend-.18*joy;
   arm.rotation.z=i*(.113+.064*air+.18*running+.25*bend+joy*(1.34+(j?.28*sin(t*9):.13)));
   hand.rotation.x=-.24-.54*running-.34*bend;hand.rotation.z=.07*i;
   ear.rotation.z=-i*(.078+.05*air+.12*running)+(j?1:0)*(max(0,sin(t*2.12))**24)*.26;
   ear.rotation.x=-.06-.27*running+.063*hop*walking-.19*bend;
   eye.scale.y=blink<.12?max(.085,abs(blink-.06)/.06):1;
  }
  for(let j=0;j<tail.length;j++){
   tail[j].rotation.x=(j===0?-.48:.292)-running*.18+.055*sin(t*4+j*.69)+joy*sin(t*8-j*.4)*.08;
   tail[j].rotation.y=(j===0?-.32:-.073)+.117*sin(t*2.65-j*.39)+.041*cycle*walking;
  }
  tails.forEach((o,j)=>{
   o.rotation.z=.69+(j?-.39:.21)+sin(t*4.3+j*.4)*.16+.2*joy;
   o.rotation.x=.23+j*.17+.8*walking+.27*running+.14*sin(t*6+j);
  });
 }
 update(0);
 return {root,update};
}
