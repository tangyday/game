import {windowSeatImage,counterImage} from './window-art.js';
import * as T from './vendor/three.module.min.js';
import {makeHero} from './hero.js';
import {buildWorld} from './world.js';
import {softwareRenderer} from './soft3d.js';
import {puzzles,freshInput,normalizeInput,check,live,hints,clues,goals} from './puzzles.js';
import {createRecords} from './records.js';
import {roomNames,thresholds,roomSpawns,locate,degree,passed,start,normalize} from './chapter.js';
const $=s=>document.querySelector(s);
const game=$('#game'),viewport=$('#viewport'),view=$('#view'),hud=$('#hud'),cover=$('#cover'),dlg=$('#modal');
const records=createRecords();
let s=normalize(records.readAuto()),storeReady=true,active=false,near=null,engine=null,phase=-1,returnTo=null,task=-1,hintAt=0,actTime=0,lastSave=0,ending=0,endShown=false,hideNotice=0,hideZone=0;
let audio,radioTimers=[];
const EXIT_GUARD='__nanaCafeBackGuardV1';
let exitContext=null,guardPending=false,exitAfterGuard=false;
function hasBackGuard(state=window.history.state){return !!(state&&state[EXIT_GUARD]===true)}
// Keep one same-page history entry while playing. A browser/WebView back
// event can then be handled without immediately losing the game.
function armBackGuard(){
 if(guardPending)return;
 try{
  if(!hasBackGuard()){
   const old=window.history.state;
   const entry=old&&typeof old==='object'&&!Array.isArray(old)?{...old}:{};
   entry[EXIT_GUARD]=true;
   window.history.pushState(entry,'',window.location.href);
  }
 }catch(err){console.warn('Back confirmation unavailable in this host',err)}
}
function releaseBackGuard(leaving=false){
 if(guardPending){if(leaving)exitAfterGuard=true;return}
 try{
  if(hasBackGuard()){
   // After popping the synthetic entry, the next back exits the game
   // only when a previous page exists. Otherwise the saved cover remains.
   exitAfterGuard=leaving&&window.history.length>2;
   guardPending=true;window.history.back();
  }else if(leaving&&window.history.length>1){window.history.back()}
 }catch(err){guardPending=false;exitAfterGuard=false;console.warn('Back navigation unavailable',err)}
}
function handleGameBack(e){
 if(guardPending){
  const leaving=exitAfterGuard;guardPending=false;exitAfterGuard=false;
  if(leaving){if(!active)window.history.back();else armBackGuard();return}
  if(active)armBackGuard();
  return;
 }
 if(!active||hasBackGuard(e.state))return;
 // Recreate the single guard before showing the prompt, so pressing
 // back again while the prompt is open cannot close the game.
 armBackGuard();askExit();
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const btn=(label,act,kind='alt',extra='')=>'<button type="button" class="'+kind+'" data-act="'+act+'" '+extra+'>'+label+'</button>';
const safe=value=>String(value).replace(/[<>&"'\x60]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;','\x60':'&#96;'}[c]));
const fmt=n=>String(n).padStart(2,'0');
function score(freq,sustain=.28,gain=.05,offset=0){
 if(!s.sound||!Number.isFinite(freq)||freq<=0)return;
 try{
  audio=audio||new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const at=audio.currentTime+offset,o=audio.createOscillator(),g=audio.createGain();
  o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(gain,at+.021);g.gain.exponentialRampToValueAtTime(.001,at+sustain);
  o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+sustain+.02);
 }catch{}
}
function sound(kind){
 const notes={tap:[523],found:[440,659],wrong:[242,196],done:[523,659,784],gate:[440,552,659,887],win:[349,440,523,659,880,1047],step:[70]};
 (notes[kind]||notes.tap).forEach((f,i)=>score(f,kind==='win'?1.7:kind==='step'?.065:.33,kind==='step'?.028:.048,i*(kind==='win'?.19:.1)));
}
function capture(){return {...s,yaw:yawCam,yawHero,pitch}}
function stash(){if(s.started)storeReady=records.writeAuto(capture())}
function note(t){const el=$('#notice');clearTimeout(hideNotice);el.textContent=t;el.classList.add('show');hideNotice=setTimeout(()=>el.classList.remove('show'),2900)}
function counterPicture(css){
 const img=document.createElement('img');img.src=counterImage;img.className=css;img.alt='';return img;
}
function setRoomHeading(r){
 const el=$('#room');el.replaceChildren();
 if(r===0){
  const label=document.createElement('span');label.className='sr-only';label.textContent=roomNames[r];
  el.append(label,counterPicture('counter-head-art'));
 }else el.textContent=roomNames[r];
}
function announceRoom(r){
 const el=$('#zone-flash');
 el.classList.remove('picture-zone');
 el.textContent=roomNames[r];
 el.classList.add('show');clearTimeout(hideZone);hideZone=setTimeout(()=>el.classList.remove('show'),1500);
}
const difficulty=['첫 주문','자리 안내','새 손님 응대','디저트 배달'];
function status(flash=false){
 const r=locate(s.z);
 if(r!==phase){phase=r;setRoomHeading(r);game.dataset.room=roomNames[r];game.dataset.theme=['matcha','sky','peach','berry'][r];if(flash)announceRoom(r)}
 const first=r*2,completed=s.done[first]&&s.done[first+1];
 $('#goal').textContent=s.won?'나나의 첫 출근 성공!':completed?(r===3?'창가석의 코코에게 트레이를 가져다줘.':'업무 완료! 열린 문으로 걸어가.') : goals[r];
 $('#local-goals').innerHTML=[first,first+1].map(i=>'<span class="'+(s.done[i]?'solved':'pending')+'">'+safe(puzzles[i].label)+'</span>').join('');
 $('#count').textContent=s.seen.filter(Boolean).length+s.found.length;
 $('#progress').setAttribute('aria-label','진행 '+degree(s)+' / 8');
 [...$('#progress').children].forEach((n,i)=>n.classList.toggle('done',s.done[i]));
 $('#play').textContent=s.won?'엔딩 다시 보기':s.started?'이어서 출근':'카페 문 열기';
 $('.location #case-label').textContent='업무 '+fmt(r+1)+' / 04 · '+difficulty[r];
}
function stopSample(){for(const t of radioTimers)clearTimeout(t);radioTimers=[]}
function open(title,body,{focus='',record=true,keepTask=false}={}){
 clearInput();stopSample();if(!keepTask)task=-1;
 if(!dlg.open){returnTo=document.activeElement;dlg.showModal()}
 const shortcut=record&&active&&ending<=0?btn('저장·불러오기','records','alt quick-records'):'';
 dlg.innerHTML='<section class="dlg"><div class="dlghead"><h2 id="dialog-title">'+safe(title)+'</h2><div class="dlgtools">'+shortcut+btn('×','close','xbtn','aria-label="닫기"')+'</div></div>'+body+'</section>';
 (focus&&dlg.querySelector(focus)||dlg.querySelector('.xbtn'))?.focus({preventScroll:true});
}
function close(refocus=true){
 if(exitContext){cancelExit(refocus);return}
 stopSample();task=-1;if(dlg.open)dlg.close();if(refocus)(returnTo?.isConnected?returnTo:active?view:$('#play'))?.focus({preventScroll:true});
}
function askExit(){
 if(!active||exitContext)return;
 stash();
 // Retain the actual previous dialog nodes and active task, so cancel
 // brings the player back to the same puzzle/menu and focus state.
 exitContext={wasOpen:dlg.open,nodes:dlg.open?Array.from(dlg.childNodes):[],task,returnTo,focus:document.activeElement};
 open('게임을 종료하시겠습니까?',
  '<p>'+(storeReady?'현재 진행 상황은 자동 저장되며, 다음에 이어서 할 수 있어.':'자동 저장이 불가능한 상태야. 종료하면 현재 진행이 저장되지 않을 수 있어.')+'</p><div class="btn-row">'+
  btn('취소','close','major')+btn('종료','confirm-exit','alt danger')+'</div>',
  {record:false,focus:'[data-act="close"].major'});
}
function cancelExit(refocus=true){
 const ctx=exitContext;if(!ctx)return;exitContext=null;
 if(ctx.wasOpen){
  dlg.replaceChildren(...ctx.nodes);task=ctx.task;returnTo=ctx.returnTo;
  if(refocus)(ctx.focus?.isConnected?ctx.focus:dlg.querySelector('.xbtn'))?.focus({preventScroll:true});
 }else{
  returnTo=ctx.focus;close(refocus);
 }
}
function confirmExit(){
 if(!exitContext)return;
 // Save once more, return to the cover as a safe fallback, then back out
 // of the web page if the host has a previous navigation entry.
 exitContext=null;home(false);releaseBackGuard(true);
}
function help(){
 open('나나와 카페를 둘러보는 법','<ol class="helpsteps"><li><b>PC</b> · WASD로 이동, 마우스 드래그 또는 ← →로 둘러보기, Shift로 달리기.</li><li><b>휴대폰</b> · 왼쪽 조이스틱으로 이동하고 빈 화면을 끌어 시점을 돌려요.</li><li><b>조사</b> · 가까이 가서 사물이나 이름표를 누르세요. PC는 E, 휴대폰은 조사 버튼도 쓸 수 있어요.</li><li><b>수첩</b> · 한 번 본 단서는 다시 읽을 수 있어요. 자동 저장과 수동 3칸은 별도예요.</li></ol><p>시간 제한이나 오답 벌점은 없어요.</p><div class="btn-row">'+btn('알겠어','close','major')+'</div>');
}
function menu(){
 open('카페 메뉴','<p>'+(storeReady?'나나의 위치와 진행이 이 브라우저에 저장돼.':'지금은 이 브라우저에 자동 저장할 수 없어.')+'</p><div class="btn-row">'+btn('계속 탐색','close','major')+btn(s.sound?'소리 끄기':'소리 켜기','sound')+btn('조작법','help') +btn('표지로','home')+btn('게임 종료','ask-exit')+btn('처음부터','reset','alt danger')+'</div>');
}
function ended(){
 endShown=true;
 open('나나의 첫 출근 성공!','<span class="tag">오늘의 임무 완료 · 8 / 8</span><p class="end-title">코코의 창가석에 도착했어요</p><img class="window-illustration" src="'+windowSeatImage+'" alt="파란 쿠션 창가에 기다리는 코코"><p>나나는 딸기 케이크와 따뜻한 라떼를 코코 앞에 조심스럽게 내려놓았다. 코코는 창가의 햇살 속에서 웃으며 말했다.</p><blockquote>“첫 출근인데 정말 멋졌어, 나나야!”</blockquote><p>네 구역 업무 완료 · 펼쳐 본 힌트 '+s.hints.reduce((a,b)=>a+b,0)+'개</p><div class="btn-row">'+btn('표지로','home','major')+btn('다시 출근하기','reset')+'</div>');
}
function progressTag(i){return '<span class="tag">업무 '+fmt(Math.floor(i/2)+1)+' · 퍼즐 '+fmt(i+1)+' / 8</span>'}
function receipts(i){
 const deps=puzzles[i].requires||[];
 if(!deps.length)return '';
 return '<div class="train-receipts">'+deps.map(j=>'<div><strong>'+safe(puzzles[j].title)+' 기록</strong><span>'+safe(s.done[j]?puzzles[j].note:'아직 미해결')+'</span></div>').join('')+'</div>';
}
const option=(p,id)=>p.options?.find(o=>o.id===id);
function token(o,{small=false}={}){
 if(!o)return '<span aria-hidden="true">·</span>';
 const icon=o.icon?'<span class="option-icon" aria-hidden="true">'+o.icon+'</span>':'';
 return icon+'<strong>'+safe(o.label)+'</strong>'+(!small&&o.sub?'<small>'+safe(o.sub)+'</small>':'');
}
function panel(i,msg='',at=''){
 const p=puzzles[i],v=s.input[i];
 task=i;
 if(s.done[i]){
  open(p.title,progressTag(i)+'<p class="receipt-done">✓ 완료한 업무</p><div class="train-receipts"><div>'+safe(p.note)+'</div></div>'+p.clueHtml+'<div class="btn-row">'+btn('조사로 돌아가기','close','major')+'</div>',{keepTask:true});return;
 }
 const blocked=(p.requires||[]).filter(j=>!s.done[j]);
 const blockedLabel=blocked.map(j=>puzzles[j].title).join(', ');
 const noteLive=live(i,v);
 let body='',sfx='';
 if(p.audio){sfx=btn(p.audio.label||'참고 소리 듣기','sample:'+i,'alt')+'<span id="radio-now" class="radio-now" role="status"></span>'}
 if(p.type==='pick'||p.type==='slots'||p.type==='sequence'){
  const picked=Array.isArray(v)?v:[],multi=p.type!=='pick',lim=p.limit||p.options.length;
  if(multi)body+='<div class="order-row train-order" style="--n:'+lim+'">'+Array.from({length:lim},(_,k)=>'<span class="order-cell" aria-label="'+(k+1)+'번째 선택">'+token(option(p,picked[k]),{small:true})+'</span>').join('')+'</div>';
  body+='<div class="option-grid" style="--n:'+Math.min(4,p.options.length)+'">'+p.options.map((o,j)=>{
   const on=multi?picked.includes(o.id):v===o.id;
   return btn(token(o),'pick:'+i+':'+j,'tile train-option','aria-label="'+safe(o.label+(o.sub?' '+o.sub:''))+'" aria-pressed="'+on+'"'+(multi&&picked.length>=lim&&!on?' disabled':''));
  }).join('')+'</div>';
  if(multi)body+='<div class="train-edits">'+btn('마지막 선택 빼기','undo:'+i,'alt',picked.length?'':'disabled')+btn('선택 지우기','reset-device:'+i,'alt',picked.length?'':'disabled')+'</div>';
 }
 if(p.type==='code'){
  body='<label for="cafe-code" class="code-label">확인 번호 ('+p.digits+'자리)</label><input id="cafe-code" type="text" class="slot-name cafe-code" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="'+p.digits+'" value="'+safe(v)+'">';
 }
 const dyn=noteLive?'<p class="readout" aria-live="polite">'+safe(noteLive)+'</p>':'';
 if(blocked.length)body='<p class="train-lock">이 장치를 조작하려면 '+safe(blockedLabel)+'의 기록을 먼저 얻어야 해.</p>';
 open(p.title,progressTag(i)+'<p>'+safe(p.prompt)+'</p><div class="station-clue">'+p.clueHtml+'</div>'+receipts(i)+(!blocked.length?sfx+body+dyn:body)+(msg?'<p class="feedback" role="status">'+safe(msg)+'</p>':'')+'<div class="btn-row">'+(!blocked.length?btn('업무 확인','verify:'+i,'major')+btn('힌트 보기','hint:'+i):'')+btn('조사로 돌아가기','close')+'</div>',{focus:at,keepTask:true});
}
function readClue(id){
 const p=clues[id];if(!p)return;
 open(p.title,'<span class="tag">'+safe(roomNames[p.room])+' · '+safe(p.icon)+'</span><div class="station-clue"><p>'+p.text+'</p></div><div class="btn-row">'+btn('돌아가기','close','major')+'</div>');
}
function journal(){
 const items=s.found.map(id=>'<article><span class="journal-num">'+safe(clues[id].icon)+'</span><div><b>'+safe(clues[id].title)+'</b><small>'+safe(roomNames[clues[id].room])+'</small></div>'+btn('보기','note:'+id)+'</article>');
 puzzles.forEach((p,i)=>{if(s.seen[i])items.push('<article><span class="journal-num">'+fmt(i+1)+'</span><div><b>'+safe(p.title)+'</b><small>'+safe(s.done[i]?p.note:'조사함 · 아직 미완료')+'</small></div></article>')});
 open('나나의 수첩','<p>카페에서 확인한 단서와 완료한 업무를 다시 살펴볼 수 있어.</p>'+(items.length?'<div class="journal-list">'+items.join('')+'</div>':'<p>아직 기록이 없어. 가까운 사물을 조사해 봐.</p>')+'<div class="btn-row">'+btn('돌아가기','close','major')+'</div>');
}
function showHint(i,up=false){
 if(!Number.isInteger(i)||i<0||i>=puzzles.length){const t=locate(s.z)*2;i=[t,t+1].find(k=>!s.done[k])??s.done.findIndex(b=>!b)}
 if(i<0||s.won){open('나나의 힌트','<p>모든 업무를 끝냈어. 창가석 코코에게 트레이를 가져다줘.</p><div class="btn-row">'+btn('돌아가기','close','major')+'</div>');return}
 hintAt=i;const allow=s.hints[i];
 if(up&&allow<3){s.hints[i]++;stash();sound('tap')}
 const n=s.hints[i];
 open('나나의 힌트','<span class="tag">'+safe(puzzles[i].title)+' · '+n+' / 3</span>'+(n?'<ol class="helpsteps">'+hints[i].slice(0,n).map(t=>'<li>'+safe(t)+'</li>').join('')+'</ol>':'<p>막히면 순서대로 하나씩 펼쳐 봐. 마지막 힌트는 풀이를 알려줘.</p>')+'<div class="btn-row">'+(n<3?btn(n===2?'풀이 힌트 열기':'다음 힌트 열기','hint-more','major'):'')+(near?.id==='p'+i?btn('장치로 돌아가기','puzzle:'+i):btn('돌아가기','close'))+'</div>');
}
function recordList(message=''){
 const html=records.slots().map((row,i)=>{
  const date=row?new Date(row.time).toLocaleString('ko-KR',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}):'';
  return '<article class="save-slot"><div><span class="label">저장 '+(i+1)+'</span><strong>'+safe(row?row.name:'빈 저장 칸')+'</strong><span class="slot-meta">'+(row?safe(row.room)+' · '+safe(date)+' · '+degree(normalize(row.snapshot))+' / 8 업무':'아직 이 칸에 기록이 없어.')+'</span></div><div class="btn-row">'+(active?btn(row?'덮어쓰기':'여기에 저장','slot-save:'+i,row?'alt':'major','aria-label="저장 '+(i+1)+(row?' 덮어쓰기':'에 저장')+'"'):'')+(row?btn('불러오기','slot-load:'+i,'alt','aria-label="저장 '+(i+1)+' 불러오기"'):'')+'</div></article>';
 }).join('');
 open('저장·불러오기','<p>이 브라우저에서 나나의 위치, 완료한 업무와 작성 중인 답을 이어서 할 수 있어. 자동 저장과 수동 3칸은 별도야.</p><div class="save-list">'+html+'</div>'+(message?'<p class="feedback" role="status">'+safe(message)+'</p>':'')+'<div class="btn-row">'+btn('돌아가기','close')+'</div>',{record:false});
}
function offerSave(i){
 if(!active||i<0||i>2)return;
 const old=records.slots()[i], name=old?.name||roomNames[locate(s.z)];
 open('저장 '+(i+1)+(old?' 덮어쓰기':'에 기록'),'<p>'+(old?'이 칸만 새 기록으로 바뀌어.':'이 시점의 탐색과 장치 상태를 저장해.')+'</p><label for="slot-name" class="code-label">기록 이름</label><input id="slot-name" class="slot-name" maxlength="24" value="'+safe(name)+'"><div class="btn-row">'+btn('저장하기','slot-write:'+i,'major')+btn('취소','records')+'</div>',{focus:'#slot-name',record:false});
}
async function loadSlot(i){const saved=records.load(i);if(!saved){recordList('읽을 수 있는 기록이 없어.');return}await play(false,saved);if(active&&!s.won)note('저장 '+(i+1)+'를 불러왔어.')}
function offerLoad(i){const row=records.slots()[i];if(!row)return;if(!s.started){loadSlot(i);return}
 open('저장 '+(i+1)+' 불러오기','<p>“'+safe(row.name)+'”의 위치와 상태로 돌아가. 자동 저장은 불러온 상태로 바뀌지만 수동 저장 칸은 그대로야.</p><div class="btn-row">'+btn('이 기록 불러오기','slot-restore:'+i,'major')+btn('취소','records')+'</div>',{record:false});
}
function activeId(){return near?.id||''}
function puzzleId(id){return /^p[0-9]$/.test(id)?Number(id.slice(1)):-1}
function interact(target=near){
 if(!active||dlg.open||ending>0)return;
 if(s.won){ended();return}
 if(!target){note('빛나는 물건 이름이 가까워질 때까지 다가가 봐.');return}
 if(!reachable(target)){note(name(target)+' 가까이 걸어가서 살펴봐.');return}
 near=target;actTime=.45;
 const id=target.id,i=puzzleId(id);
 if(i>=0){if(!s.seen[i]){s.seen[i]=true;stash();status();sound('found')}panel(i);return}
 if(Object.hasOwn(clues,id)){
  if(!s.found.includes(id)){s.found.push(id);stash();status();sound('found')}
  readClue(id);return;
 }
 if(isGate(id)){note('이 방의 두 업무를 모두 끝내면 문이 열려.');sound('wrong');return}
 if(id==='exit'){
  if(degree(s)<puzzles.length){note('트레이 준비와 배달 동선을 확인한 다음 코코에게 전해 줘.');sound('wrong');return}
  yawCam=0;yawHero=0;s.won=true;stash();status();ending=reduced.matches?.9:3.1;endShown=false;clearInput();['#quest','#pc-help','#touch','#prompt'].forEach(k=>$(k).hidden=true);sound('win');
 }
}
const K=new Set(), drag={id:null,x:0,y:0}, stick={id:null,x:0,y:0,dx:0,dz:0};
let yawCam=s.yaw, pitch=s.pitch, yawHero=s.yawHero, speed=0;
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)), aDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function clearInput(){K.clear();stick.id=null;stick.dx=0;stick.dz=0;$('#knob').style.transform='';drag.id=null}
function pointerReset(){clearInput();lastSave=0}
function blocked(x,z,dist=.27){
 if(x<-4.78+dist||x>4.78-dist||z>4.73-dist||z<-38.85+dist)return true;
 if(Math.abs(x)<1.5+dist&&thresholds.some((g,i)=>!passed(s,i)&&Math.abs(z-g)<.27+dist))return true;
 return engine.world.solids.some(b=>x+dist>b.x1&&x-dist<b.x2&&z+dist>b.z1&&z-dist<b.z2);
}
function rayNear(ax,az,bx,bz,radius=0,maxEnd=.52){
 const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
 const spacing=.13, limit=Math.max(0,len-maxEnd);
 for(let d=spacing;d<limit;d+=spacing)if(blocked(ax+dx*d/len,az+dz*d/len,radius))return d;
 return null;
}
function shift(dx,dz){
 const prevX=s.x,prevZ=s.z;
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.13));dx/=n;dz/=n;
 for(let i=0;i<n;i++){
  if(!blocked(s.x+dx,s.z))s.x+=dx;
  if(!blocked(s.x,s.z+dz))s.z+=dz;
 }
 if(locate(prevZ)!==locate(s.z))status(true);
 game.dataset.position=s.x.toFixed(2)+','+s.z.toFixed(2);
 return Math.hypot(s.x-prevX,s.z-prevZ);
}
function axes(){
 let x=(K.has('KeyD')?1:0)-(K.has('KeyA')?1:0)+stick.dx;
 let f=(K.has('KeyW')||K.has('ArrowUp')?1:0)-(K.has('KeyS')||K.has('ArrowDown')?1:0)+stick.dz;
 const q=Math.max(1,Math.hypot(x,f));return {x:x/q,f:f/q,run:K.has('ShiftLeft')||K.has('ShiftRight')||Math.hypot(stick.dx,stick.dz)>.92};
}
function move(d, single=false){
 if(!active||!engine||dlg.open||ending>0||s.won)return 0;
 const {x,f,run}=axes(), xo=x*Math.cos(yawCam)+f*Math.sin(yawCam), zo=x*Math.sin(yawCam)-f*Math.cos(yawCam);
 const v=run?5.15:3.15;
 if(Math.abs(xo)+Math.abs(zo)<.025)return 0;
 const dest=Math.atan2(xo,-zo);yawHero+=aDelta(yawHero,dest)*(single?.76:Math.min(1,d*14));
 const traveled=shift(xo*d*v,zo*d*v);
 if(traveled>.001){s.yaw=yawCam;if(single)lastSave+=d}
 return traveled;
}
const mouseLook=document.querySelector('#view');
function register(){
 const motion=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'], turning=['ArrowLeft','ArrowRight','KeyQ','KeyR'];
 document.addEventListener('keydown',e=>{
  if(!active||dlg.open||ending>0||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyE'){e.preventDefault();if(!e.repeat){closest();interact()}return}
  if(e.code==='KeyI'){e.preventDefault();if(!e.repeat)journal();return}
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)menu();return}
  if(e.code==='KeyF'){e.preventDefault();yawCam=yawHero;pitch=.24;return}
  if(!motion.includes(e.code)&&!turning.includes(e.code)&&!['ShiftLeft','ShiftRight'].includes(e.code))return;
  e.preventDefault();K.add(e.code);
  if(e.repeat)return;
  if(motion.includes(e.code))move(.052,true);
  if(turning.includes(e.code)){yawCam+=(e.code==='ArrowLeft'||e.code==='KeyQ')?-.115:.115;s.yaw=yawCam}
 });
 document.addEventListener('keyup',e=>K.delete(e.code));
 window.addEventListener('blur',pointerReset);
 window.addEventListener('popstate',handleGameBack);
 window.addEventListener('pagehide',()=>{if(s.started)stash();pointerReset()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(s.started)stash();pointerReset()}});
 mouseLook.addEventListener('pointerdown',e=>{
  if(!active||dlg.open||ending>0||s.won||drag.id!==null||(e.pointerType==='mouse'&&e.button!==0))return;
  drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY;drag.startX=e.clientX;drag.startY=e.clientY;drag.moved=false;
  try{mouseLook.setPointerCapture(e.pointerId)}catch{}
 });
 mouseLook.addEventListener('pointermove',e=>{
  if(drag.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>5)drag.moved=true;
  if(!drag.moved)return;
  const m=e.pointerType==='mouse'?.0055:.008;
  yawCam+=(e.clientX-drag.x)*m;pitch=clamp(pitch-(e.clientY-drag.y)*.0045,-.19,.69);drag.x=e.clientX;drag.y=e.clientY;s.yaw=yawCam
 });
 const endDrag=e=>{if(e.pointerId!==drag.id)return;const tap=e.type==='pointerup'&&!drag.moved;drag.id=null;if(tap){const hit=pickProp(e.clientX,e.clientY);if(hit)interact(hit)}};
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>mouseLook.addEventListener(ev,endDrag));
 const joystick=$('#stick'), knob=$('#knob');
 function makeStick(e){
  const b=joystick.getBoundingClientRect();
  if(!b.width)return;
  const r=b.width*.355;
  let dx=e.clientX-(b.left+b.width/2), dz=(b.top+b.height/2)-e.clientY;
  const d=Math.hypot(dx,dz),m=Math.max(d,r);dx/=m;dz/=m;
  stick.dx=Math.abs(dx)<.09?0:dx;stick.dz=Math.abs(dz)<.09?0:dz;
  knob.style.transform='translate('+dx*r+'px,'+(-dz*r)+'px)';
 }
 joystick.addEventListener('pointerdown',e=>{
  if(!active||dlg.open||ending>0||s.won||stick.id!==null)return;
  stick.id=e.pointerId;try{joystick.setPointerCapture(e.pointerId)}catch{}makeStick(e);
 });
 joystick.addEventListener('pointermove',e=>{if(stick.id===e.pointerId)makeStick(e)});
 const endStick=e=>{if(stick.id===e.pointerId){stick.id=null;stick.dx=0;stick.dz=0;knob.style.transform=''}};
 ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>joystick.addEventListener(ev,endStick));
}

