// The runway reuses the actual in-match geometry. Browsing a skin never mutates a save.
let showcase=null
// A preview has its own Java court. Never enter a queue or borrow a progression save.
let heroLesson=null
const theater=document.createElement('section')
theater.id='heroLab'
theater.hidden=true
theater.setAttribute('aria-label',Words.t('Hero demonstration'))
theater.innerHTML=('<canvas aria-hidden="true"></canvas><button type="button" data-lab="back">'+Words.html('BACK')+'</button>')+
 ('<div class="labName"><b></b><strong></strong></div><span class="labLock">'+Words.html('LOCKED PREVIEW')+'</span>')+
 ('<div class="labFooter"><i></i><button data-lab="play">'+Words.html('PAUSE')+'</button><button data-lab="again">'+Words.html('REPLAY')+'</button>')+
 '<div><b></b><span aria-live="polite"></span></div></div>'
document.body.append(theater)
const labCanvas=theater.querySelector('canvas'),brush=labCanvas.getContext('2d')
const labControl=cmd=>theater.querySelector('[data-lab='+cmd+']')
function playLesson(kind,id,ability,skin,gear,level,locked=false){
 if(live.queue||working||view!=='setup'||!loaded)return
 const focus=document.activeElement
 heroLesson={args:[kind,id,ability,skin,gear,level,lessonRules()],paused:reduced.matches,t:0,focus}
 Promise.resolve(loadCourt(0)).catch(()=>{})
 startExample(...heroLesson.args)
 theater.style.setProperty('--tint',kind===1?'var(--gold)':'var(--aqua)')
 theater.querySelector('.labName b').textContent=[Words.t('ABILITY'),Words.t('ULTIMATE'),Words.t('PASSIVE')][kind]
 theater.querySelector('.labLock').hidden=!locked
 theater.querySelector('.labFooter span').textContent=''
 labControl('play').textContent=heroLesson.paused?Words.t('PLAY'):Words.t('PAUSE')
 document.body.classList.add('studying')
 $('#setup').inert=true;theater.hidden=false;labControl('back').focus({preventScroll:true})
 pen.clearRect(0,0,effects.width,effects.height)
}
function fitLesson(kind){
 const {id,skin,move,inspect}=fit,b=playerBook(id)
 const item=kind===0?inspect:move
 playLesson(kind,id,item,skin<0?6+b.boss%3:skin,skin<0?5+b.boss:b.gear,b.level,kind===0&&!catalog('ability',id)[item][3])
}
function closeLesson(){
 if(!heroLesson)return
 const {focus}=heroLesson
 heroLesson=null;startExample(-1,0,0,0,0,1,0);theater.hidden=true
 document.body.classList.remove('studying');$('#setup').inert=false
 actors.length=balls.length=guide.length=0
 cam=null;window.labVP=null
 if(focus?.isConnected)focus.focus({preventScroll:true})
}
function lessonControl(cmd){
 if(!heroLesson)return
 if(cmd==='back')return closeLesson()
 if(cmd==='again'){
  startExample(...heroLesson.args);heroLesson.paused=false;heroLesson.t=0
 }else heroLesson.paused=!heroLesson.paused
 labControl('play').textContent=heroLesson.paused?Words.t('PLAY'):Words.t('PAUSE')
}
theater.onclick=e=>lessonControl(e.target.closest('button')?.dataset.lab||'play')
window.labView=(ex,ey,ez,x,y,z,fov,name,cue,progress,phase)=>{
 if(!heroLesson)return
 heroLesson.eye=[ex,ey,ez];heroLesson.target=[x,y,z];heroLesson.fov=fov
 const label=theater.querySelector('.labName strong'),text=theater.querySelector('.labFooter span')
 if(label.textContent!==cap(name))label.textContent=cap(name)
 if(text.textContent!==cue){
  text.textContent=cue
  theater.querySelector('.labFooter b').textContent=phase?Words.t('ON COURT'):Words.t('HOW TO USE')
 }
 theater.querySelector('i').style.transform='scaleX('+progress+')'
}
function labColor(c){return 'rgba('+(c>>16&255)+','+(c>>8&255)+','+(c&255)+','+(c>>>24)/255+')'}
window.labStroke=(x,y,u,v,color,width,ring)=>{
 brush.beginPath()
 if(ring)brush.arc(x,y,u,0,Math.PI*2)
 else{brush.moveTo(x,y);brush.lineTo(u,v)}
 if(width>0){brush.lineWidth=width;brush.strokeStyle=labColor(color);brush.stroke()}
 else{brush.fillStyle=labColor(color);brush.fill()}
}
window.labBadge=(x,y,name,color)=>{
 const g=brush
 g.save();g.font='17px Sport';g.textBaseline='middle';g.textAlign='center'
 const dx=g.measureText(name).width/2+12
 g.translate(x,y);g.transform(1,0,-.17,1,0,0)
 g.fillStyle='#0a1433';g.fillRect(-dx-3,-15,2*dx+6,30)
 g.fillStyle=labColor(color);g.fillRect(-dx,-12,2*dx,24)
 g.fillStyle='#0a1433';g.fillText(name,0,1);g.restore()
}
function renderLesson(dt,w,h,ratio,pixelsX,pixelsY){
 const d=heroLesson
 if(!d.paused)d.t+=dt*120
 const ticks=Math.floor(d.t);d.t-=ticks
 actors.length=balls.length=guide.length=0
 exampleFrame(ticks,ratio)
 const {eye,target,fov}=d
 vp=M.perspective(M.create(),fov*deg,ratio,.13,132)
 const look=M.lookAt(M.create(),eye,target,[0,0,1])
 M.multiply(vp,vp,look)
 const arena=court
 try{
  court=0
  backdrop(ratio,clamp(look[10],0,1));projection(eye)
  gl.uniform2f(uniform.limits,12,12)
  drawAthletes(Math.hypot(...eye.map((v,i)=>v-target[i]))-3.5,true)
 }finally{court=arena}
 if(labCanvas.width!==pixelsX||labCanvas.height!==pixelsY){
  labCanvas.width=pixelsX;labCanvas.height=pixelsY
 }
 const scale=Math.min(w/1190,h/720),mw=w/scale,mh=h/scale
 brush.setTransform(1,0,0,1,0,0);brush.clearRect(0,0,pixelsX,pixelsY)
 brush.setTransform(pixelsX/mw,0,0,pixelsY/mh,0,pixelsY*(.5-360/mh))
 brush.lineCap='round';window.labVP=vp
 paintExample(mw,mh)
}

