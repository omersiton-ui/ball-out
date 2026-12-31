// The website, the game's home and the room are independent navigation stops.
const courtTints=['#ff9451','#47ebf7','#b8f767','#a9dcff','#ff7fea','#b4ff56','#ff8042','#b4f4ff','#ffcb27']
// The whole menu in one table. A tab: [key, name, page of openSheet, is it the open one, what to set before opening].
const sections={
 play:{name:Words.t('PLAY'),tint:'#ffdb39',icon:'M12 6 40 24 12 42Z',tabs:[
  ['modes',Words.t('MODES'),'match',()=>live.kind!=='ranked'||!live.active,()=>{live.kind='casual'}],
  ['ranked',Words.t('RANKED'),'match',()=>true,()=>{live.kind='ranked';casualEvent=0},'#ff9a3d'],
  ['tour',Words.t('WORLD TOUR'),'tour',null,()=>{tourStage=playerBook().stage},'#9d7bff'],
  ['lobby',Words.t('LOBBY'),'team'],
  ['history',Words.t('HISTORY'),'']]},
 // One list that scrolls, without tabs: the rows are the places in it and the quick menus that a link can open.
 heroes:{single:true,name:Words.t('HEROES'),tint:'#32eff4',icon:'M24 4a10 10 0 1 0 .1 0ZM6 44q0-18 18-18t18 18Z',tabs:[
  ['upgrade',Words.t('UPGRADE'),'kit',()=>['attributes','level'].includes(subtab),()=>{subtab='attributes';heroPart='top'}],
  ['playstyle',Words.t('PLAYSTYLE'),'kit',()=>subtab==='tech',()=>{subtab='tech'}],
  ['loadout',Words.t('ABILITIES'),'kit',()=>subtab==='moves',()=>{subtab='moves'}],
  ['look',Words.t('SKIN'),'kit',()=>subtab==='look',()=>{subtab='look';lookMode='skin'}],
  ['mastery',Words.t('HERO GOALS'),'kit',()=>true,()=>{subtab='mastery'}]]},
 shop:{name:Words.t('SHOP'),tint:'#ff6dbe',icon:'M2 20 9 4H39L46 20ZM6 24H42V45H28V32H17V45H6Z',tabs:[
  ['today',Words.t('TODAY'),'store',()=>shopMode==='shelf',()=>enterMarket('shelf')],
  ['looks',Words.t('SKINS'),'store',()=>shopMode==='shop',()=>enterMarket('shop')],
  ['exchange',Words.html('SWAP')+symbol('coin'),'store',()=>true,()=>enterMarket('exchange')]]},
 rewards:{name:Words.t('REWARDS'),tint:'#ce94ff',icon:'M15 17V13a9 9 0 0 1 18 0V17H44L46 44H2L4 17ZM20 17H28V13a4 4 0 0 0-8 0Z',tabs:[
  ['missions',Words.t('MISSIONS'),'missions',()=>goalsMode==='goals',()=>{goalsMode='goals'}],
  ['pass',Words.t('BALL PASS'),'missions',()=>true,()=>{goalsMode='pass';selectedSeason=passLeft=-1}]]},
 settings:{single:true,name:Words.t('SETTINGS'),tint:'#32eff4',tabs:[['sound',Words.t('SOUND')],['controls',Words.t('CONTROLS')],['visuals',Words.t('VISUALS')],['game',Words.t('GAME')]].map(([k,name])=>
  [k,name,'settings',()=>!ultLab.open,()=>{ultLab.open=false}])},
 friends:{name:Words.t('FRIENDS'),tint:'#42ffbd',icon:'M16 8a8 8 0 1 0 .1 0ZM34 12a6 6 0 1 0 .1 0ZM2 42q0-14 14-14t14 14ZM33 42q0-9-5-14 18-4 18 14Z',tabs:[]}
}
const pageTitles={fit:Words.t('EDIT HERO'),settings:Words.t('SETTINGS'),profile:Words.t('MY PROFILE'),leaders:Words.t('TOP PLAYERS'),guide:Words.t('HOW TO PLAY')}
const podium='<svg viewBox="0 0 76 58" aria-hidden="true"><path d="M8 33H28L24 53H4Z" fill="#fffaec"/><path d="M55 38H74L71 53H52Z" fill="#38f3ff"/><path d="M33 21H54L48 53H27ZM33 16L30 5L38 10L44 2L49 10L58 5L53 16Z" fill="#ffdb39"/><path d="M38 30L43 27H46L42 46H37L40 33L36 35Z M12 38H21L20 41L14 46H19L18 49H9L10 46L16 41H11Z M59 40H68L66 50H57L58 48H63L64 46H60L61 44H65V42H59Z" fill="#101431"/></svg>'
const sectionIcon=k=>'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="'+sections[k].icon+'"/></svg>'
// Where the player is now: [section, tab].
function spot(page=tab){
 if(page==='bag')return ['rewards','missions']
 if(page==='fit')return ['heroes','']
 if(page==='profile'&&guest)return ['friends','']
 if(page==='match'&&entryPage==='team')return ['play','lobby'] // sign in first
 if(page==='match'&&hall.pending&&!live.user)return ['friends','']
 for(const k in sections){const row=sections[k].tabs.find(t=>t[2]===page&&(!t[3]||t[3]()));if(row)return [k,row[0]]}
 return ['','']
}
// What waits for the player. Home, the bar and the tabs show the same marks.
let marks={}
function readMarks(b=playerBook()){
 if(live.active&&!live.account?.inventory)return marks={}
 const day=catalog('goals').slice(0,4),done=day.filter(r=>r[2]>=r[3]).length,pass=catalog('pass',hero,-1)[0]
 const today=new Date().toDateString()
 return marks={bags:b.bags+Number(b.pending),upgrade:!!b.upgrades,gift:!catalog('shelfDay',hero)[0][1],done,goals:day.length,level:pass[5],xp:pass[6],
  missions:done&&localStorage.seenGoals!==today+done?'new':0,pass:catalog('pass',hero,-1)[1][1],seen:today+done}
}
// The lobby goes on while its player looks at another page.
const lobbyWaits=page=>!!hall.room?.modern&&page!=='team'
const tabMark={play:{lobby:()=>lobbyWaits(tab)&&'new'},shop:{today:()=>marks.gift?'new':0},rewards:{missions:()=>marks.bags||marks.missions,pass:()=>marks.pass}}
const sectionMark=k=>k==='play'?lobbyWaits(tab)&&'new':k==='heroes'?marks.upgrade:k==='shop'?marks.gift&&'new':k==='rewards'?marks.bags+marks.pass||marks.missions:k==='friends'?countInvites():0
let navKey='',tabKey=''
function paintNav(page){
 const [sec,name]=spot(page),row=sections[sec]?.tabs.find(t=>t[0]===name),bar=$('.navBar'),tabs=$('.navTabs'),setup=$('#setup')
 const tint=row?.[5]||sections[sec]?.tint||'#32eff4'
 setup.style.setProperty('--tint',tint);document.body.style.setProperty('--stage',tint)
 readMarks()
 if(page==='missions'&&marks.seen&&goalsMode!=='pass')localStorage.seenGoals=marks.seen
 const social=accountAllowed(),off=!!live.queue,here=k=>k===sec?' aria-current="page"':''
 // While a lobby waits, the first button of every other page is the way back to it.
 const lobby=lobbyWaits(page)&&sec!=='play'&&hall.room.members.filter(m=>m.joined).length
 let key=[sec,page==='settings',off,social,lobby,...Object.keys(sections).map(sectionMark)].join()
 if(key!==navKey){
  navKey=key
  bar.innerHTML='<button id="back" class="slab square" aria-label="'+Words.html('Home')+'">'+symbol('home')+'</button>'+
   Object.keys(sections).filter(k=>k!=='settings'&&(social||k!=='friends')).map(k=>lobby&&k==='play'?'<button class="slab section aqua" data-go="play/lobby">'+sectionIcon('friends')+'<span>'+Words.t('LOBBY')+' '+lobby+'</span></button>':
    '<button class="slab section" data-go="'+k+'" style="--hue:'+sections[k].tint+'"'+here(k)+(off?' disabled':'')+'>'+sectionIcon(k)+'<span>'+sections[k].name+'</span>'+badge(sectionMark(k))+'</button>').join('')+
   '<button id="coin" class="slab money" data-go="shop/exchange" aria-label="'+Words.html('Coins')+'"></button><button id="diamond" class="slab money" data-go="shop/exchange" aria-label="'+Words.html('Diamonds')+'"></button>'+
   '<button id="ask" class="slab square" aria-label="'+Words.html('Help')+'"'+(off?' disabled':'')+'>?</button>'+
   '<button id="prefs" class="slab square" data-go="settings" aria-label="'+Words.html('Settings')+'"'+(page==='settings'?' aria-current="page"':'')+(off?' disabled':'')+'>'+symbol('gear')+'</button>'
  paintMoney()
 }
 const list=row&&!sections[sec].single?sections[sec].tabs.filter(t=>social||!['ranked','lobby'].includes(t[0])):[]
 const note=page==='profile'?guest?guest.data?guest.data.online?Words.t('ONLINE'):Words.t('OFFLINE'):'':'':page==='leaders'?live.active?Words.t('SEASON ')+(live.account?.season||''):Words.t('AGAINST BOTS'):''
 key=[page,name,sec==='heroes'&&hero,guest?.name,note,list.length,live.active,guestMode(),page==='settings'&&ultLab.open,...list.map(t=>tabMark[sec]?.[t[0]]?.()||0)].join()
 if(key===tabKey)return
 tabKey=key
 const back='<button id="stepBack" class="slab square" aria-label="'+Words.html('Back')+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="7" d="M31 7 14 24 31 41"/></svg>'+(page==='fit'?Words.html('BACK'):'')+'</button>'
 tabs.innerHTML=sections[sec]?.single&&page==='kit'?'<strong id="screenTitle" class="title heroTitle">'+heroes[hero]+'</strong>':row?(sec==='settings'?(ultLab.open?back:'')+'<strong id="screenTitle" class="title">'+Words.t('SETTINGS')+'</strong>':'')+list.map(t=>'<button class="slab" data-go="'+sec+'/'+t[0]+'"'+(t[0]===name?' aria-current="page"':'')+'>'+t[1]+badge(tabMark[sec]?.[t[0]]?.())+'</button>').join(''):
  (page==='leaders'||page==='profile'&&!guest?'':back)+(page==='fit'?'<em class="chooseHero">'+(fit?.back==='tour'?Words.t('THIS STAGE NEEDS THIS HERO'):Words.t('CHOOSE YOUR HERO'))+'</em>':'')+'<strong id="screenTitle" class="title">'+
   (page==='settings'&&ultLab.open?Words.t('ULT LAB'):page==='profile'&&guest?Words.t('PLAYER PROFILE'):pageTitles[page]||sections[sec]?.name||'')+(note?'<small>'+note+'</small>':'')+'</strong>'
}
// Opens any page from anywhere: visit('heroes/look'), visit('shop'), visit('settings').
function visit(where,remember=true){
 if(working||zipBusy||awardActive||live.queue||entry.open||agePrompt.open||!ageBand||!['menu','setup'].includes(view))return
 if(where==='rewards/bags'&&!playerBook().bags&&!playerBook().pending)where='rewards/missions'
 const [key,name]=where.split('/'),row=sections[key]?.tabs.find(t=>!name||t[0]===name),fromMenu=view==='menu'
 if(where==='play/history'){if(fromMenu)visit('play/modes',remember);return openArchive()}
 if(key==='friends')return friendsPage(remember)
 const page=where==='rewards/bags'?'bag':row?row[2]||'match':where
 if((page==='team'||name==='ranked')&&!accountAllowed())return
 open()
 function open(){
  if(page==='team'||name==='ranked')hall.practice=false
  if(page==='tour')useAccount(false)
  else if(page!=='settings'&&page!=='guide')useAccount(page==='team'||name==='ranked'||onlineHome()||key!=='play'&&!!practiceOwner&&practiceOwner===linkedPlayer())
  row?.[4]?.()
  if(page==='profile')profileTab='achievements'
  guest=null
  entryPage=page;roomTrail.length=0
  const state={ballOut:'room',page:where}
  if(!fromMenu)history.replaceState(state,'','#court')
  else if(remember)history.pushState(state,'','#court')
  if(fromMenu)showRoom(page);else openSheet(page)
  const parts=page==='settings'?all('#sheet>[data-part]'):[],part=[...parts].find(n=>n.dataset.part===name)
  $('#sheet').scrollTop=part?part.offsetTop-$('#sheet').firstElementChild.offsetTop:0
  if(fromMenu&&keyboardMenu&&!awardActive)$('#back').focus({preventScroll:true})
 }
}
function friendsPage(remember=true){
 if(!accountAllowed())return
 if(guest)return closeGuest()
 if(view==='setup'&&liveLevel())return openFriends()
 if(view==='setup'&&tab==='team')return
 hall.practice=false;hall.pending=true
 const home=view==='menu'
 visit('play/modes',remember)
 hall.friendsFromHome=home
 live.kind='casual';live.group=live.group||roomKey()
 useAccount(true);openSheet('match')
 socialReady()
}
async function leaveLobby(){
 const room=hall.room
 if(room?.members.length>1&&!await ask(Words.t('LEAVE LOBBY'),Words.t('Your friends stay in the lobby.'),Words.t('LEAVE')))return false
 if(room)sendLobby('leaveParty',{id:room.id})
 hall.approved=hall.starting='';hall.room=null;draft.reset()
 return true
}
const topWindow=()=>[...document.querySelectorAll('dialog[open]:not(#turn,#entry,#agePrompt)')].pop()
// Closes one thing that lies over the page. False: nothing left, so Back may go Home.
function closeTop(){
 const w=topWindow()
 if(tipRun&&!tipRun.walk)closeTips()
 else if(w){if(w.dispatchEvent(new Event('cancel',{cancelable:true})))w.close(w.id==='question'?'cancel':'')}
 else if(emoteStudio)chooseEmote(1)
 else if(heroLesson)closeLesson()
 else if(rise)dismissLevel()
 else if(showcase)hideGallery()
 else if(guest)closeGuest()
 else if(awardActive||working||zipBusy)return true
 else if(view!=='setup')return false
 else if(live.queue){leaveQueue();openSheet();music()}
 else if(ultLab.open){ultLab.open=false;openSheet()}
 else if(tab==='team'&&draft.covered())draft.back()
 else if(tab==='fit')cancelFit()
 else if(tab==='kit'&&quickOpen())actions.quickClose()
 else if(roomTrail.length)openSheet(roomTrail.pop())
 else return false
 return true
}
function navEvents(){
 $('.navBar').onclick=e=>{
  const el=e.target.closest('button')
  if(!el||el.disabled)return
  clickSound()
  if(el.id==='back')goHome();else if(el.id==='ask')startHelp();else visit(el.dataset.go)
 }
 $('.navTabs').onclick=e=>{
  const el=e.target.closest('button,#screenTitle')
  if(!el||el.disabled)return
  if(el.id==='screenTitle')return labTap()
  clickSound()
  if(el.id==='stepBack'){if(!closeTop())goHome()}
  else visit(el.dataset.go)
 }
}
function labTap(){
 if(tab!=='settings'||working||ultLab.open)return
 const t=performance.now()
 if(t-ultLab.last>900)ultLab.taps=0
 ultLab.last=t
 if(++ultLab.taps<5)return
 ultLab.taps=0;ultLab.open=ultLab.unlocked=true;localStorage.ultLab='yes'
 fx(15);openSheet();$('#sheet').scrollTop=0
}
async function resetSave(){
 if(!await ask(Words.t('RESET SAVE'),Words.t('Your save is broken. Start again from zero? We keep a copy of it.'),Words.t('RESET SAVE')))return
 try{
  if(localStorage.ballOut9)localStorage.ballOut9Unreadable=localStorage.ballOut9
  for(const k of ['ballOut9','ballOut9Previous','ballOut9Backup'])localStorage.removeItem(k)
 }catch{}
 location.reload()
}
// Press feedback for every slab: down at once with its sound, the action on release, nothing when the finger leaves.
// pressTone: this tap has sounded, so fx() keeps quiet when the action asks for the same sound again.
// One tap, one sound: putting on what the player has is silent. A purchase, an upgrade and a gift have a sound of their own.
let pressed=null,pressTone=false
const pressKeys=['do','id','go','pick','index','ui']
// The key comes back up after the action, also when the action has drawn the page again: then its twin on the new page does.
function comeUp(el){
 if(reduced.matches)return
 const twin=el.isConnected?el:el.dataset.do||el.dataset.go||el.dataset.pick||el.dataset.ui?$(el.tagName+pressKeys.filter(k=>el.dataset[k]!==undefined).map(k=>'[data-'+k+'="'+CSS.escape(el.dataset[k])+'"]').join('')):null
 twin?.animate?.([{translate:'0 3px',scale:.97},{translate:'0 0',scale:1}],{duration:190,easing:'cubic-bezier(.2,.9,.3,1)'})
}
const clickSound=()=>fx(14)
function pressEvents(){
 const up=e=>{pressed?.classList.remove('down');pressed=null;if(e?.type!=='pointerup')pressTone=false}
 document.addEventListener('pointerdown',e=>{
  up()
  const el=e.target.closest?.('.slab,button,summary')
  if(el?.closest('#pause,#spectator,#transport,#pausePanel,#momentMenu')&&!el.disabled&&e.isPrimary&&!e.button)clickSound() // of what lies over a match only the pads are silent
  if(!el||el.disabled||!e.isPrimary||e.button||el.closest('#game')||el.id==='zipper')return
  pressed=el;el.classList.add('down')
  if(el.classList.contains('slab')){fx(14);pressTone=true}
 },true)
 document.addEventListener('pointermove',e=>{
  if(!pressed)return
  const r=pressed.getBoundingClientRect()
  if(e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-8||e.clientY>r.bottom+8)up()
 },{passive:true})
 for(const type of ['pointerup','pointercancel','blur'])addEventListener(type,up,type!=='blur') // of the window only: every tap takes the focus from another key
 // A second tap on the same spot right after a page change belongs to the page before. The time of the tap itself counts: a slow
 // phone delivers it late.
 let spotX=-99,spotY=-99
 document.addEventListener('click',e=>{
  if(!e.isTrusted||!e.detail){pressTone=false;return}
  const again=e.timeStamp-screenAt<300&&Math.hypot(e.clientX-spotX,e.clientY-spotY)<40
  spotX=e.clientX;spotY=e.clientY
  if(again){pressTone=false;e.stopImmediatePropagation();e.preventDefault();return}
  const el=e.target.closest?.('.slab,button,summary')
  if(el&&!el.closest('#game')&&el.id!=='zipper')setTimeout(comeUp,0,el)
 },true)
 document.addEventListener('click',()=>pressTone=false)
 new MutationObserver(()=>screenAt=performance.now()).observe(document.body,{attributeFilter:['data-view']})
}
let screenAt=-999
const roomTrail=[]
let entryPage='match',lastButton=null,roomEpoch=0
const standalone=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
// Where progress goes, what is ready to open and what QUICK PLAY will start.
// The first match ever of a player without an account is against bots. They start slow and friendly, and nobody waits for a beginner.
// Whoever picked a mode gets that one.
const firstMatch=()=>!live.active&&!playerBook().games&&!localStorage.ownMatch
function quickChoice(){
 if(firstMatch())return {any:0,label:Words.t('FIRST MATCH VS BOTS')}
 if(live.active&&liveLevel()&&!localStorage.ownMatch&&playsOnline(playMode()))return {any:1,label:Words.t('ANY MATCH')}
 if(live.active&&!live.user&&playsOnline(playMode()))return {label:Words.t('SIGN IN FIRST')}
 const id=playMode(),n=teamFor(id)
 return {any:0,label:cap(modes[id][1])+(id===7?'':soloMode(id)?' '+2*n:' '+n+'v'+n)}
}
function quickPlay(){
 const {any}=quickChoice()
 if(live.kind==='private')live.kind='casual'
 visit('play/modes')
 if(view!=='setup'||tab!=='match'||awardActive)return
 if(firstMatch()){kind=0;return void begin()}
 if(live.active)return liveLevel()&&findMatch(null,{any})
 return guestMode()?findGuest():begin()
}
// The four first goals of a new player, one line until they are done.
function firstStep(b){
 if(b.games>11)return null
 const steps=[[b.games>0,Words.t('FINISH A MATCH'),''],[localStorage.openedBag==='yes',Words.t('OPEN A BAG'),'rewards/bags'],
  [catalog('attributes').slice(1).some(r=>r[3]>0),Words.t('UPGRADE A HERO'),'heroes/upgrade'],[b.level>1,Words.t('REACH LEVEL 2'),'heroes/upgrade']]
 const at=steps.findIndex(s=>!s[0])
 return at<0?null:{text:steps[at][1],go:steps[at][2],done:steps.filter(s=>s[0]).length}
}
function homeWallet(){
 ownHero()
 const b=playerBook(),waiting=onlineHome()&&!liveLevel(),m=readMarks(b),live1=onlineHome()
 const tile=(id,icon,name,note,extra='',mark='')=>{const el=$(id);el.innerHTML=icon+'<b>'+name+'</b><small>'+note+'</small>'+extra+badge(mark);el.classList.toggle('quiet',waiting);return el}
 const later=Words.t('Sign in')
 $('#homeIdentity').textContent=live.familyId?Words.t('FAMILY LOCKER'):!live1?'':live.user&&!liveLevel()?Words.t('CONNECTING'):Words.t('ONLINE')+(live.account?.season?'  /  '+Words.t('SEASON')+' '+live.account.season:'')
 const rank=$('#homeRank'),[tier,start,next]=waiting?['',0,1]:catalog('climb',0,b.cups,false)[0]
 rank.dataset.go=onlineHome()&&liveLevel()?'play/ranked':'leaders' // whoever can play for the rank gets the page that does it
 rank.style.setProperty('--rank',waiting?'#ff9a3d':rankFor(b.cups).tint)
 rank.innerHTML=rankFor(waiting?0:b.cups).art+'<b>'+Words.html('RANK')+'</b><small>'+(waiting?later:safe(cap(tier))+'</small><small class="cups">'+symbol('trophy')+b.cups+' / '+next)+'</small>'+(waiting?'':tinyBar(b.cups-start,Math.max(1,next-start)))
 const who=$('#homeCharacters'),face=who.querySelector('.headshot'),full=b.level===20
 face.dataset.portrait=hero;face.style.setProperty('--tint',colors[hero]);mountPortraits(who)
 who.querySelector('small').innerHTML=heroes[hero]+' <em>'+Words.t('LV ')+b.level+'</em>'
 who.querySelector('.meter i').style.width=(full?100:100*b.xp/b.xpTarget)+'%'
 who.querySelectorAll('.ready,.skins').forEach(el=>el.remove())
 who.insertAdjacentHTML('beforeend','<span class="ready'+(m.upgrade?'">'+badge(true):' plain">')+Words.html('UPGRADE')+'</span><span class="skins">'+symbol('shirt')+Words.html('SKINS')+'</span>')
 const now=Date.now()+(live.active?live.delta||0:0),d=new Date(now),reset=live.active?Math.ceil(now/864e5)*864e5:new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime()
 const hours=Math.ceil((reset-now)/36e5)
 tile('#homeShop',symbol('shop'),Words.t('SHOP'),waiting?later:m.gift?catalog('giftWeek')[0][7]:Words.format('New: {0} h',hours),'',m.gift&&'new')
 tile('#homeMissions',symbol('goal'),Words.t('MISSIONS'),waiting?later:m.done+' / '+m.goals+' '+Words.t('done'),waiting?'':tinyBar(m.done,m.goals,m.goals),m.missions)
 // A bag that waits stands on Home as a bag, with its own button.
 const bags=$('#homeBag');bags.hidden=waiting||!m.bags
 if(m.bags){bags.innerHTML=symbol('bag')+'<span>'+Words.html('OPEN')+'</span>'+badge(m.bags);bags.setAttribute('aria-label',m.bags===1?Words.t('OPEN BAG'):Words.t('OPEN BAGS')+' ('+m.bags+')')}
 tile('#homePass',symbol('star'),Words.t('BALL PASS'),waiting?later:Words.t('LV ')+m.level,waiting?'':tinyBar(m.level===100?100:m.xp,100),m.pass)
 const step=$('#firstSteps'),first=waiting?null:firstStep(b)
 step.hidden=!first
 if(first){step.innerHTML='<i>'+(first.done+1)+'/4</i><b>'+first.text+'</b><small>'+Words.html('FIRST STEPS')+'</small>'+symbol('next');step.dataset.go=first.go}
 const note=$('#saveNote')
 note.hidden=!saveProblem||live.active
 note.textContent=saveText()
 $('#homeProfile').style.setProperty('--frame',frameTints[b.frame])
 const crest=$('#homeProfile i')
 crest.innerHTML=waiting?'':personalCrest(b)
 mountPortraits(crest)
 applyTheme()
 const streak=$('#homeProfile b')
 streak.hidden=b.streak<2
 if(!streak.hidden){
  streak.innerHTML='<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M12 19Q19 10 18 1Q30 8 31 21L35 16C45 30 37 47 20 47S-3 30 8 10Z" fill="#fc6b30"/><path d="M20 44Q4 42 12 25L15 29Q21 23 21 16C34 26 36 44 20 44" fill="#ffdb39"/></svg>'+b.streak
  streak.setAttribute('aria-label',Words.format('{0} wins in a row',b.streak))
 }
 for(const [key,title,value] of [['trophy',Words.t('Trophies'),b.cups],['coin',Words.t('Coins'),b.coins],['diamond',Words.t('Diamonds'),b.gems]]){
  const btn=$('#homeWallet [data-currency='+key+']')
  btn.innerHTML=symbol(key)+'<b>'+(waiting?'\u2013':value)+'</b>'
  btn.setAttribute('aria-label',waiting?later:value+' '+title)
 }
 $('#homeTour').innerHTML='<span>'+Words.html('WORLD TOUR')+'</span><small>'+tourLabel()+'</small>'
 const quickMode=playMode()
 $('#homePlay span').textContent=firstMatch()?Words.t('PLAY'):wantOnline()&&playsOnline(quickMode)?Words.t('PLAY ONLINE'):quickMode===7?Words.t('TRAINING'):Words.t('PLAY VS BOTS')
 $('#homePlay small').textContent=quickChoice().label
}
// Sound on or off without a way through the settings. The picture says which.
function paintSound(){
 const el=$('#homeSound')
 el.innerHTML=symbol(enabled?'sound':'mute')+'<span>'+Words.html('SOUND')+'</span>'
 el.classList.toggle('off',!enabled);el.setAttribute('aria-label',enabled?Words.t('Sound on'):Words.t('Sound off'))
}
// The next World Tour stage as the stage list writes it: 1-4.
const tourLabel=()=>{const n=playerBook().stage,row=catalog('tour',hero,Math.floor(n/15),false).find(r=>r[0]===n);return Words.t('STAGE')+' '+(row?.[1]||'1-1')}
function previewCourt(){
 const id=court,message=$('#courtStatus')
 message.textContent=''
 if(!gl||courts[id])return
 const current=()=>view==='menu'&&court===id
 const slow=setTimeout(()=>{if(current())message.textContent=Words.t('Loading ')+venues[id]+'…'},650)
 loadCourt(id).then(()=>{
  if(current())message.textContent=''
 }).catch(()=>{
  if(current())message.textContent=Words.t('This court did not load. Choose another one.')
 }).finally(()=>clearTimeout(slow))
}
function showMenu(){
 follow.finished=''
 if(live.queue)leaveQueue()
 running=paused=played=resultsOpen=false
 posePreview=null;roomEpoch++;draft.reset()
 viewAs('menu')
 hall.pending=hall.friendsFromHome=false
 if(panel.open)panel.close()
 refreshMenu();previewCourt();checkCourt()
 welcomePending=true
 welcome()
 if(loaded&&!vertical.matches)render(0)
 if(keyboardMenu)(lastButton?.isConnected?lastButton:$('#homePlay')).focus({preventScroll:true})
}
function openHome(){
 const fromSite=view==='home'
 if(fromSite){
  history.pushState({ballOut:'menu',fromSite:true},'','#court')
  scrollTo({top:0,behavior:'instant'})
  lastButton=null
 }
 unlock();showMenu()
}
function restoreSite(){
 if(entry.open)entry.close()
 if(agePrompt.open)agePrompt.close()
 roomEpoch++
 lastButton=null
 viewAs('home')
 if(loaded)render(0)
 if(keyboardMenu)$('#play').focus({preventScroll:true})
}
function leaveMenu(){
 if(history.state?.fromSite)return history.back()
 history.replaceState(null,'',location.pathname+location.search)
 restoreSite()
}
// Short names for callers outside the menu: menuRoom('match'), 'team', 'friends', 'bag'...
function menuRoom(page,remember=true){
 if(view!=='menu')return
 unlock()
 visit(pageAt[page]||page,remember)
}
function backToMenu(){
 if(history.state?.ballOut==='room')history.back()
 else showMenu()
}
// The house in the bar. A search stops first.
function goHome(){
 if(working||zipBusy||awardActive)return
 if(showcase)hideGallery()
 if(live.queue){leaveQueue();openSheet();music();return}
 backToMenu()
}
function roomBack(){if(!closeTop())goHome()}
function historyChanged(){
 const state=history.state
 if(state?.ballOut==='room'){
  if(view==='home')showMenu()
  if(view==='menu')visit(state.page,false)
  return
 }
 const keep=()=>history.pushState(view==='menu'?{ballOut:'menu',fromSite:true}:{ballOut:'room',page:'play/modes'},'','#court')
 // Back never throws away a match, a reward or a page with something open on it.
 if(view==='game'){
  keep()
  if(topWindow())closeTop()
  else if(editing)leavePads(false)
  else if(round.mode===17)filmControl(0)
  else pauseGame()
  return
 }
 if((view==='menu'||view==='setup')&&(tipRun&&!tipRun.walk||topWindow()||emoteStudio||heroLesson||rise||showcase||awardActive||working||zipBusy||view==='setup'&&(live.queue||ultLab.open||tab==='team'&&draft.covered()||tab==='fit'||tab==='kit'&&subtab==='level'||guest||roomTrail.length))){
  keep();closeTop();return
 }
 if(state?.ballOut==='menu'||location.hash==='#court')showMenu()
 else if(view!=='home')restoreSite()
}
const vertical=matchMedia('(orientation: portrait)')
const turn=document.getElementById('turn')
let welcomePending=false
const agePrompt=document.getElementById('agePrompt')
const entry=document.getElementById('entry')
// Compare calendar dates, never an elapsed count of 365-day years.
function dayKey(y,m,d){return y*10000+m*100+d}
function localDay(now=new Date()){return dayKey(now.getFullYear(),now.getMonth()+1,now.getDate())}
function adultDay(value,now=new Date()){
 if(!/^[0-9]{8}$/.test(value))return 0
 const d=+value.slice(0,2),m=+value.slice(2,4),y=+value.slice(4),when=new Date(y,m-1,d,12)
 if(localDay(when)!==dayKey(y,m,d)||localDay(when)>localDay(now)||dayKey(y+121,m,d)<=localDay(now))return 0
 return dayKey(y+18,m,Math.min(d,new Date(y+18,m,0).getDate()))
}
function audience(today=localDay()){
 const target=Number(localStorage.ballOutAdultDay)
 if(!Number.isInteger(target)||target<19000101||target>today+180000)return localStorage.ballOutAudience==='adult'?'adult':null
 const group=today>=target?'adult':today>=target-50000?'teen':'junior'
 if(group==='adult')localStorage.removeItem('ballOutAdultDay')
 localStorage.ballOutAudience=group
 return group
}
let ageBand=audience(),entryOnline=false,entered=sessionStorage.ballOutEntry==='yes'&&!!ageBand
function accountAllowed(){return !live.familyId&&(ageBand==='adult'||ageBand==='teen')}
document.body.classList.toggle('noAccount',!accountAllowed())
function finishWelcome(){
 if(view!=='menu'||!ageBand)return
 entered=true;welcomePending=false;sessionStorage.ballOutEntry='yes'
 if(entry.open)entry.close()
 if(localStorage.tutorialSeen!=='yes')teach()
 else if(!tipRun&&walkWaits())startWalk()
 else if(accountAllowed()&&hall.link)queueMicrotask(()=>menuRoom('friends'))
}
function entryChoice(online){
 if(live.inflight)return
 entryOnline=online
 if(entry.open)entry.close()
 if(!ageBand){askBirthday();return}
 hall.practice=!online&&accountAllowed()
 if(!accountAllowed())hall.link=''
 refreshMenu();checkCourt(true)
 if(accountAllowed()&&online&&!live.user)signInFrom()
 else finishWelcome()
}
function signInFrom(){
 welcomePending=false;entered=true
 hall.practice=false;switchAccount(true);menuRoom('match')
 askSignIn();openSheet()  // the PLAY page alone shows no form
}
entry.addEventListener('cancel',event=>event.preventDefault())
document.getElementById('entrySign').onclick=()=>entryChoice(true)
document.getElementById('entryLocal').onclick=()=>entryChoice(false)
agePrompt.addEventListener('cancel',e=>e.preventDefault())
// Three lists instead of a typed date: no keyboard covers them and no order of digits has to be known. Nothing is chosen in advance.
const born=['#bornDay','#bornMonth','#bornYear'].map(id=>document.querySelector(id))
const monthNames=[Words.t('January'),Words.t('February'),Words.t('March'),Words.t('April'),Words.t('May'),Words.t('June'),Words.t('July'),Words.t('August'),Words.t('September'),Words.t('October'),Words.t('November'),Words.t('December')]
function askBirthday(){
 const year=new Date().getFullYear(),row=(v,text)=>'<option value="'+v+'">'+text+'</option>',two=n=>String(n).padStart(2,'0')
 const lists=[Array.from({length:31},(_,i)=>row(two(i+1),i+1)),monthNames.map((name,i)=>row(two(i+1),name)),Array.from({length:121},(_,i)=>row(year-i,year-i))]
 born.forEach((el,i)=>el.innerHTML=row('','?')+lists[i].join(''))
 $('#ageError').textContent='';agePrompt.showModal()
}
for(const el of born)el.onchange=()=>{el.removeAttribute('aria-invalid');$('#ageError').textContent=''}
document.getElementById('ageForm').onsubmit=e=>{
 e.preventDefault()
 const missing=born.filter(el=>!el.value),target=missing.length?0:adultDay(born.map(el=>el.value).join(''))
 if(!target){
  $('#ageError').textContent=missing.length?Words.t('Choose a day, a month and a year.'):Words.t('That day does not exist. Look again.')
  for(const el of missing.length?missing:[born[0]])el.setAttribute('aria-invalid','true')
  ;(missing[0]||born[0]).focus();return
 }
 localStorage.ballOutAdultDay=target
 ageBand=audience()
 agePrompt.close()
 document.body.classList.toggle('noAccount',!accountAllowed())
 entryChoice(entryOnline)
}
function welcome(){
 if(!welcomePending||view!=='menu'||vertical.matches||agePrompt.open)return
 if(ageBand==='junior'||ageBand==='teen'){
  const prev=ageBand;ageBand=audience()
  document.body.classList.toggle('noAccount',!accountAllowed())
  if(prev==='junior'&&accountAllowed())entered=false
 }
 if(entered||ageBand==='junior'||live.user&&accountAllowed())return finishWelcome()
 if(!entry.open)entry.showModal()
 if(accountAllowed())initLive()
}
function choosePlayer(reset){
 if(reset){
  localStorage.removeItem('ballOutAudience');localStorage.removeItem('ballOutAdultDay')
  ageBand=null;document.body.classList.add('noAccount')
 }
 sessionStorage.removeItem('ballOutEntry')
 entered=false;hall.practice=false
 $('#entryTitle').textContent=reset?Words.t('SWITCH ACCOUNT'):Words.t('READY TO PLAY?')
 backToMenu()
}
async function landscapeLock(entering){
 if(!standalone()&&!matchMedia('(any-pointer: coarse)').matches)return
 try{
  if(entering)await window.screen.orientation.lock('landscape')
  else window.screen.orientation.unlock()
 }catch{} // A browser tab may only allow rotation by the player.
}
function orientationGate(){
 if(view!=='home'&&vertical.matches){
  turn.querySelector('button').hidden=view!=='menu'||course.open||panel.open
  if(turn.open)return
  if(view==='game'&&!editing)stopInputs()
  turn.showModal()
 }else if(turn.open){
  turn.close()
  last=performance.now()
 }
}
let keyboardMenu=false
function bindMenu(){
 document.addEventListener('pointerdown',()=>keyboardMenu=false,true)
 document.addEventListener('keydown',e=>{if(['Tab','Enter','Escape','Space'].includes(e.code))keyboardMenu=true},true)
 $('#play').onclick=openHome
 $('#menuLogo').onclick=leaveMenu
 $('#menu').addEventListener('click',event=>{
  const el=event.target.closest('#homePlay,#firstSteps,[data-go],[data-room]')
  if(!el)return
  lastButton=el
  unlock();clickSound()
  if(el.id==='homePlay'||el.id==='firstSteps'&&!el.dataset.go)return quickPlay()
  el.dataset.go?visit(el.dataset.go):menuRoom(el.dataset.room)
 })
 for(const [id,icon] of [['#homeSettings',symbol('gear')],['#homeFriends',sectionIcon('friends')]])$(id).insertAdjacentHTML('afterbegin',icon)
 paintSound()
 $('#homeSound').onclick=()=>{$('#sound').click();if(enabled){pressTone=false;fx(14)}}
 $('#homeHelp').onclick=()=>{unlock();clickSound();askHelp()}
 $('#homeSign').onclick=()=>{unlock();clickSound();signInFrom()}
 pressEvents()
 // Escape is Back. Keys 1 to 5 open the sections.
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||turn.open||entry.open||agePrompt.open)return
  if(e.code==='Escape'&&(topWindow()||view==='setup')){
   e.stopImmediatePropagation()
   if(topWindow())return
   e.preventDefault();roomBack()
  }else if(/^Digit[1-5]$/.test(e.code)&&(view==='menu'||view==='setup')&&!topWindow()&&!emoteStudio&&!heroLesson&&!showcase&&!e.target.matches?.('input,select,textarea')){
   const k=Object.keys(sections).filter(k=>k!=='settings')[e.code.at(-1)-1]
   unlock();fx(14);visit(k)
  }
 },true)
 window.addEventListener('popstate',historyChanged)
 turn.querySelector('button').onclick=leaveMenu
 turn.oncancel=event=>{
  event.preventDefault()
  if(!turn.querySelector('button').hidden)leaveMenu()
 }
 vertical.addEventListener('change',()=>{
  framing=null
  orientationGate()
  music()
  if(vertical.matches){
   if(view==='game'&&!editing&&!live.queue&&round.mode===1)pauseGame()
  }else if(view!=='home'){
   welcome();socialReady()
   if(loaded)render(0)
  }
 })
 if(standalone()||location.hash==='#court'||hall.link){
  history.replaceState({ballOut:'menu',fromSite:history.state?.fromSite===true},'','#court')
  showMenu()
 }
}
function mountPortraits(parent=document){
 for(const el of parent.querySelectorAll('.headshot')){
  const head=avatars[+el.dataset.portrait]
  if(!head||el.firstChild?.dataset?.id===el.dataset.portrait)continue
  const copy=document.createElement('canvas')
  copy.width=copy.height=96;copy.dataset.id=el.dataset.portrait
  copy.getContext('2d').drawImage(head,0,0);el.replaceChildren(copy)
 }
}
