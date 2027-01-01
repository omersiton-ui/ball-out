/* The browser transports inputs only. The referee validates account actions, supplies
   the shared rosters and simulates every hit. Local progression never goes upstream. */
const live={
 app:null,auth:null,db:null,user:null,account:null,referee:null,leaders:[],active:false,
 delta:0,ready:false,loading:false,busy:false,inflight:false,queue:null,slot:null,
 watching:[],playing:[],rematch:null,kind:'casual',group:'',votes:null,error:'',generation:0,attempt:0,lastCommand:0
}
const oldPreset=189 // what older apps chose for a player who is a ball. The server still asks for it, nobody reads it
const fresh=()=>!!live.familyId||!!live.user&&live.ready&&live.referee?.version===4&&Math.abs(Date.now()+live.delta-live.referee.stamp)<35000
const stamp=()=>firebase.database.ServerValue.TIMESTAMP
const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
const roomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')
const giveTime=ms=>new Promise(ok=>setTimeout(ok,ms))
function loadSDK(part){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='firebase-'+part+'-compat.js?v=0955'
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
 if(live.loading)return Words.t('Connecting…')
 if(!live.user)return $('#login')?'':Words.format('You are {0}. You can change your name in MY PROFILE.',playerName())
 if(!live.ready)return Words.t('Connecting…')
 if(live.referee?.version&&live.referee.version!==4)return Words.t('There is a new version. Load this page again.')
 if(!fresh())return Words.t('No connection yet. You can play with bots.')
 if(live.busy&&!live.pending?.preview||!live.account?.inventory)return Words.t('Loading your things…')
 return barred()||live.account.name+Words.t('   /   Season ')+live.account.season+'   /   '+(live.account.tier||rankFor(live.account.trophies).name||Words.t('Unranked'))
}
function matchUnavailable(){return !loaded||!fresh()||!live.account?.inventory||live.busy||live.kind==='ranked'&&(!hall.ready||!hall.autoRanked)||!!barred()}
/** Why this hero cannot play with others now. Empty: it can. The queue without the lobby takes the first seven. */
function barred(h=hero){
 return h<(hall.ready?hall.heroes:7)?'':hall.ready||hall.blocked?Words.format('{0} cannot play online yet. Choose another hero.',heroes[h]):Words.t('Connecting to the lobby…')
}
// How many heroes the account server keeps. An older one does not say it and refuses every command with a later hero.
const stored=()=>Math.min(heroes.length,(live.familyId?live.account:live.referee)?.heroes||7)
// Whether a command is about its one hero. The others are about the whole account and carry the hero for nothing.
const personal=(command,item)=>!/^(sync|open|take|portrait|title|frame|receipt|dance|danceBuy|ballPass|passTake|showcase|tour|tourRevive|tourVideo|linkPractice)$/.test(command)&&
 !((command==='gear'||command==='shop')&&item>63)&&!(command==='shelf'&&item===127)
