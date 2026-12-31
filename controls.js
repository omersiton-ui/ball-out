// Multiple pointer IDs are independent. Only a gesture that STARTS on open
// court can dodge, so a fast turn of a charged ball stays a throw.
const padIds=['stick','throw','pickup','skill']
const diameters=[.275,.2417,.1806,.1694] // PadLayout.base of Android
let pads=[],editing=false,activePad=0,editingPointer=null,aimX=0,aimY=0
let origin=null,stickTouch=null,swipeTouch=null,cancel=false
const scale720=()=>720/hudHeight
const px=n=>Math.round(n)+'px'
function defaults(){
 const k=Math.min(.74,hudHeight/hudWidth)
 // Move the action cluster together when Safari exposes the sensor housing.
 const shift=phoneScreen()?Math.max(0,courtRight+2-.107*hudHeight)/hudWidth:0
 return [[.282*k,.78,1],[1-.215*k-shift,.737,1],[1-.482*k-shift,.831,1],[1-.203*k-shift,.472,1]]
}
function readPads(){
 let user
 try{user=JSON.parse(localStorage.controls9)}catch{}
 if(user?.length===4&&user.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)&&a[0]>=0&&a[0]<=1&&a[1]>=0&&a[1]<=1&&a[2]>=.7&&a[2]<=1.4))return user
 return defaults()
}
let courtLeft=0,courtRight=0,courtBottom=0
function padGeometry(arr=pads){
 const phone=phoneScreen(),left=phone?Math.max(9,courtLeft):9,right=phone?Math.max(9,courtRight):9
 const sizeBase=phone?Math.min(hudHeight,hudWidth*.52):hudHeight
 return arr.map(([rx,ry,size],i)=>{
  const r=Math.max(phone?22:0,size*diameters[i]*sizeBase/2)
  return {x:clamp(rx*hudWidth,r+left,hudWidth-r-right),y:clamp(ry*hudHeight,.19*hudHeight+r,hudHeight-r-Math.max(phone?courtBottom:0,(i===1?.13:.055)*hudHeight)),r}
 })
}
function conflicts(arr){
 const g=padGeometry(arr)
 return g.some(({x,y,r},i)=>g.some((other,j)=>j<i&&Math.hypot(x-other.x,y-other.y)<r+other.r+hudHeight*.008))
}
function placePads(){
 if(!editing){
  pads=readPads()
  if(conflicts(pads))pads=defaults()
 }
 const g=padGeometry()
 for(const [i,{x,y,r}] of g.entries()){
  const el=$('#'+padIds[i])
  Object.assign(el.style,{right:'auto',bottom:'auto',left:px(x-r),top:px(y-r),width:px(r*2),height:px(r*2),fontSize:px(r*.337)})
  el.classList.toggle('editing',editing&&activePad===i)
 }
 if(editing){
  $('#savePads').disabled=conflicts(pads)
  $('#sizePad').value=100*pads[activePad][2]
  $('#tuneTools').classList.toggle('conflict',conflicts(pads))
 }
}
function actionLabel(id,icon,label){
 const el=$('#'+id),key=icon+label
 if(el.dataset.action!==key){el.dataset.action=key;el.innerHTML=symbol(icon)+'<span>'+safe(label)+'</span>';el.style.setProperty('--len',Math.max(3,label.length))}
}
let padsFromPause=false
function editPads(fromPause=false){
 editing=true;activePad=0;running=false;paused=false;padsFromPause=fromPause===true
 viewAs('game');$('#pausePanel').hidden=true;pen.clearRect(0,0,effects.width,effects.height)
 $('#game').classList.add('tuning')
 $('#tuneTools').hidden=false
 for(const el of all('#game>:not(#tuneTools,dialog)'))el.hidden=!padIds.includes(el.id)
 for(const id of padIds){
  const pad=$('#'+id)
  pad.classList.remove('ready','held','relit','waiting','armed','spin','cancel')
  pad.style.removeProperty('--tint');pad.varied=null;pad.removeAttribute('aria-disabled')
  delete pad.dataset.wait;delete pad.dataset.spin
  pad.style.opacity='';pad.style.borderColor=''
  delete pad.dataset.key;pad.classList.remove("ultReady")
 }
 delete $('#pickup').dataset.ball
 actionLabel('throw','throw',Words.t('THROW'));actionLabel('pickup','pickup',Words.t('PICK UP'));actionLabel('skill','parry',Words.t('SKILL'))
 placePads()
}
function leavePads(apply){
 if(apply&&conflicts(pads))return
 if(apply)localStorage.controls9=JSON.stringify(pads)
 editing=false;editingPointer=null
 $('#game').classList.remove('tuning');$('#tuneTools').hidden=true
 for(const id of ['score','count','notice'])$('#'+id).hidden=false
 if(padsFromPause){placePads();frame(0);render(0);overlay();openPause();return}
 viewAs('setup');openSheet('settings');placePads()
}
function bindEditing(){
 $('#savePads').onclick=()=>leavePads(true)
 $('#cancelPads').onclick=()=>leavePads(false)
 $('#sizePad').oninput=e=>{pads[activePad][2]=Number(e.target.value)/100;placePads()}
 $('#resetPads').onclick=()=>{pads=defaults();placePads()}
 $('#swapPads').onclick=()=>{for(const a of pads)a[0]=1-a[0];placePads()}
}
function thumbPosition(x,y){
 const el=$('#stick'),r=el.offsetWidth
 el.style.left=px(x-r/2);el.style.top=px(y-r/2)
}
function stickMove(e){
 const s=stickTouch
 s.lastX=e.clientX;s.lastY=e.clientY
 if(origin?.winding||keys.has('Space')&&status.held>=0){
  cmd(12,(s.lastX-s.x)*scale720()/pads[0][2])
  return
 }
 driveStick(s)
}
function driveStick(s){
 const size=pads[0][2],x=s.lastX-s.x,y=s.y-s.lastY
 const n=Math.max(Math.hypot(x,y),42*size/scale720())
 $('#stick i').style.transform='translate('+px(x/n*$('#stick').offsetWidth*.31)+','+px(-y/n*$('#stick').offsetHeight*.31)+')'
 cmd(0,x/n,y/n)
}
function resumeStick(){
 const s=stickTouch
 if(!s)return
 thumbPosition(s.x,s.y)
 driveStick(s)
}
function thumbUp(ms=0){
 stickTouch=null;$('#stick i').style.transform=''
 $('#stick').classList.remove('active')
 if(!editing)placePads()
 cmd(0,0,0,ms);keyboard()
}
function indicateAim(){
 const el=$('#throw')
 el.classList.toggle('cancel',cancel)
 if(!origin){el.style.removeProperty('--aimX');el.style.removeProperty('--aimY')}
 else{
  const k=Math.max(1,Math.hypot(aimX,aimY)/68)
  el.style.setProperty('--aimX',px(aimX/k/scale720()));el.style.setProperty('--aimY',px(-aimY/k/scale720()))
 }
}
function lockThrow(ms=0){
 if(!cmd(1,0,0,ms))return false
 cmd(0)
 // The left thumb bends the shot around the centre it ran from.
 if(stickTouch)cmd(12,(stickTouch.lastX-stickTouch.x)*scale720()/pads[0][2])
 return true
}
function endGrip(abort,ms=0){
 const shot=origin?.winding
 if(shot)cmd(abort||cancel?4:3,0,0,origin.mouse?0:ms)
 origin=null;cancel=false;indicateAim()
 if(shot)resumeStick()
}
let abilityTouch=null
function integratedMove(a){return a.move===0||a.move===5||a.move>11&&a.move<16}
let reactionFan=null,lastQuick=-1
const fanEdge=(cmd,x=0,y=0)=>fanInput(cmd,x,y,performance.now())
function closeFan(send=false){
 if(!reactionFan)return
 reactionFan=null
 $('#emote').classList.remove('openFan')
 fanEdge(send?4:0)
}
function openFan(id,x,y,keys=false){
 if(reactionFan||view!=='game'||editing||paused||!running||$('#emote').hidden||!(cue.actions&can.emote))return false
 const scale=hudHeight/720
 reactionFan={id,scale,keys}
 fanEdge(keys?2:1,x/scale,y/scale)
 return true
}
function drawFan(scale){
 const el=$('#emote'),n=quickSticker()
 if(lastQuick!==n){
  const ctx=el.querySelector('canvas').getContext('2d')
  ctx.clearRect(0,0,120,120)
  stickerFrame(ctx,()=>paintSticker(n,60,61,52,0))
  lastQuick=n
 }
 if(!reactionFan)return
 const visible=stickerFrame(pen,()=>{pen.scale(scale,scale);return fanEdge(10)})
 if(visible===-1){closeFan();return}
 el.classList.toggle('openFan',visible===1)
}
function bindFan(){
 const el=$('#emote')
 el.innerHTML=('<canvas width="120" height="120" aria-hidden="true"></canvas><span aria-hidden="true">'+Words.html('EMOTE')+'</span>')
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||!openFan(e.pointerId,e.clientX,e.clientY))return
  e.preventDefault();e.stopPropagation();el.setPointerCapture(e.pointerId)
 })
 function slide(e){
  if(!reactionFan||reactionFan.keys||reactionFan.id!==e.pointerId)return false
  e.stopPropagation()
  fanEdge(3,e.clientX/reactionFan.scale,e.clientY/reactionFan.scale)
  return true
 }
 el.addEventListener('pointermove',slide)
 el.addEventListener('pointerup',e=>{if(slide(e))closeFan(true)})
 for(const kind of ['pointercancel','lostpointercapture'])el.addEventListener(kind,e=>{
  if(reactionFan?.id===e.pointerId)closeFan()
 })
 // Keyboard and screen reader activation. A pointer release already sent it.
 el.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType)cmd(16)})
}
let wasRider=false,wasLive=false
function syncRiderGrip(allowed,a,s){
 if(wasLive!==(round.mode===1)){ // the core drops all input at a whistle, a thumb on the stick is still there
  wasLive=!wasLive
  origin=abilityTouch=swipeTouch=null;cancel=false;keys.delete('Space');indicateAim();resumeStick()
 }
 const rider=allowed&&a.orb
 if(wasRider!==rider){
  wasRider=rider
  closeFan()
  origin=abilityTouch=swipeTouch=null;cancel=false;keys.delete('Space');indicateAim()
  if(allowed&&s.canMove)resumeStick()
  else if(stickTouch)thumbUp()
 }
}
function stopInputs(){
 wasRider=false
 closeFan()
 keys.clear();swipeTouch=null;abilityTouch=null
 if(origin)endGrip(true)
 cmd(4);thumbUp()
 wind?.stop();wind=null
}
// 1 is a live round. In the break between rounds the stick and the emotes work.
// ms: when a thumb was there. The simulation uses it to ignore the roll of a thumb that lifts.
function cmd(n,x=0,y=0,ms=0){if(view==='game'&&!paused&&!editing&&running&&(round.mode===1||round.mode===16&&(n===0||n===16)))return input(n,x,y,ms)}
function touchStart(e){
 const id=e.pointerId,el=e.target.closest('#game>button,#stick')
 const pad=el?padIds.indexOf(el.id):-1
 const mouse=e.pointerType==='mouse'
 if(mouse&&e.button!==0&&(editing||pad>=0))return
 if(editing){
  if(pad<0||editingPointer)return
  activePad=pad;placePads()
  const {x,y}=padGeometry()[pad]
  editingPointer={id,dx:x-e.clientX,dy:y-e.clientY};$('#game').setPointerCapture(id)
  return
 }
 if(view!=='game'||!running||paused||round.mode!==1&&round.mode!==16||actors[0].out)return
 if(el&&pad<0||e.target.closest('#spectator,#transport,#tuneTools,#brief,#draft,#pausePanel'))return
 if(round.mode===16&&pad!==0&&(mouse||pad>0||(e.clientX<hudWidth*.5)!==(pads[0][0]<.5)))return
 if(mouse&&pad<0&&!e.target.closest('button,input,select,dialog,a')){
  if(e.button===2){e.preventDefault();cmd(8);return}
  if(e.button===1){e.preventDefault();cmd(status.held<0?14:15);return}
  if(e.button!==0||origin||keys.has('Space'))return
  e.preventDefault()
  if(!lockThrow())return
  $('#game').setPointerCapture(id)
  origin={id,mouse:true,winding:true};cancel=false
  touchMove(e);keyboard()
  return
 }
 if(pad===3){
  if(abilityTouch)return
  if(!(cue.actions&can.ult))cmd(7)
  else{
   abilityTouch={id,x:e.clientX,y:e.clientY,threshold:padGeometry()[3].r*.68,pull:0,tap:true}
   $('#game').setPointerCapture(id)
  }
  return
 }
 // Bind a touch to its displayed action so double-tapping PICK UP cannot
 // immediately drop the ball while the old frame is still on screen.
 if(pad===2){cmd(actors[0].orb?18:status.held<0?14:15);return}
 const x=e.clientX,y=e.clientY
 if(pad===1){
  if(origin||keys.has('Space'))return
  if(!lockThrow(e.timeStamp)){e.preventDefault();return}
  origin={id,x,y,winding:true};cancel=false;aimX=aimY=0;indicateAim()
 }else if(pad===0||localStorage.stick!=='fixed'&&((x<hudWidth*.5)===(pads[0][0]<.5))){
  if(stickTouch||!status.canMove)return
  const pos=localStorage.stick==='fixed'?padGeometry()[0]:{x,y}
  stickTouch={...pos,id};thumbPosition(pos.x,pos.y);$('#stick').classList.add('active');stickMove(e)
 }else if(!swipeTouch&&!status.charging&&!origin&&!actors[0].orb&&((x>=hudWidth*.5)===(pads[0][0]<.5))&&y>hudHeight*.13){
  swipeTouch={id,x,y,time:e.timeStamp}
 }else return
 e.preventDefault();$('#game').setPointerCapture(id)
}
function touchMove(e){
 const id=e.pointerId,x=e.clientX,y=e.clientY
 if(abilityTouch?.id===id){
  const t=abilityTouch,up=t.y-y,side=Math.abs(t.x-x)
  t.pull=up>side*.75?unit(up/t.threshold):0;t.tap=Math.hypot(side,up)<t.threshold
  return
 }
 if(editingPointer?.id===id){
  const a=pads[activePad];a[0]=unit((x+editingPointer.dx)/hudWidth);a[1]=unit((y+editingPointer.dy)/hudHeight);placePads();return
 }
 if(id===stickTouch?.id){stickMove(e);return}
 if(id===origin?.id&&origin.winding){
  if(origin.mouse){
   const r=$('#game').getBoundingClientRect()
   aimX=clamp((x-r.left-r.width/2)*320/r.width,-140,140)
   aimY=clamp((r.bottom-y)*150/r.height,12,150)
   cmd(2,aimX,aimY);indicateAim();return
  }
  aimX=(x-origin.x)*scale720();aimY=(origin.y-y)*scale720()
  const {x:ax,y:ay,r}=padGeometry()[1]
  cancel=soloMode(round.kind)?aimY< -134&&Math.abs(aimX)<57:
    (y>=ay+r+25/scale720()&&Math.abs(x-ax)*scale720()<135&&aimY< -25)||(aimY< -108&&Math.abs(aimX)<130)
  // Once the grip crosses the cancel zone, moving back up must not throw.
  if(cancel){endGrip(true);return}
  cmd(2,aimX,aimY,e.timeStamp)
  indicateAim();return
 }
 if(id===swipeTouch?.id){
  const dt=e.timeStamp-swipeTouch.time,dx=x-swipeTouch.x,dy=swipeTouch.y-y,n=Math.hypot(dx,dy)
  if(dt>245||status.charging||origin){swipeTouch=null;return}
  if(n*scale720()>=Math.max(59,dt*.43)){swipeTouch=null;cmd(5,dx/n,dy/n)}
 }
}
function touchEnd(e){
 if(e.type==='lostpointercapture'&&e.target!==e.currentTarget&&e.currentTarget.hasPointerCapture(e.pointerId))return
 if(e.type==='pointerup')touchMove(e)
 const id=e.pointerId
 if(abilityTouch?.id===id){
  const t=abilityTouch;abilityTouch=null
  if(e.type==='pointerup'){
   if(t.pull>=1||t.tap&&integratedMove(actors[0]))cmd(13)
   else if(t.tap)cmd(7)
  }
 }
 if(editingPointer?.id===id)editingPointer=null
 if(origin?.id===id)endGrip(e.type!=='pointerup',e.timeStamp)
 if(stickTouch?.id===id)thumbUp(e.timeStamp)
 if(swipeTouch?.id===id)swipeTouch=null
}
function keyboard(dt=0){
 const axis=(positive,negative)=>Number(keys.has(positive))-Number(keys.has(negative))
 const x=axis('KeyD','KeyA'),y=axis('KeyW','KeyS'),r=Math.max(1,Math.hypot(x,y))
 if(!stickTouch)cmd(0,origin?.winding||keys.has('Space')&&status.held>=0?x:x/r,y/r)
 const turn=axis('ArrowRight','ArrowLeft'),lift=axis('ArrowUp','ArrowDown')
 if(keys.has('Space')&&(turn||lift)){
  if(soloMode(round.kind)){aimX=turn*90;aimY=lift*90}
  else{
   aimX=clamp(aimX+turn*dt*135,-140,140)
   aimY=clamp(aimY+lift*dt*130,0,150)
  }
  cmd(2,aimX,aimY)
 }
}
const gameKeys=new Set(['KeyW','KeyA','KeyS','KeyD','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyC','KeyQ','KeyR','KeyT','KeyF','KeyG','KeyV','KeyX','KeyE','Escape','KeyP','Tab'])
function keyStart(e){
 const k=e.code
 if($('#momentMenu').open)return
 if(agePrompt.open||e.metaKey||e.ctrlKey||e.altKey||$('#question').open||$('#turn').open)return
 if(emoteStudio){
  if(k==='Escape'&&!e.repeat){e.preventDefault();chooseEmote(1)}
  return
 }
 if(rise){
  if(k==='Escape'&&!e.repeat){e.preventDefault();dismissLevel()}
  return
 }
 if(panel.open||course.open||playerDialog.open)return
 if(heroLesson){
  if(['Escape','Space','KeyR'].includes(k)){
   e.preventDefault()
   if(!e.repeat)lessonControl(k==='Escape'?'back':k==='KeyR'?'again':'play')
  }
  return
 }
 if(showcase){
  if(k==='Escape')hideGallery()
  if(k==='ArrowLeft'||k==='ArrowRight')turnGallery(k==='ArrowLeft'?-1:1)
  return
 }
 if(view==='menu'&&k==='Escape'&&!e.repeat){leaveMenu();return}
 if(view==='setup'&&k==='Escape'&&!e.repeat&&$('#reward').hidden){$('#back').click();return}
 if(view==='game'&&!$('#pausePanel').hidden){
  if(['Escape','KeyP'].includes(k)&&!e.repeat){e.preventDefault();resumeGame()}
  return
 }
 if(view==='game'&&/^Digit[1-3]$/.test(k)&&!$('#draft').hidden){pickPerk(k.at(-1)-1);return}
 if(view==='game'&&k==='Enter'&&!$('#brief').hidden){skipIntro();return}
 if(view==='game'&&reactionFan?.keys&&/^Digit[1-5]$/.test(k)){
  e.preventDefault()
  if(!e.repeat)fanEdge(4+Number(k.at(-1)))
  return
 }
 if(view==='game'&&reactionFan&&k==='Escape'){e.preventDefault();closeFan();return}
 if(view!=='game'||!gameKeys.has(k))return
 if(editing){if(k==='Escape')leavePads(false);return}
 if(round.mode===17){
  if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();filmControl(9,k==='ArrowLeft'?-1:1);return}
  if(e.repeat||!['Escape','Space','Tab','KeyC'].includes(k))return
  e.preventDefault();$({Escape:'#leaveFilm',Space:'#clipPlay',Tab:'#follow',KeyC:'#angle'}[k]).click();return
 }
 e.preventDefault();if(e.repeat)return
 if(k==='Escape'&&origin?.mouse){endGrip(true);return}
 if(k==='Escape'||k==='KeyP'){pauseGame();return}
 if(k==='Tab'){cmd(11,e.shiftKey?-1:1);return}
 if(k==='Space'&&origin)return
 keys.add(k)
 if(k==='Space'){aimX=0;aimY=62;lockThrow()}
 if(k==='KeyX'){cmd(4);keys.delete('Space');origin=null;cancel=false;indicateAim();resumeStick()}
 if(k==='KeyC')cmd(8)
 if(k==='KeyF'&&actors[0].orb)cmd(9)
 if(k===(actors[0].orb?'KeyG':'KeyF')){
  const {x,y,width,height}=$('#emote').getBoundingClientRect()
  openFan(k,x+width/2,y+height/2,true)
 }
 if(k.startsWith('Shift'))cmd(5)
 if(k==='KeyE')cmd(6)
 if(k==='KeyQ')cmd(7)
 if(k==='KeyT')cmd(17,-1)
 if(k==='KeyV')cmd(18)
 if(k==='KeyR')cmd(13)
 keyboard(.025)
}
function keyEnd(e){
 if(!keys.delete(e.code)||view!=='game')return
 if(reactionFan?.keys&&reactionFan.id===e.code)closeFan(true)
 e.preventDefault();if(e.code==='Space'){cmd(3);resumeStick()}keyboard()
}
function bindControls(){
 bindEditing();placePads()
 const game=$('#game')
 game.addEventListener('pointerdown',touchStart)
 game.addEventListener('pointermove',touchMove)
 for(const kind of ['pointerup','pointercancel','lostpointercapture'])game.addEventListener(kind,touchEnd)
 game.oncontextmenu=e=>e.preventDefault()
 window.addEventListener('keydown',keyStart)
 window.addEventListener('keyup',keyEnd)
 window.addEventListener('blur',()=>{if(view==='game'&&!editing)stopInputs()})
 let portrait=innerWidth<innerHeight
 function sizeCourt(){
  const next=innerWidth<innerHeight
  if(!editing&&view==='game'&&next!==portrait)stopInputs()
  portrait=next
  syncCourtSize()
  const style=getComputedStyle(game)
  courtLeft=parseFloat(style.getPropertyValue('--courtLeft'))||0
  courtRight=parseFloat(style.getPropertyValue('--courtRight'))||0
  courtBottom=parseFloat(style.getPropertyValue('--courtBottom'))||0
  placePads()
  if(stickTouch)thumbPosition(stickTouch.x,stickTouch.y)
  if(view==='game'&&paused&&!editing&&loaded&&!portrait){render(0);overlay()}
 }
 sizeCourt()
 window.addEventListener('resize',sizeCourt)
 window.visualViewport?.addEventListener('resize',sizeCourt)
 window.addEventListener('pageshow',sizeCourt)
 $('#brief').onclick=e=>{if(e.target.closest('[data-skip]'))skipIntro()}
 $('#draft').onclick=e=>{const b=e.target.closest('[data-perk]');if(b)pickPerk(+b.dataset.perk)}
 $('#lastWatch').onclick=()=>cmd(11,-1);$('#nextWatch').onclick=()=>cmd(11,1)
 bindFan()
 $('#pause').onclick=pauseGame
 for(const [id,n] of [['leaveFilm',0],['clipPlay',3],['angle',4],['follow',10],['filmSwitch',8]])$('#'+id).onclick=()=>filmControl(n)
 $('#retryFilm').onclick=()=>retryMoment(true)
 $('#filmEarlier').onclick=()=>filmControl(9,-1)
 $('#filmLater').onclick=()=>filmControl(9,1)
 $('#seek').oninput=e=>filmControl(5,e.target.value/1000)
}
window.buzz=id=>{
 if(localStorage.rumble==='no'||!navigator.vibrate||document.hidden)return
 const pulses={1:12,2:25,3:18,10:7,16:10,35:[22,18,22],54:18,56:[14,18,16],58:26,59:[9,18,12]}
 if(pulses[id])navigator.vibrate(pulses[id])
}
