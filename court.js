// Court feedback is projected from the same coordinates used by collision detection.
const effects=$('#effects'),pen=effects.getContext('2d')
const traces=['','#7effcd','#ffa245','#ed66ff','#a5dcff','#ffff47','#5cffff','#ffb05c']
const azure='#39edf6',red='#ff626b',gold='#ffda37',ink='#101633'
const crests=['','#e19c6b','#e6edff',gold,'#5effe4','#50bdff','#bf85ff','#ff7bde','#ff8962','#ffed9d']
const sideColor=s=>s===1?azure:s===-1?red:gold
const rgb=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0')
function scoreText(label){
 $('#score').classList.remove('teams','overtime','urgent')
 textOf('#score',label)
}
const textOf=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t}
const point=(a,z=0)=>project([a.x,a.y,a.z+z])
const playLog=[]
window.playEvent=(row,kind,hero,name,label,ally,age)=>{
 if(row<0)playLog.length=0
 else if(row<5)playLog[row]={kind,hero,name,label,ally,age}
}
function drawFeed(w,h){
 const base=Math.min(h/720,w/1000),sum=playLog.reduce((n,e)=>n+(e.kind===4?75:55),0)
 const scale=base*Math.min(1,315/Math.max(1,sum))
 pen.save();pen.translate(w-272*scale,94*base);pen.scale(scale,scale)
 for(const e of playLog){
  const out=e.kind===4,height=out?71:51,cy=height/2,r=out?29:22,tint=e.ally?azure:'#ff9799'
  const incoming=reduced.matches?1:unit(e.age*7)
  pen.save();pen.globalAlpha=incoming*unit((4.2-e.age)*2.5);pen.translate(67*(1-incoming)**2,0)
  const shape=(pts,color)=>{
   pen.beginPath();pts.forEach(([x,y])=>pen.lineTo(x,y));pen.closePath();pen.fillStyle=color;pen.fill()
  }
  shape([[18,0],[258,0],[247,height],[7,height]],e.ally?'#143c63f0':'#5d2039f0')
  shape([[251,0],[258,0],[247,height],[240,height]],tint)
  ring([34,cy],r+2,tint,true);ring([34,cy],r,ink,true)
  pen.save();pen.clip();if(avatars[e.hero])pen.drawImage(avatars[e.hero],34-r,cy-r,r*2,r*2);pen.restore()
  pen.textAlign='center';pen.textBaseline='middle'
  const write=(s,y,size,color)=>{pen.font=size+'px Sport';pen.fillStyle=color;pen.fillText(s,155,y,175)}
  if(out){
   write(e.ally?Words.t('ALLY ELIMINATED'):Words.t('ENEMY ELIMINATED'),13,17,tint);write(e.name,35,23,'#fff');write(e.label,56,18,gold)
   pen.beginPath();pen.rect(0,0,reduced.matches?236:236*unit((e.age-.06)*5.8),70);pen.clip()
   shape([[3,56],[72,29],[48,33],[95,20],[42,43],[54,40]],'#34051c')
   shape([[3,54],[71,27],[48,31],[92,19],[42,40],[54,39]],'#ff293f')
   shape([[13,62],[52,45],[47,50],[78,39]],'#ff645d')
   pathLine([[12,49],[56,33]],'#ffb4a3',1.5)
  }else{
   write(e.name,15,22,'#fff');write(e.label,36,18,e.kind===3?'#78ffbc':e.kind===6?gold:tint)
  }
  pen.restore();pen.translate(0,height+4)
 }
 pen.restore()
}
function ring(p,r,color,fill=false,width=2){
 if(!p||r<=0)return
 pen.beginPath();pen.arc(p[0],p[1],r,0,Math.PI*2);pen.strokeStyle=pen.fillStyle=color;pen.lineWidth=width;fill?pen.fill():pen.stroke()
}
function ribbon(label,x,y,size,color=gold,bg=ink){
 pen.textAlign='center';pen.textBaseline='middle';pen.font=size+'px Sport'
 const w=pen.measureText(label).width+size*1.4,r=size*.68
 pen.beginPath();pen.moveTo(x-w/2+4,y-r);pen.lineTo(x+w/2+4,y-r);pen.lineTo(x+w/2-4,y+r);pen.lineTo(x-w/2-4,y+r);pen.closePath()
 pen.fillStyle=bg;pen.fill();pen.fillStyle=color;pen.fillText(label,x,y)
}
function pathLine(points,color,width){
 pen.beginPath();let clear=true
 for(const p of points){
  if(!p){clear=true;continue}
  if(clear)pen.moveTo(p[0],p[1]);else pen.lineTo(p[0],p[1])
  clear=false
 }
 pen.strokeStyle=color;pen.lineJoin='round';pen.lineCap='round';pen.lineWidth=width;pen.stroke()
}
function arrowAt(pos,color,size){
 if(!pos)return
 const [x,y]=pos
 pathLine([[x-size,y-size*.35],[x,y+size*.25],[x+size,y-size*.35]],ink,size*.72)
 pathLine([[x-size,y-size*.35],[x,y+size*.25],[x+size,y-size*.35]],color,size*.42)
}
// Trim is shared with the profile. It stays outside the player's face and jersey.
function drawTrim(id,x,y,scale,pen){
 const pathLine=(points,color,w)=>{
  pen.beginPath();points.forEach(([u,v],i)=>i?pen.lineTo(u,v):pen.moveTo(u,v))
  pen.strokeStyle=color;pen.lineWidth=w;pen.stroke()
 }
 const ring=([u,v],r,color)=>{pen.beginPath();pen.arc(u,v,r,0,Math.PI*2);pen.fillStyle=color;pen.fill()}
 const tint=frameTints[id]
 pen.save();pen.translate(x,y);pen.scale(scale,scale)
 for(const sign of [-1,1]){
  pen.save();pen.scale(sign,1)
  pathLine([[55,-206],[95,-206],[95,-165]],tint,7)
  pathLine([[76,-207],[96,-207],[96,-188]],'#fff',3)
  if(id===8){
   pathLine([[104,-165],[84,-124],[102,-130],[88,-90]],'#4765ff',9)
   pathLine([[101,-167],[82,-126],[101,-131],[89,-94]],tint,4)
  }else if(id===9){
   pathLine([[67,-210],[99,-216],[88,-201],[107,-176],[90,-181],[97,-134]],'#cf3951',8)
   pathLine([[58,-202],[68,-221],[72,-211],[101,-217],[89,-203],[109,-182],[88,-190]],tint,5)
   pathLine([[88,-174],[100,-158],[94,-159],[95,-135]],gold,4)
  }else if(id===10){
   const phase=time*2+(sign<0?Math.PI:0)
   pen.translate(94,-120);pen.rotate(.21);pen.beginPath();pen.ellipse(0,0,12,63,0,0,Math.PI*2)
   pen.strokeStyle='#72faff';pen.lineWidth=2;pen.stroke()
   ring([12*Math.cos(phase),63*Math.sin(phase)],6,'#fff',true);ring([0,0],7,tint,true)
  }else if(id===11){
   for(let n=0;n<5;n++)pathLine([[91,-146+16*n],[97,-157+16*n]],n%2?'#69ffe1':'white',6)
   for(let n=0;n<3;n++)ring([89-11*n,-203-4*(n%2)],9-1.5*n,n%2?'#75f7dd':tint,true)
  }
  pen.restore()
 }
 pen.restore()
}
function deluxeTrail(id,from,to,t,r,index){
 if(!from||!to||r<.7)return
 const dx=to[0]-from[0],dy=to[1]-from[1],len=Math.hypot(dx,dy)
 if(len<.01)return
 const nx=-dy/len,ny=dx/len
 pen.globalAlpha=t
 if(id===6){
  const phase=round.now*10+index*.71,amp=Math.min(34,3+r),a=amp*Math.sin(phase+.71),b=amp*Math.sin(phase)
  for(const sign of [-1,1])pathLine([[from[0]+sign*nx*a,from[1]+sign*ny*a],[to[0]+sign*nx*b,to[1]+sign*ny*b]],sign>0?'#66ffff':'#c69cff',Math.max(.8,r*.22))
 }else if(id===7&&index%3===0){
  const dist=Math.min(44,7+1.1*r)*(index%2?-1:1),u=to[0]+nx*dist,v=to[1]+ny*dist,d=Math.min(36,6+2*r)
  pathLine([[u-dx/len*d,v-dy/len*d],[u,v]],'#ff812d',Math.max(1,r*.19))
  pen.save();pen.translate(u,v);pen.beginPath()
  for(let i=0;i<8;i++){const R=Math.min(11,1.5+r*.39)*(i%2?.32:1);pen.lineTo(R*Math.cos(i*Math.PI/4),R*Math.sin(i*Math.PI/4))}
  pen.fillStyle=index%2?gold:'#fff1c5';pen.fill();pen.restore()
 }
}
function drawLineup(w,h){
 const mid=h/2
 for(const a of actors){
  const {px,y,scale}=frameLayout(a,w,h)
  const floor=mid+y*scale
  const primary=a.id===0
  pen.strokeStyle=frameTints[a.frame];pen.lineWidth=4*scale
  pen.beginPath();pen.moveTo(px-94*scale,floor);pen.lineTo(px-94*scale,floor-177*scale)
  pen.lineTo(px-77*scale,floor-207*scale);pen.lineTo(px+94*scale,floor-207*scale)
  pen.lineTo(px+94*scale,floor-32*scale);pen.lineTo(px+79*scale,floor);pen.closePath();pen.stroke()
  drawTrim(a.frame,px,floor,scale,pen)
  if(a.frame===7){pen.strokeStyle='#fffff9';pen.lineWidth=1.8*scale;pen.stroke()}
  ribbon(heroes[a.h],px,floor+17*scale,24*scale,primary?ink:'#fff',primary?gold:ink)
  pen.font=(17*scale)+'px Body';pen.fillStyle=primary?gold:'#ebf2ff'
  pen.fillText(a.name,px,floor+44*scale,156*scale)
  if(a.crest)for(const s of [-1,1]){
   const x=px+s*99*scale
   pathLine([[x,floor-193*scale],[x,floor-11*scale]],crests[a.crest],3*scale)
   for(let j=0;j<Math.ceil(a.crest/3);j++)ring([x,floor-(122+j*11)*scale],4*scale,crests[a.crest],true)
  }
  if(a.captain||a.title)ribbon(a.captain?Words.t('CAPTAIN'):cap(a.title),px,floor-202*scale,17*scale,a.captain?ink:crests[a.crest]||gold,a.captain?gold:ink)
 }
 const unit=frameLayout(actors[0],w,h).scale
 ribbon(soloMode(round.kind)?Words.t('EVERYONE FOR THEMSELVES'):Words.t('YOUR TEAM'),w/2,22*unit,19*unit,azure)
 ribbon(Words.t('RIVALS'),w/2,h-unit*23,19*unit,red)
 const ranked=live.queue?.ranked,duel=actors.length/2+'v'+actors.length/2
 ribbon((ranked?Words.t('RANKED  ')+duel+'   /   ':'')+cap(venues[court]),w/2-230*unit,mid,(ranked?18:24)*unit,ranked?gold:'#fff')
 ribbon(cap(modes[round.kind][1])+(ranked?'':'   '+duel),w/2+230*unit,mid,22*unit,'#fff')
}
function spark(pos,t,color,scale,n=16){
 if(!pos||t<0||t>=1)return
 const [x,y]=pos
 pen.save();pen.globalAlpha=(1-t)**.65
 for(let i=0;i<n;i++){
  const a=2.39996*i,dx=Math.cos(a),dy=Math.sin(a),mag=(.22+.08*(i%5))*scale
  const r=(1-(1-t)**2)*mag*1.8
  pen.save();pen.translate(x+dx*r,y+dy*r+scale*(t*t*.7-t*.42))
  pen.rotate(a+t*6)
  pen.fillStyle=i%3?color:'#fffae0'
  pen.fillRect(-.05*scale,-.018*scale,.11*scale,.048*scale)
  pen.restore()
 }
 pen.restore()
 ring(pos,scale*(.25+.7*t),color+Math.round(160*(1-t)).toString(16).padStart(2,'0'),false,3*(1-t)+.5)
}
function ghostRing(a,h){
 const center=point(a,1.36+a.lift)
 if(!center)return
 const radius=clamp(1.83*h/center[2],8,.35*h),[x,y]=center
 const glow=pen.createRadialGradient(x,y,radius*.46,x,y,radius)
 glow.addColorStop(0,'#54ffff03');glow.addColorStop(.85,'#46ffff44');glow.addColorStop(1,'#8fffffbb')
 ring(center,radius,glow,true);ring(center,radius,'#aaffff',false,2.2)
 pen.save();pen.translate(x,y);pen.rotate(round.now*1.6)
 for(let n=0;n<5;n++){
  pen.beginPath();pen.arc(0,0,radius*1.08,n*1.257,n*1.257+.8)
  pen.strokeStyle='#9efbff';pen.lineWidth=Math.max(1,radius*.032);pen.stroke()
 }
 pen.restore()
}
const meterSlots=[]
function drawStacks(a,scale){
 if(sea.on||!a.cost||a.up>0||a.morph>0||round.mode!==1)return
 const head=point(a,3.10+a.lift)
 if(!head||head[2]<1.2||head[0]<0||head[0]>stage.clientWidth||head[1]<0||head[1]>stage.clientHeight)return
 const self=!a.id&&!follow.active,ally=a.side===1&&!soloMode(round.kind)
 const color=self?'#56ff9a':ally?'#4caaff':'#ff526d'
 const hot=a.armed||a.stacks>=a.cost,width=self?82:clamp(1650/head[2],42,66),height=self?14:11
 const offset=a.emote>0?92:a.daze>0?72:a.power>.01||a.armor||a.ward>0?53:14
 const x=head[0]/scale,initial=Math.max(111,head[1]/scale-offset)
 let y=initial
 for(let i=0;i<meterSlots.length;i++){
  const p=meterSlots[i]
  if(Math.abs(p.x-x)<(p.width+width)/2+9&&Math.abs(p.y-y)<19){y=p.y-20;i=-1}
 }
 if(y<95)y=initial+20
 meterSlots.push({x,y,width})
 pen.save();pen.translate(x*scale,y*scale);pen.scale(scale,scale);pen.transform(1,0,-.16,1,0,0)
 const left=-width/2,step=width/a.cost
 if(hot){pen.fillStyle=color;pen.globalAlpha=.4;pen.fillRect(left-6,-height/2-5,width+12,height+10);pen.globalAlpha=1}
 pen.fillStyle=ink;pen.fillRect(left-4,-height/2-3,width+8,height+6)
 pen.fillStyle=color;pen.fillRect(left-2,-height/2-2,width+4,height+4)
 for(let i=0;i<a.cost;i++){
  pen.fillStyle=ink;pen.fillRect(left+i*step,-height/2,step,height)
  pen.fillStyle=a.armed||i<a.stacks?color:color+"36";pen.fillRect(left+i*step+1,-height/2+1,step-2,height-2)
 }
 if(hot){pen.fillStyle='white';pen.fillRect(left,-height/2,width,2)}
 pen.fillStyle=color;pen.beginPath()
 if(self){pen.moveTo(-5,10);pen.lineTo(5,10);pen.lineTo(0,15)}
 else if(ally)pen.arc(left-5,0,3.5,0,Math.PI*2)
 else{pen.moveTo(left-10,-5);pen.lineTo(left-3,0);pen.lineTo(left-10,5)}
 pen.fill();pen.restore()
}
function personFx(a,h){
 const scale=h/720
 if(a.contact>0){
  const p=project([a.cx,a.cy,a.cz]),t=unit(1-a.contact/.215)
  if(p){
   const r=clamp(vp[5]*h*.228/p[2],10*scale,75*scale)
   pen.save();pen.globalAlpha=1-t
   if(quietFlashes())ring(p,r,gold,false,3*scale)
   else{
    if(t<.57)ring(p,r*(1-t),gold,true)
    ring(p,r*(1+1.5*t),ink,false,7*scale);ring(p,r*(1+1.5*t),'white',false,4*scale)
    spark(p,t,'#fffbcd',r*2.9,7)
   }
   pen.restore()
  }
 }
 if(a.out){
  if(a.shatter>0)spark(project([a.sx,a.sy,a.sz]),1-a.shatter/.72,colors[a.h],112*scale,28)
  return
 }
 if(a.orb){
  const b=balls[2+a.id]
  if(a.trick&&a.emote>0&&b?.state===0){
   const spot=project([b.x,b.y,b.z+.08])
   if(spot)stickerFrame(pen,()=>{
    pen.scale(scale,scale)
    paintReaction(a.emoteId,spot[0]/scale,spot[1]/scale,clamp(354/spot[2],10,58),a.emote,true)
   })
  }
  return
 }
 const pos=point(a,3.31)
 if(!pos)return
 const [x,y]=pos,color=soloMode(round.kind)&&a.id?red:sideColor(a.side)
 if(a.up>0)ribbon(a.id===0?Words.t('YOU'):color===red?Words.t('RIVAL'):Words.t('ALLY'),x,y-17*scale,18*scale,ink,color)
 if(a.daze>0)ribbon(Words.t('STUN  ')+a.daze.toFixed(1),x,y-20*scale,18*scale,ink,gold)
 else if(a.shield>0||a.ward>0){
  ghostRing(a,h)
  if(a.ward>0){
   const center=point(a,1.36+a.lift)
   if(center){
    pen.beginPath();pen.arc(center[0],center[1],clamp(2.05*h/center[2],9,.39*h),-Math.PI/2,Math.PI*(2*a.ward/15-.5))
    pen.lineWidth=scale*3;pen.strokeStyle=a.caster===a.id?gold:color;pen.stroke()
   }
  }
 }
 if(a.blitz>0||a.overclock>0){
  const foot=point(a,.18)
  if(foot){
   pen.save();pen.translate(foot[0],foot[1]);pen.scale(1,.45);pen.rotate(round.now*4)
   for(let i=0;i<3;i++){
    pen.beginPath();pen.arc(0,0,clamp(h*.77/foot[2],10,110),2.094*i,2.094*i+1.5)
    pen.strokeStyle=a.blitz>0?gold:'#cf94ff';pen.lineWidth=4*scale;pen.stroke()
   }
   pen.restore()
  }
 }
 if(a.power>.01){
  const charged=a.power>.98,sz=clamp(1020*scale/pos[2],16*scale,48*scale)
  const fill=charged?'#fff25f':a.power>.75?'#ff6e45':gold
  ring(pos,sz*.41+2,'#0b1837df',true)
  pen.beginPath();pen.arc(x,y,sz*.39,-Math.PI*.5,(2*a.power-.5)*Math.PI);pen.strokeStyle=fill;pen.lineWidth=4*scale;pen.stroke()
  if(charged){
   ring(pos,sz*(.57+Math.sin(time*15)*.068),'#ffee83',false,3*scale)
  }
 }else if(a.id&&!a.cost)ring(pos,Math.max(3,6*scale),color,true)
 if(a.armor||a.armorPulse>0){
  pen.save()
  const q=a.armor?0:unit(1-a.armorPulse/.65)
  pen.globalAlpha=1-q
  ring(pos,Math.max(5,(11+25*q)*scale),gold,false,Math.max(1,3*scale))
  if(a.armor){
   const r=Math.max(3,6*scale)
   pen.beginPath();pen.moveTo(x,y-r);pen.lineTo(x+r,y-r*.52);pen.quadraticCurveTo(x+r,y+r*.55,x,y+r);pen.quadraticCurveTo(x-r,y+r*.55,x-r,y-r*.52);pen.closePath();pen.fillStyle=gold;pen.fill()
  }
  pen.restore()
 }
 if(a.captain)ribbon('C',x+18*scale,y,16*scale,ink,gold)
 if(a.emote>0&&x>0&&x<innerWidth&&y>0){
  const head=point(a,3.1+a.lift)
  if(head)stickerFrame(pen,()=>{
   pen.scale(scale,scale)
   const r=a.id===0&&!follow.active?29:clamp(620/head[2],19,26)
   paintReaction(a.emoteId,clamp(head[0]/scale,3.2*r,innerWidth/scale-3.2*r),Math.max(158,head[1]/scale-r-6),r,a.emote,a.id===0&&!follow.active||a.side===1&&!soloMode(round.kind))
  })
 }
 if(a.id===0&&round.mode===1&&!follow.active)dashSignal(a,scale)
 drawStacks(a,scale)
}
// The primary pad throws or catches. The auxiliary pad drops or picks up.
const can={throw:1,catch:2,pickup:4,skill:8,dash:16,call:32,emote:64,drop:128,ult:256}
const seconds=t=>(Math.ceil(t*10)/10).toFixed(1)
let priorActions=null,gained=0,dashAt=-1,previousMoment=-1
function trackActions(active){
 const next=cue.actions
 gained=active&&priorActions!==null&&round.now>=previousMoment?next&~priorActions:0
 if(!active||round.now<previousMoment)dashAt=-1
 if(gained&can.dash)dashAt=round.now
 priorActions=active?next:null;previousMoment=round.now
}
function dashSignal(a,scale){
 const pos=point(a,.08)
 if(!pos)return
 const ready=cue.actions&can.dash,boost=round.extra||a.move===5&&status.cd<=0
 const wait=cue.dashLeft
 const flash=ready&&!quietFlashes()?unit(1-(round.now-dashAt)/.34):0
 const tint=ready?boost?gold:azure:'#353535',fg=ready?ink:'#f5f5f5'
 let x=pos[0]+116*scale
 const y=clamp(pos[1]-19*scale,155*scale,665*scale)
 if(x>innerWidth-83*scale||x>innerWidth-388*scale&&y>355*scale)x=pos[0]-116*scale
 pen.save()
 pen.translate(clamp(x,85*scale,innerWidth-85*scale),y)
 const k=scale*(1+.105*flash*Math.sin((1-flash)*Math.PI*1.55))
 pen.scale(k,k)
 function patch(w,h,color){
  pen.beginPath();pen.moveTo(-w+8,-h);pen.lineTo(w,-h);pen.lineTo(w-8,h);pen.lineTo(-w,h);pen.closePath()
  pen.fillStyle=color;pen.fill()
 }
 if(flash)patch(68+(1-flash)*19,25+(1-flash)*10,'rgba(255,255,255,'+flash+')')
 patch(67,25,ink);patch(63,21,tint)
 pen.textAlign='center';pen.textBaseline='middle';pen.fillStyle=fg
 if(ready){
  for(const d of [-45,-31])pathLine([[d,-9],[d+7,0],[d-3,9]],ink,6)
  pen.font='26px Sport';pen.fillText(round.extra?Words.t('DASH +'):Words.t('DASH'),16,1)
 }else{
  pen.font='22px Sport';pen.fillText(Words.t('DASH'),-21,-1)
  pen.font='25px Sport';pen.fillText(wait>0?seconds(wait):'--',32,-1)
  if(wait>0)pen.fillRect(-59,14,115*unit(1-wait/cue.dashTime),4)
 }
 pen.restore()
}
function stateOfPad(id,bit,tint,cd=0){
 const el=$('#'+id),ready=(cue.actions&bit)!==0
 el.classList.toggle('waiting',!ready)
 el.style.setProperty('--tint',tint)
 el.setAttribute('aria-disabled',String(!ready))
 if(cd>0)el.dataset.wait=seconds(cd)
 else delete el.dataset.wait
 if(!ready)el.classList.remove('relit')
 else if(gained&bit&&!el.hidden&&!quietFlashes()){
  el.classList.remove('relit');void el.offsetWidth;el.classList.add('relit')
 }
}
function spinGauge(s){
 const stick=$('#stick')
 stick.classList.toggle('spin',s.charging)
 if(!s.charging){
  if(stick.dataset.spin&&!stickTouch)$('#stick i').style.transform=''
  delete stick.dataset.spin
  return
 }
 stick.dataset.spin=(s.curve===0?Words.t('STRAIGHT'):Math.round(Math.abs(s.curve)*100)+'% '+(s.curve>0?'R':'L'))
 $('#stick i').style.transform='translateX('+(s.curve*132)+'%)'
}
function runnerMist(b,h){
 if(!b.mist)return
 const p=project([b.x,b.y,b.z+.35])
 if(!p)return
 const r=Math.min(h*.31,h*2.45/p[2])
 pen.save()
 pen.translate(p[0],p[1])
 const fog=pen.createRadialGradient(0,0,0,0,0,1)
 fog.addColorStop(0,'#d8e2fa');fog.addColorStop(1,'#adb7d900')
 pen.fillStyle=fog;pen.globalAlpha=Math.min(.33,b.mist*.135)
 for(let i=0;i<7;i++){
  const a=i*2.4+round.now*.95,t=Math.sin(a)
  pen.save();pen.translate(i?r*.51*Math.cos(a):0,r*(.18*t-.04*i));pen.scale(.66*r,r*(.5+.06*t))
  pen.beginPath();pen.arc(0,0,1,0,Math.PI*2);pen.fill();pen.restore()
 }
 pen.restore()
}
function ballFx(b,h){
 if(b.state!==2)tails[b.id]=[]
 if(b.state===3)return
 const p=b.pin?project(b.pin):point(b)
 if(!p)return
 const tone=sideColor(b.side)
 if(b.state===2){
  const history=tails[b.id]??=[]
  const last=history.at(-1)
  if(last&&Math.hypot(b.x-last[0],b.y-last[1])>13)history.length=0
  if(!last||last[0]!==b.x||last[1]!==b.y)history.push([b.x,b.y,b.z])
  const limit=b.signature?25:19
  if(history.length>limit)history.splice(0,history.length-limit)
  const path=history.map(project)
  const trace=actors[b.source]?.trail,season=(actors[b.source]?.skin??0)-27
  const streak=b.source===0?earnedEffects?.streak??0:0
  const halo=streak>=10?'#f884ff':streak>=5?'#ff7143':streak>=3?gold:season>=0?['#ffb838','#59ffcd','#ff6d5c','#bc93ff','#9deaff'][season]:traces[trace]
  const size=clamp(.42*h/p[2],2,h*.06)*(1+.35*b.chain||1)
  pen.save()
  for(let i=1;i<path.length;i++){
   const t=i/path.length
   pen.globalAlpha=t*.63
   if(halo)pathLine([path[i-1],path[i]],halo,(.36+b.power)*size*1.85*t)
   pathLine([path[i-1],path[i]],tone,(.36+b.power)*size*1.35*t)
   if(b.power>.8)pathLine([path[i-1],path[i]],'#ffecbd',.41*size*t)
   if(streak>=3&&i%3===0){
    const d=Math.min(h*.045,size*t*1.28),phase=round.now*5+i
    pen.fillStyle=halo;pen.beginPath()
    pen.arc(path[i][0]+d*Math.cos(phase),path[i][1]+d*Math.sin(phase),h*(.002+.00043*Math.min(10,streak)),0,2*Math.PI);pen.fill()
   }
   if(season>=0&&i%2===0){
    const phase=round.now*(4+season)+(path.length-1-i)*(.9-.1*season),d=size*t*(1.1+.18*trace)
    const x=path[i][0]+d*Math.cos(phase),y=path[i][1]+d*Math.sin(phase),r=1+size*t*.32
    pen.strokeStyle=trace===2&&i%4===0?azure:trace>=1&&i%4!==0?gold:halo
    pen.lineWidth=Math.max(1,r*.42);pen.beginPath()
    if(season===2)pen.arc(x,y,r,0,2*Math.PI)
    else if(season===1){pen.moveTo(...path[i].slice(0,2));pen.lineTo(x,y)}
    else{pen.moveTo(x-r,y);pen.lineTo(x+r,y);pen.moveTo(x,y-r);pen.lineTo(x,y+r)}
    pen.stroke()
   }else if(trace>=6)deluxeTrail(trace,path[i-1],path[i],t,size*t,path.length-1-i)
  }
  pen.restore()
  if(b.flash||b.chain)ring(p,size*1.3,tone,false,2)
  if(b.signature||[3,5].includes(actors[b.source]?.trail)){
   pen.save();pen.translate(p[0],p[1]);pen.rotate(4*round.now);pen.beginPath()
   const r=Math.max(7,size*1.6)
   for(let i=0;i<8;i++){const d=i%2?.41*r:r;pen.lineTo(d*Math.cos(i*Math.PI/4),d*Math.sin(i*Math.PI/4))}
   pen.closePath();pen.strokeStyle=gold;pen.lineWidth=1.7;pen.stroke();pen.restore()
  }
  if(!actors[0].orb&&cue.threat===b.id&&cue.eta<.65){
   const ready=status.ready&&(cue.actions&can.catch)
   ring(p,Math.max(9,size)+Math.max(6,28*cue.eta),ready?'#53ff91':'#fff9ed',false,Math.max(2,h*.006))
  }
 }else if(b.state===0&&!b.fall&&b.id!==2)arrowAt(point(b,.94),b.hot||soloMode(round.kind)&&b.side!==0?red:sideColor(b.side),clamp(160/p[2],5,15))
 if(b.state===2||b.state===1&&(b.side||actors[b.owner]?.power)){
  const k=h/720,r=clamp((b.side?.51:.414)*vp[5]*h/(2*p[2]),9*k,145*k)
  const superShot=b.flash||b.power>=.99
  if(superShot)ring(p,r+7*k,gold,false,3*k)
  ring(p,r,ink,false,7*k);ring(p,r,tone,false,4*k)
  if((b.state===2?b.source:b.owner)===0&&earnedEffects?.heroHits>=500){
   pen.save();pen.translate(p[0],p[1]);pen.rotate(round.now*3)
   pen.lineWidth=3*k
   for(let i=0;i<3;i++){
    pen.strokeStyle=i===1?'#ff743e':gold
    pen.beginPath();pen.arc(0,0,r+4*k,0,1.36);pen.stroke();pen.rotate(2*Math.PI/3)
   }
   pen.restore()
  }
  if(b.state===2&&b.ultimate>=0){
   pen.save();pen.translate(p[0],p[1]);pen.rotate(-4*round.now)
   pen.strokeStyle=pen.fillStyle=b.ultimate===2?'#ff5088':gold;pen.lineWidth=4*k
   for(let i=0;i<4;i++){
    pen.beginPath();pen.arc(0,0,r+8*k,0,1.01);pen.stroke()
    if(b.ultimate===2){pen.beginPath();pen.moveTo(-7*k,-r-4*k);pen.lineTo(0,-r-20*k);pen.lineTo(7*k,-r-4*k);pen.fill()}
    pen.rotate(Math.PI/2)
   }
   pen.restore()
  }
 }
 if(b.hot&&round.mode!==17)ribbon(round.fuse.toFixed(1),p[0],p[1]-32,h*.031,ink,round.fuse<3?red:gold)
}
function aimTrace(h){
 if(!guide.length)return
 const nodes=guide.map(t=>project(t.pt)),col=status.curve?'#d5a2ff':'#87fbff',scale=h/720
 pathLine(nodes,ink+'97',6*scale);pathLine(nodes,col,4*scale);pathLine(nodes,'#ffffff',1.65*scale)
 ring(nodes.at(-1),8*scale,col,false,3*scale)
 const mid=nodes[32]
 if(mid&&status.curve)ring(mid,6*scale,col,true)
 if(!round.lab)return
 for(const d of [-1,1])pathLine(guide.map(({pt,ox,oy})=>project([pt[0]+ox*d,pt[1]+oy*d,pt[2]])),gold+'bd',1.8*scale)
 const {ox,oy}=guide[0],r=Math.hypot(ox,oy)
 for(const a of actors)if(!a.orb&&(soloMode(round.kind)?a.id:a.side<0)){
  pathLine(Array.from({length:33},(_,i)=>project([a.x+r*Math.cos(Math.PI*i/16),a.y+r*Math.sin(Math.PI*i/16),a.z+.06])),red,2.2*scale)
 }
 ring(nodes[0],6*scale,gold,true)
 if(nodes[0])ribbon(Words.t('RELEASE'),nodes[0][0]+61*scale,nodes[0][1]-21*scale,17*scale)
 ribbon(Words.t('AIM LAB   ')+Math.round(status.heading/deg)+'°   /   '+r.toFixed(2)+' m',170*scale,131*scale,20*scale,azure)
}
function overlay(){
 const w=innerWidth,h=innerHeight,s=status,a=actors[0],k=round
 const density=Math.max(1,Math.min(2.5,pixelRatio(w,h))),pw=Math.round(w*density),ph=Math.round(h*density)
 if(effects.width!==pw||effects.height!==ph){effects.width=pw;effects.height=ph}
 pen.setTransform(pw/w,0,0,ph/h,0,0)
 pen.clearRect(0,0,w,h)
 const replay=k.mode===17,line=k.mode===8&&s.countdown>2,active=k.mode===1
 const allowed=active&&!a.out&&!follow.active
 syncRiderGrip(allowed,a,s)
 $('#watchBar').hidden=!follow.active
 if(follow.active)textOf('#watchBar span',actors[k.viewer]?.name||follow.name)
 trackActions(allowed)
 $('#transport').hidden=!replay;$('#pause').hidden=follow.active||replay||!active&&!(k.mode===8&&live.queue);$('#emote').hidden=!allowed||k.kind===7||a.orb&&(!s.canMove||balls[2]?.state!==0||balls[2].settle>0)
 const reactionKey=a.orb?'G':'F'
 if($('#emote').dataset.key!==reactionKey){
  $('#emote').dataset.key=reactionKey
  $('#emote span').textContent=a.orb?Words.t('TRICKS'):Words.t('EMOTE')
  $('#emote').setAttribute('aria-label',a.orb?'Ball tricks. Drag or hold G and press 1 to 5.':'Emotes and dances. Drag or hold F and press 1 to 5.')
 }
 if(reactionFan&&($('#emote').hidden||!(cue.actions&can.emote)))closeFan()
 $('#spectator').hidden=!a.out||!active||follow.active
 if(a.out&&active)textOf('#spectator span',Words.t('OUT   /   ')+cap(actors[k.viewer]?.name||Words.t('TEAM')))
 $('#stick').hidden=!allowed||!s.canMove
 $('#throw').hidden=!allowed||(a.orb?!k.canCall:sea.on&&s.held<0)
 $('#pickup').hidden=!allowed||a.orb||s.charging
 const ult=!!(cue.actions&can.ult),integrated=integratedMove(a),skill=$('#skill')
 const orbPower=a.orb&&globalThis.ballMove?.name
 if(orbPower&&ballMove.r>.1){
  const arc=Array.from({length:41},(_,i)=>{
   const theta=ballMove.start+ballMove.span*i/40
   const x=a.x+ballMove.r*Math.cos(theta),y=a.y+ballMove.r*Math.sin(theta)
   return Math.abs(x)>sea.half||Math.abs(y)>sea.end?null:project([x,y,a.z+.07])
  })
  pathLine(arc,'#45f5ff40',h/80)
  pathLine(arc,ballMove.id===0?'white':'#45f5ff',h/(ballMove.id===0?180:360))
 }
 skill.hidden=!allowed||!orbPower&&(a.orb||sea.on||s.charging||integrated&&!ult)
 skill.classList.toggle('ultReady',ult);skill.dataset.key=ult?(integrated?'R':'Q / R'):'Q'
 skill.setAttribute('aria-label',ult?(integrated?'Ultimate (R)':'Skill (Q). Swipe up for Ultimate (R)'):'Skill (Q)')
 textOf('#count',k.intro>0?'':k.mode===8?String(Math.ceil(s.countdown)):k.go>0?Words.t('GO!'):'')
 if(line){
  drawLineup(w,h);scoreText('');textOf('#notice','');return
 }
 if(live.queue?.ranked&&k.mode===8&&k.intro<=0){
  ribbon(cap(modes[k.kind][1])+'   /   '+cap(venues[court]),w/2,h*.30,h*.036)
  ribbon(modes[k.kind][2],w/2,h*.354,Math.min(h*.031,w*.021),'#fff')
 }
 if(s.pressure&&!replay){
  const g=pen.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,w*.54)
  g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(255,20,35,'+(.27+(quietFlashes()?0:.11*Math.cos(time*6.28)))+')')
  pen.fillStyle=g;pen.fillRect(0,0,w,h)
 }
 if([14,16,17].includes(k.kind))for(const side of k.kind===16?[1]:[1,-1]){
  const revive=k.kind===14,x=side*arcade.rx,y=side*arcade.ring,pos=revive?null:project([x,y,.76]),cd=side>0?arcade.cd:arcade.away
  const tint=k.kind===16?gold:side>0?azure:red,progress=side>0?arcade.a:arcade.b
  const ring=Array.from({length:65},(_,i)=>{
   const v=y+3.3*Math.sin(i*Math.PI/32)
   return Math.abs(v)<sea.end?project([x+3.3*Math.cos(i*Math.PI/32),v,.07]):null
  })
  if(revive){
   const reveal=arcade.reveal
   pen.save()
   if(reveal&&!cd&&!quietFlashes())for(let i=0;i<64;i+=4){
    const a=i*Math.PI/32,k=.76+.24*Math.cos(a*4-time*5),base=ring[i]
    const top=project([x+3.3*Math.cos(a),y+3.3*Math.sin(a),.07+reveal*k*(i%16===0?1.18:.52)])
    if(!base||!top)continue
    pen.globalAlpha=.16*reveal;pathLine([base,top],tint,h/90)
    pen.globalAlpha=.71*reveal;pathLine([base,top],tint,h/360)
    if(i%16===0){pen.fillStyle='white';pen.beginPath();pen.arc(...top.slice(0,2),h/288*reveal,0,2*Math.PI);pen.fill()}
   }
   const marks=ring.map((point,i)=>!reveal&&i%4===3?null:point)
   pen.globalAlpha=.16;pathLine(marks,tint,h/120)
   pen.globalAlpha=cd?.25:side>0?.73:.48;pathLine(marks,tint,h/360)
   if(progress){
    const arc=ring.slice(0,1+Math.floor(progress*64/arcade.seconds))
    pen.globalAlpha=.44;pathLine(arc,tint,h/80)
    pen.globalAlpha=1;pathLine(arc,'white',h/180)
   }
   pen.restore()
   continue
  }else{
   pathLine(ring,'#0a122abb',h/94);pathLine(ring,tint,h/225)
  }
  if(pos&&pos[1]>h*.19&&pos[1]<h*.9)ribbon(k.kind===16?Words.t('HOLD'):Words.t('GATE'),pos[0],pos[1],h*.024,tint)
 }
 meterSlots.length=0
 for(const player of actors)personFx(player,h)
 balls.forEach(b=>runnerMist(b,h));balls.forEach(b=>ballFx(b,h));aimTrace(h)
 if(soloMode(k.kind)&&active&&!actors[0].orb)minimap(h)
 if(sea.on)for(let k=0;k<4;k++){
  const p=project([k%2?sea.px:-sea.px,k<2?-sea.py:sea.py,1.9]),n=sea.counts[k]
  if(p)ribbon(n+'/'+sea.pile,p[0],p[1],h*.034,n>0?'#ffffff':'#ff7344')
 }
 if(k.impact>0)spark(project([cue.x,cue.y,cue.z]),1-k.impact/.34,rgb(cue.color),h*.10*cue.power)
 if(cue.data>0){
  const x=cue.flash>0?w*.83:w*.17
  pathLine([[x-19,h*.18],[x,h*.35],[x+8,h*.57]],'#efffff77',h*.009)
 }
 if(replay){
  const clip=filmClip(),clock=filmClock(),seek=$('#seek')
  scoreText(clip?Words.t('BEST PLAY'):Words.t('FULL MATCH'));textOf('#notice','')
  textOf('#filmClock',clock);textOf('#filmSwitch',clip?Words.t('FULL MATCH'):Words.t('BEST PLAY'))
  textOf('#filmEarlier',clip?'-1 s':'-5 s');textOf('#filmLater',clip?'+1 s':'+5 s')
  $('#clipPlay').setAttribute('aria-label',k.paused?k.cursor>=1?'Restart':'Play':'Pause')
  textOf('#angle',[Words.t('FOLLOW'),Words.t('SIDELINE'),Words.t('WIDE')][k.angle])
  textOf('#follow',heroes[actors[k.viewer].h]+' / '+(k.viewer+1))
  seek.value=Math.round(k.cursor*1000);seek.setAttribute('aria-valuetext',clock)
  seek.parentElement.style.setProperty('--moment',filmMarker()*100+'%')
  return
 }
 if(!soloMode(k.kind)&&k.kind!==7&&active&&!$('#score').hidden)for(const player of actors){
  const slot=player.id%(actors.length/2),radius=h/720*18
  const x=w/2-player.side*(h/720)*(217+slot*42),y=h*.074
  pen.save()
  if(globalThis.ballMove?.pass&(1<<player.id)){
   ring([x,y],radius+5*h/720,gold,true)
   ribbon(Words.t('PASS'),x,y+radius*2,h*.019,gold)
  }
  ring([x,y],radius+2,sideColor(player.side),true)
  ring([x,y],radius,ink,true)
  if(player.out)pen.filter='grayscale(1)'
  if(avatars[player.h])pen.drawImage(avatars[player.h],x-radius,y-radius,radius*2,radius*2)
  pen.restore()
  if(player.out)pathLine([[x-radius*.72,y+radius*.72],[x+radius*.72,y-radius*.72]],'#e1e1e3',h*.005)
  else if(player.orb){
   ring([x,y],radius,'#08112577',true)
   const chip=[x+radius*.65,y+radius*.65]
   ring(chip,radius*.48,ink,true);ring(chip,radius*.32,sideColor(player.side),true)
  }
  if(player.captain){
   pen.save();pen.translate(x,y-radius*1.46);pen.scale(radius,radius)
   pen.fillStyle=gold;pen.beginPath();pen.moveTo(-.75,0);pen.lineTo(-1,-1);pen.lineTo(-.32,-.6)
   pen.lineTo(0,-1.26);pen.lineTo(.38,-.6);pen.lineTo(1,-1);pen.lineTo(.75,0);pen.fill();pen.restore()
  }
 }
 if(active)drawFeed(w,h)
 if(!s.charging&&wind){wind.stop();wind=null}
 const secondsLeft=Math.max(0,Math.ceil(s.left))
 if(k.mode===8)scoreText('')
 else if(k.kind===7)scoreText(Words.t('TARGETS   ')+k.hits+' / '+k.tosses+'   '+Math.round(100*k.hits/Math.max(1,k.tosses))+'%')
 else{
  const score=$('#score'),clock=Math.floor(secondsLeft/60)+':'+String(secondsLeft%60).padStart(2,'0')
  if(!score.classList.contains('teams')){
   score.classList.add('teams')
   score.innerHTML=('<strong></strong><span><small>'+Words.html('OVERTIME')+'</small><b></b></span><strong></strong>')
  }
  score.classList.toggle('overtime',k.overtime)
  score.classList.toggle('urgent',secondsLeft<=10)
  textOf('#score strong:first-child',String(soloMode(k.kind)?a.hits:s.blue))
  textOf('#score b',clock)
  textOf('#score strong:last-child',String(soloMode(k.kind)?s.blue+s.red:s.red))
 }
 const sub=k.stage>=0?cap(k.tag):k.kind>=14?globalThis.arcade?.text:k.kind===meteorKind?(a.daze>0?Words.t('STUNNED   ')+a.daze.toFixed(1):Words.t('EVERY HIT SCORES A POINT')):k.kind===breachKind?(k.gap>0?Words.t('HOLE OPEN'):Words.t('FULL POWER BREAKS THE WALL')):k.kind===gateKind?Words.t('REVIVE THROUGH THE ENEMY GATE'):k.kind===4?cap(k.tag)+'   '+Math.ceil(20-k.now%20)+'s':k.kind===1&&k.chain?Words.t('OVERDRIVE   ×')+k.chain:k.kind===6?Words.t('SERIES   ')+k.blue+' – '+k.red:''
 const note=s.charging?(cancel?Words.t('CANCEL'):Math.round(a.power*100)+'%   '+(a.power>=1?Words.t('SUPER'):s.curve?Words.t('CURVE'):Words.t('POWER'))):s.notice||(!sea.on&&s.ready&&s.held>=0?Words.t('DROP TO CATCH'):k.kind===14?sub:k.ballHint||sub)
 const notice=$('#notice'),bearing=globalThis.runnerLens?.bearing
 textOf('#notice',k.mode===8?'':note==='RUN AWAY!'?Words.t('RUN AWAY!'):note==='NEAREST ALLY'?Words.t('NEAREST ALLY'):note==='RUN HOME'?Words.t('RUN HOME'):note)
 notice.style.color=!s.charging&&s.notice?rgb(cue.warnings):note==='RUN AWAY!'?red:note==='NEAREST ALLY'?azure:gold
 const guiding=active&&!s.notice&&a.orb&&(k.kind===14||note==='NEAREST ALLY'||note==='RUN HOME')&&Number.isFinite(bearing)
 notice.classList.toggle('guiding',!!guiding)
 if(guiding)notice.style.setProperty('--bearing',bearing+'rad')
 if(!allowed)return
 const self=balls[2],main=a.orb?(self?.state===1?Words.t('THROW'):Words.t('CALL')):s.held<0?Words.t('CATCH'):s.charging?Words.t('AIM'):Words.t('THROW')
 actionLabel('throw',a.orb&&self?.state!==1?'call':!a.orb&&s.held<0?'catch':'throw',main)
 const loaded=a.armed&&s.held>=0&&!a.orb
 $('#throw').classList.toggle('loaded',!!loaded)
 if(loaded)$('#throw').dataset.ultimate=[Words.t('BANK SHOT'),Words.t('TRIPLE PLAY'),Words.t('CATCH TRAP'),Words.t('IRON GUARD')][a.h]
 actionLabel('pickup',s.held>=0?'drop':'pickup',s.held>=0?Words.t('DROP'):Words.t('PICK UP'))
 const fireUlt=ult&&(integrated||abilityTouch?.pull>=1)
 if(ult&&!skill.hidden){
  const {x,y,r}=padGeometry()[3],f=h/720,top=y-r-(14+9*(abilityTouch?.pull||0))*f
  if(!integrated)pathLine([[x-13*f,top-8*f],[x,top-21*f],[x+13*f,top-8*f]],gold,5*f)
  ribbon(integrated?Words.t('READY'):Words.t('SWIPE UP'),x,top,17*f,gold)
 }
 actionLabel('skill',orbPower?'orb'+orbIcons[ballMove.id]:fireUlt?'throw':skillIcons[a.move],orbPower|| (fireUlt?Words.t('ULT'):cue.armed?Words.t('ARMED'):skills[a.move]))
 spinGauge(s)
 const catching=s.held<0&&!a.orb,green=s.ready&&(cue.actions&can.catch)
 stateOfPad('throw',a.orb?can.call:catching?can.catch:can.throw,catching?green?'#5aff9d':azure:gold,a.orb?cue.call:catching?cue.lock:0)
 stateOfPad('pickup',s.held>=0?can.drop:can.pickup,s.held>=0?azure:sideColor(k.pickSide),0)
 stateOfPad('skill',fireUlt?can.ult:can.skill,fireUlt?gold:'#c8aaff',orbPower?ballMove.cd:fireUlt?0:s.cd)
 if(ult)skill.setAttribute('aria-disabled','false')
 stateOfPad('emote',can.emote,azure,cue.emote)
 if(!$('#emote').hidden)drawFan(h/720)
 $('#skill').classList.toggle('armed',cue.armed)
 $('#throw').classList.toggle('ready',!!green&&catching)
 $('#throw').classList.toggle('held',s.charging)
 const pickup=$('#pickup'),tint=sideColor(k.pickSide)
 pickup.dataset.ball=s.held<0&&s.pick?k.pickHint:''
 pickup.style.setProperty('--pickup',tint)
 $('#throw').dataset.key=a.orb?'F':s.held<0?'C':'Space'
 $('#pickup').dataset.key='E'
 if(s.charging&&origin?.mouse)ribbon(Words.t('ESC   /   CANCEL'),w*.5,h*.9,h*.027,'#fff',ink)
 else if(s.charging&&origin)ribbon(Words.t('CANCEL'),origin.x,Math.min(h-20,origin.y+h*.19),h*.027,cancel?ink:'#fff',cancel?red:ink)
}