const gallery=$('#gallery')
function hideGallery(){
 showcase=null;gallery.hidden=true;gallery.replaceChildren()
 $('#setup').inert=false;document.body.classList.remove('runway')
}
function openGallery(draft=false){
 if(live.active&&!live.account?.inventory)return tip(Words.t('Wait for your online locker to sync.'))
 const h=draft?fit.id:hero,looks=catalog('look',h).filter(r=>r[0]==='skin'),data=playerBook(h)
 const selected=draft?fit.skin:data.skin,on=looks.some(r=>r[1]===selected&&r[3])?selected:0
 showcase={draft,h,looks,on,index:on,gear:data.gear,back:false,showAll:false,shift:0,entered:0}
 $('#setup').inert=true;document.body.classList.add('runway')
 gallery.hidden=false;refreshGallery()
 $('#gallery [data-ui=close]').focus({preventScroll:true})
}
function refreshGallery(){
 const s=showcase,owned=s.looks.filter(r=>r[3])
 s.options=s.showAll?s.looks:owned
 if(!s.options.some(r=>r[1]===s.index))s.index=owned.some(r=>r[1]===s.on)?s.on:0
 const i=s.options.findIndex(r=>r[1]===s.index),n=s.options.length
 s.slots=[s.options[(i+n-1)%n],s.options[i],s.options[(i+1)%n]]
 const [,id,name,has,,price,desc,tone,,original]=s.slots[1],confirm=s.confirm===id
 const reason=s.slots[1][10]
 const other=!has&&(live.active||liveLevel())&&catalog('look',s.h,0,!live.active).some(r=>r[0]==='skin'&&r[1]===id&&r[3])
 const adultOffer=ageBand==='adult'&&!s.draft
 const daily=has&&adultOffer&&s.looks.find(row=>!row[3]&&row[9]>row[5]&&row[5]>0)
 const reset=()=>'<span data-rotation>'+rotationClock().label+'</span>'
 const balance=other?(live.active?Words.t('Owned in Practice only'):Words.t('Owned online only')):confirm?Words.format('For {0} only',heroes[s.h]):original>price?(adultOffer?Words.t('WAS ')+original+' / '+reset():Words.t('Daily pick')):Words.t('Your balance')
 const [perk,ball]=desc.split(/\s+\/\s+/),gems=playerBook(s.h).gems
 gallery.style.setProperty('--dye',rgb(tone))
 if(s.grid){
  gallery.innerHTML=('<div class="runwayBar"><button data-ui="single">'+Words.html('BACK')+'</button><strong>')+heroes[s.h]+(' '+Words.html('/ COMPARE SKINS')+'</strong></div>')+
   '<div class="skinGrid">'+s.looks.map(row=>'<button data-ui="comparePick" data-index="'+row[1]+'" style="--edge:'+rgb(row[7])+'" aria-pressed="'+(row[1]===s.index)+'"><span>'+safe(row[2])+'</span></button>').join('')+'</div>'
  return
 }
 const neighbour=(row,way)=>'<button data-ui="'+way+'" class="sideModel" style="--edge:'+rgb(row[7])+'"><span>'+cap(row[2])+'</span></button>'
 gallery.innerHTML=('<div class="runwayBar"><button data-ui="close">'+Words.html('BACK')+'</button><strong>')+heroes[s.h]+' / '+(live.active?Words.t('ONLINE'):Words.t('PRACTICE'))+'</strong>'+
   '<div><button data-ui="owned" aria-pressed="'+!s.showAll+('">'+Words.html('OWNED')+' ')+owned.length+'</button><button data-ui="all" aria-pressed="'+s.showAll+('">'+Words.html('ALL')+' ')+s.looks.length+('</button><button data-ui="grid">'+Words.html('COMPARE')+'</button></div>')+
   '<button data-ui="turn">'+(s.back?Words.t('FRONT'):Words.t('BACK'))+(' '+Words.html('VIEW')+'</button></div><div class="hangar">')+
   '<div class="rail">'+neighbour(s.slots[0],'prev')+'<h2 aria-live="polite">'+cap(name)+'</h2>'+neighbour(s.slots[2],'next')+'</div>'+
   ('<button class="turner" aria-label="'+Words.html('Previous skin')+'" data-ui="prev">‹</button><button class="turner" aria-label="'+Words.html('Next skin')+'" data-ui="next">›</button></div>')+
   '<div class="samples">'+s.options.map(r=>'<button data-ui="pick" data-index="'+r[1]+'" aria-label="'+safe(r[2])+'" aria-pressed="'+(r[1]===id)+'"></button>').join('')+'</div>'+
   '<div class="skinOffer"><div><strong>'+perk+'</strong><span>'+(id>=27?ball+' / '+s.slots[1][11]:ball?ball+(id>=10?Words.t(' / Casual perk'):''):id===9?Words.t('Mastery ball'):name+Words.t(' ball'))+'</span></div>'+
   (has?'<button class="wearNow" data-ui="equip">'+(s.draft?Words.t('SELECT'):id===s.on?Words.t('EQUIPPED'):Words.t('EQUIP'))+'</button>':
   price?'<button class="wearNow" data-ui="buy">'+(confirm?Words.t('CONFIRM'):Words.t('BUY'))+' '+priceTag(price,true)+'</button>':
   ('<p class="lockedLook"><b>'+Words.html('LOCKED')+'</b>')+reason+'</p>')+
   (daily?('<button data-ui="featured">'+Words.html('PREVIEW /')+' ')+safe(daily[2].toUpperCase())+reset()+'</button>':'<div>'+(has||!price?'<strong>'+heroes[s.h]+'</strong><span>'+(has?Words.t('In your collection'):Words.t('Exclusive reward'))+'</span>':
   priceTag(gems,true)+'<span>'+balance+'</span>')+'</div>')+'</div>'+
   '<output role="status"></output>'
}
function turnGallery(d){
 const s=showcase
 if(!s||working)return
 s.confirm=-1;s.index=s.slots[1+d][1];s.back=false;s.entered=performance.now()
 s.shift=reduced.matches?0:94*d;s.pointer=null
 fx(14,1+d*.04);refreshGallery()
}
gallery.onclick=async e=>{
 const el=e.target.closest('button'),s=showcase
 if(!s||!el||working)return
 const k=el.dataset.ui
 if(k==='close')return hideGallery()
 if(k==='featured'&&ageBand==='adult'&&!s.draft){
  s.looks=catalog('look',s.h).filter(r=>r[0]==='skin')
  const daily=s.looks.find(row=>!row[3]&&row[9]>row[5]&&row[5]>0)
  if(daily){s.index=daily[1];s.showAll=true;s.back=false;s.confirm=-1;s.shift=0}
  return refreshGallery()
 }
 if(k==='grid'||k==='single'||k==='comparePick'){
  s.grid=k==='grid'
  if(k==='comparePick'){s.index=+el.dataset.index;s.showAll=true;s.back=false}
  s.shift=0;return refreshGallery()
 }
 if(k==='buy'){
  const row=s.looks[s.index]
  if(row[3]||!row[5])return
  const current=catalog('look',s.h).filter(r=>r[0]==='skin')
  if(row[8]!==current[s.index][8]){
   s.confirm=-1;s.looks=current;refreshGallery()
   $('#gallery output').textContent=Words.t('New daily picks. Check the updated price.');return
  }
  const missing=row[5]-playerBook(s.h).gems
  if(missing>0){$('#gallery output').textContent=Words.t('Need ')+missing+Words.t(' more diamonds.');moneyWords($('#gallery output'));return}
  if(s.confirm!==s.index){s.confirm=s.index;refreshGallery();return}
  s.confirm=-1;el.disabled=true;el.textContent=Words.t('SAVING')
  const ok=await changeBook('skin',row[8],()=>{},s.h)
  if(showcase!==s)return
  s.looks=catalog('look',s.h).filter(r=>r[0]==='skin');refreshGallery()
  if(ok)fx(15)
  else $('#gallery output').textContent=Words.t('Could not buy. Check your balance and connection.')
  return
 }
 s.confirm=-1
 if(k==='turn')s.back=!s.back
 if(k==='owned'||k==='all'){s.showAll=k==='all';s.back=false}
 if(k==='pick'){s.index=+el.dataset.index;s.back=false}
 if(k==='equip'){
  if(!s.looks[s.index][3])return
  if(s.draft){
   fit.skin=s.index;hideGallery();openSheet('fit');return
  }
  el.disabled=true;el.textContent=Words.t('SAVING')
  const ok=await changeBook('skin',s.index,()=>{},s.h)
  if(showcase!==s)return
  if(ok){fx(15);hideGallery();openSheet('kit')}
  else{refreshGallery();$('#gallery output').textContent=Words.t('Could not save. Reconnect and try again.')}
  return
 }
 s.shift=0;refreshGallery()
}
gallery.addEventListener('pointerdown',e=>{
 const s=showcase
 if(!s||working||!e.target.closest('.hangar')||s.pointer||e.button!==0)return
 s.pointer={id:e.pointerId,x:e.clientX,y:e.clientY,side:e.target.closest('button')?.dataset.ui}
 gallery.setPointerCapture(e.pointerId)
})
function dragAmount(e,t){return (e.clientX-t.x)/Math.min(innerHeight/720,innerWidth/1190)}
gallery.addEventListener('pointermove',e=>{
 const s=showcase
 if(s?.pointer?.id===e.pointerId)s.shift=clamp(.68*dragAmount(e,s.pointer),-112,112)
})
for(const event of ['pointerup','pointercancel','lostpointercapture'])gallery.addEventListener(event,e=>{
 const s=showcase,t=s?.pointer
 if(t?.id!==e.pointerId)return
 s.pointer=null;s.entered=performance.now()
 if(event!=='pointerup')return
 const dx=dragAmount(e,t),dy=Math.abs(e.clientY-t.y)
 if(Math.abs(dx)>63&&Math.abs(e.clientX-t.x)>dy)turnGallery(dx<0?1:-1)
 else if(t.side&&dy<innerHeight*.07)turnGallery(t.side==='next'?1:-1)
})
gallery.addEventListener('keydown',e=>{
 if(e.repeat||!['Space','Enter'].includes(e.code))return
 const side=e.target.dataset.ui
 if(side==='prev'||side==='next'){e.preventDefault();turnGallery(side==='next'?1:-1)}
})
function showroomLights(tint,pattern){
 gl.disable(gl.DEPTH_TEST);gl.useProgram(frameProgram);gl.bindVertexArray(null)
 gl.uniform1f(framed.clock,reduced.matches?1:time*.43)
 gl.uniform1i(framed.pattern,pattern)
 gl.uniform3f(framed.edge,((tint>>16)&255)/515,((tint>>8)&255)/515,(tint&255)/515)
 gl.drawArrays(gl.TRIANGLES,0,3)
}
// Android Stage.fitting uses an orthographic lens so the preview stays the same
// size while switching heroes. The locker uses the normal court camera instead.
function collectionActor(ratio,shop){
 const data=gearPreview,h=data.h,t=frontTime*(h===3?14:h===4?22:18)%48,f=Math.floor(t)
 let x
 if(shop){
  showroomLights(data.tint,1)
  const half=Math.max(720,1190/ratio)/(data.showTrail?134:164),center=data.showTrail?.85:1.45
  vp=M.ortho(M.create(),-half*ratio,half*ratio,-half,half,.1,60)
  const eye=[0,-18,center]
  M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,center],[0,0,1]))
  projection(eye);x=-half*ratio*.558
 }else{
  const eye=[0,-11.34,2.6],lens=49.5*deg
  vp=M.perspective(M.create(),lens,ratio,.13,300)
  M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,-4.2,1.51],[0,0,1]))
  backdrop(ratio,1.09/(7.14*Math.tan(lens/2)));projection(eye)
  x=-6.69*Math.tan(lens/2)*ratio*.424
  feet.fill(0);feet.set([x,-4.65,1,1])
  gl.uniform2f(uniform.limits,court===5?16:12,12)
  drawArena(0,true)
 }
 athlete({...data,x,y:-4.65,z:.016,yaw:.23+.16*Math.sin(time*.86),stride:0,
   f:98+f,g:98+(f+1)%48,w:t-f,displayBall:true},true)
}
function renderGallery(ratio){
 const s=showcase
 showroomLights(s.slots[1][7],s.index>=10?s.index-2:1)
 const half=Math.max(720,1190/ratio)/210
 vp=M.ortho(M.create(),-half*ratio,half*ratio,-half,half,.1,60)
 const eye=[0,-18,1.34]
 M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,1.34],[0,0,1]));projection(eye)
 const t=frontTime*(s.h===3?14:s.h===4?22:18)%48,f=Math.floor(t)
 const shift=s.shift*(s.pointer?1:(1-unit((performance.now()-s.entered)/210))**2)
 if(s.grid){
  for(const row of s.looks){
   const i=row[1]
   athlete({h:s.h,skin:i,grade:[Words.t('Chrome'),Words.t('Gold'),Words.t('Prism')].indexOf(row[11]),gear:s.gear,x:(i%8-3.5)*132/105,y:-4.65,z:1.34+(360-195-Math.floor(i/8)*149)/105,yaw:0,runwayScale:.265,
    stride:0,f:98+f,g:98+(f+1)%48,w:t-f,displayBall:true},true)
  }
  return
 }
 $('.rail').style.setProperty('--offset',shift)
 s.slots.forEach((row,i)=>{
  const side=i-1,yaw=side?-.12*side:(s.back?Math.PI:0)-.11+.12*Math.sin(time*.86)+shift*.004
  athlete({h:s.h,skin:row[1],grade:[Words.t('Chrome'),Words.t('Gold'),Words.t('Prism')].indexOf(row[11]),gear:s.gear,x:(365*side+shift)/105,y:-4.65,z:side?.44:0,yaw,runwayScale:side?.68:1,
    stride:0,f:98+f,g:98+(f+1)%48,w:t-f,displayBall:true},true)
 })
}


