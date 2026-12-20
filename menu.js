// The website, the game's home and the room are independent navigation stops.
const courtTints=['#ff9451','#47ebf7','#b8f767','#a9dcff','#ff7fea','#b4ff56','#ff8042','#b4f4ff','#ffcb27']
const roomTrail=[]
let entryPage='match',lastButton=null,roomEpoch=0
const standalone=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
function homeWallet(){
 const b=playerBook()
 const waiting=onlineHome()&&!liveLevel()
 const bagCount=waiting?0:b.bags+Number(b.pending)
 const xp=$('#homeCharacters small'),pick=$('#homeShop small')
 xp.hidden=waiting;pick.hidden=true
 const avatar=$('#homeCharacters .headshot')
 avatar.dataset.portrait=hero
 mountPortraits(avatar.parentNode)
 const daily=$('#missionCount'),rank=$('#homeRank')
 daily.hidden=waiting
 rank.hidden=false
 rank.disabled=!!(waiting&&live.user)
 if(waiting){
  rank.innerHTML=rankFor(0).art+('<b>'+Words.html('RANKED')+'</b><small>')+(live.user?Words.t('SYNCING'):Words.t('SIGN IN'))+'</small>'
  rank.style.setProperty('--progress','0%')
  rank.style.setProperty('--rank','var(--aqua)')
 }
 if(!waiting){
  const tasks=catalog('goals').slice(0,4),done=tasks.filter(([, ,value,goal])=>value>=goal).length
  daily.textContent=Words.t('DAILY  ')+done+'/'+tasks.length
  daily.style.setProperty('--done',100*done/tasks.length+'%')
  const [level,start,next]=catalog('climb',0,b.cups,false)[0]
  rank.innerHTML=rankFor(b.cups).art+'<b>'+safe(level.toUpperCase())+'</b><strong>'+(onlineHome()?Words.t('RANKED'):Words.t('LEAGUE'))+'</strong><small>'+b.cups+' / '+next+'</small>'
  rank.style.setProperty('--progress',100*(b.cups-start)/Math.max(1,next-start)+'%')
  rank.style.setProperty('--rank',rankFor(b.cups).tint)
  const left=b.xpTarget-b.xp
  xp.textContent=heroes[hero]+Words.t('   LV ')+b.level+(left>0?'   '+b.xp+'/'+b.xpTarget+Words.t(' XP'):'   MAX')
  xp.classList.toggle('near',left>0&&left<=20)
  xp.parentElement.style.setProperty('--progress',(b.xpTarget?100*b.xp/b.xpTarget:100)+'%')
  const offer=catalog('shelf',hero)[3]
  if(!catalog('shelfDay',hero)[0][3]){pick.hidden=false;pick.textContent=Words.t('DAILY FREE REWARD')}
  else if(offer&&!offer[6]){pick.hidden=false;pick.textContent=offer[1]+Words.t('   /   Save 5 diamonds');moneyWords(pick)}
 }
 $('#homeBag b').textContent=bagCount>999?'999+':bagCount||''
 $('#homeBag').classList.toggle('empty',bagCount===0)
 $('#homeBag').classList.toggle('large',bagCount>99)
 $('#homeBag').title=waiting?Words.t('Sign in to see your bags'):b.pending?Words.t('View reward'):Words.t('Sport bag')
 $('#homeBag').setAttribute('aria-label',waiting?$('#homeBag').title:b.pending?'Sport bag, view reward':'Sport bag, '+bagCount+' available')
 $('#homeProfile').style.setProperty('--frame',frameTints[b.frame])
 const crest=$('#homeProfile i')
 crest.innerHTML=waiting?'':personalCrest(b)
 mountPortraits(crest)
 applyTheme()
 $('#homeProfile').classList.toggle('ranked',!waiting)
 const streak=$('#homeProfile b')
 streak.hidden=b.streak<2
 if(!streak.hidden){
  streak.innerHTML='<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M12 19Q19 10 18 1Q30 8 31 21L35 16C45 30 37 47 20 47S-3 30 8 10Z" fill="#fc6b30"/><path d="M20 44Q4 42 12 25L15 29Q21 23 21 16C34 26 36 44 20 44" fill="#ffdb39"/></svg>'+b.streak
  streak.setAttribute('aria-label',b.streak+' wins in a row')
 }
 for(const [key,title,value,action] of [
  ['trophy',Words.t('Trophies'),b.cups,Words.t('League')],['coin',Words.t('Gold'),b.coins,Words.t('Shop')],['diamond',Words.t('Diamonds'),b.gems,Words.t('Shop')]
 ]){
  const btn=$('#homeWallet [data-currency='+key+']')
  btn.innerHTML=symbol(key)+'<strong class="'+(value>999999?'large':'')+'">'+(key==='trophy'?'<small>'+cap(title)+'</small>':'')+'<b>'+(waiting?'–':value)+'</b></strong><i aria-hidden="true"></i>'
  btn.setAttribute('aria-label',waiting?'Sign in for '+title:value+' '+title+', open '+action)
 }
}
function previewCourt(){
 const id=court,message=$('#courtStatus')
 message.textContent=''
 if(!gl||courts[id])return
 const current=()=>view==='menu'&&court===id
 const slow=setTimeout(()=>{if(current())message.textContent=Words.t('Loading ')+venues[id]+'…'},650)
 loadCourt(id).then(()=>{
  if(current())message.textContent=''
 }).catch(()=>{
  if(current())message.textContent=Words.t('Court unavailable. Choose another court or reconnect.')
 }).finally(()=>clearTimeout(slow))
}
let directModes=false,returnGuest=false
function showMenu(){
 directModes=false
 if(returnGuest){guestOnline=true;returnGuest=false}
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
 if(agePrompt.open){agePrompt.close();$('#ageYears').value=''}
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
function menuRoom(page,remember=true){
 if(entry.open||agePrompt.open||!ageBand||!accountAllowed()&&(page==='friends'||page==='team'))return
 if(view!=='menu')return
 unlock();fx(14)
 if(page==='bag'&&(!live.active||liveLevel())&&!playerBook().bags&&!playerBook().pending)page='missions'
 if(practiceOwner&&practiceOwner===linkedPlayer()&&['kit','profile','store','bag','missions','fit'].includes(page)&&!live.active)switchAccount(true)
 const friends=page==='friends'
 if(page==='team'){
  hall.practice=false
  if(!live.active)switchAccount(true)
 }
 if(page==='profile')profileTab='achievements'
 hall.friendsFromHome=friends
 roomTrail.length=0;allModes=false
 directModes=page==='modes'
 if(directModes){
  returnGuest=guestOnline&&!accountAllowed()
  if(returnGuest)guestOnline=false
  if(live.active)switchAccount(false)
  allModes=true
 }
 entryPage=friends||directModes?'match':page
 if(remember)history.pushState({ballOut:'room',page},'','#court')
 if(page==='kit'){chosenSkill=-1;subtab='attributes';lookMode='skin'}
 if(page==='missions')goalsMode='goals'
 if(page==='store')resetMarket()
 if(friends){
  hall.pending=true
  live.kind='casual';live.group=live.group||roomKey()
  switchAccount(true)
 }
 showRoom(entryPage)
 if(friends)socialReady()
 $('#sheet').scrollTop=0
 if(keyboardMenu&&!awardActive)$('#back').focus({preventScroll:true})
}
function backToMenu(){
 if(history.state?.ballOut==='room')history.back()
 else showMenu()
}
function roomBack(){
 if(tab==='settings'&&ultLab.open){ultLab.open=false;return openSheet()}
 if(showcase)return hideGallery()
 if(working||zipBusy||awardActive)return
 if(live.queue){leaveQueue();openSheet();music();return}
 if(live.active&&!liveLevel()&&tab==='match')return backToMenu()
 if(tab==='team')return draft.back()
 if(tab==='fit')return cancelFit()
 if(allModes){allModes=false;return directModes?backToMenu():openSheet()}
 if(roomTrail.length)return openSheet(roomTrail.pop())
 if(tab!==entryPage)return openSheet(entryPage)
 backToMenu()
}
function historyChanged(){
 const state=history.state
 if(state?.ballOut==='room'){
  if(view==='home')showMenu()
  if(view==='menu')menuRoom(state.page,false)
  return
 }
 // A phone back gesture must not discard a reward, active game or edited controls.
 if(view==='game'||view==='setup'&&(showcase||working||zipBusy||awardActive||live.queue||tab==='team'||allModes||tab!==entryPage&&!(live.active&&!liveLevel()&&tab==='match')||$('#question').open)){
  history.pushState({ballOut:'room',page:entryPage},'','#court')
  if($('#question').open)$('#question').close('cancel')
  else if(editing)leavePads(false)
  else if(view==='setup')roomBack()
  else if(round.mode===17)filmControl(0)
  else pauseGame()
  return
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
 else if(accountAllowed()&&hall.link)queueMicrotask(()=>menuRoom('friends'))
}
function entryChoice(online){
 if(live.inflight)return
 entryOnline=online
 if(entry.open)entry.close()
 if(!ageBand){agePrompt.showModal();return}
 hall.practice=!online&&accountAllowed()
 if(!accountAllowed())hall.link=''
 refreshMenu();checkCourt(true)
 if(accountAllowed()&&online&&!live.user){
  welcomePending=false;entered=true
  hall.practice=false;switchAccount(true);menuRoom('match')
 }else finishWelcome()
}
entry.addEventListener('cancel',event=>event.preventDefault())
document.getElementById('entrySign').onclick=()=>entryChoice(true)
document.getElementById('entryLocal').onclick=()=>entryChoice(false)
agePrompt.addEventListener('cancel',e=>e.preventDefault())
let eraseSeparator=false
const birthdayInput=document.getElementById('ageYears')
birthdayInput.addEventListener('beforeinput',e=>{
 const field=e.target,caret=field.selectionStart
 eraseSeparator=e.inputType==='deleteContentBackward'&&caret===field.selectionEnd&&field.value[caret-1]==='/'
})
birthdayInput.addEventListener('input',e=>{
 const field=e.target,original=field.value,caret=field.selectionStart
 let digits=original.replace(/[^0-9]/g,'').slice(0,8)
 let pos=original.slice(0,caret).replace(/[^0-9]/g,'').length
 if(e.inputType==='deleteContentBackward'&&original[caret-1]!=='/'&&
     (caret===2||caret===5)&&digits.length>pos&&eraseSeparator){
  digits=digits.slice(0,pos-1)+digits.slice(pos)
  pos--
 }
 field.value=digits.replace(/^(\d{2})(?=\d)/,'$1/').replace(/^(\d{2}\/\d{2})(?=\d)/,'$1/')
 eraseSeparator=false
 const offset=pos+Number(pos>2)+Number(pos>4)
 field.setSelectionRange(offset,offset)
 field.removeAttribute('aria-invalid')
 $('#ageError').textContent=''
})
document.getElementById('ageForm').onsubmit=e=>{
 e.preventDefault()
 const field=$('#ageYears'),target=adultDay(field.value.replaceAll('/',''))
 if(!target){
  $('#ageError').textContent=Words.t('Enter a valid date as DD/MM/YYYY.')
  field.setAttribute('aria-invalid','true');field.focus();return
 }
 eraseSeparator=false
 localStorage.ballOutAdultDay=target
 ageBand=audience()
 field.value='';field.removeAttribute('aria-invalid');$('#ageError').textContent=''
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
 $('#entryTitle').textContent=reset?Words.t('SWITCH ACCOUNT'):Words.t('SIGN IN')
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
 $('#homeRank').onclick=()=>{
  if(!onlineHome())return $('#homeLeague').click()
  lastButton=$('#homeRank')
  live.kind='ranked'
  menuRoom('match')
 }
 $('#menu').addEventListener('click',event=>{
  const button=event.target.closest('[data-room]')
  if(!button)return
  lastButton=button
  menuRoom(button.dataset.room)
 })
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
function characterSheet(){
 return heading(Words.t('Pick a'),'character')+
  '<div class="roster">'+heroes.map((name,h)=>{
   const portrait='<span class="headshot" style="--tint:'+colors[h]+'" data-portrait="'+h+'"></span>'
   return button('character',h,portrait+'<strong>'+name+('</strong><small>'+Words.html('LV')+' ')+playerBook(h).level+'</small>',hero===h)
  }).join('')+'</div>'+
  helper(Words.t('Your pick stays selected for the next match.'))+
  primary('confirmHero',0,Words.t('SELECT ')+heroes[hero])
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
