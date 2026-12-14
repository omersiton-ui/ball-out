// The website, the game's home and the room are independent navigation stops.
const courtTints=['#ff9451','#47ebf7','#b8f767','#a9dcff','#ff7fea','#b4ff56','#ff8042','#b4f4ff','#ffcb27']
let entryPage='match',lastButton=null,roomEpoch=0
const standalone=()=>matchMedia('(display-mode: standalone)').matches||!!navigator.standalone
function homeWallet(){
 const b=playerBook()
 const bagCount=b.bags+Number(b.pending)
 $('#homeBag b').textContent=bagCount>999?'999+':bagCount
 $('#homeBag').classList.toggle('empty',bagCount===0)
 $('#homeBag').classList.toggle('large',bagCount>99)
 $('#homeBag span').textContent=b.pending?'VIEW REWARD':'SPORT BAG'
 $('#homeBag').setAttribute('aria-label',b.pending?'Sport bag, view reward':'Sport bag, '+bagCount+' available')
 $('#homeProfile').style.setProperty('--frame',frameTints[b.frame])
 const streak=$('#homeProfile b')
 streak.hidden=b.streak<2
 if(!streak.hidden){
  streak.innerHTML='<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M12 19Q19 10 18 1Q30 8 31 21L35 16C45 30 37 47 20 47S-3 30 8 10Z" fill="#fc6b30"/><path d="M20 44Q4 42 12 25L15 29Q21 23 21 16C34 26 36 44 20 44" fill="#ffdb39"/></svg>'+b.streak
  streak.setAttribute('aria-label',b.streak+' wins in a row')
 }
 for(const [key,title,value,action] of [
  ['trophy','Trophies',b.cups,'League'],['coin','Coins',b.coins,'Shop'],['diamond','Diamonds',b.gems,'Abilities']
 ]){
  const btn=$('#homeWallet [data-currency='+key+']')
  btn.innerHTML=symbol(key)+'<strong class="'+(value>999999?'large':'')+'"><small>'+cap(title)+'</small><b>'+value+'</b></strong><i aria-hidden="true"></i>'
  btn.setAttribute('aria-label',value+' '+title+', open '+action)
 }
}
function previewCourt(){
 const id=court,btn=$('#homeCourt'),message=$('#courtStatus')
 btn.querySelector('span').textContent=venues[id]
 btn.setAttribute('aria-label',venues[id]+', next court')
 btn.style.setProperty('--edge',courtTints[id])
 message.textContent=''
 if(!gl||courts[id])return
 const current=()=>view==='menu'&&court===id
 const slow=setTimeout(()=>{if(current())message.textContent='Loading '+venues[id]+'…'},650)
 loadCourt(id).then(()=>{
  if(current())message.textContent=''
 }).catch(()=>{
  if(current())message.textContent='Court unavailable. Choose another court or reconnect.'
 }).finally(()=>clearTimeout(slow))
}
function showMenu(){
 if(live.queue)leaveQueue()
 running=paused=played=resultsOpen=false
 posePreview=null;roomEpoch++
 viewAs('menu')
 hall.pending=false
 refreshMenu();previewCourt();checkCourt()
 if(localStorage.tutorialSeen!=='yes')teach()
 else if(hall.link)queueMicrotask(()=>menuRoom('friends'))
 if(loaded)render(0)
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
 if(view!=='menu')return
 unlock();fx(14)
 if(page==='bag'&&!playerBook().bags&&!playerBook().pending)page='missions'
 const friends=page==='friends'
 if(page==='circuit'&&onlineHome()){hall.practice=true;refreshMenu();return}
 if(page==='characters'&&onlineHome())page='kit'
 if(page==='profile'&&onlineHome()&&!live.user){
  page='match'
  if(live.auth)googleLogin()
 }
 entryPage=friends?'match':page
 if(remember)history.pushState({ballOut:'room',page},'','#court')
 if(page==='kit'){chosenSkill=-1;subtab='ability'}
 if(page==='missions')goalsMode='goals'
 if(page==='store')shopMode='shelf'
 if(friends){
  hall.pending=true
  live.kind='private';live.group=live.group||roomKey()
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
 if(working||zipBusy||awardActive)return
 if(live.queue){leaveQueue();openSheet();music();return}
 if(tab==='fit')return openSheet(fit.back)
 if(tab==='guide')return navigate('settings')
 if(tab!==entryPage)return navigate(entryPage)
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
 if(view==='game'||view==='setup'&&(working||zipBusy||awardActive||live.queue||tab!==entryPage||$('#question').open||$('#turn').open)){
  history.pushState({ballOut:'room',page:entryPage},'','#court')
  if($('#turn').open)$('#turn').close()
  else if($('#question').open)$('#question').close('cancel')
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
// Only an explicit start in portrait can continue when the phone turns.
function waitForLandscape(button){
 const turn=$('#turn')
 turn.querySelector('h2').innerHTML=button.dataset.do==='pads'?'EDIT <em>CONTROLS</em>':'TURN TO <em>PLAY</em>'
 const resume=()=>{
  if(vertical.matches||!turn.open)return
  turn.close()
  if(view==='setup'&&button.isConnected&&!button.disabled)button.click()
 }
 vertical.addEventListener('change',resume)
 turn.addEventListener('close',()=>vertical.removeEventListener('change',resume),{once:true})
 turn.showModal()
}
let keyboardMenu=false
function bindMenu(){
 document.addEventListener('pointerdown',()=>keyboardMenu=false,true)
 document.addEventListener('keydown',e=>{if(['Tab','Enter','Escape','Space'].includes(e.code))keyboardMenu=true},true)
 $('#play').onclick=openHome
 $('#homeOnline').onclick=()=>{
  hall.practice=false
  if(hall.menuOnline)refreshMenu()
  else{switchAccount(true);menuRoom('match')}
 }
 $('#menuLogo').onclick=leaveMenu
 $('#homeCourt').onclick=()=>{
  unlock();fx(14)
  court=(court+1)%venues.length
  if(hero===6&&court!==5)hero=0
  choose(0);previewCourt()
 }
 $('#menu').addEventListener('click',event=>{
  const button=event.target.closest('[data-room]')
  if(!button)return
  lastButton=button
  menuRoom(button.dataset.room)
 })
 window.addEventListener('popstate',historyChanged)
 vertical.addEventListener('change',()=>{
  framing=null
  if(vertical.matches&&view==='game'&&!editing&&!live.queue&&round.mode===1)pauseGame()
 })
 if(standalone()||location.hash==='#court'||hall.link){
  history.replaceState({ballOut:'menu',fromSite:history.state?.fromSite===true},'','#court')
  showMenu()
 }
}
function characterSheet(){
 return heading('Pick a','character')+
  '<div class="roster">'+heroes.map((name,h)=>{
   const portrait='<span class="headshot" style="--tint:'+colors[h]+'" data-portrait="'+h+'"></span>'
   return button('character',h,portrait+'<strong>'+name+'</strong><small>LV '+playerBook(h).level+'</small>',hero===h)
  }).join('')+'</div>'+
  helper(hero===6?'Flux plays on Playground. Choosing a different court switches to Zoe.':'Your pick stays selected for the next match.')+
  strip(button('goto','kit','LOADOUT')+primary('confirmHero',0,'SELECT '+heroes[hero]))
}
function mountPortraits(){
 for(const el of all('.headshot')){
  const head=avatars[+el.dataset.portrait]
  if(head)el.replaceChildren(head)
 }
}
function circuitSheet(){
 return heading('The','Circuit')+
  '<div class="eventGrid">'+modes.map(([id,name])=>button('event',id,cap(name),id===kind)).join('')+'</div>'+
  helper(safe(modes[kind][2]))+
  strip(button('goto','tour','WORLD TOUR')+button('goto','missions','MISSIONS'))+
  primary('goto','match','PLAY '+cap(modes[kind][1]))
}
