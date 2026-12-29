// One lobby for the browser and Android. Only public player names reach this UI.
const hall={
 socket:null,ready:false,blocked:false,retry:0,expect:false,edition:0,timer:null,squads:false,events:0,version:0,heroes:7,menuOnline:false,practice:localStorage.practice==='yes',
 friends:[],requests:[],sent:[],invites:[],hushed:new Set(),room:null,seated:null,pending:false,friendsFromHome:false,legacy:null,approved:'',starting:'',
 hits:[],query:'',debounce:0,note:'',lookup:false,
 link:location.hash.match(/^#friend=([A-Za-z0-9_-]{1,12})$/)?.[1]||''
}
const lobbyURL='wss://178.104.245.139/lobby'
const panel=document.getElementById('friendsPanel')
const onlineHome=()=>!families.id&&accountAllowed()&&(hall.menuOnline||!!live.user)&&!hall.practice
const liveLevel=()=>live.user&&live.account?.inventory
const countInvites=()=>hall.invites.length+hall.requests.length+(hall.legacy?1:0)
function refreshMenu(){
 if(view!=='menu')return
 syncPractice();settlePractice();settleTour()
 const net=onlineHome()
 if(net!==live.active){switchAccount(net);paintCharacter(playerBook())}
 $('#menu').classList.toggle('online',net)
 $('#homeFamily').classList.toggle('linked',!!families.id)
 $('#homeProfile small').textContent=families.id?live.account.name:net?(live.account?.name||Words.t('Sign in')):playerName()
 $('#homeSign').hidden=!accountAllowed()||!!live.user
 $('#homeFriends span').textContent=Words.t('FRIENDS')+(countInvites()?'  '+countInvites():'')
 homeWallet();homeFriends(net||!!live.user&&hall.menuOnline)
}
// Check public status only while the menu is visible. A saved Practice selection takes priority.
let pulseAt=0,checkingPulse=false
async function checkCourt(force=false){
 if(!accountAllowed())return
 if(view!=='menu'||checkingPulse||!force&&Date.now()-pulseAt<16000)return
 checkingPulse=true;pulseAt=Date.now()
 try{
  const conf=await fetch('court-config.json?v=0951',{cache:'no-store'}).then(r=>r.json())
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
  room:null,seated:null,legacy:null,approved:'',starting:'',hits:[],query:'',note:''})
 ws?.close()
}
function sendLobby(type,data={},ws=hall.socket){
 if(!hall.ready||ws?.readyState!==WebSocket.OPEN)return false
 const no=barred(data.hero||0)
 if(no){queueMicrotask(()=>onLobby({type:'note',note:no}));return true} // answered here as the lobby would, after the caller has noted that it waits
 ws.send(JSON.stringify({...data,type}))
 return true
}
/** A lost packet holds back everything behind it on its connection. While frames arrive, a second connection takes every other
 * frame and input, so the match goes on. The key comes over the first one and opens nothing else. take: handles a frame. */
