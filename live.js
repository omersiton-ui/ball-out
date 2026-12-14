/* The browser transports inputs only. The referee validates account actions, supplies
   the shared rosters and simulates every hit. Local progression never goes upstream. */
const live={
 app:null,auth:null,db:null,user:null,account:null,referee:null,leaders:[],active:false,
 delta:0,ready:false,loading:false,busy:false,inflight:false,queue:null,slot:null,
 watching:[],playing:[],kind:'casual',group:'',error:'',generation:0,attempt:0,lastCommand:0
}
const fresh=()=>!!live.user&&live.ready&&live.referee?.version===4&&Math.abs(Date.now()+live.delta-live.referee.stamp)<35000
const stamp=()=>firebase.database.ServerValue.TIMESTAMP
const randomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
const roomKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('')
const giveTime=ms=>new Promise(ok=>setTimeout(ok,ms))
function loadSDK(part){
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='firebase-'+part+'-compat.js?v=090'
  script.onload=resolve;script.onerror=reject
  document.head.append(script)
 })
}
function watch(path,callback,subscriptions=live.watching,fail=()=>{}){
 const ref=live.db.ref(path),fn=ref.on('value',s=>callback(s.val()),fail)
 subscriptions.push(()=>ref.off('value',fn))
}
function detach(list){for(const off of list.splice(0))off()}
function onlineNote(){
 if(live.error)return live.error
 if(live.loading)return 'Connecting to Ball Out Live…'
 if(!live.user)return 'Use your Ball Out account on Android or web.'
 if(!live.ready)return 'Connecting…'
 if(live.referee?.version&&live.referee.version!==4)return 'Game update available. Reload this page.'
 if(!fresh())return 'Waiting for the referee. You can still play offline.'
 if(live.busy||!live.account?.inventory)return 'Syncing your live locker…'
 return live.account.name+'   /   Season '+live.account.season+'   /   '+live.account.tier
}
function liveChanged(force=false){
 if(!live.active||view!=='setup')return
 if(force&&(!document.activeElement?.closest('#login')||live.user)&&!live.queue)openSheet(tab)
 const el=document.querySelector('#connection')
 if(el){el.textContent=onlineNote();el.classList.toggle('online',fresh())}
 const go=document.querySelector('#find')
 if(go)go.disabled=!fresh()||!live.account?.inventory||live.busy
 if(live.account?.inventory)updateWallet()
}
function ensureLocker(){
 if(!fresh()||live.busy||live.queue||live.account?.inventory||live.inflight)return
 liveAction('sync',0).then(()=>liveChanged(true)).catch(e=>{live.error=e.message;liveChanged()})
}
async function initLive(){
 if(live.app||live.loading)return
 live.loading=true;live.error=''
 try{
  const config=await fetch('court-config.json?v=090',{cache:'no-store'}).then(r=>r.json())
  if(!config.databaseURL)throw Error('Online is unavailable in this build.')
  if(!globalThis.firebase)await loadSDK('app')
  await Promise.all(['auth','database'].map(part=>firebase[part]?null:loadSDK(part)))
  live.app=firebase.initializeApp(config,'court')
  live.auth=live.app.auth();live.db=live.app.database()
  live.auth.onAuthStateChanged(user=>{
   live.generation++
   detach(live.watching);leaveQueue()
   live.user=user;live.account=live.referee=null;live.leaders=[];live.ready=false
   live.busy=live.inflight=live.loading=false;live.error=''
   if(user){
    const generation=live.generation
    const refresh=()=>{liveChanged();if(generation===live.generation)ensureLocker()}
    watch('.info/serverTimeOffset',x=>{live.delta=x||0;refresh()})
    watch('.info/connected',x=>{live.ready=!!x;refresh()})
    watch('referee',x=>{live.referee=x;refresh()})
    watch('leaders',x=>{live.leaders=x?Object.values(x):[];if(tab==='leaders')liveChanged(true)})
    watch('accounts/'+user.uid,x=>{
     if(!x||generation!==live.generation)return
     if(x.inventory&&!restore(x.inventory,0,true)){live.error='Update the game to sync this locker.';liveChanged();return}
     const first=!live.account?.inventory,rev=live.account?.revision
     live.account=x
     if(first||rev!==x.revision)liveChanged(!live.busy&&first)
     if(view==='end'&&x.match===live.lastMatch)showPayout()
    })
    watch('responses/'+user.uid,x=>{if(x?.nonce&&live.pending?.nonce===x.nonce)live.pending.reply=x})
   }
   liveChanged(true)
  })
 }catch{
  live.error='Cannot reach Ball Out Live. Check the connection and retry.'
  live.loading=false;liveChanged(true)
 }
}
async function signIn(event){
 event.preventDefault()
 if(live.inflight||!live.auth)return
 const form=event.currentTarget,create=event.submitter?.value==='new'
 const mail=form.elements.email.value.trim(),pass=form.elements.password.value
 if(!form.reportValidity())return
 live.inflight=true;live.error=create?'Creating account…':'Signing in…';liveChanged()
 try{
  await (create?live.auth.createUserWithEmailAndPassword(mail,pass):live.auth.signInWithEmailAndPassword(mail,pass))
  form.reset()
 }catch(e){
  live.error=({'auth/email-already-in-use':'This email already has an account. Sign in instead.',
   'auth/weak-password':'Use a longer password with at least six characters.',
   'auth/too-many-requests':'Too many attempts. Try again later.',
   'auth/network-request-failed':'Cannot connect. Check your connection.'})[e.code]||
    (create?'Check your email and password and try again.':'Email or password did not match.')
 }finally{live.inflight=false;liveChanged();ensureLocker()}
}
async function signOut(){
 if(live.busy||live.queue)return
 await live.auth?.signOut()
 tab='match';liveChanged(true)
}
async function liveAction(command,item,person=hero){
 if(live.queue||live.busy||!fresh()||!live.user)throw Error('Wait for the live locker to connect.')
 const uid=live.user.uid,nonce=randomKey(),generation=live.generation,revision=live.account?.revision||0
 const job=live.pending={nonce};live.busy=true;live.error='';liveChanged()
 try{
  await giveTime(Math.max(0,1050-(performance.now()-live.lastCommand)))
  if(generation!==live.generation||!fresh())throw Error('Connection interrupted.')
  const until=Date.now()+28000
  live.lastCommand=performance.now()
  const path=live.db.ref('actions/'+uid)
  await path.set({nonce,nick:playerName(),command,hero:person,item,revision,stamp:stamp()})
   .catch(()=>{throw Error('Could not submit. Please try again.')})
  while(generation===live.generation&&Date.now()<until){
   const a=job.reply
   if(a&&(!a.ok||live.account?.revision>=a.revision)){
    if(!a.ok)throw Error(a.note||'Locker changed. Try again.')
    return true
   }
   await giveTime(60)
  }
  throw Error('No reply. Check the locker before retrying.')
 }finally{
  if(live.pending===job){live.pending=null;live.busy=false;liveChanged()}
 }
}
function leaveQueue(){
 const prev=live.queue
 live.attempt++;live.queue=live.slot=null
 detach(live.playing)
 if(prev){
  clearInterval(prev.watchdog)
  for(const ref of [prev.wait,prev.feed]){
   ref.remove().catch(()=>{})
   ref.onDisconnect().cancel().catch(()=>{})
  }
 }
}
function onlineLost(message){
 if(!live.queue)return
 leaveQueue();live.error=message
 running=paused=false;stopInputs();viewAs('setup');openSheet('match')
}
function liveQueueNote(text){
 const label=document.querySelector('#searchLabel')
 if(label)label.textContent=text
}
async function findMatch(){
 if(live.queue||!fresh()||live.busy||!live.account?.inventory)return
 unlock()
 const team=Number(localStorage.size||3),ranked=live.kind==='ranked'
 const group=live.kind==='private'?live.group:'PUBLIC'
 if(live.kind==='private'&&!/^[A-HJ-NP-Z2-9]{6}$/.test(group))return tip('Enter the six-character code from a friend.')
 const person=hero,book=playerBook(),uid=live.user.uid
 const nonce=randomKey(),wait=live.db.ref('queue/'+uid),feed=live.db.ref('feed/'+uid)
 const search=live.queue={nonce,wait,feed,group,at:Date.now(),team,ranked,last:Date.now(),pending:0}
 live.error='';live.lastMatch=null;openSheet('match');music()
 const current=()=>live.queue===search
 const error=msg=>{if(current())onlineLost(msg)}
 search.watchdog=setInterval(()=>{
  if(!current())return
  if(live.slot&&Date.now()-search.last>16000)error('Match interrupted. Rejoin from Live.')
  if(!live.slot&&Date.now()-search.at>190000)error('No match found. Try a different team size.')
 },1500)
 try{
  watch('messages/'+uid,q=>{
   if(!current()||q?.nonce!==nonce)return
   if(q.exit){error(q.note);return}
   if(!live.slot)liveQueueNote(q.note+'   /   '+(q.count||1)+' OF '+team*2)
  },live.playing)
  watch('seats/'+uid,async q=>{
   if(!current()||live.slot||q?.nonce!==nonce||!q.session)return
   live.slot=q.session;live.lastMatch=q.session;search.last=Date.now()
   liveQueueNote('OPENING COURT')
   try{
    const setup=receive(atob(q.hello),aimGain(),q.ranked)
    if(setup<0)throw Error('version')
    const venue=setup%100,chosen=Math.floor(setup/100)%10
    const loading=courts[venue]?null:read('court'+venue+'.bin')
    let buffered=false
    watch('games/'+q.session,frame=>{
     if(!current()||typeof frame!=='string')return
     search.last=Date.now();receive(atob(frame),aimGain(),ranked)
     buffered=true
    },live.playing,()=>error('Match closed. Return to Live to reconnect.'))
    if(loading)courts[venue]=await loading
    if(!current())return
    court=venue;hero=chosen
    if(buffered)search.last=Date.now()
    enterGame()
   }catch{error('Could not load this match. Retry to rejoin.')}
  },live.playing)
  await Promise.all([wait.onDisconnect().remove(),feed.onDisconnect().remove()])
  if(!current())return
  await wait.set({nonce,nick:playerName(),hero:person,move:book.move,style:ranked?rankStyle:book.style,team,arena:court,
   ranked,group,stamp:stamp(),version:4})
 }catch{error('Matchmaking unavailable. Try again.')}
}
// When many writes are in flight use the next movement sample. Keep capacity for
// input edges such as Catch and Release. v4 carries a 4-byte header and 9-byte frames.
function actionFrame(text){
 for(let i=8;i<text.length;i+=9)if(text.charCodeAt(i))return true
 return false
}
window.courtPacket=text=>{
 const q=live.queue
 if(!live.slot||!q||!live.ready||q.pending>=16||q.pending>=6&&!actionFrame(text))return
 q.pending++
 q.feed.set({session:live.slot,data:btoa(text)}).catch(()=>{}).finally(()=>{q.pending--})
}
