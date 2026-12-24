// The lobby is a view of the server's accepted roster. Only server replies
// can add a name to a side or mark someone ready.
const draft=(()=>{
 const root=$('#teamCourt')
 const modern=()=>hall.room?.modern?hall.room:null
 let screen='',focus='',invite='',side=-1,news='',creating=false,entered=false
 const card=()=>modern()?.members.find(m=>m.name===focus)
 const self=()=>modern()?.members.find(m=>m.self)
 const shown=()=>view==='setup'&&tab==='team'
 const send=(type,args={})=>sendLobby(type,{id:modern()?.id,...args})
 function clear(){screen=focus=news=''}
 function reset(){clear();side=-1;invite='';creating=entered=false}
 function request(){
  if(creating||entered||!fresh()||!hall.ready||!hall.squads||live.busy||hall.room||!shown())return
  const id=playsOnline(playMode())?playMode():0
  creating=sendLobby('createParty',{hero,team:teamFor(id),arena:courtFor(id),event:id})
 }
 function open(){
  if(!modern())request()
  else if(!entered)return sync()
  paint()
 }
 function offer(name){
  const p=modern()
  if(!p?.owner||!name)return
  send('offer',{name,side,team:p.team,arena:p.arena})
  side=-1
 }
 function enter(name){
  hall.friendsFromHome=hall.pending=false
  if(panel.open)panel.close()
  if(modern())offer(name)
  else invite=name
  if(tab!=='team'){entryPage='team';roomTrail.length=0;openSheet('team')}
 }
 function sync(){
  const p=modern()
  if(p&&hall.expect&&!live.queue){
   const rematch=hall.expect==='rematch' // whoever asked for it agreed to its start, the new host too
   hall.expect=false;hall.friendsFromHome=false
   if(playerDialog.open)playerDialog.close()
   if(!live.active)switchAccount(true)
   if(view==='menu')menuRoom('team')
   else if(view==='end')showRoom('team')
   else if(!shown())enter('')
   if(self()?.ready&&(rematch||!p.owner))hall.approved=p.id
  }
  if(p&&panel.open&&tab!=='team'&&!p.owner)enter('')
  if(!shown()&&!(view==='setup'&&tab==='fit'&&fit?.back==='team')){
   if(p&&live.queue==null)send('leaveParty')
   return
  }
  if(!p){
   if(entered){
    clear();news=Words.t('This lobby has closed.')
    if(panel.open)panel.close()
    if(tab==='fit')openSheet('team')
   }
   paint();return
  }
  const me=self()
  if(!me)return
  entered=true;creating=false
  if(!me.ready)hall.approved=''
  if(!card()&&focus)clear()
  if(invite){offer(invite);invite=''}
  if(tab==='fit'&&p.arena===fit.arena)return
  // The size, court and hero of the room are never saved as the player's own.
  court=p.arena;hero=me.hero;localStorage.size=p.team
  if(tab==='fit')return openSheet('team')
  paint()
 }
 function notice(text){
  if(!shown())return
  if(!modern())creating=false
  news=text
  if(self())hero=self().hero
  paint()
 }
 function disconnected(){
  if(!shown()&&!(tab==='fit'&&fit?.back==='team'))return
  entered=true;creating=false;clear();news=Words.t('The lobby disconnected.')
  if(panel.open)panel.close()
  if(tab==='fit')openSheet('team')
  paint()
 }
 function launch(msg){
  if(!shown()||document.hidden||awardActive||live.queue||!fresh()||!liveLevel()||live.busy||!modern()||msg.squad!==modern().id)return
  if(!/^[A-HJ-NP-Z2-9]{6}$/.test(msg.group)||msg.group==='PUBLIC'||msg.team!==modern().team||msg.hero!==self()?.hero||msg.arena!==modern().arena||msg.event!==modern().event)return
  if(panel.open)panel.close()
  hall.approved=hall.starting='';hall.friendsFromHome=false
  localStorage.size=msg.team;court=msg.arena;hero=msg.hero;live.kind='casual'
  const roster=modern().members.filter(x=>x.joined)
  reset();entryPage='match';roomTrail.length=0;findMatch({...msg,roster})
 }
 function leave(){
  if(modern())send('leaveParty')
  hall.approved=hall.starting=''
  reset()
  if(roomTrail.length)return openSheet(roomTrail.pop())
  // Pop the history entry only after explicitly closing the team room.
  entryPage='match';openSheet('match');backToMenu()
 }
 function back(){
  if(screen){clear();paint();return}
  if(modern()?.members.length>1){screen='leave';paint();return}
  leave()
 }
 function ready(value){
  hall.approved=value?modern().id:''
  send('setReady',{ready:value,revision:modern().revision})
 }
 function config(fields){
  const p=modern()
  if(!p?.owner)return notice(Words.t('Only the host can change the match.'))
  const {team,arena,event,versus}=p
  const q={team,arena,event,versus,...fields}
  if(q.event===playground)q.arena=5
  else if(q.arena===5)q.arena=0
  if(needsTeam(q.event))q.team=Math.max(2,q.team)
  if(q.versus)q.team=Math.max(q.team,p.members.length)
  if(q.team===team&&q.arena===arena&&q.event===event&&q.versus===versus)return
  if(q.team>5||p.members.length>q.team*(q.versus?1:2))return notice(Words.t('Choose enough seats for everyone.'))
  send('configure',q)
 }
 const action=(key,text,look='',val=0,off=false)=>'<button class="slab '+look+'" data-party="'+key+'" data-val="'+val+'"'+(off?' disabled':'')+'>'+text+'</button>'
 const option=(key,value,label,selected,look='')=>'<button class="slab '+look+'" data-party="'+key+'" data-val="'+value+'" aria-pressed="'+selected+'">'+label+'</button>'
 const head=m=>'<i class="headshot" data-portrait="'+m.hero+'"></i>'
 const isBot=(p,i,s)=>!!(p.bots&(1<<(5*s+i)))
 const tick='<svg class="tick" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="5" d="M3 13 9 19 21 5"/></svg>'
 function seat(p,m,i,s){
  const spot=5*s+i
  if(!m){
   if(isBot(p,i,s))return '<div class="seat bot"><b>'+Words.html('BOT')+'</b>'+(p.owner&&!p.locked?action('bot',Words.t('REMOVE'),'',spot):'')+'</div>'
   if(p.locked)return '<div class="seat"><b>'+lockMark+'</b><span>'+Words.html('LOCKED')+'</span></div>'
   return '<div class="seat">'+action('place',Words.t('MOVE HERE'),'',spot)+(p.owner&&!p.versus&&p.bots!=null?action('bot',Words.t('+ BOT'),'',spot):p.owner?action('invite',Words.t('INVITE'),'',s):'')+'</div>'
  }
  const target=screen==='swap'&&m.side!==card()?.side
  const state=target?Words.t('SWAP'):!m.joined?Words.t('INVITED'):m.name===p.host?Words.t('HOST'):m.ready?tick+Words.t('READY'):Words.t('NOT READY')
  return action('member',(m.joined?head(m):'<i class="headshot">?</i>')+'<strong>'+safe(m.name)+'</strong><span>'+state+'</span>',
   'seat member'+(m.self?' isMe':'')+(target?' swapTo':'')+(m.ready?' ready':''),p.members.indexOf(m))
 }
 function column(p,s){
  const players=p.members.filter(m=>m.side===s),rivals=p.versus&&s===1
  const title=p.versus?s?Words.t('RIVALS'):Words.t('YOUR TEAM'):s?Words.t('RED TEAM'):Words.t('BLUE TEAM')
  const slots=players.some(x=>x.slot!=null)
  return '<section class="side'+(s?' coral':'')+'" aria-label="'+title+'"><h3>'+title+(rivals?'':' <small>'+players.filter(x=>x.joined).length+' / '+p.team+'</small>')+'</h3><div class="seats">'+
   (rivals?'<p>'+Words.format('We find another group for {0}. Your friends stay on your side.',p.team+'v'+p.team)+'</p>':
   [0,1,2,3,4].slice(0,p.team).map(i=>seat(p,slots?players.find(x=>x.slot===i):players[i],i,s)).join('')+
   (p.owner&&!p.locked&&p.team<5?action('invite','<b>+</b>'+Words.t('ADD SEAT'),'seat add',s):''))+'</div></section>'
 }
 function overlay(p){
  if(!screen||screen==='swap')return ''
  const m=card(),close=action('close',Words.t('BACK'))
  let content
  if(screen==='setup'){
   content='<header><h2 class="title">'+Words.html('MATCH')+'</h2><p>'+safe(news||Words.t('A change asks everyone to tap READY again.'))+'</p>'+action('close',Words.t('DONE'),'gold')+'</header>'+
    '<div class="tabRow">'+option('friends',0,Words.t('VS FRIENDS'),!p.versus)+option('teams',1,Words.t('VS ANOTHER GROUP'),p.versus)+'<i></i>'+[1,2,3,4,5].map(n=>option('size',n,n+'v'+n,n===p.team)).join('')+'</div>'+
    '<div class="draftModes">'+[0,...eventIds,...(hall.edition>=94?[playground,deathmatch,lastChance]:[])].map(id=>option('mode',id,modePic(id)+'<span>'+cap(modes[id][1])+'</span>',p.event===id,'modeTile')).join('')+'</div>'+
    '<div class="draftCourts">'+courses.map(([id,name,,,,,,,hue])=>id===5?'':'<div style="--group:'+rgb(hue)+'">'+option('court',id,courtPic(id)+'<span>'+cap(name)+'</span>',p.arena===id,'modeTile')+'</div>').join('')+'</div>'
   if(p.event===playground)content=content.replace(/<div class="draftCourts">.*/,'<p class="line">'+lockMark+Words.html('The Playground is always in the SLIDE PARK.')+'</p>')
  }else if(screen==='leave'||screen==='remove'){
   const kick=screen==='remove'
   content='<h2 class="title">'+(kick?Words.t('Remove ')+safe(focus)+'?':p.owner?Words.t('CLOSE LOBBY?'):Words.t('LEAVE LOBBY?'))+'</h2>'+(kick?'':'<p>'+(p.owner?Words.html('Everyone in it goes back to the menu.'):Words.html('Your friends stay in the lobby.'))+'</p>')+'<footer>'+
    action('close',Words.t('CANCEL'))+action(kick?'kick':'leave',kick?Words.t('REMOVE'):p.owner?Words.t('CLOSE'):Words.t('LEAVE'),'red')+'</footer>'
  }else if(m){
   content='<header>'+(m.joined?head(m):'<i class="headshot">?</i>')+'<h2 class="title">'+safe(m.name)+'</h2>'+(m.joined?rankFor(m.trophies).art:'')+'</header>'+(m.joined?'<dl>'+
    [[symbol('trophy')+m.trophies,Words.html('TROPHIES')],[symbol('trophy')+m.peak,Words.html('BEST')],[m.wins+' / '+m.played,Words.html('WINS')],[m.hits,Words.html('HITS')],[m.outs,Words.html('OUTS')]].map(([n,t])=>'<div><dd>'+n+'</dd><dt>'+t+'</dt></div>').join('')+'</dl>':
    '<p>'+Words.html('The invitation is on its way.')+'</p>')+'<footer>'+close+(!p.versus&&(m.self||p.owner)?action('move',Words.t('SWITCH SIDE')):'')+
    (m.self?action('edit',Words.t('EDIT HERO'),'gold'):p.owner?action('remove',Words.t('REMOVE'),'risk'):'')+'</footer>'
  }
  return '<div class="teamOverlay"><section class="panel '+screen+(m?.side?' coral':'')+'" role="dialog" aria-modal="true">'+content+'</section></div>'
 }
 function primary(p){
  const joined=p.members.filter(x=>x.joined)
  if(p.bots){
   if([0,1].some(s=>!(p.bots&(31<<(s*5)))&&!joined.some(m=>m.side===s)))return 'waiting'
   return joined.every(x=>x.ready)?'start':'waiting'
  }
  if(joined.length<2)return p.members.length<p.team*(p.versus?1:2)?'invite':'waiting'
  if(!p.versus&&joined.every(x=>x.side===joined[0].side))return 'balance'
  return joined.every(x=>x.ready)?'start':'waiting'
 }
 // What is still missing before the match can start, in one sentence.
 function missing(p,joined){
  const names=list=>safe(list.map(m=>m.name).join(', ')),invited=p.members.filter(m=>!m.joined),late=joined.filter(m=>!m.ready)
  if(screen==='swap')return Words.t('Tap the player to swap with.')
  if(news)return safe(news)
  if(!p.owner&&!self()?.ready)return p.locked?Words.t('Tap READY when you are set.'):Words.t('Choose a seat, then tap READY.')
  if(!p.bots&&joined.length<2)return invited.length?Words.t('Waiting for')+' '+names(invited)+'.':p.owner?Words.t('One more player is missing. Share the code or invite a friend.'):Words.t('Waiting for the host.')
  if(primary(p)==='balance')return Words.t('Both teams need a player. Move to the other side or shuffle.')
  if(late.length)return Words.t('Not ready yet:')+' '+names(late)
  if(p.bots&&primary(p)==='waiting')return Words.t('Both teams need a player or a bot.')
  return !p.owner?Words.t('You are ready. The host starts the match.'):p.versus?Words.t('Ready. We look for another group.'):p.bots?Words.t('Ready. Empty seats stay empty.'):Words.t('Ready. Bots take the empty seats.')
 }
 function paint(){
  if(!shown())return
  const p=modern()
  if(!p){
   const retry=hall.ready&&hall.squads&&!creating&&fresh()
   const reason=news||(!fresh()?Words.t('Online play is unavailable'):!hall.ready?Words.t('Connecting to the lobby'):!hall.squads?Words.t('Waiting for the lobby update'):Words.t('Opening your lobby'))
   root.innerHTML='<div class="teamMessage panel"><strong class="title">'+safe(reason)+'</strong><div>'+(retry?action('retry',Words.t('NEW LOBBY'),'gold big')+action('join',Words.t('JOIN BY CODE'),'big'):action('leave',Words.t('BACK TO HOME'),'big'))+'</div></div>'
   return
  }
  const joined=p.members.filter(x=>x.joined),count=joined.filter(x=>x.ready).length,next=primary(p),me=self()
  const start=p.owner?{invite:Words.t('INVITE FRIENDS'),balance:Words.t('SHUFFLE TEAMS'),start:p.versus?Words.t('FIND OPPONENTS'):Words.t('START'),
    waiting:Words.t('START')+'<small>'+(joined.length<2?Words.t('Invitation sent'):count+' / '+joined.length+' '+Words.t('ready'))+'</small>'}[next]:me?.ready?Words.t('NOT READY'):Words.t('READY')
  const size=s=>p.bots?joined.filter(x=>x.side===s).length+[0,1,2,3,4].filter(i=>isBot(p,i,s)).length:p.team
  const active=document.activeElement,prev=active?.dataset.party,val=active?.dataset.val
  root.innerHTML='<div class="draftBoard" '+(screen&&screen!=='swap'?'inert':'')+'>'+
   '<section class="panel codeCard"><small>'+(p.code?Words.html('LOBBY CODE'):Words.html('LOBBY OF'))+'</small><strong class="'+(p.code?'code':'host')+'">'+safe(p.code||p.host)+'</strong>'+
    (p.code?'<div class="tabRow">'+action('copy',Words.t('COPY'))+action('share',Words.t('SHARE'),'aqua')+'</div>':'')+
    (p.owner&&!p.locked?action('inviteAny',Words.t('INVITE FRIENDS')):'')+action('join',Words.t('JOIN BY CODE'))+'</section>'+
   '<main>'+column(p,0)+column(p,1)+'</main>'+
   '<p role="status">'+missing(p,joined)+'</p>'+
   '<footer>'+action('edit','<i class="headshot" data-portrait="'+me.hero+'" style="--tint:'+colors[me.hero]+'"></i><small>'+Words.t('HERO')+'</small><span>'+heroes[me.hero]+'</span>','chip face')+
    action('setup','<small>'+size(0)+'v'+size(1)+' &nbsp;/&nbsp; '+(p.versus?Words.t('VS ANOTHER GROUP'):Words.t('VS FRIENDS'))+'</small><span>'+modeMark(p.event)+'<b>'+cap(modes[p.event][1])+' / '+courtName(p.arena)+'</b></span>','chip rules')+
    (p.owner?(p.versus?'':action('shuffle',p.bots?Words.t('FILL UP'):Words.t('SHUFFLE'),'',0,!!p.locked))+action('lock',lockMark+(p.locked?Words.t('UNLOCK'):Words.t('LOCK'))):action('confirm',Words.t('LEAVE')))+
    action('ready',start,'big '+(p.owner?next==='waiting'?'':'gold':me?.ready?'':'gold'))+'</footer></div>'+overlay(p)
  mountPortraits(root)
  if(keyboardMenu){
   const btn=Array.from(root.querySelectorAll('button')).find(b=>b.dataset.party===prev&&b.dataset.val===val&&!b.closest('[inert]'))
   ;(btn||root.querySelector('.teamOverlay button'))?.focus({preventScroll:true})
  }
 }
 function share(code){
  const text=Words.format('Play Ball Out with me. Open LOBBY, tap JOIN BY CODE and enter {0}.',code)
  if(navigator.share)navigator.share({title:'Ball Out',text,url:location.origin+location.pathname}).catch(()=>{})
  else copy(text,Words.t('Invitation copied. Paste it in a chat.'))
 }
 const copy=(text,done)=>navigator.clipboard?navigator.clipboard.writeText(text).then(()=>notice(done)).catch(()=>notice(text)):notice(text)
 root.addEventListener('click',e=>{
  const el=e.target.closest('[data-party]'),p=modern()
  if(!el||live.busy||working||live.queue)return
  const key=el.dataset.party,n=Number(el.dataset.val)
  news='';clickSound()
  if(key==='copy')return void copy(p.code,Words.t('Code copied.'))
  if(key==='share')return share(p.code)
  if(key==='join')return playerEntry(true)
  if(key==='leave')return leave()
  if(key==='retry'){entered=false;request();paint();return}
  if(!p)return
  if(p.locked&&['shuffle','place','setup','inviteAny','invite','teams','friends','move'].includes(key))return notice(Words.t('Lobby locked'))
  switch(key){
   case 'setup':if(!p.owner)return notice(Words.t('Only the host can change the match.'))
    screen='setup';break
   case 'size':return config({team:n})
   case 'mode':return config({event:n})
   case 'court':return config({arena:n})
   case 'teams':case 'friends':if(p.versus!==!!n)config({versus:!!n});return
   case 'lock':return send('lockParty',{locked:!p.locked})
   case 'bot':return send('toggleBot',{side:n>=5?1:0,slot:n%5,revision:p.revision})
   case 'place':return send('takeSeat',{side:n>=5?1:0,slot:n%5,revision:p.revision})
   case 'shuffle':return p.bots?send('toggleBot',{auto:true,revision:p.revision}):send('shuffle')
   case 'inviteAny':side=-1;return openFriends()
   case 'invite':side=n===1?1:0;return openFriends()
   case 'member':{
    const m=p.members[n]
    if(!m)return
    if(screen==='swap'){
     if(m.side!==card()?.side)send('switchTeam',{name:focus,swap:m.name})
     clear()
    }else{focus=m.name;screen='card'}
    break
   }
   case 'move':{
    if(p.members.filter(m=>m.side!==card()?.side).length===p.team){
     if(!p.owner){clear();return notice(Words.t('Ask the host to swap you with another player.'))}
     screen='swap'
    }else{send('switchTeam',{name:focus});clear()}
    break
   }
   case 'remove':screen='remove';break
   case 'kick':send('revoke',{name:focus});clear();break
   case 'edit':
    if(!p.owner&&self()?.ready)ready(false)
    clear();return startFit()
   case 'confirm':screen='leave';break
   case 'close':clear();break
   case 'ready':
    if(!fresh())return notice(Words.t('Waiting for the referee.'))
    if(p.owner){
     switch(primary(p)){
      case 'invite':side=-1;return openFriends()
      case 'balance':return send('shuffle')
      case 'waiting':return notice(p.members.some(m=>!m.joined)?Words.t('Waiting for a friend to accept.'):Words.t('Everyone needs to tap Ready.'))
      default:hall.starting=p.id;send('startParty')
     }
    }
    else ready(!self()?.ready)
    break
  }
  paint()
 })
 return {reset,open,back,request,sync,launch,notice,invite:enter,disconnected}
})()
