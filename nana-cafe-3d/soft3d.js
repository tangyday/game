/* Software 3D backend for the same Three.js scene, using Night Tail's original depth-buffered raster kernel. */
export async function softwareRenderer(T){
 const bytes=await (await fetch(new URL('./vendor/nt-raster.wasm',import.meta.url))).arrayBuffer();
 const {instance}=await WebAssembly.instantiate(bytes);
 const wasm=instance.exports;
 wasm.memory.grow(640);
 const mem=wasm.memory.buffer;
 const domElement=document.createElement('canvas'), ctx=domElement.getContext('2d',{alpha:false,desynchronized:true});
 if(!ctx)throw Error('3D software surface unavailable');
 let cursor=(wasm.first()+31)&~31;
 const alloc=n=>{const i=cursor;cursor+=(n+15)&~15;if(cursor>mem.byteLength)throw Error('3D raster memory limit');return i};
 const CAP=790*790;
 const pix=alloc(CAP*4),zbuf=alloc(CAP*4),scratch=alloc(4*24),work=alloc(40*18000+128),texture=alloc(2048*2560*4);
 const mix=new Float32Array(mem,scratch,16);
 const srgb=c=>255*(c<=.0031308?c*12.92:1.055*c**(1/2.4)-.055);
 let width=0,height=0,defColor=null,depth=null,screen=null,f=0;
 const cache=new WeakMap(), txCache=new WeakMap(), instCache=new WeakMap(), temporary=new T.Matrix4(), m=new T.Matrix4(), v=new T.Matrix4(), tint=new T.Color();
 const lowSphere=new T.SphereGeometry(.5,10,6), loTorus=new Map();
 const clipV=new T.Vector3(), testV=new T.Vector3();
 function setSize(w,h){
  const scale=Math.min(1,790/Math.max(w,h),Math.sqrt(420000/(w*h)));
  width=domElement.width=Math.max(2,Math.round(w*scale));
  height=domElement.height=Math.max(2,Math.round(h*scale));
  defColor=new Uint32Array(width*height);
  for(let y=0;y<height;y++){
   const p=y/height, col=(255<<24)|((61-p*12)<<16)|((42-p*10)<<8)|(31-p*7);
   defColor.fill(col,y*width,(y+1)*width);
  }
  screen=new ImageData(new Uint8ClampedArray(mem,pix,width*height*4),width,height);
  depth=new Float32Array(mem,zbuf,width*height);
  wasm.resize(width,height,pix,zbuf,work,texture);f=0;
 }
 function sample(map){
  if(txCache.has(map))return txCache.get(map);
  const img=map.image, c=img?.getContext?.('2d');
  const it=c?c.getImageData(0,0,img.width,img.height):img?.data?img:null;
  txCache.set(map,it);return it;
 }
 function shape(g,mat){
  if(mat.map&&g.type==='PlaneGeometry'){
   const p=g.parameters, ratio=p.width/p.height, longer=Math.max(p.width,p.height);
   const base=longer>7?25:p.height<.45?38:72;
   const dx=Math.max(11,Math.round(base*Math.min(1,ratio))),dy=Math.max(10,Math.round(base*Math.min(1,1/ratio)));
   return new T.PlaneGeometry(p.width,p.height,dx,dy);
  }
  if(g.type==='SphereGeometry'&&g.parameters.radius===.5&&g.parameters.widthSegments===16&&g.parameters.heightSegments===10)return lowSphere;
  if(g.type==='TorusGeometry'){
   const p=g.parameters;
   if(p.tubularSegments>=28){const k=p.radius+','+p.tube;if(!loTorus.has(k))loTorus.set(k,new T.TorusGeometry(p.radius,p.tube,5,18));return loTorus.get(k);}
  }
  return g;
 }
 function packed(geo,mat){
  let table=cache.get(geo);if(!table){table=new Map();cache.set(geo,table)}
  if(table.has(mat.id))return table.get(mat.id);
  const g=shape(geo,mat),p=g.attributes.position,u=g.attributes.uv,n=g.attributes.normal,vc=mat.vertexColors?g.attributes.color:null;
  const guv=mat.map&&u?sample(mat.map):null;
  const forColor=mat.color||new T.Color(0xffffff);
  const col=tint.copy(forColor).convertLinearToSRGB();
  const gray=mat.isMeshBasicMaterial?1.0:1.1;
  const e=mat.emissive, boost=e?Math.min(.32,(mat.emissiveIntensity||0)*.24):0;
  const rr=col.r*255*gray,gg=col.g*255*gray,bb=col.b*255*gray;
  const ptr=alloc(p.count*40),arr=new Float32Array(mem,ptr,p.count*10);
  for(let j=0;j<p.count;j++){
   const i=j*10; arr[i]=p.getX(j);arr[i+1]=p.getY(j);arr[i+2]=p.getZ(j);
   if(guv){
    const ix=Math.min(guv.width-1,Math.max(0,Math.round(u.getX(j)*(guv.width-1)))),iy=Math.min(guv.height-1,Math.max(0,Math.round((1-u.getY(j))*(guv.height-1))));
    const off=(iy*guv.width+ix)*4,tex=guv.data;
    arr[i+3]=tex[off]*rr/255;arr[i+4]=tex[off+1]*gg/255;arr[i+5]=tex[off+2]*bb/255;arr[i+6]=tex[off+3]/255;
   }else if(vc){
    arr[i+3]=Math.min(255,srgb(vc.getX(j))*gray+5);arr[i+4]=Math.min(255,srgb(vc.getY(j))*gray+5);arr[i+5]=Math.min(255,srgb(vc.getZ(j))*gray+8);arr[i+6]=1;
   }else{
    arr[i+3]=rr+(e?e.r*boost*75:0);arr[i+4]=gg+(e?e.g*boost*75:0);arr[i+5]=bb+(e?e.b*boost*75:0);arr[i+6]=1;
   }
   if(n){arr[i+7]=n.getX(j);arr[i+8]=n.getY(j);arr[i+9]=n.getZ(j)}
  }
  const count=g.index?g.index.count:p.count;
  const inds=alloc(count*4),is=new Uint32Array(mem,inds,count);
  for(let i=0;i<count;i++)is[i]=g.index?g.index.getX(i):i;
  if(!g.boundingSphere)g.computeBoundingSphere();
  const done={p:ptr,num:p.count,inds,len:count,ball:g.boundingSphere,shade:!mat.isMeshBasicMaterial};
  table.set(mat.id,done);return done;
 }
 function cMat(world, view){
  m.multiplyMatrices(view,world);
  const e=m.elements,b=world.elements;
  mix[0]=e[0];mix[1]=e[4];mix[2]=e[8];mix[3]=e[12];
  mix[4]=e[1];mix[5]=e[5];mix[6]=e[9];mix[7]=e[13];
  mix[8]=-e[2];mix[9]=-e[6];mix[10]=-e[10];mix[11]=-e[14];
  for(let k=0;k<3;k++){const i=4*k,d=Math.hypot(b[i],b[i+1],b[i+2])||1;mix[12+k]=(.39*b[i]+.76*b[i+1]+.47*b[i+2])/d}
 }
 function sphereVisible(geo,world,cam,view){
  if(!geo.boundingSphere)geo.computeBoundingSphere();
  const bs=geo.boundingSphere;
  clipV.copy(bs.center).applyMatrix4(world).applyMatrix4(view);
  const r=bs.radius*world.getMaxScaleOnAxis(), z=-clipV.z;
  return z+r>.063&&z-r<22&&r*f/Math.max(.2,z)>.38&&
   Math.abs(clipV.x)<(z+r)*width/(2*f)+r&&Math.abs(clipV.y)<(z+r)*height/(2*f)+r
 }
 function draw(item,world,cam,view){
  if(!sphereVisible(item.geometry,world,cam,view))return;
  const mat=item.material;
  if(!mat||Array.isArray(mat))return;
  if(mat.opacity<.025)return;
  const v=packed(item.geometry,mat);
  cMat(world,view);
  wasm.draw(v.p,v.num,v.inds,v.len,scratch,+v.shade,mat.opacity);
 }
 function annotations(ctx, objs, cam){
  ctx.save();
  for(const o of objs){
   if(o.isSprite){
    clipV.setFromMatrixPosition(o.matrixWorld).project(cam);
    if(clipV.z>1||clipV.z<0||Math.abs(clipV.x)>1.5||Math.abs(clipV.y)>1.5)continue;
    const x=(clipV.x+1)*width*.5,y=(1-clipV.y)*height*.5;
    const zz=Math.hypot(o.matrixWorld.elements[12]-cam.position.x,o.matrixWorld.elements[13]-cam.position.y,o.matrixWorld.elements[14]-cam.position.z);
    const r=Math.min(56,o.scale.x*f/Math.max(1,zz)*.29);
    if(x<0||x>=width||y<0||y>=height||r<1.5||1/(zz-.56)<depth[(x|0)+(y|0)*width])continue;
    const gr=ctx.createRadialGradient(x,y,1,x,y,r);
    gr.addColorStop(0,'rgba(255,200,131,'+(o.material.opacity*.35)+')');gr.addColorStop(1,'rgba(255,181,104,0)');
    ctx.globalCompositeOperation='lighter';ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,2*r,2*r);continue;
   }
   const p=o.geometry.attributes.position;ctx.globalCompositeOperation='source-over';ctx.fillStyle='rgba(255,230,169,'+o.material.opacity+')';
   for(let j=0;j<p.count;j++){
    testV.set(p.getX(j),p.getY(j),p.getZ(j)).applyMatrix4(o.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
    const zz=-testV.z;
    if(zz<.5||zz>16)continue;
    const x=width*.5+f*testV.x/zz,y=height*.5-f*testV.y/zz;
    if(x<0||x>=width||y<0||y>=height||1/(zz-.08)<depth[(x|0)+(y|0)*width])continue;
    const w=Math.min(2.8,Math.max(.95,o.material.size*f/zz*.7));ctx.fillRect(x,y,w,w);
   }
  }
  ctx.restore();
 }
 function matrices(o){
  let a=instCache.get(o);if(!a){a=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,temporary);a.push(temporary.clone())}instCache.set(o,a)}return a;
 }
 function render(scene,cam){
  if(!height)return;
  const want=height*.5/Math.tan(cam.fov*Math.PI/360);
  if(Math.abs(f-want)>.001){f=want;wasm.floor3D(f,160,0,160,0,1,0,1,0)}
  scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);v.copy(cam.matrixWorldInverse);
  new Uint32Array(mem,pix,width*height).set(defColor);depth.fill(0);
  const transparent=[], extras=[];
  scene.traverseVisible(o=>{
   if(o.isSprite||o.isPoints){extras.push(o);return}
   if(!o.isMesh)return;
   if(o.material?.transparent){transparent.push(o);return}
   if(o.isInstancedMesh){
    for(const t of matrices(o))draw(o,t,cam,v);
   }else draw(o,o.matrixWorld,cam,v);
  });
  for(const o of transparent)draw(o,o.matrixWorld,cam,v);
  ctx.putImageData(screen,0,0);annotations(ctx,extras,cam);
 }
 return {domElement,render,setSize,setPixelRatio(){},isCPU:true};
}
