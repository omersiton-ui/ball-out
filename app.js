const venues=courses.map(n=>n[1])
let ctx,enabled=localStorage.sound!=='no',paused=false,running=false,stepTime=0,last=0,impact=0,track=-1,voiceEnd=0,wind
const samples=[],levels=[],keys=new Set(),timers={},tails=[]
function fail(e){$('#error').hidden=false;$('#error').textContent=Words.t('The game does not start. ')+e.message+Words.t(' Load the page again.');console.error(e)}
async function decode(url){const r=await fetch(url);return ctx.decodeAudioData(await r.arrayBuffer())}
function unlock(){
 if(!enabled)return
 if(!ctx){
  ctx=new AudioContext();mixVolumes()
  menuAudio=new Audio()
  menuGain=ctx.createGain()
  ctx.createMediaElementSource(menuAudio).connect(menuGain).connect(volumes.music)
  menuAudio.onended=()=>{if(track===0)menuSong(0)}
  for(const key of ['victory','defeated']){
   resultAudio[key]=Promise.all([decode(key+'.wav'),decode(key+'Voice.mp3')])
  }
  Promise.all([1,2].map(i=>decode('m'+i+'.mp3'))).then(buf=>{
   let when=ctx.currentTime+.1
   buf.forEach((b,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.connect(g).connect(volumes.music);g.gain.value=0;levels[i+1]=g.gain;s.start(when)})
   levels.forEach((g,i)=>g.setTargetAtTime(i===track?.32:0,ctx.currentTime,.08))
  }).catch(console.warn)
  const sound=i=>decode('fx'+i+'.wav?v=0953').then(b=>samples[i]=b).catch(console.warn)
  Promise.all(Array.from({length:69},(_,i)=>sound(i))).then(()=>{for(let i=69;i<99;i++)sound(i)}) // those of the heroes from NANA on come after all others
 }
 ctx.resume()
}
let trickSound,menuAudio,menuGain,previous=-1,loopSource,callSource,played=false
const resultAudio={}
function menuSong(next){
 let file='overtime'
 if(next>=5&&next<8)file='home'+(next-5)
 if(next===0){
  let n=Math.floor(Math.random()*(previous<0?3:2))
  if(previous>=0&&n>=previous)n++
  previous=n;file='home'+n
 }
 menuAudio.loop=next===3||next>=5
 menuAudio.src=file+'.mp3'
 menuGain.gain.value=next===3?.3:.28
 menuAudio.play().catch(console.warn)
}
async function resultSong(won){
 const key=won>0?'victory':'defeated'
 const [bed,voice]=await resultAudio[key]
 if(track!==4||view!=='end'||status.won!==won||loopSource)return
 const announce=!played
 played=true
 const now=ctx.currentTime
 if(setting('music')){
  const g=ctx.createGain()
  loopSource=ctx.createBufferSource();loopSource.buffer=bed;loopSource.loop=true
  loopSource.connect(g).connect(volumes.music)
  g.gain.value=.5;loopSource.start(now)
  if(announce&&setting('voice')){
   g.gain.setTargetAtTime(.24,now+.32,.035);g.gain.setTargetAtTime(.5,now+1.8,.12)
  }
 }
 if(!announce||!setting('voice'))return
 callSource=ctx.createBufferSource();callSource.buffer=voice
 const v=ctx.createGain();v.gain.value=.8
 callSource.connect(v).connect(volumes.voice);callSource.start(now+.42)
}
function music(){
 if(!ctx)return
 // Results also carry the announcer. Mute only the backing loop there.
 const next=!enabled||paused||document.hidden||turn.open?-1:view==='end'&&status.won?4:
  !setting('music')||view==='end'?-1:
  view==='game'&&!editing?(status.countdown>0?3:status.pressure||round.chain>3?2:1):live.queue?3:
  view==='setup'&&tab==='missions'&&goalsMode==='pass'&&seasonTrack>=0?5+seasonTrack:0
 if(next===track)return
 if(track===0||track===3||track>=5)menuAudio.pause()
 if(track===4){loopSource?.stop();callSource?.stop();loopSource=callSource=null}
 track=next
 levels.forEach((g,i)=>g.setTargetAtTime(i===next?.32:0,ctx.currentTime,.08))
 if(next===0||next===3||next>=5)menuSong(next)
 if(next===4)resultSong(status.won).catch(console.warn)
}
function soundLabel(){$('#sound').textContent=enabled?Words.t('Sound on'):Words.t('Sound off');paintSound()}
soundLabel();$('#sound').onclick=()=>{enabled=!enabled;localStorage.sound=enabled?'yes':'no';soundLabel();if(enabled)unlock();else ctx?.suspend();music()}
window.fx=(id,pitch=1)=>{
 if(!enabled||!ctx||paused&&id!==14||document.hidden||turn.open||id===14&&pressTone)return
 if(id===2)id=[2,26,27][impact++%3]
 if(!samples[id])return
 let t=ctx.currentTime,voice=id>=28&&id<=34||id>=61&&id<=63
 if(!setting(voice?'voice':'effects'))return
 if(![2,26,27,35,36].includes(id)&&t<(timers[id]||0))return
 timers[id]=t+(id===45?.8:.04)
 const s=ctx.createBufferSource(),g=ctx.createGain()
 s.buffer=samples[id];s.playbackRate.value=pitch;g.gain.value=voice?.71:id===35?.3:id===12||id===13?.24:.46
 s.connect(g).connect(volumes[voice?'voice':'effects'])
 if(voice){t=Math.max(t,voiceEnd);voiceEnd=t+s.buffer.duration+.12}
 if(id>=64&&id<69){ // the tricks, one at a time
  if(trickSound)trickSound.stop()
  trickSound=s;g.gain.value=.36
  s.onended=()=>{if(trickSound===s)trickSound=null}
 }
 if(id===10)wind=s
 s.start(t)
}
let loadingCourt=false,lastPlayed=null,resultsOpen=false
function viewAs(next){
 // Keep the randomly selected court for the results and replay. Restore the
 // last manual choice only when leaving the match screens.
 if((next==='menu'||next==='setup')&&live.returnTo&&!live.queue){
  court=live.returnTo.court;hero=live.returnTo.hero;live.returnTo=null
 }
 if(emoteStudio&&next!==view)exitEmotes()
 if(rise&&next!==view)dismissLevel()
 if(next!=='end')matchRise=null
 if(next!=='setup')guest=null
 if(next!=='game')$('#pausePanel').hidden=true
 else closeNotice()
 // Whoever leaves the results does not play the rematch.
 if(view==='end'&&next!=='end'&&live.rematch){
  if(next!=='game'&&!live.queue)sendLobby('cancel')
  live.rematch=null
 }
 // Nobody in the lobby waits for whoever does something else after the match.
 if(view==='end'&&live.votes&&(next==='menu'||next==='setup')){
  if(!hall.room&&!hall.expect)sendLobby('homeParty')
  live.votes=null
 }
 if(heroLesson&&next!=='setup')closeLesson()
 if(showcase&&next!=='setup')hideGallery()
 if(view==='game'&&next!=='game'&&!editing)stopInputs()
 if(view!==next)roomEpoch++
 if((view==='home')!==(next==='home'))landscapeLock(next!=='home')
 if(view==='game'&&next!=='game'&&phoneScreen()&&loaded)allocateStage()
 view=next;document.body.dataset.view=next
 if(view==='game')syncCourtSize()
 queueMicrotask(()=>{showInvitation();showSeated();draft.see()})
 for(const id of ['menu','setup','game','end'])$('#'+id).hidden=id!==next
 orientationGate()
 if(next!=='home')clip.pause()
 if(next!=='game')pen.clearRect(0,0,effects.width,effects.height)
 music()
}
function showRoom(page='match',review=true){
 running=false;paused=false;played=false;posePreview=null;resultsOpen=false
 if(live.queue)leaveQueue()
 viewAs('setup');openSheet(page)
 // An immediate rematch or party launch locks the locker on the referee.
 // Leave its receipts intact for the next ordinary visit.
 if(review&&page!=='team'&&(!live.active||live.account?.inventory))showAward()
}
async function begin(tour=false){
 if(!loaded||loadingCourt||live.active||!['setup','end'].includes(view))return
 const request=roomEpoch,originalTab=tab
 loadingCourt=true;unlock()
 const go=$('[data-do=play]')
 if(go){go.textContent=Words.t('LOADING…');go.disabled=true}
 try{
  syncPractice()
  if(practiceOwner&&practiceOwner!==linkedPlayer())throw Error('Reopen Practice to refresh this account.')
  if(tour){ // a stage lends its hero and court, the player's own come back with the menu
   const route=tourRoute()[0]
   live.returnTo||={court,hero};court=route[0];hero=route[2]
  }
  const choice={h:hero,court,kind,level:tour?tourStage:-1,team:clamp(+localStorage.size||3,1,5)}
  await loadCourt(court)
  if(request!==roomEpoch||originalTab!==tab||live.active||court!==choice.court||hero!==choice.h||kind!==choice.kind)return
  stopInputs()
  if(!tour){localStorage.hero=hero;localStorage.court=court}
  lastPlayed=choice
  botLevel(clamp(+(localStorage.botDifficulty??4),0,4)) // 4 is AUTO, the level follows the results
  autoLevel(+(localStorage.autoLevel??-1))
  seatBots(localStorage.botCast||'')
  if(!startEvent(hero,choice.team,court,aimGain(),kind,choice.level,localStorage.lab==='yes',playerName()))throw Error('Finish the previous stage first.')
  enterGame()
 }catch(e){
  if(request===roomEpoch){showRoom();tip(Words.t('Could not start. ')+e.message)}
 }finally{
  loadingCourt=false
  if(tour&&view==='setup'&&live.returnTo){({court,hero}=live.returnTo);live.returnTo=null}
  if(view==='setup'&&go?.isConnected&&go.disabled)openSheet()
 }
}
// Use one timeline for browser paint callbacks and the live seat timer. Long
// frames no longer postpone every input until the next requestAnimationFrame.
// A slow frame is made up for step by step, or the match would run slower than the referee's and jump.
// Half a second is a phone that slept: it resumes from current time without replaying held movement.
function seatTick(q){
 if(q!==live.queue||!live.slot)return
 const now=performance.now()
 if(document.hidden||view!=='game'||!running||editing){q.stepAt=now;return}
 const due=Math.floor((now-q.stepAt)*.12)
 if(due<1)return
 const steps=due>60?4:due
 q.stepAt+=due*(1000/120)
 if(keys.size)keyboard(steps/120)
 advanceSeat(steps)
}
let earnedEffects=null
function enterGame(){
 follow.finished=''
 actors.length=balls.length=guide.length=tails.length=0;cam=null;stepTime=0
 paused=played=resultsOpen=false;running=true;posePreview=null
 $('#end').classList.remove('celebrate')
 hints(drill||retryOrigin||follow.active||round.mode===17?-1:+(localStorage[hintKey()]||0));hintAt=-9
 frame(0);for(const a of actors)suit(a.h,a.skin);viewAs('game');placePads();last=performance.now()
 earnedEffects=live.queue?.guest||live.queue?.spectator?null:playerBook(actors[0]?.h??hero)
 const q=live.queue
 if(q&&live.slot){
  clearInterval(q.inputTimer)
  q.stepAt=last
  q.inputTimer=setInterval(()=>seatTick(q),8)
 }
 render(0);overlay()
}
let retryOrigin=null
async function retryMoment(fromFilm,index=0){
 if(retryOrigin||live.queue||follow.active)return
 const archive=$('#archive'),trigger=$('#retryRecord')
 let next=court
 if(!fromFilm){
  const record=matchInfo(index)
  if(!record||!archive?.open)return
  next=Number(record.split(',')[2])
  try{await loadCourt(next)}catch{tip(Words.t('This court does not open'));return}
  if(!archive.open||!trigger?.isConnected||retryOrigin||matchInfo(index)!==record)return
 }
 if(!retryFilmAt(fromFilm?-1:index)){tip(Words.t('This replay does not open'));return}
 retryOrigin={fromFilm,index,court,tab}
 if(!fromFilm)archive.close()
 court=next
 $('#momentExit').textContent=fromFilm?Words.t('BACK TO REPLAY'):Words.t('BACK TO HISTORY')
 enterGame();paintMoment()
}
function paintMoment(){
 if(!retryOrigin)return
 const t=momentStatus(),clock=$('#momentClock')
 clock.hidden=false
 clock.textContent=t<0?Words.t('READY    ')+(-t):Words.t('TIME LEFT   ')+t+'s'
 if(t<0)textOf('#count',String(-t))
 if(!t&&!paused)pauseMoment(true)
}
function pauseMoment(done){
 stopInputs();running=false;paused=true
 $('#momentTitle').textContent=done?Words.t('MOMENT COMPLETE'):Words.t('PAUSED')
 $('#momentStats').textContent=momentScore()
 $('#momentResume').hidden=done
 $('#momentMenu').showModal()
}
function resumeMoment(again){
 $('#momentMenu').close()
 if(again){resetMoment(true);enterGame();paintMoment();return}
 paused=false;running=true;last=performance.now()
}
function exitMoment(){
 const prev=retryOrigin
 if(!prev)return
 $('#momentMenu').close();$('#momentClock').hidden=true
 stopInputs();resetMoment(false);retryOrigin=null;court=prev.court;paused=false
 if(prev.fromFilm){enterGame();return}
 running=false;showRoom(prev.tab);openArchive(prev.index)
}
/** Pause and Back. A second call goes on with the match. Online the match does not wait. */
async function pauseGame(){
 if(drill)return pauseDrill()
 if(retryOrigin){
  if(!paused)pauseMoment(false)
  else if(momentStatus())resumeMoment(false)
  else exitMoment()
  return
 }
 if(view!=='game'||editing||![1,8,16].includes(round.mode))return
 if(follow.active)return endViewing()
 if(!$('#pausePanel').hidden)return vertical.matches||resumeGame() // turning the phone never starts the match again
 openPause()
}
function openPause(){
 stopInputs();closeFan()
 const online=!!live.queue,panel=$('#pausePanel'),label=()=>enabled?Words.html('SOUND ON'):Words.html('SOUND OFF')
 if(!online){paused=true;running=false}
 panel.innerHTML='<div class="rulebook">'+guideCard(round.kind,actors.length/2,round.stage)+'<p class="tip">'+safe(modeGuide(round.kind,actors.length/2,round.stage).tip)+'</p></div>'+
  '<div class="choices"><h2>'+(online?Words.html('MENU'):Words.html('PAUSED'))+'</h2><p>'+(online?Words.html('The match goes on.'):pauseScore())+'</p><button data-pause="resume">'+Words.html('KEEP PLAYING')+'</button>'+
  (online||round.mode!==1?'':'<button data-pause="what"><b class="ask">?</b> &nbsp;'+Words.html('HELP')+'</button>')+(online?'':'<button data-pause="pads">'+Words.html('MOVE BUTTONS')+'</button>')+'<button data-pause="sound">'+label()+'</button><button data-pause="leave">'+Words.html('LEAVE')+'</button></div>'
 panel.hidden=false;music()
 panel.onclick=e=>{
  const act=e.target.closest('button')?.dataset.pause
  if(act==='resume')resumeGame()
  if(act==='pads')editPads(true)
  if(act==='what'){panel.hidden=true;startHelp()}
  if(act==='sound'){$('#sound').click();e.target.closest('button').innerHTML=label()}
  if(act==='leave')leaveMatch()
 }
 panel.querySelector('button').focus({preventScroll:true})
}
const pauseScore=()=>round.mode===8||round.kind===7?'':soloMode(round.kind)?Words.html('YOU')+' '+(rules.worth[0]??0):
 rules.goal>1?Words.html('ROUND ')+rules.round+' &nbsp;/&nbsp; '+round.blue+' - '+round.red:status.blue+' - '+status.red
