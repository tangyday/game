// Nighttail walk/blink rig, with hand-shaped Coco/Nana holiday models.
export function makeHero(H,variant="nana",seated=false,santa=false) {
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
 nana:['ae8467','745543','edbd77','669988','f2d5a6','78a955'],
 coco:['f4ebe1','d6c9c2','f5d38d','82acd3','90b5da','80acd7'],
 orange:['e6a055','c07d44','f6cc72','dd916a','d68c77','cc963d'],
 tux:['423947','302936','e8b85f','b58fa4','b58fa4','77654b']
 }[variant];
 const [black,ink,gold,silk,_,iris]=pal,clothes=santa?"ad3d4e":black,body=obj(actor,0,.46,0),head=obj(body,0,.525,0);
 const legs=[],arms=[],hands=[],ears=[],eyes=[],tail=[],tails=[];
 sphere(body,0,.085,0,.252,.341,.216,clothes,0,0,0,16);
 cone(body,0,.044,0,.252,.221,.205,clothes,16);
 if(!santa){ sphere(body,0,.124,.124,.17,.26,.112,variant==='coco'?'f8eee3':'e5bd97');}
 else {
  const coatRed='ad3d4e', redLight='bf4b59', hem='fff0e3', belt='49313a', brass='efbf73';
  // The costume is bound to the existing body, head and sleeve joints.
  // Fur and tailoring are built on the original paw rig.
  sphere(body,0,-.151,-.002,.238,.052,.212,hem,0,0,0,18);
  geo(body,cyl(1,20),belt,0,.02,0,.258,.061,.224);
  round(body,0,.019,.252,.129,.085,.032,brass);
  round(body,0,.019,.272,.088,.049,.014,belt);
  round(body,0,.02,.280,.024,.057,.012,brass);
  sphere(body,0,.143,.218,.032,.112,.031,hem,0,0,0,12);
  for(const y of [.105,.183])bead(body,0,y,.245,.019,brass,12);
  sphere(body,0,.295,.016,.210,.056,.184,hem,0,0,0,18);
  for(const i of [-1,1])for(let j=0;j<4;j++){
   const y=.193-j*.036; sphere(body,i*(.114-j*.012),y,.209+j*.004,.015,.009,.012,'d9878a',0,i*.22,-i*.32,8);
  }
  const cap=obj(head,-.035,.320,-.132);cap.rotation.z=.19;cap.rotation.x=-.074;
  // Low plush brim, shifted back so the ears and forehead markings show.
  sphere(cap,0,0,0,.309,.067,.268,hem,0,0,0,20);
  sphere(cap,-.036,.103,-.015,.274,.151,.237,coatRed,0,0,.15,20);
  cone(cap,-.094,.187,-.022,.188,.047,.21,redLight,18,.16,0,.49);
  sphere(cap,-.159,.238,-.018,.096,.093,.103,coatRed,0,0,.37,14);
  bead(cap,-.206,.271,.004,.068,hem,16);
 }

 // Drop-shaped head: wider through the cheeks, narrower through the forehead.
 const faceGeo=cacheGeo('holiday-face',()=>{
  const g=new H.SphereGeometry(1,30,20),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const y=p.getY(i),cheek=Math.exp(-((y+.28)**2)*10),upper=max(0,y);
   p.setXYZ(i,p.getX(i)*(1+.128*cheek-.095*upper),y,p.getZ(i)*(1+.067*cheek)-.024*upper);
  }
  g.computeVertexNormals();return g;
 });
 geo(head,faceGeo,black,0,.012,-.005,.433,.364,.345);
 const earShape=[[-.20,-.10],[-.192,.045],[-.153,.253],[-.115,.327],[-.083,.348],[-.046,.325],[.04,.235],[.173,.061],[.196,-.044],[.129,-.116]];
 for(const i of [-1,1]){
  const leg=obj(actor,i*.126,.352,0),arm=obj(body,i*.244,.235,0),cuff=obj(arm,0,-.165,0);
  if(seated){
   // The sofa version uses cat anatomy, not the walking rig's human-like arms and feet.
   const repose=obj(actor), paws='fbf1e6';
   sphere(repose,i*.178,.127,-.057,.127,.123,.159,black,0,0,0,16);
   sphere(repose,i*.186,.047,.065,.077,.043,.088,paws,0,0,-i*.07,14);
   // One continuous tapered surface for the upper and lower foreleg.
   // The change in angle at the elbow defines the two sections without round joints.
   const sections=[
    [.146,.428,.132,.059,.060],
    [.144,.397,.153,.076,.074],
    [.138,.353,.174,.083,.079],
    [.129,.302,.190,.079,.075],
    [.121,.250,.196,.074,.071],
    [.117,.228,.203,.071,.069],
    [.114,.191,.222,.070,.069],
    [.113,.143,.244,.068,.067],
    [.112,.090,.254,.065,.064],
    [.112,.056,.258,.062,.061]
   ];
   const n=24,verts=[],faces=[];
   for(const [x,y,z,rx,rz] of sections)for(let k=0;k<n;k++){
    const a=k*2*PI/n;
    verts.push(i*x+rx*cos(a),y,z-.010*i+rz*sin(a));
   }
   for(let row=0;row<sections.length-1;row++)for(let k=0;k<n;k++){
    const a=row*n+k,b=row*n+(k+1)%n;
    faces.push(a,b,a+n,b,b+n,a+n);
   }
   const foreleg=new H.BufferGeometry();
   foreleg.setAttribute('position',new H.Float32BufferAttribute(verts,3));
   foreleg.setIndex(faces);foreleg.computeVertexNormals();
   geo(repose,foreleg,black);foreleg.dispose();
   // Keep one soft, distinct paw pad flush with the top of the sofa cushion.
   sphere(repose,i*.112,.054,.277-.010*i,.081,.049,.090,paws,0,-i*.045,0,20);
  }else{
   sphere(leg,0,-.104,0,.098,.161,.101,santa?'873544':ink,0,0,0,11);
   sphere(leg,0,-.249,.035,.111,.099,.132,variant==='nana'?'e6c29d':black,0,0,0,16);
   sphere(leg,0,-.304,.049,.104,.032,.123,variant==='nana'?'be9778':'ded2c8');
   for(const k of [-1,1])sphere(leg,k*.043,-.265,.152,.007,.021,.009,variant==='nana'?'c09b7f':'dacbc4',0,0,k*.09,7);
   sphere(arm,0,-.069,0,.104,.15,.105,clothes);
   if(santa)sphere(cuff,0,-.033,.013,.103,.054,.11,'fff0e3',0,0,0,15);
   sphere(cuff,0,-.119,.016,.095,.127,.103,black);
   sphere(cuff,i*.054,-.105,.044,.037,.046,.043,black);
  }
  legs.push(leg);arms.push(arm);hands.push(cuff);
  const e=obj(head,i*.255,.213,-.021),p=earShape.map(([x,y])=>[-x*i,y]);
  cut(e,p,0,0,0,.83,.88,.197,black,0,0,0,.049);
  cut(e,p,i*.021,.034,.102,.55,.618,.024,variant==='nana'?'c58683':'e2a29a',0,0,0,.028);
  cut(e,p,i*.021,.008,.117,.405,.453,.013,variant==='nana'?'dfa5a0':'f2bbb0',0,0,0,.022);
  sphere(e,-i*.034,-.054,.035,.133,.084,.097,black,0,0,0,14);
  ears.push(e);
  const eye=obj(head,.173*i,.014,.309);eye.rotation.y=.32*i;
  sphere(eye,0,0,-.003,.101,.109,.043,'4e414d',0,0,0,19);
  sphere(eye,0,-.005,.021,.091,.097,.032,iris,0,0,0,19);
  sphere(eye,0,-.046,.034,.068,.041,.022,variant==='nana'?'!b2cb79':'!a5cbe4',0,0,0,16);
  sphere(eye,-.006*i,.012,.042,.059,.072,.023,variant==='nana'?'!28372d':'!293947',0,0,0,17);
  sphere(eye,-.029,.046,.062,.019,.021,.010,'!fcf5e5',0,0,.39,10);
  bead(eye,.029,-.020,.062,.009,'!fff6e7');
  sphere(head,i*.282,-.075,.276,.063,.029,.017,variant==='nana'?'ce8f83':'e3a19c',0,i*.59,-i*.09,16);
  for(let k=0;k<2;k++){
   const a=i*.33,b=i*(.445-k*.022),y=-.088-k*.033;
   curve(head,[[a,y,.222],[i*.393,y+(k?-.012:.010),.215],[b,y+(k?-.035:.014),.204]],.0045,variant==='nana'?'71574f':'8e7e81',7,5);
  }
  if(variant==='nana'){
   for(let j=0;j<2;j++){
    const y=.043-j*.073;
    curve(head,[[i*.421,y+.029,.115],[i*.403,y+.012,.157],[i*.377,y,.193],[i*(.347+j*.003),y+.003,.226]],.011,ink,8,5);
   }
  }
  eyes.push(eye);
 }
 if(variant==='coco'){
  // The small paired gray marks stay high on Coco’s forehead, below the cap.
  sphere(head,-.090,.246,.256,.038,.044,.014,'aca3a5',-.51,-.13,-.23,17);
  sphere(head,.091,.260,.245,.034,.041,.014,'a9a1a4',-.49,.17,.18,17);
 }
 if(variant!=='coco'){
  for(const k of [-1,0,1])sphere(head,k*.083,.220+abs(k)*.023,.264,.020,.061,.012,ink,-.36,k*.3,-k*.36,16);
 }
 sphere(head,0,-.124,.266,.203,.131,.104,variant==='coco'?'fcf2e7':'e9c6a2',0,0,0,22);
 const smile=variant==='nana'?'!654b49':'!795560';
 cut(head,[[-.80,.20],[-.35,.51],[.32,.51],[.80,.21],[.51,-.14],[0,-.48],[-.50,-.14]],0,-.066,.365,.064,.043,.026,'!be7880',0,0,0,.11);
 bead(head,-.012,-.061,.383,.007,'!f3bab3');
 curve(head,[[0,-.078,.382],[0,-.094,.378],[0,-.105,.373]],.007,smile,7,5);
 for(const i of [-1,1])curve(head,[[0,-.105,.374],[i*.024,-.125,.371],[i*.049,-.121,.368],[i*.070,-.103,.362]],.007,smile,10,6);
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
  if(seated){
   // Tucked hind legs and front paws down on the cushion, with an idle blink and tail flick.
   actor.position.y=0;actor.rotation.y=0;
   body.position.set(0,.251,.015);body.rotation.set(.033,.011*sin(t*1.6),0);
   body.scale.y=1+.009*air;
   head.position.y=.512;head.rotation.set(.043+.022*air,.084*sin(t*.95),.03*sin(t*1.72));
   shadow.scale.set(.66,.70,1);shadow.position.set(0,.012,.088);shadowMat.opacity=.44;
   tail[0].position.set(.038,-.105,-.139);
   tail[0].rotation.set(-.13,-.99+.055*sin(t*2.1),0);
   for(let j=1;j<tail.length;j++)tail[j].rotation.set(.015+.043*sin(t*2.45+j*.53),-.125+.032*sin(t*2.07+j*.51),0);
  }
  tails.forEach((o,j)=>{
   o.rotation.z=.69+(j?-.39:.21)+sin(t*4.3+j*.4)*.16+.2*joy;
   o.rotation.x=.23+j*.17+.8*walking+.27*running+.14*sin(t*6+j);
  });
 }
 update(0);
 return {root,update};
}
