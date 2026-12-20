import {freshInput,normalizeInput,rooms,clues,puzzles} from './puzzles.js';
export const roomNames=rooms;
export const thresholds=[-6,-17,-28];
export const roomSpawns=[1.15,-7.65,-18.65,-29.65];
export const locate=z=>z>-6?0:z>-17?1:z>-28?2:3;
export const degree=s=>s.done.filter(Boolean).length;
export const passed=(s,i)=>s.done[i*2]&&s.done[i*2+1];
export function start(){
 const n=puzzles.length;
 return {started:false,seen:Array(n).fill(false),found:[],done:Array(n).fill(false),input:Array.from({length:n},(_,i)=>freshInput(i)),hints:Array(n).fill(0),x:0,z:1.15,yaw:0,yawHero:0,pitch:.24,sound:false,won:false};
}
export function normalize(v){
 const d=start(),a=v&&typeof v==='object'?v:{};
 const b=key=>puzzles.map((_,i)=>a[key]?.[i]===true);
 const s={...d,started:a.started===true,seen:b('seen'),done:b('done'),
  found:Array.isArray(a.found)?[...new Set(a.found.filter(k=>typeof k==='string'&&Object.hasOwn(clues,k)))]:[],
  hints:puzzles.map((_,i)=>Math.max(0,Math.min(3,Math.floor(Number(a.hints?.[i]))||0))),
  input:puzzles.map((_,i)=>normalizeInput(i,a.input?.[i])),
  sound:a.sound!==false,won:a.won===true};
 for(const key of ['x','z','yaw','yawHero','pitch'])if(Number.isFinite(a[key]))s[key]=a[key];
 if(Math.abs(s.x)>4.65||s.z>4.55||s.z<-38.6){s.x=0;s.z=1.15}
 const first=thresholds.findIndex((n,i)=>s.z<n+.54&&!passed(s,i));
 if(first>-1){s.x=0;s.z=thresholds[first]+1.7;s.yaw=0;s.yawHero=0;s.pitch=.24}
 s.pitch=Math.max(-.19,Math.min(.69,s.pitch));
 s.won=s.won&&degree(s)===puzzles.length;
 return s;
}
