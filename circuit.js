// Game-room navigation and human-readable views of the shared catalogs.
const iconPaths={
 coin:'<circle cx="24" cy="24" r="21" fill="#ffad24"/><circle cx="24" cy="23" r="18" fill="#ffdd3c" stroke="#fff492" stroke-width="3"/><path d="M11 15l9 4-4 4zm26 0-9 4 4 4z" fill="#14204a"/><path d="M16 27q8 13 16 0" stroke="#14204a" stroke-width="3" stroke-linecap="round" fill="none"/>',
 diamond:'<path d="M3 17 13 5h22l10 12-21 26z" fill="#50e5ff"/><path d="m3 17 21 26-9-26m30 0L24 43l9-26" fill="#137de5"/><path d="m13 5 2 12 9-12 9 12 2-12" fill="#c6ffff"/><path d="M3 17h42" stroke="white" stroke-width="2"/>',
 trophy:'<path d="M14 10H4q1 15 14 15m16-15h10q-1 15-14 15" stroke="#ffa529" stroke-width="4" fill="none"/><path d="M11 5h26q-1 22-11 24v8h9v6H13v-6h9v-8Q12 27 11 5" fill="#ffcc34"/><path fill="#fff1a1" d="m24 8 2 6 6 1-5 3 1 6-4-4-5 4 1-6-4-3 6-1Z"/>',
 prefs:'<path d="M6 12h36M6 24h36M6 36h36" stroke="currentColor" stroke-width="3"/><path d="M15 6v12m17 0v12M20 30v12" stroke="currentColor" stroke-width="6"/>',
 emote:'<circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 18l6 2m14-2-6 2M15 27q9 14 18 0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/>',
 bag:'<path d="M16 16v-4a8 8 0 0116 0v4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M5 16h38l3 24H2z" fill="currentColor"/><path fill="#112048" d="M12 14h5v28h-5zm19 0h5v28h-5zm-12 9h10v3H19z"/>',
 curve:'<path d="M7 39Q7 9 35 15M27 6l10 10-12 7"/>',
 skip:'<path d="M5 12l17 23 18-24M27 12h13v14"/>',
 decoy:'<circle cx="18" cy="26" r="11"/><circle cx="32" cy="20" r="10"/>',
 boost:'<path fill="currentColor" d="M25 6h10L24 22h10L16 42l6-16H12z"/>',
 parry:'<path d="M24 5 8 12q0 22 16 29 16-8 16-29Z" fill="currentColor"/>',
 dash:'<path d="M8 11l12 13L8 37m16-26 13 13-13 13"/>',
 phase:'<circle cx="28" cy="20" r="12"/><path d="M7 29l6-8m0 14 5-6m1 11 5-6"/>',
 catch:'<circle cx="24" cy="16" r="9" fill="currentColor"/><path d="m6 17 5 11 8 6v7m23-24-5 11-8 6v7"/>',
 throw:'<circle cx="31" cy="16" r="11" fill="currentColor"/><path d="m5 30 9-9m-1 17 7-8m3 12 5-6"/>',
 drop:'<circle cx="24" cy="11" r="7" fill="currentColor"/><path d="M24 22v12m-8-7 8 8 8-8M9 42h30"/>',
 pickup:'<circle cx="24" cy="14" r="9" fill="currentColor"/><path d="M6 22q18 28 36 0M24 34v8"/>',
 call:'<path d="M8 20h7l18-9v26l-18-9H8zM39 16q6 8 0 16M14 29l3 10"/>'
}
function symbol(name){
 const art=iconPaths[name.toLowerCase()]||iconPaths.bag
 return '<svg aria-hidden="true" viewBox="0 0 48 48" '+(['coin','trophy','diamond','emote','prefs','bag'].includes(name.toLowerCase())?'':'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"')+'>'+art+'</svg>'
}
const colors=['#44f1ff','#ffdb47','#ff6dbe','#ff8b43','#cf94ff','#9af3ff','#42ffbd']
const catalog=(id,h=hero,n=0,remote=live.active)=>{
 const data=describe(id,h,n,remote)
 return data?data.split('\n').map(line=>line.split('\t').map(x=>x==='true'?true:x==='false'?false:/^-?\d+$/.test(x)?Number(x):x)):[]
}
const courses=catalog('courses',1,0,false),modes=catalog('modes',1,0,false)
const bagNames=['Court','All-Star','Legend'],groups=['','Coins','Diamonds','Outfit','Frame','Skin','Ability','Boost','Trail','Gear']
const safe=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cap=x=>String(x).toUpperCase()
const playerName=()=>localStorage.nick||'Player'
const aimGain=()=>clamp(+localStorage.aim||70,50,150)
const skinIcon=kind=>kind===1?'coin':kind===2?'diamond':kind===6?'boost':'bag'
let tab='match',subtab='ability',kind=0,tourStage=0,rankStyle=0,chosenSkill=-1,shopMode='shelf',goalsMode='goals',lookMode='skin',hintHandle
let saving=true,working=false,bookData,dirtySave=false,cachedOffline
function playerBook(h=hero){
 const [coins,gems,cups,tier,bags,pending,level,move,style,passive,rule,styleName,help,skin,gear,trail,frame,
   games,wins,streak,record,title,wonBags,reset,stage,boss,badges,picks,next,winsAs,hits,catches,falls,earned,gain,bonus,signature,variant,gemsGained,nextLevel]
   =catalog('home',h,0,live.active&&!!live.account?.inventory)[0]
 return {coins,gems,cups:live.active&&live.account?live.account.trophies:cups,tier:live.active&&live.account?live.account.tier:tier,
  bags,pending,level,move,style,passive,rule,styleName,help,skin,gear,trail,frame,games,wins,streak,record,title,wonBags,reset,stage,boss,badges,picks,next,winsAs,hits,catches,falls,earned,gain,bonus,signature,variant,gemsGained,nextLevel}
}
function localInit(){
 cachedOffline=localStorage.ballOut9||''
 if(!restore(cachedOffline,-new Date().getTimezoneOffset(),false)){
  localStorage.ballOut9Backup=cachedOffline
  restore('',-new Date().getTimezoneOffset(),false)
  dirtySave=true
 }
}
function saveLocal(){
 if(!saving)return
 try{const body=saveBook();if(body!==cachedOffline){localStorage.ballOut9=body;cachedOffline=body}}
 catch{saving=false;tip('Storage full. Progress will last for this session.')}
}
function tip(message){
 clearTimeout(hintHandle);$('#tip').textContent=message
 hintHandle=setTimeout(()=>$('#tip').textContent='',3400)
}
function ask(title,text,yes='CONFIRM'){
 const dialog=$('#question')
 dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=text
 dialog.querySelector('[value=yes]').textContent=yes;dialog.returnValue=''
 dialog.showModal()
 return new Promise(y=>dialog.addEventListener('close',()=>y(dialog.returnValue==='yes'),{once:true}))
}
// A fitting is a draft. Use the selected account's inventory, never the shop.
let fit=null
function startFit(){
 if(working||live.queue||zipBusy||tab==='fit')return
 fit={back:tab,arena:tab==='tour'?Math.floor(tourStage/15):court}
 pickFit(hero===6&&fit.arena!==5?0:hero)
}
function pickFit(id){
 if(id===6&&fit.arena!==5)return
 const b=playerBook(id)
 Object.assign(fit,{id,move:b.move,skin:b.boss>=0&&courses[b.boss][5]===id?-1:b.skin})
 frontTime=0;openSheet('fit')
}
function fitSheet(){
 const {id,move,skin,arena}=fit,b=playerBook(id),powers=catalog('ability',id)
 const looks=catalog('look',id).filter(r=>r[0]==='skin')
 paintCharacter(b,id)
 const chosen=looks.find(r=>r[1]===skin)
 if(chosen)Object.assign(gearPreview,{skin,gear:b.gear})
 $('#kitAbility').innerHTML=symbol(skills[move])+'<b>'+skills[move]+'</b><small>'+(chosen?cap(chosen[2]):'BOSS')+'</small>'
 return '<div class="fitTop">'+heading('Match','kit')+'<b>'+cap(courses[arena][1])+'</b></div>'+
  '<div class="chooseSeven">'+heroes.map((name,i)=>button('fitHero',i,
   '<span class="headshot" style="--tint:'+colors[i]+'" data-portrait="'+i+'"></span>'+name,id===i,i===6&&arena!==5)).join('')+'</div>'+
  '<div class="fitRule"><b>ABILITY</b><span>'+safe(powers[move][2])+'</span></div>'+
  '<div class="chooseSeven">'+powers.map(([i,name,,owned])=>button('fitMove',i,symbol(name)+name,i===move,!owned)).join('')+'</div>'+
  '<div class="fitRule"><b>SKIN</b><span>'+(chosen?safe(chosen[2]):'Boss outfit')+'</span></div>'+
  '<div class="chooseLooks">'+looks.map(([,i,name,owned])=>button('fitSkin',i,cap(name),i===skin,!owned)).join('')+'</div>'+
  strip(button('fitCancel',0,'CANCEL')+primary('fitDone',0,'EQUIP'))
}
async function saveFit(){
 const {id,skin,move,back}=fit
 if(!catalog('ability',id).some(([i,,,owned])=>i===move&&owned))return
 if(skin>=0&&!catalog('look',id).some(([cmd,i,,owned])=>cmd==='skin'&&i===skin&&owned))return
 const b=playerBook(id),quiet=()=>{}
 if(skin>=0&&b.skin!==skin&&!await changeBook('skin',skin,quiet,id))return
 if(skin>=0&&!live.active&&b.boss>=0&&courses[b.boss][5]===id&&!await changeBook('boss',-1,quiet,id))return
 if(b.move!==move&&!await changeBook('ability',move,quiet,id))return
 if(id!==hero)rankStyle=playerBook(id).style
 hero=id;chosenSkill=-1;if(id===6)court=5
 localStorage.hero=hero;localStorage.court=court
 fx(15);openSheet(back)
}
function choose(delta){
 if(tab==='fit'&&fit){
  const count=fit.arena===5?7:6
  return pickFit((fit.id+delta+count)%count)
 }
 if(live.queue||working||zipBusy)return
 hero=(hero+delta+7)%7
 if(hero===6)court=5
 if(tab==='tour'&&hero===6&&Math.floor(tourStage/15)!==5)tourStage=75
 const next=playerBook()
 if(delta){frontTime=0;chosenSkill=-1;rankStyle=next.style;fx(14)}
 localStorage.hero=hero;localStorage.court=court
 paintCharacter(next)
 if(view==='setup')openSheet(tab)
}
function paintCharacter(b,heroId=hero){
 document.documentElement.style.setProperty('--hero',colors[heroId])
 all('.name').forEach(el=>el.textContent=heroes[heroId])
 $('.skill').textContent=skills[b.move]
 $('#heroLevel').textContent='LV '+b.level
 $('#passive').textContent='PASSIVE   /   '+cap(b.passive)
 $('#passiveHelp').textContent=b.rule
 const skinName=catalog('look',heroId,0,live.active&&!!live.account?.inventory).find(r=>r[0]==='skin'&&r[1]===b.skin)?.[2]||'Classic'
 $('#characterName').setAttribute('aria-label','Edit '+heroes[heroId]+', '+skills[b.move]+', '+skinName)
 $('#kitAbility').innerHTML=symbol(skills[b.move])+'<b>'+skills[b.move]+'</b><small>'+cap(b.boss>=0&&courses[b.boss][5]===heroId?'Boss':skinName)+'</small>'
 $('#openKit').innerHTML='<span>UPGRADES &amp; MASTERY</span>'
 let gear=b.gear,skin=b.skin
 if(b.boss>=0&&courses[b.boss][5]===heroId){gear=5+b.boss;skin=6+b.boss%3}
 Object.assign(gearPreview,{h:heroId,skin,gear,trail:b.trail,signature:catalog('mastery',heroId,0,live.active&&!!live.account)[0][2]>=100})
}
function updateWallet(){
 bookData=playerBook()
 const available=!live.active||!!live.account?.inventory
 for(const [key,n] of [['coin',bookData.coins],['diamond',bookData.gems],['trophy',bookData.cups]]){
  const el=$('#'+key);el.disabled=!available||!!live.queue
  el.innerHTML=symbol(key)+'<span>'+(available?n.toLocaleString('en-US'):'–')+'</span>'+(key!=='trophy'?'<b>+</b>':'')
 }
 $('#miniBag span').textContent=available?bookData.bags+Number(bookData.pending):'–'
 paintCharacter(bookData)
}
function tinyBar(n,total){
 return '<div class="meter"><i style="width:'+Math.min(n/total*100,100)+'%"></i></div>'
}
const button=(group,id,label,active=false,disabled=false,extra='')=>'<button data-do="'+group+'" data-id="'+id+'" class="'+extra+'" aria-pressed="'+!!active+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const option=(key,title,disabled=false)=>'<option value="'+key+'" '+(disabled?'disabled':'')+'>'+safe(title)+'</option>'
const heading=(a,b='')=>'<h2>'+cap(a)+' <em>'+cap(b)+'</em></h2>'
const strip=content=>'<div class="strip">'+content+'</div>'
const selectors=(options,selected)=>strip(options.map(([k,t])=>button('switch',k,t,k===selected)).join(''))
const primary=(cmd,id,label,inactive=false)=>button(cmd,id,label,false,inactive,'primary')
const helper=text=>'<p class="helper">'+text+'</p>'
const grid=items=>'<div class="list">'+items.join('')+'</div>'
const loginPrompt=()=>!live.loading&&!live.app?primary('connect',0,'RETRY'):live.loading?heading('Connecting…'):
 '<button type="button" class="googleSign" data-do="google">Sign in with Google</button>'+
 '<form id="login" novalidate><label>EMAIL<input name="email" type="email" autocomplete="email" maxlength="254" placeholder="name@example.com" required></label>'+
 '<label>PASSWORD<input name="password" type="password" autocomplete="current-password" minlength="6" maxlength="128" placeholder="Your password" required><button type="button" data-do="peek">SHOW</button></label>'+
 '<div class="strip"><button type="submit" value="new">CREATE ACCOUNT</button><button type="submit" class="primary" value="sign">SIGN IN</button></div></form>'