function secondLine(ws,key,take){
 if(!key||ws.second)return
 const two=ws.second=new WebSocket(lobbyURL)
 two.onopen=()=>two.send(JSON.stringify({type:'line',key}))
 two.onmessage=e=>{if(two.paired)take(e);two.paired=true} // the first word is the answer to the key
 two.onclose=()=>setTimeout(()=>{if(ws.second===two)ws.second=null},5000)
}
// The connection for the next input: in turn, but never the one that is more congested.
function nextLine(ws){
 const two=ws?.second
 if(!two?.paired||two.readyState!==WebSocket.OPEN)return ws
 ws.turn=!ws.turn
 const [a,b]=ws.turn?[ws,two]:[two,ws]
 return a.bufferedAmount>b.bufferedAmount?b:a
}
// A hero this page has no picture and no rules for, from a newer lobby or a broken message: the first one stands in.
const knownHero=(key,v)=>(key==='hero'||key==='avatar')&&!(Number.isInteger(v)&&heroes[v])?0:v
function connectLobby(){
 if(!live.user||hall.socket||hall.blocked||document.hidden||!live.user.getIdToken)return
 const user=live.user,ws=hall.socket=new WebSocket(lobbyURL)
 ws.onopen=async()=>{
  try{
   const token=await user.getIdToken()
   if(hall.socket===ws&&user===live.user)ws.send(JSON.stringify({type:'hello',token,squads:1,edition:94,growth:1,scaled:1,race:1,split:1,deep:1,runners:1,rounds:1,clock:1,tech:1,votes:1,heroes:heroes.length}))
  }catch{ws.close()}
 }
 let key=''
 const take=event=>{
  if(ws!==hall.socket||user!==live.user)return
  let msg
  try{msg=JSON.parse(event.data,knownHero)}catch{return}
  if(msg.type==='welcome')key=msg.line
  else if(msg.type==='frame'&&live.slot)secondLine(ws,key,take)
  onLobby(msg)
 }
 ws.onmessage=take
 ws.onclose=e=>{
  ws.second?.close()
  if(ws!==hall.socket)return
  hall.expect=false;$('#inviteBanner').hidden=true
  if(follow.active)endViewing(false,Words.t('The picture stopped. Check your internet.'))
  draft.disconnected();hall.ready=hall.squads=false;hall.socket=null;hall.room=null;hall.approved=hall.starting=''
  if(e.code===4002||e.code===4001&&e.reason!=='token expired')hall.blocked=true
  if(live.queue?.stream)live.queue.relay()
  if(live.queue?.socket&&!live.slot)onlineLost(Words.t('The lobby lost its connection. Search again.'))
  renderFriends();refreshMenu();liveChanged(true)
  if(!hall.blocked)hall.timer=setTimeout(connectLobby,live.slot?1200:Math.min(30000,1500*2**hall.retry++))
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
  hall.resumes=msg.rounds===1;hall.edition=msg.edition||0;hall.squads=msg.squads===1;hall.ready=true;hall.version=msg.social||1;hall.events=msg.events||0;hall.heroes=msg.heroes||7;hall.retry=0
  if(!hall.events)casualEvent=0
  hall.seated=null;closeNotice('seated') // the referee names the seat again right after this, if there still is one
  live.queue?.resume?.()
  liveChanged(true)
  sendLobby('friends')
  if(!live.votes)sendLobby('homeParty') // a page that was loaded again shows no result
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
 case 'rematch':return rematchNews(msg)
 case 'seated':
  if(!live.slot){hall.seated=msg;showSeated()}
  return
 case 'frame':
  if(live.slot&&msg.session===live.slot&&msg.nonce===live.queue?.nonce)live.queue.frame?.(msg.data,true)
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
   else if(view==='menu')courtNotice(msg.note,'lobby')
  }
  if(view==='end'&&live.votes){live.votes.note=msg.note;rematchChanged()}
  draft.notice(msg.note);break
 case 'suggestions':
  if(msg.query!==hall.query)return
  hall.lookup=false;hall.hits=msg.names;break
 case 'friends':
  hall.friends=msg.friends.sort((a,b)=>(b.together||0)-(a.together||0)||Number(b.online)-Number(a.online)||a.name.localeCompare(b.name));hall.requests=msg.requests;hall.sent=msg.sent||[];break
 case 'invite':hall.legacy=msg;break
 case 'party':
  if(msg.party?.id!==hall.room?.id)$('#friendList').scrollTop=0
  hall.room=msg.party
  // The same lobby has a new number after each match. Whoever knows about it hears no second call.
  for(const i of msg.invites||[])if(!hall.invites.some(o=>o.id===i.id)&&hall.invites.some(o=>o.host===i.host))hall.hushed.add(i.id)
  hall.invites=msg.invites||[];showInvitation()
  draft.sync(msg.open||hall.expect)
  if(!hall.room)hall.starting=hall.approved=''
  break
 case 'votes':
  if(live.votes?.id===msg.id){live.votes=msg;rematchChanged()}
  return
 case 'launch':
  if(msg.squad)return draft.launch(msg)
  if(!msg.id||msg.id!==hall.room?.id||msg.id!==hall.approved&&msg.id!==hall.starting)return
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
 if(!panel.open||!hall.ready||!f.online)return friendMessage(Words.t('This friend is offline.'))
 if(hall.room&&!hall.room.owner)return friendMessage(Words.t('Only the host can invite.'))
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
 const room=hall.room?.modern?hall.room:null,lobbies=!hall.ready?[]:room?[room]:hall.invites.filter(i=>i.modern)
 const key=JSON.stringify([online||!!live.user,!!live.user,hall.ready,hall.friends,lobbies.map(i=>[i.id,i.playing,i.team,i.event,i.members?.filter(m=>m.joined).length])])
 if(key===list.dataset.key)return
 list.dataset.key=key
 const prior=list.scrollTop
 list.replaceChildren()
 if(!online&&!live.user)return
 if(!live.user){
  list.innerHTML=('<button id="googleHome"><span>'+Words.html('GOOGLE SIGN-IN')+'</span></button><button data-room="match"><span>'+Words.html('EMAIL OR NEW ACCOUNT')+'</span></button>')
  $('#googleHome').onclick=()=>{unlock();fx(14);googleLogin()}
  return
 }
 // The own lobby, or every one that waits for an answer: the way in stays here until it closes.
 for(const i of lobbies){
  const el=document.createElement('button')
  el.className='lobbyEntry slab '+(room?'aqua':'gold')
  el.innerHTML='<strong>'+(room?Words.t('YOUR LOBBY'):safe(i.host)+Words.t('’s lobby'))+'</strong><small>'+(room?room.members.filter(m=>m.joined).length+' '+Words.t('PLAYERS'):i.playing?Words.t('IN A MATCH'):i.team+'v'+i.team+' / '+cap(modes[i.event]?.[1]||''))+'</small><b>'+(room?Words.t('RETURN'):Words.t('JOIN'))+'</b>'
  el.onclick=()=>{clickSound();room?menuRoom('team'):acceptInvite(i)}
  list.append(el)
 }
 if(!hall.friends.length){
  list.insertAdjacentHTML('beforeend','<button data-room="friends"><span>'+(hall.ready?Words.t('ADD FRIENDS'):Words.t('CONNECTING'))+'</span></button>');return
 }
 list.insertAdjacentHTML('beforeend','<button class="findFriend" data-room="friends"><span>'+Words.html('SEARCH / ADD FRIENDS')+'</span></button>')
 for(const f of nearFirst(hall.friends)){
  const el=document.createElement('div')
  el.className='recent'
  el.innerHTML='<i class="headshot" style="--tint:'+(frameTints[f.frame]||frameTints[0])+'" data-portrait="'+(+f.avatar||0)+'"></i><button class="viewName"><strong>'+safe(f.name)+'</strong><small>'+(hall.ready&&f.online?Words.t('ONLINE'):Words.t('OFFLINE'))+' &nbsp;'+(+f.together||0)+(f.together===1?Words.t(' GAME'):Words.t(' GAMES'))+'</small></button>'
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
// Friends you can play with now come first.
const nearFirst=list=>[...list].sort((a,b)=>!!b.online-!!a.online||!!a.playing-!!b.playing)
function renderFriends(){
 if(!panel.open)return
 $('#friendNote').textContent=!hall.ready?(hall.blocked?Words.t('Friends do not open right now. Try again soon.'):Words.t('Connecting to the lobby…')):
  hall.note||(hall.room?.modern?Words.t('Tap INVITE to add a friend to your lobby.'):Words.t('Playing as ')+live.account.name)
 const list=$('#friendList')
 list.replaceChildren()
 function label(text){const h=document.createElement('p');h.textContent=text;list.append(h)}
 function row(name,...actions){
  const el=document.createElement('div'),t=document.createElement('strong')
  t.textContent=name;el.append(t)
  for(const [title,handler] of actions){
   const b=document.createElement('button');b.type='button';b.className='slab';b.textContent=title
   b.onclick=()=>{clickSound();handler()};el.append(b)
  }
  list.append(el);return el
 }
 if(!hall.ready){row(Words.t('Connect to Ball Out'),[Words.t('TRY AGAIN'),()=>{hall.blocked=false;connectLobby()}]);return}
 const p=hall.room
 if(!hall.query&&accountAllowed())row('',...hall.squads&&!p?[[Words.t('OPEN A LOBBY'),()=>draft.invite('')]]:[],
  ...hall.edition>=94?[[Words.t('JOIN BY CODE'),()=>playerEntry(true)]]:[],[Words.t('CLUBS'),clubSheet.open]).className='friendTools'
 const title=room=>room.team+'v'+room.team+'  /  '+venues[room.arena]+(room.playing?'  /  '+Words.t('IN A MATCH'):'')
 if(p?.modern&&tab!=='team')row(Words.t('YOUR LOBBY')+'   '+p.members.filter(m=>m.joined).length+' '+Words.t('PLAYERS'),[Words.t('RETURN'),()=>{panel.close();visit('play/lobby')}]).className='lobbyRow'
 if(p&&!p.modern){
  label((p.owner?Words.t('YOUR LOBBY'):p.host+Words.t('’s lobby'))+'   /   '+title(p))
  for(const x of p.members)if(!x.self)row(x.name+(x.ready?Words.t('   READY'):Words.t('   INVITED')),
   ...p.owner?[[Words.t('TAKE BACK'),()=>sendLobby('revoke',{id:p.id,name:x.name})]]:[])
  const leave=[Words.t('LEAVE'),()=>{hall.approved=hall.starting='';sendLobby('leaveParty',{id:p.id})}]
  if(p.owner)row(p.members.filter(x=>x.ready).length+Words.t(' READY'),[Words.t('START'),()=>{
    if(vertical.matches)return friendMessage(Words.t('Turn your phone sideways to start.'))
    hall.starting=p.id;sendLobby('startParty',{id:p.id})
  }],leave)
  else row(Words.t('Waiting for ')+p.host,leave)
 }else if(!hall.query&&!hall.squads){
  const n=myTeam()
  row(Words.t('PRIVATE MATCH'),[n+'v'+n,()=>{localStorage.myTeam=localStorage.size=n%5+1;renderFriends()}],
   [venues[court],()=>{court=(court+1)%9;if(court===5)court=6;localStorage.myCourt=court;choose(0);renderFriends()}])
 }
 function action(type,name){
  $('#nameSearch').blur();$('#nameSearch').value='';searchNames();sendLobby(type,{name})
 }
 function showName(n){
  const f=matchName(hall.friends,n),request=matchName(hall.requests,n),sent=matchName(hall.sent,n)
  if(f){
   const member=p?.modern&&p.members.find(x=>x.name===f.name)
   if(member){
    const el=row(f.name+(member.joined?Words.t('   IN LOBBY'):Words.t('   INVITED')))
    nameButton(el,f.name);return
   }
   const el=row(f.name)
   nameButton(el,f.name)
   el.classList.toggle('away',!f.online)
   el.insertAdjacentHTML('afterbegin','<i class="headshot" style="--tint:'+(frameTints[f.frame]||frameTints[0])+'" data-portrait="'+(+f.avatar||0)+'"></i>')
   el.insertAdjacentHTML('beforeend',rankFor(f.trophies??100).art)
   const status=document.createElement('small')
   status.textContent=!hall.ready||!f.online?Words.t('OFFLINE'):f.playing?Words.t('IN A MATCH'):Words.t('ONLINE')
   status.className='presence '+(hall.ready&&f.online?'here':'away')
   el.append(status)
   const invite=document.createElement('button')
   invite.type='button';invite.className='slab aqua plusInvite';invite.textContent=Words.t('INVITE');invite.setAttribute('aria-label','Invite '+f.name)
   if(f.playing){
    invite.textContent=Words.t('WATCH');invite.className='slab watchNow';invite.setAttribute('aria-label','Watch '+f.name)
   }
   // This friend asked for the player: the answer is one tap away in their row too.
   const asked=!p&&hall.invites.find(i=>i.modern&&i.host===f.name)
   if(asked){invite.textContent=Words.t('JOIN');invite.className='slab gold plusInvite';invite.setAttribute('aria-label','Join the lobby of '+f.name)}
   if(!hall.ready||!f.online){invite.disabled=true;invite.setAttribute('aria-label',f.name+' is offline')}
   invite.onclick=()=>{clickSound();if(asked)acceptInvite(asked);else if(f.playing)watchFriend(f.name);else inviteFriend(f)}
   el.append(invite)
   return
  }
  if(request)return row(n,[Words.t('ACCEPT'),()=>action('accept',n)],[Words.t('NO THANKS'),()=>action('decline',n)])
  if(sent)return row(n,[Words.t('CANCEL'),()=>action('withdraw',n)])
  if(n.toLowerCase()!==live.account?.name?.toLowerCase())row(n,[Words.t('ADD'),()=>action('add',n)])
 }
 if(hall.query){
  if(hall.lookup)label(Words.t('Searching…'))
  else if(!hall.hits.length)label(Words.t('Nobody found. Try a shorter name.'))
  hall.hits.forEach(showName);return
 }
 if(hall.legacy)row(hall.legacy.from+'   /   '+hall.legacy.team+'v'+hall.legacy.team,[Words.t('JOIN'),()=>startFriends(hall.legacy)],
  [Words.t('NO THANKS'),()=>{hall.legacy=null;renderFriends()}])
 for(const invite of hall.invites){
  label(title(invite))
  row(invite.host,[Words.t('JOIN'),()=>{
   if(vertical.matches)return friendMessage(Words.t('Turn your phone sideways to join.'))
   if(invite.modern)return acceptInvite(invite)
   hall.approved=invite.id;sendLobby('ready',{id:invite.id})
  }],[Words.t('NO THANKS'),()=>sendLobby('leaveParty',{id:invite.id})])
 }
 const friendNames=nearFirst(hall.friends).map(x=>x.name)
 for(const [group,names] of [[Words.t('FRIEND REQUESTS'),hall.requests],[Words.t('MY FRIENDS')+'   '+hall.friends.filter(f=>f.online).length+' / '+hall.friends.length+' '+Words.t('ONLINE'),friendNames],[Words.t('REQUESTS SENT'),hall.sent]]){
  if(names.length){
   label(group)
   names.forEach(showName)
  }
 }
 if(!hall.friends.length&&!hall.requests.length&&!hall.sent.length)label(Words.t('Find friends by their name above, or tap SHARE LINK.'))
 mountPortraits(list)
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
  if(!/^[a-z0-9_-]{1,12}$/.test(term))return friendMessage(Words.t('Use only letters from A to Z, numbers, - and _.'))
  if(hall.version>=2&&hall.ready){
   hall.lookup=true
   hall.debounce=setTimeout(()=>{
    sendLobby('search',{name:term})
    hall.debounce=setTimeout(()=>{if(hall.lookup){hall.lookup=false;friendMessage(Words.t('Try the search again.'))}},6500)
   },300)
  }else hall.hits.push(term)
 }
 renderFriends()
}
$('#nameSearch').oninput=searchNames
$('#closeFriends').onclick=()=>panel.close()
// Clubs use the signed-in lobby. Never infer a reward or rank from local play.
const clubSheet=(()=>{
 const marks=['★','◆','▲','✦'],colors=[Words.t('CYAN'),Words.t('GOLD'),Words.t('CORAL'),Words.t('MINT'),Words.t('LILAC')]
 const sheet=document.createElement('dialog')
 sheet.className='courtWindow';sheet.id='clubSheet';sheet.setAttribute('aria-label',Words.t('Clubs'))
 sheet.innerHTML=('<header><h2>'+Words.html('CLUBS')+'</h2><button data-club="view">'+Words.html('REFRESH')+'</button><button data-club="back">'+Words.html('BACK')+'</button></header><p role="status"></p><div class="clubBody"></div>')
 document.body.append(sheet)
 const status=sheet.querySelector('p'),body=sheet.lastElementChild
 const button=(action,title,style='')=>'<button class="'+style+'" data-club="'+action+'">'+title+'</button>'
 const tabs=()=>'<div class="clubTabs">'+button('view',Words.t('MY CLUB'))+button('wars',Words.t('48H WARS'))+button('leaders',Words.t('TOP CLUBS'))+'</div>'
 const crest=c=>'<strong class="crest tone'+c.color+'">'+marks[c.mark]+' &nbsp;'+safe(c.name)+'</strong>'
 const remaining=end=>{
  const min=Math.max(0,Math.ceil((end-Date.now()-live.delta)/60000))
  return Math.floor(min/60)+'h '+min%60+Words.t('m left')
 }
 let state,mine,timer,mark=0,color=0,arena=0
 function note(text){status.textContent=text;sheet.scrollTop=0}
 function render(html){body.innerHTML=html;note('')}
 function send(action,params={}){
  if(timer)return
  if(!accountAllowed()||!live.user||!sendLobby('clubs',{action,...params}))return note(Words.t('No connection right now. Try again soon.'))
  note(Words.t('Loading the club…'))
  timer=setTimeout(()=>{timer=0;note(Words.t('No reply. Refresh to check your club.'))},10000)
 }
 function board(wars){
  const rows=state.board||[]
  return '<h3>'+(wars?Words.t('XP IN THIS WAR'):Words.t('TOP CLUBS \u00a0 / \u00a0 ALL TIME'))+'</h3>'+
   (rows.map((c,i)=>'<div class="clubRow"><b>'+(i+1)+'</b>'+crest(c)+'<span>'+(wars?c.score+Words.t(' PTS'):c.xp+Words.t(' XP'))+' &nbsp; '+c.size+'/30</span>'+
    (!wars&&!mine&&c.size<30?button('seat'+i,Words.t('JOIN'),'primary'):'')+'</div>').join('')||
    (wars?Words.t('No points yet. Play online matches and be the first.'):Words.t('Create the first club.')))
 }
 function standings(wars){
  const last=state.winner
  render(tabs()+(wars?'<h3>WEEKLY DUEL &nbsp; / &nbsp; 48H</h3><p>'+safe(state.duel||Words.t('Join a club to play in this.'))+'</p>'+
   (state.warAction?button(state.warAction,safe(state.warLabel),'primary'):'')+
   ('<p>'+Words.html('Everybody plays 5 Ranked games. A win is 3 points, a draw is 1. The better club gets 25 club trophies. Who helped gets the Orbit frame and a Deep Orbit skin.')+'</p>')+
   '<h3>PUBLIC MATCH RACE &nbsp; / &nbsp; '+remaining(state.warEnd)+'</h3>'+
   (last?'<p>Last winner &nbsp; '+crest(last)+' &nbsp; '+last.score+(' '+Words.html('PTS')+'</p>'):''):'')+board(wars))
 }
 function home(){
  const goals=[['games',Words.t('MATCHES')],['wins',Words.t('WINS')],['catches',Words.t('CATCHES')]].map(([k,label])=>
    '<div>'+label+' &nbsp; '+mine[k]+'/'+mine.targets[k]+'<progress value="'+mine[k]+'" max="'+mine.targets[k]+'"></progress></div>').join('')
  render('<div class="clubRow">'+crest(mine)+('<span>'+Words.html('LV')+' ')+mine.level+' &nbsp; '+mine.xp%100+(Words.html('/100 XP')+'</span>')+button('roster',Words.t('MEMBERS ')+mine.size+'/30')+'</div>'+
   tabs()+'<div class="clubWeek"><section><h3>WEEKLY CHEST &nbsp; / &nbsp; '+mine.gold+' '+walletArt('coin')+' &nbsp; / &nbsp; '+remaining(state.weekEnd)+'</h3>'+
   '<div class="clubGoals">'+goals+'</div>'+
   (mine.ready?button('claim',Words.t('OPEN CHEST'),'primary'):'<p>'+(mine.claimed?Words.t('Chest opened this week.'):Words.t('Play online matches and finish all three goals together.'))+'</p>')+
   '</section><section><h3>HOME COURT &nbsp; / &nbsp; '+(mine.cups||0)+(' '+Words.html('CLUB TROPHIES')+'</h3>')+
   button('play',Words.t('QUICK PLAY \u00a0 / \u00a0 ')+cap(venues[mine.arena])+' +'+(mine.bonus||1),'cyan')+
   '<p>'+Words.html('1 XP for every online match, 3 more for a win. The home bonus grows at levels 2 and 4.')+'</p>'+
   (mine.canKit?button('uniform',Words.t('GET THE TEAM UNIFORM \u00a0 / \u00a0 ')+safe(mine.kit),'primary'):
    '<p>'+safe(mine.kit||Words.t('Team kit'))+' &nbsp; / &nbsp; '+(mine.gotKit?Words.t('Put it on in HEROES'):Words.t('For club level 2. Play for your club this week'))+'</p>')+'</section></div>')
 }
 function roster(){
  render(tabs()+'<h3>WEEKLY CONTRIBUTIONS &nbsp; / &nbsp; '+mine.size+(' '+Words.html('OF 30')+'</h3>')+mine.members.map((s,i)=>
   '<div class="clubRow"><b>'+(i+1)+'</b><strong class="'+(s.self?'tone1':'')+'">'+safe(s.name)+(s.captain?' ★':'')+'</strong><span>'+s.points+(' '+Words.html('PTS')+'</span></div>')).join('')+
   button('leave',Words.t('LEAVE CLUB')))
 }
 function form(create=false,name=''){
  render('<label>'+(create?Words.t('NEW CLUB \u00a0 / \u00a0 3–16 CHARACTERS'):Words.t('CLUB NAME'))+
   ('<input autocomplete="off" maxlength="16" spellcheck="false" placeholder="'+Words.html('Type the whole name')+'" value="')+safe(name)+'"></label>'+
   (create?'<div id="clubPreview"></div><div class="clubTabs">'+button('mark',Words.t('CREST'))+button('color',Words.t('COLOR'))+button('arena',Words.t('COURT'))+'</div>'+
     ('<p>'+Words.html('Every online match on your home court gives 1 point more.')+'</p><div class="clubTabs">')+button('view',Words.t('CANCEL'))+button('create',Words.t('CREATE CLUB'),'primary')+'</div>':
     '<div class="clubTabs">'+button('join',Words.t('JOIN'),'primary')+button('new',Words.t('CREATE CLUB'),'cyan')+button('wars',Words.t('48H WARS'))+'</div>'+board(false)))
  if(create)preview()
  body.querySelector('input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)body.querySelector('.primary').click()}
 }
 function preview(){
  $('#clubPreview').innerHTML=crest({mark,color,name:colors[color]+'   /   '+cap(venues[arena])})
 }
 function play(){
  if(hall.room||!fresh()||!hall.ready||working||live.queue)return note(Words.t('Leave your lobby first, then try again.'))
  // The page of modes opens with the last choice: make it the club's.
  live.kind='casual';rememberMode(mine.arena===5?playground:0)
  if(mine.arena!==5)localStorage.myCourt=mine.arena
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
   case 'leave':return render(('<p>'+Words.html('Leave')+' ')+safe(mine.name)+'? Your contribution resets. An empty club is deleted.</p>'+button('view',Words.t('STAY'),'cyan')+button('confirm',Words.t('YES, LEAVE')))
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
  if(navigator.share)await navigator.share({title:'Ball Out',text:Words.t('Add ')+name+Words.t(' on Ball Out!'),url})
  else{await navigator.clipboard.writeText(url);friendMessage(Words.t('Invite link copied.'))}
 }catch(e){if(e.name!=='AbortError')friendMessage(Words.t('Share your player name: ')+name)}
}
// All commands below use the authenticated social socket. The observer
// never gets a match session, a queue, or an input channel.
const playerDialog=$('#playerPanel')
const follow={nonce:'',active:false,finished:'',name:'',last:0,prior:null}
const watchIcon='<svg class="plus" viewBox="0 0 32 32" aria-hidden="true"><path fill="#101431" d="M6 2L29 16 6 30Z"/></svg>'
function nameButton(row,name){
 const b=document.createElement('button')
 b.textContent=name;b.className='viewName';b.setAttribute('aria-label','View profile of '+name)
 b.onclick=()=>readFriend(name)
 row.firstElementChild.replaceWith(b)
}
// The page of a friend is the profile page with their numbers. Back returns to the list, or to Home when it was opened there.
let guest=null
function readFriend(name,direct=false){
 if(!panel.open||playerDialog.open)return
 const at=guest={name,direct,page:tab,home:hall.friendsFromHome,top:$('#friendList').scrollTop,note:Words.t('Loading player profile…')}
 const tell=note=>{if(guest===at&&!at.data){at.note=note;openSheet('profile')}}
 hall.friendsFromHome=false;profileTab='achievements'
 panel.close();openSheet('profile')
 if(hall.edition<94||!sendLobby('friendProfile',{name}))return tell(Words.t('No connection right now. Try again soon.'))
 setTimeout(tell,8000,Words.t('No reply. Go back and try again.'))
}
function closeGuest(then){
 const at=guest
 guest=null
 if(at.direct&&!then)return backToMenu()
 openSheet(at.page);openFriends()
 if(!panel.open)return
 hall.friendsFromHome=at.home;$('#friendList').scrollTop=at.top
 then?.()
}
function playerNote(note){
 const el=playerDialog.querySelector('p[role="status"]')
 if(el)el.textContent=note
 const submit=playerDialog.querySelector('button[type="submit"]')
 if(submit)submit.disabled=false
}
function showCard(title,body){
 if(playerDialog.contains($('#inviteBanner')))document.body.appendChild($('#inviteBanner'))
 playerDialog.innerHTML='<header><h2>'+safe(title)+('</h2><button type="button">'+Words.html('BACK')+'</button></header>')+body
 playerDialog.querySelector('header button').onclick=()=>playerDialog.close()
 if(!playerDialog.open)playerDialog.showModal()
}
function friendProfile(data){
 if(!guest||data.name!==guest.name||live.queue)return
 const look=+data.look||0,skin=look&15|look>>>26&16|(data.flair&1)<<5
 guest.data=data;guest.hero=heroes[data.hero]?+data.hero:0;guest.frame=frameTints[data.frame]?+data.frame:0
 guest.skin=skin<EXCLUSIVE+6?skin:0;guest.gear=Math.min(4,look>>>4&7)
 openSheet('profile')
}
function guestSheet(){
 const d=guest.data,buttons=list=>'<div class="identityButtons">'+slab('guestBack',0,Words.t('BACK'))+list+'</div>'
 $('#stage').style.setProperty('--cardEdge',d?rankFor(d.peak??d.trophies).tint:'#44f1ff')
 const card=(frame,rows)=>'<canvas id="identityTrim" aria-hidden="true" width="456" height="470"></canvas><div class="identity guest" style="--frame:'+frameTints[frame]+';--banner:#101835">'+rows+'</div>'
 const plate='<div class="namePlate"><div class="slab"><b>'+safe(guest.name)+'</b></div></div>'
 if(!d)return card(0,plate+buttons(''))+'<p class="guestNote" role="status">'+safe(guest.note)+'</p>'
 const cups=+d.trophies||0,peak=rankFor(Math.max(cups,+d.peak||0)),wins=+d.wins||0,games=+d.played||0,mask=+d.achievements||0
 const more=d.flair>>>12&7,place=more?15+more:d.look>>>21&15 // Net.title plus one: the list starts with the title of a beginner
 const title=place&&catalog('look').find(r=>r[0]==='title'&&r[1]===place)?.[2]||Words.t('Rookie')
 const here=hall.room?.members?.some(m=>m.name===d.name)
 const left=card(guest.frame,'<strong>'+heroes[guest.hero]+'</strong><span class="bestTrim" style="--best:'+peak.tint+'">'+Words.html('BEST /')+' '+cap(peak.name)+'</span>'+plate+
  '<b>'+safe(title)+'</b><strong>'+wins+(wins===1?Words.t(' WIN'):Words.t(' WINS'))+' \u00a0 / \u00a0 '+Words.t('STREAK')+' '+(+d.streak||0)+'</strong>'+
  buttons(guest.sure?slab('guestDrop',0,Words.t('REMOVE'),'risk')+slab('guestKeep',0,Words.t('KEEP FRIEND'),'aqua'):slab('guestRemove',0,Words.t('REMOVE FRIEND'))+
   (here?slab('guestInvite',0,Words.t('IN YOUR LOBBY'),'',true):!d.online?slab('guestInvite',0,Words.t('OFFLINE'),'',true):d.playing?slab('guestWatch',0,Words.t('WATCH MATCH'),'gold'):slab('guestInvite',0,Words.t('INVITE TO LOBBY'),'gold')))+
  '<div class="myFace">'+localHead(heroes[d.avatar]?+d.avatar:guest.hero)+'</div>')
 const row='<div class="playerTabs tabRow">'+[['achievements',Words.t('MEDALS')],['overview',Words.t('STATS')]].map(([key,label])=>slab('profileTab',key,label,'',false,key===profileTab)).join('')+'</div>'
 if(profileTab!=='overview'){
  const medals=catalog('achievements'),held=id=>!!(mask&(1<<id)),pins=showcaseIds(+d.showcase||0).filter(held)
  const top=pins.length?pins:catalog('rarity').map(r=>+r[0]).filter(held).slice(0,3)
  return left+row+'<section class="profileScroll" aria-label="'+Words.html('Career and medals')+'" tabindex="0">'+profileSummary({cups,games,wins,streak:+d.streak||0})+
   medalCase(medals,mask,([id])=>held(id)?Words.t('Earned'):Words.t('Locked'))+'</section>'+
   (top.length?'<div class="rareShowcase" role="group" aria-label="'+Words.html('Top medals')+'"><strong>'+(pins.length?Words.html('TOP MEDALS'):Words.html('RAREST'))+'</strong>'+top.map(id=>pinned(id,medals)).join('')+'</div>':'')+
   '<p id="medalNote" role="status">'+Words.t('Tap a medal to see how to earn it.')+'</p>'
 }
 return left+row+careerPage({cups,wins,games,season:+d.season||1},[[Words.t('WINS'),wins],[Words.t('BEST'),d.peak??cups],[Words.t('STREAK'),d.streak],[Words.t('HITS'),d.hits],[Words.t('RANKED'),d.ranked],[Words.t('OUTS'),d.outs]],
  games?(+d.hits/games||0).toFixed(1)+Words.t(' hits and ')+(+d.outs/games||0).toFixed(1)+Words.t(' outs per match'):Words.t('No matches yet'),heroes.map((_,i)=>+d.heroWins?.[i]||0))
}
Object.assign(actions,{
 guestBack(){closeGuest()},
 guestRemove(){guest.sure=true;return true},
 guestKeep(){guest.sure=false;return true},
 guestDrop(){const {name}=guest;closeGuest(()=>{if(!sendLobby('remove',{name}))friendMessage(Words.t('No connection right now. Try again soon.'))})},
 guestInvite(){const d=guest.data;closeGuest(()=>inviteFriend(d))},
 guestWatch(){const {name}=guest;closeGuest(()=>watchFriend(name))}
})
function playerEntry(join=false){
 const name=live.active?live.account?.name:playerName()
 showCard(join?Words.t('JOIN BY CODE'):Words.t('CHANGE NAME'),
  '<form><label>'+(join?Words.t('LOBBY CODE'):Words.t('PLAYER NAME'))+
  '<input required maxlength="'+(join?6:12)+'" autocapitalize="'+(join?'characters':'none')+'" autocomplete="off" spellcheck="false" autocorrect="off" placeholder="'+(join?'ABC234':Words.t('Player name'))+'" value="'+(join?'':safe(name||''))+'"></label>'+
  '<p role="status">'+(join?Words.t('Enter the code from your friend’s lobby.'):live.active?Words.t('Friends can find you by this name.'):Words.t('Your name on this device.'))+'</p>'+
  '<button type="submit">'+(join?Words.t('JOIN LOBBY'):Words.t('SAVE NAME'))+'</button></form>')
 const input=playerDialog.querySelector('input')
 input.focus();input.select()
 const form=input.form
 form.onsubmit=async e=>{
  e.preventDefault()
  const value=input.value.trim(),code=value.toUpperCase()
  if(join?(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)||code==='PUBLIC'):!/^[a-zA-Z0-9_-]{1,12}$/.test(value))
   return playerNote(join?Words.t('The code has 6 letters and numbers. It never has I, O, 0 or 1.'):'Use 1 to 12 letters, numbers, - or _.')
  if(!live.active&&!join){localStorage.nick=value;playerDialog.close();openSheet('profile');return}
  if(hall.edition<94||!hall.ready)return playerNote(Words.t('No connection right now. Try again soon.'))
  const submit=form.querySelector('button');submit.disabled=true
  if(join){
   // The referee takes nobody who still sits in another lobby.
   if(hall.room&&!await leaveLobby()){submit.disabled=false;return}
   if(panel.open)panel.close()
   hall.expect=sendLobby('joinCode',{code,hero})
  }
  else sendLobby('rename',{name:value})
  setTimeout(()=>{if(form.isConnected&&submit.disabled)playerNote(Words.t('No reply. Check your connection.'))},8000)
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
 const el=$('#inviteBanner'),i=hall.invites.find(x=>x.modern&&!x.playing&&!hall.hushed.has(x.id))
 if(!i||hall.room?.members.length>1||panel.open||!hall.ready||!liveLevel()||live.queue||follow.active||!['menu','setup','end'].includes(view)||
    turn.open||editing||zipBusy||awardActive||rise||emoteStudio||working||live.busy||paused||round?.next||$('#tutorial').open||$('#question').open){
  el.hidden=true;return
 }
 const parent=playerDialog.open?playerDialog:document.body
 if(parent!==el.parentNode)parent.prepend(el)
 if(!el.hidden&&el.dataset.key===i.id)return
 el.dataset.key=i.id;el.hidden=false
 el.querySelector('strong').textContent=i.host+Words.t(' invited you')
 el.querySelector('small').textContent=i.team+'v'+i.team+'   /   '+(modes[i.event]?.[1]||venues[i.arena])
 const [yes,no]=el.querySelectorAll('button')
 yes.onclick=()=>acceptInvite(i)
 no.onclick=()=>{el.hidden=true;hall.hushed.add(i.id)} // Home and the friends list keep the way in
 if(!reduced.matches)el.animate([{opacity:.2,translate:'0 -24px'},{opacity:1,translate:'0 0'}],{duration:180,easing:'ease-out'})
 fx(14,.94)
}
async function acceptInvite(i){
 if(live.queue||follow.active||working||live.busy||!hall.ready||view==='game')return
 if(hall.room&&!await leaveLobby())return
 $('#inviteBanner').hidden=true
 hall.expect=sendLobby('joinParty',{id:i.id,hero})
}
function watchFriend(name){
 if(live.queue||!fresh()||!panel.open||hall.room)return friendMessage(Words.t('Leave your lobby to watch a friend.'))
 const nonce=follow.nonce=randomKey()
 follow.name=name;follow.finished=''
 if(!sendLobby('watch',{name,nonce}))return stopWatching()
 friendMessage(Words.t('Connecting to ')+name+'…')
 setTimeout(()=>{if(nonce===follow.nonce&&!follow.active)endViewing(false,Words.t('This match does not open.'))},7000)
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
  if(setup<0)return endViewing(false,Words.t('There is a new version. Load this page again.'))
  if(!watchMatch())throw Error('view')
  follow.active=true;follow.last=Date.now();follow.prior={hero,court}
  hall.friendsFromHome=false;panel.close()
  await loadCourt(setup%100)
  if(msg.nonce!==follow.nonce)return
  court=setup%100;hero=Math.floor(setup/100)
  enterGame()
 }catch{endViewing(false,Words.t('Could not open this match.'))}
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
 live.inflight=true;live.error=Words.t('Choose your Google account');liveChanged()
 try{await live.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
 catch(e){
  live.error=e.code==='auth/popup-closed-by-user'?Words.t('Sign-in canceled.'):Words.t('Allow the Google sign-in window or use email.')
 }finally{live.inflight=false;liveChanged();ensureLocker()}
}
const course=$('#tutorial'),coachCard=$('#coachCard'),coachRing=$('#coachRing')
let drill=null
// single: one step alone, else the course goes on from there.
async function teach(step=0,single=false){
 if(drill||live.queue||follow.active||loadingCourt||!['menu','setup'].includes(view))return
 const prev={view,tab,court,hero,epoch:roomEpoch,round:0,done:false}
 loadingCourt=true
 try{
  unlock();await loadCourt(0)
  if(prev.epoch!==roomEpoch||live.queue)return
  stopInputs()
  beginDrills(aimGain(),step,single)
  drill=prev;court=0
  document.body.classList.add('learning')
  enterGame();paintDrill()
 }catch(e){
  if(drill)exitDrill(false)
  console.error(e);tip(Words.t('The lessons did not load. Try again.'))
 }finally{loadingCourt=false}
}
function paintDrill(){
 if(!drill)return
 const kb=matchMedia('(pointer:fine)').matches
 const [roundNo,index,count,name,copy,id,result,turn]=drillHint(kb,pads[0][0]>.5).split('|')
 if(drill.round!==roundNo){
  if(drill.round)stopInputs()
  drill.round=roundNo
 }
 if(result==='done'){pauseDrill(true,copy);return}
 const color=result==='ok'||result==='now'?'#56ff9a':result==='retry'?'#ff976c':'#ffdb39'
 coachCard.hidden=false
 if(drill.copy!==copy||drill.label!==name){
  drill.copy=copy;drill.label=name
  $('#coachStep').textContent=count==='1'?Words.t('LESSON'):index+' / '+count
  $('#coachName').textContent=name
  $('#coachCopy').textContent=copy
  coachCard.style.setProperty('--cue',color)
  coachCard.style.setProperty('--step',100*(index-(result==='ok'?0:1))/count+'%')
 }
 const n=+id
 coachRing.hidden=result==='ok'||result==='retry'||!!reactionFan
 if(coachRing.hidden)return
 const k=innerHeight/720,area=$('#game').getBoundingClientRect()
 let spot=padGeometry()[n]
 if(n===4)spot={x:innerWidth/2+(pads[0][0]<.5?250:-250)*k,y:310*k,r:30*k}
 if(n===6){const el=$('#emote').getBoundingClientRect();spot={x:el.left+el.width/2,y:el.top+el.height/2,r:el.height/2}}
 if(!spot)return
 const size=2*spot.r+16*k
 coachRing.className=n===4?'swipeCue':n===6?'faceCue':''
 coachRing.style.cssText='left:'+px(spot.x)+';top:'+px(spot.y)+';width:'+px(n===6?$('#emote').offsetWidth+8:size)+';height:'+(n===4?'.8dvh':px(size))+';color:'+color+(n===4?';rotate:'+turn+'deg':'')
}
function pauseDrill(done=false,say=''){
 if(course.open)return
 stopInputs();running=false;paused=true;drill.done=done
 $('#coachTitle').textContent=done?Words.t('WELL DONE!'):Words.t('PAUSED')
 $('#coachSummary').textContent=done?say:drill.label
 $('#lessonNext').textContent=done?Words.t('GO ON'):Words.t('KEEP PLAYING')
 $('#lessonBack').textContent=done?Words.t('ONCE MORE'):Words.t('TRY AGAIN')
 $('#lessonSkip').hidden=done
 course.showModal()
}
function resumeDrill(retry=false){
 if(!drill)return
 if(drill.done&&!retry)return exitDrill(true)
 if(retry){retryDrill(drill.done);drill.done=false;drill.round=0}
 course.close();last=performance.now();stepTime=0;paused=false;running=true
}
function exitDrill(seen){
 if(!drill)return
 const prev=drill
 stopInputs();running=paused=false;course.close();endDrills()
 coachCard.hidden=coachRing.hidden=true;document.body.classList.remove('learning')
 court=prev.court;hero=prev.hero;drill=null
 if(seen)localStorage.tutorialSeen='yes'
 if(prev.view==='menu'){
  if(seen)showMenu()
  else{viewAs('menu');refreshMenu()}
 }else showRoom(prev.tab,false)
 socialReady()
}
$('#lessonNext').onclick=()=>resumeDrill()
$('#lessonBack').onclick=()=>resumeDrill(true)
$('#lessonSkip').onclick=()=>exitDrill(true)
course.oncancel=e=>{e.preventDefault();resumeDrill()}
