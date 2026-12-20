const venues=courses.map(n=>n[1])
let ctx,enabled=localStorage.sound!=='no',paused=false,running=false,stepTime=0,last=0,impact=0,track=-1,voiceEnd=0,wind
let musicOn=localStorage.music!=='no',reduceFlashes=localStorage.reduceFlashes==='yes'
function quietFlashes(){return reduceFlashes||reduced.matches}
const samples=[],levels=[],keys=new Set(),timers={},tails=[]
function fail(e){$('#error').hidden=false;$('#error').textContent=Words.t('Game unavailable. ')+e.message+Words.t(' - Reload to retry.');console.error(e)}
async function decode(url){const r=await fetch(url);return ctx.decodeAudioData(await r.arrayBuffer())}
function unlock(){
 if(!enabled)return
 if(!ctx){
  ctx=new AudioContext()
  menuAudio=new Audio()
  menuGain=ctx.createGain()
  ctx.createMediaElementSource(menuAudio).connect(menuGain).connect(ctx.destination)
  menuAudio.onended=()=>{if(track===0)menuSong(0)}
  for(const key of ['victory','defeated']){
   resultAudio[key]=Promise.all([decode(key+'.wav'),decode(key+'Voice.mp3')])
  }
  Promise.all([1,2].map(i=>decode('m'+i+'.mp3'))).then(buf=>{
   let when=ctx.currentTime+.1
   buf.forEach((b,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.connect(g).connect(ctx.destination);g.gain.value=0;levels[i+1]=g.gain;s.start(when)})
   levels.forEach((g,i)=>g.setTargetAtTime(i===track?.32:0,ctx.currentTime,.08))
  }).catch(console.warn)
  for(let i=0;i<69;i++)decode('fx'+i+'.wav?v=0941').then(b=>samples[i]=b).catch(console.warn)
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
 if(musicOn){
  const g=ctx.createGain()
  loopSource=ctx.createBufferSource();loopSource.buffer=bed;loopSource.loop=true
  loopSource.connect(g).connect(ctx.destination)
  g.gain.value=.5;loopSource.start(now)
  if(announce&&localStorage.voice!=='no'){
   g.gain.setTargetAtTime(.24,now+.32,.035);g.gain.setTargetAtTime(.5,now+1.8,.12)
  }
 }
 if(!announce||localStorage.voice==='no')return
 callSource=ctx.createBufferSource();callSource.buffer=voice
 const v=ctx.createGain();v.gain.value=.8
 callSource.connect(v).connect(ctx.destination);callSource.start(now+.42)
}
function music(){
 if(!ctx)return
 // Results also carry the announcer. Mute only the backing loop there.
 const next=!enabled||paused||document.hidden||turn.open?-1:view==='end'&&!round.next&&status.won?4:
  !musicOn?-1:view==='end'?(round.next?3:-1):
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
function soundLabel(){$('#sound').textContent=enabled?Words.t('Sound on'):Words.t('Sound off')}
soundLabel();$('#sound').onclick=()=>{enabled=!enabled;localStorage.sound=enabled?'yes':'no';soundLabel();if(enabled)unlock();else ctx?.suspend();music()}
window.fx=(id,pitch=1)=>{
 if(!enabled||!ctx||paused||document.hidden||turn.open)return
 if(id===2)id=[2,26,27][impact++%3]
 if(!samples[id])return
 let t=ctx.currentTime,voice=id>=28&&id<=34||id>=61&&id<=63
 if(voice&&localStorage.voice==='no')return
 if(![2,26,27,35,36].includes(id)&&t<(timers[id]||0))return
 timers[id]=t+(id===45?.8:.04)
 const s=ctx.createBufferSource(),g=ctx.createGain()
 s.buffer=samples[id];s.playbackRate.value=pitch;g.gain.value=voice?.71:id===35?.3:id===12||id===13?.24:.46
 s.connect(g).connect(ctx.destination)
 if(voice){t=Math.max(t,voiceEnd);voiceEnd=t+s.buffer.duration+.12}
 if(id>=64){
  if(trickSound)trickSound.stop()
  trickSound=s;g.gain.value=.36
  s.onended=()=>{if(trickSound===s)trickSound=null}
 }
 if(id===10)wind=s
 s.start(t)
}
let loadingCourt=false,lastPlayed=null,resultsOpen=false,playedAt=0
function viewAs(next){
 // Keep the randomly selected court for the results and replay. Restore the
 // last manual choice only when leaving the match screens.
 if((next==='menu'||next==='setup')&&live.returnTo&&!live.queue){
  court=live.returnTo.court;hero=live.returnTo.hero;live.returnTo=null
 }
 if(emoteStudio&&next!==view)exitEmotes()
 if(rise&&next!==view)dismissLevel()
 if(next!=='end')matchRise=null
 if(heroLesson&&next!=='setup')closeLesson()
 if(showcase&&next!=='setup')hideGallery()
 if(view==='game'&&next!=='game'&&!editing)stopInputs()
 if(view!==next)roomEpoch++
 if((view==='home')!==(next==='home'))landscapeLock(next!=='home')
 view=next;document.body.dataset.view=next
 queueMicrotask(showInvitation)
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
 if(dirtySave){dirtySave=false;tip(Words.t('Could not read the previous save. A backup was kept.'))}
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
  if(tour){const route=tourRoute()[0];court=route[0];hero=route[2]}
  const choice={h:hero,court,kind,level:tour?tourStage:-1,team:clamp(+localStorage.size||3,1,5)}
  await loadCourt(court)
  if(request!==roomEpoch||originalTab!==tab||live.active||court!==choice.court||hero!==choice.h||kind!==choice.kind)return
  stopInputs()
  localStorage.hero=hero;localStorage.court=court
  lastPlayed=choice
  botLevel(offlineDifficulty())
  if(!startEvent(hero,choice.team,court,aimGain(),kind,choice.level,localStorage.lab==='yes',playerName()))throw Error('Finish the previous stage first.')
  enterGame()
 }catch(e){
  if(request===roomEpoch){showRoom();tip(Words.t('Could not start. ')+e.message)}
 }finally{
  loadingCourt=false
  if(view==='setup'&&go?.isConnected&&go.disabled)openSheet()
 }
}
// Use one timeline for browser paint callbacks and the live seat timer. Long
// frames no longer postpone every input until the next requestAnimationFrame.
// A background tab resumes from current time without replaying held movement.
function seatTick(q){
 if(q!==live.queue||!live.slot)return
 const now=performance.now()
 if(document.hidden||view!=='game'||!running||editing){q.stepAt=now;return}
 const due=Math.floor((now-q.stepAt)*.12)
 if(due<1)return
 const steps=Math.min(due,4)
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
 frame(0);viewAs('game');placePads();last=performance.now()
 earnedEffects=live.queue?.guest||live.queue?.spectator?null:playerBook(actors[0]?.h??hero)
 const q=live.queue
 if(q&&live.slot){
  clearInterval(q.inputTimer)
  q.stepAt=last
  q.inputTimer=setInterval(()=>seatTick(q),8)
 }
 render(0);overlay()
}
function reportBalances(){
 const b=playerBook()
 $('#resultWallet').innerHTML=[['trophy',b.cups],['coin',b.coins],['diamond',b.gems]].map(([id,n])=>
  '<span>'+symbol(id)+'<b>'+n.toLocaleString('en-US')+'</b></span>').join('')
}
function showPayout(){
 if(view!=='end'||paused||round.next)return
 const payout=$('#payout')
 reportBalances()
 if(guestResult){payout.textContent=Words.t('GUEST MATCH   /   UNRANKED');return}
 if(follow.finished){payout.textContent=Words.t('WATCHED   /   ')+follow.finished;return}
 if(isUltTest()){payout.textContent=Words.t('ULT LAB   /   NO REWARDS');return}
 const progress=(account)=>{
  const h=actors[0].h,b=playerBook(h)
  const meter=document.createElement('div'),max=!b.xpTarget,gain=account.xpEarned||0
  meter.className='resultXP'
  meter.style.setProperty('--total',(max?100:100*b.xp/b.xpTarget)+'%')
  meter.style.setProperty('--prior',(max?100:100*Math.max(0,b.xp-gain)/b.xpTarget)+'%')
  meter.innerHTML='<span>'+heroes[h]+Words.t(' \u00a0 LV ')+b.level+'</span><span>'+(max?'MAX':b.xp+' / '+b.xpTarget+Words.t(' XP'))+'</span><strong>'+(gain&&account.levelFrom>0&&b.level>account.levelFrom?Words.t('LEVEL UP \u00a0 '):'')+(max&&!gain?'':'+'+gain+Words.t(' XP'))+'</strong><i></i>'
  const summary=document.createElement('div')
  summary.append(...payout.childNodes)
  payout.append(meter,summary)
 }
 const extras=(bags,gems)=>(bags?'    +'+bags+(bags===1?Words.t(' BAG'):Words.t(' BAGS')):'')+(gems?'    +'+gems+(gems===1?Words.t(' DIAMOND'):Words.t(' DIAMONDS')):'')
 if(live.active){
  const a=live.account
  if(!live.lastMatch||a?.match!==live.lastMatch){payout.textContent='Waiting for the referee\u2026';return}
  const label=live.kind==='ranked'?cap(a.tier)+'  '+a.trophies+'  '+(a.gain>0?'+':'')+a.gain:cap(live.kind)
  payout.textContent=label+'   /   +'+a.earned+Words.t(' GOLD')+extras(a.bags,a.gemsGained)
  moneyWords(payout);progress(a);return
 }
 const b=playerBook(actors[0].h)
 payout.textContent=(round.stage>=0?[1,2,4].map(bit=>round.stars&bit?'★':'☆').join('')+'     ':'')+
  '+'+b.earned+Words.t(' GOLD    ')+(b.gain>=0?'+':'')+b.gain+Words.t(' TROPHIES')+extras(b.bonus,b.gemsGained)+(b.streak>=2?'    '+b.streak+Words.t(' STRAIGHT'):'')
 moneyWords(payout);progress(b)
}
function showResults(rewatch=false){
 const resultCourt=court
 if(follow.active)endViewing(true)
 const wasOnline=!!live.queue
 if(!rewatch)guestResult=!!live.queue?.guest
 $('#bestMoment').hidden=paused||round.next||!!follow.finished||!round.complete
 if(!rewatch&&!$('#bestMoment').hidden)saveFilm()
 if(wasOnline){leaveQueue();if($('#question').open)$('#question').close('cancel')}
 if(!paused&&!round.next&&!live.active&&!rewatch)saveLocal()
 const s=status,k=round
 running=false;resultsOpen=true;viewAs('end')
 const title=paused?Words.t('TIME OUT'):k.next?Words.t('ROUND ')+(k.blue+k.red+Number(!s.won)):s.won>0?Words.t('VICTORY'):s.won<0?Words.t('DEFEATED'):Words.t('DRAW')
 const announce=!paused&&!k.next&&!rewatch&&s.won!==0
 matchRise=!guestResult&&!paused&&!k.next&&!rewatch&&!follow.finished&&!isUltTest()?
  {h:actors[0].h,delay:announce&&!reduced.matches?3120:450,id:live.lastMatch}:null
 $('#end').classList.toggle('celebrate',announce)
 $('#end').classList.toggle('loss',s.won<0)
 $('#end').classList.toggle('paused',paused)
 $('#outcome strong').textContent=title
 $('#outcome small').textContent=cap(venues[resultCourt])+'   /   '+(soloMode(k.kind)?Words.t('SOLO'):actors.length/2+'v'+actors.length/2)
 $('#result').textContent=title
 $('#again').textContent=paused?Words.t('RESUME'):k.next?Words.t('NEXT ROUND'):Words.t('PLAY AGAIN')
 $('#again').hidden=!!follow.finished
 $('#exit').textContent=Words.t('RETURN TO MAIN MENU')
 $('#backLobby').textContent=follow.finished?Words.t('RETURN TO FRIENDS'):Words.t('RETURN TO LOBBY')
 $('#backLobby').hidden=paused||k.next
 $('#payout').textContent='';$('#resultWallet').replaceChildren()
 $('#end').classList.toggle('series',!!k.next)
 $('#roundInfo').replaceChildren();$('#stats').replaceChildren()
 if(paused){$('#roundInfo').textContent=matchMedia('(pointer:fine)').matches?Words.t('WASD move   /   Shift dash   /   E pick up or drop   /   Left drag aim   /   Right click catch   /   Q skill   /   R ultimate'):Words.t('Swipe on the right to dash.');return}
 if(k.next){
  if(k.kind===19){
   $('#roundInfo').innerHTML=('<strong>'+Words.html('DRAFT')+'   ')+k.blue+' - '+k.red+('</strong><label>'+Words.html('PERK')+'<select id="roundStyle">')+arcade.choices.split('|').map((name,id)=>option(id,name,false)).join('')+'</select></label>'
   return
  }
  $('#roundInfo').innerHTML=('<strong>'+Words.html('SERIES')+'   ')+k.blue+' – '+k.red+('</strong><label>'+Words.html('STYLE')+'<select id="roundStyle">')+catalog('style').map(([id,name,,can])=>option(id,name,!can)).join('')+'</select></label>'
  $('#roundStyle').value=playerBook().style
 }else{
  const star=actors[k.mvp]
  const size=soloMode(k.kind)?Words.t('SOLO'):actors.length/2+'v'+actors.length/2
  $('#roundInfo').textContent=[cap(venues[resultCourt]),size,cap(modes[k.kind][1]),Math.ceil(k.now)+'s'].join('   /   ')
  posePreview={h:star.h,gear:star.gear,skin:star.skin,honors:star.honors,podium:true,
   veteran:k.mvp===0&&s.won>0&&!rewatch&&!follow.finished&&!guestResult&&playerBook().victorySpin}
 }
 for(let side=0;side<2;side++){
  const table=document.createElement('table')
  const heading=soloMode(k.kind)?Words.t('PLAYERS'):side?Words.t('RIVALS'):follow.finished?Words.t('WATCHING'):Words.t('YOUR TEAM')
  table.innerHTML='<thead><tr><th>'+heading+'</th>'+(k.kind===13?('<th>'+Words.html('KILLS')+'</th><th>K/D</th><th>'+Words.html('DEATHS')+'</th>'):('<th>'+Words.html('HITS')+'</th><th>'+Words.html('OUTS')+'</th><th>'+Words.html('FALLS')+'</th>'))+('<th>'+Words.html('CATCH')+'</th></tr></thead>')
  const body=table.createTBody(),size=actors.length/2
  for(const a of actors.slice(side*size,(side+1)*size)){
   const tr=body.insertRow(),mvp=a.id===k.mvp&&!k.next
   tr.classList.toggle('me',a.id===0)
   tr.classList.toggle('mvp',mvp)
   tr.innerHTML='<td><strong>'+heroes[a.h]+(mvp?Words.t(' \u00a0 MVP'):'')+'</strong><small>'+safe(a.name)+'</small></td>'+
    [a.hits,k.kind===13?(a.hits/Math.max(1,a.falls)).toFixed(2):a.outs,a.falls,a.catches].map(v=>'<td>'+v+'</td>').join('')
   if(avatars[a.h]){
    const head=document.createElement('canvas');head.width=head.height=96;head.className='statsPortrait'
    head.style.setProperty('--trim',mvp?'var(--gold)':crests[a.crest]||frameTints[a.frame]||'var(--aqua)')
    head.getContext('2d').drawImage(avatars[a.h],0,0)
    tr.cells[0].prepend(head)
   }
  }
  $('#stats').append(table)
 }
 showPayout()
 frontTime=0;playedAt=performance.now()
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
  try{await loadCourt(next)}catch{tip(Words.t('Court unavailable'));return}
  if(!archive.open||!trigger?.isConnected||retryOrigin||matchInfo(index)!==record)return
 }
 if(!retryFilmAt(fromFilm?-1:index)){tip(Words.t('Recording unavailable'));return}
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
 clock.textContent=t<0?Words.t('READY    ')+(-t):Words.t('RETRY   /   ')+t+'s'
 if(t<0)textOf('#count',String(-t))
 if(!t&&!paused)pauseMoment(true)
}
function pauseMoment(done){
 stopInputs();running=false;paused=true
 $('#momentTitle').textContent=done?Words.t('MOMENT COMPLETE'):Words.t('PRACTICE PAUSED')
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
async function pauseGame(){
 if(drill)return pauseDrill()
 if(retryOrigin){
  if(!paused)pauseMoment(false)
  else if(momentStatus())resumeMoment(false)
  else exitMoment()
  return
 }
 if(view!=='game'||editing||round.mode!==1&&!(round.mode===8&&(live.queue||follow.active)))return
 if(follow.active)return endViewing()
 if(live.queue){
  const match=live.queue
  stopInputs()
  if(await ask(Words.t('LEAVE MATCH'),match.ranked?Words.t('Leaving counts as a loss.'):Words.t('Give up your seat and return home.'),Words.t('LEAVE MATCH'))&&live.queue===match){
   // Remove the active match before moving browser history. Otherwise a
   // hardware Back guard would pause the released seat as if it were local.
   leaveQueue(true);stopInputs();showMenu()
   if(history.state?.ballOut==='room')history.back()
  }
  return
 }
 stopInputs();paused=true;showResults()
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
function resultsEvents(){
 $('#momentResume').onclick=()=>resumeMoment(false)
 $('#momentAgain').onclick=()=>resumeMoment(true)
 $('#momentExit').onclick=exitMoment
 $('#momentMenu').oncancel=e=>{e.preventDefault();pauseGame()}
 $('#bestMoment').onclick=()=>filmControl(1)
 $('#filmRate').onclick=()=>{rate=rate===1?2:rate===2?.5:1;filmControl(7,rate);$('#filmRate').textContent=rate+'x'}
 $('#watchBar').onclick=()=>endViewing()
 $('#exit').onclick=()=>{follow.finished='';backToMenu()}
 $('#backLobby').onclick=()=>postGame(false)
 $('#again').onclick=()=>{
  if(paused){paused=false;last=performance.now();running=true;resultsOpen=false;viewAs('game');return}
  if(round.next){
   if(round.kind===19)draftPick(+$('#roundStyle').value);else operate('style',hero,+$('#roundStyle').value);saveLocal();nextRound();enterGame();return
  }
  if(guestResult){showRoom('match',false);return findGuest()}
  if(live.active)return postGame(true)
  if(round.stage>=0){tourStage=round.stage;return begin(true)}
  begin()
 }
}
function postGame(again){
 if(guestResult)return showRoom()
 if(follow.finished){follow.finished='';showRoom('match',false);openFriends();return}
 if(!live.active)return showRoom(round.stage>=0?'tour':'match')
 if(live.previousParty){
  if(hall.edition<94||!sendLobby('returnParty',{id:live.previousParty,hero,again})){
   connectLobby()
   const button=$(again?'#again':'#backLobby')
   button.textContent='RECONNECTING'
   setTimeout(()=>{if(button.textContent==='RECONNECTING')button.textContent=again?Words.t('PLAY AGAIN'):Words.t('RETURN TO LOBBY')},1800)
   return
  }
  hall.expect=true
  showRoom('match',false)
 }else{
  showRoom('match',!again)
  if(again)findMatch()
 }
}
function loop(t){
 const dt=clamp((t-last)/1000,0,.1);last=t
 // Live rooms keep receiving authoritative time. Practice and replays wait for landscape.
 if(loaded&&!document.hidden&&(!turn.open||view==='game'&&live.queue)&&(view!=='home'||scrollY<innerHeight)){
  if(showcase&&t>=marketMinute){
   marketMinute=t+1000
   const clock=gallery.querySelector('[data-rotation]')
   if(clock)clock.textContent=rotationClock().label
  }
  if(view==='setup'&&tab==='store'&&shopMode==='shelf')tickShelf(t)
  if(matchRise)checkMatchLevel(t)
  if(emoteStudio){drawEmotes(t);render(reduced.matches?0:dt)}
  else if(rise){paintTicket(t);render(reduced.matches?0:dt)}
  else if(view==='game'&&running&&!editing){
   if(follow.active&&Date.now()-follow.last>12000){endViewing(false,Words.t('Viewing interrupted.'));requestAnimationFrame(loop);return}
   let steps=0
   if(live.queue?.inputTimer!=null)seatTick(live.queue)
   else{
    if(keys.size)keyboard(dt)
    stepTime+=dt*120;steps=Math.floor(stepTime);stepTime-=steps
   }
   guide.length=balls.length=0
   frame(videoPrompt?0:steps);music();render(dt);overlay()
   if(!drill&&!retryOrigin&&!live.queue&&reviveCost())continueTour(reviveCost())
   if(drill)paintDrill()
   else if(retryOrigin)paintMoment()
   else if(status.over||round.next)showResults()
  }else if(view==='end'){
   if(!paused&&!round.next&&!reduced.matches&&t-playedAt<3100)render(dt)
  }else if(!editing){
   render(reduced.matches&&!heroLesson?0:dt);$('#stage').classList.add('live')
  }else pen.clearRect(0,0,effects.width,effects.height)
 }
 requestAnimationFrame(loop)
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
 dialog.innerHTML=('<header><button>'+Words.html('BACK')+'</button><span>'+Words.html('MATCH HISTORY')+'<small>')+(filmLocalOnly?Words.t('Session only'):Words.t('Last 5 on this device'))+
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
  select.add(new Option([Words.t('ALL HEROES'),Words.t('ALL MODES'),Words.t('ALL OUTCOMES')][n],''))
  for(const value of [...new Set(rows.map(get))].sort((a,b)=>a-b))if(value!==null)select.add(new Option(label(value),value))
  select.value=prior[n]||''
  if(select.selectedIndex<0)select.selectedIndex=0
  form.insertBefore(select,form.lastChild)
  return {select,get}
 })
 const buttons=rows.map((row,i)=>{
  const button=document.createElement('button')
  const [stamp,mode,venue,team,result,mvp]=row,hero=row[11]
  const seconds=Math.floor((row[10]-1)/20),duration=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  const state=!stamp?Words.t('PLAY'):result>0?Words.t('WIN'):result<0?Words.t('LOSS'):Words.t('DRAW')
  button.innerHTML='<span class="recordMark" data-state="'+state+'">'+modeMark(mode)+state+'</span>'+
   '<span class="recordHero"><span class="headshot" data-portrait="'+hero+'"></span>'+heroes[hero]+'</span>'+
   '<span>'+cap(modes[mode][1])+' &nbsp; '+team+'v'+team+'<small>'+cap(venues[venue])+'</small><small></small></span>'
  const time=button.querySelector('small:last-child')
  time.textContent=(stamp?new Date(stamp).toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'})+'   /   ':'')+duration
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
    ('<footer><button data-film>'+Words.html('BEST PLAY')+'</button><button id="retryRecord" title="'+Words.html('Take control before the best play')+'">'+Words.html('RETRY MOMENT')+'</button><button data-film>'+Words.html('FULL MATCH')+'</button></footer>')
   mountPortraits(panel)
   $('#retryRecord').onclick=()=>retryMoment(false,i)
   panel.querySelectorAll('[data-film]').forEach((b,n)=>b.onclick=async()=>{
    b.disabled=true
    try{
     await loadCourt(row[2])
     if(!dialog.open||!b.isConnected)return
     if(!viewFilm(i,n===0))throw Error()
     dialog.close();filmTab=tab;filmIndex=i;filmCourt=court;court=row[2];fromArchive=true;resetRate();enterGame()
    }catch{b.textContent=Words.t('RETRY')}finally{b.disabled=false}
   })
  }
  return button
 })
 function filter(){
  for(const {select} of filters)select.classList.toggle('active',select.value!=='')
  list.replaceChildren(...buttons.filter((button,i)=>filters.every(({select,get})=>select.value===''||get(rows[i])===+select.value)))
  if(!list.childElementCount){
   panel.textContent=rows.length?Words.t('No matches found. Clear the filters to see recent matches.'):Words.t('Complete a match to unlock replays.')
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
 localInit();roomEvents();bindControls();resultsEvents()
 hero=clamp(Math.floor(+localStorage.hero||0),0,6);if(localStorage.hero==null)hero=1
 court=clamp(Math.floor(+localStorage.court||0),0,8)
 choose(0)
 for(const n of [-1,1])$(n<0?'.select .prev':'.select .next').onclick=()=>choose(n)
 bindMenu()
 document.onvisibilitychange=()=>{
  if(live.queue)live.queue.stepAt=performance.now()
  if(document.hidden){
   if(view==='game'&&!editing){
    stopInputs()
    if(!live.queue&&round.mode===1)pauseGame()
   }
   ctx?.suspend()
  }else{last=performance.now();if(enabled)ctx?.resume()}
  music()
 }
}
const drills={
 Throw:[
 ['throw',Words.t('Pick up and throw'),Words.t('At GO, run to your dashed line and tap Pick Up (E) near a gold ball. Hold Throw or the left mouse button, aim and release. Space and arrow keys also work. Pull down or press X to cancel. You cannot move or catch while charging.')],
 ['dodge',Words.t('Swipe to dodge'),Words.t('Start in open space on the right. Flick in any direction to dodge, even across your run. Shift uses your current movement. The two marks by your feet light up when ready.')],
 ['curve',Words.t('Bend a throw'),Words.t('Hold Throw and aim first. Move the left stick sideways (A or D) to bend the flight around a defender. Release the left stick to straighten the shot. Equip Curve on any character for more bend.')]],
 Catch:[
 ['catch',Words.t('Time a catch'),Words.t('Hands full? Tap Drop (E) first. Catch replaces Throw immediately. Tap Catch, right-click or press C when the ring turns green. An early tap locks you out briefly.')],
 ['super',Words.t('Catch a super shot'),Words.t('A fully charged shot pierces players. Catch it before its first hit to slide back behind a shield. During recoil, incoming shots bounce off and can hit either team, including your teammates. Later catches stop the ball without the shield.')]],
 Abilities:[
 ['skip',Words.t('Kai / Sling'),Words.t('With a ball in hand, tap Sling (Q) before charging. Reach full power in 12% less time and throw a fast line drive.')],
 ['curve',Words.t('Zoe / Curve'),Words.t('Curve adds extra reach on any character. Hold Throw (Space) and steer the left stick sideways (A or D). No skill button needed.')],
 ['decoy',Words.t('Rin / Decoy'),Words.t('Tap Decoy (Q), charge and release. A second ball bends the opposite way to distract defenders. Only the real ball can hit.')],
 ['boost',Words.t('Max / Boost'),Words.t('Tap Boost (Q) before throwing for a fast shot. Charge it all the way if you also want to pierce.')],
 ['parry',Words.t('Luna / Parry'),Words.t('Tap Parry (Q) just before impact. Shots bounce off while the ring is active. Watch the cooldown before trying again.')],
 ['dash',Words.t('Leo / Dash'),Words.t('Swipe across open space on the right or press Shift while moving. With Dash equipped, a ready dash travels farther. You still have to clear the shot.')],
 ['phase',Words.t('Flux / Switch'),Words.t('Tap Switch (Q) for an S-curve with 8% less charge time. Use the left stick to reverse its first bend. Cover still blocks the ball.')],
 ['ultimate',Words.t('Charge an ultimate'),Words.t('Take down an opponent with a throw or catch a ball to fill one slot. At full charge swipe up from your ability or press R. With Curve or Dash, tap ULT. Luna reflects one shot per ally for 15 seconds. Hit Luna to break all shields.')]],
 'Play as the ball':[
 ['roll',Words.t('Run home'),Words.t('Use the left stick (WASD). On enemy ground your first view faces home. The view stays fixed even after you stop. A new landing sets the next view. Tap your ball move (Q) to help the team. Change it in Edit Hero under Ball.')],
 ['push',Words.t('Push another player'),Words.t('Run into the back or side of a player in ball form. Keep pressing forward to move them away from a pickup. If they push against you, the two pushes can cancel out.')],
 ['out',Words.t('Escape a pickup'),Words.t('An opponent who picks you up or catches you in flight takes you out permanently. Keep moving. If you are out, tap the sides of the spectator bar or press Tab.')],
 ['rescue',Words.t('Get back in play'),Words.t('When a teammate carries you, tap Throw (F) to request a launch. On a normal allied throw, steer with the left stick or A and D. Center to stop steering. Hit a rival to turn back into a player.')],
 ['extra',Words.t('Win in overtime'),Words.t('After four minutes, tied teams get one extra minute if standing players, balls and eliminations match. Shots fly 10% faster. The first hit or elimination wins. If nobody scores, the match ends in a draw.')]],
 Reactions:[
 ['dance',Words.t('Equip a dance'),Words.t('Open Locker Room and choose Emotes & Dances. Pick a dance, choose a numbered slot and confirm. All five slots can be dances. Stand still, hold Emote, drag and release. On a keyboard, hold F and press 1-5.')],
 ['tricks',Words.t('Ball tricks'),Words.t('See each move in Ball Tricks. Big Cheer is free. While on the ground in ball form, hold Tricks, drag to a move and release. Hold G and press 1-5 on a keyboard. Call (F) stays separate.')]]
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clip=$('#example')
function lesson(group,index){
 const [file,label,copy]=drills[group][index]
 $('#lesson').textContent=copy
 all('.chapters button').forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
 clip.setAttribute('aria-label',label)
 clip.src='lessons/'+file+'.mp4?v=0941'
 clip.poster='lessons/'+file+'.webp?v=0941'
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
 },{once:true})
 sw.register('./sw.js',{updateViaCache:'none'}).catch(console.warn)
}
