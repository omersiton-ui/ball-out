// PLAY: the modes with their explanation, ranked, the world tour, ranks.
const eventIds=[1,2,3,8,9],playground=11,pirate=12,deathmatch=13,lastChance=14
const practiceGroups=[
 [Words.t('CORE'),[0,13,6,5,7]],[Words.t('GOALS'),[14,16,17,15,2]],
 [Words.t('WILD'),[19,18,1,3,4]],[Words.t('ARENAS'),[11,12,10,9,8]]
]
const icons=catalog('icons',1,0,false).map(([layers])=>String(layers).split('|')),tipIcon=37,duelIcon=10
let casualEvent=0,signing=-1,guestWish=localStorage.guestPractice!=='yes' // signing: the page visit that shows the sign-in form
function needsTeam(id){return id===2||id===8||id===18}
// What the player picked stays saved. A mode may ask for another court or size, only while it is chosen.
const forcedCourt=id=>id===playground?5:id===pirate?1:-1 // the ships sail on the Tideline sea
const myCourt=()=>{const c=clamp(+(localStorage.myCourt??localStorage.court)||0,0,courses.length-1);return c===5?0:c}
const myTeam=()=>clamp(+(localStorage.myTeam??localStorage.size)||3,1,5)
const courtFor=id=>forcedCourt(id)<0?myCourt():forcedCourt(id)
const teamFor=id=>needsTeam(id)?Math.max(2,myTeam()):myTeam()
function picks(){
 const p=live.referee?.picks
 if(p&&eventIds.includes(p.favorite)&&eventIds.includes(p.rotation)&&p.favorite!==p.rotation)return p
 const day=Math.floor((Date.now()+live.delta)/86400000)
 return {favorite:1,rotation:eventIds[1+day%(eventIds.length-1)],popular:false}
}
function offersEvents(){return live.kind==='casual'&&hall.ready&&hall.events===1}
// Until the lobby has answered every mode it may offer counts as playable online.
function playsOnline(id){
 if(!id)return true
 if(!accountAllowed()||hall.ready&&hall.events!==1)return false
 const p=picks()
 return id===p.rotation||id===p.favorite||(id===playground||id===deathmatch||id===lastChance)&&(!hall.ready||hall.edition>=94)
}
const wantOnline=()=>accountAllowed()?onlineHome():guestWish
function playMode(){
 return clamp(Math.trunc(+localStorage.mode)||0,0,modes.length-1)
}
// Called before the page is drawn: which side plays, and the court and size this mode allows.
function courtForMode(){
 if(live.user)signing=-1
 let id=live.active?live.kind==='casual'?casualEvent:0:kind
 if(entryPage==='match'&&live.kind==='casual'&&!hall.pending&&signing!==roomEpoch){
  id=playMode()
  const online=wantOnline()&&playsOnline(id)
  useAccount(online&&accountAllowed())
  if(live.active)casualEvent=id
  else{kind=id;guestOnline=online}
 }
 if(live.kind==='private')return
 localStorage.myCourt??=myCourt();localStorage.myTeam??=myTeam()
 const next=courtFor(id)
 localStorage.size=teamFor(id);localStorage.hero=hero
 if(court===next&&+localStorage.court===next)return
 court=localStorage.court=next;paintCharacter(playerBook())
}
function modeMark(id){
 const [body,detail]=modes[id][3].split('|')
 return '<svg class="modeMark" aria-hidden="true" viewBox="-2 -2 52 52" stroke="#10132e" stroke-linejoin="round"><path stroke-width="2.6" fill="'+modes[id][4]+'" d="'+body+'"/><path stroke-width="3.6" fill="none" stroke-linecap="round" d="'+detail+'"/></svg>'
}
// The small drawing beside one step of an explanation (ModeArt.ICON).
const pict=(n,tint)=>'<i class="pict" style="--c:'+tint+'" aria-hidden="true"><svg viewBox="-3 -3 54 54" stroke="#10132e" stroke-linejoin="round" stroke-linecap="round"><path stroke-width="3" fill="#fffaea" d="'+(icons[n]?.[0]||'')+'"/><path stroke-width="3.4" fill="none" d="'+(icons[n]?.[1]||'')+'"/></svg></i>'
const modePic=id=>'<i class="modePic" style="--mode:'+modes[id][4]+';background-image:url(modes/'+id+'.webp?v=0955)">'+modeMark(id)+'</i>'
const lockMark='<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="M7 11V8a5 5 0 0 1 10 0v3"/><path fill="currentColor" d="M4 11H20V22H4Z"/></svg>'
const steps=(list,ids,tint)=>'<ol class="steps">'+list.map((text,i)=>'<li>'+pict(ids[i],tint)+'<span>'+safe(text)+'</span></li>').join('')+'</ol>'
// Picture, goal, three steps, tip and how it ends: the same panel on the page and in a search.
function explain(id,size,tag='',status=''){
 const g=modeGuide(id,size),tint=modes[id][4]
 return '<section class="panel explain" style="--tint:'+tint+'" aria-label="'+safe(g.name)+'"><header>'+modePic(id)+'<div>'+(tag?'<small>'+tag+'</small>':'')+'<h2 class="title">'+safe(cap(g.name))+'</h2><p>'+safe(g.goal)+'</p>'+
  (g.end?'<b>'+safe(g.end)+'</b>':'')+'</div></header>'+steps(g.steps,modes[id].slice(5,8),tint)+
  status+'<p class="hint">'+pict(g.duel?duelIcon:tipIcon,'#ffdb39')+'<span>'+safe(g.duel||g.tip)+'</span></p></section>' // in a duel its own rule matters more than the tip
}
const botLevels=[Words.t('EASY'),Words.t('NORMAL'),Words.t('HARD'),Words.t('SUPER HARD'),Words.t('AUTO')]
const botHelp=[Words.t('Slow and friendly.'),Words.t('A fair match.'),Words.t('They dodge and catch.'),Words.t('Almost no mistakes.'),Words.t('As good as you are.')]
// 4 is AUTO, also when nothing was chosen yet.
const offlineDifficulty=()=>['0','1','2','3'].includes(localStorage.botDifficulty)?+localStorage.botDifficulty:4
// One window for every list of choices. rows: [value,label,small line,reason it is off,style]. Resolves to the value, or null after Back.
// How a court looks.
const courtPic=c=>'<i class="modePic" style="--mode:#24326b;background-image:url(modes/court'+c+'.webp?v=0955)"></i>'
function pickWindow(title,content,tap){
 let w=$('#picker')
 if(!w){document.body.insertAdjacentHTML('beforeend','<dialog id="picker" class="dialog"></dialog>');w=$('#picker');w.autofocus=true}
 w.setAttribute('aria-label',title)
 w.innerHTML='<header><h2 class="title">'+title+'</h2><button class="slab" data-pick="">'+Words.html('BACK')+'</button></header>'+content
 w.returnValue='';w.showModal()
 return new Promise(done=>{
  w.onclick=e=>{
   const b=e.target.closest('button'),r=w.getBoundingClientRect()
   if(b){clickSound();if('pick' in b.dataset)w.close(b.dataset.pick);else tap(b.dataset)}
   else if(e.target===w&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))w.close('')
  }
  w.onclose=()=>done(w.returnValue===''?null:+w.returnValue)
 })
}
function pickOne(title,note,rows,now,look=''){
 return pickWindow(title,(note?'<p class="line">'+note+'</p>':'')+
  '<div class="'+look+'">'+rows.map(([v,label,small='',off='',style=''])=>'<button class="slab'+(look==='pics'?' modeTile':'')+'" data-pick="'+v+'" style="'+style+'" aria-pressed="'+(v===now)+'"'+(off?' disabled':'')+'><b>'+(off?lockMark:'')+label+'</b>'+(off||small?'<small>'+safe(off||small)+'</small>':'')+'</button>').join('')+'</div>')
}
// The heroes of the bots, as Match.cast keeps them: five of the own team, five rivals, one character each (0 to 9, a, b). '-' is somebody else every time.
const botCast=()=>/^[0-9ab-]{10}$/.test(localStorage.botCast||'')?[...localStorage.botCast]:[...'----------']
// Where everyone plays alone the others are rivals too.
function botSeats(id){
 const n=teamFor(id),rivals=[],mates=[]
 for(let i=0;i<n;i++)rivals.push(5+i)
 for(let i=1;i<n;i++)(soloMode(id)?rivals:mates).push(i)
 return [rivals,mates]
}
const mug=c=>{const h=parseInt(c,36);return isNaN(h)?'<i class="headshot any">?</i>':'<i class="headshot" data-portrait="'+h+'" style="--tint:'+colors[h]+'"></i>'}
/** How hard the bots play and who they are. The marked place gets the next hero that is tapped. */
function botRoom(id){
 const [rivals,mates]=botSeats(id),seats=[...rivals,...mates]
 let seat=seats[0]
 const key=(what,v,on,label)=>'<button class="slab" data-'+what+'="'+v+'" aria-pressed="'+on+'">'+label+'</button>'
 const hero=c=>mug(c)+'<b>'+(c==='-'?Words.html('RANDOM'):heroes[parseInt(c,36)])+'</b>'
 const side=(title,list,look,cast)=>list.length?'<section class="'+look+'" style="--n:'+list.length+'"><h3>'+title+'</h3>'+list.map(i=>key('seat',i,i===seat,hero(cast[i]))).join('')+'</section>':''
 const page=()=>{
  const cast=botCast(),level=offlineDifficulty()
  return '<div class="levels">'+[4,0,1,2,3].map(i=>key('level',i,i===level,'<b>'+botLevels[i]+'</b><small>'+botHelp[i]+'</small>')).join('')+'</div>'+
   '<div class="seats">'+side(Words.html('RIVALS'),rivals,'red',cast)+side(Words.html('TEAMMATES'),mates,'blue',cast)+'</div>'+
   '<p class="line">'+Words.html('Tap a place, then a hero.')+'</p><div class="faces">'+['-',...heroes.map((_,h)=>h.toString(36))].map(c=>key('hero',c,cast[seat]===c,hero(c))).join('')+'</div>'
 }
 const done=pickWindow(Words.t('BOTS'),'<div class="cast">'+page()+'</div>',tap=>{
  const [what,v]=Object.entries(tap)[0]
  if(what==='level')localStorage.botDifficulty=v
  else if(what==='seat')seat=+v
  else{const cast=botCast();cast[seat]=v;localStorage.botCast=cast.join('');seat=seats[(seats.indexOf(seat)+1)%seats.length]}
  const room=$('#picker .cast');room.innerHTML=page();mountPortraits(room)
  room.querySelector('[data-'+what+'="'+v+'"]').focus({preventScroll:true})
 })
 mountPortraits($('#picker'))
 return done
}
const teamName=(id,n)=>soloMode(id)?n*2+' '+Words.t('PLAYERS'):n+'v'+n
const courtName=c=>c===5?Words.t('SLIDE PARK'):cap(courses[c][1])
const chip=(what,name,value,locked=false)=>slab('pick',what,'<small>'+name+'</small><span>'+(locked?lockMark:'')+value+'</span>','chip')
const heroChip=b=>slab('quickFit',0,'<i class="headshot" data-portrait="'+hero+'" style="--tint:'+colors[hero]+'"></i><small>'+Words.t('HERO')+'</small><span>'+heroes[hero]+'</span>','chip face')
// The one gold button: PLAY against bots, FIND MATCH online, SIGN IN when nobody is.
function startButton(id){
 const gold=(attr,label,off)=>'<button '+attr+' class="slab gold big"'+(off?' disabled':'')+'>'+label+'</button>'
 if(live.active)return live.user||live.loading?gold('id="find" data-do="find"',Words.t('PLAY ONLINE'),true):gold('data-do="signIn" data-id="0"',Words.t('SIGN IN TO PLAY'))
 if(!loaded)return gold('id="go" data-do="play"',Words.t('LOADING…'),true)
 return guestMode()?gold('id="go" data-do="guest"',Words.t('PLAY ONLINE')):gold('id="go" data-do="play"',ultLab.active?Words.t('PLAY   /   ULT LAB'):id===7?Words.t('START TRAINING'):Words.t('PLAY VS BOTS'))
}
function modeSheet(b){
 const id=live.active?casualEvent:kind,p=picks(),online=live.active||guestMode(),wish=wantOnline(),team=teamFor(id)
 const tag=accountAllowed()?id===p.rotation?Words.t('MODE OF THE DAY'):p.popular&&id===p.favorite?Words.t('MOST PLAYED'):'':''
 const note=online?live.active?'':live.error||Words.t('A free match with real players. Bots fill empty places.'):
  wish?Words.t('This game is only against bots for now.'):live.error||''
 keepScroll('.modeWall')
 return '<div class="playPage">'+
  '<div class="modeWall" role="group" aria-label="'+Words.html('Game mode')+'">'+practiceGroups.map(([name,group])=>'<h3>'+name+'</h3>'+group.map(i=>
   slab('event',i,modePic(i)+'<span>'+cap(modes[i][1])+'</span>'+(wish&&!playsOnline(i)?'<i class="botMark" role="img" aria-label="'+Words.html('BOTS')+'">'+symbol('bot')+'</i>':accountAllowed()&&(i===p.rotation||p.popular&&i===p.favorite)?'<small class="today">'+(i===p.rotation?Words.html('TODAY'):Words.html('TOP'))+'</small>':''),'modeTile',false,i===id)).join('')).join('')+'</div>'+
  explain(id,id===7?1:team,tag,live.active?'<p id="connection" class="modeStatus" role="status"></p>':note?'<p class="modeStatus" role="status">'+safe(note)+'</p>':'')+
  '<div class="opponents" role="group" aria-label="'+Words.html('AGAINST')+'">'+
  [['friends',Words.t('REAL PLAYERS')],['bot',Words.t('BOTS')]].map(([icon,label],i)=>'<button class="slab" data-do="opponent" data-id="'+i+'" aria-pressed="'+(online===(i===0))+'">'+(i?symbol(icon):sectionIcon(icon))+'<span>'+safe(label)+'</span></button>').join('')+'</div>'+
  '<footer>'+chip('team',Words.t('TEAMS'),id===7?Words.t('ALONE'):teamName(id,team),id===7||team!==myTeam())+
  chip('court',Words.t('COURT'),courtPic(court)+courtName(court),forcedCourt(id)>=0)+
  chip('against',online?Words.t('AGAINST'):id===7?Words.t('TRAINING'):Words.t('BOTS')+botSeats(id)[0].map(i=>botCast()[i]).filter(h=>h!=='-').slice(0,4).map(mug).join(''),online?Words.t('REAL PLAYERS'):id===7?Words.t('TARGETS'):botLevels[offlineDifficulty()],id===7)+
  heroChip(b)+startButton(id)+'</footer></div>'
}
// The same place for every search: what you wait for on the left, how that mode works on the right.
function searchSheet(q){
 const id=q.event||0,team=q.team||teamFor(id)
 const title=q.ranked?Words.t('RANKED'):q.party?q.party.versus?Words.t('YOUR TEAM'):Words.t('YOUR LOBBY'):q.group==='PUBLIC'||!q.group?q.any?Words.t('ANY MATCH'):cap(modes[id][1])+' '+team+'v'+team:Words.t('PRIVATE MATCH')
 const label=q.label||(q.party?q.party.versus?Words.t('FINDING RIVALS'):Words.t('OPENING THE COURT'):Words.t('FINDING A MATCH'))
 return '<div class="playPage searchPage"><section class="panel">'+(q.ranked?rankFor(live.account.trophies||0).art:'<i class="spinBall" aria-hidden="true">'+modeMark(id)+'</i>')+
  '<h2 class="title">'+title+'</h2><strong id="searchLabel" role="status">'+safe(label)+'</strong>'+
  (q.ranked?'<div id="foundPlayers" aria-hidden="true">'+rankedSeats(q)+'</div>':q.party?'<p class="names">'+q.party.roster.map(m=>'<span'+(m.self?' class="you"':'')+'>'+safe(m.name)+'</span>').join('')+'</p>':
   q.group!=='PUBLIC'&&q.group?'<p class="line">'+safe(q.group)+'</p>':'')+
  slab('cancel',0,Words.t('CANCEL SEARCH'),'big')+'</section>'+(q.ranked||q.any?rankedHelp(q.any):explain(id,team))+'</div>'
}
function rankedHelp(any){
 return any?'<section class="panel explain"><h2 class="title">'+Words.html('ANY MATCH')+'</h2>'+steps([Words.t('You join the match that is ready first.'),Words.t('The game, the court and the team size can be different every time.'),Words.t('The rules are on the screen before the match starts.')],[30,27,37],'#32eff4')+'</section>':
  '<section class="panel explain ranked"><h2 class="title">'+Words.html('HOW RANKED WORKS')+'</h2>'+steps([Words.t('The game and the court are a surprise in every match.'),Words.t('Only real players. Your upgrades count here too.'),Words.t('A win gives you trophies. A loss costs you some.')],[27,36,33],'#ff9a3d')+
  '<p class="hint">'+pict(tipIcon,'#ffdb39')+'<span>'+Words.html('Your best rank of the season decides your reward.')+'</span></p></section>'
}
function rankedTeam(){
 const n=Number(localStorage.rankedTeam||localStorage.size)
 return Number.isInteger(n)&&n>=1&&n<=5?n:3
}
function rankedSheet(b){
 const p=live.account,cups=Math.max(0,p.trophies||0),rank=rankFor(cups),[name,min,next,promotion]=catalog('climb',0,cups,false)[0]
 return '<div class="playPage rankedPage"><section class="panel rankCard" style="--tint:'+rank.tint+'"><header>'+rank.art+'<div><small>'+Words.t('SEASON')+' '+Number(p.season||1)+'</small><h2 class="title">'+cap(name)+'</h2><b>'+symbol('trophy')+cups+'</b></div>'+slab('goto','leaders',symbol('trophy')+Words.t('TOP PLAYERS'))+'</header>'+
  tinyBar(cups-min,next-min)+'<p>'+(next-cups)+' '+Words.t('trophies to')+' <b>'+safe(cap(promotion))+'</b></p>'+
  '<dl><div><dt>'+Words.html('BEST THIS SEASON')+'</dt><dd>'+symbol('trophy')+Math.max(cups,p.peak||0)+'</dd></div>'+
  (p.seasonEnd?'<div><dt>'+Words.html('SEASON ENDS')+'</dt><dd>'+Math.max(0,Math.ceil((p.seasonEnd-Date.now()-live.delta)/864e5))+' '+Words.t('DAYS')+'</dd></div>':'')+
  '<div><dt>'+Words.html('SEASON REWARD')+'</dt><dd>'+(p.ranked?price(p.seasonGold||0)+' '+price(p.seasonGems||0,true):Words.html('PLAY ONE MATCH'))+'</dd></div></dl></section>'+rankedHelp()+
  '<p id="connection" class="note" role="status"></p><footer>'+chip('rankTeam',Words.t('TEAMS'),rankedTeam()+'v'+rankedTeam())+
  '<span class="slab chip random"><small>'+Words.html('MODE AND COURT')+'</small><span>'+Words.html('RANDOM')+'</span></span>'+
  heroChip(b)+
  '<button id="find" data-do="find" class="slab gold big" disabled>'+Words.html('PLAY RANKED')+'</button></footer></div>'
}
function matchSheet(b){
 const page=html=>{$('#setup').classList.add('quick');queueMicrotask(()=>mountPortraits());return html}
 if(live.queue)return page(searchSheet(live.queue))
 const account=liveLevel(),plain=live.kind==='casual'&&entryPage==='match'&&!hall.pending&&signing!==roomEpoch
 if(live.active&&!account&&!plain){
  if(live.user)return heading(Words.t('Connecting…'))+'<p id="connection" role="status"></p>'+button('connect',0,Words.t('TRY AGAIN'))
  return (entryPage==='team'||live.kind==='private'||hall.pending?heading(Words.t('Play with'),Words.t('friends'))+helper(Words.t('Sign in to add friends and open a lobby.')):
   live.kind==='ranked'?heading(Words.t('Play'),Words.t('Ranked'))+helper(Words.t('Sign in to climb the ranks.')):heading(Words.t('Play'),Words.t('Online'))+helper(Words.t('Sign in to play against real players.')))+
   '<p id="connection" role="status"></p>'+loginPrompt()+(signing===roomEpoch?slab('signIn',1,Words.t('BACK')):'')
 }
 if(live.active&&live.kind==='ranked')return page(rankedSheet(b))
 if(live.active&&live.kind==='private')return '<h2>'+Words.html('PRIVATE')+' <em>'+Words.html('MATCH')+'</em></h2>'+helper(Words.t('Join with the same code and team size.'))+
  '<label>'+Words.html('ROOM')+'<input type="text" id="group" aria-label="'+Words.html('Room code')+'" maxlength="6" value="'+live.group+'"><button data-do="code">'+Words.html('NEW')+'</button></label>'+
  '<p id="connection" role="status"></p><button id="find" data-do="find" class="primary slab gold big" disabled>'+Words.html('JOIN ROOM')+'</button>'
 return page(modeSheet(b))
}
const chooser={
 async team(){
  const id=playMode()
  if(id===7)return void await pickOne(Words.t('TEAMS'),Words.t('Training Ground is for one player.'),[],0)
  const n=await pickOne(Words.t('TEAMS'),soloMode(id)?Words.t('Everyone plays alone in this mode.'):'',[1,2,3,4,5].map(n=>[n,teamName(id,n),soloMode(id)?'':n===1?Words.t('Duel'):n*2+' '+Words.t('players'),n===1&&needsTeam(id)?Words.t('Needs a team'):'']),teamFor(id),'five')
  if(n){localStorage.myTeam=n;if(live.active)localStorage.ownMatch='yes'}
 },
 async court(){
  const id=playMode(),only=forcedCourt(id),note=only<0?'':Words.format('{0} is always played here. Your own court comes back with the next mode.',modes[id][1])
  const n=await pickOne(Words.t('COURT'),note,courses.filter(r=>only<0?r[0]!==5:r[0]===only).map(r=>[r[0],courtPic(r[0])+courtName(r[0]),r[2].split('  /  ').at(-1),'','--group:'+rgb(r[8])]),court,'pics')
  if(n!=null&&only<0)localStorage.myCourt=n
 },
 async against(){
  if(live.active||guestMode()){
   const n=await pickOne(Words.t('AGAINST'),'',[[5,Words.t('REAL PLAYERS'),Words.t('We find players for you. Bots take the empty places.')],
    ...liveLevel()?[[6,Words.t('ANY MATCH'),Words.t('The fastest way. The game can be any one.')]]:[]],5,'against')
   if(n===6)return actions.anyMatch()
   return
  }
  if(playMode()===7)return
  await botRoom(playMode())
 },
 async rankTeam(){const n=await pickOne(Words.t('TEAMS'),'',[1,2,3,4,5].map(n=>[n,n+'v'+n,n===1?Words.t('Duel'):n*2+' '+Words.t('players')]),rankedTeam(),'five');if(n)localStorage.rankedTeam=n}
}
function askSignIn(){
 if(live.user||!accountAllowed())return
 useAccount(true);signing=roomEpoch
}
actions.pick=async(id,key)=>{await chooser[key]();if(view==='setup'&&tab==='match'&&!live.queue)openSheet()}
actions.signIn=id=>{if(id)signing=-1;else askSignIn();return true}
function rememberMode(id){
 localStorage.mode=id;localStorage.ownMatch='yes'
 if(playsOnline(id))localStorage.lastOnlineMode=id
}
function preferOpponent(online){
 live.error=''
 if(accountAllowed()){
  hall.practice=!online;localStorage.practice=online?'no':'yes'
  if(online)askSignIn()
 }else{
  guestWish=online;localStorage.guestPractice=online?'no':'yes'
 }
}
actions.opponent=id=>{
 const online=id===0
 if(online===(live.active||guestMode())){if(online&&!live.user&&accountAllowed()){askSignIn();return true}return}
 const last=+localStorage.lastOnlineMode||0
 rememberMode(online&&!playsOnline(playMode())?(playsOnline(last)?last:0):playMode())
 preferOpponent(online);return true
}
function chooseMode(id){
 rememberMode(id);live.error=''
 if(!playsOnline(id)&&wantOnline())preferOpponent(false)
 courtForMode()
}
actions.event=id=>{chooseMode(id);return true}
// Online without a choice of their own: QUICK PLAY takes any open match again.
actions.anyMatch=()=>{localStorage.removeItem('ownMatch');findMatch(null,{any:1})}
actions.play=id=>void begin(id===1)
actions.guest=()=>findGuest()
actions.find=()=>findMatch()
actions.createParty=()=>navigate('team')
actions.joinCode=()=>hall.room?navigate('team'):playerEntry(true)
actions.code=()=>{live.group=roomKey();return true}
actions.stage=id=>{tourStage=id;frontTime=0;return true}

