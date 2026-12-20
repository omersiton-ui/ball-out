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
  creating=sendLobby('createParty',{hero,team:clamp(+localStorage.size||3,1,5),arena:court,event:live.kind==='casual'?casualEvent:0})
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
   hall.expect=false;hall.friendsFromHome=false
   if(playerDialog.open)playerDialog.close()
   if(!live.active)switchAccount(true)
   if(view==='menu')menuRoom('team')
   else if(view==='end')showRoom('team')
   else if(!shown())enter('')
   if(self()?.ready&&!p.owner)hall.approved=p.id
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
 const action=(key,text,attrs='')=>'<button data-party="'+key+'" '+attrs+'>'+text+'</button>'
 const option=(key,value,label,selected)=>action(key,label,'data-val="'+value+'" aria-pressed="'+selected+'"')
 const head=m=>'<i class="headshot" data-portrait="'+m.hero+'"></i>'
 const isBot=(p,i,s)=>!!(p.bots&(1<<(5*s+i)))
 function seat(p,m,i,s){
  if(!m){
   const bot=isBot(p,i,s),attr='data-val="'+(5*s+i)+'"'
   if(bot)return p.owner&&!p.locked?action('bot',Words.t('CPU / REMOVE'),'class="emptySeat" '+attr):('<div class="emptySeat">'+Words.html('CPU')+'</div>')
   if(p.locked)return '<div class="emptySeat">'+(i<p.team?Words.t('LOCKED'):'')+'</div>'
   if(p.owner&&!p.versus&&p.bots!=null&&i<p.team)return '<div class="customSeat">'+action('place',Words.t('MOVE HERE'),attr)+action('bot',Words.t('+ BOT'),attr)+'</div>'
   if(i<p.team)return action('place',Words.t('MOVE HERE \u00a0 / \u00a0 ')+(i+1),'class="emptySeat" data-val="'+(5*s+i)+'"')
   const label=Words.t('ADD SEAT')
   return p.owner?action('invite','<i>+</i>'+label,'class="emptySeat" data-val="'+s+'" aria-label="'+label+Words.t(' to ')+(s?'red':'blue')+Words.t(' team, slot ')+(i+1)+'"'):
     '<div class="emptySeat">'+(i<p.team?Words.t('OPEN'):'')+'</div>'
  }
  const target=screen==='swap'&&m.side!==card()?.side
  const state=target?Words.t('SWAP'):m.name===p.host?m.self?Words.t('HOST / YOU'):Words.t('HOST'):m.self?m.ready?Words.t('YOU / READY'):Words.t('YOU'):m.ready?Words.t('READY'):m.joined?Words.t('NOT READY'):Words.t('INVITED')
  const face=m.joined?head(m):'<i>?</i>',crest=m.joined?rankFor(m.trophies).art:'<i></i>'
  return action('member',face+'<strong>'+safe(m.name)+'</strong>'+crest+'<span>'+state+'</span>',
    'data-val="'+p.members.indexOf(m)+'" class="squadSeat'+(m.self?' isMe':'')+(target?' swapTo':'')+(m.ready?' ready':'')+'"')
 }
 function column(p,s){
  const players=p.members.filter(m=>m.side===s),rivals=p.versus&&s===1
  const title=p.versus?s?Words.t('RIVAL TEAM'):Words.t('YOUR TEAM'):s?Words.t('RED TEAM'):Words.t('BLUE TEAM')
  return '<section class="side'+(s?' coral':'')+'" aria-label="'+title+'"><h3>'+title+(rivals?'':' &nbsp; '+players.filter(x=>x.joined).length+' / '+p.team)+'</h3>'+
   (rivals?('<div class="rivals"><b>'+Words.html('FIND A TEAM')+'</b><p>'+Words.html('Your friends play on the same side.')+'</p><p>'+Words.html('Face another group playing')+' ')+p.team+'v'+p.team+'.</p></div>':
   [0,1,2,3,4].map(i=>seat(p,players.some(x=>x.slot!=null)?players.find(x=>x.slot===i):players[i],i,s)).join(''))+'</section>'
 }
 function overlay(p){
  if(!screen||screen==='swap')return ''
  const m=card(),close=action('close',Words.t('BACK'))
  let content
  if(screen==='setup'){
   content=('<h3>'+Words.html('MATCH SETUP')+'</h3><div class="sizes">')+[1,2,3,4,5].map(n=>option('size',n,n+'v'+n,n===p.team)).join('')+'</div>'+
    '<div class="draftModes">'+[0,...eventIds,...(hall.edition>=94?[playground,deathmatch,lastChance]:[])].map(id=>option('mode',id,modeMark(id)+'<span>'+cap(modes[id][1])+'</span>',p.event===id)).join('')+'</div>'+
    (p.event===playground?('<strong>'+Words.html('SLIDE PARK   /   Climb stairs and ride slides')+'</strong>'):'<div class="draftCourts">'+venues.map((v,id)=>id===5?'':option('court',id,cap(v),p.arena===id)).join('')+'</div>')+
    '<p>'+safe(news||Words.t('Changing the rules resets guest readiness.'))+'</p>'+action('close',Words.t('DONE'),'class="gold"')
  }else if(screen==='leave'||screen==='remove'){
   const kick=screen==='remove'
   content='<h3>'+(kick?Words.t('Remove ')+safe(focus)+'?':p.owner?Words.t('CLOSE LOBBY?'):Words.t('LEAVE LOBBY?'))+'</h3><footer>'+
    action('close',Words.t('CANCEL'))+action(kick?'kick':'leave',kick?Words.t('REMOVE'):p.owner?Words.t('CLOSE'):Words.t('LEAVE'),'class="red"')+'</footer>'
  }else if(m){
   content='<h3>'+safe(m.name)+'</h3>'+(m.joined?'<div class="memberInfo"><figure>'+head(m)+'<figcaption>'+heroes[m.hero]+'</figcaption></figure><div>'+rankFor(m.trophies).art+
    '<b>'+m.trophies+(' '+Words.html('TROPHIES')+'</b><strong>'+Words.html('BEST')+' ')+m.peak+'</strong><p>'+m.wins+Words.t(' wins in ')+m.played+' matches</p><p>'+m.hits+Words.t(' hits / ')+m.outs+' outs</p></div></div>':
    ('<h4>'+Words.html('INVITE SENT')+'</h4>'))+'<footer>'+close+(!p.versus&&(m.self||p.owner)?action('move',Words.t('SWITCH SIDE'),'class="blue"'):'')+
    (m.self?action('edit',Words.t('EDIT HERO'),'class="gold"'):p.owner?action('remove',Words.t('REMOVE'),'class="red"'):'')+'</footer>'
  }
  return '<div class="teamOverlay"><section class="'+screen+(m?.side?' coral':'')+'" role="dialog" aria-modal="true">'+content+'</section></div>'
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
 function paint(){
  if(!shown())return
  const p=modern()
  if(!p){
   const retry=hall.ready&&hall.squads&&!creating&&fresh()
   const reason=news||(!fresh()?Words.t('Online play is unavailable'):!hall.ready?Words.t('Connecting to the lobby'):!hall.squads?Words.t('Waiting for the lobby update'):Words.t('Opening your lobby'))
   root.innerHTML='<div class="teamMessage"><strong>'+safe(reason)+'</strong>'+action(retry?'retry':'leave',retry?Words.t('NEW LOBBY'):Words.t('BACK TO HOME'),'class="gold"')+'</div>'
   return
  }
  const joined=p.members.filter(x=>x.joined),count=joined.filter(x=>x.ready).length
  const split=joined.some(x=>x.side!==joined[0].side)
  const next=primary(p)
  const tip=p.locked?Words.t('Roster locked. Ready up to play.'):screen==='swap'?Words.t('Pick a player on the other side to swap.'):news||(p.bots?Words.t('Custom teams. Empty seats stay empty.'):!p.owner?p.versus?Words.t('Tap your portrait to edit. Tap Ready when set.'):Words.t('Choose a seat, then tap Ready.'):
   joined.length<2?p.members.length>1?Words.t('Waiting for a friend to accept.'):Words.t('Share the code or invite a friend.'):!p.versus&&!split?Words.t('Place a player on each side or shuffle teams.'):
   count<joined.length?Words.t('Waiting for ')+(joined.length-count)+Words.t(' more to get ready.'):p.versus?Words.t('The first lobby picks the court. Bots fill open seats.'):Words.t('Tap a player for their card. Bots fill empty seats.'))
  const start=p.owner?{invite:Words.t('INVITE FRIENDS'),balance:Words.t('SHUFFLE TEAMS'),start:p.versus?Words.t('FIND OPPONENTS'):Words.t('START MATCH'),
    waiting:p.bots?Words.t('CHECK TEAMS'):joined.length<2?Words.t('INVITE SENT'):count+' / '+joined.length+Words.t(' READY')}[next]:self()?.ready?Words.t('READY / UNDO'):Words.t('READY')
  const size=s=>p.bots?joined.filter(x=>x.side===s).length+[0,1,2,3,4].filter(i=>isBot(p,i,s)).length:p.team
  const configuration='<b>'+size(0)+'v'+size(1)+'</b><strong>'+modeMark(p.event)+cap(modes[p.event][1])+'</strong><small>'+(p.event===playground?Words.t('SLIDE PARK'):cap(venues[p.arena]))+'</small>'
  const active=document.activeElement,prev=active?.dataset.party,val=active?.dataset.val
  root.innerHTML='<div class="draftBoard" '+(screen&&screen!=='swap'?'inert':'')+'><header>'+
    option('friends',0,Words.t('VS FRIENDS'),!p.versus)+option('teams',1,Words.t('VS TEAMS'),p.versus)+action('setup',configuration,'class="ruleSummary"')+
    '</header><main>'+column(p,0)+('<b>'+Words.html('VS')+'</b>')+column(p,1)+'</main>'+
    '<p role="status">'+(p.owner&&!p.locked?action('lock',Words.t('LOCK LOBBY'),'class="shareCode"'):p.locked?Words.t('LOCKED \u00a0 '):'')+(p.owner&&!p.locked&&!p.versus?action('inviteAny',Words.t('+ INVITE'),'class="shareCode"'):'')+(p.code?action('copy',Words.t('CODE  ')+safe(p.code),'class="shareCode"'):'')+safe(tip)+'</p><footer>'+action('edit',Words.t('EDIT HERO'))+
    (p.owner&&p.locked?action('lock',Words.t('UNLOCK LOBBY'),'class="blue"'):p.owner?action('setup',Words.t('MATCH SETUP'),'class="blue"')+(p.versus?action('invite',Words.t('INVITE')):action('shuffle',p.bots?Words.t('AUTO-FILL'):Words.t('SHUFFLE'))):action('confirm',Words.t('LEAVE LOBBY')))+
    action('ready',start,'class="'+(p.owner&&next==='waiting'?'waiting':!p.owner&&self()?.ready?'blue':'gold')+'"')+'</footer></div>'+overlay(p)
  mountPortraits(root)
  if(keyboardMenu){
   const btn=Array.from(root.querySelectorAll('button')).find(b=>b.dataset.party===prev&&b.dataset.val===val&&!b.closest('[inert]'))
   ;(btn||root.querySelector('.teamOverlay button'))?.focus({preventScroll:true})
  }
 }
 root.addEventListener('click',e=>{
  const el=e.target.closest('[data-party]'),p=modern()
  if(!el||live.busy||working||live.queue)return
  const key=el.dataset.party,n=Number(el.dataset.val)
  news='';fx(14)
  if(key==='copy'){
   navigator.clipboard?.writeText(p.code).then(()=>notice(Words.t('Lobby code copied.'))).catch(()=>notice(Words.t('Lobby code: ')+p.code))
   return
  }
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
