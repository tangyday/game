import {T,zones,makeWorld} from './world.js';
import {softwareRenderer} from './soft3d.js';
(()=>{
'use strict';
const $=s=>document.querySelector(s), game=$('#game'), cover=$('#cover'), playfield=$('#playfield'), space=$('#viewport'), marks=$('#markers'), modal=$('#modal'), knob=$('#knob'), stick=$('#stick');
const math={clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),angle:(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))};
const endingArtPath="./ending-flight.webp";
const storageKey='nyamplay.santa-coco.v1', guardKey='__nyamSantaCocoExitV1';
const missions=[
 {notes:[
  {id:'board',name:'트리 장식 안내',text:'별은 가장 높은 가지에 달아요. 별을 켜는 버튼은 달 모양 버튼보다 오른쪽에 있어요.'},
  {id:'ornaments',name:'장식 상자',text:'종은 눈송이보다 높은 가지에 달아요. 별 모양 버튼은 하트 모양 버튼보다 왼쪽에 있어요.'}],
  quizzes:[
   {id:'basket',name:'장식 바구니',title:'트리 장식 순서',prompt:'높은 가지부터 달 장식을 순서대로 골라 주세요.',choices:['눈송이','리본','별','종'],answer:['별','종','눈송이'],success:'바구니에서 금빛 별을 찾았어요! 이제 트리를 밝혀요.'},
   {id:'tree',name:'마을 트리',title:'트리 별 켜기',prompt:'별을 밝힐 버튼은 어느 위치에 있을까요?',choices:['왼쪽','오른쪽','가운데'],answer:['가운데'],success:'금빛 별을 달아 광장을 환하게 밝혀요.'}],
  nana:'트리 안내판과 장식 상자부터 살펴보자!'},
 {notes:[
  {id:'order',name:'산타의 주문표',text:'첫 선물은 목도리예요. 포장을 마치면 초록 상자를 선반 가장 왼쪽에 놓아 주세요.'},
  {id:'ribbon',name:'리본 견본',text:'두 번째는 소리가 나는 선물, 세 번째는 별 모양 선물이에요. 분홍 상자는 크림 상자의 오른쪽에 놓아요.'}],
  quizzes:[
   {id:'bench',name:'포장 작업대',title:'크리스마스 선물 포장',prompt:'첫 번째부터 세 번째 상자에 넣을 선물을 순서대로 골라 주세요.',choices:['종','별 장식','장갑','목도리'],answer:['목도리','종','별 장식'],success:'세 선물의 포장이 끝났어요! 완성 선반에 정리해 주세요.'},
   {id:'rack',name:'완성 선반',title:'선물 선반 정리',prompt:'왼쪽부터 오른쪽으로 놓을 선물 상자 색을 순서대로 골라 주세요.',choices:['크림','파랑','분홍','초록'],answer:['초록','크림','분홍'],success:'선물 세 개가 선반에 준비됐어요. 눈꽃 우체국으로 가요.'}],
  nana:'주문표와 리본 견본을 확인하고 선물을 준비하자!'},
 {notes:[
  {id:'mail',name:'편지 우체통',text:'마을 입구부터 출발해요. 호수로 가는 길은 얼어붙었어요. 눈송이 편지 두 통과 종 편지 세 통이 도착했어요.'},
  {id:'snowletter',name:'눈사람의 편지',text:'눈사람 광장을 지나 전망 언덕에 들러 주세요. 별 편지는 한 통 더 도착했어요.'}],
  quizzes:[
   {id:'map',name:'배달 지도',title:'산타의 배달 경로',prompt:'산타가 방문할 배달 장소를 순서대로 골라 주세요.',choices:['전망 언덕','얼음 호수','눈사람 광장','마을 입구'],answer:['마을 입구','눈사람 광장','전망 언덕'],success:'배달 지도에 길이 표시됐어요. 순록 깃발을 올릴 준비를 해요.'},
   {id:'flag',name:'순록 배달 깃발',title:'우체국 편지 수',prompt:'오늘 도착한 편지는 모두 몇 통일까요?',choices:['5통','7통','8통','6통'],answer:['6통'],success:'순록 깃발이 펄럭여요. 이제 썰매 언덕으로 가요.'}],
  nana:'우체통과 눈사람의 편지를 모두 읽고 배달 지도를 완성해 보자!'},
 {notes:[
  {id:'santa',name:'산타 할아버지',text:'왼쪽 준비등을 먼저 켜자꾸나. 무거운 책 상자는 썰매에 가장 먼저 실어야 해.'},
  {id:'checklist',name:'썰매 점검표',text:'오른쪽 불을 가운데 불보다 먼저 켜세요. 쿠키 상자는 목도리 상자 위에 안전하게 놓아요.'}],
  quizzes:[
   {id:'lights',name:'썰매 신호등',title:'출발 신호 켜기',prompt:'준비등을 켤 순서대로 골라 주세요.',choices:['가운데','오른쪽','왼쪽'],answer:['왼쪽','오른쪽','가운데'],success:'준비등이 밝아졌어요! 썰매에 짐을 실러 가요.'},
   {id:'sleigh',name:'산타의 썰매',title:'썰매 출발 준비',prompt:'썰매에 실을 상자를 아래에서 위로 순서대로 골라 주세요.',choices:['쿠키','장난감','목도리','책'],answer:['책','목도리','쿠키'],success:'썰매길이 환하게 밝혀졌어요!'}],
  nana:'산타 할아버지와 썰매 점검표를 확인하고 출발을 준비하자!'}
];
let state=blank(), foundSave=false, storageOK=true, active=false, loading=false, flight=0;
// Keep the original eight visual milestones for the existing 3D animations.
// Each milestone corresponds to one quiz and its visual change.
function blank(){return {zone:0,pos:[0,4.2],done:Array(8).fill(false),clues:Array(8).fill(false),version:3}}
function completed(j){return state.done[j*2+1]}
function clueCount(j){return state.clues.slice(j*2,j*2+2).filter(Boolean).length}
function goalFor(j){return clueCount(j)<2?'반짝이는 단서 두 개를 찾아요.':missions[j].quizzes[state.done[j*2]?1:0].name+'에서 퀴즈를 풀어요.'}
try{
 const data=JSON.parse(localStorage.getItem(storageKey)||'null');
 const valid=data&&Array.isArray(data.done)&&data.done.length===8&&data.done.every(x=>typeof x==='boolean')&&data.done.every((x,i)=>!x||!i||data.done[i-1])&&Array.isArray(data.clues)&&[4,8].includes(data.clues.length)&&data.clues.every(x=>typeof x==='boolean')&&Number.isInteger(data.zone)&&data.zone>=0&&data.zone<4&&data.done.slice(0,data.zone*2).every(Boolean)&&Array.isArray(data.pos)&&data.pos.length===2&&data.pos.every(n=>Number.isFinite(n)&&Math.abs(n)<=8);
 if(valid){
  if(data.version!==3){
   // Old locations remain completed; updated notes must be found in unfinished locations.
   data.clues=missions.flatMap((_,j)=>[data.done[j*2+1],data.done[j*2+1]]);
  }
  data.version=3;state=data;foundSave=true;
 }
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
function jot(j,k){
 const note=missions[j].notes[k],n=j*2+k,isNew=!state.clues[n];
 state.clues[n]=true;save();refreshHud();
 open(note.name,'<p>'+esc(note.text)+'</p><p class="clue-saved">'+(isNew?'수첩에 단서를 기록했어요!':'이미 수첩에 기록한 단서예요.')+' <strong>'+clueCount(j)+' / 2</strong></p>',[['확인',closeDialog,'primary']]);
}
function finishQuiz(j,k){
 const i=j*2+k,q=missions[j].quizzes[k];
 if(state.done[i])return;
 const now=performance.now();
 state.done[i]=true;
 if(i===1||i===6)pendingLights=i;
 if(i===7)lightStarts.set(7,now);
 save();refreshHud();
 if(i===7){
  hideModal();
  if(!lowMotion())flight=now;
  toast(q.success);
  clearTimeout(endingTimer);
  endingTimer=setTimeout(()=>{if(active&&state.zone===3&&state.done[7]&&!dialogKind)ending();flight=0;endingTimer=0;},lowMotion()?260:2350);
  return;
 }
 if(i===1||i===6){
  open(q.title+' 완료!','<p>'+esc(q.success)+'</p>',[[i===1?'별 달기':'준비등 켜기',closeDialog,'primary']],'light-reveal');
 }else say(q.title+' 완료!',q.success);
}
function missionQuiz(j,k){
 const q=missions[j].quizzes[k],i=j*2+k;
 if(state.done[i]){if(i===7)ending();else say(q.title,'이미 마친 임무예요.');return}
 if(clueCount(j)<2){
  say(q.title,'아직 단서가 부족해요. 반짝이는 사물을 두 곳 모두 조사해 주세요. ('+clueCount(j)+' / 2)');
  return;
 }
 if(k&&!state.done[j*2]){say(q.title,missions[j].quizzes[0].name+'의 임무부터 해결해 주세요.');return}
 const selected=[],multiple=q.answer.length>1;
 open(q.title,'<p class="quiz-question">'+esc(q.prompt)+'</p>'+(multiple?'<div class="slots" aria-label="고른 순서"></div>':'')+'<div class="choices mission-choices'+(multiple?'':q.choices.length===3?' single-quiz single-three':' single-quiz')+'"></div><p class="feedback" role="status"></p>',[
  ['다시 고르기',()=>{selected.length=0;msg.textContent='';draw()}],
  ['확인',()=>{
   if(selected.length!==q.answer.length){msg.textContent=multiple?'세 칸을 모두 채워 주세요.':'정답을 하나 골라 주세요.';return}
   if(selected.every((x,i)=>x===q.answer[i]))finishQuiz(j,k);
   else{selected.length=0;draw();msg.textContent='아직 맞지 않아요. 필요하면 코코의 수첩을 다시 확인해 보세요.'}
  },'primary']
 ]);
 const slots=modal.querySelector('.slots'),wrap=modal.querySelector('.choices'),msg=modal.querySelector('.feedback');
 function draw(){
  if(slots)slots.replaceChildren(...q.answer.map((_,i)=>{const el=document.createElement('span');el.className='slot';el.textContent=selected[i]||String(i+1);return el}));
  [...wrap.children].forEach(b=>b.setAttribute('aria-pressed',String(selected.includes(b.textContent))));
 }
 for(const label of q.choices){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>{
   const k=selected.indexOf(label);if(!multiple){selected.length=0;selected.push(label)}else if(k>=0)selected.splice(k,1);else if(selected.length<q.answer.length)selected.push(label);
   msg.textContent='';draw();
  };wrap.append(b);
 }
 draw();
}
function act(id){
 const j=state.zone,m=missions[j];
 if(id==='nana'){say('나나',state.done[7]?'코코, 우리 정말 멋진 산타 도우미였지? 메리 크리스마스!':m.nana);return}
 if(id==='next'){
  if(!completed(j)){say(zones[j+1],goalFor(j));return}
  sceneTo(j+1);return
 }
 if(id==='back'){sceneTo(j-1);return}
 const k=m.notes.findIndex(n=>n.id===id);
 if(k>=0){jot(j,k);return}
 const quiz=m.quizzes.findIndex(q=>q.id===id);if(quiz>=0)missionQuiz(j,quiz);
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
  const button=document.createElement('button');button.textContent=item.label;button.setAttribute('aria-label',item.label);button.className='marker';button.dataset.target=item.id;
  if(item.id==='next'||item.id==='back')button.classList.add('gate');
  button.addEventListener('click',()=>choose(item));marks.append(button);markerInfo.push({item,button});
 }
 cameraPose(true);refreshHud();measureHud();
}
function refreshHud(){
 const j=state.zone,m=missions[j],number=state.done.filter(Boolean).length;
 $('#chapter').textContent='산타마을 · '+String(j+1).padStart(2,'0')+' / 04';
 $('#zone-name').textContent=zones[j];
 $('#progress').textContent='코코의 수첩 · 임무 '+number+' / 8 · 단서 '+clueCount(j)+' / 2';
 $('#goal').textContent=!completed(j)?goalFor(j):j===3?'선물 배달 준비 완료! 마을을 더 둘러봐도 좋아요.':zones[j+1]+'으로 이동해요.';
 for(const obj of markerInfo){
  const id=obj.item.id,k=m.notes.findIndex(n=>n.id===id);
  const quiz=m.quizzes.findIndex(q=>q.id===id);
  const done=k>=0?state.clues[j*2+k]:quiz>=0&&state.done[j*2+quiz];
  const sparkle=k>=0?!done:quiz>=0?!done&&clueCount(j)===2&&(!quiz||state.done[j*2]):id==='next'&&completed(j);
  obj.done=done;obj.sparkle=sparkle;
  obj.button.classList.toggle('done',!!done);
 }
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
   say('산타마을에 온 코코','눈 내리는 크리스마스 이브, 산타의 썰매가 아직 마을에 서 있어요. 반짝이는 사물을 찾아 단서를 두 개 모으면, 퀴즈 두 개를 풀 수 있어요. 코코와 함께 마을을 둘러볼까요?',[['마을 둘러보기',closeDialog,'primary']]);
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
 const p=world.c.root.position;let d0=Infinity;near=null;const glimmers=[];
 for(const {item,button,sparkle} of markerInfo){
  const distance=Math.hypot(item.x-p.x,item.z-p.z);
  if(distance<item.range&&distance<d0){near=item;d0=distance;}
  const close=distance<=item.range+.52;
  temp.set(item.x,item.id==='tree'?3.63:item.he,item.z).project(camera);
  const px=(temp.x+1)*wWidth*.5,py=(1-temp.y)*wHeight*.5;
  const visible=temp.z>-1&&temp.z<1&&px>29&&px<wWidth-29&&py>hudBottom&&py<wHeight-64;
  // When a clue is just outside the portrait view, guide the player
  // with a small edge glimmer instead of an extra floating text label.
  const edge=!visible&&sparkle&&temp.z>-1&&temp.z<1;
  const ok=(visible&&(close||sparkle))||edge;
  button.hidden=!ok;
  if(ok){
   const x=edge?math.clamp(px,23,wWidth-23):px;let y=edge?math.clamp(py,hudBottom+22,wHeight-138):py;
   if(!close||edge){
    // Keep the two small discovery glimmers individually tappable.
    for(const g of glimmers)if(Math.abs(x-g.x)<32&&Math.abs(y-g.y)<36)y=g.y+36<=wHeight-138?g.y+36:g.y-36;
    glimmers.push({x,y});
   }
   button.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';
   button.classList.toggle('ready',distance<=item.range);
   button.classList.toggle('sparkle',!close||edge);
   button.classList.toggle('edge',edge);
  }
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
 if(close)choose(close);else toast('반짝임을 누르거나 사물 가까이 가보세요.');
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
 say('조작 방법','PC는 WASD 또는 방향키로 이동하고 E로 조사해요. 휴대폰은 왼쪽 조이스틱을 움직이고 오른쪽 조사 버튼을 누르세요. 반짝임이나 가까운 사물 이름표를 누르면 코코가 다가가서 조사해요. 발견한 단서는 수첩에 기록돼요. 화면을 드래그하면 시점을 바꿀 수 있어요.');
}
$('#help').onclick=help;
$('#journal').onclick=()=>{
 const j=state.zone,m=missions[j],number=state.done.filter(Boolean).length;
 const lines=m.quizzes.map((q,k)=>'<li>'+(state.done[j*2+k]?'✓ ':'○ ')+esc(q.title)+'</li>').join('');
 const hints=m.notes.map((n,k)=>'<li><strong>'+esc(n.name)+'</strong><br>'+ (state.clues[j*2+k]?esc(n.text):'아직 발견하지 못한 단서예요.')+'</li>').join('');
 open('코코의 수첩','<div class="journal-copy"><p><strong>'+esc(zones[j])+' · 단서 '+clueCount(j)+' / 2</strong></p><ul class="note-list">'+hints+'</ul><p>장소 둘러보기</p><div class="choices spot-links"></div><p>임무 '+number+' / 8</p><ul class="note-list">'+lines+'</ul></div>',[['닫기',closeDialog,'primary']]);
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