function matchSheet(b){
 const team=clamp(+localStorage.size||3,1,5)
 if(live.active&&!live.user)return (live.kind==='private'?heading('Play with','friends')+helper('Sign in to find a player, invite a friend or join a private room.'):heading('Ball Out','Live'))+'<p id="connection" role="status"></p>'+loginPrompt()
 if(live.queue){
  const q=live.queue
  return heading(q.ranked?'Ranked':q.group==='PUBLIC'?'Casual':'Private',team+'v'+team)+
   '<div class="search"><img src="logo.svg" alt=""><strong id="searchLabel">FINDING A MATCH</strong>'+
   (q.group==='PUBLIC'?'':'<b>'+q.group+'</b>')+'</div>'+button('cancel',0,'CANCEL SEARCH')
 }
 const online=live.active,local=!online,training=local&&kind===7
 const title=online?heading('BALL OUT','LIVE'):heading('LINE','UP')
 const arena='<label>COURT<select id="court">'+courses.map(row=>option(row[0],row[1])).join('')+'</select></label>'
 const size=training?'':kind===5&&!online?'<label>RIVALS<select id="teams">'+[1,2,3,4,5].map(i=>option(i,(2*i-1)+' opponents')).join('')+'</select></label>':
  '<label>TEAMS<select id="teams">'+[1,2,3,4,5].map(i=>option(i,i+'v'+i)).join('')+'</select></label>'
 const active=selectors([['casual','CASUAL'],['ranked','RANKED'],['private','PRIVATE']],live.kind)
 const styles=live.kind==='ranked'?'<label>STYLE<select id="rankStyle">'+catalog('style').map(([id,name])=>option(id,name)).join('')+'</select></label>':''
 const room=live.kind==='private'?'<label>ROOM<input type="text" id="group" aria-label="Room code" maxlength="6" value="'+live.group+'"><button data-do="code">NEW</button></label>':''
 if(online)return title+'<p id="connection" role="status"></p>'+active+arena+size+styles+room+
  (live.kind==='private'?button('friends',0,'INVITE FRIENDS'):'' )+
  helper(live.kind==='private'?'Share this code. A friend enters it with the same team size.':live.kind==='ranked'?'Humans only. Equal power. Win trophies for your season.':'Open seats fill with CPU players.')+
  '<button id="find" data-do="find" class="primary" disabled>'+(live.kind==='private'?'JOIN ROOM':'FIND MATCH')+'</button>'
 const selection='<label>MODE<select id="mode">'+modes.map(([i,name])=>option(i,name)).join('')+'</select></label>'
 return title+selection+helper(modes[kind][2])+arena+size+'<div class="passLine"><span>'+safe(courses[court][2])+'</span><b>'+cap(b.styleName)+'</b></div>'+
  '<button id="go" data-do="play" class="primary" '+(loaded?'':'disabled')+'>'+(loaded?(training?'START TRAINING':'START MATCH'):'LOADING…')+'</button>'
}
function tourSheet(){
 const w=Math.floor(tourStage/15),venues=catalog('courses'),stages=catalog('tour',hero,w),[id,num,open,medals,n,a,b,fin]=stages[tourStage%15]
 return '<label>WORLD<select id="world">'+venues.map(([i,name,info,stars])=>option(i,(i+1)+'   '+name+'   /   '+stars+' of 45')).join('')+'</select></label>'+
  '<div class="stages">'+stages.map(([i,label,ok,stars])=>button('stage',i,'<strong>'+label+'</strong><span>'+(ok?[1,2,4].map(bit=>stars&bit?'★':'☆').join(''):'LOCKED')+'</span>',i===id,!ok)).join('')+'</div>'+
  '<div class="passLine"><strong>'+(fin?'BOSS   /   '+cap(venues[w][4]):'STAGE '+num+'   /   '+n+'v'+n)+'</strong><span>'+cap(venues[w][7])+(fin?'':' at '+(w+1)+'-15')+'</span></div>'+
  helper('Win the match. '+a+'. '+b+'.')+primary('play',1,!open?'FINISH THE PREVIOUS STAGE':loaded?'PLAY STAGE '+num:'LOADING…',!open||!loaded)
}
function gearSheet(b){
 let text=selectors([['level','LEVEL'],['ability','ABILITIES'],['style','STYLE'],['mastery','MASTERY'],['look','LOOK']],subtab)
 const rows=catalog(subtab)
 if(subtab==='ability'){
  const n=chosenSkill>=0?chosenSkill:b.move
  const [index,label,rule,owned,wear,price,variation]=rows[n]
  const unlock=owned?'EQUIP':b.picks?'USE FREE PICK':'UNLOCK   /   '+price+' DIAMONDS'
  text+='<div class="moves">'+rows.map(([i,name,,has,on,cost])=>button('pickMove',i,symbol(name)+'<strong>'+name+'</strong><span>'+(on?'ON':has?'READY':b.picks?'FREE':symbol('diamond')+cost)+'</span>',n===i)).join('')+'</div>'
  text+='<div class="moveInfo"><strong>'+heroes[hero]+'   /   '+label+'</strong><p>'+rule+'</p><small>LV 12   /   '+variation+'</small></div>'+
   primary('ability',index,wear?'EQUIPPED':unlock,wear)+helper(b.picks?b.picks+' ability picks for '+heroes[hero]:b.next?'Win '+(b.next-b.winsAs)+' more with '+heroes[hero]+' for a free pick. Abilities can also drop from bags.':'All win milestones reached.')
 }else if(subtab==='level'){
  text+=grid(rows.slice(0,3).map(([cmd,id,name,help,cost,max])=>button(cmd,id,'<span>'+cap(name)+'<small>'+help+'</small></span><b>'+(max?'MAX':cost+' COINS')+'</b>',false,max,'upgrade')))
  text+='<div class="progressGrid">'+catalog('stats').map(([,name,n,max])=>'<section>'+name+' &nbsp; '+n+' / '+max+tinyBar(n,max)+'</section>').join('')+'</div>'+
   helper(b.nextLevel+'   /   Bag boosts add 0.4% each, up to 4%.')
 }else if(subtab==='style'){
  const path=catalog('level')[3][1]
  text+=grid(rows.map(([i,name,help,can,on,need])=>button('style',i,'<span>'+name+'<small>'+(i===0?'Use base stats':help)+'</small></span><b>'+(on?'ON':can?'USE':'LV '+need)+'</b>',on,!can,'upgrade')))
  text+=strip(['DASH RESET','BALANCED','POWER'].map((name,i)=>button('path',i,name,path===i,b.level<3)).join(''))+
   button('variant',1-b.variant,'LV 12   /   '+cap(catalog('ability')[b.move][6])+(b.variant?'    ON':''),b.variant===1,b.level<12,'wide')
 }else if(subtab==='mastery'){
  text+=taskRows(rows)
 }else{
  text+='<label>CHANGE<select id="look">'+['skin','gear','trail','frame','title',...live.active?[]:['boss']].map(n=>option(n,cap(n))).join('')+'</select></label>'+
   '<div class="items">'+rows.filter(x=>x[0]===lookMode).map(([cmd,i,label,has,on,price,goal])=>button(cmd,i,cap(label)+'<small>'+(on?'ON':has?'EQUIP':goal||'LOCKED')+'</small>',on,!has&&!price)).join('')+'</div>'
 }
 return text
}
function taskRows(rows){
 return '<div class="taskList">'+rows.map(([i,name,n,total,gift])=>'<div><strong>'+safe(name)+'</strong><b>'+n+' / '+total+'</b><span>'+safe(gift)+'</span>'+tinyBar(n,total)+'</div>').join('')+'</div>'
}
const jerseyColors=['','','','#b994ff','#ffbe48','#62e6ff','#bc9bff','#69ede4','#ff947e']
const accessoryColors=['','#7effcd','#aaeaff','#ffdf57','#ddbdff']
const insignia=[
 '',
 '<path d="M5 19Q6 10 24 10t19 9v7H5z"/><path d="M5 25h38q-3 9-17 11-10 2-21-11" fill="#101937" stroke="currentColor" stroke-width="3"/><path fill="#fff" d="M10 17h18v3H10z"/>',
 '<path d="M8 28V21a16 16 0 0132 0v7" fill="none" stroke="currentColor" stroke-width="5"/><rect x="3" y="21" width="12" height="20" rx="5"/><rect x="33" y="21" width="12" height="20" rx="5"/><path d="M7 26v8m30-8v8" stroke="#fff" stroke-width="3"/>',
 '<path d="M24 2l6 15 16 2-12 11 3 15-13-8-14 8 3-15L1 19l17-2z"/><path fill="#fff7c0" d="M24 2v24L1 19l17-2Zm0 24 22-7-12 11 3 15Z"/>',
 '<path d="M22 21Q11 19 1 8q-1 11 9 17l-6-1q3 7 11 9h-4l11 7Zm4 0Q37 19 47 8q1 11-9 17l6-1q-3 7-11 9h4l-11 7Z"/><path d="m8 19 10 7m22-7-10 7" stroke="#fff" stroke-width="3"/>'
]
function inventoryArt(type,idx,gems){
 if(!type)return symbol(gems?'coin':'diamond')
 const tint=type===8?traces[idx]:type===9?accessoryColors[idx]:jerseyColors[idx]
 let drawing
 if(type===9)drawing=insignia[idx]
 else if(type===8)drawing='<path d="M38 18Q14 17 0 43q5-24 34-36Z"/><path d="M29 26Q18 24 8 42q5-17 21-20Z" opacity=".6"/><circle cx="34" cy="15" r="11" stroke="#152349" stroke-width="3"/><path d="M28 11q4-5 9-2" stroke="#fff" stroke-width="3" fill="none"/>'
 else drawing='<path d="m4 12 12-7q8 9 16 0l12 7 3 11-9 3-2-6v23H12V20l-2 6-9-3Z"/><path d="M15 6q9 15 18 0M12 39h24" fill="none" stroke="#fff" stroke-width="3"/>'+
  (idx%3===0?'<path d="m12 18 12 7 12-7v7L24 32l-12-7Z" fill="#26255c"/>':idx%3===1?'<path d="M12 30 36 16v7L12 37Z" fill="#204978"/>':'<path d="M18 15h5v22h-5zm9 0h3v22h-3z" fill="#3f3564"/>')
 return '<svg aria-hidden="true" viewBox="0 0 48 48" style="color:'+tint+'" fill="currentColor">'+drawing+'</svg>'
}
function storeSheet(b){
 const items=catalog(shopMode)
 return selectors([['shelf','DAILY DROPS'],['shop','ESSENTIALS']],shopMode)+'<div class="shelf">'+items.map(([id,name,type,idx,cost,gems,owned])=>
  button(shopMode,id,inventoryArt(type,idx,gems)+'<span>'+cap(name)+'</span><small>'+(type?groups[type]:'Exchange')+'</small><b>'+(owned?'EQUIP':symbol(gems?'diamond':'coin')+cost)+'</b>',false,false,owned?'owned':'')).join('')+'</div>'+
  helper('Purchases are for '+heroes[hero]+'. Preview items before you buy.')+
  strip([button('goto','kit','ABILITIES'),button('looks','frame','FRAMES'),button('looks','gear','GEAR')].join(''))
}
function profileSheet(b){
 const profile=live.active?live.account:null
 return heading(safe(profile?profile.name:playerName()),safe(b.title))+
  '<div class="passLine"><strong>'+safe(b.tier)+'   /   '+b.cups+'</strong><span>'+b.wins+' wins in '+b.games+' matches</span></div>'+
  '<div class="profileStats">'+[['HITS',b.hits],['CATCHES',b.catches],['FALLS',b.falls],['STREAK',b.streak],['BEST',b.record],['MASTERY',b.badges+'/6']].map(([name,v])=>'<div>'+name+'<strong>'+v+'</strong></div>').join('')+'</div>'+
  (profile?helper('Season '+profile.season+'  /  Best '+profile.peak+(profile.reward?'  /  '+safe(profile.reward):'')):'')+
  strip(button('looks','title','TITLES')+button('goto','leaders','LEADERS')+(live.active?button('logout',0,'SIGN OUT'):button('goto','settings','EDIT')))
}
function rankSheet(b){
 const online=live.active
 const data=online?live.leaders.map(({name,trophies,tier},i)=>[i+1,name,trophies,tier]):catalog('ranking').sort((a,b)=>a[0]-b[0])
 return heading(online?'SEASON '+live.account.season:'OFFLINE','LEADERS')+helper(online?'Ranked matches only. Each season lasts six weeks.':'On this device. Play Live for the seasonal ladder.')+
  '<div class="ladder">'+(data.length?data.map(([rank,name,n,tier])=>'<div><b>'+rank+'</b><span>'+safe(online?name:name==='Player'?playerName():name)+'</span><span>'+tier+'</span><b>'+n+'</b></div>').join(''):helper('First place is open. Win your first ranked match.'))+'</div>'+
  button('goto','profile','MY PLAYER CARD',false,false,'wide')
}
function settingsSheet(){
 return heading('CONTROL','ROOM')+
  '<label>PLAYER NAME<input id="nickname" type="text" maxlength="12" pattern="[A-Za-z0-9_-]{1,12}" value="'+safe(playerName())+'"></label>'+
  '<label>AIM<input type="range" id="gain" min="50" max="150" step="5" value="'+aimGain()+'"><output id="pct">'+aimGain()+'%</output></label>'+
  strip(['floating','fixed'].map(n=>button('stickMode',n,cap(n),(localStorage.stick||'floating')===n)).join(''))+
  strip([['lab','AIM LAB'],['rumble','HAPTICS'],['sound','SOUND'],['voice','VOICE']].map(([k,v])=>{
   const on=k==='lab'?localStorage.lab==='yes':localStorage[k]!=='no'
   return button('toggle',k,v+'<small>'+(on?'ON':'OFF')+'</small>',on)
  }).join(''))+
  helper('Swipe on open court on the right to dash. Press Shift on a keyboard.')+
  strip(button('pads',0,'EDIT CONTROLS')+button('tutorial',0,'TUTORIAL')+button('goto','guide','ALL LESSONS')+(live.active&&live.user?button('logout',0,'SIGN OUT'):''))
}
function goalsSheet(){
 return selectors([['goals','DAILY & WEEKLY'],['achievements','ACHIEVEMENTS']],goalsMode)+
  (goalsMode==='goals'?'<div class="taskList">'+catalog('goals').map(([i,name,n,total,gift])=>
   '<div><strong><i>'+(i<4?'DAY':'WEEK')+'</i>'+safe(name)+'</strong><b>'+n+'/'+total+'</b><span>'+safe(gift)+'</span>'+tinyBar(n,total)+'</div>').join('')+'</div>':
   '<div class="achList">'+catalog('achievements').map(([,name,n,total,detail])=>'<div><strong>'+name+'</strong><b>'+n+'/'+total+'</b><small>'+detail+'</small>'+tinyBar(n,total)+'</div>').join('')+'</div>')+
  helper(goalsMode==='goals'?'Bags go to your locker. Goal rewards are separate from the win limit.':'Each achievement earns a title, 5 diamonds and a Legend bag.')
}
function switchAccount(use){
 if(live.queue||working||zipBusy)return
 live.active=use;chosenSkill=-1;rankStyle=0;tab='match';lookMode='skin';subtab='ability';live.error=''
 if(view==='setup')entryPage='match'
 if(use){initLive();ensureLocker()}
 openSheet(tab)
}
function openSheet(page=tab){
 if(view!=='setup')return
 if(live.queue)page='match'
 if(live.active&&!live.account?.inventory&&page!=='settings'&&page!=='guide')page='match'
 const old=tab
 if(old!==page)roomEpoch++
 tab=page
 updateWallet()
 const b=bookData,empty=live.active&&!live.account?.inventory,sheet=$('#sheet')
 $('#setup').classList.toggle('searching',!!live.queue)
 $('#soloMode').setAttribute('aria-pressed',!live.active)
 $('#liveMode').setAttribute('aria-pressed',live.active)
 for(const btn of all('#sections button')){
  btn.setAttribute('aria-pressed',btn.dataset.page===page)
  btn.disabled=empty||!!live.queue
 }
 for(const btn of all('#setup .prev,#setup .next,#prefs,#soloMode,#liveMode'))btn.disabled=!!live.queue
 $('#sections [data-page=tour]').hidden=live.active
 $('#openKit').disabled=$('#characterName').disabled=empty||!!live.queue
 const panels={fit:fitSheet,match:matchSheet,kit:gearSheet,tour:tourSheet,settings:settingsSheet,missions:goalsSheet,profile:profileSheet,
   store:storeSheet,leaders:rankSheet,bag:bagSheet,guide:guideSheet,characters:characterSheet,circuit:circuitSheet}
 sheet.innerHTML=panels[page](b)
 sheet.dataset.page=page
 if(old!==tab){sheet.scrollTop=0;sheet.animate?.([{opacity:.32,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:reduced.matches?0:150})}
 if($('#login'))$('#login').onsubmit=signIn
 for(const [key,value] of Object.entries({court,teams:localStorage.size||3,mode:kind,rankStyle,look:lookMode,world:Math.floor(tourStage/15)})){
  const node=$('#'+key);if(node)node.value=value
 }
 if($('#connection')){$('#connection').textContent=onlineNote();$('#connection').classList.toggle('online',fresh())}
 if($('#find'))$('#find').disabled=!loaded||!fresh()||!live.account?.inventory||live.busy
 if(page==='characters'||page==='fit')mountPortraits()
 if(page==='bag')bindZip()
 if(page==='guide')bindGuide()
 if(!live.active)saveLocal()
}
function navigate(page){
 if(working||live.queue||zipBusy)return
 if(live.active&&!live.account?.inventory&&!['settings','guide','match'].includes(page))return
 fx(14)
 if(page==='kit'){subtab='ability';chosenSkill=-1}
 if(page==='tour'){
  const max=playerBook().stage
  tourStage=max
  if(hero===6&&Math.floor(max/15)!==5){hero=0;localStorage.hero=0}
 }
 openSheet(page)
}
async function changeBook(command,id,callback,person=hero){
 if(working)return false
 working=true;$('#setup').classList.add('saving')
 try{
  const ok=live.active?await liveAction(command,id,person):operate(command,person,id)
  if(!ok)throw Error('Check your balance, ownership and level.')
  if(!live.active)saveLocal()
  updateWallet()
  if(callback)callback()
  else{fx(15);openSheet()}
  return true
 }catch(e){
  tip(e.message);if(view==='setup'&&$('#reward').hidden)openSheet()
  return false
 }finally{working=false;$('#setup').classList.remove('saving')}
}
async function shopChoice(cmd,id){
 const [,name,type,idx,cost,gems,own]=catalog(cmd).find(row=>row[0]===id)
 const isGear=type===9,equip=isGear?'gear':type===8?'trail':'skin'
 if(own){subtab='look';lookMode=equip;tab='kit';return changeBook(equip,idx)}
 if(type){
  posePreview={h:hero,skin:type===5||type===3?idx:bookData.skin,gear:isGear?idx:bookData.gear}
  $('#question').classList.add('fitting')
 }
 const answer=ask(cap(name),'Spend '+cost+' '+(gems?'diamonds':'coins')+(type?' on '+heroes[hero]+'?':'?'),'BUY')
 if(type===8)$('#question p').insertAdjacentHTML('beforebegin',trailPreview(idx))
 const yes=await answer
 $('#question .trailSample')?.remove()
 $('#question').classList.remove('fitting');posePreview=null
 if(!yes)return
 await changeBook(cmd,id,()=>{
  fx(15)
  if(type)showPurchased(type,idx,name,equip)
  else{openSheet();tip('Added '+name+'.')}
 })
}
function guideSheet(){
 return heading('HOW TO','PLAY')+
 '<div class="guidePage"><select id="drill" aria-label="Lesson">'+Object.entries(drills).map(([title,items])=>'<optgroup label="'+title+'">'+items.map(([,name],index)=>option(title+'-'+index,name)).join('')+'</optgroup>').join('')+'</select>'+
 '<video muted loop playsinline controls></video><p></p></div>'
}
function bindGuide(){
 const set=()=>{
  const video=$('.guidePage video'),[file,title,note]=Object.values(drills).flat()[$('#drill').selectedIndex]
  video.src='lessons/'+file+'.mp4?v=092';video.setAttribute('aria-label',title)
  $('.guidePage p').textContent=note
  if(!reduced.matches)video.play().catch(()=>{})
 }
 $('#drill').onchange=set;set()
}
function roomEvents(){
 $('#prefs').innerHTML=symbol('prefs');$('#prefs').onclick=()=>navigate('settings')
 $('#soloMode').onclick=()=>{hall.practice=true;hall.pending=false;switchAccount(false)}
 $('#liveMode').onclick=()=>{hall.practice=false;switchAccount(true)}
 $('#back').onclick=roomBack
 $('#openKit').onclick=()=>navigate('kit')
 $('#characterName').onclick=startFit
 $('#trophy').onclick=()=>navigate('leaders');$('#coin').onclick=()=>navigate('store');$('#diamond').onclick=()=>navigate('kit')
 $('.character .prev').onclick=()=>choose(-1);$('.character .next').onclick=()=>choose(1)
 $('#sections').onclick=e=>{const el=e.target.closest('[data-page]');if(el)navigate(el.dataset.page)}
 $('#sheet').oninput=e=>{
  const el=e.target
  if(el.id==='group')live.group=el.value=el.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g,'')
  if(el.id==='gain'){$('#pct').textContent=el.value+'%';localStorage.aim=el.value}
  if(el.id==='nickname'){el.value=el.value.replace(/[^A-Za-z0-9_-]/g,'');localStorage.nick=el.value}
 }
 $('#sheet').onchange=e=>{
  const el=e.target,id=el.id,v=el.value
  if(id==='court'){
   court=+v;if(court!==5&&hero===6)hero=0;choose(0);return
  }else if(id==='teams')localStorage.size=v
  else if(id==='mode')kind=+v
  else if(id==='world')tourStage=+v*15+clamp(playerBook().stage-15*(+v),0,14)
  else if(id==='rankStyle')rankStyle=+v
  else if(id==='look')lookMode=v
  else return
  fx(14);openSheet()
 }
 $('#sheet').onclick=async e=>{
  const node=e.target.closest('[data-do]')
  if(!node||node.disabled||working||zipBusy)return
  const cmd=node.dataset.do,key=node.dataset.id,id=+key
  if(vertical.matches&&['play','find','pads'].includes(cmd))return waitForLandscape(node)
  if(!['open','cancel','connect'].includes(cmd))fx(14)
  switch(cmd){
   case 'fitHero':return pickFit(id)
   case 'fitMove':fit.move=id;break
   case 'fitSkin':fit.skin=id;break
   case 'fitCancel':return openSheet(fit.back)
   case 'fitDone':return saveFit()
   case 'goto':return navigate(key)
   case 'character':return choose(id-hero)
   case 'confirmHero':return backToMenu()
   case 'event':kind=id;break
   case 'play':return begin(id===1)
   case 'find':return findMatch()
   case 'google':return googleLogin()
   case 'friends':return openFriends()
   case 'tutorial':return teach()
   case 'peek':{
    const p=$('#login input[name=password]')
    p.type=p.type==='password'?'text':'password';node.textContent=p.type==='password'?'SHOW':'HIDE';return
   }
   case 'connect':return switchAccount(true)
   case 'code':live.group=roomKey();break
   case 'logout':return signOut()
   case 'cancel':leaveQueue();break
   case 'switch':
    if(tab==='match'){live.kind=key;if(live.kind==='private'&&!live.group)live.group=roomKey()}
    if(tab==='kit')subtab=key
    if(tab==='store')shopMode=key
    if(tab==='missions')goalsMode=key
    break
   case 'stage':tourStage=id;break
   case 'pickMove':chosenSkill=id;break
   case 'looks':lookMode=key;subtab='look';return openSheet('kit')
   case 'ability':{
    const [,,,_own,,cost]=catalog('ability')[id]
    if(!_own&&!await ask(heroes[hero]+' / '+skills[id],bookData.picks?'Use one free pick for this ability?':'Spend '+cost+' diamonds to unlock and equip this ability for '+heroes[hero]+'?','UNLOCK'))return
    return changeBook(cmd,id)
   }
   case 'level':case 'train':{
    const row=catalog('level').find(r=>r[0]===cmd&&r[1]===id)
    if(!await ask(heroes[hero]+' / '+row[2],'Spend '+row[4]+' coins? '+row[3]+'.','UPGRADE'))return
    return changeBook(cmd,id)
   }
   case 'frame':{
    const row=catalog('look').find(r=>r[0]==='frame'&&r[1]===id)
    if(!row[3]&&!await ask(row[2],'Spend '+row[5]+' coins on this frame?','BUY'))return
    return changeBook(cmd,id)
   }
   case 'shelf':case 'shop':return shopChoice(cmd,id)
   case 'open':return unzip()
   case 'odds':return showOdds()
   case 'stickMode':localStorage.stick=key;break
   case 'toggle':
    if(key==='sound')$('#sound').click()
    else if(key==='lab')localStorage.lab=localStorage.lab==='yes'?'no':'yes'
    else localStorage[key]=localStorage[key]==='no'?'yes':'no'
    break
   case 'pads':return editPads()
   default:return changeBook(cmd,id)
  }
  openSheet()
 }
}
