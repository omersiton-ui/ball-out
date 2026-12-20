/* The browser transports inputs only. The referee validates account actions, supplies
   the shared rosters and simulates every hit. Local progression never goes upstream. */
const live={
 app:null,auth:null,db:null,user:null,account:null,referee:null,leaders:[],active:false,
 delta:0,ready:false,loading:false,busy:false,inflight:false,queue:null,slot:null,
 watching:[],playing:[],kind:'casual',group:'',error:'',generation:0,attempt:0,lastCommand:0
}
const fresh=()=>!!live.familyId||!!live.user&&live.ready&&live.referee?.version===4&&Math.abs(Date.now()+live.delta-live.referee.stamp)<35000
const stamp=()=>firebase.database.ServerValue.TIMESTAMP
const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
const roomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')
const giveTime=ms=>new Promise(ok=>setTimeout(ok,ms))
function loadSDK(part){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='firebase-'+part+'-compat.js?v=0941'
  script.onload=resolve;script.onerror=reject
  document.head.append(script)
 })
}
function watch(path,callback,subscriptions=live.watching,fail=()=>{}){
 const generation=live.generation,ref=live.db.ref(path),fn=ref.on('value',s=>{if(generation===live.generation)callback(s.val())},e=>{if(generation===live.generation)fail(e)})
 subscriptions.push(()=>ref.off('value',fn))
}
function detach(list){for(const off of list.splice(0))off()}
function onlineNote(){
 if(live.error)return live.error
 if(live.loading)return Words.t('Connecting to Ball Out Live…')
 if(!live.user)return Words.format('Playing as {0} on first sign-in. Change your name in My Profile.',playerName())
 if(!live.ready)return Words.t('Connecting…')
 if(live.referee?.version&&live.referee.version!==4)return Words.t('Game update available. Reload this page.')
 if(!fresh())return Words.t('Waiting for the referee. Practice is available.')
 if(live.busy&&!live.pending?.preview||!live.account?.inventory)return Words.t('Syncing your locker…')
 return live.account.name+Words.t('   /   Season ')+live.account.season+'   /   '+(live.account.tier||rankFor(live.account.trophies).name||Words.t('Unranked'))
}
function matchUnavailable(){return !loaded||!fresh()||!live.account?.inventory||live.busy||live.kind==='ranked'&&(!hall.ready||!hall.autoRanked)}
function liveChanged(force=false){
 if(hall.invites.length)queueMicrotask(showInvitation)
 if(view==='menu'){if(force)refreshMenu();return}
 if(!live.active||view!=='setup')return
 if(force&&(!document.activeElement?.matches('input,select')||!$('#login')&&document.activeElement?.id!=='group'&&document.activeElement?.id!=='nickname')&&!live.queue)openSheet(tab)
 const el=document.querySelector('#connection')
 if(el){el.textContent=onlineNote();el.classList.toggle('online',fresh())}
 const go=document.querySelector('#find')
 if(go)go.disabled=matchUnavailable()
 if(live.account?.inventory)updateWallet()
 if(tab==='team'&&!hall.room)draft.request()
}
function ensureLocker(){
 if(!fresh()||live.busy||live.queue||live.account?.inventory||live.inflight)return
 liveAction('sync',0).then(()=>liveChanged(true)).catch(e=>{live.error=e.message;liveChanged()})
}
async function initLive(){
 if(!accountAllowed()||live.familyId)return
 if(live.app||live.loading)return
 live.loading=true;live.error=''
 try{
  const config=await fetch('court-config.json?v=0941',{cache:'no-store'}).then(r=>r.json())
  if(!config.databaseURL)throw Error('Online is unavailable in this build.')
  if(!globalThis.firebase)await loadSDK('app')
  await Promise.all(['auth','database'].map(part=>firebase[part]?null:loadSDK(part)))
  live.app=firebase.initializeApp(config,'court')
  live.auth=live.app.auth();live.db=live.app.database()
  live.auth.onAuthStateChanged(user=>{
   if(live.familyId){if(user)live.auth.signOut();return}
   if(live.pending?.preview)clearUpgrade()
   live.pending=null;live.lastCommand=0
   live.generation++;stopSocial()
   detach(live.watching);leaveQueue()
   live.user=user;live.account=live.referee=null;live.leaders=[];live.ready=false
   live.busy=live.inflight=live.loading=false;live.error=''
   if(user){
    connectLobby()
    const generation=live.generation
    const refresh=()=>{liveChanged();if(generation===live.generation)ensureLocker()}
    watch('.info/serverTimeOffset',x=>{live.delta=x||0;refresh()})
    watch('.info/connected',x=>{live.ready=!!x;refresh()})
    watch('referee',x=>{
     const old=picks()
     live.referee=x
     const now=picks()
     if(casualEvent&&casualEvent!==playground&&casualEvent!==deathmatch&&casualEvent!==lastChance&&casualEvent!==now.rotation&&casualEvent!==now.favorite&&!live.queue){
      casualEvent=0
      if(view==='setup'&&live.active&&tab==='match')tip(Words.t('Events changed. Choose a mode.'))
     }
     refresh()
     if(old.rotation!==now.rotation||old.favorite!==now.favorite||old.popular!==now.popular)liveChanged(true)
    })
    watch('leaders',x=>{live.leaders=x?Object.values(x):[];if(tab==='leaders')liveChanged(true)})
    watch('accounts/'+user.uid,x=>{
     if(!x||generation!==live.generation||(x.revision||0)<(live.account?.revision||0))return
     if(x.inventory97||x.inventory95||x.inventory94)x.inventory=x.inventory97||x.inventory95||x.inventory94
     if((live.account?.inventory&&(!x.inventory||!safeUpdate(x.inventory)))||(x.inventory&&!restore(x.inventory,0,true))){live.error=Words.t('Update the game to sync this locker.');liveChanged();return}
     const first=!live.account?.inventory,rev=live.account?.revision
     if(live.pending?.preview&&x.revision>live.pending.revision)clearUpgrade()
     live.account=x
     if(first&&view==='setup'&&live.active&&tab==='match'&&entryPage!=='match'&&!live.queue){
      if(entryPage==='bag'&&!playerBook().bags&&!playerBook().pending)entryPage='missions'
      openSheet(entryPage)
     }
     if(first||rev!==x.revision)liveChanged(!live.busy&&first)
     if(view==='menu')refreshMenu()
     socialReady()
     if(view==='end'&&x.match===live.lastMatch)showPayout()
    })
    watch('responses/'+user.uid,x=>{if(x?.nonce&&live.pending?.nonce===x.nonce)live.pending.reply=x})
   }
   if(user&&view==='menu'&&entry.open){hall.menuOnline=true;finishWelcome()}
   else if(user&&view==='setup'&&$('#login')&&localStorage.tutorialSeen!=='yes'){hall.menuOnline=true;backToMenu()}
   liveChanged(true);if(view==='setup'&&user&&$('#login'))openSheet(tab)
  })
 }catch{
  live.error=Words.t('Cannot reach Ball Out Live. Check the connection and retry.')
  live.loading=false;liveChanged(true)
 }
}
async function signIn(event){
 event.preventDefault()
 if(live.inflight||!live.auth)return
 const form=event.currentTarget,create=event.submitter?.value==='new'
 const mail=form.elements.email.value.trim(),pass=form.elements.password.value
 if(!form.elements.email.validity.valid||!mail||pass.length<(create?8:6)){
  live.error=!form.elements.email.validity.valid||!mail?Words.t('Enter a valid email address.'):create?Words.t('Use at least 8 characters.'):Words.t('Check your password.')
  liveChanged()
  const first=!form.elements.email.validity.valid||!mail?form.elements.email:form.elements.password
  first.focus();return
 }
 live.inflight=true;live.error=create?Words.t('Creating account…'):Words.t('Signing in…');liveChanged()
 try{
  await (create?live.auth.createUserWithEmailAndPassword(mail,pass):live.auth.signInWithEmailAndPassword(mail,pass))
  form.reset()
 }catch(e){
  live.error=({'auth/email-already-in-use':Words.t('This email already has an account. Sign in instead.'),
   'auth/weak-password':Words.t('Use a longer password with at least six characters.'),
   'auth/too-many-requests':Words.t('Too many attempts. Try again later.'),
   'auth/network-request-failed':Words.t('Cannot connect. Check your connection.')})[e.code]||
    (create?Words.t('Check your email and password and try again.'):Words.t('Email or password did not match.'))
 }finally{live.inflight=false;liveChanged();ensureLocker()}
}
async function signOut(){
 if(live.busy||live.queue)return
 await live.auth?.signOut()
 stopSocial();detach(live.watching);live.generation++
 live.user=live.account=live.referee=live.pending=null;live.leaders=[];live.ready=false
 tab='match';liveChanged(true)
}
async function liveAction(command,item,person=hero,paint=null,receipt=null){
 if(live.familyId)return families.update(command,item,person,receipt)
 if(live.queue||live.busy||!fresh()||!live.user)throw Error('Wait for the locker to connect.')
 const uid=live.user.uid,nonce=receipt||randomKey(),generation=live.generation,revision=live.account?.revision||0
 const job=live.pending={nonce};live.busy=true;live.error=''
 try{
  if(paint&&live.account?.inventory&&previewUpgrade(command,person,item)){
   job.preview=true;job.revision=revision;paint()
  }
  liveChanged()
  const wait=(job.preview?310:1050)-(performance.now()-live.lastCommand)
  if(live.lastCommand&&wait>0)await giveTime(wait)
  if(generation!==live.generation||!fresh())throw Error('Connection interrupted.')
  const until=Date.now()+(['receipt','take'].includes(command)?8000:28000)
  live.lastCommand=performance.now()
  const path=live.db.ref('actions/'+uid)
  if(job.preview&&live.account?.revision!==revision)throw Error("Locker changed. Check your upgrade.")
  // Firebase can leave set() pending indefinitely if the socket drops.
  // Wait for the nonce-matched referee response and inventory revision.
  path.set({nonce,nick:playerName(),command,hero:person,item,revision,stamp:stamp()})
   .catch(()=>{job.failed=true})
  while(generation===live.generation&&Date.now()<until){
   if(job.failed)throw Error('Could not submit. Please try again.')
   const a=job.reply
   if(a&&(!a.ok||live.account?.revision>=a.revision)){
    if(!a.ok)throw Error(a.note||'Locker changed. Try again.')
    return true
   }
   await giveTime(60)
  }
  throw Error('No reply. Check the locker before retrying.')
 }finally{
  if(live.pending===job){if(job.preview)clearUpgrade();live.pending=null;live.busy=false;liveChanged()}
 }
}
// Account-free Quick Play. The only app data sent is team size, hero and match inputs.
let guestOnline=true,guestResult=false
function guestMode(){return !!ageBand&&!accountAllowed()&&guestOnline}
function findGuest(){
 if(!loaded||awardActive||live.queue||!guestMode()||view!=='setup'||tab!=='match')return
 const team=clamp(+localStorage.size||3,1,5)
 const search=live.queue={guest:true,group:'PUBLIC',team,ranked:false,last:Date.now(),court,hero}
 const current=()=>live.queue===search
 const fail=message=>{if(current()&&!search.done)onlineLost(message)}
 live.error='';live.lastMatch=null;openSheet('match');music()
 search.watchdog=setInterval(()=>{
  if(Date.now()-search.last>(live.slot?12000:100000))fail(Words.t('No match found. Try again.'))
 },1000)
 function connectGuest(version){
 let ws
 try{ws=search.guestSocket=new WebSocket(lobbyURL)}catch{return fail(Words.t('Cannot connect. Try again.'))}
 ws.onopen=()=>{
  if(current())ws.send(JSON.stringify({type:'quick',v:version,team,hero:search.hero,...(version===4?{preset:catalog('runner',search.hero,0,false)[0][0]}:{})}))
 }
 ws.onmessage=async event=>{
  if(!current()||search.done)return
  try{
   const p=JSON.parse(event.data)
   search.last=Date.now()
   if(p.type==='waiting')return liveQueueNote(Words.t('WAITING FOR AN OPPONENT'))
   if(p.type==='timeout')return fail(Words.t('No opponent found. Try again.'))
   if(p.type==='seat'&&!live.slot){
    const setup=receive(atob(p.hello),aimGain(),false)
    if(setup<0)throw Error('version')
    live.slot='guest'
    liveQueueNote(Words.t('OPENING COURT'))
    await loadCourt(setup%100)
    if(!current())return
    court=setup%100;hero=Math.floor(setup/100)%10
    enterGame()
   }else if(p.type==='frame'&&live.slot){
    receive(atob(p.data),aimGain(),false)
    search.done=!!p.final
   }
  }catch{search.done=false;fail(Words.t('Could not load this match. Try again.'))}
 }
 ws.onerror=()=>fail(Words.t('Match disconnected. Try again.'))
 ws.onclose=e=>{
  if(current()&&!search.done&&version>=3&&e.code===4000&&e.reason==='invalid quick play request'){
   if(version===3&&search.hero===6)return fail(Words.t('Server update needed for Flux.'))
   return connectGuest(version-1)
  }
  fail(Words.t('Match disconnected. Try again.'))
 }
 }
 connectGuest(4)
}
function leaveQueue(forfeit=false){
 const prev=live.queue,session=live.slot
 live.attempt++;live.queue=live.slot=null
 detach(live.playing)
 if(prev?.guest){
  clearInterval(prev.watchdog);clearInterval(prev.inputTimer)
  prev.guestSocket?.close()
  court=prev.court;hero=prev.hero
  return
 }
 if(prev){
  if(forfeit&&session){
   // Explicit leave is bound to this authenticated seat. A tab going to
   // sleep or transport failure must never write this marker.
   if(!sendLobby('forfeit',{session,nonce:prev.nonce}))prev.feed.set({session,data:'TEVBVkUh'}).catch(()=>{})
  }
  if(prev.socket)sendLobby("cancel")
  clearInterval(prev.watchdog);clearInterval(prev.inputTimer)
  for(const ref of [prev.wait,prev.feed]){
   if(!forfeit||!session||ref!==prev.feed)ref.remove().catch(()=>{})
   ref.onDisconnect().cancel().catch(()=>{})
  }
 }
}
function onlineLost(message){
 if(!live.queue)return
 leaveQueue();live.error=message
 running=paused=false;stopInputs();viewAs('setup');openSheet('match')
}
function rankedSeats(q){
 const count=clamp(q.found||1,1,q.team*2)
 return Array.from({length:q.team*2},(_,i)=>i<count?'<i class="filled"></i>':'<i></i>').join('')
}
function liveQueueNote(text){
 const label=document.querySelector('#searchLabel')
 if(live.queue?.ranked){
  live.queue.label=text
  const seats=$('#foundPlayers')
  if(seats)seats.innerHTML=rankedSeats(live.queue)
 }
 if(label)label.textContent=text
}
async function findMatch(party=null){
 if(live.familyId)return
 if(!loaded||awardActive||live.queue||!fresh()||live.busy||!live.account?.inventory)return
 unlock()
 const ranked=!party&&live.kind==='ranked',automatic=ranked&&hall.ready&&hall.autoRanked
 if(ranked&&!automatic)return tip(Words.t('Reconnect to the live lobby for Ranked.'))
 const team=ranked?rankedTeam():Number(localStorage.size||3)
 const group=party?.group||(live.kind==='private'?live.group:'PUBLIC')
 if(live.kind==='private'&&!/^[A-HJ-NP-Z2-9]{6}$/.test(group))return tip(Words.t('Enter the six-character code from a friend.'))
 const person=hero,book=playerBook(),uid=live.user.uid
 const event=party?party.event:live.kind==='casual'?casualEvent:0
 const offered=picks()
 if(event&&!party&&(!offersEvents()||event!==offered.rotation&&event!==offered.favorite&&event!==playground&&event!==deathmatch&&event!==lastChance||team===1&&needsTeam(event))){
  return tip(Words.t('Select an available event or Classic.'))
 }
 const nonce=randomKey(),wait=live.db.ref('queue/'+uid),feed=live.db.ref('feed/'+uid)
 live.previousParty=party?.squad||''
 const search=live.queue={party,nonce,wait,feed,group,at:Date.now(),team,event,ranked,automatic,last:Date.now(),pending:0}
 live.error='';live.lastMatch=null;openSheet('match');music()
 const current=()=>live.queue===search
 const error=msg=>{if(current())onlineLost(msg)}
 search.watchdog=setInterval(()=>{
  if(!current())return
  if(search.stream&&Date.now()-search.last>(search.heard?1300:5400))search.relay()
  if(live.slot&&Date.now()-search.last>16000)error(Words.t('Match interrupted. Rejoin from Live.'))
  if(!live.slot&&Date.now()-search.at>190000)error(ranked?Words.t('No ranked opponents found. Try again soon.'):Words.t('No match found. Try a different team size.'))
 },1500)
 try{
  search.note=q=>{
   if(!current()||q?.nonce!==nonce)return
   if(q.exit){error(q.note);return}
   if(automatic&&q.target&&q.target!==team)return
   search.found=Math.min(2*team,Math.max(1,q.count||1))
   if(!live.slot)liveQueueNote(party?q.note:q.note+'   /   '+search.found+Words.t(' OF ')+search.team*2)
  }
  search.seat=async q=>{
   if(!current()||live.slot||q?.nonce!==nonce||!q.session)return
   live.slot=q.session;live.lastMatch=q.session;search.last=Date.now()
   liveQueueNote(Words.t('OPENING COURT'))
   try{
    const setup=receive(atob(q.hello),aimGain(),q.ranked)
    if(setup<0)throw Error('version')
    const venue=setup%100,chosen=Math.floor(setup/100)%10
    const loading=loadCourt(venue)
    let buffered=false
    search.stream=!!(search.socket&&q.stream===1&&hall.ready)
    search.frame=frame=>{
     if(!current()||typeof frame!=='string')return
     search.last=Date.now();search.heard=true
     receive(atob(frame),aimGain(),q.ranked)
     buffered=true
    }
    search.relay=()=>{
     if(!current()||search.listening)return
     search.stream=false;search.listening=true
     if(search.socket&&q.stream===1)sendLobby('relay',{session:q.session,nonce})
     watch('games/'+q.session,search.frame,live.playing,()=>error(Words.t('Match closed. Return to Live to reconnect.')))
    }
    if(!search.stream)search.relay()
    await loading
    if(!current())return
    if(ranked)live.returnTo={court,hero}
    court=venue;hero=chosen
    if(buffered)search.last=Date.now()
    enterGame()
   }catch{error(Words.t('Could not load this match. Retry to rejoin.'))}
  }
  await feed.onDisconnect().remove()
  if(!current())return
  const entry={nonce,nick:live.account?.name||playerName(),hero:person,move:book.move,style:ranked?rankStyle:book.style,team,arena:ranked?0:court,ranked,group,version:4}
  if(hall.ready){
   search.socket=true
   if(automatic)entry.autoRanked=1
   if(event)entry.event=event
   if(party)entry.squad=party.squad
   if(!ranked&&group!=='PUBLIC'&&!party?.versus&&ultLab.active)entry.testCosts=ultLab.code
   if(!sendLobby('queue',{...entry,stream:1,preset:catalog('runner',person,0,false)[0][0]}))throw Error('Lobby unavailable')
  }else{
   if(automatic||event||party||group!=='PUBLIC'&&ultLab.active)throw Error('Lobby unavailable')
   watch('messages/'+uid,search.note,live.playing)
   watch('seats/'+uid,search.seat,live.playing)
   await wait.onDisconnect().remove()
   if(current())await wait.set({...entry,stamp:stamp()})
  }
 }catch{error(Words.t('Matchmaking unavailable. Try again.'))}
}
// When many writes are in flight use the next movement sample. Keep capacity for
// input edges such as Catch and Release. v4 carries a 4-byte header and 9-byte frames.
function actionFrame(text){
 for(let i=8;i<text.length;i+=9)if(text.charCodeAt(i))return true
 return false
}
window.courtPacket=text=>{
 const q=live.queue
 if(!live.slot||!q)return
 if(q.guest){
  const ws=q.guestSocket
  if(ws.readyState===1&&ws.bufferedAmount<8192)ws.send(JSON.stringify({type:'input',data:btoa(text)}))
  return
 }
 if(q.stream){
  if(hall.socket?.bufferedAmount<8192&&sendLobby('input',{nonce:q.nonce,session:live.slot,data:btoa(text)}))return
  q.relay()
 }
 if(!live.ready||q.pending>=16||q.pending>=6&&!actionFrame(text))return
 q.pending++
 q.feed.set({session:live.slot,data:btoa(text)}).catch(()=>{}).finally(()=>{q.pending--})
}