function isGate(id){return /^gate[0-2]$/.test(id)}
function visible(o){return !isGate(o.id)||!passed(s,Number(o.id.slice(4)))}
function name(o){return o.name}
function reachable(o){
 return active&&visible(o)&&o.room===locate(s.z)&&Math.hypot(o.x-s.x,o.z-s.z)<(isGate(o.id)?2.10:(o.radius||1.92))
  &&rayNear(s.x,s.z,o.x,o.z,.015,isGate(o.id)?.66:.90)===null;
}
function pickProp(x,y){
 if(!engine||!active||dlg.open||s.won)return null;
 const b=view.getBoundingClientRect(), e=engine;
 e.ray.setFromCamera({x:((x-b.left)/b.width)*2-1,y:1-((y-b.top)/b.height)*2},e.cam);
 let best=null,dist=Infinity;
 for(const o of e.world.objects){
  if(o.room!==locate(s.z)||!visible(o)||Math.hypot(o.x-s.x,o.z-s.z)>6)continue;
  const width=isGate(o.id)?2.8:o.pickD??.84,depth=isGate(o.id)?.45:o.pickW??.88;
  const mid=o.pickY??o.y, height=isGate(o.id)?2.91:o.pickH??1.17;
  e.box.min.set(o.x-width/2,mid-height/2,o.z-depth/2);
  e.box.max.set(o.x+width/2,mid+height/2,o.z+depth/2);
  const hit=e.ray.ray.intersectBox(e.box,e.hit);
  if(hit){const v=e.ray.ray.origin.distanceTo(hit);if(v<dist){dist=v;best=o}}
 }
 return best;
}
function closest(){
 if(!engine||!active||dlg.open)return;
 let best=null,bestD=Infinity;
 for(const o of engine.world.objects){
  if(!reachable(o))continue;
  const d=Math.hypot(o.x-s.x,o.z-s.z);
  if(d>=bestD)continue;
  best=o;bestD=d;
 }
 near=best;game.dataset.near=near?.id||'';
 $('#prompt').hidden=!near||s.won||ending>0;$('#prompt-text').textContent=near?name(near)+' · 조사':'조사';
}
function updateLabels(){
 const {world,cam,marks,tmp}=engine;
 for(let i=0;i<world.objects.length;i++){
  const o=world.objects[i],el=marks[i],d=Math.hypot(o.x-s.x,o.z-s.z);
  if(s.won||o.room!==locate(s.z)||!visible(o)||d>6||(isGate(o.id)&&d>4)||rayNear(s.x,s.z,o.x,o.z,.01,isGate(o.id)?.66:.84)!==null){el.hidden=true;continue}
  // Slightly lift every non-board badge; preserve the approved board heights.
  const labelY=(o.labelY??o.y+.25)+(o.labelBoard?0:.12);
  tmp.set(o.x,labelY,o.z).project(cam);
  if(tmp.z<=-1||tmp.z>=1||Math.abs(tmp.x)>.92||tmp.y>(o.labelBoard?.86:.77)||tmp.y<-.68){el.hidden=true;continue}
  el.hidden=false;
  let left=(tmp.x+1)*.5*viewport.clientWidth,top=(1-tmp.y)*.5*viewport.clientHeight;
  if(o.labelBoard){
   // The perspective can make one end of the board appear higher than its center.
   // Keep the badge bottom at least 8 pixels above both upper corners.
   const b=o.labelBoard;
   for(const dz of [-b.halfDepth,b.halfDepth]){
    tmp.set(b.x,b.y,o.z+dz).project(cam);
    if(tmp.z>-1&&tmp.z<1)top=Math.min(top,(1-tmp.y)*.5*viewport.clientHeight-8);
   }
   if(top<el.offsetHeight+6){el.hidden=true;continue}
  }
  if(o.labelAvoid){
   // Move the floating name away from Coco's projected silhouette, without
   // changing the actual interaction position or its collision footprint.
   const guest=o.labelAvoid,gap=10,w=el.offsetWidth,h=el.offsetHeight;
   let x1=Infinity,x2=-Infinity,y1=Infinity,y2=-Infinity;
   for(const dx of [-.44,.44])for(const dy of [.40,1.72])for(const dz of [-.36,.36]){
    tmp.set(guest.x+dx,dy,guest.z+dz).project(cam);
    if(tmp.z<=-1||tmp.z>=1)continue;
    const x=(tmp.x+1)*.5*viewport.clientWidth,y=(1-tmp.y)*.5*viewport.clientHeight;
    x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);
   }
   if(Number.isFinite(x1)&&left+w/2>x1-gap&&left-w/2<x2+gap&&top>y1-gap&&top-h<y2+gap){
    const right=x2+gap+w/2,leftSide=x1-gap-w/2;
    const options=[
     [right,top],[leftSide,top],[left,y1-gap],[left,y2+gap+h]
    ];
    const fit=options.find(([x,y])=>x-w/2>=6&&x+w/2<=viewport.clientWidth-6&&y-h>=6&&y<=viewport.clientHeight-6);
    if(!fit){el.hidden=true;continue}
    [left,top]=fit;
   }
  }
  el.style.left=left+'px';el.style.top=top+'px';
  const j=puzzleId(o.id);el.className='mark'+((j>=0&&s.done[j])||s.found.includes(o.id)?' found':'')+(o===near?' focus':'');
 }
}
async function mountEngine(){
 const hardware=document.createElement('canvas');
 const context=hardware.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
 let renderer;
 if(context){
  try{renderer=new T.WebGLRenderer({canvas:hardware,context,antialias:true,alpha:false,powerPreference:'high-performance'});
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.45:1.65));
   renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
  }catch{}
 }
 renderer=renderer||await softwareRenderer(T);
 game.dataset.renderer=renderer.isCPU?'software':'webgl2';
 renderer.domElement.setAttribute('aria-label','나나의 고양이 카페 3D 장면');
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();stash();home();fallback('그래픽 연결이 끊겼어. 이 페이지를 새로고침하면 지금 위치부터 이어서 할 수 있어.')});
 if(document.fonts){await Promise.race([Promise.allSettled([document.fonts.load('24px CafeTitle','코코 주문 카페'),document.fonts.load('18px CafeBody','따뜻한 라떼')]),new Promise(ok=>setTimeout(ok,400))]);}
 const w=buildWorld(T), h=makeHero(T), cam=new T.PerspectiveCamera(54,1,.048,75);
 await Promise.race([w.ready,new Promise(ok=>setTimeout(ok,300))]);
 w.scene.add(h.root);
 const marks=w.objects.map(o=>{const el=document.createElement('button');el.type='button';el.className='mark';el.dataset.act='look:'+o.id;el.tabIndex=-1;el.textContent=name(o);el.hidden=true;$('#waymarks').appendChild(el);return el});
 viewport.appendChild(renderer.domElement);
 engine={renderer,world:w,hero:h,cam,marks,tmp:new T.Vector3(),follow:new T.Vector3(),eye:new T.Vector3(),ray:new T.Raycaster(),box:new T.Box3(),hit:new T.Vector3(),rendX:0,rendY:0,time:0,dist:3.4,step:0,warm:false};
 const resize=()=>{
  if(!engine)return;
  const width=viewport.clientWidth||innerWidth,height=viewport.clientHeight||innerHeight;
  cam.aspect=width/Math.max(1,height);
  cam.fov=cam.aspect<.8?63:54;cam.updateProjectionMatrix();
  renderer.setSize(width,height,false);
 };
 resize();window.addEventListener('resize',resize);
}
function fallback(text){const el=$('#fallback');el.textContent=text;el.hidden=false}
let lastT=performance.now();
function frame(t){
 requestAnimationFrame(frame);
 const d=Math.min(.085,Math.max(0,(t-lastT)/1000));lastT=t;
 if(!active||!engine||document.hidden)return;
 const {world,hero,cam,renderer,tmp}=engine;
 if(!dlg.open&&ending<=0){
  const right=K.has('ArrowRight')||K.has('KeyR'),left=K.has('ArrowLeft')||K.has('KeyQ');
  yawCam+=(+right-+left)*d*1.95;
 }
 const traveled=move(d);
 const q=1-Math.exp(-d*12);speed+=((d>0?traveled/d:0)-speed)*q;
 if(traveled>0&&!dlg.open){
  engine.step+=traveled;lastSave+=d;
  if(engine.step>.78){engine.step=0;sound('step')}
 }
 s.yaw=yawCam;if(lastSave>.9){stash();lastSave=0}
 actTime=Math.max(0,actTime-d);
 world.update(d,{...s,focusDevice:task>=0?'p'+task:'',winTime:s.won?Math.max(0,4.7-ending):0});
 hero.update(d,{x:s.x,z:s.z,yaw:yawHero,speed,run:axes().run,interact:actTime/.45,win:s.won,look:clamp(aDelta(yawHero,yawCam),-.45,.45)});
 const yaw=ending>0?yawCam+(4.7-ending)*.14:yawCam;
 const height=1.13, wish=cam.aspect<.8?3.8:3.42;
 const backX=-Math.sin(yaw),backZ=Math.cos(yaw), side=Math.cos(yaw),sideZ=Math.sin(yaw);
 const shoulder=cam.aspect<.8?.14:.4;
 const target=engine.follow.set(s.x+side*shoulder*.55,height+.12*Math.sin(pitch),s.z+sideZ*shoulder*.55);
 const candidateX=s.x+backX*wish+side*shoulder, candidateZ=s.z+backZ*wish+sideZ*shoulder;
 const first=rayNear(s.x,s.z,candidateX,candidateZ,.1,.10);
 const want=first===null?wish:clamp(first-.34,.58,wish);
 if(!engine.warm||engine.dist>want)engine.dist=want;
 else engine.dist+=(want-engine.dist)*(1-Math.exp(-d*9));
 const camX=s.x+backX*engine.dist+side*shoulder*Math.min(1,engine.dist/1.9);
 const camZ=s.z+backZ*engine.dist+sideZ*shoulder*Math.min(1,engine.dist/1.9);
 const camY=Math.min(2.90,height+Math.max(.3,engine.dist)*(.22+Math.sin(pitch))+.65);
 engine.eye.set(camX,camY,camZ);
 if(!engine.warm||first!==null)cam.position.copy(engine.eye);else cam.position.lerp(engine.eye,q*.9);
 engine.warm=true;
 if(blocked(cam.position.x,cam.position.z,.065))cam.position.copy(engine.eye);
 tmp.set(target.x+Math.sin(yaw)*1.54,target.y-Math.sin(pitch)*1.18,target.z-Math.cos(yaw)*1.54);
 cam.lookAt(tmp);
 cam.updateMatrixWorld();
 if(ending>0&&!exitContext){
  ending-=d;
  if(ending<=0){ending=0;if(!endShown)ended()}
 }
 closest();updateLabels();
 renderer.render(world.scene,cam);
}
async function play(reset=false,replacement=null){
 const b=$('#play');if(b.disabled)return;b.disabled=true;armBackGuard();
 if(!engine){try{await mountEngine()}catch(err){console.error('3D engine could not start',err);fallback('이 브라우저에서 3D 화면을 열 수 없었어. Chrome, Edge 또는 Safari에서 다시 열어 줘.');b.disabled=false;if(!active)releaseBackGuard();return}}
 const fresh=reset||(!replacement&&!s.started);
 if(reset){const soundBefore=s.sound;s=start();s.sound=soundBefore}if(replacement)s=normalize(replacement);
 if(blocked(s.x,s.z)){
  const z=roomSpawns[locate(s.z)],p=[{x:0,z},{x:.9,z},{x:-.9,z},{x:0,z:1.75}].find(v=>!blocked(v.x,v.z));
  if(p){s.x=p.x;s.z=p.z}
 }
 s.started=true;active=true;armBackGuard();phase=-1;near=null;engine.world.syncProgress(s);
 yawCam=s.yaw;yawHero=s.yawHero;pitch=s.pitch;speed=0;ending=0;endShown=false;engine.warm=false;stash();
 game.dataset.view='game';game.dataset.near='';game.dataset.position=s.x.toFixed(2)+','+s.z.toFixed(2);cover.hidden=true;hud.hidden=false;$('#quest').hidden=false;$('#pc-help').hidden=false;$('#touch').hidden=false;$('#prompt').hidden=true;$('#fallback').hidden=true;
 close(false);status();view.focus({preventScroll:true});b.disabled=false;
 if(s.won){ending=reduced.matches?.3:3.45;$('#quest').hidden=true;$('#touch').hidden=true;$('#pc-help').hidden=true;sound('win')}
 else if(fresh){announceRoom(0);note('나나의 첫 출근! 메뉴판과 첫 주문표를 살펴봐.');sound('found')}
}
function home(release=true){
 stash();exitContext=null;active=false;ending=0;clearInput();close(false);near=null;game.dataset.near='';game.dataset.view='cover';hud.hidden=true;cover.hidden=false;$('#play').focus({preventScroll:true});status();
 if(release)releaseBackGuard();
}
function confirmPuzzle(i){
 const p=puzzles[i];
 if(!check(i,s.input[i],{done:s.done,solved:s.done})){sound('wrong');panel(i,p.feedback||'장치가 반응하지 않아. 앞의 단서를 다시 읽어 봐.');return}
 s.done[i]=true;stash();status();const opened=passed(s,Math.floor(i/2));
 sound(opened?'gate':'done');
 note(opened?(i>=6?'배달 준비 완료! 창가석의 코코에게 전해 줘.':'이 구역의 업무를 끝내서 다음 문이 열렸어.'):p.title+' 해결!');
 panel(i);
}
function action(a,v,w,x){
 if(a==='close'){close();return}
 if(a==='ask-exit'){askExit();return}
 if(a==='confirm-exit'){confirmExit();return}
 if(a==='play'){play();return}
 if(a==='home'){home();return}
 if(a==='interact'){closest();interact();return}
 if(a==='viewcenter'){yawCam=yawHero;pitch=.24;return}
 if(a==='look'){const o=engine?.world.objects.find(o=>o.id===v);if(o)interact(o);return}
 if(a==='note'){if(s.found.includes(v))readClue(v);return}
 if(a==='help'){help();return}
 if(a==='pack'){journal();return}
 if(a==='menu'){menu();return}
 if(a==='sound'){s.sound=!s.sound;stash();if(s.sound)sound('tap');menu();return}
 if(a==='records'){recordList();return}
 if(a==='reset'){open('처음부터 다시 시작?','<p>이 게임의 자동 저장만 새 출근 기록으로 바뀌어. 수동 저장은 그대로야.</p><div class="btn-row">'+btn('기록 유지','close','major')+btn('새 게임 시작','confirm-reset','alt danger')+'</div>',{record:false});return}
 if(a==='confirm-reset'){play(true);return}
 if(a==='slot-save'){offerSave(+v);return}
 if(a==='slot-load'){offerLoad(+v);return}
 if(a==='slot-restore'){loadSlot(+v);return}
 if(a==='slot-write'){
  const el=$('#slot-name');if(!active||!el||+v<0||+v>2)return;
  const ok=records.save(+v,{name:el.value,room:roomNames[locate(s.z)],snapshot:capture()});
  recordList(ok?'저장 '+(+v+1)+'에 기록했어.':'저장에 실패했어. 이 브라우저의 저장 공간과 설정을 확인해 줘.');if(ok)sound('done');return;
 }
 if(a==='hint'||a==='hint-more'){showHint(a==='hint-more'?hintAt:v==null?undefined:+v,a==='hint-more');return}
 const i=Number(v),j=Number(w),p=puzzles[i];
 if(!p||activeId()!=='p'+i)return;
 if(a==='puzzle'){panel(i);return}
 if(task!==i||s.done[i]||(p.requires||[]).some(idx=>!s.done[idx]))return;
 if(a==='verify'){confirmPuzzle(i);return}
 const value=s.input[i];let ok=false;
 if(a==='pick'&&p.options?.[j]){
  const id=p.options[j].id;
  if(p.type==='pick'){s.input[i]=id;ok=true}
  if(p.type==='sequence'||p.type==='slots'){
   const at=value.indexOf(id);
   if(at>=0){value.splice(at,1);ok=true}
   else if(value.length<(p.limit||p.options.length)){value.push(id);ok=true}
  }
 }
 if(a==='undo'&&Array.isArray(value)){value.pop();ok=true}
 if(a==='reset-device'){s.input[i]=freshInput(i);ok=true}
 if(ok){
  sound('tap');
  stash();panel(i,'','[data-act="'+[a,v,w,x].filter(z=>z!==undefined).join(':')+'"]');
 }
}
dlg.addEventListener('input',e=>{
 if(e.target.id!=='cafe-code'||task<0||puzzles[task].type!=='code')return;
 const v=normalizeInput(task,e.target.value);e.target.value=v;s.input[task]=v;stash();
});
dlg.addEventListener('keydown',e=>{if(e.target.id==='cafe-code'&&e.key==='Enter'&&task>=0){e.preventDefault();action('verify',String(task));}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)action(...b.dataset.act.split(':'));else if(e.target===dlg)close()});
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
register();if(hasBackGuard())releaseBackGuard();status();cover.querySelectorAll('button:disabled').forEach(b=>b.disabled=false);requestAnimationFrame(frame);
