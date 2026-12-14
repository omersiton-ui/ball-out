const tutorialSteps=[["dodge", "GET MOVING", "Win by turning every rival into a ball. There\u2019s no need to eliminate them all.", "Move with the left stick or tilt. Swipe across open space on the right to dash. Watch the marks by your feet recharge.", "WASD to move   /   Shift to dash"], ["throw", "PICK UP & THROW", "Stand beside a ball and tap Pick Up. Blue is an ally. Red belongs to a rival.", "Hold Throw to charge and drag to aim. Release to fire or pull down to cancel. You cannot move, catch or dash while charging.", "E to pick up   /   Hold Space   /   Arrows to aim   /   X to cancel"], ["curve", "BEND A SHOT", "Aim first. While holding Throw, slide the left stick sideways to bend the ball around a defender.", "Lift your left thumb to straighten the shot. Keep it in place until you release Throw to keep the bend.", "Hold A or D while charging"], ["catch", "TIME THE CATCH", "Tap Catch as the ring turns green. Too early and you\u2019ll need to wait before trying again.", "Hands full? Tap Drop to leave the ball at your feet. Catch replaces Throw right away. Tap it to catch the incoming ball.", "E to drop   /   C or Space to catch"], ["super", "SUPER SHOT", "Full charge sends the ball through everyone in its path until somebody catches it.", "Catch before the first hit to slide back with a shield. It reflects shots into either team. Later catches stop the ball without the shield.", "C just before impact"], ["parry", "PICK YOUR POWER", "Tap your character before a match to change your hero, ability and skin. Each hero keeps their own passive.", "Use Parry just before impact, or arm a shot ability before charging. Curve and Dash enhance your usual controls automatically.", "Q to activate your ability"], ["push", "YOU\u2019RE THE BALL", "Getting hit turns you into a ball. Move across midfield to get back to your team.", "Roll into loose balls or other players in ball form to push them out of reach. They can push back.", "WASD to roll and push"], ["rescue", "GET BACK IN", "Tap Call to ask for a pickup. When a teammate holds you, tap Throw to request a launch.", "Steer a normal friendly throw with the left stick. Hit a rival to return to play. Super shots follow their original path.", "F to call   /   A and D to steer"], ["out", "STAY IN PLAY", "If a rival picks you up or catches you in flight, you\u2019re out until the match ends. A deflection alone won\u2019t eliminate you.", "Watch your teammates with the side arrows. The log shows hits, catches, revivals and who eliminated whom.", "Tab to switch teammates"], ["boost", "TAKE THE COURT", "Choose Play Online for casual, ranked or private games. Find a friend by username, invite them and start once they join.", "Use Practice at the bottom left for solo modes and the training court. Replay this tutorial anytime in Settings.", "Esc to pause   /   Settings to adjust controls"]];
// One lobby for the browser and Android. Only public player names reach this UI.
const hall={
 socket:null,ready:false,blocked:false,retry:0,timer:null,squads:false,events:0,version:0,menuOnline:false,practice:false,
 friends:[],requests:[],sent:[],invites:[],room:null,pending:false,friendsFromHome:false,legacy:null,approved:'',starting:'',
 hits:[],query:'',debounce:0,remove:'',note:'',lookup:false,
 link:location.hash.match(/^#friend=([A-Za-z0-9_-]{1,12})$/)?.[1]||''
}
const lobbyURL='wss://178.104.245.139/lobby'
const panel=document.getElementById('friendsPanel')
const onlineHome=()=>hall.menuOnline&&!hall.practice
const liveLevel=()=>live.user&&live.account?.inventory
const countInvites=()=>hall.invites.length+hall.requests.length+(hall.legacy?1:0)
function refreshMenu(){
 if(view!=='menu')return
 const net=onlineHome()
 if(net!==live.active){switchAccount(net);paintCharacter(playerBook())}
 $('#menu').classList.toggle('online',net)
 $('#homeTeam span').textContent=hall.room?.modern?'RETURN TO LOBBY':'TEAM LOBBY'
 $('#homeProfile small').textContent=net?(live.account?.name||'Sign in'):playerName()
 $('#homeLeague').setAttribute('aria-label',net?'Ranked leaderboard':'Practice leaderboard')
 $('#homeFriends span').textContent='FRIENDS'+(countInvites()?'  '+countInvites():hall.room?'  /  LOBBY':'')
 $('#homeIdentity').textContent=net?'ONLINE'+(live.account?.season?'  /  SEASON '+live.account.season:''):hall.menuOnline?'PRACTICE':'ON THIS DEVICE'
 homeWallet();homeFriends(net||!!live.user&&hall.menuOnline)
}
// Check public status only while the menu is visible. A manual Practice selection wins for this visit.
let pulseAt=0,checkingPulse=false
async function checkCourt(force=false){
 if(view!=='menu'||checkingPulse||!force&&Date.now()-pulseAt<16000)return
 checkingPulse=true;pulseAt=Date.now()
 try{
  const conf=await fetch('court-config.json?v=093',{cache:'no-store'}).then(r=>r.json())
  if(!conf.databaseURL)throw Error()
  const read=k=>fetch(conf.databaseURL.replace(/\/$/,'')+'/referee/'+k+'.json',{cache:'no-store'}).then(r=>r.json())
  const [version,last]=await Promise.all([read('version'),read('stamp')])
  hall.menuOnline=version===4&&Math.abs(Date.now()+live.delta-last)<38000
 }catch{hall.menuOnline=false}
 finally{checkingPulse=false;refreshMenu()}
}
setInterval(()=>checkCourt(),17000)
function stopSocial(){
 clearTimeout(hall.timer);clearTimeout(hall.debounce)
 hall.friendsFromHome=false
 if(panel.open)panel.close()
 const ws=hall.socket
 Object.assign(hall,{socket:null,ready:false,blocked:false,retry:0,squads:false,events:0,version:0,friends:[],requests:[],sent:[],invites:[],
  room:null,legacy:null,approved:'',starting:'',hits:[],query:'',note:'',remove:''})
 ws?.close()
}
function sendLobby(type,data={}){
 if(!hall.ready||hall.socket?.readyState!==WebSocket.OPEN)return false
 hall.socket.send(JSON.stringify({...data,type}))
 return true
}
function connectLobby(){
 if(!live.user||hall.socket||hall.blocked||document.hidden||!live.user.getIdToken)return
 const user=live.user,ws=hall.socket=new WebSocket(lobbyURL)
 ws.onopen=async()=>{
  try{
   const token=await user.getIdToken()
   if(hall.socket===ws&&user===live.user)ws.send(JSON.stringify({type:'hello',token,squads:1}))
  }catch{ws.close()}
 }
 ws.onmessage=event=>{
  if(ws!==hall.socket||user!==live.user)return
  let msg
  try{msg=JSON.parse(event.data)}catch{return}
  onLobby(msg)
 }
 ws.onclose=e=>{
  if(ws!==hall.socket)return
  draft.disconnected();hall.ready=hall.squads=false;hall.socket=null;hall.room=null;hall.approved=hall.starting=''
  if(e.code===4002||e.code===4001&&e.reason!=='token expired')hall.blocked=true
  if(live.queue?.stream)live.queue.relay()
  if(live.queue?.socket&&!live.slot)onlineLost('Lobby disconnected. Rejoin the queue.')
  renderFriends();refreshMenu();liveChanged(true)
  if(!hall.blocked)hall.timer=setTimeout(connectLobby,Math.min(30000,1500*2**hall.retry++))
 }
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){connectLobby();checkCourt(true)}
})
function onLobby(msg){
 switch(msg.type){
 case 'welcome':
  if(msg.version!==4){hall.blocked=true;hall.socket?.close();return}
  hall.squads=msg.squads===1;hall.ready=true;hall.version=msg.social||1;hall.events=msg.events||0;hall.retry=0
  if(!hall.events)casualEvent=0
  liveChanged(true)
  sendLobby('friends')
  if(hall.query)searchNames()
  break
 case 'message':live.queue?.note?.(msg);return
 case 'seat':live.queue?.seat?.(msg);return
 case 'frame':
  if(live.queue?.stream&&msg.session===live.slot&&msg.nonce===live.queue.nonce)live.queue.frame(msg.data)
  return
 case 'error':
  if(live.queue?.socket)onlineLost(msg.note)
  else hall.note=msg.note
  break
 case 'note':hall.note=msg.note;draft.notice(msg.note);break
 case 'suggestions':
  if(msg.query!==hall.query)return
  hall.lookup=false;hall.hits=msg.names;break
 case 'friends':
  hall.friends=msg.friends;hall.requests=msg.requests;hall.sent=msg.sent||[];break
 case 'invite':hall.legacy=msg;break
 case 'party':
  if(msg.party?.id!==hall.room?.id)$('#friendList').scrollTop=0
  hall.room=msg.party;hall.invites=msg.invites
  draft.sync()
  if(!hall.room)hall.starting=hall.approved=''
  break
 case 'launch':
  if(!msg.id||msg.id!==hall.room?.id||msg.id!==hall.approved&&msg.id!==hall.starting)return
  if(msg.squad)return draft.launch(msg)
  return startFriends(msg)
 default:return
 }
 renderFriends();refreshMenu()
}
function socialReady(){
 if(!turn.open&&hall.pending&&liveLevel()&&!live.queue&&view==='setup'&&$('#reward').hidden&&!$('#tutorial').open){
  hall.pending=false;openFriends()
 }
}
function openFriends(){
 if(!liveLevel()||live.queue)return
 if(turn.open){hall.pending=true;return}
 hall.note=hall.query=hall.remove='';hall.hits=[];hall.lookup=false
 if(!panel.open)panel.showModal()
 $('#nameSearch').value=hall.link;hall.link=''
 connectLobby()
 if(hall.ready)sendLobby('friends')
 searchNames()
}
function friendMessage(text){hall.note=text;renderFriends()}
function matchName(list,n){return list.find(x=>(x.name||x).toLowerCase()===n.toLowerCase())}
const addMark='<svg class="plus" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16H29M16 3V29" stroke="#101431" stroke-width="6"/></svg>'
function inviteFriend(f){
 if(!panel.open||!hall.ready||!f.online)return friendMessage('This friend is offline.')
 if(hall.room&&!hall.room.owner)return friendMessage('Only the host can invite.')
 const team=+localStorage.size||3
 if(hall.version<2){
  const group=roomKey();sendLobby('invite',{name:f.name,team,group})
  live.group=group;live.kind='private';hall.friendsFromHome=false;panel.close();openSheet('match');return
 }
 $('#nameSearch').value='';searchNames()
 if(hall.squads&&(!hall.room||hall.room.modern))return draft.invite(f.name)
 sendLobby('offer',{name:f.name,team,arena:court})
}
function homeFriends(online){
 const list=$('#recentFriends')
 // Keep keyboard focus while an unchanged presence packet arrives.
 const key=JSON.stringify([online,!!live.user,hall.ready,hall.friends])
 if(key===list.dataset.key)return
 list.dataset.key=key
 list.replaceChildren()
 if(!online)return
 if(!live.user){
  list.innerHTML='<button id="googleHome"><span>GOOGLE SIGN-IN</span></button><button data-room="match"><span>EMAIL / REGISTER</span></button>'
  $('#googleHome').onclick=()=>{unlock();fx(14);googleLogin()}
  return
 }
 const recent=hall.friends.filter(f=>f.recent)
 if(!hall.friends.length){
  list.innerHTML='<button data-room="friends"><span>'+(hall.ready?'ADD FRIENDS':'CONNECTING')+'</span></button>';return
 }
 const label=document.createElement('small')
 label.textContent=recent.length?'PLAYED TOGETHER':'FRIENDS LIST'
 list.append(label)
 for(const f of (recent.length?recent:hall.friends).slice(0,3)){
  const el=document.createElement('div')
  el.className='recent'
  el.innerHTML='<strong>'+safe(f.name)+'</strong>'+rankFor(f.trophies??100).art
  if(hall.ready&&f.online){
   const add=document.createElement('button')
   add.innerHTML=addMark;add.setAttribute('aria-label','Invite '+f.name)
   add.onclick=()=>{
    if(view!=='menu'||!hall.menuOnline||!liveLevel())return
    lastButton=$('#homeFriends');menuRoom('friends')
    if(panel.open)inviteFriend(f)
   }
   el.append(add)
  }else el.insertAdjacentHTML('beforeend','<small>OFFLINE</small>')
  list.append(el)
 }
}
function renderFriends(){
 if(!panel.open)return
 $('#friendNote').textContent=!hall.ready?(hall.blocked?'Lobby update pending. Try your email sign-in.':'Connecting to the lobby…'):
  hall.note||('Playing as '+live.account.name)
 const list=$('#friendList')
 list.replaceChildren()
 function label(text){const h=document.createElement('p');h.textContent=text;list.append(h)}
 function row(name,...actions){
  const el=document.createElement('div'),t=document.createElement('strong')
  t.textContent=name;el.append(t)
  for(const [title,handler] of actions){
   const b=document.createElement('button');b.type='button';b.textContent=title
   b.onclick=()=>{fx(14);handler()};el.append(b)
  }
  list.append(el);return el
 }
 if(!hall.ready){row('Connect to Ball Out',['RETRY',()=>{hall.blocked=false;connectLobby()}]);return}
 const p=hall.room
 const title=room=>room.team+'v'+room.team+'  /  '+venues[room.arena]
 if(p?.modern){
  label('Tap + to add a friend to the lobby.')
 }else if(p){
  label((p.owner?'YOUR LOBBY':p.host+'’s lobby')+'   /   '+title(p))
  for(const x of p.members)if(!x.self)row(x.name+(x.ready?'   READY':'   INVITED'),
   ...p.owner?[['REVOKE',()=>sendLobby('revoke',{id:p.id,name:x.name})]]:[])
  const leave=['LEAVE',()=>{hall.approved=hall.starting='';sendLobby('leaveParty',{id:p.id})}]
  if(p.owner)row(p.members.filter(x=>x.ready).length+' READY',['START',()=>{
    if(vertical.matches)return friendMessage('Turn your phone sideways to start.')
    hall.starting=p.id;sendLobby('startParty',{id:p.id})
  }],leave)
  else row('Waiting for '+p.host,leave)
 }else if(!hall.query&&hall.squads){
  row('PLAY WITH FRIENDS',['TEAM LOBBY',()=>draft.invite('')])
 }else if(!hall.query){
  const n=+localStorage.size||3
  row('PRIVATE MATCH',[n+'v'+n,()=>{localStorage.size=n%5+1;renderFriends()}],
   [venues[court],()=>{court=(court+1)%9;if(hero===6&&court!==5)hero=0;choose(0);renderFriends()}])
 }
 function action(type,name){
  $('#nameSearch').blur();$('#nameSearch').value='';searchNames();sendLobby(type,{name})
 }
 function showName(n){
  const f=matchName(hall.friends,n),request=matchName(hall.requests,n),sent=matchName(hall.sent,n)
  if(f){
   const member=p?.modern&&p.members.find(x=>x.name===f.name)
   if(member)return row(f.name+(member.joined?'   IN LOBBY':'   INVITED'))
   if(hall.remove===f.name)return row('Remove '+f.name+'?',['REMOVE',()=>action('remove',f.name)],['KEEP',()=>{hall.remove='';renderFriends()}])
   const el=row(f.name,['REMOVE',()=>{hall.remove=f.name;renderFriends()}])
   const remove=el.lastElementChild
   remove.insertAdjacentHTML('beforebegin',rankFor(f.trophies??100).art)
   if(!f.online){remove.insertAdjacentHTML('beforebegin','<span class="offline">OFFLINE</span>');return}
   const invite=document.createElement('button')
   invite.type='button';invite.className='plusInvite';invite.setAttribute('aria-label','Invite '+f.name);invite.innerHTML=addMark
   invite.onclick=()=>{fx(14);inviteFriend(f)}
   remove.before(invite)
   return
  }
  if(request)return row(n,['ACCEPT',()=>action('accept',n)],['DECLINE',()=>action('decline',n)])
  if(sent)return row(n,['CANCEL',()=>action('withdraw',n)])
  if(n.toLowerCase()!==live.account?.name?.toLowerCase())row(n,['ADD',()=>action('add',n)])
 }
 if(hall.query){
  if(hall.lookup)label('Searching…')
  else if(!hall.hits.length)label('No matches. Try a shorter name.')
  hall.hits.forEach(showName);return
 }
 if(hall.legacy)row(hall.legacy.from+'   /   '+hall.legacy.team+'v'+hall.legacy.team,['JOIN',()=>startFriends(hall.legacy)],
  ['DECLINE',()=>{hall.legacy=null;renderFriends()}])
 for(const invite of hall.invites){
  label(title(invite))
  row(invite.host,['JOIN',()=>{
   if(hall.room)return friendMessage('Leave your current lobby first.')
   if(vertical.matches)return friendMessage('Turn your phone sideways to join.')
   if(invite.modern)return sendLobby('joinParty',{id:invite.id,hero})
   hall.approved=invite.id;sendLobby('ready',{id:invite.id})
  }],['DECLINE',()=>sendLobby('leaveParty',{id:invite.id})])
 }
 for(const [group,names] of [['FRIEND REQUESTS',hall.requests],['MY FRIENDS',hall.friends.map(x=>x.name)],['REQUESTS SENT',hall.sent]]){
  if(names.length){label(group);names.forEach(showName)}
 }
 if(!hall.friends.length&&!hall.requests.length&&!hall.sent.length)label('Find your teammates by username or invite them with a link.')
}
function startFriends(m){
 if(!panel.open||view!=='setup'||document.hidden||live.queue||!fresh()||!liveLevel()||live.busy)return
 if(!/^[A-HJ-NP-Z2-9]{6}$/.test(m.group)||m.group==='PUBLIC'||!Number.isInteger(m.team)||m.team<1||m.team>5)return
 hall.legacy=null;hall.approved=hall.starting=''
 hall.friendsFromHome=false;panel.close();live.group=m.group;live.kind='private';localStorage.size=m.team
 if(Number.isInteger(m.arena)&&m.arena>=0&&m.arena<venues.length)court=m.arena
 if(hero===6&&court!==5)hero=0
 choose(0);findMatch()
}
function searchNames(){
 const term=hall.query=$('#nameSearch').value.trim().toLowerCase()
 hall.hits=[];hall.remove=hall.note='';hall.lookup=false;clearTimeout(hall.debounce)
 if(term){
  if(!/^[a-z0-9_-]{1,12}$/.test(term))return friendMessage('Use A-Z, 0-9, a hyphen or an underscore.')
  if(hall.version>=2&&hall.ready){
   hall.lookup=true
   hall.debounce=setTimeout(()=>{
    sendLobby('search',{name:term})
    hall.debounce=setTimeout(()=>{if(hall.lookup){hall.lookup=false;friendMessage('Try the search again.')}},6500)
   },300)
  }else hall.hits.push(term)
 }
 renderFriends()
}
$('#nameSearch').oninput=searchNames
$('#closeFriends').onclick=()=>panel.close()
panel.addEventListener('close',()=>{
 clearTimeout(hall.debounce)
 if(!hall.room?.modern){
  if(hall.approved)sendLobby('leaveParty',{id:hall.approved})
  hall.approved=hall.starting=''
 }
 hall.query=''
 if(hall.friendsFromHome&&view==='setup'&&!live.queue)backToMenu()
 hall.friendsFromHome=false
})
$('#shareGame').onclick=async()=>{
 const name=live.account?.name
 if(!name)return
 const url=location.origin+location.pathname+'#friend='+encodeURIComponent(name)
 try{
  if(navigator.share)await navigator.share({title:'Ball Out',text:'Add '+name+' on Ball Out!',url})
  else{await navigator.clipboard.writeText(url);friendMessage('Invite link copied.')}
 }catch(e){if(e.name!=='AbortError')friendMessage('Share your player name: '+name)}
}
async function googleLogin(){
 if(live.inflight||live.user||!live.auth)return
 live.inflight=true;live.error='Choose your Google account';liveChanged()
 try{await live.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
 catch(e){
  live.error=e.code==='auth/popup-closed-by-user'?'Sign-in canceled.':'Allow the Google sign-in window or use email.'
 }finally{live.inflight=false;liveChanged();ensureLocker()}
}
const course=document.getElementById('tutorial')
let lessonIndex=0
function teach(i=0){
 if(!course.open)course.showModal()
 const [file,name,a,b,keys]=tutorialSteps[lessonIndex=i]
 $('#lessonPage').textContent='BALL OUT   /   '+(i+1)+' OF '+tutorialSteps.length
 $('#lessonName').textContent=name
 $('#lessonA').textContent=a;$('#lessonB').textContent=b;$('#lessonKeys').textContent=keys
 const video=$('#lessonVideo')
 video.poster='lessons/'+file+'.webp?v=093'
 video.src='lessons/'+file+'.mp4?v=093'
 video.setAttribute('aria-label','Play or pause '+name)
 if(!reduced.matches)video.play().catch(()=>{})
 $('#lessonProgress').value=i+1
 $('#lessonBack').disabled=!i
 $('#lessonNext').textContent=i+1===tutorialSteps.length?'LET’S PLAY':'NEXT'
}
const lessonClip=$('#lessonVideo')
function toggleLesson(){
 if(lessonClip.paused)lessonClip.play().catch(()=>{})
 else lessonClip.pause()
}
lessonClip.onclick=toggleLesson
lessonClip.onkeydown=e=>{
 if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();toggleLesson()}
}
$('#lessonSkip').onclick=()=>course.close()
$('#lessonNext').onclick=()=>lessonIndex+1===tutorialSteps.length?course.close():teach(lessonIndex+1)
$('#lessonBack').onclick=()=>{if(lessonIndex>0)teach(lessonIndex-1)}
course.addEventListener('close',()=>{
 const v=$('#lessonVideo');v.pause();v.removeAttribute('src');v.load()
 localStorage.tutorialSeen='yes';socialReady()
 if(hall.link&&view==='menu')menuRoom('friends')
})