// Free-for-all radar under the emote button, like the Android HUD: red line from a rival winding up at you.
function minimap(h){
 const u=h/720,hw=12,he=26,s=u*Math.min(58/(2*hw),128/(2*he)),cx=60*u,cy=170*u,at=a=>[cx+a.x*s,cy-actors[0].side*a.y*s]
 pen.save();pen.fillStyle='#0a102eaa';pen.fillRect(cx-hw*s-6*u,cy-he*s-6*u,2*hw*s+12*u,2*he*s+12*u)
 pen.strokeStyle='#ffffff66';pen.lineWidth=2*u;pen.strokeRect(cx-hw*s,cy-he*s,2*hw*s,2*he*s)
 const me=at(actors[0])
 for(const b of balls)if(b&&b.state===0&&!b.buddy&&b.id!==2){const p=at(b);ring(p,1.8*u,'#ffdb39aa',true)}
 for(const a of actors){
  if(a.id===0||a.gone||a.orb)continue
  const p=at(a)
  if(a.aim)pathLine([p,me],red,2*u)
  ring(p,(a.aim?4.6:3.4)*u,a.aim?red:'#ffa0a6',true)
 }
 ring(me,6.2*u,'#fffaea',true);ring(me,4.4*u,azure,true)
 pen.restore()
}
function soloMode(id){return id===5||id===18}
