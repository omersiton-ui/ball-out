// The runway reuses the actual in-match geometry. Browsing a skin never mutates a save.
let showcase=null
// A preview has its own Java court. Never enter a queue or borrow a progression save.
let heroLesson=null
const theater=document.createElement('section')
theater.id='heroLab'
theater.hidden=true
theater.setAttribute('aria-label',Words.t('Hero demonstration'))
theater.innerHTML=('<canvas aria-hidden="true"></canvas><button type="button" data-lab="back">'+Words.html('BACK')+'</button>')+
 ('<div class="labName"><b></b><strong></strong></div>')+
 ('<div class="labFooter"><i></i><button data-lab="play">'+Words.html('PAUSE')+'</button><button data-lab="again">'+Words.html('REPLAY')+'</button>')+
 '<div><b></b><span aria-live="polite"></span></div></div>'
document.body.append(theater)
const labCanvas=theater.querySelector('canvas'),brush=labCanvas.getContext('2d')
const labControl=cmd=>theater.querySelector('[data-lab='+cmd+']')
// kind 4 shows one move of PLAYSTYLE, the rest belongs to the hero.
function playLesson(kind,id,skin,gear,level,tech=id){
 if(live.queue||working||view!=='setup'||!loaded)return
 const focus=document.activeElement
 heroLesson={args:[kind,id,tech,skin,gear,level,lessonRules()],paused:reduced.matches,t:0,focus}
 Promise.resolve(loadCourt(0)).catch(()=>{})
 startExample(...heroLesson.args)
 theater.style.setProperty('--tint',kind===1?'var(--gold)':'var(--aqua)')
 theater.querySelector('.labName b').textContent=[Words.t('ABILITY'),Words.t('ULTIMATE'),Words.t('ALWAYS ON'),Words.t('AS A BALL'),Words.t('PLAYSTYLE')][kind]
 theater.querySelector('.labFooter span').textContent=''
 labControl('play').textContent=heroLesson.paused?Words.t('PLAY'):Words.t('PAUSE')
 document.body.classList.add('studying')
 $('#setup').inert=true;theater.hidden=false;labControl('back').focus({preventScroll:true})
 pen.clearRect(0,0,effects.width,effects.height)
}
function fitLesson(kind,tech){
 const {id,skin}=fit,b=playerBook(id)
 playLesson(kind,id,skin<0?6+b.boss%3:skin,skin<0?5+b.boss:b.gear,b.level,tech)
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
window.labView=(ex,ey,ez,x,y,z,fov,name,cue,progress,head)=>{
 if(!heroLesson)return
 heroLesson.eye=[ex,ey,ez];heroLesson.target=[x,y,z];heroLesson.fov=fov
 const label=theater.querySelector('.labName strong'),text=theater.querySelector('.labFooter span'),part=theater.querySelector('.labFooter b')
 if(label.textContent!==cap(name))label.textContent=cap(name)
 if(text.textContent!==cue)text.textContent=cue
 if(part.textContent!==head)part.textContent=head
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
 const k=Math.max(1,11.5/(17*Math.min(innerWidth/1190,innerHeight/720))) // on a small phone the plate grows, so that its letters stay readable
 g.translate(x,y);g.scale(k,k);g.transform(1,0,-.17,1,0,0)
 g.fillStyle='#0a1433';g.fillRect(-dx-3,-15,2*dx+6,30)
 g.fillStyle=labColor(color);g.fillRect(-dx,-12,2*dx,24)
 g.fillStyle='#0a1433';g.fillText(name,0,1);g.restore()
}
function renderLesson(dt,w,h,ratio,pixelsX,pixelsY){
 const d=heroLesson
 if(!d.paused)d.t+=dt*120
 const ticks=Math.floor(d.t);d.t-=ticks
 actors.length=balls.length=guide.length=0
 exampleFrame(ticks,ratio);growOn(dt)
 const {eye,target,fov}=d
 vp=M.perspective(M.create(),fov*deg,ratio,.13,132)
 const look=M.lookAt(M.create(),eye,target,[0,0,1])
 M.multiply(vp,vp,look)
 const arena=court
 try{
  court=0
  backdrop(ratio,clamp(look[10],0,1));projection(eye)
  tell('limits',12,12)
  drawAthletes(Math.hypot(...eye.map((v,i)=>v-target[i]))-3.5,true)
  if(!FX.program)fxInit()
  FX.n=0;fxAxes(d);paintOrbs(true,time,...eye);fxRings(eye);paintOrbs(false,time,...eye);fxFlush();fxOver(eye)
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
function openGallery(draft=false,show=-1){
 if(live.active&&!live.account?.inventory)return tip(Words.t('Your things are still loading. Try again soon.'))
 const h=draft?fit.id:hero,looks=catalog('look',h).filter(r=>r[0]==='skin'),data=playerBook(h)
 const selected=draft?fit.skin:data.skin,on=looks.some(r=>r[1]===selected&&r[3])?selected:0
 const index=looks.some(r=>r[1]===show)?show:on
 showcase={draft,h,looks,on,index,gear:data.gear,back:false,showAll:!draft,shift:0,entered:0}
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
 const [,rare,tint]=catalog('tiers')[s.slots[1][13]]||[],reason=s.slots[1][10],bags=!has&&!price&&rare&&!s.draft // most skins of one hero only come from bags
 const other=!has&&(live.active||liveLevel())&&catalog('look',s.h,0,!live.active).some(r=>r[0]==='skin'&&r[1]===id&&r[3])
 const adultOffer=ageBand==='adult'&&!s.draft
 const daily=has&&adultOffer&&s.looks.find(row=>!row[3]&&row[9]>row[5]&&row[5]>0)
 const reset=()=>'<span data-rotation>'+rotationClock().label+'</span>'
 const balance=other?(live.active?Words.t('Only in your offline game'):Words.t('Only in your online game')):confirm?Words.format('For {0} only',heroes[s.h]):original>price?(adultOffer?Words.t('WAS ')+original+' / '+reset():Words.t('Daily pick')):Words.t('Your balance')
 const [perk,ball]=desc.split(/\s+\/\s+/),gems=playerBook(s.h).gems
 gallery.style.setProperty('--dye',rgb(tone))
 if(s.grid){
  gallery.innerHTML=('<div class="runwayBar"><button data-ui="single">'+Words.html('BACK')+'</button><strong>')+heroes[s.h]+(' '+Words.html('/ COMPARE SKINS')+'</strong></div>')+
   '<div class="skinGrid">'+sevenOf(s).map(row=>'<button data-ui="comparePick" data-index="'+row[1]+'" style="--edge:'+rgb(row[7])+'" aria-pressed="'+(row[1]===s.index)+'"><span>'+suitText(row,row[1]===s.on,s.draft)+'</span></button>').join('')+'</div>'
  return
 }
 const neighbour=(row,way)=>'<button data-ui="'+way+'" class="sideModel" style="--edge:'+rgb(row[7])+'"><span>'+cap(row[2])+'</span></button>'
 gallery.innerHTML=('<div class="runwayBar"><button data-ui="close">'+Words.html('BACK')+'</button><strong>')+heroes[s.h]+' / '+(live.active?Words.t('ONLINE'):Words.t('OFFLINE'))+'</strong>'+
   '<div><button data-ui="owned" aria-pressed="'+!s.showAll+('">'+Words.html('OWNED')+' ')+owned.length+'</button><button data-ui="all" aria-pressed="'+s.showAll+('">'+Words.html('ALL')+' ')+s.looks.length+('</button><button data-ui="grid">'+Words.html('COMPARE')+'</button></div>')+
   '<button data-ui="turn">'+(s.back?Words.t('FRONT'):Words.t('BACK'))+(' '+Words.html('VIEW')+'</button></div><div class="hangar">')+
   '<div class="rail">'+neighbour(s.slots[0],'prev')+'<h2 aria-live="polite">'+cap(name)+'</h2>'+neighbour(s.slots[2],'next')+'</div>'+
   ('<button class="turner" aria-label="'+Words.html('Previous skin')+'" data-ui="prev">‹</button><button class="turner" aria-label="'+Words.html('Next skin')+'" data-ui="next">›</button></div>')+
   '<div class="samples">'+s.options.map(r=>'<button data-ui="pick" data-index="'+r[1]+'" aria-label="'+safe(r[2])+'" aria-pressed="'+(r[1]===id)+'"></button>').join('')+'</div>'+
   '<div class="skinOffer"><div>'+(rare?'<b style="color:'+rgb(tint)+'">'+rare+'</b>':'')+'<strong>'+perk+'</strong><span>'+(id>26&&id<32?ball+' / '+s.slots[1][11]:ball?ball:id===9?Words.t('Mastery ball'):name+Words.t(' ball'))+'</span></div>'+
   (has?'<button class="wearNow" data-ui="equip"'+(id===s.on&&!s.draft?' disabled':'')+'>'+(id===s.on&&!s.draft?Words.t('IN USE'):Words.t('USE'))+'</button>':
   price?'<button class="wearNow" data-ui="buy">'+(confirm?Words.t('YES, BUY IT'):Words.t('BUY'))+' '+priceTag(price,true)+'</button>':
   bags?'<button class="wearNow" data-ui="bags">'+Words.html('TO THE BAGS')+'</button>':('<p class="lockedLook"><b>'+Words.html('LOCKED')+'</b>')+reason+'</p>')+
   (daily?('<button data-ui="featured">'+Words.html('TODAY /')+' ')+safe(daily[2].toUpperCase())+reset()+'</button>':'<div>'+(has||!price?'<strong>'+(bags?Words.t('IN BAGS'):heroes[s.h])+'</strong><span>'+(has?Words.t('In your collection'):bags?reason:Words.t('Special prize'))+'</span>':
   priceTag(gems,true)+'<span>'+balance+'</span>')+'</div>')+'</div>'+
   '<output role="status"></output>'
}
// COMPARE: Classic and the skins that only this hero has, side by side.
const sevenOf=s=>s.looks.filter(r=>!r[1]||r[13]>=0)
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
 if(k==='prev'||k==='next')return // the finger going up has turned it already
 fx(14)
 if(k==='close')return hideGallery()
 if(k==='bags'){hideGallery();return visit('rewards/bags')}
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
  const row=s.slots[1]
  if(row[3]||!row[5])return
  const current=catalog('look',s.h).filter(r=>r[0]==='skin')
  if(row[8]!==current.find(r=>r[1]===s.index)[8]){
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
  else $('#gallery output').textContent=Words.t('That did not work. Check your diamonds and your internet.')
  return
 }
 s.confirm=-1
 if(k==='turn')s.back=!s.back
 if(k==='owned'||k==='all'){s.showAll=k==='all';s.back=false}
 if(k==='pick'){s.index=+el.dataset.index;s.back=false}
 if(k==='equip'){
  if(!s.slots[1][3])return
  if(s.draft){
   fit.skin=s.index;hideGallery();openSheet('fit');return
  }
  el.disabled=true;el.textContent=Words.t('SAVING')
  const ok=await changeBook('skin',wearCode('skin',s.index),()=>{},s.h)
  if(showcase!==s)return
  if(ok){hideGallery();openSheet('kit')}
  else{refreshGallery();$('#gallery output').textContent=Words.t('Not saved. Check your internet and try again.')}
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
function showroomLights(tint,pattern,spot=[0,-.39,1]){
 gl.disable(gl.DEPTH_TEST);gl.useProgram(frameProgram);gl.bindVertexArray(null)
 gl.uniform1f(framed.clock,reduced.matches?1:time*.43)
 gl.uniform1i(framed.pattern,pattern);gl.uniform3f(framed.spot,...spot)
 gl.uniform3f(framed.edge,((tint>>16)&255)/515,((tint>>8)&255)/515,(tint&255)/515)
 gl.drawArrays(gl.TRIANGLES,0,3)
}
// Pictures of a look on its hero, drawn once with the real models, two in a frame.
const lookArt=new Map(),lookWait=[]
// One drawing can stand in one place only. Where the same look is shown again, a copy goes.
const lookCopy=art=>{
 if(!art.isConnected)return art
 const c=art.cloneNode();c.getContext('2d').drawImage(art,0,0);return c
}
function mountThumbs(){
 lookWait.length=0
 for(const c of document.querySelectorAll('#sheet .trailThumb,#reward .trailThumb'))drawTrail(c,.8)
 for(const el of document.querySelectorAll('#sheet [data-look],#reward [data-look]')){
  const art=lookArt.get(el.dataset.look)
  if(art)el.replaceChildren(lookCopy(art));else el.closest('.foot')?lookWait.unshift(el):lookWait.push(el)
 }
}
const LOOK=192 // pixels of a picture
function paintThumbs(){
 for(let n=0,left=lookWait.length;n<2&&left;left--){
  const el=lookWait.shift(),key=el.dataset.look
  if(!el.isConnected)continue
  if(lookArt.has(key)){el.replaceChildren(lookCopy(lookArt.get(key)));continue}
  const [h,skin,gear]=key.split('/').map(Number),art=document.createElement('canvas'),k=(skin||gear?figure.high(h):figure.high(h,true)+.12)/3.38 // YETI and TALI are taller, WOBBLE and CLUCK lower. A hat or a skin needs its own room
  if(suit(h,skin)===null){lookWait.push(el);continue} // its model is still on the way
  n++
  art.width=art.height=LOOK
  gl.viewport(0,0,LOOK,LOOK);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  vp=M.ortho(M.create(),-1.32*k,1.32*k,-1.32*k,1.32*k,.1,60)
  M.multiply(vp,vp,M.lookAt(M.create(),[0,-18,1.93*k],[0,0,1.93*k],[0,0,1]));projection([0,-18,1.93*k])
  athlete({h,skin,gear,x:0,y:0,z:0,yaw:.3,stride:0,f:98,g:98,w:0,intro:true},true)
  const pen=art.getContext('2d'),soft=pen.createLinearGradient(0,0,LOOK,0) // a harp or a wing that is wider than the picture fades out at its sides
  pen.drawImage(canvas,0,canvas.height-LOOK,LOOK,LOOK,0,0,LOOK,LOOK)
  for(const [at,alpha] of [[0,0],[.08,1],[.92,1],[1,0]])soft.addColorStop(at,`rgba(0,0,0,${alpha})`)
  pen.globalCompositeOperation='destination-in';pen.fillStyle=soft;pen.fillRect(0,0,LOOK,LOOK)
  lookArt.set(key,art);el.replaceChildren(art)
 }
 gl.viewport(0,0,drawnWidth,drawnHeight);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
}
// The hero is happy: 1 a hop with raised arms, 2 also turns around once, less is a small hop.
let glad={at:-9,much:0}
const cheer=much=>{glad={at:time,much}}
// Android Stage.fitting uses an orthographic lens so the preview stays the same
// size while switching heroes. The locker uses the normal court camera instead.
function collectionActor(ratio,shop){
 const data=tryOn?{...gearPreview,...tryOn}:gearPreview,h=data.h,since=reduced.matches?9:time-glad.at,happy=since<1.25&&glad.much>=1
 const cycle=happy?32:48,base=happy?315:98,t=happy?since*24%32:frontTime*(h===3||h===8?14:h===4||h>9?22:18)%48,f=Math.floor(t)
 const hop=since<.42?.28*glad.much**.5*Math.sin(Math.PI*since/.42):0,spin=glad.much>1?2*Math.PI*smooth(since/.8):0
 const room=heroRoom()||{x:-.558,top:.5,low:-.6,wide:.8}
 let x,y=-4.65,k=1
 const figures=()=>athlete({...data,x,y,z:.016+hop,runwayScale:k,yaw:.23+.16*Math.sin(time*.86)+heroTurn+spin,stride:0,
   f:base+f,g:base+(f+1)%cycle,w:t-f,displayBall:!happy},true)
 if(shop){
  const half=Math.max((figure.high(h,bareHead(data))+.5)*2/(room.top-room.low),figure.wide*2/(room.wide*ratio))/2,center=-room.low*half-.5
  showroomLights(data.tint,13,[room.x,-center/half,3.43/half])
  vp=M.ortho(M.create(),-half*ratio,half*ratio,-half,half,.1,60)
  const eye=[0,-18,center]
  M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,center],[0,0,1]))
  projection(eye);x=half*ratio*room.x
 }else{
  const eye=[0,-11.34,2.6],lens=49.5*deg
  vp=M.perspective(M.create(),lens,ratio,.13,300)
  M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,-4.2,1.51],[0,0,1]))
  backdrop(ratio,1.09/(7.14*Math.tan(lens/2)));projection(eye,[0,-4.2,1.51])
  // The court stays. The hero steps to the spot of the floor under his room and grows until the hat reaches its top.
  const tan=Math.tan(lens/2),tilt=Math.atan(1.09/7.14),away=clamp(eye[2]/Math.tan(tilt-Math.atan((room.low+.05)*tan)),3,9)
  const deep=away*Math.cos(tilt)+1.3*Math.sin(tilt)
  k=Math.min((eye[2]+away*Math.tan(Math.atan(room.top*tan)-tilt))/figure.high(h,bareHead(data)),room.wide*ratio*tan*deep/figure.wide)
  y=eye[1]+away;x=deep*tan*ratio*room.x
  feet.fill(0);feet.set([x,y,1,1])
  tell('limits',court===5?16:12,12)
  drawArena(0,true,figures)
 }
 figures()
}
function renderGallery(ratio){
 const s=showcase
 showroomLights(s.slots[1][7],s.grid?1:13)
 const half=Math.max(720,1190/ratio)/210
 vp=M.ortho(M.create(),-half*ratio,half*ratio,-half,half,.1,60)
 const eye=[0,-18,1.34]
 M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,1.34],[0,0,1]));projection(eye)
 const t=frontTime*(s.h===3||s.h===8?14:s.h===4||s.h>9?22:18)%48,f=Math.floor(t)
 const shift=s.shift*(s.pointer?1:(1-unit((performance.now()-s.entered)/210))**2)
 if(s.grid){
  // The same places as in SkinGallery.java, where the words stand under the feet at 462 of 720.
  const cell=Math.min(215,(Math.max(1190,720*ratio)-60)/7)
  sevenOf(s).forEach((row,i)=>athlete({h:s.h,skin:row[1],gear:s.gear,x:(i-3)*cell/105,y:-4.65,z:1.34-102/105,yaw:.12*Math.sin(time*.86),runwayScale:cell/330,
   stride:0,f:98+f,g:98+(f+1)%48,w:t-f,displayBall:true},true))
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
 if(guest&&!guest.data)return
 const n=guest?guest.frame:trialFrame>=0?trialFrame:bookData.frame,color=parseInt(frameTints[n].slice(1),16)
 gl.disable(gl.DEPTH_TEST);gl.useProgram(frameProgram);gl.bindVertexArray(null)
 gl.uniform1f(framed.clock,time);gl.uniform1i(framed.pattern,n)
 gl.uniform3f(framed.edge,(color>>16)/255,((color>>8)&255)/255,(color&255)/255)
 gl.drawArrays(gl.TRIANGLES,0,3)
 const surface=$('#identityTrim')
 if(surface){
  const ctx=surface.getContext('2d')
  ctx.clearRect(0,0,456,470);drawTrim(n,228,460,2,ctx)
 }
 const who=guest?guest.hero:hero,k=(figure.high(who)+.11)/2,eye=[0,-18,0] // the window is as high as the hero with the highest hat in every pose
 vp=M.ortho(M.create(),-k*w/h,k*w/h,-k,k,.1,60)
 M.multiply(vp,vp,M.lookAt(M.create(),eye,[0,0,0],[0,0,1]))
 projection(eye)
 const t=57+40*(.5-.5*Math.cos(frontTime*1.7)),f=Math.floor(t)
 athlete({...gearPreview,...(guest?{skin:guest.skin,gear:guest.gear}:{}),h:who,x:0,y:0,z:.05-k,side:1,f,g:Math.min(f+1,97),w:t-f,stride:0,yaw:.12,intro:true},true)
}
const medalColors=['#71e8ff','#ff96ce','#ffcb4b','#77e9b9','#ff9062','#adacff','#ffe7ac','#ff75bd']
function medalMark(won,id=0){
 return '<svg viewBox="0 0 62 72" aria-hidden="true"><path fill="currentColor" d="M13 39h36l4 28-16-7-6 10-6-10-17 7Z"/>'+
  '<circle cx="31" cy="28" r="23" fill="#101935" stroke="currentColor" stroke-width="4"/>'+
  '<g transform="translate(17 14) scale(1.16)" fill="currentColor" style="color:'+(won?'#ffdb39':'inherit')+'">'+careerIcons[id%6]+'</g>'+
  (won?'<path fill="#fff" d="m54 0 2 5 6 2-6 2-2 5-2-5-5-2 5-2Z"/>':'')+'</svg>'
}
const ownRecord=(b,p=live.active?live.account:null)=>({cups:p?.trophies??b.cups,games:p?.matches??b.games,wins:p?.wins??b.wins,streak:b.streak,season:p?.season})
function profileSummary({cups,games,wins,streak}){
 const rank=rankFor(cups),[label,min,next]=catalog('climb',0,cups,false)[0]
 const rate=games?Math.round(100*wins/games)+'%':'--'
 return '<div class="profileSummary" style="--rank:'+rank.tint+'">'+rank.art+
  '<div><strong>'+safe(label)+'</strong><span>'+cups+' / '+next+'</span>'+tinyBar(cups-min,Math.max(1,next-min))+'</div>'+
  [[games,Words.t('GAMES')],[rate,Words.t('WIN RATE')],[streak,Words.t('STREAK')]].map(([n,stat])=>'<div><b>'+n+'</b>'+stat+'</div>').join('')+'</div>'
}
function showcaseSlot(packed,slot){
 const id=((packed>>>(slot*5))&31)-1
 return id<24?id:-1
}
function showcaseIds(packed){
 return [0,1,2].map(slot=>showcaseSlot(packed,slot)).filter(id=>id>=0)
}
const pinned=(id,medals)=>'<span class="topMedal" style="--ribbon:'+medalColors[id%8]+'">'+medalMark(true,id)+safe(medals[id][1])+'</span>'
function medalPins(packed,medals,selected=-1){
 const rare=packed?[]:catalog('rarest')
 const controls=[0,1,2].map(slot=>{
  const id=packed?showcaseSlot(packed,slot):rare[slot]?.[0]??-1
  const pick=selected===slot
  const label=pick?(packed&&id>=0?Words.t('CLEAR'):Words.t('PICK MEDAL')):id<0?Words.t('+ MEDAL ')+(slot+1):
   pinned(id,medals)
  return slab('pinSlot',slot,label,'',false,pick)
 }).join('')
 return (selected<0?('<strong>'+Words.html('TOP MEDALS')+'</strong>'):slab('pinSlot',-1,Words.t('CANCEL')))+controls
}
function pinNote(packed){
 return (!packed&&catalog('rarest').length?Words.t('These are your rarest ones. '):'')+Words.t('Tap a place, then the medal you want to show there.')
}
function selectPinSlot(slot){
 const rail=$('.rareShowcase'),[[packed]]=catalog('showcase')
 const current=rail.querySelector('[aria-pressed=true]')
 if(current&&slot===+current.dataset.id){
  if(showcaseSlot(packed,slot)>=0)return saveMedalPin(slot,-1)
  slot=-1
 }
 rail.innerHTML=medalPins(packed,catalog('achievements'),slot)
 $('#medalNote').textContent=slot<0?pinNote(packed):Words.t('Pick one of your medals for place ')+(slot+1)+'.'
 rail.querySelector('[data-id="'+Math.max(0,slot)+'"]').focus({preventScroll:true})
}
function saveMedalPin(slot,id){
 const [[packed,earned]]=catalog('showcase'),note=$('#medalNote')
 if(id>=0&&!(earned&(1<<id))){
  note.textContent=Words.t('Earn this medal first. ')+catalog('achievements')[id][4].split(' / ')[0]
  return
 }
 if(showcaseIds(packed).includes(id)){
  note.textContent=Words.t('You already show this medal. Pick another one.')
  return
 }
 return changeBook('showcase',slot*32+id+1,sameSpot(()=>$('.rareShowcase [data-id="'+slot+'"]')?.focus({preventScroll:true})))
}
// Draws the page again and leaves the list where it was.
function sameSpot(then){
 const top=$('.profileScroll').scrollTop
 return ()=>{openSheet();$('.profileScroll').scrollTop=top;then?.()}
}
actions.useTitle=id=>{changeBook('title',id+1,sameSpot())}
function medalCase(medals,mask,state,bar=()=>''){
 const total=medals.filter(([id])=>mask&(1<<id)).length
 // Show the first-match milestones before the long-term Legends.
 const ordered=medals.slice(12).concat(medals.slice(0,12))
 return ('<div class="caseTitle">'+Words.html('MEDALS')+'<strong>')+total+' / '+medals.length+(' '+Words.html('EARNED')+'</strong></div>')+
  '<div class="medals">'+ordered.map(row=>{
  const [id,name]=row,earned=!!(mask&(1<<id))
  return slab('medal',id,'<span style="--ribbon:'+medalColors[id%8]+'">'+medalMark(earned,id)+'<b>'+safe(name)+'</b>'+
    '<small>'+state(row,earned)+'</small>'+bar(row)+'</span>','',false,earned)
 }).join('')+'</div>'
}
function trophyCase(b){
 const [[packed,mask]]=catalog('showcase'),medals=catalog('achievements')
 return '<section class="profileScroll" aria-label="'+Words.html('Career and medals')+'" tabindex="0">'+profileSummary(ownRecord(b))+
  medalCase(medals,mask,([id,name,n,max],earned)=>{
   const pin=[0,1,2].find(s=>showcaseSlot(packed,s)===id)
   return pin!=null?Words.t('On your card'):earned?b.title===name?Words.t('In use'):Words.t('Earned'):n+' / '+max
  },r=>tinyBar(r[2],r[3]))+'</section>'+
  ('<div class="rareShowcase" role="group" aria-label="'+Words.html('Top medals')+'">')+medalPins(packed,medals)+'</div>'+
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
function heroRecord(counts){
 const most=Math.max(1,...counts)
 return ('<div class="heroRecord"><strong>'+Words.html('WINS BY HERO')+'</strong>')+counts.map((n,i)=>
  '<div style="--tint:'+colors[i]+';--wins:'+100*n/most+'%" aria-label="'+heroes[i]+' '+n+' wins"><i class="headshot" data-portrait="'+i+'"></i>'+n+(n>=1000?'+':'')+'</div>').join('')+'</div>'
}
function heroProgress(roster){
 return ('<div class="rosterXP"><strong>'+Words.html('HERO PROGRESS')+'</strong>')+roster.map(({level,xp,xpTarget},i)=>
  '<div class="heroXP" style="--tint:'+colors[i]+'">'+localHead(i)+'<b>'+heroes[i]+'</b>'+
  ('<span>'+Words.html('LV')+' ')+level+' &nbsp; '+(xpTarget?xp+' / '+xpTarget+Words.t(' XP'):'MAX')+'</span>'+
  (xpTarget?tinyBar(xp,xpTarget):tinyBar(1,1))+'</div>').join('')+'</div>'
}
function careerPage({cups,wins,games,season},rows,note,counts,more=''){
 const rank=rankFor(cups),[label,min,next,promotion]=catalog('climb',0,cups,false)[0]
 return ('<section class="profileScroll careerStats" aria-label="'+Words.html('Career and hero progress')+'" tabindex="0">')+
  '<div class="rankStats" style="--rank:'+rank.tint+'">'+rank.art+'<div><b>'+safe(label)+'</b>'+(season?Words.t('Season ')+season:Words.t('Against bots'))+' &nbsp; / &nbsp; '+cups+' trophies</div></div>'+
  '<div class="promotion">'+tinyBar(cups-min,next-min)+(next-cups)+Words.t(' trophies to ')+safe(promotion)+'</div>'+
  recordBoard(wins,games,rows)+helper(note)+heroRecord(counts)+more+'</section>'
}
function standingSheet(b){
 const roster=heroes.map((_,i)=>playerBook(i)),r=ownRecord(b),{wins,games}=r,fans=catalog('rivals')[0]
 const most=[Words.t('You play most'),Words.t('Hits you most'),Words.t('Helps you most')].flatMap((say,i)=>fans[i]?say+' \u00a0 '+safe(fans[i]):[])
 return careerPage(r,[[Words.t('WINS'),wins],[Words.t('BEST'),(live.active?live.account?.peak:null)??b.best],[Words.t('STREAK'),b.streak],[Words.t('HITS'),b.hits],[Words.t('CATCHES'),b.catches],[Words.t('FALLS'),b.falls]],
  games?(b.hits/games).toFixed(1)+Words.t(' hits per match \u00a0 / \u00a0 ')+(b.catches/games).toFixed(1)+Words.t(' catches per match'):Words.t('Play your first match to start your record.'),
  roster.map(b=>b.winsAs),heroProgress(roster)+(live.active||!most.length?'':helper(most.join(' \u00a0 / \u00a0 '))))
}
function frameSheet(b,id){
 queueMicrotask(()=>document.querySelectorAll('#sheet .frames canvas').forEach((c,n)=>{
  const pen=c.getContext('2d');pen.strokeStyle=frameTints[n];pen.lineWidth=2.4;pen.strokeRect(7.5,14,109,122)
  drawTrim(n,62,136,.58,pen)
 }))
 const frames=catalog('look').filter(r=>r[0]==='frame')
 const [,,,has,worn,cost,goal]=frames[id],missing=cost-b.coins
 return '<div class="frames">'+frames.map(([,n,label,own,on,price,task])=>
  slab('previewFrame',n,'<canvas width="124" height="144"></canvas><span style="--frame:'+frameTints[n]+'">'+cap(label)+'<small>'+(on?Words.t('In use'):own?Words.t('Owned'):price?priceTag(price):safe(task))+'</small></span>','',false,id===n)).join('')+'</div>'+
  slab('frame',id,worn?Words.t('IN USE'):has?Words.t('USE'):!cost?safe(goal):missing>0?Words.t('NEED')+' '+priceTag(missing)+' '+Words.t('MORE'):Words.t('BUY AND USE ')+priceTag(cost),'gold big wide',worn||!has&&(!cost||missing>0))+
  helper(Words.t('Choose a frame to see it on your card.'))
}
const faceGoals=[-1,13,16,18,17,19,21,18,14,20,12,15],lobbyGoals=[-1,14,20] // the faces: Road.PORTRAIT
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
 if(face>=0&&face<heroes.length&&earnedStyle(faceGoals[face],catalog('achievements')))return localHead(face)
 return rankFor(b.cups).art
}
function editIdentity(){
 let picker=$('#identityPicker')
 if(!picker){picker=document.createElement('dialog');picker.id='identityPicker';document.body.append(picker)}
 const medals=catalog('achievements')
 function show(){
  const face=+(localStorage.ballFace??-1),theme=+localStorage.lobbyTheme||0
  picker.innerHTML='<header><i>'+personalCrest(playerBook())+('</i>'+Words.html('Only you see your photo.')+'<button id="choosePhoto">'+Words.html('CHOOSE PHOTO')+'</button><input hidden type="file" accept="image/*"><button id="clearPhoto">')+(localStorage.localPortrait?Words.t('REMOVE PHOTO'):Words.t('RANK PICTURE'))+'</button></header>'+
   '<section>'+faceGoals.map((id,i)=>'<button aria-pressed="'+(face===i)+'">'+localHead(i)+(earnedStyle(id,medals)?heroes[i]:'<i class="lock" role="img" aria-label="'+Words.html('LOCKED')+'">'+symbol('lock')+'</i>')+'</button>').join('')+'</section>'+
   ('<strong>'+Words.html('LOBBY BACKGROUND')+'</strong><footer>')+lobbyGoals.map((id,i)=>'<button aria-pressed="'+(theme===i)+'">'+[Words.t('CLASSIC'),Words.t('SUNSET'),Words.t('NEON')][i]+(earnedStyle(id,medals)?'':Words.t(' / LOCKED'))+'</button>').join('')+'</footer>'+
   ('<p role="status">'+Words.html('Tap a locked picture to see how to get it.')+'</p><button id="identityDone">'+Words.html('DONE')+'</button>')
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
 picker.onclick=e=>{if(e.target.closest('button'))clickSound()}
 show();picker.onclose=()=>{openSheet('profile');homeWallet()};picker.showModal()
}
// The card of a player: the picture, the posts in the colour of their best rank, the name, and two lines. Own and friend look the same.
const flameArt='<svg viewBox="-36 -58 72 94" aria-hidden="true"><path fill="#ff5d78" d="m-27 19-8-37 18 8 15-42 10 34 19-13 4 45-18 17-24 1Z"/><path fill="#ffdb39" d="m-23 8 7-26 9 11 10-22 7 21 7-11 7 31-18 16-19-4Z"/></svg>'
function playerCard({frame,banner,best,face,plate,title,wins,streak,streakName,buttons,own}){
 const peak=rankFor(best),post='<i class="post" style="--best:'+peak.tint+'">'+'<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 1 3.3 7 7.7 1-5.5 5.2 1.4 7.7-6.9-3.7L5.1 22l1.4-7.8L1 9l7.7-1Z"/></svg>'.repeat(badges.indexOf(peak))+'</i>'
 return '<canvas id="identityTrim" aria-hidden="true" width="456" height="470"></canvas><div class="identity'+(own?'':' guest')+'" style="--frame:'+frameTints[frame]+';--banner:'+banner+'">'+post+post+
  '<div class="namePlate">'+plate+'</div><div class="myFace">'+face+'</div>'+
  '<b>'+safe(title)+' \u00a0 / \u00a0 '+Words.html('Best ')+safe(catalog('climb',0,best,false)[0][0])+'</b>'+
  '<strong class="deeds"><svg viewBox="0 0 24 24" class="star" aria-hidden="true"><path fill="currentColor" d="m12 1 3.3 7 7.7 1-5.5 5.2 1.4 7.7-6.9-3.7L5.1 22l1.4-7.8L1 9l7.7-1Z"/></svg><span>'+wins+(wins===1?Words.html(' WIN'):Words.html(' WINS'))+'</span>'+flameArt+'<span>'+streakName+streak+'</span></strong>'+
  '<div class="identityButtons">'+buttons+'</div></div>'
}
function profileSheet(b){
 if(guest)return guestSheet()
 const p=live.active?live.account:null
 const tabs=[['achievements',Words.t('MEDALS')],['overview',Words.t('STATS')],['frame',Words.t('FRAMES')],['title',Words.t('TITLES')]]
 const banner=catalog('rivals')[0][3]
 if(!tabs.some(v=>v[0]===profileTab))profileTab='achievements'
 if(profileTab!=='frame')trialFrame=-1
 const id=trialFrame<0?b.frame:trialFrame
 $('#stage').style.setProperty('--cardEdge',frameTints[id])
 const left=playerCard({own:true,frame:id,banner:p?'#101835':frameTints[banner],best:Math.max(b.cups,(p?p.peak:null)??b.best),face:personalCrest(b),
  plate:live.familyId?'<b>'+safe(p?.name||playerName())+'</b>':slab('editName',0,'<b>'+safe(p?.name||playerName())+'</b><span>'+Words.html('EDIT')+'</span>'),
  title:b.title,wins:p?.wins??b.wins,streak:b.record,streakName:Words.html('BEST STREAK '),
  buttons:slab('personalize',0,Words.t('CHANGE PICTURE'))+(!p?slab('banner',0,Words.t('BACKGROUND')):'')+(live.user?slab('logout',0,Words.t('SWITCH ACCOUNT')):accountAllowed()?slab('entry',0,Words.t('SIGN IN')):'')})
 const row='<div class="playerTabs tabRow">'+tabs.map(([key,label])=>slab('profileTab',key,label,'',false,key===profileTab)).join('')+'</div>'
 const body=profileTab==='overview'?standingSheet(b):profileTab==='achievements'?trophyCase(b):profileTab==='frame'?frameSheet(b,id):
  clothesList('title',catalog('look'))
 return left+row+body
}
