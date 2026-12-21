/* Nighttail scene primitives, corridor and gate layout adapted to Nana's café. */
import {makeHero} from './hero.js';
import {clues,puzzles} from './puzzles.js';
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
  mat('panel1',0xe9e0cc);mat('panel2',0xc8e2e3);mat('panel3',0xece5ce);mat('panel4',0xe3dbe9);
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
    tex('sign_'+id,352,96,(c,W,H)=>{c.fillStyle=colors[0];c.fillRect(0,0,W,H);c.strokeStyle=colors[2];c.lineWidth=3;c.strokeRect(5,5,W-10,H-10);c.strokeStyle=colors[2];c.globalAlpha=.5;c.strokeRect(11,11,W-22,H-22);c.globalAlpha=1;c.fillStyle=colors[1];c.font='44px CafeTitle, MorningJua, CafeBody, MorningGowun, system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(caption,W/2,H/2,W-33);});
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
    {title:'침실',near:5,far:-6,m:'panel1',top:'tealIron',wood:true,floor:[171,125,90]},
    {title:'주방',near:-6,far:-17,m:'panel2',top:'mistBlue',wood:false,floor:[181,182,163]},
    {title:'거실',near:-17,far:-28,m:'panel3',top:'strawberry',wood:true,floor:[180,121,97]},
    {title:'현관',near:-28,far:-39,m:'panel4',top:'lavender',wood:false,floor:[181,166,191]}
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
    sign(i===0?'entryEnd':'zone'+i,r.title,0,3.39,z+.328,(i===4?1.68:1.72),.286);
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
    tex('card_'+text,256,155,(c,w,h)=>{c.fillStyle='#fff0cb';c.fillRect(0,0,w,h);c.fillStyle='#56736a';c.font='800 28px CafeBody, MorningGowun, sans-serif';c.textAlign='center';c.fillText(text,w/2,41,w-24);c.fillStyle='#bd9c8a';for(let j=0;j<3;j++)c.fillRect(29,61+j*19,176-(j%2)*35,4);},true);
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
  function prop(id,x,z,y,r,draw,{w=1.17,d=.68,collide=true,depth=.77}={}){
    const idx=Number(id.slice(1)),p=/^p\d$/.test(id)?puzzles[idx]:clues[id];
    anchor(id,p?.label||'현관문',x,y,z,1.92,r);
    const o=objects.at(-1);o.pickW=w;o.pickD=depth;o.pickY=Math.max(.46,y-.38);o.pickH=Math.max(.8,y*.96);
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
  function stand(g,id,name,theme='#58796d'){
    consoleTable(g,'sage',1.24);box('oakDark',0,1.15,-.02,.065,.428,.075,0,g);
    sign(id,name,0,1.41,.08,1.04,.31,0,g,[theme,'#fff0d0','#d9b688']);
  }
  function labelsGrid(g,id,title,rows,y=1.57){
    tex('grid_'+id,512,370,(c,w,h)=>{c.fillStyle='#355c50';c.fillRect(0,0,w,h);c.strokeStyle='#e3bc89';c.lineWidth=8;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#fff5db';c.font='40px CafeTitle, MorningJua, CafeBody, MorningGowun, sans-serif';c.textAlign='center';c.fillText(title,w*.5,69,w-85);c.font='600 33px CafeBody, MorningGowun, sans-serif';c.textAlign='left';
      rows.forEach((t,i)=>c.fillText(t,49,134+i*54,w-99));
    });
    box('oakDark',0,y,.028,1.47,1.10,.095,0,g);tile('grid_'+id,0,y,.082,1.41,1.043,0,0,g);
  }
  const npc=[];
  function guest(kind,g,seat=null){
    const cat=makeHero(T,kind,!!seat);cat.root.scale.setScalar(kind==='coco'?.80:.76);
    group(seat?.offsetX??0,seat?.height??.45,seat?.offsetZ??0,g).add(cat.root);g.userData.noBatch=true;
    const index=npc.length;npc.push([cat,.65+index*.51,kind,seat]);return cat;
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
  // A morning at home: each prop is a 3D object with its own investigation anchor.
  function slimConsole(g,color='sage',w=1.60){
    desk(g,w,.72);
    box(color,0,.67,0,w*.88,.17,.68,0,g);
    for(const x of [-.28,.28])ball('cham',x,.673,.355,.10,.067,.057,g);
  }
  function card(g,title,accent='sage',y=.90){
    box(accent,0,y,.035,.64,.06,.46,.08,g);
    box('white',.035,y+.04,.07,.51,.026,.37,.08,g);
    for(let j=0;j<3;j++)box(j?'mistBlue':'rose',.026,y+.058,.015+j*.086,.29-j*.035,.006,.027,.08,g);
    // Keep the paper prop; its interactive floating nameplate is sufficient.
  }
  function bed(x,z,awakePose=false){
    const g=group(x,0,z);
    g.userData.noBatch=true;
    box('oakDark',0,.27,0,2.65,.23,2.60,0,g);
    for(const xx of [-1.14,1.14])for(const zz of [-1.02,1.02])box('oak',xx,.12,zz,.23,.26,.23,0,g);
    box('oak',0,.76,-1.22,2.72,1.34,.19,0,g);
    for(const xx of [-.85,0,.85])box('warmOak',xx,.9,-1.09,.065,.76,.059,0,g);
    box('white',0,.49,0,2.57,.32,2.49,0,g);
    for(const xx of [-.67,.67])ball('white',xx,.67,-.76,1.14,.26,.65,g);
    const face=group(.43,.74,-.70,g);ball('leather',0,.018,-.10,.59,.42,.52,face);
    ball('sand',0,.068,.063,.50,.35,.42,face);
    ball('leather',-.19,.153,.006,.17,.23,.39,face);
    box('leather',-.103,.139,.222,.079,.016,.014,0,face);
    box('leather',.109,.139,.222,.079,.016,.014,0,face);
    ball('peach',.004,.100,.256,.067,.05,.060,face);box('burg',.008,.050,.244,.066,.012,.012,0,face);
    ball('peach',.74,.70,-.43,.26,.12,.30,g);
    box('rugRose',0,.72,.303,2.64,.21,1.74,0,g);
    box('peach',0,.838,-.44,2.65,.065,.18,0,g);
    for(const xx of [-1.05,-.53,0,.53,1.05])for(const zz of [-.22,.18,.58,.98])
      box('cream',xx,.835,zz,.19,.014,.028,PI/4,g);
    block(x,z,2.60,2.50);
    return face;
  }
  function sofa(x,z){
    const g=group(x,0,z);
    box('oak',0,.23,0,2.99,.22,1.10,0,g);
    box('sage',0,.458,0,2.94,.34,1.08,0,g);
    box('sage',0,.83,-.48,2.98,.83,.26,0,g);
    for(const xx of [-1.37,1.37])box('leaf2',xx,.654,.02,.29,.50,1.12,0,g);
    for(const xx of [-.72,0,.72])box('rugMatcha',xx,.635,.12,.69,.15,.71,0,g);
    ball('cloudBlue',-.86,.84,-.23,.51,.37,.26,g);ball('peach',.89,.84,-.26,.50,.37,.25,g);
    for(const xx of [-1.24,1.24])for(const zz of [-.37,.42])box('oakDark',xx,.104,zz,.16,.21,.15,0,g);
    block(x,z,2.98,1.18);
  }
  function propAt(id,x,z,y,r,draw,opts={}){
    const g=prop(id,x,z,y,r,draw,opts);
    if(opts.rot!==undefined)g.rotation.y=opts.rot;
    const a=objects[objects.length-1];a.labelLift=({"schedule":1.14,"p0":1.68,"phone":1.16,"p1":1.5,"card":1.14,"p2":1.62,"kettleNote":1.53,"p3":1.7,"coco":1.43,"basket":1.15,"p4":0.7,"vacuumNote":0.56,"coco2":1.77,"p5":0.77,"checklist":1.14,"p6":1.78,"shoeNote":1.4,"coco3":1.46,"p7":1.32}[id]??(y+.13))-y;
    if(opts.radius)a.radius=opts.radius;
    return g;
  }
  function indicator(i,g,x=.51,y=1.19,z=.22){activeLamp(i,g,x,y,z)}
  const face=bed(2.75,-3.78);
  propAt('schedule',-2.67,-2.82,1.47,0,g=>{slimConsole(g,'mistBlue');card(g,'출근 메모','mistBlue')});
  propAt('p0',-2.80,.06,1.53,0,g=>{
    slimConsole(g,'sage',1.46);ball('petrol',0,1.18,0,.59,.63,.41,g);
    box('cream',0,1.15,.205,.39,.207,.039,0,g);
    sign('alarm','--:--',0,1.16,.232,.34,.127,0,g,['#eef8e9','#30594e','#a1b098']);
    for(const xx of [-.238,.238]){ball('cham',xx,1.47,0,.22,.19,.22,g);box('oakDark',xx,.918,.055,.13,.054,.18,0,g);}
    indicator(0,g,.51,1.17,.20);
  });
  propAt('phone',2.70,.14,1.35,0,g=>{
    slimConsole(g,'mistBlue',1.31);box('dial',0,.942,.09,.31,.073,.56,.19,g);
    box('cloudBlue',0,.984,.09,.264,.012,.492,.19,g);
    for(let j=0;j<3;j++)box('petrol',0,.994,j*.087-.015,.15,.008,.017,.19,g);
  });
  propAt('p1',2.78,-2.38,1.63,0,g=>{indicator(1,g,.47,.70,-.08)},{collide:false,depth:1.49,w:1.02,lift:.30,radius:2.12});
  lamp(3.85,-1.50,'cream');
  // Center the curtain rail over the bedroom's west window, fixed to the wall with brackets.
  const curtain=group(0,0,-1.37);
  const railX=-4.65,railY=3.257;
  rod('warmOak',[railX,railY,-2.20],[railX,railY,2.20],.073,curtain);
  for(const side of [-1,1]){
    box('oakDark',-4.92,railY,side*2.04,.085,.19,.13,0,curtain);
    rod('oakDark',[-4.92,railY,side*2.04],[railX,railY,side*2.04],.068,curtain);
    ball('cham',railX,railY,side*2.22,.126,.126,.126,curtain);
    for(let j=0;j<5;j++){
      const k=j-2, x=railX+.013+(j%2)*.044;
      const top=side*1.66+k*.148,tie=side*1.76+k*.105,hem=side*1.73+k*.143;
      // Continuous pleated fabric: an open top, gathered tie and softly flared hem.
      const material=j%2?'cloudBlue':'mistBlue';
      const a=[x,3.23,top],b=[x+.06,1.88,tie],c=[x+.021,1.08,hem];
      rod('bronze',[railX,3.266,top],[x,3.184,top],.045,curtain);
      rod(material,a,b,.151,curtain);rod(material,[x+.059,1.911,tie],c,.143,curtain);
      ball(material,x+.02,1.082,hem,.144,.079,.142,curtain);
    }
    box('cream',railX+.16,1.89,side*1.76,.09,.103,.51,0,curtain);
    ball('cham',railX+.213,1.883,side*1.59,.088,.096,.087,curtain);
  }

  // The kitchen is tiled in cream with blue cabinets and a countertop coffee set.
  function cabinet(x,z,k){
    const g=group(x,0,z);box(k,0,.49,0,1.27,.97,2.23,0,g);
    box('cream',0,.995,0,1.43,.095,2.35,0,g);
    for(const zz of [-.68,.0,.68]){box('petrol',-.649,.48,zz,.06,.70,.59,0,g);box('cham',-.707,.65,zz,.08,.07,.27,0,g)}
    block(x,z,1.27,2.23);return g;
  }
  cabinet(4.05,-12.14,'mistBlue');const sink=cabinet(4.05,-14.52,'mistBlue');
  box('steel',0,1.064,.15,.72,.089,.92,0,sink);box('glass',0,1.115,.14,.59,.017,.77,0,sink);
  rod('bronze',[.40,1.01,.17],[.4,1.40,.17],.07,sink);rod('bronze',[.40,1.40,.17],[.11,1.40,.17],.066,sink);
  propAt('card',-2.76,-8.46,1.47,1,g=>{slimConsole(g,'mistBlue');card(g,'레시피 카드','mistBlue')});
  propAt('p2',-2.79,-11.22,1.59,1,g=>{
    slimConsole(g,'mistBlue');cyl('coffee',0,1.16,0,.53,.50,.53,g);cyl('cham',0,1.44,0,.58,.083,.58,g);
    box('cream',0,1.14,.276,.31,.16,.028,0,g);
    for(let j=0;j<4;j++)ball('choc',-.13+j*.086,1.14,.298,.058,.037,.02,g);
    indicator(2,g,.52,1.20,.2);
  });
  propAt('kettleNote',-2.77,-14.12,1.55,1,g=>{
    slimConsole(g,'mistBlue');ball('petrol',-.12,1.139,.028,.49,.47,.41,g);
    cyl('cham',-.12,1.34,.027,.31,.065,.31,g);ball('oakDark',-.12,1.391,.027,.107,.08,.106,g);
    ring('cream',-.37,1.14,0,.55,.61,.55,0,g);rod('bronze',[.01,1.08,.04],[.27,1.25,.06],.092,g);
    box('paper',.41,.926,.19,.28,.048,.22,.14,g);
  });
  propAt('p3',2.63,-9.68,1.71,1,g=>{
    slimConsole(g,'mistBlue');cup(g,.09,.90,.08,'cup','coffee',1.1);
    for(const xx of [-.23,.23])box('oakDark',xx,1.16,0,.04,.53,.043,0,g);
    make('cone','sage',0,1.35,0,.46,.31,.46,0,PI,0,g);
    cyl('cream',0,1.515,0,.476,.061,.476,g);
    indicator(3,g,.49,1.16,.24);
  });
  propAt('coco',2.50,-15.45,1.15,1,g=>{box('cloudBlue',0,.12,0,.86,.22,.92,0,g);guest('coco',g)},{collide:false});

  sofa(-2.83,-24.18);
  propAt('basket',2.77,-19.76,1.13,2,g=>{
    cyl('honey',0,.43,0,.88,.81,.88,g);cyl('oakDark',0,.833,0,.818,.077,.818,g);
    for(let j=0;j<12;j++){const a=j*TAU/12;box('cham',Math.sin(a)*.405,.49,Math.cos(a)*.405,.072,.65,.066,a,g)}
    ball('cloudBlue',.12,.89,.07,.47,.20,.42,g);ball('cream',-.19,.886,0,.47,.18,.45,g);
    box('paper',.03,.525,.445,.30,.20,.026,0,g);
  });
  function sock(g,x=0,y=.12,z=0){
    box('blue',x,y,z,.19,.18,.46,0,g);box('blue',x,y+.17,z-.075,.19,.31,.28,0,g);
    for(const a of [y+.18,y+.26])box('white',x,a,z-.075,.203,.029,.298,0,g);
    ball('cloudBlue',x,y,z+.22,.193,.17,.15,g);
  }
  propAt('p4',2.32,-23.20,.76,2,g=>{box('cream',0,.09,0,.79,.17,.65,0,g);sock(g,0,.26);indicator(4,g,.44,.31,.25)},{collide:false});
  propAt('vacuumNote',2.74,-26.30,.79,2,g=>{
    cyl('dial',0,.16,0,.76,.24,.76,g);cyl('mistBlue',0,.292,0,.70,.062,.70,g);
    cyl('mint',0,.338,.10,.105,.03,.105,g);box('dark',0,.167,.361,.24,.10,.076,0,g);
  },{w:.92,d:.86});
  // Keep the original inspect position in front of the sofa; seat Coco on the central cushion.
  propAt('coco2',-2.88,-23.54,1.65,2,g=>{
    guest('coco',g,{height:.706,offsetX:.54,offsetZ:.05,yaw:Math.PI*1.5-.27});
  },{collide:false,lift:.38});
  objects[objects.length-1].labelZ=-24.08;
  propAt('p5',-2.25,-22.96,.72,2,g=>{box('oak',0,.105,-.04,.72,.179,.48,0,g);sock(g,0,.205);indicator(5,g,.47,.36,.2)},{collide:false,lift:.19});
  const low=group(-3.56,0,-19.25);
  box('warmOak',0,.50,0,1.74,.12,.92,0,low);for(const xx of [-.68,.68])for(const zz of [-.33,.33])box('oak',xx,.23,zz,.12,.46,.12,0,low);
  for(let j=0;j<3;j++)box(j===0?'mistBlue':j===1?'cream':'peach',.17,.61+j*.051,.07,.51-j*.06,.05,.37,.11*j,low);
  block(-3.56,-19.25,1.74,.92);

  propAt('checklist',-2.67,-30.25,1.48,3,g=>{slimConsole(g,'lavender');card(g,'준비물 번호','lavender')});
  propAt('p6',2.55,-32.32,1.43,3,g=>{
    slimConsole(g,'lavender',1.57);box('leather',0,1.08,.05,.65,.49,.49,0,g);
    ball('warmOak',0,1.314,.048,.65,.19,.47,g);ring('leather',0,1.39,.018,.59,.70,.51,0,g);
    box('cham',0,1.13,.32,.17,.19,.08,0,g);box('gold',0,1.13,.37,.047,.07,.027,0,g);
    indicator(6,g,.52,1.21,.21);
  });
  propAt('shoeNote',-2.72,-34.04,1.35,3,g=>{
    box('oak',0,.56,0,1.43,1.09,.67,0,g);
    for(const y of [.125,.45,.79])box('oakDark',0,y,.352,1.32,.074,.04,0,g);
    for(const x of [-.43,-.18,.21,.46])ball(x<0?'leather':'blue',x,.36,.35,.21,.16,.31,g);
    card(g,'신발장 메모','lavender',1.12);
  },{w:1.55});
  propAt('coco3',-2.36,-36.56,1.24,3,g=>{cyl('rugLavender',0,.12,0,.8,.24,.87,g);guest('coco',g)},{collide:false});
  propAt('p7',1.58,-36.19,1.51,3,g=>{
    slimConsole(g,'lavender',1.27);card(g,'출근 순서','lavender');indicator(7,g,.42,1.12,.26);
  });
  const exterior=group(0,0,-38.77);
  box('oakDark',0,1.57,0,2.47,3.15,.16,0,exterior);
  box('sage',0,1.5,.117,2.17,2.88,.12,0,exterior);
  box('glass',0,1.94,.196,1.51,1.50,.037,0,exterior);
  tile('garden',0,1.94,.225,1.43,1.42,0,0,exterior);
  for(const x of [-.75,0,.75])box('leaf',x,1.94,.25,.047,1.55,.049,0,exterior);
  box('leaf',0,2.05,.252,1.58,.048,.046,0,exterior);
  ball('gold',.81,.86,.228,.15,.15,.12,exterior);
  sign('homeExit','다녀오세요',0,3.17,.30,1.75,.28,0,exterior,['#f8f2e9','#496d60','#93a997']);
  anchor('exit','현관문 · 집사 배웅',0,1.56,-38.28,1.92,3);
  const farewell=group(0,.045,-37.22);
  farewell.userData.noBatch=true;
  for(const x of [-.50,-.25,.0,.25,.50])gem('gold',x,.20+Math.abs(x),0,.10,.14,.1,farewell);
  farewell.visible=false;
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
    npc.forEach(([cat,d,kind,seat])=>cat.update(dt,{x:0,z:0,yaw:seat?.yaw??Math.PI,interact:seat?0:.12+.12*Math.sin(t*d),win:!seat&&s.won&&kind==='coco'}));
    face.rotation.x+=( (s.done?.[1]?-.26:0)-face.rotation.x)*q;
    farewell.visible=Boolean(s.won);
    if(s.won)farewell.position.y=.25+.055*Math.sin(t*2.5);
  }
  function syncProgress(s){gates.forEach(({gate},i)=>{const opened=s.done[i*2]&&s.done[i*2+1];gate.position.y=opened?3.23:0;gate.visible=!opened;});}
  return {scene,solids,objects,update,syncProgress,ready:Promise.all(pictures)};
}