function liveChanged(force=false){
 if(hall.invites.length)queueMicrotask(showInvitation)
 if(view==='menu'){if(force)refreshMenu();return}
 if(!live.active||view!=='setup')return
 if(force&&(!document.activeElement?.matches('input,select')||!$('#login')&&document.activeElement?.id!=='group'&&document.activeElement?.id!=='nickname')&&!live.queue)openSheet(tab)
 const el=document.querySelector('#connection')
 if(el){el.textContent=onlineNote();el.classList.toggle('online',fresh()&&!barred())} // online hides the line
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
  const config=await fetch('court-config.json?v=0955',{cache:'no-store'}).then(r=>r.json())
  if(!config.databaseURL)throw Error('There are no online matches in this version.')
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
     live.referee=x;serverHeroes(stored())
     const now=picks()
     if(casualEvent&&casualEvent!==playground&&casualEvent!==deathmatch&&casualEvent!==lastChance&&casualEvent!==now.rotation&&casualEvent!==now.favorite&&!live.queue){
      casualEvent=0
      if(view==='setup'&&live.active&&tab==='match')tip(Words.t('The games changed. Choose one again.'))
     }
     refresh()
     if(old.rotation!==now.rotation||old.favorite!==now.favorite||old.popular!==now.popular)liveChanged(true)
    })
    watch('leaders',x=>{live.leaders=x?Object.values(x):[];if(tab==='leaders')liveChanged(true)})
    watch('accounts/'+user.uid,x=>{
     if(!x||generation!==live.generation||(x.revision||0)<(live.account?.revision||0))return
     {const newest=x.inventory120||x.inventory97||x.inventory95||x.inventory94;if(newest)x.inventory=newest}
     if((live.account?.inventory&&(!x.inventory||!safeUpdate(x.inventory)))||(x.inventory&&!restore(x.inventory,0,true))){live.error=Words.t('Update the game first. Your things wait for you.');liveChanged();return}
     const first=!live.account?.inventory,rev=live.account?.revision,was=live.account?.match
     if(live.pending?.preview&&x.revision>live.pending.revision)clearUpgrade()
     live.account=x
     // Settled while this page was away from the court. The final frame will not come any more.
     if(x.match&&x.match===live.slot)setTimeout(()=>{if(live.slot===x.match&&!status.over)onlineLost(Words.t('MATCH OVER. Your rewards are saved.'))},2000)
     if(hall.seated&&!first&&was!==x.match){hall.seated=null;if(!courtBanner.hidden)courtNotice(Words.t('MATCH OVER. Your rewards are saved.'),'lost')}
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
  live.error=Words.t('No connection. Check your internet and try again.')
  live.loading=false;liveChanged(true)
 }
}
async function signIn(event){
 event.preventDefault()
 if(live.inflight||!live.auth)return
 const form=event.currentTarget,create=event.submitter?.value==='new'
 const mail=form.elements.email.value.trim(),pass=form.elements.password.value
 if(!form.elements.email.validity.valid||!mail||pass.length<(create?8:6)){
  live.error=!form.elements.email.validity.valid||!mail?Words.t('This email address is not right. Look again.'):create?Words.t('Use at least 8 letters or numbers.'):Words.t('Check your password.')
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
   'auth/weak-password':Words.t('This password is too short. Make it longer.'),
   'auth/too-many-requests':Words.t('You tried too many times. Wait a little.'),
   'auth/network-request-failed':Words.t('No connection. Check your internet.')})[e.code]||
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
async function liveAction(command,item,person=hero,paint=null,receipt=null,catalog=null){
 if(!live.familyId&&(live.queue||live.busy||!fresh()||!live.user))throw Error('Wait for the locker to connect.')
 if(person>=stored()){
  if(personal(command,item))throw Error(Words.format('{0} cannot play online yet. Choose another hero.',heroes[person]))
  person=0
 }
 if(command==='emoteCopy')item&=(1<<stored())-1
 if(live.familyId)return families.update(command,item,person,receipt,undefined,catalog)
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
  path.set({nonce,nick:playerName(),command,hero:person,item,revision,stamp:stamp(),.../^(level|train|path|mix)/.test(command)&&{prices:2},...stored()>7&&{heroes:stored()},...catalog&&{catalog}})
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
  if(current())ws.send(JSON.stringify({type:'quick',v:version,team,hero:search.hero,...(version>=4?{preset:oldPreset}:{})}))
 }
 let key=''
 const take=ws.onmessage=async event=>{
  if(!current()||search.done)return
  try{
   const p=JSON.parse(event.data)
   search.last=Date.now()
   if(p.type==='waiting')return liveQueueNote(Words.t('WAITING FOR A RIVAL'))
   if(p.type==='timeout')return fail(Words.t('No rivals found. Try again.'))
   if(p.type==='seat'&&!live.slot){
    const setup=receive(atob(p.hello),aimGain(),false)
    if(setup<0)return fail(Words.t('There is a new version. Load this page again.'))
    live.slot='guest';key=p.line
    liveQueueNote(Words.t('OPENING COURT'))
    await loadCourt(setup%100)
    if(!current())return
    court=setup%100;hero=Math.floor(setup/100)
    enterGame()
   }else if(p.type==='frame'&&live.slot){
    secondLine(ws,key,take)
    receive(atob(p.data),aimGain(),false)
    search.done=!!p.final
   }
  }catch{search.done=false;fail(Words.t('Could not load this match. Try again.'))}
 }
 ws.onerror=()=>fail(Words.t('The match stopped. Check your internet and try again.'))
 ws.onclose=e=>{
  ws.second?.close()
  if(current()&&!search.done&&version>=3&&e.code===4000&&e.reason==='invalid quick play request'){
   if(version===8&&search.hero>11||version===7&&search.hero>6||version===3&&search.hero===6)return fail(Words.format('{0} cannot play online yet. Choose another hero.',heroes[search.hero]))
   return connectGuest(version-1)
  }
  fail(Words.t('The match stopped. Check your internet and try again.'))
 }
 }
 connectGuest(8)
}
function leaveQueue(forfeit=false){
 const prev=live.queue,session=live.slot,over=!!session&&status.over
 hall.socket?.second?.close()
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
  // After the whistle the referee keeps this team together for a rematch. A cancel would take the player out of it.
  if(over&&prev.socket&&!prev.ranked&&!prev.party&&prev.group==='PUBLIC')live.rematch={session,nonce:prev.nonce,team:actors.length/2,event:round.kind,players:0,of:actors.length,asked:false,note:'',until:Date.now()+18000}
  else if(prev.socket)sendLobby('cancel')
  clearInterval(prev.watchdog);clearInterval(prev.inputTimer)
  for(const ref of [prev.wait,prev.feed]){
   if(!forfeit||!session||ref!==prev.feed)ref.remove().catch(()=>{})
   ref.onDisconnect().cancel().catch(()=>{})
  }
 }
}
function onlineLost(message){
 const q=live.queue
 if(!q)return
 const cut=!!live.slot&&!q.guest&&q.lost
 if(cut)hall.seated={team:actors.length/2||q.team,event:round.kind||0,ranked:q.ranked}
 leaveQueue();live.error=message
 running=paused=false;stopInputs();viewAs('setup');openSheet('match')
 if(cut)return showSeated()
 courtNotice(message,'lost',q.party?'':/PLAY AGAIN/.test(message)?Words.t('PLAY AGAIN'):Words.t('TRY AGAIN'),()=>q.guest?findGuest():findMatch(null,{any:q.any}))
}
// One message above every menu page. It stays until the player answers it.
const courtBanner=document.createElement('aside')
courtBanner.id='courtBanner';courtBanner.hidden=true;courtBanner.setAttribute('role','alert')
courtBanner.innerHTML='<div><strong></strong><span></span></div><button class="go"></button><button class="no"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 7l18 18M7 25L25 7"/></svg></button>'
document.body.append(courtBanner)
function courtNotice(text,key,label='',go=null){
 const [title,...rest]=text.split(/(?<=\.) /),[main,close]=courtBanner.querySelectorAll('button')
 courtBanner.dataset.key=key
 courtBanner.querySelector('strong').textContent=title.replace(/\.$/,'').toUpperCase()
 courtBanner.querySelector('span').textContent=rest.join(' ')
 main.hidden=!label;main.textContent=label
 main.onclick=()=>{courtBanner.hidden=true;go()}
 close.setAttribute('aria-label',Words.t('Close'))
 close.onclick=()=>{courtBanner.hidden=true;if(key==='seated')hall.seated=null}
 courtBanner.hidden=false
}
function closeNotice(key){if(!key||courtBanner.dataset.key===key)courtBanner.hidden=true}
/** The referee still holds a seat for this account: offer the way back on every menu page. */
function showSeated(){
 const m=hall.seated
 if(!m||live.queue||view!=='menu'&&view!=='setup')return
 courtNotice(Words.t('YOUR MATCH IS STILL ON.')+' '+m.team+'v'+m.team+'  '+modes[m.event||0][1]+(m.ranked?'  /  '+Words.t('Ranked'):''),'seated',Words.t('RETURN TO MATCH'),()=>findMatch(null,{back:m}))
}
function rankedSeats(q){
 const count=clamp(q.found||1,1,q.team*2)
 return Array.from({length:q.team*2},(_,i)=>i<count?'<i class="filled"></i>':'<i></i>').join('')
}
function liveQueueNote(text){
 const label=document.querySelector('#searchLabel')
 if(live.rematch){live.rematch.note=text;globalThis.rematchChanged?.()}
 if(live.queue?.ranked){
  live.queue.label=text
  const seats=$('#foundPlayers')
  if(seats)seats.innerHTML=rankedSeats(live.queue)
 }
 if(label)label.textContent=text
}
// Everything that belongs to one search and, once a seat arrives, to one match.
function openSearch(fields){
 const uid=live.user.uid,{nonce,ranked,automatic,party,team}=fields
 const search=live.queue={wait:live.db.ref('queue/'+uid),feed:live.db.ref('feed/'+uid),at:Date.now(),last:Date.now(),beat:Date.now(),asked:0,pending:0,scene:[],...fields}
 live.error='';live.lastMatch=null
 const current=()=>live.queue===search
 const error=msg=>{if(current())onlineLost(msg)}
 search.watchdog=setInterval(()=>{
  if(!current())return
  const now=Date.now(),quiet=now-search.last
  // The phone was asleep. Count the silence from now, the seat is still ours.
  if(now-search.beat>5000)search.last=now
  search.beat=now
  if(live.slot){
   if(search.stream&&quiet>(search.heard?1300:5400))search.relay()
   if(!search.stream&&now-search.asked>=2900)search.resume()
   // Nobody answers though the socket says it is open: a dead line after a change of network. Take a new one.
   if(search.tries>2&&hall.ready&&hall.resumes){search.tries=0;hall.socket.close()}
   if(quiet>25000){search.lost=true;error(Words.t('Your internet stopped for a moment. Go back to your match here.'))}
  }else if(now-search.at>190000)error(ranked?Words.t('No ranked rivals found. Try again soon.'):Words.t('No match found. Try a different team size.'))
 },1500)
 search.note=q=>{
  if(!current()||q?.nonce!==nonce)return
  if(q.exit){error(q.note);return}
  if(automatic&&q.target&&q.target!==team)return
  if(q.team){search.team=q.team;search.event=q.event||0} // quick play: the referee picks size and mode
  search.found=Math.min(2*search.team,Math.max(1,q.count||1))
  if(live.slot)return
  liveQueueNote(party?q.note:q.note==='ALL COURTS ARE BUSY'?Words.t('ALL COURTS ARE BUSY. YOU ARE NEXT IN LINE'):
   (search.any&&q.team?q.team+'v'+q.team+'  '+cap(modes[search.event][1]):q.note)+'   /   '+search.found+Words.t(' OF ')+search.team*2)
 }
 search.seat=async q=>{
  if(!current()||live.slot||q?.nonce!==nonce||!q.session)return
  live.slot=q.session;live.lastMatch=q.session;search.last=Date.now()
  liveQueueNote(Words.t('OPENING COURT'))
  try{
   const setup=receive(atob(q.hello),aimGain(),q.ranked)
   if(setup<0)return error(Words.t('There is a new version. Load this page again.'))
   const venue=setup%100,chosen=Math.floor(setup/100)
   if(!q.ranked&&!party&&search.group==='PUBLIC'&&modes[search.event])rememberMode(search.event)
   const loading=loadCourt(venue)
   let buffered=false
   search.ranked=!!q.ranked
   search.stream=!!(search.socket&&q.stream===1&&hall.ready)
   search.frame=(frame,direct)=>{
    if(!current()||typeof frame!=='string')return
    search.last=Date.now();search.heard=true;if(direct)search.tries=0
    if(direct&&!search.stream){search.stream=true;detach(search.scene)} // the live socket answers again
    receive(atob(frame),aimGain(),q.ranked)
    buffered=true
   }
   // Without the live socket the scene comes through the database, slower. Every 3 s the page asks for the socket again.
   search.relay=()=>{
    if(!current()||search.scene.length)return
    search.stream=false;search.asked=Date.now()
    if(search.socket&&q.stream===1)sendLobby('relay',{session:q.session,nonce})
    watch('games/'+q.session,search.frame,search.scene,()=>detach(search.scene))
   }
   search.resume=()=>{
    if(!current()||search.stream||!search.socket||q.stream!==1)return
    search.asked=Date.now();search.tries=(search.tries||0)+1
    // An input right behind the request, and the next ones too: a database input would close the stream again.
    if(sendLobby('relay',{session:q.session,nonce,stream:1})&&hall.resumes&&search.packet){
     search.moving=search.asked+1200;sendLobby('input',{nonce,session:q.session,data:search.packet})
    }
   }
   if(!search.stream)search.relay()
   await loading
   if(!current())return
   live.returnTo||={court,hero}
   court=venue;hero=chosen;hall.seated=null
   if(buffered)search.last=Date.now()
   closeNotice();if($('#question').open)$('#question').close('cancel')
   enterGame()
  }catch{error(Words.t('This match did not load. Try again.'))}
 }
 return search
}
/** any: QUICK PLAY from Home, the referee picks size and mode. back: a match that still has our seat. */
async function findMatch(party=null,{any=0,back=null}={}){
 if(live.familyId)return
 if(!loaded||awardActive||live.queue||!fresh()||live.busy||!live.account?.inventory)return
 if(!party&&!back&&barred())return view==='menu'?menuRoom('match'):openSheet('match') // the page says why
 if(!party&&!back&&hall.room?.modern&&!await leaveLobby())return
 unlock()
 if(back)live.kind=back.ranked?'ranked':'casual'
 else if(any)live.kind='casual'
 const ranked=!party&&!back&&live.kind==='ranked',automatic=ranked&&hall.ready&&hall.autoRanked
 if(ranked&&!automatic)return tip(Words.t('Ranked needs the internet. Try again soon.'))
 if(!hall.ready||hall.edition<94)any=0
 const team=back?.team||(ranked?rankedTeam():Number(localStorage.size||3))
 const group=party?.group||(live.kind==='private'?live.group:'PUBLIC')
 if(live.kind==='private'&&!/^[A-HJ-NP-Z2-9]{6}$/.test(group))return tip(Words.t('Type the 6 letters and numbers from your friend.'))
 const person=barred()?0:hero,book=playerBook(),uid=live.user.uid // only the way back to a running match gets here without, and its hero stays what it was
 const event=party?party.event:live.kind==='casual'&&!any&&!back?casualEvent:0
 const offered=picks()
 if(event&&!party&&(!offersEvents()||event!==offered.rotation&&event!==offered.favorite&&event!==playground&&event!==deathmatch&&event!==lastChance||team===1&&needsTeam(event))){
  return tip(Words.t('This game is closed now. Choose another one.'))
 }
 const nonce=randomKey()
 const squad=party?.squad||back?.squad
 live.any=any
 // The result page counts who of the lobby wants to play again.
 live.votes=squad?{id:squad,players:(party?.roster||[]).map(m=>({name:m.name,hero:m.hero,self:!!m.self,yes:false}))}:null
 closeNotice()
 const search=openSearch({party,nonce,group,team,event,ranked,automatic,any})
 const current=()=>live.queue===search
 openSheet('match');music()
 try{
  await search.feed.onDisconnect().remove()
  if(!current())return
  const entry={nonce,nick:live.account?.name||playerName(),hero:person,move:person,style:0,team,arena:ranked||back||any&&court===5?0:court,ranked,group,version:4}
  if(hall.ready){
   search.socket=true
   if(automatic)entry.autoRanked=1
   if(event)entry.event=event
   if(any)entry.any=1
   if(party)entry.squad=party.squad
   if(!ranked&&group!=='PUBLIC'&&!party?.versus&&ultLab.active)entry.testCosts=ultLab.code&4**hall.heroes-1 // two bits for each hero the lobby knows
   if(!sendLobby('queue',{...entry,stream:1,preset:oldPreset}))throw Error('The lobby does not open')
  }else{
   if(automatic||event||party||back||group!=='PUBLIC'&&ultLab.active)throw Error('The lobby does not open')
   watch('messages/'+uid,search.note,live.playing)
   watch('seats/'+uid,search.seat,live.playing)
   await search.wait.onDisconnect().remove()
   if(current())await search.wait.set({...entry,stamp:stamp()})
  }
 }catch{if(current())onlineLost(Words.t('No match found right now. Try again.'))}
}
// Rematch after a casual match: whoever asks within 18 s plays the next one together.
function canRematch(){const r=live.rematch;return !!r&&!r.asked&&r.of!==0&&hall.ready&&Date.now()<r.until}
function askRematch(){
 const r=live.rematch
 if(!canRematch()||live.queue)return false
 openSearch({nonce:r.nonce,team:r.team,event:r.event,group:'PUBLIC',ranked:false,socket:true,rematch:true})
 if(!sendLobby('rematch',{session:r.session})){leaveQueue();return false}
 r.asked=true
 return true
}
function rematchNews(m){
 const r=live.rematch
 if(!r||r.session!==m.session)return
 r.players=m.players;r.of=m.of
 if(!m.of&&live.queue?.rematch)leaveQueue()
 globalThis.rematchChanged?.()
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
  const ws=nextLine(q.guestSocket)
  if(ws.readyState===1&&ws.bufferedAmount<8192)ws.send(JSON.stringify({type:'input',data:btoa(text)}))
  return
 }
 q.packet=btoa(text)
 if(q.stream||Date.now()<q.moving){
  const ws=nextLine(hall.socket)
  if(ws?.bufferedAmount<8192&&sendLobby('input',{nonce:q.nonce,session:live.slot,data:q.packet},ws))return
  if(q.stream)q.relay()
 }
 if(!live.ready||q.pending>=16||q.pending>=6&&!actionFrame(text))return
 q.pending++
 q.feed.set({session:live.slot,data:q.packet}).catch(()=>{}).finally(()=>{q.pending--})
}
