const tutorialSteps=[["dodge", "GET MOVING", "Choose Online or Practice in Quick Play. In Classic, turn every rival into a ball to win.", "Use the stick or tilt to run. Swipe on open court on the action side to dash. The marks by your feet show when it's ready.", "WASD to move   /   Shift to dash"], ["throw", "PICK UP & THROW", "At GO, run to a gold ball on your dashed line and tap Pick Up. An extra ball in the middle is fair game.", "Hold Throw to charge and drag to aim. Release to fire or pull down to cancel. You cannot move, catch or dash while charging.", "E to pick up   /   Hold Space   /   Arrows to aim   /   X to cancel"], ["curve", "BEND A SHOT", "Aim first. While holding Throw, slide the left stick sideways to bend the ball around a defender.", "Lift your left thumb to straighten the shot. Keep it in place until you release Throw to keep the bend.", "Hold A or D while charging"], ["catch", "TIME THE CATCH", "Tap Catch as the ring turns green. Too early and you\u2019ll need to wait before trying again.", "Hands full? Tap Drop to leave the ball at your feet. Catch replaces Throw right away. Tap it to catch the incoming ball.", "E to drop   /   C or Space to catch"], ["super", "SUPER SHOT", "Full charge sends the ball through everyone in its path until somebody catches it.", "Catch before the first hit to slide back with a shield. It reflects shots into either team. Later catches stop the ball without the shield.", "C just before impact"], ["parry", "PICK YOUR POWER", "Tap your character before a match to change your hero, ability and skin. Each hero keeps their own passive.", "Use Parry just before impact, or arm a shot ability before charging. Curve and Dash enhance your usual controls automatically.", "Q to activate your ability"], ["ultimate", "CHARGE YOUR ULT", "A takedown or catch fills one slot. Swipe up from your skill when full. With Dash or Curve, tap ULT.", "Luna shields each ally for one shot or 15 seconds. Hit Luna to break every shield.", "R to use your ultimate"], ["push", "YOU\u2019RE THE BALL", "Run with the left stick. On enemy ground your first view faces home. Cross midfield without lifting your thumb.", "Stopping keeps the same view. Run into another ball to push it. The arrow by the clock points home or to a teammate.", "WASD to run   /   G + 1-5 for a trick"], ["rescue", "GET BACK IN", "Tap Call to ask for a pickup. When a teammate holds you, tap Throw to request a launch.", "Steer a normal friendly throw with the left stick. Hit a rival to return to play. Super shots follow their original path.", "F to call   /   A and D to steer"], ["out", "STAY IN PLAY", "If a rival picks you up or catches you in flight, you\u2019re out until the match ends. A deflection alone won\u2019t eliminate you.", "Watch your teammates with the side arrows. The log shows hits, catches, revivals and who eliminated whom.", "Tab to switch teammates"], ["extra", "OVERTIME", "After three minutes, teams tied on players standing, balls and eliminations get one extra minute.", "Shots fly 10% faster. The first hit or elimination wins. If neither team scores, it\u2019s a draw.", "Watch for the gold OT clock"], ["dance", "EQUIP A DANCE", "In Locker Room, open Emotes & Dances. Pick a dance, tap a slot and confirm. All five slots can hold dances.", "Stand still. Hold Emote, drag to your dance and release. A quick tap uses slot 1. Moving cancels a dance.", "Hold F, press 1-5 and release F"], ["tricks", "BALL TRICKS", "Find Ball Tricks beside Dances. Preview a move before unlocking it for all heroes. Big Cheer is free.", "On the ground as a ball, hold Tricks and drag to a move. Release to perform it. Tap Call separately to ask for a pickup.", "Hold G and press 1-5   /   F to call"]];
// One lobby for the browser and Android. Only public player names reach this UI.
const hall={
 socket:null,ready:false,blocked:false,retry:0,expect:false,edition:0,timer:null,squads:false,events:0,version:0,menuOnline:false,practice:false,
 friends:[],requests:[],sent:[],invites:[],room:null,pending:false,friendsFromHome:false,legacy:null,approved:'',starting:'',
 hits:[],query:'',debounce:0,note:'',lookup:false,
 link:location.hash.match(/^#friend=([A-Za-z0-9_-]{1,12})$/)?.[1]||''
}
const lobbyURL='wss://178.104.245.139/lobby'
const panel=document.getElementById('friendsPanel')
const onlineHome=()=>accountAllowed()&&(hall.menuOnline||!!live.user)&&!hall.practice
const liveLevel=()=>live.user&&live.account?.inventory
const countInvites=()=>hall.invites.length+hall.requests.length+(hall.legacy?1:0)
$('#homeIdentity').onclick=()=>{
 if(live.user&&!live.queue&&!working&&!zipBusy){hall.practice=!hall.practice;refreshMenu()}
}
function refreshMenu(){
 if(view!=='menu')return
 syncPractice();settlePractice()
 const net=onlineHome()
 if(net!==live.active){switchAccount(net);paintCharacter(playerBook())}
 $('#menu').classList.toggle('online',net)
 $('#homeProfile small').textContent=net?(live.account?.name||'Sign in'):playerName()
 $('#homeLeague').setAttribute('aria-label',net?'Ranked leaderboard':'Practice leaderboard')
 $('#homeFriends span').textContent='FRIENDS'+(countInvites()?'  '+countInvites():hall.room?'  /  LOBBY':'')
 $('#homeIdentity').disabled=!live.user
 $('#homeIdentity').textContent=live.user?(net?(liveLevel()?'ONLINE':'SYNCING'):'PRACTICE')+'   /   SWITCH':net?'ONLINE'+(live.account?.season?'  /  SEASON '+live.account.season:''):hall.menuOnline?'PRACTICE':'ON THIS DEVICE'
 homeWallet();homeFriends(net||!!live.user&&hall.menuOnline)
}
// Check public status only while the menu is visible. A manual Practice selection wins for this visit.
let pulseAt=0,checkingPulse=false
async function checkCourt(force=false){
 if(!accountAllowed())return
 if(view!=='menu'||checkingPulse||!force&&Date.now()-pulseAt<16000)return
 checkingPulse=true;pulseAt=Date.now()
 try{
  const conf=await fetch('court-config.json?v=0930',{cache:'no-store'}).then(r=>r.json())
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
 stopWatching();$('#inviteBanner').hidden=true
 const ws=hall.socket
 Object.assign(hall,{socket:null,ready:false,blocked:false,retry:0,squads:false,autoRanked:false,events:0,version:0,friends:[],requests:[],sent:[],invites:[],
  room:null,legacy:null,approved:'',starting:'',hits:[],query:'',note:''})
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
   if(hall.socket===ws&&user===live.user)ws.send(JSON.stringify({type:'hello',token,squads:1,edition:94,growth:1,scaled:1,race:1,split:1,deep:1,runners:1}))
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
  hall.expect=false;$('#inviteBanner').hidden=true
  if(follow.active)endViewing(false,'Viewing interrupted.')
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
 case 'clubs':return clubSheet.receive(msg)
 case 'welcome':
  if(msg.version!==4){hall.blocked=true;hall.socket?.close();return}
  hall.autoRanked=msg.autoRanked===1
  hall.edition=msg.edition||0;hall.squads=msg.squads===1;hall.ready=true;hall.version=msg.social||1;hall.events=msg.events||0;hall.retry=0
  if(!hall.events)casualEvent=0
  liveChanged(true)
  sendLobby('friends')
  if(hall.query)searchNames()
  break
 case 'watchStart':return startViewing(msg)
 case 'watchFrame':
  if(follow.active&&msg.nonce===follow.nonce){
   follow.last=Date.now()
   receive(atob(msg.data),aimGain(),false)
  }
  return
 case 'watchEnd':
  if(follow.nonce&&msg.nonce===follow.nonce)endViewing(false,msg.note)
  return
 case 'friendCard':return friendProfile(msg)
 case 'nameResult':return nameResult(msg)
 case 'message':live.queue?.note?.(msg);return
 case 'seat':live.queue?.seat?.(msg);return
 case 'frame':
  if(live.queue?.stream&&msg.session===live.slot&&msg.nonce===live.queue.nonce)live.queue.frame(msg.data)
  return
 case 'error':
  if(live.queue?.socket)onlineLost(msg.note)
  else hall.note=msg.note
  break
 case 'note':
  hall.note=msg.note
  if(hall.expect||playerDialog.open){
   hall.expect=false
   if(playerDialog.open)playerNote(msg.note)
   else if(view==='setup')tip(msg.note)
  }
  draft.notice(msg.note);break
 case 'suggestions':
  if(msg.query!==hall.query)return
  hall.lookup=false;hall.hits=msg.names;break
 case 'friends':
  hall.friends=msg.friends.sort((a,b)=>(b.together||0)-(a.together||0)||Number(b.online)-Number(a.online)||a.name.localeCompare(b.name));hall.requests=msg.requests;hall.sent=msg.sent||[];break
 case 'invite':hall.legacy=msg;break
 case 'party':
  if(msg.party?.id!==hall.room?.id)$('#friendList').scrollTop=0
  hall.room=msg.party;hall.invites=msg.invites||[];showInvitation()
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
 if(!accountAllowed())return
 if(!liveLevel()||live.queue)return
 if(turn.open){hall.pending=true;return}
 hall.note=hall.query='';hall.hits=[];hall.lookup=false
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
 if(!hall.room&&hall.edition>=94){
  hall.expect=sendLobby('quickInvite',{name:f.name,hero,team,arena:court,event:court===5?11:live.kind==='casual'?casualEvent:0})
  return
 }
 if(hall.squads&&(!hall.room||hall.room.modern))return draft.invite(f.name)
 sendLobby('offer',{name:f.name,team,arena:court})
}
function homeFriends(online){
 const list=$('#recentFriends')
 // Keep keyboard focus while an unchanged presence packet arrives.
 const key=JSON.stringify([online||!!live.user,!!live.user,hall.ready,hall.friends])
 if(key===list.dataset.key)return
 list.dataset.key=key
 const prior=list.scrollTop
 list.replaceChildren()
 if(!online&&!live.user)return
 if(!live.user){
  list.innerHTML='<button id="googleHome"><span>GOOGLE SIGN-IN</span></button><button data-room="match"><span>EMAIL / REGISTER</span></button>'
  $('#googleHome').onclick=()=>{unlock();fx(14);googleLogin()}
  return
 }
 if(!hall.friends.length){
  list.innerHTML='<button data-room="friends"><span>'+(hall.ready?'ADD FRIENDS':'CONNECTING')+'</span></button>';return
 }
 list.innerHTML='<button class="findFriend" data-room="friends"><span>SEARCH / ADD FRIENDS</span></button>'
 for(const f of hall.friends){
  const el=document.createElement('div')
  el.className='recent'
  el.innerHTML='<i class="headshot" style="--tint:'+(frameTints[f.frame]||frameTints[0])+'" data-portrait="'+(+f.avatar||0)+'"></i><button class="viewName"><strong>'+safe(f.name)+'</strong><small>'+(hall.ready&&f.online?'ONLINE':'OFFLINE')+' &nbsp; '+(+f.together||0)+(f.together===1?' GAME':' GAMES')+'</small></button>'
  el.firstChild.onclick=el.lastChild.onclick=()=>{menuRoom('friends');readFriend(f.name,true)}
  if(hall.ready&&f.online){
   const add=document.createElement('button')
   add.innerHTML=f.playing?watchIcon:addMark;add.setAttribute('aria-label',(f.playing?'Watch ':'Invite ')+f.name)
   add.onclick=()=>{
    if(view!=='menu'||!hall.ready||!liveLevel())return
    lastButton=$('#homeFriends');menuRoom('friends')
    if(panel.open)f.playing?watchFriend(f.name):inviteFriend(f)
   }
   el.append(add)
  }
  list.append(el)
 }
 mountPortraits(list);list.scrollTop=prior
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
 if(!hall.query&&accountAllowed())row('CLUBS   /   30 PLAYERS',['OPEN',clubSheet.open])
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
  row(hall.friends.length?hall.friends.filter(f=>f.online).length+' / '+hall.friends.length+' ONLINE':'PLAY WITH FRIENDS',
   ['CREATE A LOBBY',()=>draft.invite('')]).className='friendSummary'
 }else if(!hall.query){
  const n=+localStorage.size||3
  row('PRIVATE MATCH',[n+'v'+n,()=>{localStorage.size=n%5+1;renderFriends()}],
   [venues[court],()=>{court=(court+1)%9;;choose(0);renderFriends()}])
 }
 function action(type,name){
  $('#nameSearch').blur();$('#nameSearch').value='';searchNames();sendLobby(type,{name})
 }
 function showName(n){
  const f=matchName(hall.friends,n),request=matchName(hall.requests,n),sent=matchName(hall.sent,n)
  if(f){
   const member=p?.modern&&p.members.find(x=>x.name===f.name)
   if(member){
    const el=row(f.name+(member.joined?'   IN LOBBY':'   INVITED'))
    nameButton(el,f.name);return
   }
   const el=row(f.name)
   nameButton(el,f.name)
   el.insertAdjacentHTML('beforeend',rankFor(f.trophies??100).art)
   const status=document.createElement('small')
   status.textContent=hall.ready&&f.online?'ONLINE':'OFFLINE'
   status.className='presence '+(hall.ready&&f.online?'here':'away')
   el.append(status)
   const invite=document.createElement('button')
   invite.type='button';invite.className='plusInvite';invite.setAttribute('aria-label','Invite '+f.name);invite.innerHTML=addMark
   if(f.playing){
    invite.textContent='WATCH';invite.className='watchNow';invite.setAttribute('aria-label','Watch '+f.name)
   }
   if(!hall.ready||!f.online){invite.disabled=true;invite.setAttribute('aria-label',f.name+' is offline')}
   invite.onclick=()=>{fx(14);if(f.playing)watchFriend(f.name);else inviteFriend(f)}
   el.append(invite)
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
   if(invite.modern)return acceptInvite(invite)
   hall.approved=invite.id;sendLobby('ready',{id:invite.id})
  }],['DECLINE',()=>sendLobby('leaveParty',{id:invite.id})])
 }
 for(const [group,names] of [['FRIEND REQUESTS',hall.requests],['MY FRIENDS',hall.friends.map(x=>x.name)],['REQUESTS SENT',hall.sent]]){
  if(names.length){
   if(group!=='MY FRIENDS'||p||!hall.squads||hall.requests.length||hall.invites.length)label(group)
   names.forEach(showName)
  }
 }
 if(!hall.friends.length&&!hall.requests.length&&!hall.sent.length)label('Find your teammates by username or invite them with a link.')
}
function startFriends(m){
 if(!panel.open||view!=='setup'||document.hidden||live.queue||!fresh()||!liveLevel()||live.busy)return
 if(!/^[A-HJ-NP-Z2-9]{6}$/.test(m.group)||m.group==='PUBLIC'||!Number.isInteger(m.team)||m.team<1||m.team>5)return
 hall.legacy=null;hall.approved=hall.starting=''
 hall.friendsFromHome=false;panel.close();live.group=m.group;live.kind='private';localStorage.size=m.team
 if(Number.isInteger(m.arena)&&m.arena>=0&&m.arena<venues.length)court=m.arena

 choose(0);findMatch()
}
function searchNames(){
 const term=hall.query=$('#nameSearch').value.trim().toLowerCase()
 hall.hits=[];hall.note='';hall.lookup=false;clearTimeout(hall.debounce)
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
// Clubs use the signed-in lobby. Never infer a reward or rank from local play.
const clubSheet=(()=>{
 const marks=['★','◆','▲','✦'],colors=['CYAN','GOLD','CORAL','MINT','LILAC']
 const sheet=document.createElement('dialog')
 sheet.className='courtWindow';sheet.id='clubSheet';sheet.setAttribute('aria-label','Clubs')
 sheet.innerHTML='<header><h2>CLUBS</h2><button data-club="view">REFRESH</button><button data-club="back">BACK</button></header><p role="status"></p><div class="clubBody"></div>'
 document.body.append(sheet)
 const status=sheet.querySelector('p'),body=sheet.lastElementChild
 const button=(action,title,style='')=>'<button class="'+style+'" data-club="'+action+'">'+title+'</button>'
 const tabs=()=>'<div class="clubTabs">'+button('view','MY CLUB')+button('wars','48H WARS')+button('leaders','TOP CLUBS')+'</div>'
 const crest=c=>'<strong class="crest tone'+c.color+'">'+marks[c.mark]+' &nbsp;'+safe(c.name)+'</strong>'
 const remaining=end=>{
  const min=Math.max(0,Math.ceil((end-Date.now()-live.delta)/60000))
  return Math.floor(min/60)+'h '+min%60+'m left'
 }
 let state,mine,timer,mark=0,color=0,arena=0
 function note(text){status.textContent=text;sheet.scrollTop=0}
 function render(html){body.innerHTML=html;note('')}
 function send(action,params={}){
  if(timer)return
  if(!accountAllowed()||!live.user||!sendLobby('clubs',{action,...params}))return note('Reconnect to the lobby and refresh.')
  note('Syncing club…')
  timer=setTimeout(()=>{timer=0;note('No reply. Refresh to check your club.')},10000)
 }
 function board(wars){
  const rows=state.board||[]
  return '<h3>'+(wars?'48H XP STANDINGS':'TOP CLUBS &nbsp; / &nbsp; ALL TIME')+'</h3>'+
   (rows.map((c,i)=>'<div class="clubRow"><b>'+(i+1)+'</b>'+crest(c)+'<span>'+(wars?c.score+' PTS':c.xp+' XP')+' &nbsp; '+c.size+'/30</span>'+
    (!wars&&!mine&&c.size<30?button('seat'+i,'JOIN','primary'):'')+'</div>').join('')||
    (wars?'No scores yet. Play a public match to lead.':'Create the first club.'))
 }
 function standings(wars){
  const last=state.winner
  render(tabs()+(wars?'<h3>WEEKLY DUEL &nbsp; / &nbsp; 48H</h3><p>'+safe(state.duel||'Join a club to compete.')+'</p>'+
   (state.warAction?button(state.warAction,safe(state.warLabel),'primary'):'')+
   '<p>First 5 Ranked games each. 3 points per win, 1 per draw. Winners earn 25 club trophies. Contributors can claim the Orbit frame and a Deep Orbit skin.</p>'+
   '<h3>PUBLIC MATCH RACE &nbsp; / &nbsp; '+remaining(state.warEnd)+'</h3>'+
   (last?'<p>Last winner &nbsp; '+crest(last)+' &nbsp; '+last.score+' PTS</p>':''):'')+board(wars))
 }
 function home(){
  const goals=[['games','MATCHES'],['wins','WINS'],['catches','CATCHES']].map(([k,label])=>
    '<div>'+label+' &nbsp; '+mine[k]+'/'+mine.targets[k]+'<progress value="'+mine[k]+'" max="'+mine.targets[k]+'"></progress></div>').join('')
  render('<div class="clubRow">'+crest(mine)+'<span>LV '+mine.level+' &nbsp; '+mine.xp%100+'/100 XP</span>'+button('roster','ROSTER '+mine.size+'/30')+'</div>'+
   tabs()+'<div class="clubWeek"><section><h3>WEEKLY CHEST &nbsp; / &nbsp; '+mine.gold+' '+walletArt('coin')+' &nbsp; / &nbsp; '+remaining(state.weekEnd)+'</h3>'+
   '<div class="clubGoals">'+goals+'</div>'+
   (mine.ready?button('claim','OPEN CHEST','primary'):'<p>'+(mine.claimed?'Chest opened this week.':'Play a public match and finish all three goals together.')+'</p>')+
   '</section><section><h3>HOME COURT &nbsp; / &nbsp; '+(mine.cups||0)+' CLUB TROPHIES</h3>'+
   button('play','QUICK PLAY &nbsp; / &nbsp; '+cap(venues[mine.arena])+' +'+(mine.bonus||1),'cyan')+
   '<p>Play +1 XP &nbsp; / &nbsp; Win +3 XP &nbsp; / &nbsp; Boost at LV 2 &amp; 4</p>'+
   (mine.canKit?button('uniform','UNLOCK TEAM UNIFORM &nbsp; / &nbsp; '+safe(mine.kit),'primary'):
    '<p>'+safe(mine.kit||'Team kit')+' &nbsp; / &nbsp; '+(mine.gotKit?'Equip in Locker Room':'Level 2 uniform • contribute this week')+'</p>')+'</section></div>')
 }
 function roster(){
  render(tabs()+'<h3>WEEKLY CONTRIBUTIONS &nbsp; / &nbsp; '+mine.size+' OF 30</h3>'+mine.members.map((s,i)=>
   '<div class="clubRow"><b>'+(i+1)+'</b><strong class="'+(s.self?'tone1':'')+'">'+safe(s.name)+(s.captain?' ★':'')+'</strong><span>'+s.points+' PTS</span></div>').join('')+
   button('leave','LEAVE CLUB'))
 }
 function form(create=false,name=''){
  render('<label>'+(create?'NEW CLUB &nbsp; / &nbsp; 3–16 CHARACTERS':'CLUB NAME')+
   '<input autocomplete="off" maxlength="16" spellcheck="false" placeholder="Enter an exact name" value="'+safe(name)+'"></label>'+
   (create?'<div id="clubPreview"></div><div class="clubTabs">'+button('mark','CREST')+button('color','COLOR')+button('arena','COURT')+'</div>'+
     '<p>Each public match on your home court earns 1 extra point.</p><div class="clubTabs">'+button('view','CANCEL')+button('create','CREATE CLUB','primary')+'</div>':
     '<div class="clubTabs">'+button('join','JOIN','primary')+button('new','CREATE CLUB','cyan')+button('wars','48H WARS')+'</div>'+board(false)))
  if(create)preview()
  body.querySelector('input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)body.querySelector('.primary').click()}
 }
 function preview(){
  $('#clubPreview').innerHTML=crest({mark,color,name:colors[color]+'   /   '+cap(venues[arena])})
 }
 function play(){
  if(hall.room||!fresh()||!hall.ready||working||live.queue)return note('Leave any team lobby and wait for Live to sync.')
  court=mine.arena;live.kind='casual';casualEvent=court===5?playground:0
  hall.friendsFromHome=false;sheet.close();panel.close()
  switchAccount(true);choose(0);openSheet('match')
 }
 function receive(msg){
  if(!sheet.open||!panel.open)return
  clearTimeout(timer);timer=0
  if(msg.note)return note(msg.note)
  state=msg;mine=msg.mine
  if(['wars','enterWar','prize','leaders'].includes(msg.action))standings(msg.action!=='leaders')
  else if(mine)home()
  else form()
 }
 sheet.onclick=e=>{
  const action=e.target.closest('[data-club]')?.dataset.club
  if(action==='back')return sheet.close()
  if(!action||timer)return
  const name=body.querySelector('input')?.value.trim()
  switch(action){
   case 'new':return form(true,name)
   case 'mark':mark=(mark+1)%marks.length;return preview()
   case 'color':color=(color+1)%colors.length;return preview()
   case 'arena':arena=(arena+1)%venues.length;return preview()
   case 'create':return send(action,{name,mark,color,arena})
   case 'join':return send(action,{name})
   case 'play':return play()
   case 'roster':return roster()
   case 'leave':return render('<p>Leave '+safe(mine.name)+'? Your contribution resets. An empty club is deleted.</p>'+button('view','STAY','cyan')+button('confirm','CONFIRM LEAVE'))
   case 'confirm':return send('leave',{name:mine.name.toLowerCase()})
   default:if(action.startsWith('seat'))return send('join',{name:state.board[+action.slice(4)].name})
    send(action)
  }
 }
 panel.addEventListener('close',()=>sheet.close())
 sheet.onclose=()=>{clearTimeout(timer);timer=0;state=mine=null;render('')}
 return {open:()=>{if(panel.open&&accountAllowed()){sheet.showModal();send('view')}},receive}
})()
panel.addEventListener('close',()=>{
 if(follow.profile){
  follow.direct=false
  if(playerDialog.open)playerDialog.close()
  follow.profile=''
 }
 if(follow.nonce&&!follow.active)stopWatching()
 queueMicrotask(showInvitation)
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
// All commands below use the authenticated social socket. The observer
// never gets a match session, a queue, or an input channel.
const playerDialog=$('#playerPanel')
const follow={nonce:'',active:false,finished:'',name:'',last:0,profile:'',prior:null}
const watchIcon='<svg class="plus" viewBox="0 0 32 32" aria-hidden="true"><path fill="#101431" d="M6 2L29 16 6 30Z"/></svg>'
function nameButton(row,name){
 const b=document.createElement('button')
 b.textContent=name;b.className='viewName';b.setAttribute('aria-label','View profile of '+name)
 b.onclick=()=>readFriend(name)
 row.firstElementChild.replaceWith(b)
}
function readFriend(name,direct=false){
 if(!panel.open||playerDialog.open)return
 follow.profile=name;follow.direct=direct;follow.position=$('#friendList').scrollTop
 panel.classList.add('viewingFriend')
 showCard(name,'<p role="status">Loading player profile…</p>')
 if(!direct&&history.state?.ballOut==='room')history.pushState({...history.state,friend:true},'','#court')
 if(hall.edition<94||!sendLobby('friendProfile',{name}))return playerNote('Reconnect to see player profiles.')
 follow.timeout=setTimeout(()=>{if(follow.profile===name&&playerDialog.open)playerNote('No reply. Go back and try again.')},8000)
}
window.addEventListener('popstate',()=>{
 if(follow.profile&&playerDialog.open&&!history.state?.friend)playerDialog.close()
})
playerDialog.addEventListener('close',()=>{
 if(playerDialog.open||!panel.classList.contains('viewingFriend'))return
 clearTimeout(follow.timeout)
 panel.classList.remove('viewingFriend')
 follow.profile=''
 if(history.state?.friend)history.back()
 if(!panel.open)return
 if(follow.direct){follow.direct=false;panel.close();return}
 $('#friendList').scrollTop=follow.position||0
})
function playerNote(note){
 const el=playerDialog.querySelector('p[role="status"]')
 if(el)el.textContent=note
 const submit=playerDialog.querySelector('button[type="submit"]')
 if(submit)submit.disabled=false
}
function showCard(title,body){
 if(playerDialog.contains($('#inviteBanner')))document.body.appendChild($('#inviteBanner'))
 playerDialog.innerHTML='<header><h2>'+safe(title)+'</h2><button type="button">BACK</button></header>'+body
 playerDialog.querySelector('header button').onclick=()=>playerDialog.close()
 if(!playerDialog.open)playerDialog.showModal()
}
function friendProfile(data){
 if(!panel.open||!data.name||data.name!==follow.profile||live.queue)return
 clearTimeout(follow.timeout)
 panel.classList.add('viewingFriend')
 const games=+data.played||0,cups=+data.trophies||0,wins=+data.wins||0
 const achievements=catalog('achievements'),earned=i=>!!(data.achievements&1<<i)
 const count=achievements.filter((a,i)=>earned(i)).length
 const hero=+data.hero||0,rank=rankFor(cups),[tier,min,next,promotion]=catalog('climb',0,cups,false)[0]
 const list=data.heroWins||[],best=Math.max(1,...list)
 const pins=showcaseIds(data.showcase||0).filter(earned)
 const top=pins.length?pins:catalog('rarity').map(r=>+r[0]).filter(earned).slice(0,3)
 const medal=(i,pinned=false)=>{
  const held=earned(i),name=safe(achievements[i][1]),tag=pinned?'div':'button'
  return '<'+tag+' class="friendAward '+(held?'earned':'')+'" style="--ribbon:'+medalColors[i%8]+'">'+
   medalMark(held,i)+'<span>'+name+(pinned?'':'<small>'+(held?'EARNED':'LOCKED')+'</small>')+'</span></'+tag+'>'
 }
 const order=achievements.map((a,i)=>(i+12)%achievements.length)
 const info=games?'Season '+Number(data.season||1)+' &nbsp; / &nbsp; '+(Number(data.hits||0)/games).toFixed(1)+' hits and '+(Number(data.outs||0)/games).toFixed(1)+' outs per match':'No matches yet'
 const actions='<button id="removeFriend">REMOVE FRIEND</button>'+
  (data.online&&!hall.room?.members?.some(m=>m.name===data.name)?'<button id="profileAction">'+(data.playing?'WATCH MATCH':'INVITE TO LOBBY')+'</button>':'')
 showCard(data.name,'<section class="friendRecord">'+
  '<div class="publicRank"><i class="headshot" style="border:3px solid '+(frameTints[data.frame]||frameTints[0])+'" data-portrait="'+Number(data.avatar??hero)+'"></i><strong>'+heroes[hero]+'<small>'+(data.online?'ONLINE':'OFFLINE')+'</small></strong>'+
  rank.art+'<b>'+safe(tier)+'<small>'+cups+' trophies</small></b>'+
  '<div class="friendClimb" style="--rank:'+rank.tint+'">'+tinyBar(cups-min,Math.max(1,next-min))+'<small>'+(next-cups)+' trophies to '+safe(promotion)+'</small></div></div>'+
  '<nav aria-label="Jump to section">'+['STATS','HEROES','MEDALS &nbsp; '+count+' / '+achievements.length].map((label,i)=>'<button data-friendpage="'+i+'">'+label+'</button>').join('')+'</nav>'+
  '<div id="friendPage" class="profileScroll" tabindex="0" aria-label="Player record">'+
  (top.length?'<div class="friendPins"><h3>'+(pins.length?'SHOWCASE':'RAREST')+'</h3>'+top.map(i=>medal(i,true)).join('')+'</div>':'')+
  recordBoard(wins,games,[['WINS',wins],['BEST',data.peak??cups],['STREAK',data.streak],['HITS',data.hits],['RANKED',data.ranked],['OUTS',data.outs]])+
  '<small>'+info+'</small><h3 id="friendHeroes">WINS BY HERO</h3>'+
  '<div class="heroWins">'+heroes.map((name,i)=>'<div style="--tint:'+medalColors[i]+'"><i data-portrait="'+i+'" class="headshot"></i>'+name+'<div><b style="width:'+100*(list[i]||0)/best+'%"></b></div>'+Number(list[i]||0)+(list[i]>=1000?'+':'')+'</div>').join('')+'</div>'+
  '<h3 id="friendCase">TROPHY CASE &nbsp; / &nbsp; '+count+' OF '+achievements.length+' EARNED</h3>'+
  '<div class="friendMedals">'+order.map(i=>medal(i)).join('')+'</div><small role="status"></small></div></section>'+
  '<footer class="friendActions">'+actions+'</footer>')
 const page=$('#friendPage'),tabs=playerDialog.querySelectorAll('[data-friendpage]')
 const sections=[null,$('#friendHeroes'),$('#friendCase')]
 function mark(){
  const n=page.scrollTop+1>=sections[2].offsetTop?2:page.scrollTop+1>=sections[1].offsetTop?1:0
  tabs.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===n))
 }
 tabs.forEach((btn,i)=>btn.onclick=()=>{page.scrollTop=sections[i]?.offsetTop||0;mark()})
 page.onscroll=mark;mark();mountPortraits(playerDialog)
 page.querySelectorAll('.friendMedals button').forEach((btn,i)=>btn.onclick=()=>{
  const index=order[i],notice=page.querySelector('[role="status"]')
  notice.textContent=achievements[index][1]+'   /   '+(achievements[index][4]||'').split(' / ')[0]
  btn.after(notice)
  notice.scrollIntoView({block:'nearest'})
 })
 const footer=playerDialog.querySelector('.friendActions')
 function bindActions(){
  $('#removeFriend').onclick=()=>{
   footer.innerHTML='<button id="keepFriend">KEEP FRIEND</button><button id="confirmRemoval">REMOVE '+safe(data.name)+'</button>'
   $('#keepFriend').onclick=()=>{footer.innerHTML=actions;bindActions()}
   $('#confirmRemoval').onclick=()=>{
    if(!sendLobby('remove',{name:data.name}))friendMessage('Reconnect to remove a friend.')
    playerDialog.close()
   }
  }
  if($('#profileAction'))$('#profileAction').onclick=()=>{
   follow.direct=false;playerDialog.close()
   if(data.playing)watchFriend(data.name)
   else inviteFriend(data)
  }
 }
 bindActions()
}
function playerEntry(join=false){
 const name=live.active?live.account?.name:playerName()
 showCard(join?'JOIN A LOBBY':'CHANGE NAME',
  '<form><label>'+(join?'LOBBY CODE':'PLAYER NAME')+
  '<input required maxlength="'+(join?6:12)+'" autocapitalize="'+(join?'characters':'none')+'" autocomplete="off" spellcheck="false" autocorrect="off" placeholder="'+(join?'Six characters':'Player name')+'" value="'+(join?'':safe(name||''))+'"></label>'+
  '<p role="status">'+(join?'Enter the code from your friend’s lobby.':live.active?'Friends can find you by this name.':'Used in Practice on this device.')+'</p>'+
  '<button type="submit">'+(join?'JOIN LOBBY':'SAVE NAME')+'</button></form>')
 const input=playerDialog.querySelector('input')
 input.focus();input.select()
 const form=input.form
 form.onsubmit=e=>{
  e.preventDefault()
  const value=input.value.trim(),code=value.toUpperCase()
  if(join?(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)||code==='PUBLIC'):!/^[a-zA-Z0-9_-]{1,12}$/.test(value))
   return playerNote(join?'Use six characters. Skip I, O, 0 and 1.':'Use 1 to 12 letters, numbers, - or _.')
  if(!live.active&&!join){localStorage.nick=value;playerDialog.close();openSheet('profile');return}
  if(hall.edition<94||!hall.ready)return playerNote('Reconnect to the live lobby first.')
  const submit=form.querySelector('button');submit.disabled=true
  if(join)hall.expect=sendLobby('joinCode',{code,hero})
  else sendLobby('rename',{name:value})
  setTimeout(()=>{if(form.isConnected&&submit.disabled)playerNote('No reply. Check your connection.')},8000)
 }
}
function nameResult(msg){
 if(!msg.ok)return playerNote(msg.note)
 if(live.account)live.account.name=msg.name
 localStorage.nick=msg.name
 if(playerDialog.open)playerDialog.close()
 if(tab==='profile'&&view==='setup')openSheet('profile')
 refreshMenu()
}
function showInvitation(){
 const el=$('#inviteBanner'),i=hall.invites.find(x=>x.modern)
 if(!i||hall.room||!hall.ready||!liveLevel()||live.queue||follow.active||!['menu','setup','end'].includes(view)||
    turn.open||editing||zipBusy||awardActive||rise||emoteStudio||working||live.busy||paused||round?.next||$('#tutorial').open||$('#question').open){
  el.hidden=true;return
 }
 const parent=playerDialog.open?playerDialog:panel.open?panel:document.body
 if(parent!==el.parentNode)parent.prepend(el)
 if(!el.hidden&&el.dataset.key===i.id)return
 el.dataset.key=i.id;el.hidden=false
 el.querySelector('strong').textContent=i.host+' invited you'
 el.querySelector('small').textContent=i.team+'v'+i.team+'   /   '+(modes[i.event]?.[1]||venues[i.arena])
 const [yes,no]=el.querySelectorAll('button')
 yes.onclick=()=>acceptInvite(i)
 no.onclick=()=>{el.hidden=true;sendLobby('leaveParty',{id:i.id})}
 if(!reduced.matches)el.animate([{opacity:.2,translate:'0 -24px'},{opacity:1,translate:'0 0'}],{duration:180,easing:'ease-out'})
 fx(14,.94)
}
function acceptInvite(i){
 if(live.queue||follow.active||hall.room||working||live.busy||!hall.ready||view==='game')return
 $('#inviteBanner').hidden=true
 hall.expect=sendLobby('joinParty',{id:i.id,hero})
}
function watchFriend(name){
 if(live.queue||!fresh()||!panel.open||hall.room)return friendMessage('Leave your lobby to watch a friend.')
 const nonce=follow.nonce=randomKey()
 follow.name=name;follow.finished=''
 if(!sendLobby('watch',{name,nonce}))return stopWatching()
 friendMessage('Connecting to '+name+'…')
 setTimeout(()=>{if(nonce===follow.nonce&&!follow.active)endViewing(false,'Match unavailable.')},7000)
}
function stopWatching(){
 if(follow.nonce)sendLobby('unwatch')
 follow.active=false;follow.nonce=''
 if(follow.prior){hero=follow.prior.hero;court=follow.prior.court;follow.prior=null}
}
async function startViewing(msg){
 if(follow.nonce!==msg.nonce||!msg.nonce||!panel.open||view!=='setup'||live.queue)return
 try{
  const setup=receive(atob(msg.hello),aimGain(),msg.ranked)
  if(setup<0||!watchMatch())throw Error('view')
  follow.active=true;follow.last=Date.now();follow.prior={hero,court}
  hall.friendsFromHome=false;panel.close()
  await loadCourt(setup%100)
  if(msg.nonce!==follow.nonce)return
  court=setup%100;hero=Math.floor(setup/100)%10
  enterGame()
 }catch{endViewing(false,'Could not open this match.')}
}
function endViewing(finished=false,reason=''){
 const active=follow.active
 stopWatching()
 if(finished){follow.finished=follow.name;return}
 if(active){showRoom('match');openFriends()}
 if(reason)friendMessage(reason)
}
for(const dialog of [playerDialog,turn,$('#question'),$('#tutorial')]){
 dialog.addEventListener('close',()=>queueMicrotask(showInvitation))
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
 video.poster='lessons/'+file+'.webp?v=0930'
 video.src='lessons/'+file+'.mp4?v=0930'
 video.setAttribute('aria-label','Play or pause '+name)
 if(!reduced.matches)video.play().catch(()=>{})
 $('#lessonProgress').max=tutorialSteps.length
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