// Same 188:207 animated window and player intro rig used for the lineup.
let trialFrame=-1
function identityActor(w,h){
 const n=trialFrame>=0?trialFrame:bookData.frame,color=parseInt(frameTints[n].slice(1),16)
 gl.disable(gl.DEPTH_TEST);gl.useProgram(frameProgram);gl.bindVertexArray(null)
 gl.uniform1f(framed.clock,time);gl.uniform1i(framed.pattern,n)
 gl.uniform3f(framed.edge,(color>>16)/255,((color>>8)&255)/255,(color&255)/255)
 gl.drawArrays(gl.TRIANGLES,0,3)
 const surface=$('#identityTrim')
 if(surface){
  const ctx=surface.getContext('2d')
  ctx.clearRect(0,0,456,470);drawTrim(n,228,460,2,ctx)
 }
 const k=207/122,eye=[0,-18,0]
 vp=M.ortho(M.create(),-k*w/h,k*w/h,-k,k,.1,60)
 M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,0],[0,0,1]))
 projection(eye)
 const t=57+40*(.5-.5*Math.cos(frontTime*1.7)),f=Math.floor(t)
 athlete({...gearPreview,h:hero,x:0,y:0,z:.05-k,side:1,f,g:Math.min(f+1,97),w:t-f,stride:0,yaw:.12,intro:true},true)
}
const medalColors=['#71e8ff','#ff96ce','#ffcb4b','#77e9b9','#ff9062','#adacff','#ffe7ac','#ff75bd']
function medalMark(won,id=0){
 return '<svg viewBox="0 0 62 72" aria-hidden="true"><path fill="currentColor" d="M13 39h36l4 28-16-7-6 10-6-10-17 7Z"/>'+
  '<circle cx="31" cy="28" r="23" fill="#101935" stroke="currentColor" stroke-width="4"/>'+
  '<g transform="translate(17 14) scale(1.16)" fill="currentColor" style="color:'+(won?'#ffdb39':'inherit')+'">'+careerIcons[id%6]+'</g>'+
  (won?'<path fill="#fff" d="m54 0 2 5 6 2-6 2-2 5-2-5-5-2 5-2Z"/>':'')+'</svg>'
}
function profileSummary(b){
 const account=live.active?live.account:null,cups=account?.trophies??b.cups
 const rank=rankFor(cups),[label,min,next]=catalog('climb',0,cups,false)[0]
 const games=account?.matches??b.games,wins=account?.wins??b.wins
 const rate=games?Math.round(100*wins/games)+'%':'--'
 return '<div class="profileSummary" style="--rank:'+rank.tint+'">'+rank.art+
  '<div><strong>'+safe(label)+'</strong><span>'+cups+' / '+next+'</span>'+tinyBar(cups-min,Math.max(1,next-min))+'</div>'+
  [[games,Words.t('GAMES')],[rate,Words.t('WIN RATE')],[b.streak,Words.t('STREAK')]].map(([n,stat])=>'<div><b>'+n+'</b>'+stat+'</div>').join('')+'</div>'
}
function showcaseSlot(packed,slot){
 const id=((packed>>>(slot*5))&31)-1
 return id<24?id:-1
}
function showcaseIds(packed){
 return [0,1,2].map(slot=>showcaseSlot(packed,slot)).filter(id=>id>=0)
}
function medalPins(packed,medals,selected=-1){
 const rare=packed?[]:catalog('rarest')
 const controls=[0,1,2].map(slot=>{
  const id=packed?showcaseSlot(packed,slot):rare[slot]?.[0]??-1
  const pick=selected===slot
  const label=pick?(packed&&id>=0?Words.t('CLEAR'):Words.t('PICK MEDAL')):id<0?Words.t('+ PIN ')+(slot+1):
   '<span class="topMedal" style="--ribbon:'+medalColors[id%8]+'">'+medalMark(true,id)+safe(medals[id][1])+'</span>'
  return button('pinSlot',slot,label,pick)
 }).join('')
 return (selected<0?('<strong>'+Words.html('SHOWCASE')+'</strong>'):button('pinSlot',-1,Words.t('CANCEL')))+controls
}
function pinNote(packed){
 return (!packed&&catalog('rarest').length?Words.t('Showing rarest. '):'')+Words.t('Tap a showcase slot to pin a medal.')
}
function selectPinSlot(slot){
 const rail=$('.rareShowcase'),[[packed]]=catalog('showcase')
 const current=rail.querySelector('[aria-pressed=true]')
 if(current&&slot===+current.dataset.id){
  if(showcaseSlot(packed,slot)>=0)return saveMedalPin(slot,-1)
  slot=-1
 }
 rail.innerHTML=medalPins(packed,catalog('achievements'),slot)
 $('#medalNote').textContent=slot<0?pinNote(packed):Words.t('Pick an earned medal for slot ')+(slot+1)+'.'
 rail.querySelector('[data-id="'+Math.max(0,slot)+'"]').focus({preventScroll:true})
}
function saveMedalPin(slot,id){
 const [[packed,earned]]=catalog('showcase'),note=$('#medalNote')
 if(id>=0&&!(earned&(1<<id))){
  note.textContent=Words.t('Earn this medal first. ')+catalog('achievements')[id][4].split(' / ')[0]
  return
 }
 if(showcaseIds(packed).includes(id)){
  note.textContent=Words.t('Already pinned. Pick a different medal.')
  return
 }
 const top=$('.profileScroll').scrollTop
 return changeBook('showcase',slot*32+id+1,()=>{
  openSheet()
  const panel=$('.profileScroll')
  if(panel)panel.scrollTop=top
  $('.rareShowcase [data-id="'+slot+'"]')?.focus({preventScroll:true})
 })
}
function trophyCase(b){
 const [[packed,mask]]=catalog('showcase')
 const medals=catalog('achievements'),total=medals.filter(([id])=>mask&(1<<id)).length
 // Show the first-match milestones before the long-term Legends.
 const ordered=medals.slice(12).concat(medals.slice(0,12))
 return ('<section class="profileScroll" aria-label="'+Words.html('Career and medals')+'" tabindex="0">')+profileSummary(b)+
  ('<div class="caseTitle">'+Words.html('TROPHY CASE')+' <button type="button" class="jumpLegends">'+Words.html('LEGENDS')+'</button><strong>')+total+' / '+medals.length+(' '+Words.html('EARNED')+'</strong></div>')+
  '<div class="medals">'+ordered.map(([id,name,n,max])=>{
  const earned=!!(mask&(1<<id)),pin=[0,1,2].find(s=>showcaseSlot(packed,s)===id)
  return button('medal',id,'<span style="--ribbon:'+medalColors[id%8]+'">'+medalMark(earned,id)+'<b>'+safe(name)+'</b>'+
    '<small>'+(pin!=null?Words.t('PIN ')+(pin+1):earned?b.title===name?Words.t('Current title'):Words.t('Earned'):n+' / '+max)+'</small>'+tinyBar(n,max)+'</span>',earned)
 }).join('')+'</div></section>'+
  ('<div class="rareShowcase" role="group" aria-label="'+Words.html('Showcase')+'">')+medalPins(packed,medals)+'</div>'+
  '<p id="medalNote" role="status">'+pinNote(packed)+'</p>'
}
const careerIcons=[
 '<path d="m12 1 3.3 7 7.7 1-5.5 5.2 1.4 7.7-6.9-3.7L5.1 22l1.4-7.8L1 9l7.7-1Z"/>',
 '<path d="M6 2h12v5c0 5-2 7-5 8v4h5v3H6v-3h5v-4c-3-1-5-3-5-8Z"/><path d="M6 5H2q0 8 7 8m9-8h4q0 8-7 8" fill="none" stroke="currentColor" stroke-width="2"/>',
 '<path d="M3 13 12 1l9 12h-5v9H8v-9Z"/>',
 '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="12" r="4"/>',
 '<path d="M2 11a10 10 0 0020 0" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="8" r="6"/>',
 '<path d="m4 4 16 16m0-16L4 20" stroke="currentColor" stroke-width="4"/>'
]
function recordBoard(wins,games,rows){
 const rate=games?Math.max(0,Math.min(100,Math.round(wins/games*100))):0
 return '<div class="recordBoard"><div><b style="--win:'+rate+'%"><strong>'+(games?rate+'%':'--')+('</strong>'+Words.html('WIN RATE')+'</b>')+Number(games)+(' '+Words.html('GAMES')+'</div>')+
 rows.map(([key,n],i)=>'<div><svg viewBox="0 0 24 24" aria-hidden="true">'+careerIcons[i]+'</svg><strong>'+Number(n||0)+'</strong>'+key+'</div>').join('')+'</div>'
}
function heroRecord(roster){
 const counts=roster.map(b=>b.winsAs),most=Math.max(1,...counts)
 return ('<div class="heroRecord"><strong>'+Words.html('WINS BY HERO')+'</strong>')+counts.map((n,i)=>
  '<div style="--tint:'+medalColors[i]+';--wins:'+100*n/most+'%" aria-label="'+heroes[i]+' '+n+' wins"><i class="headshot" data-portrait="'+i+'"></i>'+n+(n>=1000?'+':'')+'</div>').join('')+'</div>'
}
function heroProgress(roster){
 return ('<div class="rosterXP"><strong>'+Words.html('HERO PROGRESS')+'</strong>')+roster.map(({level,xp,xpTarget},i)=>
  '<div class="heroXP" style="--tint:'+colors[i]+'">'+localHead(i)+'<b>'+heroes[i]+'</b>'+
  ('<span>'+Words.html('LV')+' ')+level+' &nbsp; '+(xpTarget?xp+' / '+xpTarget+Words.t(' XP'):'MAX')+'</span>'+
  (xpTarget?tinyBar(xp,xpTarget):tinyBar(1,1))+'</div>').join('')+'</div>'
}
function standingSheet(b){
 const roster=heroes.map((_,i)=>playerBook(i))
 const p=live.active?live.account:null,cups=p?.trophies??b.cups
 const rank=rankFor(cups),[label,min,next,promotion]=catalog('climb',0,cups,false)[0]
 const wins=p?.wins??b.wins,games=p?.matches??b.games
 return ('<section class="profileScroll careerStats" aria-label="'+Words.html('Career and hero progress')+'" tabindex="0">')+
  '<div class="rankStats" style="--rank:'+rank.tint+'">'+rank.art+'<div><b>'+safe(label)+'</b>'+(p?Words.t('Season ')+p.season:Words.t('Practice standings'))+' &nbsp; / &nbsp; '+cups+' trophies</div></div>'+
  '<div class="promotion">'+tinyBar(cups-min,next-min)+(next-cups)+Words.t(' trophies to ')+safe(promotion)+'</div>'+
  recordBoard(wins,games,[[Words.t('WINS'),wins],[Words.t('BEST'),p?.peak??b.best],[Words.t('STREAK'),b.streak],[Words.t('HITS'),b.hits],[Words.t('CATCHES'),b.catches],[Words.t('FALLS'),b.falls]])+
  helper(games?(b.hits/games).toFixed(1)+Words.t(' hits per match \u00a0 / \u00a0 ')+(b.catches/games).toFixed(1)+Words.t(' catches per match'):Words.t('Play your first match to start your record.'))+heroRecord(roster)+heroProgress(roster)+'</section>'
}
function frameSheet(b,id){
 const frames=catalog('look').filter(r=>r[0]==='frame')
 const [,,,has,worn,cost,goal]=frames[id],missing=cost-b.coins
 return '<div class="frames">'+frames.map(([,n,label,own,on,price,task])=>
  button('previewFrame',n,'<span style="--frame:'+frameTints[n]+'">'+cap(label)+'<small>'+(on?Words.t('Equipped'):own?Words.t('Owned'):price?priceTag(price):safe(task))+'</small></span>',id===n)).join('')+'</div>'+
  button('frame',id,worn?Words.t('EQUIPPED'):has?Words.t('EQUIP'):!cost?safe(goal):missing>0?Words.t('PRICE ')+priceTag(cost):Words.t('BUY AND EQUIP ')+priceTag(cost),false,worn||!has&&(!cost||missing>0),'primary')+
  helper(Words.t('Choose a frame to preview it on your player card.'))
}
const faceGoals=[-1,13,16,18,17,19,21],lobbyGoals=[-1,14,20]
function earnedStyle(id,medals){
 return id===-1||!!medals[id]&&medals[id][2]>=medals[id][3]
}
function applyTheme(){
 const n=+localStorage.lobbyTheme
 document.body.dataset.lobby=n>0&&n<3&&earnedStyle(lobbyGoals[n],catalog('achievements'))?String(n):'0'
}
function localHead(n){return '<span class="headshot" style="--tint:'+colors[n]+'" data-portrait="'+n+'"></span>'}
function personalCrest(b){
 const face=Number(localStorage.ballFace??-1)
 if(face===-2&&/^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(localStorage.localPortrait))
  return '<img alt="" src="'+localStorage.localPortrait+'">'
 if(face>=0&&face<7&&earnedStyle(faceGoals[face],catalog('achievements')))return localHead(face)
 return rankFor(b.cups).art
}
function editIdentity(){
 let picker=$('#identityPicker')
 if(!picker){picker=document.createElement('dialog');picker.id='identityPicker';document.body.append(picker)}
 const medals=catalog('achievements')
 function show(){
  const face=+(localStorage.ballFace??-1),theme=+localStorage.lobbyTheme||0
  picker.innerHTML='<header><i>'+personalCrest(playerBook())+('</i>'+Words.html('ON THIS DEVICE')+'<button id="choosePhoto">'+Words.html('CHOOSE PHOTO')+'</button><input hidden type="file" accept="image/*"><button id="clearPhoto">')+(localStorage.localPortrait?Words.t('REMOVE PHOTO'):Words.t('USE RANK'))+'</button></header>'+
   '<section>'+faceGoals.map((id,i)=>'<button aria-pressed="'+(face===i)+'">'+localHead(i)+(earnedStyle(id,medals)?heroes[i]:Words.t('LOCKED'))+'</button>').join('')+'</section>'+
   ('<strong>'+Words.html('LOBBY BACKGROUND')+'</strong><footer>')+lobbyGoals.map((id,i)=>'<button aria-pressed="'+(theme===i)+'">'+[Words.t('CLASSIC'),Words.t('SUNSET'),Words.t('NEON')][i]+(earnedStyle(id,medals)?'':Words.t(' / LOCKED'))+'</button>').join('')+'</footer>'+
   ('<p role="status">'+Words.html('Tap a locked item to see its goal.')+'</p><button id="identityDone">'+Words.html('DONE')+'</button>')
  const input=picker.querySelector('input'),note=picker.querySelector('p')
  $('#choosePhoto').onclick=()=>input.click()
  input.onchange=async()=>{
   let image
   try{
    const file=input.files[0]
    if(!file)return
    if(file.size>16000000||!file.type.startsWith('image/'))throw Error()
    image=await createImageBitmap(file)
    const canvas=document.createElement('canvas'),s=Math.min(image.width,image.height)
    canvas.width=canvas.height=192
    canvas.getContext('2d').drawImage(image,(image.width-s)/2,(image.height-s)/2,s,s,0,0,192,192)
    if(!picker.open||!input.isConnected)return
    localStorage.localPortrait=canvas.toDataURL('image/png');localStorage.ballFace=-2;show()
   }catch{note.textContent=Words.t('Choose another image under 16 MB.')}finally{image?.close()}
  }
  $('#clearPhoto').onclick=()=>{localStorage.removeItem('localPortrait');localStorage.ballFace=-1;show()}
  for(const [group,goals,key] of [['section',faceGoals,'ballFace'],['footer',lobbyGoals,'lobbyTheme']]){
   picker.querySelectorAll(group+' button').forEach((btn,i)=>btn.onclick=()=>{
    const id=goals[i]
    if(!earnedStyle(id,medals)){note.textContent=medals[id][4].split(' / ')[0];return}
    if(key==='ballFace'&&live.active)changeBook('portrait',i+1,()=>{})
    localStorage[key]=i;show()
   })
  }
  $('#identityDone').onclick=()=>picker.close()
  mountPortraits(picker);applyTheme()
 }
 show();picker.onclose=()=>{openSheet('profile');homeWallet()};picker.showModal()
}
$('#sheet').addEventListener('click',e=>{
 if(!e.target.closest('.jumpLegends'))return
 const first=$('.profileScroll [data-do=medal][data-id="0"]')
 first?.scrollIntoView({block:'start'})
 first?.focus({preventScroll:true})
})
function profileSheet(b){
 const p=live.active?live.account:null
 const tabs=[['achievements',Words.t('ACHIEVEMENTS')],['overview',Words.t('STATS')],['frame',Words.t('FRAMES')],['title',Words.t('TITLES')]]
 if(!p)tabs.push(['rivals',Words.t('RIVALS')])
 const [favorite,rival,mate,banner]=catalog('rivals')[0]
 if(!tabs.some(v=>v[0]===profileTab))profileTab='achievements'
 if(profileTab!=='frame')trialFrame=-1
 const id=trialFrame<0?b.frame:trialFrame
 const peak=rankFor(b.best)
 $('#stage').style.setProperty('--cardEdge',peak.tint)
 const left='<canvas id="identityTrim" aria-hidden="true" width="456" height="470"></canvas><div class="identity" style="--frame:'+frameTints[id]+';--banner:'+(p?'#101835':frameTints[banner])+'"><strong>'+heroes[hero]+Words.t(' \u00a0 / \u00a0 LV ')+b.level+'</strong>'+
  '<span class="bestTrim" style="--best:'+peak.tint+('">'+Words.html('BEST /')+' ')+cap(peak.name)+'</span><div class="namePlate">'+(live.familyId?'<b>'+safe(p?.name||playerName())+'</b>':button('editName',0,'<b>'+safe(p?.name||playerName())+('</b><span>'+Words.html('EDIT')+'</span>')))+'</div>'+
  '<b>'+safe(b.title)+'</b><strong>'+(p?.wins??b.wins)+Words.t(' WINS \u00a0 / \u00a0 BEST STREAK ')+b.record+'</strong>'+
  '<div class="identityButtons">'+button('lastMatch',0,Words.t('HISTORY'))+button('personalize',0,Words.t('PERSONALIZE'))+(!p?button('banner',0,Words.t('BANNER')):'')+(live.user?button('logout',0,Words.t('SWITCH ACCOUNT')):accountAllowed()?button('entry',0,Words.t('SIGN IN')):'')+'</div><div class="myFace">'+personalCrest(b)+'</div>'+'</div>'
 const row='<div class="playerTabs">'+tabs.map(([key,label])=>button('profileTab',key,label,key===profileTab)).join('')+'</div>'
 const body=profileTab==='overview'?standingSheet(b):profileTab==='achievements'?trophyCase(b):profileTab==='frame'?frameSheet(b,id):
  profileTab==='title'?clothesList('title',catalog('look')):
  heading(Words.t('World'),'rivals')+helper(Words.t('Favorite  ')+safe(favorite)+Words.t(' \u00a0 / \u00a0 Archenemy  ')+safe(rival)+Words.t(' \u00a0 / \u00a0 Best teammate  ')+safe(mate))+
  '<div class="rivals">'+catalog('courses').map(([n,,,,boss,,own])=>button('rival',n,boss,n===b.boss,false,own?'known':'')).join('')+'</div>'+helper(Words.t('Beat a world boss to unlock that rival.'))
 return left+row+body
}