function tourRoute(){return catalog('route',hero,tourStage,false)}
function tourSheet(){
 const [[w,night,required,unlocked,alternate,key,current],...worlds]=tourRoute()
 const stages=catalog('tour',hero,w+(night?worlds.length:0)),secret=stages[15]
 const [id,num,open,mask,n,a,b,,tip,,goal,label,reward]=stages.find(row=>row[0]===tourStage)||secret,slot=stages.findIndex(row=>row[0]===id)
 const star=on=>'<i class="star'+(on?' on':'')+'">\u2605</i>',stars=m=>[1,2,4].map(bit=>star(m&bit)).join('')
 const face=(h,tint)=>'<i class="headshot" data-portrait="'+h+'" style="--tint:'+tint+'"></i>'
 const node=([i,name,ok,m],k)=>{
  const boss=k===14||k===15,mid=k===7
  return slab('stage',i,(boss?face(courses[w][5],k===15?'#ce94ff':'#ed3758'):'')+'<b>'+(k===14?Words.t('BOSS'):k===15?Words.t('SECRET'):mid?Words.t('MID BOSS'):name)+'</b><span>'+(ok?stars(m):lockMark+(k===15?key+' \u2605':''))+'</span>',
   'node'+(ok?'':' shut')+(m&1?' won':'')+(boss?' boss':mid?' mid':'')+(i===current?' next':''),false,i===id)
 }
 const end=modeGuide(0,n,id).end
 $('#setup').classList.add('quick');queueMicrotask(()=>mountPortraits())
 return '<div class="playPage tourPage" style="--world:'+rgb(courses[w][8])+'"><i class="scenery" style="background-image:url(modes/court'+w+'.webp?v=0955)"></i><div class="worlds" role="group" aria-label="'+Words.html('World')+'">'+worlds.map(([start,name,total,crest],i)=>
   '<span style="--tint:'+rgb(courses[i][8])+'">'+slab('world',i,face(courses[i][5],rgb(courses[i][8]))+'<b>'+(i+1)+'</b><small>'+total+' \u2605</small>'+(crest?'<i class="badge" role="img" aria-label="'+Words.html('Nightmare crest')+'">\u2605</i>':''),'world',false,i===w)+'</span>').join('')+'</div>'+
  '<div class="routeTop"><h2 class="title"><em>'+(w+1)+'</em> '+cap(worlds[w][1])+' <small>'+worlds[w][2]+' / 45 \u2605</small></h2>'+
  (id===current?'':slab('stage',current,Words.t('NEXT STAGE')))+slab('stage',alternate,night?Words.t('NORMAL'):Words.t('NIGHTMARE'),night?'red':'',unlocked?'':Words.t('Win 9-15 first'),night)+'</div>'+
  '<div class="route" role="group" aria-label="'+Words.html('Stages')+'">'+stages.map(node).join('')+'</div>'+
  '<section class="panel stageCard"><header><h2 class="title">'+num+'</h2><div><b>'+safe(cap(label))+'</b><small>'+n+'v'+n+(end&&end!==goal?' &nbsp;/&nbsp; '+safe(end):'')+'</small></div></header>'+
  '<ul>'+[goal,a,b].map((text,i)=>'<li>'+star(mask&(1<<i))+'<span>'+safe(text)+'</span></li>').join('')+'</ul>'+
  '<p class="hint">'+pict(tipIcon,'#ffdb39')+'<span>'+safe(tip)+'</span></p>'+(reward?'<p class="prize">'+symbol('gift')+'<span>'+safe(reward)+'</span></p>':'')+'</section>'+
  '<footer>'+slab('quickFit',required,face(required,colors[required])+'<small>'+Words.t('PLAY AS')+'</small><span>'+heroes[required]+'</span>','chip face')+
  '<button data-do="play" data-id="1" class="slab gold big"'+(open&&loaded?'':' disabled')+'>'+(!open?slot===15?Words.t('NEEDS ')+key+' \u2605':Words.t('WIN THE STAGE BEFORE'):loaded?Words.t('PLAY ')+num:Words.t('LOADING…'))+'</button></footer></div>'
}
actions.world=i=>{
 const [route,...worlds]=tourRoute(),start=worlds[i][0]
 tourStage=start+clamp(route[6]-start,0,14);return true
}
function rankSheet(b){
 const online=live.active
 const data=online?live.leaders.slice(0,15).map(({name,trophies},i)=>[i+1,name,trophies]):
  catalog('ranking').sort((a,b)=>a[0]-b[0])
 let own=0
 const rows=data.map(([place,name,cups])=>{
  const mine=online?name===live.account.name:name===playerName()||name==='Player'
  if(mine)own=place
  return '<li class="'+(mine?'mine ':'')+(place<4?'podium':'')+'"><strong>'+place+'</strong>'+rankFor(cups).art+
   '<span>'+safe(!online&&name==='Player'?playerName():name)+'</span><b>'+symbol('trophy')+cups+'</b></li>'
 }).join('')
 return (rows?'<ol class="ladder">'+rows+'</ol>':helper(Words.t('Win a ranked match to get on this list.')))+
  '<p class="helper standing">'+(own?Words.t('You are number ')+own+'   /   ':'')+safe(b.tier)+'   /   '+b.cups+Words.t(' trophies')+'   /   '+Words.t('Best ')+b.best+'</p>'+
  (online?'':helper(Words.t('Games against bots. A win gives trophies, a loss takes some away.')))+
  (online&&live.account.seasonEnd?helper(Words.format('Season ends in {0} days',Math.max(0,Math.ceil((live.account.seasonEnd-Date.now()-live.delta)/864e5)))+'   /   '+
    (live.account.ranked?Words.t('Season reward')+' '+price(live.account.seasonGold||0)+' '+price(live.account.seasonGems||0,true)+'   /   '+Words.format('Next season starts at {0} trophies',live.account.resetScore):
     Words.t('Play one ranked match to get a season reward.'))):'')+
  '<div class="rankKeys">'+slab('goto','profile',Words.t('MY PROFILE'))+(accountAllowed()?slab('visit','play/ranked',Words.t('PLAY RANKED'),'gold'):'')+'</div>'
}
