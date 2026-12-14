const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
const venues=['Rooftop','Tideline','Meadow','Frost','Neon Port','Playground']
const moves=['Bend your throw farther with the left stick.','Skip a shot under their guard.','Send a decoy at a second rival.','Overcharge for extra speed.','Deflect an incoming throw.','Dash farther with immunity.','Throw through walls and stairs.']
let ctx,enabled=localStorage.sound!=='no',paused=false,running=false,stepTime=0,last=0,impact=0,track=-1,voiceEnd=0,wind
const samples=[],levels=[],keys=new Set(),timers={},tails=[]
function fail(e){$('#error').hidden=false;$('#error').textContent='Game unavailable. '+e.message+' - Reload to retry.';console.error(e)}
async function decode(url){const r=await fetch(url);return ctx.decodeAudioData(await r.arrayBuffer())}
function unlock(){
 if(!enabled)return
 if(!ctx){
  ctx=new AudioContext()
  menuAudio=new Audio()
  menuGain=ctx.createGain()
  ctx.createMediaElementSource(menuAudio).connect(menuGain).connect(ctx.destination)
  menuAudio.onended=()=>{if(track===0)menuSong(0)}
  for(const key of ['victory','defeated']){
   resultAudio[key]=Promise.all([decode(key+'.wav'),decode(key+'Voice.mp3')])
  }
  Promise.all([1,2].map(i=>decode('m'+i+'.mp3'))).then(buf=>{
   let when=ctx.currentTime+.1
   buf.forEach((b,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.connect(g).connect(ctx.destination);g.gain.value=0;levels[i+1]=g.gain;s.start(when)})
   levels.forEach((g,i)=>g.setTargetAtTime(i===track?.32:0,ctx.currentTime,.08))
  }).catch(console.warn)
  for(let i=0;i<52;i++)decode('fx'+i+'.wav').then(b=>samples[i]=b).catch(console.warn)
 }
 ctx.resume()
}
let menuAudio,menuGain,previous=-1,loopSource,callSource,played=false
const resultAudio={}
function menuSong(next){
 let file='overtime'
 if(next===0){
  let n=Math.floor(Math.random()*(previous<0?3:2))
  if(previous>=0&&n>=previous)n++
  previous=n;file='home'+n
 }
 menuAudio.loop=next===3
 menuAudio.src=file+'.mp3'
 menuGain.gain.value=next===3?.3:.28
 menuAudio.play().catch(console.warn)
}
async function resultSong(won){
 const key=won>0?'victory':'defeated'
 const [bed,voice]=await resultAudio[key]
 if(track!==4||view!=='end'||status.won!==won||loopSource)return
 const announce=!played
 played=true
 const g=ctx.createGain(),now=ctx.currentTime
 loopSource=ctx.createBufferSource();loopSource.buffer=bed;loopSource.loop=true
 loopSource.connect(g).connect(ctx.destination)
 g.gain.value=.5;loopSource.start(now)
 if(!announce)return
 g.gain.setTargetAtTime(.24,now+.32,.035);g.gain.setTargetAtTime(.5,now+1.8,.12)
 callSource=ctx.createBufferSource();callSource.buffer=voice
 const v=ctx.createGain();v.gain.value=.8
 callSource.connect(v).connect(ctx.destination);callSource.start(now+.42)
}
function music(){
 if(!ctx)return
 const next=!enabled||paused||document.hidden?-1:view==='end'?(status.won?4:-1):
  view==='game'?(status.countdown>0?3:status.pressure?2:1):view==='setup'?3:0
 if(next===track)return
 if(track===0||track===3)menuAudio.pause()
 if(track===4){loopSource?.stop();callSource?.stop();loopSource=callSource=null}
 track=next
 levels.forEach((g,i)=>g.setTargetAtTime(i===next?.32:0,ctx.currentTime,.08))
 if(next===0||next===3)menuSong(next)
 if(next===4)resultSong(status.won).catch(console.warn)
}
function soundLabel(){$('#sound').textContent=enabled?'Sound on':'Sound off'}
soundLabel();$('#sound').onclick=()=>{enabled=!enabled;localStorage.sound=enabled?'yes':'no';soundLabel();if(enabled)unlock();else ctx?.suspend();music()}
window.fx=(id,pitch=1)=>{
 if(!enabled||!ctx||paused||document.hidden)return
 if(id===2)id=[2,26,27][impact++%3]
 if(!samples[id])return
 let t=ctx.currentTime,voice=id>=28&&id<=34
 if(![2,26,27,35,36].includes(id)&&t<(timers[id]||0))return
 timers[id]=t+(id===45?.8:.04)
 const s=ctx.createBufferSource(),g=ctx.createGain()
 s.buffer=samples[id];s.playbackRate.value=pitch;g.gain.value=voice?.71:id===35?.3:id===12||id===13?.24:.46
 s.connect(g).connect(ctx.destination)
 if(voice){t=Math.max(t,voiceEnd);voiceEnd=t+s.buffer.duration+.12}
 if(id===10)wind=s
 s.start(t)
}
function viewAs(next){view=next;document.body.dataset.view=next;for(let id of ['setup','game','end'])$('#'+id).hidden=id!==next;music()}
function choose(delta){
 hero=(hero+delta+7)%7
 if(hero===6)court=5
 $('#court').value=court
 all('.name').forEach(el=>el.textContent=heroes[hero]);$('.skill').textContent=skills[hero]
 $('#move').textContent=moves[hero]+(matchMedia('(pointer:fine)').matches?['  [A / D]','  [Q]','  [Q]','  [Q]','  [Q]','  [Shift]','  [Q]'][hero]:'');fx(14)
}
for(let [i,s] of venues.entries())$('#court').add(new Option(s,i))
for(let i=1;i<=5;i++)$('#teams').add(new Option(i+'v'+i,i))
$('#teams').value=localStorage.size||3;$('#gain').value=localStorage.aim||70
$('#gain').oninput=()=>{$('#pct').textContent=$('#gain').value+'%';localStorage.aim=$('#gain').value}
$('#gain').oninput()
$('#court').onchange=()=>{court=+$('#court').value;if(court!==5&&hero===6)hero=0;choose(0)}
for(let sign of [-1,1])all(sign<0?'.prev':'.next').forEach(el=>el.onclick=()=>choose(sign))
$('#play').onclick=()=>{scrollTo(0,0);unlock();viewAs('setup');choose(0)}
$('#back').onclick=()=>viewAs('home')
$('#exit').onclick=()=>{running=false;paused=false;viewAs('setup')}
async function begin(){
 if(!loaded)return
 $('#go').disabled=true;$('#go').textContent='LOADING...'
 try{
  unlock();courts[court]??=await read('court'+court+'.bin')
  actors.length=balls.length=tails.length=0;cam=null;last=performance.now();stepTime=0
  localStorage.size=$('#teams').value;localStorage.hero=hero;localStorage.court=court
  startMatch(hero,+localStorage.size,court,+$('#gain').value);paused=false;running=true
  frame(0);viewAs('game');fx(0)
 }catch(e){fail(e)}finally{$('#go').disabled=false;$('#go').textContent='START MATCH'}
}
$('#go').onclick=begin
function stopInputs(){stickTouch=false;keys.clear();input(4,0,0);input(0,0,0);$('#stick i').style.transform='';wind?.stop();wind=null}
function finish(pause){
 paused=pause;stopInputs();played=false;viewAs('end')
 pen.clearRect(0,0,effects.width,effects.height)
 const end=$('#end')
 end.classList.toggle('celebrate',!pause&&status.won!==0)
 end.classList.toggle('loss',status.won<0)
 $('#outcome strong').textContent=status.won>0?'VICTORY':'DEFEATED'
 $('#outcome small').textContent=venues[court].toUpperCase()+'   /   '+actors.length/2+'v'+actors.length/2
 $('#result').textContent=pause?'TIME OUT':status.won===1?'VICTORY':status.won===-1?'DEFEATED':'DRAW'
 $('#again').textContent=pause?'RESUME':'REMATCH'
 $('#stats').replaceChildren()
 if(!pause)for(let a of actors){
  const row=document.createElement('div');row.style.color=a.side>0?'#46edff':'#ff887d'
  for(let value of [heroes[a.h]+(a.id===0?'  (YOU)':''),a.hits+' TAKEDOWNS',a.falls+' FALLS']){
   const el=document.createElement('span');el.textContent=value;row.append(el)
  }
  $('#stats').append(row)
 }
}
$('#pause').onclick=()=>finish(true)
$('#again').onclick=()=>{if(!paused)return begin();paused=false;last=performance.now();viewAs('game')}
document.onvisibilitychange=()=>{
 if(document.hidden&&view==='game')finish(true)
 if(view==='end'&&!paused){
  if(document.hidden)ctx?.suspend()
  else if(enabled)ctx?.resume()
 }else music()
}
const cmd=(n,x=0,y=0)=>{if(view==='game'&&!paused)input(n,x,y)}
function pad(selector,start,drag,up){
 const el=$(selector);let id=null
 el.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;el.setPointerCapture(id);start(e)}
 el.onpointermove=e=>{if(id===e.pointerId)drag(e)}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{if(id===e.pointerId){id=null;up(e)}}
}
function move(e){
 const r=$('#stick').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,k=Math.max(Math.hypot(x,y),r.width*.32)
 $('#stick i').style.transform='translate('+x/k*9+'dvh,'+y/k*9+'dvh)'
 cmd(0,x/k,-y/k)
}
let stickTouch=false
pad('#stick',e=>{stickTouch=true;move(e)},move,()=>{stickTouch=false;cmd(0);$('#stick i').style.transform=''})
let origin,cancel=false
pad('#throw',e=>{origin=e;cancel=false;cmd(1)},e=>{
 const dy=(origin.clientY-e.clientY)*720/innerHeight
 cancel=dy< -78;cmd(2,(e.clientX-origin.clientX)*720/innerHeight,dy)
},e=>{cmd(cancel||e.type!=='pointerup'?4:3);cancel=false})
for(const [id,n] of [['dash',5],['pickup',6],['skill',7]])$('#'+id).onpointerdown=()=>cmd(n)
let aimX=0,aimY=0
function keyboard(dt=0){
 const axis=(positive,negative)=>Number(keys.has(positive))-Number(keys.has(negative))
 const x=axis('KeyD','KeyA'),y=axis('KeyW','KeyS'),r=Math.max(1,Math.hypot(x,y))
 if(!stickTouch)cmd(0,x/r,y/r)
 const turn=axis('ArrowRight','ArrowLeft'),lift=axis('ArrowUp','ArrowDown')
 if(keys.has('Space')&&(turn||lift)){
  aimX=Math.max(-140,Math.min(140,aimX+turn*dt*135))
  aimY=Math.max(0,Math.min(150,aimY+lift*dt*130))
  cmd(2,aimX,aimY)
 }
}
const gameKeys=new Set(['KeyW','KeyA','KeyS','KeyD','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyC','KeyQ','KeyF','KeyX','KeyE','Escape','KeyP'])
onkeydown=e=>{
 const k=e.code
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(view==='end'&&paused&&['Escape','KeyP'].includes(k)&&!e.repeat){e.preventDefault();$('#again').click();return}
 if(view!=='game'||!gameKeys.has(k))return
 e.preventDefault()
 if(e.repeat)return
 keys.add(k)
 if(k==='Escape'||k==='KeyP'){finish(true);return}
 if(k==='Space'){aimX=0;aimY=62;cmd(1)}
 if(k==='KeyX'){cmd(4);keys.delete('Space')}
 if(k==='KeyC')cmd(8)
 if(k==='KeyF')cmd(9)
 if(k.startsWith('Shift'))cmd(5)
 if(k==='KeyE'&&status.held<0)cmd(6)
 if(k==='KeyQ'&&hero!==0)cmd(hero===5?5:7)
 keyboard(.025)
}
onkeyup=e=>{
 if(!keys.delete(e.code)||view!=='game')return
 e.preventDefault()
 if(e.code==='Space')cmd(3)
 keyboard()
}
window.addEventListener('blur',()=>{if(view==='game')stopInputs()})
const effects=$('#effects'),pen=effects.getContext('2d')
function ring(p,r,color,fill=false){
 if(!p||r<=0)return
 pen.beginPath();pen.arc(p[0],p[1],r,0,Math.PI*2);pen.strokeStyle=pen.fillStyle=color;pen.lineWidth=2;fill?pen.fill():pen.stroke()
}
function overlay(){
 const w=innerWidth,h=innerHeight
 if(effects.width!==w||effects.height!==h){effects.width=w;effects.height=h}
 pen.clearRect(0,0,w,h)
 const s=status,a=actors[0]
 if(s.pressure){const g=pen.createRadialGradient(w/2,h/2,h*.32,w/2,h/2,w*.54);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(255,20,35,'+(.26+.11*Math.cos(time*6.28))+')');pen.fillStyle=g;pen.fillRect(0,0,w,h)}
 for(const p of actors){
  if(p.orb)continue
  const pos=project([p.x,p.y,p.z+3.22])
  if(!pos)continue
  if(p.shield)ring(project([p.x,p.y,p.z+1.4]),1.8*h/pos[2],'#46ffff')
  if(p.power>.015)ring(pos,5+p.power*6,p.power>.98?'#ff6a38':'#ffe351',true)
  else if(p.id)ring(pos,4,p.side>0?'#37f8ff':'#ff5952',true)
 }
 balls.forEach(b=>{
  if(b.state===3)return
  const p=project([b.x,b.y,b.z])
  if(!p)return
  if(b.state===2){
   const path=tails[b.id]??=[];path.push([b.x,b.y,b.z]);if(path.length>9)path.shift()
   path.forEach((pt,i)=>ring(project(pt),Math.min(24,h*.34/p[2])*(i+1)/10,b.power>.95?'#ff67348c':'#34f9ff75',true))
  }else tails[b.id]=[]
  if(b.state===0)ring(project([b.x,b.y,b.z+.8]),5,b.side===1?'#4cfaff':b.side===-1?'#ff5353':'#ffdb39',true)
 })
 guide.forEach((v,i)=>{if(i>0)ring(project(v),i===30?10:2.7,a.power>=1?'#ff9447':'#fffac9',i!==30)})
 if(!s.charging&&wind){wind.stop();wind=null}
 const text=(id,x)=>{if($(id).textContent!==x)$(id).textContent=x}
 text('#score',s.blue+'    '+Math.floor(s.left/60)+':'+String(Math.floor(s.left%60)).padStart(2,'0')+'    '+s.red)
 text('#count',s.countdown>0?String(Math.ceil(s.countdown)):s.left>74.5?'GO!':'')
 text('#notice',s.charging?(cancel?'CANCEL':Math.round(a.power*100)+'%   '+(s.curve?'CURVE':'POWER')):s.notice)
 const self=balls[2]
 $('#throw').hidden=a.orb&&self?.state===2
 text('#throw',a.orb?(self?.state===1?'THROW':'CALL'):s.held<0?'CATCH':s.charging?'AIM':'THROW')
 $('#throw').classList.toggle('ready',s.ready&&s.held<0)
 $('#pickup').classList.toggle('ready',s.ready&&s.held>=0)
 $('#throw').dataset.key=a.orb?'F':s.held<0?'C':'Space'
 $('#pickup').dataset.key=s.held>=0?'C':'E'
 $('#pickup').hidden=a.orb||s.charging;text('#pickup',s.held>=0?'CATCH':'PICK UP')
 $('#pickup').style.opacity=s.pick||s.held>=0?1:.62
 $('#skill').hidden=a.orb||s.charging||hero===0||hero===5;text('#skill',s.cd>0?s.cd.toFixed(1):skills[hero])
 $('#dash').hidden=a.orb||s.charging;text('#dash',s.dash>0?s.dash.toFixed(1):'DASH')
}
function loop(t){
 const dt=Math.min(.09,(t-last)/1000);last=t
 if(loaded&&view!=='end'&&!document.hidden&&(view!=='home'||scrollY<innerHeight)){
  if(view==='game'){
   if(keys.size)keyboard(dt)
   stepTime+=dt*120;let steps=Math.floor(stepTime);stepTime-=steps;guide.length=0;balls.length=0
   frame(steps);music()
  }
  render(view!=='game'&&reduced.matches?0:dt);$('#stage').classList.add('live')
  if(view==='game'){overlay();if(status.over)finish(false)}
  else pen.clearRect(0,0,effects.width,effects.height)
 }
 requestAnimationFrame(loop)
}
hero=Number(localStorage.hero??1);court=Number(localStorage.court??0);choose(0)
$('#go').disabled=true
const drills={
 Throw:[
 ['throw','Pick up and throw','Walk up to a loose ball and tap Pick Up (E). Hold Throw (Space) to charge, drag to aim or use the arrow keys, then release. Pull down or press X to cancel. You cannot move or catch while charging.'],
 ['curve','Bend a throw','Hold Throw and aim first. Move the left stick sideways (A or D) to bend the flight around a defender. Center the stick for a straight shot. Zoe bends the ball farther.']],
 Catch:[
 ['catch','Time a catch','Watch the ball, then tap Catch (C) when the ring turns green. With empty hands, Space works too. Already carrying a ball? Use the smaller Catch button or C. An early tap locks you out briefly.'],
 ['super','Catch a super shot','A fully charged shot pierces players. Catch it before its first hit to slide back behind a shield. During recoil, incoming shots bounce off and can hit either team, including your teammates. Later catches stop the ball without the shield.']],
 Abilities:[
 ['skip','Kai / Skip','With a ball in hand, tap Skip (Q) before charging. The shot gives the defender less time to catch.'],
 ['curve','Zoe / Curve','Zoe has extra curve reach. Hold Throw (Space) and steer the left stick sideways (A or D). No skill button needed.'],
 ['decoy','Rin / Decoy','Tap Decoy (Q), charge and release. A second ball bends the opposite way to distract defenders. Only the real ball can hit.'],
 ['boost','Max / Boost','Tap Boost (Q) before throwing for a fast shot. Charge it all the way if you also want to pierce.'],
 ['parry','Luna / Parry','Tap Parry (Q) just before impact. Shots bounce off while the ring is active. Watch the cooldown before trying again.'],
 ['dash','Leo / Dash','Move and tap Dash (Shift or Q). When ready, Leo automatically uses a longer dash with a brief invulnerable window.'],
 ['phase','Flux / Phase','Choose Playground. Tap Phase (Q) before throwing to send the ball through cover. You still need to aim.']],
 'Play as the ball':[
 ['roll','Roll and push','Roll with the left stick (WASD). Cross midfield to get home. Push loose balls and other players in ball form by rolling into them. They can push back. On your side, tap Call (F).'],
 ['push','Push another player','Roll into the back or side of a player in ball form. Keep pressing forward to move them away from a pickup. If they roll against you, the two pushes can cancel out.'],
 ['rescue','Get back in play','When a teammate carries you, tap Throw (F) to request a launch. On a normal allied throw, steer with the left stick or A and D. Center to stop steering. Hit a rival to turn back into a player.']]
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clip=$('#example')
function lesson(group,index){
 const [file,label,copy]=drills[group][index]
 $('#lesson').textContent=copy
 all('.chapters button').forEach((el,i)=>el.setAttribute('aria-pressed',i===index))
 clip.setAttribute('aria-label',label)
 clip.src='lessons/'+file+'.mp4?v=8'
 clip.poster=file==='curve'?'curve.png':file==='super'?'shield.png':file==='roll'?'roll.png':''
 if(!reduced.matches&&view==='home'&&clip.getBoundingClientRect().top<innerHeight)clip.play().catch(()=>{})
}
function category(group){
 all('.drills button').forEach(el=>el.setAttribute('aria-pressed',el.textContent===group))
 $('.chapters').replaceChildren(...drills[group].map((item,i)=>{
  const button=document.createElement('button')
  button.textContent=item[1];button.onclick=()=>lesson(group,i);return button
 }))
 lesson(group,0)
}
for(const group of Object.keys(drills)){
 const button=document.createElement('button');button.textContent=group
 button.onclick=()=>category(group);$('.drills').append(button)
}
category('Throw')
new IntersectionObserver(entries=>{
 if(!entries[0].isIntersecting)clip.pause()
 else if(!reduced.matches&&view==='home')clip.play().catch(()=>{})
},{threshold:.4}).observe(clip)
if(/Android/.test(navigator.userAgent)){$('#ios').open=false;$('#android').open=true}
$('.iphone').onclick=()=>{$('#ios').open=true}

initScene().then(()=>{$('#go').disabled=false;$('#go').textContent='START MATCH';requestAnimationFrame(loop)}).catch(fail)
if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 const installed=!!sw.controller
 sw.addEventListener('controllerchange',()=>{
  if(installed&&document.body.dataset.view==='home')location.reload()
 },{once:true})
 sw.register('./sw.js',{updateViaCache:'none'}).catch(console.warn)
}