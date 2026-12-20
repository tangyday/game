/* Nighttail scene primitives, corridor and gate layout adapted to Nana's café. */
import {makeHero} from './hero.js';
import {clues,puzzles} from './puzzles.js';
import {windowSeatImage,counterImage} from './window-art.js';
export function buildWorld(T){
  const PI=Math.PI, TAU=PI*2, scene=new T.Scene(), solids=[], objects=[], stack=new Map();
  const dummy=new T.Object3D(), unitY=new T.Vector3(0,1,0);
  let seed=5811031;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  scene.background=new T.Color(0xffebd5);scene.fog=new T.FogExp2(0xe8d1c0,.020);
  const G={box:new T.BoxGeometry(),round:new T.CylinderGeometry(.5,.5,1,14),cone:new T.ConeGeometry(.5,1,13),orb:new T.SphereGeometry(.5,16,10),gem:new T.OctahedronGeometry(.66),ring:new T.TorusGeometry(.40,.071,7,28),tri:new T.CylinderGeometry(.58,.58,1,3)};
  const M={};
  function mat(name,color,rough=.84,em=0x000000,e=0){M[name]=new T.MeshStandardMaterial({color,roughness:rough,emissive:em,emissiveIntensity:e});}
  function basic(name,color){M[name]=new T.MeshBasicMaterial({color,side:T.DoubleSide});}
  mat('plinth',0x635044);mat('blueIron',0x5b8b81);mat('steel',0x7d9f94);mat('tealIron',0x699887);mat('petrol',0x4a887c);
  mat('oak',0x936c51);mat('warmOak',0xd3a47b);mat('oakDark',0x625046);mat('floorTrim',0x9b7a63);mat('dark',0x151f29);
  mat('panel1',0xe8d4a9);mat('panel2',0xcadff1);mat('panel3',0xf0b6ac);mat('panel4',0xe5d5ea);
  mat('mistBlue',0x84a9c5);mat('cloudBlue',0xb4d6eb);mat('peach',0xe6aa8b);mat('strawberry',0xcb7c85);mat('lavender',0xa88db3);mat('velvet',0xa584a1);mat('honey',0xd4a968);
  mat('rugMatcha',0x9bb191);mat('rugSky',0x819fbf);mat('rugRose',0xd89188);mat('rugLavender',0xb09bc4);
  mat('bronze',0x9b684e,.47,0x8d400b,.08);mat('cham',0xd39f61,.55,0xc77d30,.12);mat('gold',0xe9b569,.57,0xe58c41,.25);
  mat('burg',0x8c4d61);mat('rose',0xbc6275,.7,0xa74054,.18);mat('sage',0x628d7d);mat('blue',0x477eaf);mat('lilac',0x706f9f);
  mat('paper',0xffd5a7,.9);mat('glass',0x88aba8,.36,0x214668,.2);mat('mint',0x94ece1,.5,0x60d8d6,.64);
  mat('dial',0x263545);mat('leather',0x684b45);mat('leaf',0x52796e);mat('leaf2',0x72937a);mat('sand',0xb98473);
  basic('lamp',0xffcd8e);basic('ice',0xb3ecf2);basic('sun',0xffdeaa);basic('green',0xb7f8c3);basic('amber',0xffb15c);basic('red',0xff666b);basic('violet',0xdac4ff);basic('sblue',0x85c7ff);
  mat('cream',0xf7dfb6);mat('white',0xfdf2e0);mat('cake',0xe5a478);mat('berry',0xb44052);mat('choc',0x74483e);mat('blueberry',0x514c8c);mat('coffee',0x906444);mat('foam',0xe7c193);mat('tea',0x9da963);mat('cup',0xfffff0);mat('orange',0xd79062);
  function group(x=0,y=0,z=0,parent=scene){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
  function make(k,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,parent=null){
    if(parent){
      const o=new T.Mesh(G[k],M[m]);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz,'YXZ');parent.add(o);return o;
    }
    const key=k+'|'+m;if(!stack.has(key))stack.set(key,{geo:G[k],material:M[m],list:[]});
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();stack.get(key).list.push(dummy.matrix.clone());
  }
  const box=(m,x,y,z,w,h,d,r=0,p=null)=>make('box',m,x,y,z,w,h,d,r,0,0,p);
  const cyl=(m,x,y,z,w,h,d=w,p=null)=>make('round',m,x,y,z,w,h,d,0,0,0,p);
  const ball=(m,x,y,z,w,h=w,d=w,p=null)=>make('orb',m,x,y,z,w,h,d,0,0,0,p);
  const gem=(m,x,y,z,w,h=w,d=w,p=null)=>make('gem',m,x,y,z,w,h,d,.26,0,0,p);
  const ring=(m,x,y,z,w,h=w,d=w,rx=0,p=null)=>make('ring',m,x,y,z,w,h,d,0,rx,0,p);
  const block=(x,z,w,d)=>solids.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2});
  function rod(m,a,b,w,g=null){const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const o=make('round',m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,v.length(),w,0,0,0,g||scene);o.quaternion.setFromUnitVectors(unitY,v.normalize());return o;}
  function tex(name,w,h,draw,lit=true){
    const s=document.createElement('canvas');s.width=w;s.height=h;draw(s.getContext('2d'),w,h);
    const txt=new T.CanvasTexture(s);txt.colorSpace=T.SRGBColorSpace; txt.anisotropy=2;
    M[name]=lit?new T.MeshBasicMaterial({map:txt,side:T.DoubleSide}):new T.MeshStandardMaterial({map:txt,side:T.DoubleSide,roughness:.94});
  }
  const pictures=[];
  function pictureTexture(name,src,fallback){
    tex(name,480,272,fallback);
    pictures.push(new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>{
        const texture=M[name].map,c=texture.image.getContext('2d');
        c.clearRect(0,0,480,272);c.drawImage(img,0,0,480,272);
        texture.needsUpdate=true;resolve();
      };
      img.onerror=resolve;img.src=src;
    }));
  }
  function tile(m,x,y,z,w,h,ry=0,rx=0,g=scene){const o=new T.Mesh(new T.PlaneGeometry(w,h),M[m]);o.position.set(x,y,z);o.rotation.set(rx,ry,0,'YXZ');g.add(o);return o;}
  function sign(id,caption,x,y,z,w,h,ry=0,g=scene,colors=['#263a4f','#f5d6a5','#9d7976']){
    tex('sign_'+id,352,96,(c,W,H)=>{c.fillStyle=colors[0];c.fillRect(0,0,W,H);c.strokeStyle=colors[2];c.lineWidth=3;c.strokeRect(5,5,W-10,H-10);c.strokeStyle=colors[2];c.globalAlpha=.5;c.strokeRect(11,11,W-22,H-22);c.globalAlpha=1;c.fillStyle=colors[1];c.font='44px CafeTitle, system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(caption,W/2,H/2,W-33);});
    return tile('sign_'+id,x,y,z,w,h,ry,0,g);
  }
  function star(c,x,y,r,col){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=i*PI/5,rp=i%2?r*.45:r;c.lineTo(x+rp*Math.sin(a),y-rp*Math.cos(a));}c.closePath();c.fill();}
  const lights=new T.HemisphereLight(0xfff4dc,0xc39275,2.15);scene.add(lights);
  const key=new T.DirectionalLight(0xffddc6,1.20);key.position.set(-2.8,8.9,6);scene.add(key);
  const rim=new T.DirectionalLight(0xc9e0d9,.58);rim.position.set(3,5,-12);scene.add(rim);
  function glow(x,y,z,w,h,g=scene){const s=new T.Sprite(new T.SpriteMaterial({map:glowMat,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending}));s.position.set(x,y,z);s.scale.set(w,h,1);g.add(s);return s;}
  const glowMat=(()=>{const can=document.createElement('canvas');can.width=64;can.height=64;const c=can.getContext('2d'),d=c.createRadialGradient(32,32,1,32,32,31);
    d.addColorStop(0,'rgba(255,219,161,.75)');d.addColorStop(.28,'rgba(255,178,113,.43)');d.addColorStop(1,'rgba(255,147,62,0)');c.fillStyle=d;c.fillRect(0,0,64,64);return new T.CanvasTexture(can);})();
  const rooms=[
    {title:'주문 카운터',near:5,far:-6,m:'panel1',top:'tealIron',wood:true,floor:[171,125,90]},
    {title:'카페 홀',near:-6,far:-17,m:'panel2',top:'mistBlue',wood:true,floor:[174,155,138]},
    {title:'새 손님 주문',near:-17,far:-28,m:'panel3',top:'strawberry',wood:true,floor:[180,121,97]},
    {title:'디저트 픽업대',near:-28,far:-39,m:'panel4',top:'lavender',wood:false,floor:[181,166,191]}
  ];
  function flood(x,z,clr,power){const l=new T.PointLight(clr,power,9,2);l.position.set(x,2.8,z);scene.add(l);return l;}
  function floorTexture(i,r){
    const [red,gre,blu]=r.floor;tex('floor'+i,512,576,(c,w,h)=>{
      c.fillStyle='#273442';c.fillRect(0,0,w,h);
      const cols=r.wood?4:12, rows=r.wood?24:13,ww=w/cols,hh=h/rows;
      for(let j=0;j<rows;j++)for(let k=-1;k<cols;k++){
        const shade=r.wood?Math.floor((rng()-.5)*18):((j+k)%2===0?29:-13);const x=k*ww+(r.wood?(j%3)*ww*.27:0),y=j*hh;
        c.fillStyle='rgb('+(red+shade)+','+(gre+shade)+','+(blu+shade)+')';c.fillRect(x+1,y+1,ww-(r.wood?1:2),hh-2);
        c.fillStyle='rgba(249,216,185,.12)';c.fillRect(x+2,y+2,ww-4,1);
        if(r.wood){c.strokeStyle='rgba(39,21,31,.12)';for(let s=1;s<7;s++){c.beginPath();c.moveTo(x+rng()*ww*.16,y+s*hh/8);c.bezierCurveTo(x+ww*.37,y+s*hh/8+2,x+ww*.65,y+s*hh/8-3,x+ww*.95,y+s*hh/8);c.stroke()}}
      }
      c.strokeStyle= i===0?'#bf8d67':'#ad9592';c.lineWidth=2;c.strokeRect(17,13,w-34,h-26);
      if(i>1){for(const s of [-1,1]){const x=w/2+s*63;c.fillStyle=i===2?'#cf9e5a':'#75a5aa';c.fillRect(x,9,2,h-18);for(let j=0;j<14;j++){c.fillStyle='#b2a599';c.fillRect(x+s*6,18+j*42,3,12);}}}
    },false);
  }
  function baseRooms(){
    for(let i=0;i<rooms.length;i++){
      const r=rooms[i], z=(r.near+r.far)/2,d=r.near-r.far;
      floorTexture(i,r);box('plinth',0,-.18,z,10.58,.36,d+.03);tile('floor'+i,0,.006,z,10.035,d,0,-PI/2);
      const lamps=i%2===0?[-1.7,1.7]:[1.4,-1.4];flood(lamps[0],z-.8,[0xffce8d,0xc9e8ff,0xffad95,0xffd6ef][i],17+i);
      for(const s of [-1,1]){
        const x=s*5.11;
        box(r.m,x,1.87,z,.23,3.74,d);box(r.top,x-s*.124,.53,z,.08,1.06,d);box('bronze',x-s*.17,1.04,z,.055,.062,d);
        box('oakDark',x-s*.035,3.64,z,.28,.16,d);
        box('floorTrim',x-s*.053,.092,z,.18,.185,d);
        block(x,z,.235,d);
        for(let j=0;j<4;j++){
          const zz=r.near-.13-j*(d-.1)/3.1;box(r.top,x-s*.13,1.85,zz,.20,3.53,.15);
          box('bronze',x-s*.179,2.94,zz,.23,.097,.21);box(r.top,x-s*.15,.38,zz,.22,.76,.22);
        }
        lantern(x-s*.28,1.45,z+2.9,s*-(PI/2),.80);
        lantern(x-s*.28,1.45,z-2.8,s*-(PI/2),.80);
      }
    }
  }
  function wall(z,i,portal=true){
    const r=rooms[i], parts=portal?[[-3.31,3.53],[3.31,3.53]]:[[0,10.46]];
    for(const [x,w] of parts){
      box(r.m,x,1.87,z,w,3.75,.33);box(r.top,x,.46,z+.181,w,.91,.078);box(r.top,x,.46,z-.181,w,.91,.078);
      box('cham',x,.925,z+.211,w,.062,.06);box('bronze',x,.925,z-.211,w,.062,.06);block(x,z,w,.33);
    }
    if(!portal)return;
    box('plinth',0,3.49,z,3.65,.51,.56);box('steel',0,3.14,z,3.08,.28,.55);
    box('cham',0,3.001,z+.289,3.34,.059,.069);box('bronze',0,.025,z,3.04,.041,.56);
    for(const s of [-1,1]){
      box('steel',s*1.59,1.48,z,.25,2.99,.67);box('tealIron',s*1.57,1.45,z+.363,.181,2.78,.071);
      box('cham',s*1.525,1.46,z+.41,.044,2.64,.064);box('bronze',s*1.587,.15,z+.05,.29,.23,.79);
      for(const y of [.5,2.58])ball('gold',s*1.58,y,z+.439,.09,.09,.041,scene);
    }
    // The floating gate label and room heading identify the destination.
  }
  function lantern(x,y,z,ry=0,s=1){
    const g=group(x,y,z);g.rotation.y=ry;g.scale.setScalar(s);
    box('bronze',0,.12,-.149,.24,.74,.094,0,g);box('cham',0,.051,-.056,.33,.096,.27,0,g);
    box('lamp',0,.229,.063,.195,.293,.165,0,g);box('cham',0,.391,.069,.269,.072,.227,0,g);
    make('cone','oakDark',0,.468,.071,.386,.166,.329,0,0,0,g);
    for(const xx of [-1,1])box('bronze',xx*.106,.221,.145,.026,.301,.026,0,g);glow(0,.216,.170,1.38,1.48,g);
  }
  function skyTexture(id){
    tex(id,640,336,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#8cc8dc');grad.addColorStop(.6,'#fae9c5');grad.addColorStop(1,'#b6cb9d');c.fillStyle=grad;c.fillRect(0,0,w,h);
      c.fillStyle='#fff2cc';c.beginPath();c.arc(454,73,37,0,TAU);c.fill();
      for(let i=0;i<36;i++){
        const x=rng()*w,y=156+rng()*161;
        c.fillStyle=i%2?'#83ae8e':'#a5be8f';c.beginPath();c.ellipse(x,y,18+rng()*42,27+rng()*29,0,0,TAU);c.fill();
      }
      for(let i=0;i<7;i++){
        const x=i*114-27,y=250-19*(i%3);c.fillStyle=i%2?'#ebba95':'#f6d5a5';c.fillRect(x,y,89,105);c.fillStyle=i%2?'#ad7166':'#748d7a';
        c.beginPath();c.moveTo(x-7,y);c.lineTo(x+45,y-29);c.lineTo(x+97,y);c.fill();c.fillStyle='#dae7da';for(let j=0;j<3;j++)c.fillRect(x+11+j*24,y+13,14,26);
      }
    });
  }
  function windowAt(x,y,z,w,h,ry,view='storm'){
    const g=group(x,y,z);g.rotation.y=ry;
    box('oakDark',0,0,0,w+.235,h+.212,.143,0,g);box('cham',0,0,.084,w+.1,h+.1,.052,0,g);
    tile(view,0,0,.116,w,h,0,0,g);
    for(const xx of [-w*.253,0,w*.253])box('bronze',xx,0,.145,.048,h+.02,.104,0,g);
    box('blueIron',0,-.15,.151,w,.054,.100,0,g);box('warmOak',0,-h*.5-.12,.198,w+.276,.138,.292,0,g);
    for(const xx of [-1,1])box('oak',xx*(w*.5+.103),0,.174,.091,h+.17,.114,0,g);
  }
  skyTexture('garden');baseRooms();
  wall(5.05,0,false);
  for(let i=1;i<rooms.length;i++)wall(rooms[i].near,i);
  wall(-39,3,false);
  for(let i=0;i<rooms.length;i++){
    const r=rooms[i],z=(r.near+r.far)/2;
    windowAt(-4.92,2.19,z-.87,3.89,1.75,PI/2,'garden');
    windowAt(4.92,2.21,z+.72,3.36,1.65,-PI/2,'garden');
    if(i===0){
      pictureTexture('counterPicture',counterImage,(c,w,h)=>{c.fillStyle='#d9eee3';c.fillRect(0,0,w,h);});
      box('mistBlue',0,2.55,4.857,1.90,1.10,.10);
      tile('counterPicture',0,2.55,4.790,1.83,1.037,PI);
    }
  }
  function anchor(id,name,x,y,z,radius=1.85,room=0){
    const a=group(x,y,z);objects.push({id,name,x,y,z,radius,room,anchor:a});return a;
  }
  const gates=[];
  for(let i=0;i<3;i++){
    const z=rooms[i].far;anchor('gate'+i,rooms[i+1].title+' 문',0,1.41,z+.27,1.75,i);
    const gate=group(0,0,z);gate.userData.noBatch=true;
    box('oak',0,1.48,0,2.90,2.95,.222,0,gate);
    box('tealIron',0,.47,.14,2.64,.80,.081,0,gate);
    for(const x of [-.91,-.31,.31,.91]) {box('glass',x,1.74,.14,.51,1.39,.056,0,gate);box('oakDark',x,1.72,.175,.53,.031,.036,0,gate);}
    box('cham',0,1.018,.17,2.70,.104,.085,0,gate);
    ball('gold',.78,.99,.21,.121,.121,.117,gate);
    const status=[-1,1].map(sign=>gem('red',sign*.45,2.65,.142,.17,.131,.097,gate));
    gates.push({gate,status});
  }

  function desk(g,w=1.5,d=.72){
    for(const x of [-1,1])for(const z of [-1,1]){box('oakDark',x*w*.40,.388,z*d*.35,.128,.767,.14,0,g);box('bronze',x*w*.4,.052,z*d*.35,.148,.101,.16,0,g);}
    box('oak',0,.754,0,w,.159,d,0,g);box('warmOak',0,.856,0,w+.11,.078,d+.115,0,g);
  }
  function plant(x,z,scale=1){
    const g=group(x,0,z);g.scale.setScalar(scale);
    cyl('sand',0,.245,0,.44,.49,.44,g);cyl('choc',0,.49,0,.45,.05,.45,g);
    for(let i=0;i<12;i++){const a=i*2.4,y=.66+rng()*.53,r=.07+rng()*.27;
      rod('leaf',[0,.45,0],[Math.cos(a)*r,y,Math.sin(a)*r],.022,g);
      make('orb',i%3?'leaf':'leaf2',Math.cos(a)*r*1.2,y,Math.sin(a)*r*1.2,.165,.34,.12,a,.3,.86*Math.cos(a),g);
    }
    block(x,z,.49*scale,.49*scale);
  }
  function cup(g,x,y,z,m='cup',drink='coffee',size=1){
    const c=group(x,y,z,g);c.scale.setScalar(size);cyl(m,0,.13,0,.231,.231,.231,c);
    cyl(drink,0,.253,0,.22,.016,.22,c);ring(m,.13,.14,0,.147,.147,.10,0,c);
    if(drink==='coffee'){cyl('foam',0,.264,0,.118,.009,.118,c);ball('white',.013,.267,.024,.068,.014,.052,c);}
    return c;
  }
  function cake(g,x,y,z,i=0,sz=1){
    const o=group(x,y,z,g);o.scale.setScalar(sz);cyl('white',0,.028,0,.46,.044,.46,o);
    if(i===2){
      cyl('choc',0,.116,0,.234,.15,.234,o);ball('cake',0,.205,0,.31,.162,.31,o);
      for(let j=0;j<4;j++)ball('blueberry',.083*Math.sin(j*2.25),.257,.08*Math.cos(j*2.25),.049,.049,.05,o);
    }else{
      for(let j=0;j<5;j++)box(i===1?(j%2?'coffee':'choc'):(j%2?'cream':'cake'),0,.064+j*.036,0,.287,.038,.22,0,o);
      box(i===1?'choc':'white',0,.257,0,.294,.046,.226,0,o);
      if(i===0){ball('berry',0,.307,0,.12,.11,.105,o);ball('leaf2',0,.358,0,.073,.02,.054,o)}
      else {ball('cream',0,.284,.013,.096,.029,.068,o);for(let j=-1;j<2;j++)ball('cream',j*.051,.286,-.038,.039,.021,.038,o);}
    }
  }
  function lamp(x,z,shade='cream'){
    rod('oakDark',[x,3.82,z],[x,3.21,z],.028);
    make('cone',shade,x,3.14,z,.655,.30,.655,0,0,0,scene);cyl('lamp',x,2.986,z,.59,.018,.59);
    glow(x,2.96,z,1.39,.95);
  }
  function paper(g,text,x=0,y=.93,z=.14){
    box('cham',x,y,z,.57,.043,.39,0,g);
    tex('card_'+text,256,155,(c,w,h)=>{c.fillStyle='#fff0cb';c.fillRect(0,0,w,h);c.fillStyle='#56736a';c.font='800 28px sans-serif';c.textAlign='center';c.fillText(text,w/2,41,w-24);c.fillStyle='#bd9c8a';for(let j=0;j<3;j++)c.fillRect(29,61+j*19,176-(j%2)*35,4);},true);
    tile('card_'+text,x,y+.023,z,.53,.36,0,-PI/2,g);
  }
  function table(x,z,color='sage',rot=0,props=true){
    const g=group(x,0,z);g.rotation.y=rot;
    cyl('oakDark',0,.47,0,.145,.89,.145,g);cyl('bronze',0,.08,0,.48,.14,.48,g);
    cyl('warmOak',0,.92,0,1.16,.095,1.16,g);cyl('cream',0,.972,0,1.11,.023,1.11,g);
    if(props){cup(g,-.25,.983,.04,'cup','coffee',.83);cake(g,.22,.983,-.10,2,.83);}
    block(x,z,1.12,1.12);
    return g;
  }
  function chair(x,z,col='sage',rot=0){
    const g=group(x,0,z);g.rotation.y=rot;
    box('oak',0,.456,0,.58,.105,.57,0,g);box(col,0,.533,.013,.55,.09,.49,0,g);
    for(const xx of [-.223,.223])for(const zz of [-.22,.22])box('oakDark',xx,.23,zz,.069,.46,.068,0,g);
    for(const xx of [-.234,.234])box('oak',xx,.8,-.24,.061,.63,.068,0,g);
    box(col,0,1.03,-.23,.53,.22,.07,0,g);
    block(x,z,.58,.57);
  }
  // Visually attach each badge to its prop without moving the interaction anchor.
  const propLabelHeight={order:1.23,p0:1.46,display:1.46,p1:1.35,
    reservation:1.10,p2:1.22,p3:1.23,guestorders:1.12,p5:1.35,
    ticket:1.10,p6:1.44,p7:1.23,exit:1.11};
  function prop(id,x,z,y,r,draw,{w=1.17,d=.68,collide=true,depth=.77}={}){
    const idx=Number(id.slice(1)),p=/^p\d$/.test(id)?puzzles[idx]:clues[id];
    anchor(id,p?.label||'코코에게 배달',x,y,z,1.92,r);
    const o=objects.at(-1);o.pickW=w;o.pickD=depth;o.pickY=Math.max(.46,y-.38);o.pickH=Math.max(.8,y*.96);
    if(Object.hasOwn(propLabelHeight,id))o.labelY=propLabelHeight[id];
    const g=group(x,0,z);g.rotation.y=x>1?-PI/2:x<-1?PI/2:0;
    if(collide)block(x,z,d,w);
    draw(g);return g;
  }
  function consoleTable(g,m='tealIron',w=1.37){
    box(m,0,.45,0,w,.84,.66,0,g);box('oakDark',0,.092,.024,w+.02,.124,.7,0,g);
    box('warmOak',0,.91,.024,w+.09,.085,.76,0,g);
    box('cream',0,.418,.349,w-.19,.54,.019,0,g);box(m,0,.422,.36,w-.26,.46,.022,0,g);
    for(const x of [-.24,.24])ball('cham',x,.47,.388,.071,.072,.06,g);
  }
  function bell(g){
    cyl('bronze',0,.981,0,.397,.057,.397,g);ball('gold',0,1.045,0,.304,.184,.304,g);
    cyl('cham',0,1.165,0,.057,.088,.057,g);ball('gold',0,1.211,0,.094,.048,.094,g);
  }
  function stand(g){
    // Leave the furniture and interactive light; the hovering name replaces its plaque.
    consoleTable(g,'sage',1.24);
  }
  function labelsGrid(g,id,title,rows,y=1.57){
    tex('grid_'+id,512,370,(c,w,h)=>{c.fillStyle='#355c50';c.fillRect(0,0,w,h);c.strokeStyle='#e3bc89';c.lineWidth=8;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#fff5db';c.font='40px CafeTitle, sans-serif';c.textAlign='center';c.fillText(title,w*.5,69,w-85);c.font='600 33px CafeBody, sans-serif';c.textAlign='left';
      rows.forEach((t,i)=>c.fillText(t,49,134+i*54,w-99));
    });
    // Keep the hovering badge above the full board, not over its text.
    const o=objects.at(-1);
    o.labelY=y+.68;
    o.labelBoard={x:o.x+(o.x>1?-.082:.082),y:y+.55,halfDepth:.735};
    box('oakDark',0,y,.028,1.47,1.10,.095,0,g);tile('grid_'+id,0,y,.082,1.41,1.043,0,0,g);
  }
  const npc=[];
  function guest(kind,g){
    const cat=makeHero(T,kind);cat.root.scale.setScalar(kind==='coco'?.80:.76);
    group(0,.45,0,g).add(cat.root);g.userData.noBatch=true;
    const index=npc.length;npc.push([cat,.65+index*.51,kind]);return cat;
  }
  for(let i=0;i<4;i++){
    const r=rooms[i],mid=(r.near+r.far)/2;
    const shades=['cream','cloudBlue','peach','lavender'];
    lamp(-1.91,mid+1.6,shades[i]);lamp(1.91,mid-1.18,shades[i]);
    plant(-4.19,r.near-1.02,1.15);plant(4.22,r.far+1.12,1.03);
    const rug=['rugMatcha','rugSky','rugRose','rugLavender'][i];
    if(i===1) {
      const matGroup=group(0,.013,mid);cyl('white',0,0,0,2.68,.012,5.85,matGroup);cyl(rug,0,.008,0,2.49,.013,5.67,matGroup);
    }else{
      box(rug,0,.013,mid,i===2?2.27:1.68,.012,6.66);
      const edge=i===2?1.07:.813;
      for(const x of [-edge,edge]){box('cream',x,.020,mid,.03,.008,6.46);}
      for(let j=0;j<4;j++)for(const x of [-edge+.13,edge-.13])gem(shades[i],x,.027,mid-2.65+j*1.77,.091,.013,.146,scene);
    }
  }
  const indicators=[];
  function activeLamp(i,g,x=.53,y=1.29,z=.25){
    g.userData.noBatch=true;const light=gem('amber',x,y,z,.098,.12,.10,g);const sh=glow(x,y,z+.04,.56,.56,g);indicators[i]={light,sh};
  }
  // Counter: menu, first order, register, cake cabinet and service bell.
  prop('menu',-3.23,-.19,1.73,0,g=>{consoleTable(g);labelsGrid(g,'menu','오늘의 메뉴판',['따뜻한 라떼　　5','딸기 케이크　　4','발바닥 초코　　4','블루베리 머핀　4']);},{w:1.49});
  prop('order',3.20,.20,1.14,0,g=>{desk(g);paper(g,'첫 주문표');cup(g,-.49,.90,-.12,'cup','tea',.8);});
  prop('p0',3.2,-2.46,1.4,0,g=>{consoleTable(g);box('oakDark',0,1.012,0,.67,.16,.47,0,g);box('dark',0,1.192,-.115,.52,.31,.11,0,g);
    for(let i=0;i<12;i++)box('cream',(i%4-1.5)*.093,1.095,.057+Math.floor(i/4)*.068,.065,.022,.049,0,g);activeLamp(0,g);
  });
  prop('display',-3.23,-2.72,1.31,0,g=>{consoleTable(g,'sage',1.75);for(let i=0;i<3;i++)cake(g,(i-1)*.53,.96,.044,i,.95);
    for(const x of [-.87,.87])box('bronze',x,1.16,0,.047,.396,.74,0,g);
    for(const z of [-.343,.343])box('cham',0,1.35,z,1.77,.045,.049,0,g);
    const glass=new T.Mesh(new T.BoxGeometry(1.70,.363,.669),new T.MeshBasicMaterial({color:0xb9eeee,transparent:true,opacity:.087,depthWrite:false}));glass.position.set(0,1.157,0);g.add(glass);
  },{w:1.82});
  prop('p1',-.1,-4.40,1.23,0,g=>{consoleTable(g,'burg',.97);bell(g);activeLamp(1,g,.33,1.14,.17)},{w:.98,d:.78});
  // Floor seating: three visible cushion colors and the guest relationship.
  prop('reservation',-3.19,-8.06,1.24,1,g=>{desk(g);paper(g,'예약 명단');});
  prop('seatmap',3.15,-8.20,1.54,1,g=>{consoleTable(g,'sage');labelsGrid(g,'seating','오늘의 좌석',['1　창가 · 파란 쿠션','2　책장 · 초록 쿠션','3　중앙 · 분홍 쿠션']);},{w:1.5});
  table(-3.21,-12.59,'blue');chair(-3.21,-13.53,'blue',0);chair(-3.21,-11.58,'blue',PI);
  prop('coco',-3.20,-13.45,1.26,1,g=>guest('coco',g),{collide:false,w:.7,depth:.69});
  objects.at(-1).labelAvoid={x:-3.20,z:-13.45};
  prop('p2',3.16,-11.21,1.32,1,g=>{
    stand(g);
    // A pastel blue clipboard distinguishes this seat-number station from the paper at p3.
    const file=group(-.10,.9525,.035,g);file.name='seat-number-file';file.rotation.y=.14;
    box('mistBlue',0,.023,0,.43,.044,.56,0,file);
    box('cream',0,.055,.018,.363,.020,.459,0,file);
    box('white',0,.069,.019,.347,.010,.440,0,file);
    box('bronze',0,.084,-.178,.135,.024,.077,0,file);
    box('cham',0,.102,-.181,.101,.013,.030,0,file);
    box('sage',-.057,.076,-.091,.171,.003,.018,0,file);
    for(let i=0;i<4;i++)box('steel',-.013,.076,-.024+i*.055,.256-(i%2)*.041,.003,.009,0,file);
    activeLamp(2,g);
  });
  prop('p3',3.16,-14.18,1.37,1,g=>{stand(g);paper(g,'자리 안내');activeLamp(3,g)});
  table(-2.85,-15.32,'rose');chair(-3.68,-15.32,'rose',PI/2);
  // Leave the 안내 데스크 corner open: the plant remains, with no table in front.
  // Guest orders: physical characters, menu numbers and the queue bell.
  prop('guestorders',-3.22,-19.24,1.23,2,g=>{desk(g);paper(g,'새 주문표',-.29,.93,.11);paper(g,'주문 메모',.31,.95,.08);});
  prop('guestmenu',3.24,-19.35,1.58,2,g=>{consoleTable(g,'sage',1.4);labelsGrid(g,'menu2','메뉴 번호표',['1　딸기 / 따뜻한 라떼','2　초코 / 아이스티','3　머핀 / 녹차']);},{w:1.48});
  table(-3.21,-23.22,'rose');chair(-3.21,-24.21,'rose',0);
  prop('p4',-3.24,-24.15,1.26,2,g=>{guest('orange',g);activeLamp(4,g,.41,1.18,.1);},{collide:false,w:.72,depth:.78});
  table(3.15,-23.30,'rose');chair(3.15,-24.26,'rose',0);
  prop('tux',3.16,-24.22,1.26,2,g=>guest('tux',g),{collide:false,w:.75,depth:.69});
  prop('p5',3.15,-26.32,1.25,2,g=>{consoleTable(g,'burg',1.16);bell(g);activeLamp(5,g,.43,1.17,.21)});
  // Pickup and the second physical window table complete the delivery.
  prop('pickup',-3.26,-30.88,1.53,3,g=>{consoleTable(g,'sage',1.50);labelsGrid(g,'pickup','픽업대 표시',['1　빨간 원 · 딸기 케이크','2　발바닥 · 초코케이크','3　별 · 블루베리 머핀']);},{w:1.58});
  prop('ticket',3.23,-31.31,1.25,3,g=>{desk(g);paper(g,'코코 주문표');});
  prop('p6',-3.26,-33.46,1.31,3,g=>{consoleTable(g);box('cham',0,.977,.046,.90,.074,.56,0,g);cake(g,-.24,1.014,.06,0,.92);cup(g,.24,1.01,.08,'cup','coffee',.96);activeLamp(6,g,.48,1.3,.12)});
  prop('p7',3.22,-34.85,1.38,3,g=>{stand(g);paper(g,'창가석 안내');activeLamp(7,g)});
  prop('exit',-.55,-37.18,1.15,3,g=>{
    cyl('oakDark',0,.456,0,.184,.90,.184,g);cyl('bronze',0,.079,0,.53,.146,.50,g);cyl('warmOak',0,.913,0,1.33,.11,1.33,g);
    // Keep Coco's table free of the old blue seat plaque and backing.
  },{d:1.3,w:1.3});
  objects.at(-1).labelAvoid={x:-.54,z:-38.25};
  chair(-.54,-38.25,'blue',0);guest('coco',group(-.54,0,-38.25));
  const serving=group(-.55,.97,-37.16);cake(serving,-.28,0,.08,0,1);cup(serving,.27,0,.07,'cup','coffee',.94);serving.visible=false;
  // An illustrated window-seat icon replaces the old English sign.
  pictureTexture('cocoWindowPicture',windowSeatImage,(c,w,h)=>{
    c.fillStyle='#f7e5ef';c.fillRect(0,0,w,h);
    c.fillStyle='#94beda';c.beginPath();c.ellipse(240,181,89,33,0,0,TAU);c.fill();
    c.fillStyle='#a5a1a5';c.beginPath();c.moveTo(208,181);c.bezierCurveTo(185,189,168,181,166,163);c.bezierCurveTo(164,150,170,137,176,138);c.bezierCurveTo(184,139,176,149,179,161);c.bezierCurveTo(180,172,191,177,205,170);c.closePath();c.fill();
    c.fillStyle='#fff8ef';c.beginPath();c.moveTo(191,157);c.lineTo(191,97);c.lineTo(220,119);c.lineTo(260,119);c.lineTo(289,97);c.lineTo(289,157);c.quadraticCurveTo(240,200,191,157);c.fill();
    c.fillStyle='#aaa4a3';for(const x of [230,250]){c.beginPath();c.ellipse(x,126,5,8,0,0,TAU);c.fill();}
    c.fillStyle='#6183a4';c.beginPath();c.arc(222,145,6,0,TAU);c.arc(257,145,6,0,TAU);c.fill();
  });
  box('lavender',0,2.68,-38.775,2.15,1.24,.10);
  box('cream',0,2.68,-38.718,2.08,1.17,.05);
  tile('cocoWindowPicture',0,2.68,-38.682,2.01,1.139);
  // A little window nook around the illustration and blue seat.
  for(const x of [-2.23,2.23]){
    windowAt(x,2.16,-38.78,1.44,1.62,0,'garden');
    for(let j=0;j<4;j++)ball(j%2?'white':'lavender',x-.76+j*.074,2.47,-38.49,.118,1.72,.088,scene);
    rod('cham',[x-.82,3.208,-38.53],[x+.82,3.208,-38.53],.042);
  }
  function shelf(x,y,z,ry,w,theme,kind){
    const g=group(x,y,z);g.rotation.y=ry;
    box(theme,0,0,0,w,.106,.42,0,g);
    for(const q of [-.39,.39])box('oakDark',q*w,-.136,-.125,.066,.27,.123,0,g);
    for(let j=0;j<6;j++){
      const xx=(j-2.5)*w/6.8;
      if(kind==='books'){
        const hh=.23+rng()*.21;
        box(['mistBlue','rose','cream','lavender','sage','honey'][j],xx,.056+hh/2,-.055,.112,hh,.224,(j-2)*.025,g);
        box('cream',xx,.12,.061,.076,.016,.012,0,g);
      }else if(kind==='cups')cup(g,xx,.056,-.004,j%2?'cup':'cloudBlue','coffee',.74);
      else cake(g,xx,.056,-.012,j%3,.69);
    }
  }
  function bunting(z,y,colors){
    rod('oakDark',[-3.95,y+.18,z],[-.1,y-.13,z],.02);
    rod('oakDark',[-.1,y-.13,z],[3.95,y+.17,z],.02);
    for(let i=0;i<11;i++){
      const x=(i-5)*.67,h=y-.20+Math.abs(x)*.083;
      for(const s of [-1,1])rod(colors[i%colors.length],[x+s*.158,h+.093,z],[x,h-.207,z],.025);
      // The cloth hangs across the room, with both sides facing the walkway.
      const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute([x-.16,h+.09,z,x,h-.2,z,x+.16,h+.09,z],3));geom.computeVertexNormals();
      const cloth=M[colors[i%colors.length]].clone();cloth.side=T.DoubleSide;scene.add(new T.Mesh(geom,cloth));
    }
  }
  // Themed props stay against walls or above the player; collision paths are unchanged.
  shelf(-4.65,2.67,-.77,PI/2,2.57,'honey','cups');
  shelf(4.65,2.48,-2.69,-PI/2,2.37,'honey','cups');
  shelf(-4.69,1.90,-8.55,PI/2,1.73,'mistBlue','books');
  shelf(4.69,2.32,-14.87,-PI/2,2.67,'mistBlue','books');
  shelf(4.69,1.74,-14.87,-PI/2,2.67,'mistBlue','books');
  bunting(-20.69,3.28,['rose','cream','peach','sage','cloudBlue']);
  bunting(-25.20,3.24,['peach','cloudBlue','cream','rose','honey']);
  shelf(-4.68,2.50,-33.93,PI/2,2.45,'lavender','cakes');
  shelf(4.68,2.49,-35.50,-PI/2,2.25,'lavender','cakes');
  const geoNames=new Map(Object.entries(G).map(([k,v])=>[v,k])), matNames=new Map(Object.entries(M).map(([k,v])=>[v,k]));
  function freeze(o){
    if(o.userData.noBatch)return;
    for(const c of [...o.children])freeze(c);
    if(!o.isMesh)return;
    const k=geoNames.get(o.geometry),m=matNames.get(o.material);if(!k||!m)return;
    const l=k+'|'+m;if(!stack.has(l))stack.set(l,{geo:o.geometry,material:o.material,list:[]});
    stack.get(l).list.push(o.matrixWorld.clone());o.removeFromParent();
  }
  scene.updateMatrixWorld(true);
  for(const o of [...scene.children])freeze(o);
  for(const {geo,material,list} of stack.values()){
    const m=new T.InstancedMesh(geo,material,list.length);list.forEach((a,i)=>m.setMatrixAt(i,a));m.instanceMatrix.needsUpdate=true;scene.add(m);
  }
  let t=0;
  function update(dt,s={}){
    t+=dt;const q=1-Math.exp(-dt*5.8),done=s.done||[];
    for(let i=0;i<gates.length;i++){
      const {gate,status}=gates[i],a=!!done[i*2],b=!!done[i*2+1];
      gate.position.y+=((a&&b?3.23:0)-gate.position.y)*q;
      gate.visible=gate.position.y<2.96;
      status[0].material=a?M.green:M.red;status[1].material=b?M.green:M.red;
    }
    indicators.forEach(({light,sh},i)=>{light.material=done[i]?M.green:M.amber;sh.material.opacity=(done[i]?.14:.30)*(1+.17*Math.sin(t*2.5+i));});
    npc.forEach(([cat,d,kind])=>cat.update(dt,{x:0,z:0,yaw:Math.PI,interact:.12+.12*Math.sin(t*d),win:s.won&&kind==='coco'}));
    serving.visible=Boolean(s.won);
  }
  function syncProgress(s){gates.forEach(({gate},i)=>{const opened=s.done[i*2]&&s.done[i*2+1];gate.position.y=opened?3.23:0;gate.visible=!opened;});}
  return {scene,solids,objects,update,syncProgress,ready:Promise.all(pictures)};
}