function resumeGame(){
 $('#pausePanel').hidden=true
 if(paused){paused=false;running=true;stepTime=0;last=performance.now()}
 music()
}
async function leaveMatch(){
 if(live.queue){
  const match=live.queue
  if(await ask(Words.t('LEAVE MATCH'),match.ranked?Words.t('Leaving counts as a loss.'):Words.t('You leave the match and go home.'),Words.t('LEAVE MATCH'))&&live.queue===match){
   // Remove the active match before moving browser history. Otherwise a
   // hardware Back guard would pause the released seat as if it were local.
   leaveQueue(true);showMenu()
   if(history.state?.ballOut==='room')history.back()
  }
  return
 }
 if(await ask(Words.t('LEAVE MATCH'),Words.t('This match will not count.'),Words.t('LEAVE MATCH'))&&view==='game'){
  showMenu()
  if(history.state?.ballOut==='room')history.back()
 }
}
let fromArchive=false,filmCourt=0,rate=1
function resetRate(){rate=1;$('#filmRate').textContent='1x'}
function filmControl(n,q=0){
 if(![1,2].includes(n)&&round.mode!==17)return
 replayControl(n,q)
 if(n===8)resetRate()
 if(n===1||n===2){resetRate();enterGame()}
 if(n===0&&fromArchive){
  fromArchive=false;court=filmCourt;showRoom(filmTab);openArchive(filmIndex);return
 }
 if(n===0){actors.length=balls.length=guide.length=0;frame(0);showResults(true)}
}
function filmEvents(){
 $('#momentResume').onclick=()=>resumeMoment(false)
 $('#momentAgain').onclick=()=>resumeMoment(true)
 $('#momentExit').onclick=exitMoment
 $('#momentMenu').oncancel=e=>{e.preventDefault();pauseGame()}
 $('#filmRate').onclick=()=>{rate=rate===1?2:rate===2?.5:1;filmControl(7,rate);$('#filmRate').textContent=rate+'x'}
 $('#watchBar').onclick=()=>endViewing()
}
function loop(t){
 requestAnimationFrame(loop) // first: a mistake in one picture must not stop the page
 if(pic.rate&&t-last<1000/pic.rate-3)return
 countRate(t)
 const dt=clamp((t-last)/1000,0,.1);last=t
 // Live rooms keep receiving authoritative time. Practice and replays wait for landscape.
 if(loaded&&!document.hidden&&(!turn.open||view==='game'&&live.queue)&&(view!=='home'||scrollY<innerHeight)){
  if(showcase&&t>=marketMinute){
   marketMinute=t+1000
   const clock=gallery.querySelector('[data-rotation]')
   if(clock)clock.textContent=rotationClock().label
  }
  if(view==='menu'||view==='setup'&&tab==='store'&&shopMode==='shelf')tickShelf(t)
  if(matchRise)checkMatchLevel(t)
  if(emoteStudio){drawEmotes(t);render(reduced.matches?0:dt)}
  else if(rise){paintTicket(t);render(reduced.matches?0:dt)}
  else if(view==='game'&&running&&!editing){
   if(follow.active&&Date.now()-follow.last>12000){endViewing(false,Words.t('The picture stopped. Check your internet.'));return}
   let steps=0
   if(live.queue?.inputTimer!=null)seatTick(live.queue)
   else{
    if(keys.size)keyboard(dt)
    stepTime+=dt*120;steps=Math.floor(stepTime);stepTime-=steps
   }
   guide.length=balls.length=0
   between(live.queue?.inputTimer!=null?(performance.now()-live.queue.stepAt)*.12:stepTime)
   frame(videoPrompt?0:steps);music();render(dt);overlay()
   if(!drill&&!retryOrigin&&!live.queue&&reviveCost())continueTour(reviveCost())
   if(drill)paintDrill()
   else if(retryOrigin)paintMoment()
   else if(status.over){
    localStorage.autoLevel=autoLevel(-1).toFixed(3)
    showResults()
   }
  }else if(view==='end'){
   if(!reduced.matches)render(dt)
  }else if(!editing&&!(view==='game'&&paused)){ // a paused court keeps its last picture
   render(reduced.matches&&!heroLesson?0:dt);$('#stage').classList.add('live')
  }else pen.clearRect(0,0,effects.width,effects.height)
 }
}
let filmDatabase,filmReady,filmLocalOnly=false
function filmDB(){
 if(!filmDatabase)filmDatabase=new Promise((resolve,reject)=>{
  const request=indexedDB.open('ball-out-replays',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('films',{keyPath:'stamp'})
  request.onsuccess=()=>resolve(request.result)
  request.onerror=()=>reject(request.error)
 })
 return filmDatabase
}
const filmYield=()=>new Promise(done=>setTimeout(done,0))
async function restoreFilms(){
 try{
  const db=await filmDB()
  const records=await new Promise((resolve,reject)=>{
   const list=db.transaction('films').objectStore('films').getAll()
   list.onsuccess=()=>resolve(list.result)
   list.onerror=()=>reject(list.error)
  })
  for(const {csv,frames} of records.slice(-5).reverse()){
   try{
    if(!Array.isArray(frames)||frames.length>6100||frames.length!==+csv.split(',')[10]||!readFilm(csv,-1))continue
    let i=0
    while(i<frames.length&&readFilm(frames[i],i)){
     if(++i%96===0)await filmYield()
    }
    if(i===frames.length)readFilm('',i)
   }catch{filmLocalOnly=true}
  }
 }catch{filmLocalOnly=true}
}
async function saveFilm(){
 try{
  const csv=matchInfo(0)
  if(!csv)return
  const meta=csv.split(',').map(Number),frames=[]
  for(let i=0;i<meta[10];i++){
   frames.push(captureFrame(0,i))
   if(i%96===95){await filmYield();if(csv!==matchInfo(0))return}
  }
  const db=await filmDB(),tx=db.transaction('films','readwrite'),store=tx.objectStore('films')
  tx.onabort=()=>filmLocalOnly=true
  store.put({stamp:meta[0],csv,frames})
  const keys=store.getAllKeys()
  keys.onsuccess=()=>keys.result.slice(0,-5).forEach(k=>store.delete(k))
 }catch{filmLocalOnly=true}
}
async function openArchive(selected=null){
 await filmReady
 let dialog=$('#archive')
 if(!dialog){dialog=document.createElement('dialog');dialog.id='archive';document.body.append(dialog)}
 const rows=Array.from({length:5},(_,i)=>matchInfo(i)).filter(Boolean).map(s=>s.split(',').map(Number))
 const prior=selected===null?[]:Array.from(dialog.querySelectorAll('select'),s=>s.value)
 dialog.innerHTML=('<header><button class="slab">'+Words.html('BACK')+'</button><span>'+Words.html('MATCH HISTORY')+'<small>')+(filmLocalOnly?Words.t('Until you close the game'):Words.t('Last 5 on this device'))+
  ('</small></span><form aria-label="'+Words.html('Filter matches')+'"><input type="reset" value="CLEAR"></form></header><article><aside></aside><section></section></article>')
 dialog.querySelector('header button').onclick=()=>dialog.close()
 const panel=dialog.querySelector('section'),list=dialog.querySelector('aside'),form=dialog.querySelector('form')
 const filters=[
  [Words.t('Hero'),row=>row[11],id=>heroes[id]],
  [Words.t('Mode'),row=>row[1],id=>cap(modes[id][1])],
  [Words.t('Outcome'),row=>row[0]?row[4]:null,id=>id>0?Words.t('WIN'):id<0?Words.t('LOSS'):Words.t('DRAW')]
 ].map(([name,get,label],n)=>{
  const select=document.createElement('select')
  select.id='archive'+['Hero','Mode','Outcome'][n];select.setAttribute('aria-label',Words.format('Filter by {0}',name.toLowerCase()))
  select.add(new Option([Words.t('ALL HEROES'),Words.t('ALL MODES'),Words.t('WINS AND LOSSES')][n],''))
  for(const value of [...new Set(rows.map(get))].sort((a,b)=>a-b))if(value!==null)select.add(new Option(label(value),value))
  select.value=prior[n]||''
  if(select.selectedIndex<0)select.selectedIndex=0
  form.insertBefore(select,form.lastChild)
  return {select,get}
 })
 const buttons=rows.map((row,i)=>{
  const button=document.createElement('button');button.className='slab record'
  const [stamp,mode,venue,team,result,mvp]=row,hero=row[11]
  const seconds=Math.floor((row[10]-1)/20),duration=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  const state=!stamp?Words.t('PLAY'):result>0?Words.t('WIN'):result<0?Words.t('LOSS'):Words.t('DRAW')
  button.innerHTML='<span class="recordMark" data-state="'+state+'">'+modeMark(mode)+state+'</span>'+
   '<span class="recordHero"><span class="headshot" data-portrait="'+hero+'"></span>'+heroes[hero]+'</span>'+
   '<span>'+cap(modes[mode][1])+'<small>'+cap(venues[venue])+' &nbsp; '+team+'v'+team+'</small><small></small></span>'
  const time=button.querySelector('small:last-child')
  time.textContent=(stamp?new Date(stamp).toLocaleString(undefined,{month:'numeric',day:'numeric',hour:'numeric',minute:'2-digit'})+' \u00a0 ':'')+duration
  button.onclick=()=>{
   selected=i
   for(const b of list.children)b.setAttribute('aria-pressed',String(button===b))
   panel.innerHTML=(stamp?('<table><thead><tr><th>'+Words.html('LINEUP')+'</th><th>'+Words.html('HITS')+'</th><th>'+Words.html('FALLS')+'</th><th>'+Words.html('OUTS')+'</th><th>'+Words.html('CATCH')+'</th></tr></thead><tbody>')+
    Array.from({length:2*team},(_,j)=>{
     const hero=row[11+j]
     return '<tr class="'+(j>=team?'red':'')+'"><td><div><span class="headshot" data-portrait="'+hero+'"></span>'+
      heroes[hero]+(j===0?(' <b>'+Words.html('YOU')+'</b>'):'')+(j===mvp?(' <b class="mvp">'+Words.html('MVP')+'</b>'):'')+'</div></td>'+
      row.slice(21+4*j,25+4*j).map(n=>'<td>'+n+'</td>').join('')+'</tr>'
    }).join('')+'</tbody></table>':('<p>'+Words.html('No stats in this older replay.')+'</p>'))+
    ('<footer><button data-film class="slab aqua">'+Words.html('BEST PLAY')+'</button><button id="retryRecord" class="slab" title="'+Words.html('Play this moment yourself')+'">'+Words.html('TRY THIS MOMENT')+'</button><button data-film class="slab gold">'+Words.html('FULL MATCH')+'</button></footer>')
   mountPortraits(panel)
   $('#retryRecord').onclick=()=>retryMoment(false,i)
   panel.querySelectorAll('[data-film]').forEach((b,n)=>b.onclick=async()=>{
    b.disabled=true
    try{
     await loadCourt(row[2])
     if(!dialog.open||!b.isConnected)return
     if(!viewFilm(i,n===0))throw Error()
     dialog.close();filmTab=tab;filmIndex=i;filmCourt=court;court=row[2];fromArchive=true;resetRate();enterGame()
    }catch{b.textContent=Words.t('TRY AGAIN')}finally{b.disabled=false}
   })
  }
  return button
 })
 function filter(){
  for(const {select} of filters)select.classList.toggle('active',select.value!=='')
  list.replaceChildren(...buttons.filter((button,i)=>filters.every(({select,get})=>select.value===''||get(rows[i])===+select.value)))
  if(!list.childElementCount){
   panel.textContent=rows.length?Words.t('No match like this. Tap CLEAR to see every match again.'):Words.t('Play a match first. Then you can watch it here.')
   return
  }
  mountPortraits(list)
  const active=buttons[selected]
  if(active&&list.contains(active))active.click()
  else list.firstChild.click()
 }
 form.onchange=filter
 form.onreset=e=>{e.preventDefault();for(const {select} of filters)select.value='';filter()}
 form.hidden=!rows.length
 filter()
 if(!dialog.open)dialog.showModal()
}
let filmIndex=0,filmTab='match'
function startRoom(){
 filmReady=restoreFilms()
 localInit();roomEvents();bindControls();filmEvents();resultsEvents()
 hero=clamp(Math.floor(+localStorage.hero||0),0,heroes.length-1);if(localStorage.hero==null)hero=1
 court=clamp(Math.floor(+localStorage.court||0),0,8)
 choose(0)
 for(const n of [-1,1])$(n<0?'.select .prev':'.select .next').onclick=()=>choose(n)
 bindMenu()
 document.onvisibilitychange=()=>{
  if(live.queue)live.queue.stepAt=performance.now()
  if(document.hidden){
   if(view==='game'&&!editing){
    stopInputs()
    if(!live.queue&&!paused&&$('#pausePanel').hidden)pauseGame()
   }
   ctx?.suspend()
  }else{last=performance.now();if(enabled)ctx?.resume()}
  music()
 }
}
const drills={
 Throw:[
 ['throw',Words.t('Pick up and throw'),Words.t('At GO, run to a yellow ball and tap PICK UP (E). Hold THROW (Space or the left mouse button), aim and let go. Pull down or press X to stop a throw. You cannot run or catch while you charge.')],
 ['dodge',Words.t('Swipe to dodge'),Words.t('Put your finger on the open space on the right and flick to dodge (Shift on a keyboard). Holding a ball? Flick toward a teammate to pass it (T). A pass comes to you? Tap CATCH when the ring is green. The two marks by your feet light up when you can dodge again.')],
 ['curve',Words.t('Bend a throw'),Words.t('Hold THROW and aim first. Then push the left stick to the side (A or D) and the ball flies around a rival. Let the stick go to throw straight again.')]],
 Catch:[
 ['catch',Words.t('Time a catch'),Words.t('Hands full? Tap DROP (E) first. Then tap CATCH (C or the right mouse button) when the ring turns green. Too early, and you have to wait a moment.')],
 ['super',Words.t('Catch a full power throw'),Words.t('A full power throw goes through players. Catch it before it hits anyone and you slide back behind a shield. Throws that hit the shield bounce off and can hit anyone, your team too.')]],
 Abilities:[
 ['skip',Words.t('Kai / Sling'),Words.t('With a ball in your hands, tap SLING (Q), then throw. You charge 12% faster and the ball flies low and fast.')],
 ['curve',Words.t('Zoe / Curve'),Words.t('Every hero can curve a throw, Zoe more than anyone. Hold THROW (Space) and push the left stick to the side (A or D). There is no extra button.')],
 ['decoy',Words.t('Rin / Decoy'),Words.t('Tap DECOY (Q) and throw. A second ball flies the other way. Only the real ball can hit.')],
 ['boost',Words.t('Max / Boost'),Words.t('Tap BOOST (Q) and throw for a very fast ball. Charge it all the way and it goes through players too.')],
 ['parry',Words.t('Luna / Parry'),Words.t('Tap PARRY (Q) just before the ball hits you. Throws bounce off while the ring is on. Then it needs a moment to come back.')],
 ['dash',Words.t('Leo / Dash'),Words.t('Swipe on the open space on the right, or press Shift while you run. Leo dashes farther than everyone else. You still have to get out of the way of the ball.')],
 ['phase',Words.t('Flux / Switch'),Words.t('Tap SWITCH (Q) and throw an S. Turn it with the left stick. You charge 8% faster too. Walls still stop the ball.')],
 ['yoyo',Words.t('Nana / Yo-yo'),Words.t('Tap YO-YO (Q) and throw. The ball hangs on a thread and flies back to your hands. A rival can catch it on the way back.')],
 ['freeze',Words.t('Yeti / Freeze'),Words.t('Tap FREEZE (Q) and throw close to a rival. When the ball just misses, their feet freeze for a moment. They can still catch, but they cannot run away.')],
 ['vanish',Words.t('Wisp / Vanish'),Words.t('Tap VANISH (Q), with or without a ball. For 3 seconds rivals only see your shadow. A throw or a catch shows you again.')],
 ['echo',Words.t('Remi / Echo'),Words.t('Tap ECHO (Q), throw and run. The same throw flies again a moment later, from your new place. If a rival catches the first ball, there is no second one.')],
 ['jump',Words.t('Tali / Jump'),Words.t('Tap JUMP (Q) just before the ball gets to you. It flies under you. Hold THROW (Space) in the air and you charge twice as fast.')],
 ['forget',Words.t('Goldie / Forget'),Words.t('It works by itself. When a throw hits Goldie, she forgets it and stays in the game. After that it needs 45 seconds. The sign at the bottom right says READY when it works again.')],
 ['bounce',Words.t('Wobble / Bounce back'),Words.t('It works by itself. The ball that hits Wobble flies back at the thrower. If it hits, Wobble is back in the game at once.')],
 ['tiny',Words.t('Gnorm / Tiny'),Words.t('It works by itself. Gnorm is so small that many throws miss him. Keep moving and rivals need a very good aim.')],
 ['slowair',Words.t('Snooze / Slow air'),Words.t('It works by itself. Throws of rivals get slow inside the circle around Snooze. A slow ball is easy to catch.')],
 ['flash',Words.t('Gary / Flash'),Words.t('Tap FLASH (Q), with or without a ball. All rivals see only white for a moment. Throw now: they do not see the ball come. A rival who has just dashed looked away.')],
 ['egg',Words.t('Cluck / Egg'),Words.t('Tap EGG (Q) and throw at a rival. The ball drops an egg next to them. Whoever steps on it slips and gets dizzy.')],
 ['cheeks',Words.t('Nibbles / Cheeks'),Words.t('Hold a ball and tap CHEEKS (Q). The ball is safe in his cheeks and his hands are free for a catch or a second ball. Tap again to take it out.')],
 ['highnote',Words.t('Diva / High note'),Words.t('Tap HIGH NOTE (Q) when a throw comes. Every throw of a rival close to her falls to the floor.')],
 ['ultimate',Words.t('Charge an ultimate'),Words.t('Hit rivals and catch balls to fill the bars over your head. When they are full, swipe up from your ability or press R. That is your strongest move. Every hero has their own.')]],
 'Play as the ball':[
 ['roll',Words.t('Run home'),Words.t('You were hit? Now you are a ball. Roll home with the left stick (WASD). Tap FLIP VIEW (V) to look behind you. It turns red when a rival gets close. Tap your ball move (Q) to help your team.')],
 ['push',Words.t('Push another player'),Words.t('Run into the side or the back of another ball and keep going. That way you push it out of reach.')],
 ['out',Words.t('Stay out of their hands'),Words.t('If a rival picks you up, or catches you in the air, you are out for good. Keep moving. When you are out, tap the sides of the bar (Tab) to watch your teammates.')],
 ['rescue',Words.t('Get back in play'),Words.t('A teammate carries you? Tap THROW (F) to ask for a throw. Steer in the air with the left stick or A and D. Hit a rival and you are a player again.')],
 ['extra',Words.t('Win in overtime'),Words.t('Is it a tie when the time is up? Then there is overtime. The first hit wins the round.')]],
 Reactions:[
 ['dance',Words.t('Choose a dance'),Words.t('Open HEROES and tap EMOTES. Choose a dance and a place for it. In a match stand still, hold EMOTE, drag to the dance and let go. On a keyboard hold F and press 1 to 5.')],
 ['tricks',Words.t('Ball tricks'),Words.t('You can do tricks as a ball too. Stay on the ground, hold TRICKS, drag to one and let go. On a keyboard hold G and press 1 to 5. Big Cheer is free.')]]
}
const clip=$('#example')
function lesson(group,index){
 const [file,label,copy]=drills[group][index]
 $('#lesson').textContent=copy
 all('.chapters button').forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
 clip.setAttribute('aria-label',label)
 clip.src='lessons/'+file+'.mp4?v=0953'
 clip.poster='lessons/'+file+'.webp?v=0953'
 if(!reduced.matches&&view==='home'&&clip.getBoundingClientRect().top<innerHeight)clip.play().catch(()=>{})
}
function category(group){
 all('.drills button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.drill===group))
 $('.chapters').replaceChildren(...drills[group].map((item,i)=>{
  const button=document.createElement('button')
  button.textContent=item[1];button.onclick=()=>lesson(group,i);return button
 }))
 lesson(group,0)
}
for(const group of Object.keys(drills)){
 const button=document.createElement('button');button.dataset.drill=group;button.textContent=Words.t(group)
 button.onclick=()=>category(group);$('.drills').append(button)
}
category('Throw')
new IntersectionObserver(entries=>{
 if(!entries[0].isIntersecting)clip.pause()
 else if(!reduced.matches&&view==='home')clip.play().catch(()=>{})
},{threshold:.4}).observe(clip)
if(/Android/.test(navigator.userAgent)){$('#ios').open=false;$('#android').open=true}
$('.iphone').onclick=()=>{$('#ios').open=true}

startRoom()
initScene().then(()=>{
 if(view==='setup'){
  if(tab==='characters')mountPortraits()
  if($('#go')||tab==='tour')openSheet()
  if(live.active)liveChanged()
 }
 requestAnimationFrame(loop)
}).catch(fail)
if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 const installed=!!sw.controller
 sw.addEventListener('controllerchange',()=>{
  if(installed&&document.body.dataset.view==='home')location.reload()
  else for(const f of [...asked,...Object.keys(suits).map(k=>'skin-'+k+'.bin'),...Object.keys(STAND_IN).map(h=>'athlete_'+h+'.png')])fetch(f+'?v=0953') // the worker keeps what came before it
 },{once:true})
 sw.register('./sw.js',{updateViaCache:'none'}).catch(console.warn)
}
