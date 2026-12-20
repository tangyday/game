// Each record owns a separate localStorage key. Resetting autosave never affects a manual slot.
const PREFIX='nana.morning.housekeeper.3d.v1';
const SCHEMA=1;
const AUTO=PREFIX+'.auto';
const SLOT_KEYS=Array.from({length:3},(_,i)=>PREFIX+'.slot.'+(i+1));
const MAX_RECORD=256_000;
const plain=value=>value!==null&&typeof value==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(value));
const labelReplacements={'<':'＜','>':'＞','&':'＆','"':'＂',"'":'＇','`':'｀'};
function label(value,max){
 return typeof value==='string'?[...value.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/[<>&"'`]/g,c=>labelReplacements[c]).trim()].slice(0,max).join('').trim():'';
}
// Snapshots are intentionally not tied to individual puzzle fields. Strictly reject non-JSON
// values rather than silently dropping new state on save. Store only independent plain data.
function snapshotCopy(value, depth=0, chain=new Set()){
 if(value===null||typeof value==='string'||typeof value==='boolean')return value;
 if(typeof value==='number'&&Number.isFinite(value))return value;
 if(depth>48||chain.has(value)||(!Array.isArray(value)&&!plain(value)))throw new TypeError('Unreadable game snapshot');
 chain.add(value);
 let out;
 if(Array.isArray(value)){
  if(value.length>MAX_RECORD)throw new TypeError('Too many items');
  out=new Array(value.length);
  for(let i=0;i<value.length;i++){
   if(!Object.hasOwn(value,i))throw new TypeError('Missing game snapshot item');
   out[i]=snapshotCopy(value[i],depth+1,chain);
  }
 }else{
  out=Object.create(null);
  for(const [k,entry] of Object.entries(value)){
   // Data-only null-prototype staging avoids inherited property setters.
   out[k]=snapshotCopy(entry,depth+1,chain);
  }
 }
 chain.delete(value);
 return out;
}
const isIndex=i=>Number.isInteger(i)&&i>=0&&i<SLOT_KEYS.length;
const validTime=x=>Number.isSafeInteger(x)&&x>=0&&x<=8640000000000000;
export function createRecords(storage){
 let source=storage;
 if(source===undefined)try{source=globalThis.localStorage}catch{}
 function read(key,kind){
  try{
   const raw=source?.getItem(key);
   if(typeof raw!=='string'||!raw||raw.length>MAX_RECORD)return null;
   const row=JSON.parse(raw);
   if(!plain(row)||row.schema!==SCHEMA||row.kind!==kind||!plain(row.snapshot)||!validTime(row.time))return null;
   if(kind==='auto')return row.snapshot;
   if(typeof row.name!=='string'||typeof row.room!=='string')return null;
   return {name:label(row.name,24)||'이름 없는 기록',time:row.time,room:label(row.room,72),snapshot:row.snapshot};
  }catch{return null}
 }
 function write(key,kind,snapshot,meta={}){
  try{
   if(!source||typeof source.setItem!=='function'||!plain(snapshot))return false;
   const raw=JSON.stringify({schema:SCHEMA,kind,time:Date.now(),...meta,snapshot:snapshotCopy(snapshot)});
   if(raw.length>MAX_RECORD)return false;
   source.setItem(key,raw);
   return true;
  }catch{return false}
 }
 return {
  readAuto:()=>read(AUTO,'auto'),
  writeAuto:snapshot=>write(AUTO,'auto',snapshot),
  slots:()=>SLOT_KEYS.map(key=>read(key,'manual')),
  save(index,entry){
   try{
    if(!isIndex(index)||!plain(entry))return false;
    return write(SLOT_KEYS[index],'manual',entry.snapshot,{name:label(entry.name,24)||('기록 '+(index+1)),room:label(entry.room,72)});
   }catch{return false}
  },
  load(index){return isIndex(index)?read(SLOT_KEYS[index],'manual')?.snapshot??null:null},
  clearAuto(){
   try{
    if(!source||typeof source.removeItem!=='function')return false;
    source.removeItem(AUTO);return true;
   }catch{return false}
  },

 };
}
