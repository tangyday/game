import {T,zones,makeWorld} from './world.js';
import {softwareRenderer} from './soft3d.js';
(()=>{
'use strict';
const $=s=>document.querySelector(s), game=$('#game'), cover=$('#cover'), playfield=$('#playfield'), space=$('#viewport'), marks=$('#markers'), modal=$('#modal'), knob=$('#knob'), stick=$('#stick');
const math={clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),angle:(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))};
const endingArtPath="./ending-flight.webp";
const storageKey='nyamplay.santa-coco.v1', guardKey='__nyamSantaCocoExitV1';
const titles=['장식 순서 맞추기','트리 별 받침 고르기','선물 포장하기','선물 선반 순서 맞추기','배달 지도에 경로 표시하기','우체국 편지 수 맞히기','출발 신호 켜기','썰매 짐 배치하기'];
const goals=['안내판을 읽고 장식 바구니를 열어요.','받침 단서를 보고 트리에 별을 달아요.','산타의 주문표를 보고 선물을 포장해요.','포장한 선물을 단서에 맞게 선반에 놓아요.','우체통 속 편지를 읽고 배달 지도를 완성해요.','편지 수를 확인하고 순록 깃발을 올려요.','산타에게 순서를 듣고 썰매 신호등을 켜요.','썰매 짐을 안전하게 싣고 산타와 함께 떠나요.'];
const clues=[
 ['장식 안내','가장 높은 곳에는 별, 가지 끝에는 종, 아래에는 눈송이. 높은 곳부터 차례로 골라주세요.'],
 ['산타의 주문표','추위를 잘 타는 첫 번째 친구에게는 목도리, 소리를 좋아하는 두 번째 친구에게는 종, 밤하늘을 좋아하는 세 번째 친구에게는 별 장식.'],
 ['배달 편지','마을 입구에서 출발해서, 눈사람이 있는 광장을 지나, 마지막으로 별이 잘 보이는 전망 언덕에 들러 주세요. 우체국에는 눈송이 편지 2통, 종 편지 3통, 별 편지 1통이 왔어요.'],
 ['산타의 신호','썰매 안전 점검은 왼쪽 불 먼저, 오른쪽 불 다음, 가운데 불은 맨 마지막이란다.']
];
const secondQuizzes={
 1:{question:'별 장치를 켜는 단추는 어디에 있을까요?',note:'별의 단추는 종보다 위, 눈송이보다 아래예요.',choices:['맨 위','가운데','맨 아래'],answer:1,hint:'종과 눈송이 사이에 있는 단추를 골라요.'},
 3:{question:'왼쪽에서 오른쪽으로 선물을 어떻게 놓을까요?',note:'초록 상자는 왼쪽 끝에, 분홍 상자는 크림 상자의 오른쪽에 놓아요.',choices:['초록 · 크림 · 분홍','크림 · 초록 · 분홍','초록 · 분홍 · 크림'],answer:0,hint:'왼쪽을 초록으로 채우고, 크림 바로 뒤에 분홍을 놓아 보세요.'},
 5:{question:'순록 깃발을 올리려면 오늘 도착한 편지가 모두 몇 통인지 맞혀야 해요.',note:'배달 편지에 적힌 눈송이, 종, 별 편지의 수를 모두 더해 보세요.',choices:['5통','7통','6통'],answer:2,hint:'눈송이 2통, 종 3통, 별 1통을 더해요.'},
 7:{question:'아래에서 위로 어떤 순서로 짐을 쌓아야 할까요?',note:'무거운 책 상자는 맨 아래에, 잘 부서지는 쿠키는 맨 위에 실어요. 가운데는 목도리 상자예요.',choices:['목도리 · 책 · 쿠키','책 · 목도리 · 쿠키','책 · 쿠키 · 목도리'],answer:1,hint:'책으로 받치고 쿠키에는 다른 짐을 얹지 않아요.'}
};
let state=blank(), foundSave=false, storageOK=true, active=false, loading=false, flight=0;
function blank(){return {zone:0,pos:[0,4.2],done:Array(8).fill(false),clues:Array(4).fill(false)}}
try{
 const data=JSON.parse(localStorage.getItem(storageKey)||'null');
 const valid=data&&Array.isArray(data.done)&&data.done.length===8&&data.done.every(x=>typeof x==='boolean')&&data.done.every((x,i)=>!x||!i||data.done[i-1])&&Array.isArray(data.clues)&&data.clues.length===4&&data.clues.every(x=>typeof x==='boolean')&&Number.isInteger(data.zone)&&data.zone>=0&&data.zone<4&&data.done.slice(0,data.zone*2).every(Boolean)&&Array.isArray(data.pos)&&data.pos.length===2&&data.pos.every(n=>Number.isFinite(n)&&Math.abs(n)<=8);
 if(valid){state=data;foundSave=true}
}catch(_){storageOK=false}
function save(){
 if(active&&world){const p=world.c.root.position;state.pos=[+p.x.toFixed(3),+p.z.toFixed(3)];}
 foundSave=true;
 try{localStorage.setItem(storageKey,JSON.stringify(state))}catch(_){storageOK=false}
 updateCover();
}
function updateCover(){$('#fresh').hidden=!foundSave;$('#play').textContent=state.done[7]?'산타마을 다시 보기':foundSave?'이어서 하기':'산타마을로 가기';}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let dialogKind='', beforeExit=null,pendingLights=-1,endingTimer=0;
const lightStarts=new Map(),lowMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function lightingAge(i,now){
 if(!state.done[i]||pendingLights===i)return 0;
 return lowMotion()||!lightStarts.has(i)?Infinity:Math.max(0,(now-lightStarts.get(i))/1000);
}
function showLighting(){
 if(pendingLights!==-1){lightStarts.set(pendingLights,performance.now());pendingLights=-1;}
}
function showModal(){
 if(modal.hasAttribute('open'))return;
 try{if(modal.showModal){modal.showModal();return}}catch(_){}
 modal.classList.add('poly');modal.setAttribute('open','');
}
function hideModal(){
 try{if(typeof modal.close==='function'){modal.close();}else{modal.removeAttribute('open');}}catch(_){modal.removeAttribute('open')}
 modal.removeAttribute('open');dialogKind='';
}
function closeDialog(){
 if(dialogKind==='exit'&&beforeExit){
  const previous=beforeExit;beforeExit=null;
  if(previous.kind){dialogKind=previous.kind;modal.replaceChildren(...previous.nodes);(previous.focus||modal.querySelector('button'))?.focus({preventScroll:true});return}
 }
 if(dialogKind==='light-reveal')showLighting();
 hideModal();
 if(active)$('#inspect').focus({preventScroll:true});
}
dialogEvent();
function dialogEvent(){modal.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});}
function open(title,body,buttons=[],kind='normal'){
 clearInput();dialogKind=kind;
 modal.innerHTML='<article class="dialog-inner"><header class="dialog-heading"><h2 id="dialog-title">'+esc(title)+'</h2><button class="dismiss" aria-label="닫기">×</button></header><div class="dialog-body">'+body+'</div><div class="dialog-row"></div></article>';
 modal.querySelector('.dismiss').onclick=closeDialog;
 const row=modal.querySelector('.dialog-row');
 for(const [label,fn,css] of buttons){const b=document.createElement('button');b.textContent=label;if(css)b.className=css;b.onclick=fn;row.append(b)}
 if(!buttons.length)row.remove();
 showModal();
 const focus=kind==='exit'?modal.querySelector('.dialog-row button'):modal.querySelector('.dismiss');
 focus?.focus({preventScroll:true});
}
function say(title,copy,buttons=[['확인',closeDialog,'primary']]){
 open(title,'<p>'+esc(copy)+'</p>',buttons);
}
let noteTimer=0;
function toast(s){const el=$('#toast');clearTimeout(noteTimer);el.textContent=s;el.hidden=false;noteTimer=setTimeout(()=>{el.hidden=true},2700)}
function jot(i){state.clues[i]=true;save();say(...clues[i]);}
function finish(i){
 if(i===1||i===6)pendingLights=i;
 state.done[i]=true;save();refreshHud();
 if(i===7){
  hideModal();const started=performance.now();lightStarts.set(7,started);
  if(!lowMotion())flight=started;
  toast('썰매길이 환하게 밝혀졌어요!');
  clearTimeout(endingTimer);
  endingTimer=setTimeout(()=>{if(active&&state.zone===3&&state.done[7]&&!dialogKind)ending();flight=0;endingTimer=0;},lowMotion()?260:2350);
  return;
 }
 const lines=['금빛 별 장식을 찾았어요. 이제 트리로 가볼까요?','광장이 환해졌어요. 다음은 선물 공방이에요.','선물 세 개를 모두 포장했어요. 완성 선반에 올려 주세요.','배달할 선물이 준비됐어요. 눈꽃 우체국으로 가요.','산타의 배달 경로를 찾았어요. 깃발을 올려 알려 주세요.','순록 깃발이 펄럭여요. 이제 썰매 언덕으로 가요.','신호등에 불이 켜졌어요. 썰매로 가서 함께 출발할 준비를 해요.'];
 if(i===1||i===6){
  open(titles[i]+' 완료!','<p>'+esc(i===1?'금빛 별이 준비됐어요. 트리 꼭대기에 달아볼까요?':'출발 신호를 맞혔어요. 준비등을 켜고 썰매에 짐을 실어요.')+'</p>',[[i===1?'별 달기':'준비등 켜기',closeDialog,'primary']],'light-reveal');
 }else say(titles[i]+' 완료!',lines[i]);
}
function puzzle(i,choices,solution,desc,clueIndex){
 if(state.done[i]){say(titles[i],'이미 마친 임무예요.');return}
 if(i&& !state.done[i-1]){say(titles[i],goals[i-1]);return}
 const selected=[];
 open(titles[i],'<p>'+esc(desc)+'</p>'+(state.clues[clueIndex]?'<div class="clue">'+esc(clues[clueIndex][1])+'</div>':'<div class="clue">순서가 헷갈리면 '+esc(clues[clueIndex][0])+'부터 확인해 보세요.</div>')+'<div class="slots" aria-label="고른 순서"></div><div class="choices"></div><p class="feedback" role="status"></p>',[
  ['다시 고르기',()=>{selected.length=0;msg.textContent='';draw()}],
  ['확인',()=>{
   if(selected.length<solution.length){msg.textContent='세 칸을 모두 채워 주세요.';return}
   if(selected.every((x,j)=>x===solution[j]))finish(i);
   else{selected.length=0;draw();msg.textContent='순서가 조금 달라요. 단서를 다시 확인해 보세요.'}
  },'primary']
 ]);
 const slots=modal.querySelector('.slots'), wrap=modal.querySelector('.choices'), msg=modal.querySelector('.feedback');
 function draw(){
  slots.replaceChildren(...solution.map((_,j)=>{const s=document.createElement('span');s.className='slot';s.textContent=selected[j]||String(j+1);return s}));
  [...wrap.children].forEach(b=>b.setAttribute('aria-pressed',selected.includes(b.textContent)?'true':'false'));
 }
 for(const label of choices){
  const button=document.createElement('button');button.textContent=label;button.onclick=()=>{
   const k=selected.indexOf(label);if(k>=0)selected.splice(k,1);else if(selected.length<3)selected.push(label);
   msg.textContent='';draw();
  };wrap.append(button);
 }
 draw();
}
function checkpointQuiz(i){
 const q=secondQuizzes[i];
 if(state.done[i]){say(titles[i],'이미 마친 퀴즈예요.');return}
 if(!state.done[i-1]){say(titles[i],goals[i-1]);return}
 let selected=-1;
 open(titles[i],'<p class="quiz-question">'+esc(q.question)+'</p><div class="clue">'+esc(q.note)+'</div><div class="choices stacked-quiz" aria-label="정답 보기"></div><p class="feedback" role="status"></p>',[
  ['단서 보기',()=>{msg.textContent=q.hint;}],
  ['확인',()=>{
    if(selected<0){msg.textContent='먼저 정답이라고 생각하는 보기를 골라 주세요.';return}
    if(selected===q.answer){finish(i);return}
    msg.textContent='아직 맞지 않아요. 단서를 다시 보고 다른 답을 골라 보세요.';
  },'primary']
 ]);
 const wrap=modal.querySelector('.stacked-quiz'),msg=modal.querySelector('.feedback');
 for(const [index,label] of q.choices.entries()){
  const b=document.createElement('button');
  b.textContent=label;b.setAttribute('aria-pressed','false');
  b.onclick=()=>{
   selected=index;[...wrap.children].forEach((el,n)=>el.setAttribute('aria-pressed',String(index===n)));
   msg.textContent='';
  };
  wrap.append(b);
 }
}
function act(id){
 const j=state.zone;
 if(id==='nana'){
  const line=[
   '코코, 장식 안내판부터 읽어보자! 트리에 불이 켜지면 산타가 마을을 찾을 수 있대.',
   '코코! 주문표를 읽고 선물을 포장하면 돼. 리본이 풀리지 않도록 꼭 묶어 줘!',
   '우체통에 편지가 들어왔어. 편지를 읽고 지도에 순서대로 길을 표시해 보자.',
   '우리가 준비한 선물을 산타가 모두 실었어. 불이 켜지면 우리도 같이 썰매를 탈 수 있대!'
  ];
  say('나나',state.done[7]?'코코, 우리 정말 멋진 산타 도우미였지? 메리 크리스마스!':line[j]);return
 }
 if(id==='next'){
  if(!state.done[j*2+1]){say(zones[j+1],goals[j*2+1]);return}
  sceneTo(j+1);return
 }
 if(id==='back'){sceneTo(j-1);return}
 if(j===0){
  if(id==='board')jot(0);
  if(id==='basket')puzzle(0,['눈송이','별','종'],['별','종','눈송이'],'안내판처럼 높은 곳에 다는 장식부터 골라 주세요.',0);
  if(id==='tree')checkpointQuiz(1);
 }
 if(j===1){
  if(id==='order')jot(1);
  if(id==='bench')puzzle(2,['종','별 장식','목도리'],['목도리','종','별 장식'],'산타의 주문표를 보고, 첫 번째부터 선물 상자에 담아 주세요.',1);
  if(id==='rack')checkpointQuiz(3);
 }
 if(j===2){
  if(id==='mail')jot(2);
  if(id==='map')puzzle(4,['눈사람 광장','전망 언덕','마을 입구'],['마을 입구','눈사람 광장','전망 언덕'],'편지에 적힌 배달 순서대로 지도의 장소를 골라 주세요.',2);
  if(id==='flag')checkpointQuiz(5);
 }
 if(j===3){
  if(id==='santa')jot(3);
  if(id==='lights')puzzle(6,['가운데','오른쪽','왼쪽'],['왼쪽','오른쪽','가운데'],'산타가 알려 준 순서대로 신호등 스위치를 눌러 주세요.',3);
  if(id==='sleigh'){
   if(state.done[7])ending();
   else checkpointQuiz(7);
  }
 }
}
function ending(){
 open('메리 크리스마스, 산타 도우미!', '<img class="end-art" src="'+endingArtPath+'" width="1200" height="675" decoding="async" alt="산타와 코코, 나나가 함께 탄 썰매가 눈 내리는 마을 위를 날아요"><p>“코코, 나나, 첫 번째 선물은 우리 같이 배달하자꾸나!”</p><p>두 고양이가 올라타자, 썰매는 눈 덮인 지붕 너머로 훌쩍 떠올랐어요. 코코와 나나는 오로라 아래 반짝이는 마을에 손을 흔들었답니다.</p>',[
  ['마을 더 둘러보기',closeDialog,'primary'],['표지로',()=>goCover(false)]
 ],'ending');
}
function updateSize(){
 const w=game.clientWidth,h=game.clientHeight;
 // Do not size the canvas to an offscreen or not-yet-sized host.
 if(w<60||h<80)return;
 game.style.setProperty('--view-height',h+'px');
 if(active)resize();
}
window.addEventListener('resize',updateSize);window.addEventListener('orientationchange',updateSize);
if(window.visualViewport)window.visualViewport.addEventListener('resize',updateSize);
if(window.ResizeObserver)new ResizeObserver(updateSize).observe(game);
window.addEventListener('pageshow',updateSize);document.addEventListener('visibilitychange',updateSize);
let endingArtWarm;
let hudBottom=117;
function measureHud(){const field=playfield.getBoundingClientRect(),hud=$('#hud').getBoundingClientRect();if(hud.height>0)hudBottom=hud.bottom-field.top+22;}
if(window.ResizeObserver)new ResizeObserver(measureHud).observe($('#hud'));
let renderer,camera,world,renderTime=0,pan=0,targetZoom=0,bodyPan=0,near=null,walk=null,markerInfo=[],savedAt=0,wWidth=0,wHeight=0;
const worlds=new Map();
const temp=new T.Vector3(), cameraPoint=new T.Vector3(), cameraAim=new T.Vector3(), targetPos=new T.Vector3();
const keyboard=new Set(), joy={x:0,z:0,id:null};
let drag=null;
function clearInput(){keyboard.clear();joy.id=null;joy.x=joy.z=0;knob.style.transform='';drag=null;walk=null}
function hit(x,z){return Math.abs(x)>7.75||z<-6.55||z>6.11||world.obstacles.some(o=>(x-o.x)**2+(z-o.z)**2<(o.r+.26)**2);}
function setWorld(idx,pos){
 if(idx===3&&!endingArtWarm){endingArtWarm=new Image();endingArtWarm.src=endingArtPath;}
 if(!worlds.has(idx))worlds.set(idx,makeWorld(idx));
 world=worlds.get(idx);
 game.dataset.zone=String(idx);
 const p=world.c.root.position;
 p.set(pos[0],0,pos[1]);if(hit(p.x,p.z))p.set(0,0,4.2);
 world.c.root.rotation.y=.15;
 pan=bodyPan=0;targetZoom=0;near=null;walk=null;clearInput();
 marks.replaceChildren();markerInfo=[];
 for(const item of world.items){
  const button=document.createElement('button');button.textContent=item.label;button.className='marker';button.dataset.target=item.id;
  if(item.id==='next'||item.id==='back')button.classList.add('gate');
  button.addEventListener('click',()=>choose(item));marks.append(button);markerInfo.push({item,button});
 }
 cameraPose(true);refreshHud();measureHud();
}
function refreshHud(){
 const j=state.zone,number=state.done.filter(Boolean).length;
 $('#chapter').textContent='산타마을 · '+String(j+1).padStart(2,'0')+' / 04';
 $('#zone-name').textContent=zones[j];
 $('#progress').textContent='코코의 수첩 · '+number+' / 8';
 const index=state.done.slice(j*2,j*2+2).indexOf(false);
 $('#goal').textContent=index>=0?goals[j*2+index]:j===3?'선물 배달 준비 완료! 마을을 더 둘러봐도 좋아요.':zones[j+1]+'으로 이동해요.';
 const lists=[{basket:0,tree:1},{bench:2,rack:3},{map:4,flag:5},{lights:6,sleigh:7}];
 for(const obj of markerInfo){const stepIndex=lists[j][obj.item.id];obj.button.classList.toggle('done',stepIndex!==undefined&&state.done[stepIndex]);}
}
function sceneTo(idx){
 if(idx<0||idx>3)return;
 const backward=idx<state.zone;hideModal();state.zone=idx;
 state.pos=backward?[0,-4.74]:[0,4.24];setWorld(idx,state.pos);save();toast(zones[idx]);
}
const matchingAndroidView=/Android/i.test(navigator.userAgent||'')&&/(;\s*wv\b|Version\/4\.0)/i.test(navigator.userAgent||'');
async function makeRenderer(){
 // Prefer the GPU even in Android WebViews; verify the first frame before
 // revealing the canvas and retain software fallback for incompatible GPUs.
 const surface=document.createElement('canvas');
 try{
  const context=surface.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
  if(context){
   const r=new T.WebGLRenderer({canvas:surface,context,antialias:true,alpha:false,powerPreference:'high-performance'});
   r.setPixelRatio(Math.min(devicePixelRatio||1,matchingAndroidView?1.50:1.35));r.outputColorSpace=T.SRGBColorSpace;
   r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
   return r;
  }
 }catch(_){}
 return softwareRenderer(T);
}
function validFirstFrame(r){
 if(r.isCPU)return true;
 const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 if(gl.isContextLost()||w<32||h<32)return false;
 // Read only at startup, immediately after drawing. All samples being the
 // same color means the scene did not draw, even if the GPU was allocated.
 const px=new Uint8Array(4),values=[];
 for(const [x,y] of [[.18,.2],[.52,.22],[.79,.40],[.22,.56],[.5,.50],[.6,.76],[.38,.87],[.80,.82]]){
  gl.readPixels(Math.floor(w*x),Math.floor(h*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  values.push(px[0]*65536+px[1]*256+px[2]);
 }
 return !gl.isContextLost()&&new Set(values).size>1;
}
async function start(reset=false){
 if(active||loading)return;loading=true;$('#play').disabled=true;$('#fresh').disabled=true;
 $('#boot-status').textContent='눈 내리는 마을을 불러오는 중이에요.';
 if(reset){state=blank();foundSave=false;lightStarts.clear();pendingLights=-1;try{localStorage.removeItem(storageKey)}catch(_){}}
 try{
  if(!renderer){
   renderer=await makeRenderer();space.replaceChildren(renderer.domElement);
   camera=new T.PerspectiveCamera(49,1,.06,44);
   renderer.domElement.addEventListener('webglcontextlost',switchRenderer);
   game.dataset.renderer=renderer.isCPU?'software':'webgl2';
  }
  // Keep the cover visible until the game has drawn a real first frame.
  playfield.hidden=false;active=true;resize();setWorld(state.zone,state.pos);
  try{
   world.update(renderTime,false,state.done,0,[lightingAge(1,performance.now()),lightingAge(6,performance.now()),lightingAge(7,performance.now())]);
   renderer.render(world.scene,camera);
   if(!validFirstFrame(renderer))throw Error("3D first frame not drawn");
   labels();
  }catch(firstError){
   if(renderer.isCPU)throw firstError;
   const failed=renderer;
   renderer=await softwareRenderer(T);space.replaceChildren(renderer.domElement);
   game.dataset.renderer='software';failed.dispose();resize();cameraPose(true);
   renderer.render(world.scene,camera);labels();
  }
  cover.hidden=true;guard();
  save();$('#boot-status').textContent='';
  if(state.done[7])ending();
  else if(!state.clues.some(Boolean)&&!state.done.some(Boolean)){
   say('산타마을에 온 코코','눈 내리는 크리스마스 이브, 산타의 썰매가 아직 마을에 서 있어요. 코코와 나나가 도울 수 있는 일부터 하나씩 찾아볼까요?',[['마을 둘러보기',closeDialog,'primary']]);
  }
 }catch(e){
  active=false;playfield.hidden=true;cover.hidden=false;console.error(e);
  $('#boot-status').textContent='이 환경에서 3D 화면을 열지 못했어요. 앱을 새로 열거나 브라우저에서 다시 시도해 주세요.';
 }finally{loading=false;$('#play').disabled=false;$('#fresh').disabled=false}
}
let switching=false;
async function switchRenderer(event){
 if(event)event.preventDefault();if(loading||!active||!renderer||renderer.isCPU||switching)return;switching=true;
 const old=renderer;
 try{renderer=await softwareRenderer(T);space.replaceChildren(renderer.domElement);game.dataset.renderer='software';resize();old.dispose();toast('가벼운 그래픽 모드로 바꿨어요.');}
 catch(_){goCover(false);$('#boot-status').textContent='그래픽 연결이 끊겼어요. 저장한 곳부터 다시 열 수 있어요.';}finally{switching=false;}
}
function resize(){
 if(!renderer||!active||space.clientWidth<60||space.clientHeight<80)return;
 const nw=space.clientWidth,nh=space.clientHeight;
 if(wWidth===nw&&wHeight===nh&&renderer.domElement.dataset.sized)return;
 wWidth=nw;wHeight=nh;renderer.domElement.dataset.sized="1";
 camera.aspect=wWidth/wHeight;camera.fov=camera.aspect<.8?53:46;camera.updateProjectionMatrix();
 if(renderer.isCPU)renderer.setSize(wWidth,wHeight);
 else renderer.setSize(wWidth,wHeight,false);
}
function cameraPose(force=false){
 if(!world||!camera)return;
 const p=world.c.root.position;
 const treeShot=state.zone===0?lightingAge(1,performance.now()):Infinity;
 const finalShot=flight&&state.zone===3?(performance.now()-flight)/1000:Infinity;
 const curve=(t,a,b)=>{const k=math.clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)};
 const pull=Number.isFinite(treeShot)&&treeShot>0?curve(treeShot,0,.34)*(1-curve(treeShot,2.10,2.93)):0;
 const fly=Number.isFinite(finalShot)?curve(finalShot,0,.36):0;
 const dist=(wWidth/wHeight<.75?7.2:7.55)+targetZoom+2.30*pull+1.52*fly;
 if(force)bodyPan=pan;else bodyPan+=math.angle(pan,bodyPan)*.155;
 const a=bodyPan;
 cameraPoint.set(p.x+Math.sin(a)*dist,dist*.85,p.z+Math.cos(a)*dist);
 const focusHeight=[1.65,1.60,1.64,2.88][state.zone]+.95*pull+.41*fly;
 cameraAim.set(p.x-Math.sin(a)*1.28,focusHeight,p.z-Math.cos(a)*1.28);
 if(pull>0){cameraAim.x+=(.2-cameraAim.x)*.62*pull;cameraAim.z+=(-1.37-cameraAim.z)*.62*pull;}
 if(fly>0){cameraAim.x+=(.44-cameraAim.x)*.52*fly;cameraAim.z+=(-4.05-cameraAim.z)*.52*fly;}
 if(force)camera.position.copy(cameraPoint);else camera.position.lerp(cameraPoint,.23);
 camera.lookAt(cameraAim);camera.updateMatrixWorld();
}
const cell=.4;
function routeTo(item){
 const p=world.c.root.position,key=(i,j)=>i+','+j,dist=(i,j)=>Math.hypot(i*cell-item.x,j*cell-item.z);
 const start=[Math.round(p.x/cell),Math.round(p.z/cell)];
 const queue=[{i:start[0],j:start[1],g:0,parent:null}],seen=new Map([[key(...start),0]]);
 let loops=0;
 while(queue.length&&loops++<1800){
  let best=0;
  for(let n=1;n<queue.length;n++){const a=queue[n],b=queue[best];if(a.g+dist(a.i,a.j)<b.g+dist(b.i,b.j))best=n}
  const n=queue.splice(best,1)[0];
  if(dist(n.i,n.j)<=item.range-.12&&!hit(n.i*cell,n.j*cell)){
   const path=[];let q=n;while(q.parent){path.unshift([q.i*cell,q.j*cell]);q=q.parent;}
   return path.length?path:[[n.i*cell,n.j*cell]];
  }
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const i=n.i+dx,j=n.j+dz;
   if(hit(i*cell,j*cell)||(dx&&dz&&(hit(i*cell,n.j*cell)||hit(n.i*cell,j*cell))))continue;
   const g=n.g+Math.hypot(dx,dz)*cell;
   if((seen.get(key(i,j))??Infinity)<=g)continue;
   seen.set(key(i,j),g);queue.push({i,j,g,parent:n});
  }
 }
 return null;
}
function choose(item){
 if(!active||!item||dialogKind)return;
 if(Math.hypot(item.x-world.c.root.position.x,item.z-world.c.root.position.z)<=item.range){act(item.id);return}
 const path=routeTo(item);
 if(path)walk={item,path};else toast('사물 가까이 다가간 뒤 조사해 주세요.');
}
function move(dt){
 if(!world||dialogKind)return false;
 const c=world.c, p=c.root.position;
 let x=joy.x+(keyboard.has('d')||keyboard.has('arrowright')?1:0)-(keyboard.has('a')||keyboard.has('arrowleft')?1:0);
 let z=joy.z+(keyboard.has('s')||keyboard.has('arrowdown')?1:0)-(keyboard.has('w')||keyboard.has('arrowup')?1:0);
 const direction=Math.sin(bodyPan),cross=Math.cos(bodyPan);
 let dx=x*cross+z*direction,dz=z*cross-x*direction;
 if(Math.abs(dx)+Math.abs(dz)>.05)walk=null;
 if(walk){
  const {item,path}=walk;
  let node=path[0];
  if(node&&Math.hypot(node[0]-p.x,node[1]-p.z)<.115){path.shift();node=path[0];}
  if(!node||Math.hypot(item.x-p.x,item.z-p.z)<=item.range-.045){
   walk=null;act(item.id);return false;
  }
  dx=node[0]-p.x;dz=node[1]-p.z;
 }
 const len=Math.hypot(dx,dz);if(len<.02)return false;
 const speed=(keyboard.has('shift')?4.55:3.56)*dt,m=Math.min(1,len),stride=walk?Math.min(speed,len):speed*m;
 const sx=dx/len*stride,sz=dz/len*stride;
 if(!hit(p.x+sx,p.z))p.x+=sx;
 if(!hit(p.x,p.z+sz))p.z+=sz;
 targetPos.set(dx,0,dz);c.root.rotation.y+=math.angle(Math.atan2(dx,dz),c.root.rotation.y)*Math.min(1,dt*14);
 return true;
}
function labels(){
 if(!world||!wWidth||!wHeight)return;
 const p=world.c.root.position;let d0=Infinity;near=null;
 for(const {item,button} of markerInfo){
  const distance=Math.hypot(item.x-p.x,item.z-p.z);
  if(distance<item.range&&distance<d0){near=item;d0=distance;}
  temp.set(item.x,item.id==='tree'?3.63:item.he,item.z).project(camera);
  const px=(temp.x+1)*wWidth*.5,py=(1-temp.y)*wHeight*.5;
  const ok=temp.z>-1&&temp.z<1&&px>29&&px<wWidth-29&&py>hudBottom&&py<wHeight-64;
  button.hidden=!ok;
  if(ok){button.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px) translate(-50%,-50%)';button.classList.toggle('ready',distance<=item.range)}
 }
 if(!near)$('#inspect').textContent='조사';else $('#inspect').textContent=near.id==='next'||near.id==='back'?'이동':'조사';
}
let last=0,animation=0;
function loop(ms){
 animation=requestAnimationFrame(loop);
 const dt=last?Math.min(.16,(ms-last)/1000):.016;last=ms;
 if(!active||!world||document.hidden||switching||space.clientWidth<60||space.clientHeight<80)return;
 let moving=false;
 const steps=Math.max(1,Math.ceil(dt/.027));
 for(let i=0;i<steps;i++)moving=move(dt/steps)||moving;
 cameraPose();
 renderTime+=dt;
 const interval=renderer.isCPU?33:15;
 if(ms-(loop.lastRender||0)>=interval){
  world.update(renderTime,moving,state.done,flight,[lightingAge(1,ms),lightingAge(6,ms),lightingAge(7,ms)]);
  try{renderer.render(world.scene,camera);labels();loop.lastRender=ms}
  catch(e){
   console.error(e);
   if(renderer.isCPU){try{save()}catch(_){}active=false;cover.hidden=false;playfield.hidden=true;$("#boot-status").textContent="3D 화면을 그리지 못했어요. 다시 실행해 주세요.";}
   else switchRenderer();
  }
 }
 if(moving&&ms-savedAt>3600){savedAt=ms;save()}
}
function chooseClosest(){
 if(!active||dialogKind)return;
 if(near){choose(near);return}
 const p=world.c.root.position;
 const close=world.items.filter(i=>Math.hypot(i.x-p.x,i.z-p.z)<2.7).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];
 if(close)choose(close);else toast('공중에 떠 있는 이름표를 누르거나 사물 가까이 가보세요.');
}
const movement=new Set(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift']);
window.addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();
 if(k==='escape'&&(active||dialogKind)){if(modal.hasAttribute('open'))return;e.preventDefault();requestExit();return;}
 if(!active||dialogKind||e.altKey||e.metaKey||e.ctrlKey)return;
 if(movement.has(k)){e.preventDefault();keyboard.add(k);}
 if(k==='e'&&!e.repeat){e.preventDefault();chooseClosest();}
});
window.addEventListener('keyup',e=>keyboard.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keyboard.clear();joy.x=joy.z=0;joy.id=null;knob.style.transform='';drag=null;});
function steer(e){
 const r=stick.getBoundingClientRect(),reach=r.width*.29,x=(e.clientX-r.x-r.width/2)/reach,z=(e.clientY-r.y-r.height/2)/reach;
 const m=Math.max(1,Math.hypot(x,z));
 joy.x=x/m;joy.z=z/m;knob.style.transform='translate('+joy.x*reach+'px,'+joy.z*reach+'px)';
}
stick.addEventListener('pointerdown',e=>{if(joy.id!==null)return;joy.id=e.pointerId;stick.setPointerCapture?.(e.pointerId);steer(e);e.preventDefault()});
stick.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)steer(e)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{if(joy.id!==e.pointerId)return;joy.id=null;joy.x=joy.z=0;knob.style.transform='';});
space.addEventListener('pointerdown',e=>{if(dialogKind||e.button!==0||drag)return;drag={id:e.pointerId,x:e.clientX};space.setPointerCapture?.(e.pointerId)});
space.addEventListener('pointermove',e=>{if(drag&&drag.id===e.pointerId){pan-=math.clamp(e.clientX-drag.x,-50,50)*.007;drag.x=e.clientX;}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])space.addEventListener(type,e=>{if(drag?.id===e.pointerId)drag=null});
space.addEventListener('wheel',e=>{if(!active||dialogKind)return;e.preventDefault();targetZoom=math.clamp(targetZoom+e.deltaY*.004,-1.6,2.4)},{passive:false});
$('#inspect').onclick=chooseClosest;$('#camera').onclick=()=>{pan=0;targetZoom=0};
function help(){
 say('조작 방법','PC는 WASD 또는 방향키로 이동하고 E로 조사해요. 휴대폰은 왼쪽 조이스틱을 움직이고 오른쪽 조사 버튼을 누르세요. 어느 쪽이든 사물 이름표를 누르면 코코가 다가가서 조사해요. 화면을 드래그하면 시점을 바꿀 수 있어요.');
}
$('#help').onclick=help;
$('#journal').onclick=()=>{
 const lines=titles.map((t,i)=>'<li>'+(state.done[i]?'✓ ':'○ ')+esc(t)+'</li>').join('');
 const hints=clues.map((c,i)=>state.clues[i]?'<p><strong>'+esc(c[0])+'</strong><br>'+esc(c[1])+'</p>':'').join('');
 open('코코의 수첩','<div class="journal-copy"><p><strong>'+esc(zones[state.zone])+' 둘러보기</strong></p><div class="choices spot-links"></div><p>임무 '+state.done.filter(Boolean).length+' / 8</p><ul class="note-list">'+lines+'</ul>'+hints+'</div>',[['닫기',closeDialog,'primary']]);
 const links=modal.querySelector('.spot-links');
 for(const item of world.items){
  const b=document.createElement('button');b.textContent=item.label;
  b.onclick=()=>{closeDialog();choose(item);};links.append(b);
 }
};
$('#menu').onclick=()=>open('산타마을 메뉴','<p>'+(storageOK?'현재 진행 상황은 이 기기에 자동 저장돼요.':'이 환경에서는 진행 상황을 저장할 수 없어요.')+'</p>',[['계속하기',closeDialog,'primary'],['조작법',help],['게임 종료',requestExit]]);
$('#fresh').onclick=()=>say('처음부터 시작할까요?','새로 시작하면 이전 진행 상황은 지워져요.',[['취소',closeDialog],['처음부터',()=>{hideModal();start(true)},'primary']]);
$('#play').onclick=()=>start(false);
let actionAfterPop='',returnToHost=false;
function marked(s=history.state){return !!(s&&s[guardKey]);}
function guard(){
 try{
  if(marked())return;
  const prev=history.state;
  history.pushState(Object.assign({},prev,{[guardKey]:true}), '',location.href);
 }catch(_){}
}
function requestExit(){
 if(!active||dialogKind==='exit')return;
 save();
 beforeExit={kind:modal.hasAttribute('open')?dialogKind:'',nodes: modal.hasAttribute('open')?Array.from(modal.childNodes):[],focus:document.activeElement};
 open('게임을 종료하시겠습니까?','<p>'+(storageOK?'현재 진행 상황은 자동 저장되며, 다음에 이어서 할 수 있어.':'자동 저장이 불가능한 상태야. 종료하면 현재 진행이 저장되지 않을 수 있어.')+'</p>',[
  ['취소',closeDialog,'primary'],['종료',()=>goCover(true)]
 ],'exit');
}
function goCover(exitToHost){
 clearTimeout(endingTimer);endingTimer=0;flight=0;pendingLights=-1;lightStarts.clear();
 if(active)save();active=false;hideModal();beforeExit=null;clearInput();
 playfield.hidden=true;cover.hidden=false;$('#toast').hidden=true;updateCover();cover.scrollTop=0;
 if(marked()){
  actionAfterPop=exitToHost?'exit':'cover';
  try{history.back()}catch(_){actionAfterPop='';}
 }else if(exitToHost&&returnToHost){try{history.back()}catch(_){}}
}
window.addEventListener('popstate',e=>{
 if(actionAfterPop){
  const action=actionAfterPop;actionAfterPop='';
  if(action==='exit'&&returnToHost&&!marked(e.state)){try{history.back()}catch(_){}}
  return
 }
 if(active&&!marked(e.state)){guard();requestExit();}
});
window.addEventListener('pageshow',()=>{if(active){guard();resize();}});
window.addEventListener('pagehide',()=>{if(active)save()});
document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)save()});
try{returnToHost=history.length>1&&!marked()&&!!document.referrer;if(marked()){const oldState=Object.assign({},history.state);delete oldState[guardKey];history.replaceState(oldState,'',location.href)}}catch(_){}
updateSize();updateCover();$('#boot-status').textContent='';$('#play').disabled=false;
document.dispatchEvent(new Event('santa-ready'));
animation=requestAnimationFrame(loop);
})();