// Keep preview state separate from the party roster and the equipped match hero.
let marketHero=0,marketIndex=3,shopToken=''
const departments=[['shelf',Words.t('DAILY DROPS')],['shop',Words.t('ESSENTIALS')],['ability',Words.t('ABILITIES')]]
function resetMarket(){browseMarket('shelf',hero)}
function browseMarket(key,h){
 shopMode=key;marketHero=h;marketIndex=key==='shelf'?3:key==='shop'?0:playerBook(h).move
 shopToken=''
}
function offerings(){
 return catalog('storeFront',marketHero,departments.findIndex(([k])=>k===shopMode)).map(
  ([idx,name,type,id,cost,gems,owned,equipped,tint,detail,equip,free,caption,cmd,delay])=>({
   idx,name,type,id,cost,gems,owned,equipped,tint:rgb(tint),detail,equip,free,caption,cmd,delay,
   token:[marketHero,cmd,idx,cost,+owned,+free].join('-')
  }))
}
// The shelf really rotates every day. A changed quote always needs a new tap.
let marketMinute=0,marketLastSync=-1
function rotationClock(){
 const online=live.active,now=Date.now()+(online?live.delta||0:0)
 const date=new Date(now),offset=online?0:-date.getTimezoneOffset()
 const today=Math.floor((now+offset*60000)/86400000)
 const next=online?(today+1)*86400000:new Date(date.getFullYear(),date.getMonth(),date.getDate()+1).getTime()
 const seconds=Math.max(1,Math.ceil((next-now)/1000))
 return {today,label:Words.t('FREE RESET   ')+[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':')}
}
function tickShelf(t){
 if(t<marketMinute||working||awardActive||rise||showcase||$('#question').open)return
 marketMinute=t+1000
 const clock=$('#refreshShelf')
 if(!clock)return
 const {today,label}=rotationClock()
 if(clock.dataset.day===String(today)){
  if(clock.textContent!==label)clock.textContent=label
  return
 }
 if(!live.active){shopToken='';openSheet();return}
 if(marketLastSync!==today&&!live.busy&&fresh()){
  marketLastSync=today;shopToken=''
  liveAction('sync',0).then(()=>{if(view==='setup'&&tab==='store')openSheet()}).catch(()=>tip(Words.t('Reopen the shop to refresh.')))
 }
}
function storeSheet(){
 const h=marketHero,b=playerBook(h),items=offerings(),q=items[marketIndex]
 const selecting=shopToken===q.token
 const money=q.gems?b.gems:b.coins,exchange=q.type<=2,ability=q.type===6
 const shortage=!q.owned&&!q.free&&q.cost>money
 const heroName=heroes[h]
 Object.assign(gearPreview,{h,skin:q.type===3||q.type===5?q.id:b.skin,gear:q.type===9?q.id:b.gear,trail:q.type===8?q.id:b.trail})
 gearPreview.showTrail=q.type===8
 gearPreview.tint=catalog('look',h).find(r=>r[0]==='skin'&&r[1]===gearPreview.skin)?.[7]??0x92cdff
 const left='<div class="fittingRoom" style="--swatch:'+q.tint+';--player:'+colors[h]+'"><div>'+heroName+('<small>'+Words.html('LV')+' ')+b.level+'</small></div>'+
  (q.type===8?trailPreview(q.id):'')+'<strong>'+cap(q.name)+'</strong><div class="audition">'+heroes.map((name,n)=>
  button('shopHero',n,'<span class="headshot" style="--tint:'+colors[n]+'" data-portrait="'+n+'"></span><span class="heroHandle">'+name+'</span>',h===n)).join('')+'</div></div>'
 const tabs=selectors(departments,shopMode)
 let summary
 if(ability){
  const drills=catalog('training',h),ult=drills[7]
  summary='<div class="moveRow">'+items.map(({id,equipped,name,tint})=>button('shopCard',id,'<i style="--ink:'+tint+'">'+symbol(name)+'</i>'+name,id===marketIndex,false,equipped?'wearing':'')).join('')+'</div>'+
   '<div class="activeInfo" style="--swatch:'+q.tint+'"><strong>'+q.name+'</strong><div>'+safe(q.detail)+'</div><small>'+q.caption+' &nbsp; / &nbsp; '+q.delay+'</small></div>'+
   '<div class="ultDrill"><span>'+ult[1]+' &nbsp; / &nbsp; '+ult[5]+'</span>'+drillButton(h,7)+'</div>'
 }else{
  summary='<div class="offerings">'+items.map((p,i)=>button('shopCard',i,
    '<span style="--swatch:'+p.tint+'">'+inventoryArt(p.type<=2?0:p.type,p.id,p.gems)+'<b'+(p.type<=2?' class="gainAmount" aria-label="'+safe(p.name)+'"':'')+'>'+safe(p.type<=2?p.name.split(' ')[0]:p.name)+'</b>'+
    '<small>'+(p.type<=2?Words.t('EXCHANGE'):shopMode==='shelf'&&i===3&&!p.owned?Words.t('SAVE 5 diamonds'):cap(p.caption))+'</small>'+(p.owned?'<strong>'+(p.equipped?Words.t('EQUIPPED'):Words.t('OWNED'))+'</strong>':priceTag(p.cost,p.gems))+'</span>',marketIndex===i)).join('')+'</div>'+
    '<p class="listingCopy">'+safe(q.detail)+'</p>'
 }
 const action=q.equipped?Words.t('EQUIPPED'):q.owned?Words.t('EQUIP FOR ')+heroName:q.free?selecting?Words.t('CONFIRM FREE PICK'):Words.t('USE FREE PICK'):
    (shortage?Words.t('PRICE'):selecting?exchange?Words.t('CONFIRM EXCHANGE'):Words.t('CONFIRM FOR ')+heroName:
    exchange?Words.t('EXCHANGE'):ability?Words.t('UNLOCK AND EQUIP'):Words.t('BUY FOR ')+heroName)+' '+priceTag(q.cost,q.gems)
 const note=selecting?(exchange?q.detail:q.name+Words.t(' for ')+heroName+'.')+Words.t(' Tap confirm to finish.'):shortage?
   q.gems?Words.t('Earn diamonds in bags and achievements.'):Words.t('Earn Gold in matches and bags.'):ability?
   Words.t('Abilities unlock separately for each hero.'):shopMode==='shelf'?marketIndex===3&&!q.owned?Words.t('Save 5 diamonds today'):Words.t('Tap an item to try it on'):Words.t('Outfits and gear belong to the selected hero.')
 const refresh=shopMode==='shelf'?'<time id="refreshShelf" data-day="'+catalog('shelfDay',h)[0][0]+'">'+rotationClock().label+'</time> &nbsp; / &nbsp; ':''
 const buy=button('buyItem',q.token,action,false,shortage||q.equipped,'primary')
 if(ability&&q.owned)return left+tabs+summary+strip(buy+drillButton(h,q.id))+helper(catalog('training',h)[q.id][5])
 if(refresh){
  const [,quote,cost,taken,amount,slot]=catalog('shelfDay',h)[0]
  const reset=button('refreshShop',quote,(shopToken==='refresh-'+quote?Words.t('CONFIRM'):Words.t('REFRESH'))+' '+priceTag(cost,true),false,b.gems<cost)
  const gift=button('dailyGift',slot,taken?Words.t('DAILY REWARD COLLECTED'):symbol('gift')+('<strong>'+Words.html('CLAIM DAILY GIFT')+'</strong>')+rewardTag(amount),false,!!taken)
  return left+tabs+summary+strip(buy+reset)+gift+helper(refresh+(shopToken==='refresh-'+quote?Words.t('Replace daily offers for all heroes?'):safe(note)))
 }
 return left+tabs+summary+buy+helper(safe(note))
}
async function buyListing(token){
 const q=offerings()[marketIndex],who=marketHero
 if(!q||token!==q.token){shopToken='';openSheet();tip(Words.t('Selection changed. Check the current price.'));return}
 if(q.equipped)return
 if(!q.owned&&shopToken!==token){shopToken=token;return openSheet()}
 shopToken=''
 const ok=await changeBook(q.owned?q.equip:q.cmd,q.owned?q.id:q.idx,()=>{},who)
 if(!ok||view!=='setup'||tab!=='store')return
 openSheet()
 if(!q.owned&&q.type>2){fx(15);showPurchased(q.type,q.id,q.name,q.equip,who)}
 else {fx(14);tip(q.name+(q.type<=2?Words.t(' added.'):Words.t(' equipped on ')+heroes[who]+'.'))}
}
