// Court feedback is projected from the same coordinates used by collision detection.
const effects=$('#effects'),pen=effects.getContext('2d')
const traces=['','#7effcd','#ffa245','#ed66ff','#a5dcff','#ffff47','#5cffff','#ffb05c','#8fe9ff','#6a78ff','#ffa6cf','#ffee58','#74ff8a','#e6f8ff','#ff7a3d','#ff6fd8']
const azure='#39edf6',red='#ff626b',gold='#ffda37',ink='#101633'
const crests=['','#e19c6b','#e6edff',gold,'#5effe4','#50bdff','#bf85ff','#ff7bde','#ff8962','#ffed9d']
const sideColor=s=>s===1?azure:s===-1?red:gold
const rgb=n=>'#'+(n&0xffffff).toString(16).padStart(6,'0')
const scoreText=label=>textOf('#score',label) // training and replays; a match has the plate
const textOf=(id,t)=>{const el=$(id);if(el.textContent!==t)el.textContent=t}
const point=(a,z=0)=>project([a.x,a.y,a.z+z])
const playLog=[]
window.playEvent=(row,kind,hero,name,label,ally,age,title)=>{
 if(row<0)playLog.length=0
 else if(row<5)playLog[row]={kind,hero,name,label,ally,age,title}
}
function drawFeed(w,h){
 if(!playLog.length)return
 // The newest rows, never under a button and never tiny.
 const base=Math.min(h/720,w/1000),room=Math.max(75,Math.min(315,...padGeometry().filter(p=>p.x+p.r>w-272*base).map(p=>(p.y-p.r)/base-(cue.actions&can.ult||actors[0]?.orb&&globalThis.ballMove?.name&&ballMove.cd<=0?160:120))))
 let sum=0,rows=0
 for(const e of playLog){const size=e.kind===4?75:55;if(rows&&(sum+size)*.85>room)break;sum+=size;rows++}
 const scale=base*Math.min(1,room/sum)
 pen.save();pen.translate(w-272*scale,112*base);pen.scale(scale,scale)
 for(const e of playLog.slice(0,rows)){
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
   write(e.title,13,17,tint);write(e.name,35,23,'#fff');write(e.label,56,18,gold)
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
// Rules as numbers and words, sent by Bridge.scoreRules once per change.
let rules={goal:1,round:1,target:0,hearts:0,worth:[],perks:[],rivals:[],ring:0,line:'',back:'',choices:[]},newPerks=[]
const splitPerks=s=>s?s.split('|').map(x=>x.split('/')):[]
window.scoreRules=next=>{
 const old=rules
 rules={...next,worth:next.worth?next.worth.split(',').map(Number):[],perks:splitPerks(next.perks),rivals:splitPerks(next.rivals),choices:splitPerks(next.choices)}
 const added=side=>rules[side].filter(([id])=>!old[side].some(p=>p[0]===id)).at(-1)
 if(rules.perks.length>old.perks.length||rules.rivals.length>old.rivals.length)newPerks=[added('perks'),added('rivals')]
}
const perkIcons=['parry','boost','dash','star','wings','catch']
const twistHelp=[Words.t('Dashes make you fly.'),Words.t('You slide after every step.'),Words.t('Two more balls are on court.'),Words.t('The sides close in.'),Words.t('You can dash twice.'),Words.t('A missed throw bounces once.')]
/** Name, goal, steps, tip, end and duel line of a mode, in the words of Circuit.GUIDE. stage -1: no World Tour stage. */
function modeGuide(kind,size,stage=-1){
 const [name,goal,a,b,c,tip,end,duel]=globalThis.guide(kind,size,stage).split('\t')
 return {name,goal,steps:[a,b,c],tip,end,duel}
}
function guideCard(kind,size,stage){
 const g=modeGuide(kind,size,stage),solo=soloMode(kind)
 return '<header>'+modeMark(kind)+'<div><h2>'+safe(cap(g.name))+'</h2><small>'+(live.queue?.ranked?'<b>'+Words.html('RANKED')+'</b> ':'')+
  (solo?size*2+' '+Words.html('PLAYERS'):kind===7?'':size+'v'+size)+' &nbsp;/&nbsp; '+safe(cap(venues[court]))+'</small></div></header><p class="goal">'+safe(g.goal)+'</p><ol>'+
  g.steps.slice(0,size===1&&!kind?2:3).map(s=>'<li>'+safe(s)+'</li>').join('')+'</ol>'+(g.end||g.duel?'<p class="end">'+(g.end?'<b>'+safe(g.end)+'.</b> ':'')+safe(g.duel)+'</p>':'')
}

// The page is written only when a value changes, and an element is looked up once.
const nodes={},node=id=>nodes[id]??=document.getElementById(id)
const show=(id,on)=>{const e=node(id);if(e.hidden===on)e.hidden=!on}
const say=(e,t)=>{if(e.textContent!==t)e.textContent=t}
const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)v===null?e.removeAttribute(k):e.setAttribute(k,v)}
const vary=(e,k,v)=>{const c=e.varied??={};if(c[k]!==v){c[k]=v;e.style.setProperty(k,v)}}
const once=(e,key,html)=>{if(e.painted===key)return false;e.painted=key;e.innerHTML=html();return true}
let hudWidth=innerWidth,hudHeight=innerHeight,hudEdge=null // reading them from the window can force a layout
function syncCourtSize(){
 const vv=window.visualViewport
 const visible=phoneScreen()&&vv&&Math.abs(vv.scale-1)<.02
 hudWidth=visible?Math.min(innerWidth,Math.round(vv.width)):innerWidth
 hudHeight=visible?Math.min(innerHeight,Math.round(vv.height)):innerHeight
 hudEdge=null
 document.body.style.setProperty('--courtW',hudWidth+'px')
 document.body.style.setProperty('--courtH',hudHeight+'px')
}
// Same unit as --h in court.css: 720 high, and narrow enough for ten faces beside the plate.
const hudScale=()=>Math.min(hudHeight/720,hudWidth/1280)
const heart=full=>'<svg class="heart" data-full="'+full+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 43C5 29 3 21 4 15 6 4 19 3 24 13 29 3 42 4 44 15c1 6-1 14-20 28z"/></svg>'
const pips=(n,goal)=>Array.from({length:goal},(_,i)=>'<u'+(i<n?' class="on"':'')+'></u>').join('')

/** Faces beside the score: your team left, rivals right. Your own face stands next to the plate. */
function portraitSpot(id,k=hudScale()){
 const n=actors.length/2
 return {x:hudWidth/2+(id<n?-1:1)*(250+id%n*Math.min(43,(hudWidth/2/k-436)/Math.max(1,n-1)))*k,y:50*k,r:18*k} // as CourtHud.faces
}
const greyFace=[]
function drawPortraits(k){
 const solo=soloMode(k.kind),u=hudScale(),size=Math.max(11,19*u)
 for(const a of actors){
  const {x,y,r}=portraitSpot(a.id,u),mine=a.id===0
  const tint=k.kind===18&&a.orb?'#8dff5a':solo?mine?azure:red:sideColor(a.side)
  ring([x,y],r+(mine?6.5:2.5)*u,mine?'#fff':tint,true);if(mine){ring([x,y],r+4*u,ink,true);ring([x,y],r+2.5*u,tint,true)}ring([x,y],r,ink,true)
  let face=avatars[a.h]
  if(face&&a.out){
   if(!greyFace[a.h]){
    const c=greyFace[a.h]=document.createElement('canvas'),p=c.getContext('2d')
    c.width=c.height=96;p.filter='grayscale(1) brightness(.6)';p.drawImage(face,0,0)
   }
   face=greyFace[a.h]
  }
  if(face)pen.drawImage(face,x-r,y-r,r*2,r*2)
  if(a.out)pathLine([[x-r*.72,y+r*.72],[x+r*.72,y-r*.72]],'#e1e1e3',3.4*u)
  else if(a.orb&&!solo){
   ring([x,y],r,'#08112577',true)
   const chip=[x+r*.65,y+r*.65]
   ring(chip,r*.48,ink,true);ring(chip,r*.32,sideColor(a.side),true)
  }
  if(rules.worth.length){
   pen.font=size+'px Sport';pen.textAlign='center';pen.textBaseline='middle'
   const text=String(rules.worth[a.id]),w=Math.max(size*1.25,pen.measureText(text).width+size*.6),cy=y+r+size*.42
   pen.beginPath();pen.moveTo(x-w/2+3*u,cy-size*.62);pen.lineTo(x+w/2+2*u,cy-size*.62);pen.lineTo(x+w/2-3*u,cy+size*.62);pen.lineTo(x-w/2-2*u,cy+size*.62);pen.closePath()
   pen.fillStyle=k.kind===15&&!a.captain?'#33477f':tint;pen.fill();pen.fillStyle=k.kind===15&&!a.captain?'#fff':ink;pen.fillText(text,x,cy+size*.05)
  }
  if(a.captain){
   pen.save();pen.translate(x,y-r*1.12);pen.scale(r*.82,r*.82)
   pen.beginPath();pen.moveTo(-.75,0);pen.lineTo(-1,-1);pen.lineTo(-.32,-.6);pen.lineTo(0,-1.26);pen.lineTo(.38,-.6);pen.lineTo(1,-1);pen.lineTo(.75,0);pen.closePath()
   pen.lineWidth=.3;pen.strokeStyle=ink;pen.lineJoin='round';pen.stroke();pen.fillStyle=gold;pen.fill();pen.restore()
  }
 }
}
function paintPlate(k,s){
 const plate=node('plate'),solo=soloMode(k.kind),left=Math.max(0,Math.ceil(s.left)),duel=rules.hearts&4
 const best=solo?Math.max(...rules.worth.slice(1),0):0,blue=solo?rules.worth[0]??0:s.blue,rival=solo?best:s.red
 plate.sides??=plate.querySelectorAll('strong,i,b,small')
 const [n1,p1,clock,small,n2,p2]=plate.sides
 for(const [e,n,spare] of [[n1,blue,1],[n2,rival,2]]){
  if(duel)once(e,'h'+n+(rules.hearts&spare),()=>heart(n>0)+heart(n>0&&!!(rules.hearts&spare)))
  else once(e,n,()=>String(n))
 }
 const row=(e,n,won)=>once(e,solo+'/'+rules.goal+'/'+rules.target+'/'+(rules.goal>1?won:n),()=>
  solo?won===k.blue?Words.html('YOU'):Words.html('BEST RIVAL'):rules.goal>1?pips(won,rules.goal):rules.target?'<em style="width:'+Math.min(100,100*n/rules.target)+'%"></em>':'')
 row(p1,blue,k.blue);row(p2,rival,solo?-1:k.red)
 say(clock,Math.floor(left/60)+':'+String(left%60).padStart(2,'0'))
 say(small,k.overtime?Words.t('OVERTIME'):k.kind===18?Words.t('ROUND ')+rules.round+' / '+rules.goal:k.kind===5?Words.t('LIVES'):rules.goal>1?Words.t('ROUND ')+rules.round:'')
 plate.classList.toggle('overtime',!!k.overtime);plate.classList.toggle('urgent',left<=10)
}
const perkRow=(list,side)=>list.length?'<span class="perks '+side+'">'+list.map(([id,name])=>'<i title="'+safe(name)+'">'+symbol(perkIcons[id])+'</i>').join('')+'</span>':''
let aimed=['','']
function aimLine(k){
 const key=[k.kind,actors.length,k.stage,rules.goal].join()
 if(aimed[0]!==key)aimed=[key,modeGuide(k.kind,actors.length/2,k.stage).end.toUpperCase()]
 return aimed[1]
}
function paintObjective(k){
 const text=rules.line||(k.stage>=0?cap(k.tag):k.kind===7?'':aimLine(k))
 once(node('objective'),text+rules.perks+'/'+rules.rivals,()=>perkRow(rules.perks,'blue')+(text?'<b>'+safe(text).split('   /   ').join('<s></s>')+'</b>':'')+perkRow(rules.rivals,'red'))
 // The clock against stalling takes this line: large for the team that has to act.
 const line=node('objective'),turn=Math.sign(rules.clock||0)
 line.classList.toggle('mine',turn>0);line.classList.toggle('theirs',turn<0);line.classList.toggle('hurry',turn>0&&rules.clock<.5)
 if(turn)vary(line,'--left',Math.abs(rules.clock).toFixed(2))
}

// Between two rounds: the result, a bar that empties, in Draft three cards. The court stays visible and the stick works.
let restTotal=0,picked=-1
const RESET=1.35 // Match.LINEUP: from here on everybody stands at the line again
function paintBreak(k,s){
 const on=k.mode===16,over=on&&k.rest>RESET
 if(!on){restTotal=0;picked=-1}
 show('breakCard',over);show('draft',over&&picked<0&&rules.choices.length>0)
 if(!on)return
 restTotal=Math.max(restTotal,k.rest)
 if(over){
  const solo=soloMode(k.kind),card=node('breakCard')
  once(card,[rules.late,k.kind,k.blue,k.red,s.won,rules.round,rules.goal,solo&&rules.worth].join(),()=>{
   card.dataset.won=solo?0:s.won
   return '<h2>'+(solo?Words.html('ROUND ')+rules.round+Words.html(' OVER'):s.won>0?Words.html('ROUND WON'):s.won<0?Words.html('ROUND LOST'):Words.html('DRAW'))+'</h2><p>'+
    (solo?'<b>'+Words.html('YOU')+' '+rules.worth[0]+'</b><s></s><b>'+Words.html('BEST RIVAL')+' '+Math.max(...rules.worth.slice(1))+'</b>':
     '<i class="blue">'+pips(k.blue,rules.goal)+'</i><b>'+k.blue+' - '+k.red+'</b><i class="red">'+pips(k.red,rules.goal)+'</i>')+
    '</p><small>'+(rules.late?Words.html(rules.late):solo?rules.goal-rules.round===1?Words.html('LAST ROUND NEXT'):rules.goal-rules.round+Words.html(' ROUNDS TO GO'):safe(Words.format('FIRST TO {0} ROUNDS',rules.goal)))+'</small><u></u>'
  })
  card.lastChild.style.transform='scaleX('+unit((k.rest-RESET)/(restTotal-RESET)).toFixed(3)+')'
  if(rules.choices.length)once(node('draft'),String(rules.choices),()=>'<h3>'+Words.html('CHOOSE A BONUS FOR YOUR TEAM')+'</h3>'+rules.choices.map(([id,name,effect],i)=>
   '<button data-perk="'+i+'" data-key="'+(i+1)+'">'+symbol(perkIcons[id])+'<b>'+safe(cap(name))+'</b><span>'+safe(effect)+'</span></button>').join(''))
 }
}
function pickPerk(i){
 if(node('draft').hidden||!rules.choices[i])return
 picked=i;draftPick(i);nextRound();show('draft',false)
}
/** The line under the round tile and under the count: what is new in this round, or the goal. */
function roundNews(k){
 if(k.kind===4&&k.twist>=0)return twistHelp[k.twist]
 if(k.mode===8)return modeGuide(k.kind,actors.length/2,k.stage).goal
 if(k.kind===6)return Words.t('You play ')+heroes[actors[0].h]+Words.t(' now.')
 if(k.kind===19)return [Words.t('Your team: '),Words.t('Rivals: ')].map((who,i)=>newPerks[i]?who+newPerks[i][1]:'').filter(Boolean).join('   /   ')
 return ''
}

// Help for the first time something happens. The account keeps a mask of what it has read.
const hintKey=()=>'hints/'+(live.user?.uid||live.familyId||'local')
let hintAt=-9
window.showHint=(id,text,seen)=>{
 try{localStorage[hintKey()]=seen}catch{}
 if(id<0)return void(hintAt=-9)
 hintAt=round.now;node('helpCard').textContent=id===5&&touchScreen?Words.t('Your ultimate is ready. Swipe up from your ability.'):text
 node('helpCard').classList.toggle('beside',soloMode(round.kind)) // the radar has that corner
}
let linkAt=0
function paintLink(){
 const q=live.queue,on=!!(q&&live.slot)
 show('linkState',on)
 if(!on)return false
 const now=performance.now(),silent=Date.now()-q.last>1600
 if(now-linkAt>500||silent!==(node('linkState').dataset.level==='0')){
  linkAt=now
  const e=node('linkState'),ms=q.guest||q.spectator?0:linkPing(),level=silent?0:!q.guest&&!q.stream||ms>=220?1:ms>=110?2:3
  attr(e,'data-level',String(level));attr(e,'aria-label',silent?Words.t('Reconnecting'):Words.t('Connection')+(ms?' '+ms+' ms':''))
  say(e.lastElementChild,silent||!ms?'':String(ms))
 }
 return silent
}
// The two teams stand left of the page that explains the mode.
// w in the pixels of the caller: the page or the 3D picture.
const briefWidth=w=>w*Math.max(.36,Math.min(300/hudWidth,.42))
function frameLayout(a,w,h){
 const n=actors.length/2,room=w-briefWidth(w),scale=Math.min(room/(n*215+40),h/720)
 const x=(a.id%n-(n-1)*.5)*215+(room-w)/2/scale
 const at=3.4-round.intro-.055*(a.id%n),slide=(1-unit(at/.46))**2*-a.side*324
 return {x,y:(a.side===1?-105:250)+slide,scale,at,px:w*.5+x*scale}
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
  const size=Math.max(11,24*scale),small=Math.max(11,17*scale)
  ribbon(heroes[a.h],px,floor+size*.7,size,primary?ink:'#fff',primary?gold:ink)
  pen.font=small+'px Body';pen.fillStyle=primary?gold:'#ebf2ff'
  pen.fillText(a.name,px,floor+size*1.45+small*.6,200*scale)
  if(a.crest)for(const s of [-1,1]){
   const x=px+s*99*scale
   pathLine([[x,floor-193*scale],[x,floor-11*scale]],crests[a.crest],3*scale)
   for(let j=0;j<Math.ceil(a.crest/3);j++)ring([x,floor-(122+j*11)*scale],4*scale,crests[a.crest],true)
  }
  if(a.captain||a.title)ribbon(a.captain?Words.t('CAPTAIN'):cap(a.title),px,floor-202*scale,Math.max(11,17*scale),a.captain?ink:crests[a.crest]||gold,a.captain?gold:ink)
 }
 const room=w-briefWidth(w),k=hudScale(),solo=soloMode(round.kind)
 ribbon(solo?Words.t('EVERYONE FOR THEMSELVES'):Words.t('YOUR TEAM'),room/2,30*k,24*k,azure)
 ribbon(Words.t('RIVALS'),room/2,h-28*k,24*k,red)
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
const meterSlots=[],signs=[],shouts=[],ultNames=[]
function drawStacks(a,scale){
 if(sea.on||!a.cost||a.up>0||a.morph>0||round.mode!==1)return
 const head=point(a,overHead(a.h)*tall(a)+a.lift)
 if(!head||head[2]<1.2||head[0]<0||head[0]>stageWide||head[1]<0||head[1]>stageTall)return
 const self=!a.id&&!follow.active,ally=a.side===1&&!soloMode(round.kind)
 const color=self?'#56ff9a':ally?'#4caaff':'#ff526d'
 const hot=a.armed||a.stacks>=a.cost,far=!self&&head[2]>40
 if(far&&!hot&&!a.stacks)return
 const small=far?.6:1,width=(self?82:clamp(1650/head[2],42,66))*small,height=self?14:11*small
 const offset=a.emote>0?92:a.daze>0||a.state&59?72:a.power>.01||a.armor||a.ward>0||a.captain?53:far?9:14
 const x=head[0]/scale,initial=Math.max(111,head[1]/scale-offset)
 let y=initial
 for(let i=0;i<meterSlots.length;i++){
  const p=meterSlots[i]
  if(Math.abs(p.x-x)<(p.width+width)/2+9&&Math.abs(p.y-y)<(pic.names?30:19)){y=p.y-(pic.names?31:20);i=-1}
 }
 if(y<95)y=initial+20
 meterSlots.push({x,y:!self&&pic.names&&y===initial?y-8:y,width})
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
 if(!self&&pic.names&&a.name&&y===initial){ // a meter that had to move up stands over somebody else: no name there
  pen.save();pen.transform(1,0,.16,1,0,0);pen.font='600 '+(far?11:14)+'px Body';pen.textAlign='center';pen.lineJoin='round'
  pen.lineWidth=4;pen.strokeStyle='#0a1029d9';pen.strokeText(a.name,0,-height/2-12,130);pen.fillStyle='#fffaea';pen.fillText(a.name,0,-height/2-12,130);pen.restore()
 }
 pen.fillStyle=color;pen.beginPath()
 if(self){pen.moveTo(-5,10);pen.lineTo(5,10);pen.lineTo(0,15)}
 else if(ally)pen.arc(left-5,0,3.5,0,Math.PI*2)
 else{pen.moveTo(left-10,-5);pen.lineTo(left-3,0);pen.lineTo(left-10,5)}
 pen.fill();pen.restore()
}
const lens=()=>Math.hypot(vp[1],vp[5],vp[9])
function personFx(a,h){
 if(a.veiled)return
 const scale=h/720
 if(a.contact>0&&quietFlashes()){ // otherwise the batch in render.js draws the impact
  const p=project([a.cx,a.cy,a.cz])
  if(p){pen.globalAlpha=unit(a.contact/.215);ring(p,clamp(lens()*h*.228/p[2],10*scale,75*scale),gold,false,3*scale);pen.globalAlpha=1}
 }
 if(a.out){
  if(a.shatter>0)spark(project([a.sx,a.sy,a.sz]),1-a.shatter/.72,colors[a.h],112*scale,28)
  return
 }
 if(a.orb){
  const b=balls[2+a.id]
  if(a.trick&&a.emote>0&&b?.state===0){
   const big=Math.max(1,(b.bulk||0)/.405),spot=project([b.x,b.y,b.bulk?(b.ground||0)+b.bulk:b.z+.08]) // around the giant snowball too
   if(spot)stickerFrame(pen,()=>{
    pen.scale(scale,scale)
    paintReaction(a.emoteId,spot[0]/scale,spot[1]/scale,clamp(354*big/spot[2],10,58*big),a.emote,true)
   })
  }
  return
 }
 const pos=point(a,(overHead(a.h)+.21)*tall(a))
 if(!pos)return
 const [x,y]=pos,color=soloMode(round.kind)&&a.id?red:sideColor(a.side)
 // What a hero did to this player, the bits of Bridge.state. In a snowball one is dizzy all the time.
 const hold=a.state&16?Words.t('STUCK'):a.state&8?Words.t('DANCING'):a.state&1?Words.t('FROZEN'):a.state&2?Words.t('COLD HANDS'):a.state&32?Words.t('TIED UP'):''
 if(a.up>0)signs.push([a.id===0?Words.t('YOU'):color===red?Words.t('RIVAL'):Words.t('TEAMMATE'),x,y-17*scale,Math.max(11.5,18*scale),ink,color])
 if(globalThis.ballMove?.prey===a.id)signs.push([ballMove.sign,x,y-46*scale,Math.max(12,20*scale),ink,ballMove.sign===Words.t('KNOCK OUT')?gold:'#fff']) // whom the STRIKE of the local player would meet, and what comes of it
 if(hold&&(a.daze<=0||a.state&16))signs.push([hold,x,y-20*scale,Math.max(11.5,18*scale),ink,gold])
 else if(a.daze>0)signs.push([Words.t('DIZZY  ')+a.daze.toFixed(1),x,y-20*scale,Math.max(11.5,18*scale),ink,gold])
 if((a.daze<=0||a.state&16)&&(a.shield>0&&a.lift>0||a.ward>0)){ // under every word but DIZZY, as Android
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
    pen.strokeStyle=a.blitz>0?a.h>6?colors[a.h]:gold:'#cf94ff';pen.lineWidth=4*scale;pen.stroke()
   }
   pen.restore()
  }
 }
 if(a.power>.01){
  const boost=a.id===0&&cue.armed&&a.move===3,full=boost?Math.min(1,a.power/.55):a.power,charged=full>.98,sz=clamp(1020*scale/pos[2],16*scale,48*scale)
  const fill=charged?'#fff25f':boost||a.power>.75?'#ff6e45':gold
  ring(pos,sz*.41+2,'#0b1837df',true)
  pen.beginPath();pen.arc(x,y,sz*.39,-Math.PI*.5,(2*full-.5)*Math.PI);pen.strokeStyle=fill;pen.lineWidth=4*scale;pen.stroke()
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
 if(a.emote>0&&x>0&&x<hudWidth&&y>0){
  const head=point(a,overHead(a.h)*tall(a)+a.lift)
  if(head)shouts.push(()=>stickerFrame(pen,()=>{
   pen.scale(scale,scale)
   const r=a.id===0&&!follow.active?29:clamp(620/head[2],19,26)
   paintReaction(a.emoteId,clamp(head[0]/scale,3.2*r,hudWidth/scale-3.2*r),Math.max(158,head[1]/scale-r-6),r,a.emote,a.id===0&&!follow.active||a.side===1&&!soloMode(round.kind))
  }))
 }
 drawStacks(a,scale)
}
// The primary pad throws or catches. The auxiliary pad drops or picks up.
const can={throw:1,catch:2,pickup:4,skill:8,dash:16,call:32,emote:64,drop:128,ult:256,flip:512,back:1024}
const seconds=t=>(Math.ceil(t*10)/10).toFixed(1)
let priorActions=null,gained=0,dashAt=-1,previousMoment=-1
function trackActions(active){
 const next=cue.actions
 gained=active&&priorActions!==null&&round.now>=previousMoment?next&~priorActions:0
 if(!active||round.now<previousMoment)dashAt=-1
 if(gained&can.dash)dashAt=round.now
 priorActions=active?next:null;previousMoment=round.now
}
// A blue arrow on the floor around the player towards each teammate who can take a pass.
function passArrows(a,scale,mask){
 for(const mate of actors)if(mask&(1<<mate.id)){
  let dx=mate.x-a.x,dy=mate.y-a.y;const r=Math.hypot(dx,dy)||1;dx/=r;dy/=r
  const from=project([a.x+dx*1.75,a.y+dy*1.75,.06]),to=project([a.x+dx*2.65,a.y+dy*2.65,.06])
  if(!from||!to)continue
  const [x,y]=to,l=Math.hypot(x-from[0],y-from[1])||1,ex=(x-from[0])/l*17*scale,ey=(y-from[1])/l*17*scale
  for(const [tint,k,back,wide] of [[ink,2.7,1,1.2],[ours,2.1,.6,.78]]){
   pen.beginPath();pen.moveTo(x+ex*k,y+ey*k);pen.lineTo(x-ex*back-ey*wide,y-ey*back+ex*wide);pen.lineTo(x-ex*back+ey*wide,y-ey*back-ex*wide);pen.closePath()
   pen.fillStyle=tint;pen.fill()
  }
 }
}
function dashSignal(a,scale){
 const pass=globalThis.ballMove?.pass||0
 if(pass)passArrows(a,scale,pass)
 const pos=point(a,.08)
 if(!pos)return
 const ready=pass||cue.actions&can.dash,boost=pass||round.extra||a.move===5&&status.cd<=0
 const wait=cue.dashLeft
 const flash=ready&&!quietFlashes()?unit(1-(round.now-dashAt)/.34):0
 const tint=ready?boost?gold:azure:'#353535',fg=ready?ink:'#f5f5f5'
 let x=pos[0]+116*scale
 const y=clamp(pos[1]-19*scale,155*scale,665*scale)
 // Never over the pads or over a ball in reach.
 if(x>hudWidth-83*scale||x>hudWidth-388*scale&&y>355*scale||balls.some(b=>{const q=b?.take>1&&point(b);return q&&Math.abs(q[0]-x)<92*scale&&Math.abs(q[1]-y)<50*scale}))x=pos[0]-116*scale
 pen.save()
 pen.translate(clamp(x,85*scale,hudWidth-85*scale),y)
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
  pen.font='26px Sport';pen.fillText(pass?Words.t('PASS'):round.extra?Words.t('DASH +'):Words.t('DASH'),16,1)
 }else{
  pen.font='22px Sport';pen.fillText(Words.t('DASH'),-21,-1)
  pen.font='25px Sport';pen.fillText(wait>0?seconds(wait):'--',32,-1)
  if(wait>0)pen.fillRect(-59,14,115*unit(1-wait/cue.dashTime),4)
 }
 pen.restore()
}
function stateOfPad(id,bit,tint,cd=0){
 const el=node(id),ready=(cue.actions&bit)!==0
 el.classList.toggle('waiting',!ready)
 vary(el,'--tint',tint)
 attr(el,'aria-disabled',String(!ready))
 attr(el,'data-wait',cd>0?seconds(cd):null)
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
// Whose ball it is, said by color and by shape: a closed blue ring is ours, a red ring of two halves is theirs.
const ours='#38c6ff',theirs='#ff3f55',markColor=s=>s===1?ours:s===-1?theirs:gold
const halves=new Path2D();for(const a of [-25,155]){const u=a*Math.PI/180;halves.moveTo(1.24*Math.cos(u),1.24*Math.sin(u));halves.arc(0,0,1.24,u,u+130*Math.PI/180)}
const hoop=new Path2D('M1.24 0A1.24 1.24 0 1 1 -1.24 0A1.24 1.24 0 1 1 1.24 0Z')
const heartMark=new Path2D('M0 .62C-1 -.08 -.62 -.82 0 -.32C.62 -.82 1 -.08 0 .62Z')
const crossMark=new Path2D('M-.4 -.4L.4 .4M.4 -.4L-.4 .4')
const pinDisc=new Path2D('M1 0A1 1 0 1 1 -1 0A1 1 0 1 1 1 0Z'),pinTip=new Path2D('M-.5 .75L.5 .75L0 1.75Z')
const pinStar=new Path2D('M1 -1.7L1.2 -1.27L1.67 -1.22L1.31 -.9L1.41 -.43L1 -.67L.59 -.43L.69 -.9L.33 -1.22L.8 -1.27Z')
// Drawn once by the processor, then shown as a picture. Filling shapes with corners that point inwards, in every frame, can hang Intel graphics.
const markArt={}
function mark(name,[x,y],r,art){
 let c=markArt[name]
 if(!c){
  c=markArt[name]=document.createElement('canvas');c.width=c.height=384
  const p=c.getContext('2d',{willReadFrequently:true});p.setTransform(91,0,0,91,192,192);p.lineJoin=p.lineCap='round'
  art(p,(shape,color,w)=>{p.strokeStyle=color;p.lineWidth=w;p.stroke(shape)},(shape,color)=>{p.fillStyle=color;p.fill(shape)})
 }
 pen.save();pen.translate(x,y);pen.imageSmoothingQuality='high';pen.drawImage(c,-192/91*r,-192/91*r,384/91*r,384/91*r);pen.restore()
}
/** Around a ball of radius r. */
function ballMark(at,r,foe){
 mark(foe?'foe':'ours',at,r,(p,stroke)=>{
  if(foe){stroke(halves,ink,.50);stroke(halves,theirs,.29)}
  else{stroke(hoop,ink,.50);stroke(hoop,ours,.29);p.beginPath();p.arc(0,0,1.27,3.5,4.6);p.strokeStyle='#fff';p.lineWidth=.1;p.stroke()}
 })
}
/** Over a player who lies there as a ball, s is half its size: a heart asks to save a teammate, a cross marks a rival. A captain has a star. */
function ballPin(at,s,foe,captain){
 const shape=pinDisc
 mark((foe?'foe':'our')+' pin'+(captain?' star':''),at,s,(p,stroke,fill)=>{
  stroke(shape,ink,.4);stroke(pinTip,ink,.4);fill(pinTip,foe?theirs:ours);fill(shape,foe?theirs:ours);foe?stroke(crossMark,'#fff',.3):fill(heartMark,'#fff')
  if(captain){stroke(pinStar,ink,.4);fill(pinStar,gold)}
 })
}
/** Places on the way the ball came, one every so many meters, the ball first. */
function wayBack(history,b,step,most){
 const out=[[b.x,b.y,b.z]];let left=step,at=out[0]
 for(let i=history.length-1;i>=0;i--){
  const to=history[i];let l=Math.hypot(to[0]-at[0],to[1]-at[1],to[2]-at[2])
  while(l>=left){
   at=at.map((v,j)=>v+(to[j]-v)*left/l);l-=left;left=step;out.push(at)
   if(out.length>most)return out
  }
  left-=l;at=to
 }
 return out
}
/** What a throw leaves behind, wide at the ball: a smooth ribbon, blue with a light core for ours, red for theirs. */
function ballTail(b,p,r,wide,foe,k){
 const meters=2.6+5.4*b.power+.4*(b.chain||0),step=.45,most=Math.round(meters/step)
 const way=wayBack(tails[b.id],b,step,most).map(project),path=[]
 // It ends at the ring and leaves the ball free.
 for(const q of way.slice(1)){
  if(!q)break
  const d=Math.hypot(q[0]-p[0],q[1]-p[1])
  if(d<r)continue
  if(!path.length)path.push([p[0]+(q[0]-p[0])*r/d,p[1]+(q[1]-p[1])*r/d])
  path.push(q)
 }
 if(path.length<2)return
 const n=path.length,size=(i,q)=>wide*q*(1-i/n)
 // Piece by piece, each a plain block of four corners that reaches a little under the next one. The whole tail as one shape, filled or outlined,
 // hangs Intel graphics until the browser takes the picture away. rim: how much larger the dark block below is.
 const fill=(q,color,rim=0)=>{
  pen.fillStyle=color
  for(let i=1;i<n;i++){
   const a=path[i-1],c=path[i],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,x=(c[0]-a[0])/l,y=(c[1]-a[1])/l,front=size(i-1,q)+rim,back=size(i,q)+rim,far=rim||1
   pen.beginPath()
   for(const [p,along,wide] of [[a,-rim,front],[c,far,back],[c,far,-back],[a,-rim,-front]])pen.lineTo(p[0]+x*along-y*wide,p[1]+y*along+x*wide)
   pen.closePath();pen.fill()
  }
 }
 fill(1,ink,2.5*k);fill(1,foe?theirs:ours);if(!foe)fill(.36,'#effcff')
}
// No mark may give away what the smoke of a rival hides.
function ballFx(b,h){
 if(b.state!==2||b.veiled)tails[b.id]=[]
 if(b.veiled)return
 if(b.state===3)return
 const giant=b.state===0?b.bulk||0:0 // the snowball stands on the floor, so its middle is as high as it is wide
 const p=b.pin?project(b.pin):giant?project([b.x,b.y,(b.ground||0)+giant]):point(b)
 if(!p)return
 const k=h/720,foe=b.mark<0,tone=foe?theirs:ours,body=lens()*h/(2*p[2]),r=clamp((b.buddy?.51:.414)*body,6.5*k,145*k)
 if(b.state===2&&!b.mark)return // a copy of our own ball
 if(b.state===2){
  const history=tails[b.id]??=[]
  const last=history.at(-1),far=last&&Math.hypot(b.x-last[0],b.y-last[1])
  if(far>13)history.length=0
  if(!last||far>.3)history.push([b.x,b.y,b.z])
  const limit=b.signature?25:19
  if(history.length>limit)history.splice(0,history.length-limit)
  const path=history.map(project)
  const trace=actors[b.source]?.trail,look=actors[b.source]?.skin??0,season=look<32?look-27:-1,mark=i=>i===path.length-1?0:trailSeed(...history[i])
  const streak=b.source===0?earnedEffects?.streak??0:0
  const halo=streak>=10?'#f884ff':streak>=5?'#ff7143':streak>=3?gold:season>=0?['#ffb838','#59ffcd','#ff6d5c','#bc93ff','#9deaff'][season]:traces[trace]
  const size=clamp(.42*h/p[2],2,h*.06)*(1+.35*b.chain||1)
  pen.save()
  if(halo)for(let i=1;i<path.length;i++){pen.globalAlpha=i/path.length*.63;pathLine([path[i-1],path[i]],halo,(.36+b.power)*size*1.85*i/path.length)}
  pen.globalAlpha=1;ballTail(b,p,r,(.36+b.power)*size*.72,foe,k)
  for(let i=1;i<path.length;i++){
   const t=i/path.length
   pen.globalAlpha=t*.63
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
   }else if(trace>=6&&path[i-1]&&path[i]){
    pen.globalAlpha=1
    stickerFrame(pen,()=>trailPiece(trace,mark(i-1),mark(i),path[i-1][0],path[i-1][1],path[i][0],path[i][1],t,(.36+b.power)*size*t,path.length-1-i,round.now))
   }
  }
  pen.restore()
  if(b.signature||[3,5].includes(actors[b.source]?.trail)){
   pen.save();pen.translate(p[0],p[1]);pen.rotate(4*round.now);pen.beginPath()
   const r=Math.max(7,size*1.6)
   for(let i=0;i<8;i++){const d=i%2?.41*r:r;pen.lineTo(d*Math.cos(i*Math.PI/4),d*Math.sin(i*Math.PI/4))}
   pen.closePath();pen.strokeStyle=gold;pen.lineWidth=1.7;pen.stroke();pen.restore()
  }
 }else if(b.take&&!(round.mode===16&&round.rest>RESET)){
  // Alone against everybody a player ball is there for whoever comes, so it keeps the arrow of a free one.
  const pin=b.buddy&&!soloMode(round.kind),color=b.side<0?theirs:b.side?ours:gold
  if(b.take>1){
   if(pin&&!foe)ballMark(p,giant?.85*giant*body:clamp(.56*body,14*k,85*k),foe)
   else for(let i=0;i<4;i++){pen.beginPath();pen.arc(p[0],p[1],clamp(.71*body,17*k,100*k),(15+90*i)*deg,(75+90*i)*deg);pen.strokeStyle=color;pen.lineWidth=4*k;pen.lineCap='round';pen.stroke()}
  }
  // An arrow on the chest of somebody who stands in front would say that the ball is theirs.
  if(!pin){if(!actors.some(a=>{const c=a.id!==round.viewer&&!a.orb&&!a.out&&!a.veiled&&point(a,1.3),m=c&&lens()*h/2/c[2];return c&&c[2]<p[2]-.3&&Math.abs(c[0]-p[0])<.7*m&&Math.abs(c[1]-p[1])<1.4*m}))arrowAt(point(b,.62),color,clamp(160/p[2],5,15))}
  else{const top=giant?project([b.x,b.y,(b.ground||0)+2*giant+.4]):point(b,.86),s=clamp(330/p[2],16,27)*k;if(top)ballPin([top[0],top[1]-(1.9+(foe||quietFlashes()?0:.12*Math.sin(time*5+b.id)))*s],s,foe,actors[b.id-2]?.captain)}
 }
 const held=b.state===1&&(b.buddy||actors[b.owner]?.power)
 if(b.state===2||held){
  const flying=b.state===2,out=r*1.5
  if(flying||!foe)ballMark(p,r,foe) // red says: it flies at you. In the hand of a rival a ball has no ring.
  if(b.flash||b.power>=.99)ring(p,out+3*k,gold,false,3*k)
  else if(held&&b.power>.02){pen.beginPath();pen.arc(p[0],p[1],out+3*k,-Math.PI/2,-Math.PI/2+2*Math.PI*b.power);pen.strokeStyle=gold;pen.lineWidth=3*k;pen.stroke()}
  if((b.state===2?b.source:b.owner)===0&&earnedEffects?.heroHits>=500){
   pen.save();pen.translate(p[0],p[1]);pen.rotate(round.now*3)
   pen.lineWidth=3*k
   for(let i=0;i<3;i++){
    pen.strokeStyle=i===1?'#ff743e':gold
    pen.beginPath();pen.arc(0,0,out+2*k,0,1.36);pen.stroke();pen.rotate(2*Math.PI/3)
   }
   pen.restore()
  }
  if(b.state===2&&b.ultimate>=0){
   pen.save();pen.translate(p[0],p[1]);pen.rotate(-4*round.now)
   pen.strokeStyle=b.ultimate===2?'#ff8bd8':gold;pen.lineWidth=4*k
   for(let i=0;i<4;i++){pen.beginPath();pen.arc(0,0,out+6*k,0,1.01);pen.stroke();pen.rotate(Math.PI/2)}
   pen.restore()
  }
  if(b.state===2&&!actors[0].orb&&cue.threat===b.id&&cue.eta<.65){
   const ready=status.ready&&(cue.actions&can.catch)
   const far=Math.max(h*.017,out+h*.014),half=(58+100*(1-unit(cue.eta/.65)))*Math.PI/360
   pen.save();pen.strokeStyle=ready?'#53ff91':'#fff9ed';pen.lineWidth=Math.max(1.5,h*.0042)
   for(const a of [Math.PI/2,3*Math.PI/2]){pen.beginPath();pen.arc(p[0],p[1],far,a-half,a+half);pen.stroke()}
   pen.restore()
  }
 }
 if(b.hot&&round.mode!==17)ribbon(round.fuse.toFixed(1),p[0],p[1]-32,h*.031,ink,round.fuse<3?red:gold)
}
let lineOn=0,lineAt=0,hushed=false // hushed: the goal of the match gives way to a line of news
function corners([x,y],r,arm,color,width){
 for(const [c,w] of [['#0a1e37b0',width+3*hudHeight/720],[color,width]])
  for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])pathLine([[x+i*r,y+j*(r-arm)],[x+i*r,y+j*r],[x+i*(r-arm),y+j*r]],c,w)
}
function aimTrace(h){
 if(!guide.length){lineOn=0;return}
 const all=guide.map(t=>project(t.pt)),nodes=all.slice(0,65),col=status.curve?'#d5a2ff':'#87fbff',scale=h/720
 // The line ends at what the throw meets first. Past a rival only a thin trace goes on: they may still move away.
 if(onLine)pathLine(all.slice(64),col+'46',2*scale)
 pathLine(nodes,ink+'97',6*scale);pathLine(nodes,col,4*scale);pathLine(nodes,'#ffffff',1.65*scale)
 // The corners close on a rival the moment the line reaches them.
 if(onLine&~lineOn)lineAt=round.now
 lineOn=onLine
 for(const a of actors){
  const p=onLine&1<<a.id&&point(a,1.45)
  if(!p)continue
  const r=clamp(lens()*h*.675/p[2],17*scale,210*scale)*(quietFlashes()?1:1+.45*unit(1-(round.now-lineAt)/.13))
  corners(p,r,Math.min(26*scale,r*.42),'#fff',3.4*scale)
 }
 const end=nodes.at(-1),power=actors[0].power
 if(end){
  // As large as the ball will be there, so that the size tells the distance.
  const k=scale*clamp(lens()*h*.42/end[2]/(15*scale),.8,2.4)*(1+.3*(1-power))
  pen.strokeStyle=col;pen.lineWidth=2.5*k;pen.beginPath();pen.arc(end[0],end[1],22*k,-Math.PI/2,-Math.PI/2+2*Math.PI*power);pen.stroke()
  corners(end,15*k,7*k,col,2*k);ring(end,(onLine?5:2.2)*k,onLine?col:'#fff',true)
 }
 const mid=nodes[32]
 if(mid&&status.curve)ring(mid,6*scale,col,true)
 if(!round.lab)return
 for(const d of [-1,1])pathLine(guide.map(({pt,ox,oy})=>project([pt[0]+ox*d,pt[1]+oy*d,pt[2]])),gold+'bd',1.8*scale)
 const {ox,oy}=guide[0],r=Math.hypot(ox,oy)
 for(const a of actors)if(!a.orb&&(soloMode(round.kind)?a.id:a.side<0)){
  pathLine(Array.from({length:33},(_,i)=>project([a.x+r*Math.cos(Math.PI*i/16),a.y+r*Math.sin(Math.PI*i/16),a.z+.06])),red,2.2*scale)
 }
 ring(nodes[0],6*scale,gold,true)
 if(nodes[0])ribbon(Words.t('LET GO'),nodes[0][0]+61*scale,nodes[0][1]-21*scale,17*scale)
 ribbon(Words.t('AIM   ')+Math.round(status.heading/deg)+'°   /   '+r.toFixed(2)+' m',170*scale,131*scale,20*scale,azure)
}
function overlay(){
 const w=hudWidth,h=hudHeight,s=status,a=actors[0],k=round
 const density=Math.max(1,Math.min(phoneScreen()?3:2.5,pixelRatio(w,h))),pw=Math.round(w*density),ph=Math.round(h*density)
 if(effects.width!==pw||effects.height!==ph){effects.width=pw;effects.height=ph}
 pen.setTransform(pw/w,0,0,ph/h,0,0)
 pen.clearRect(0,0,w,h)
 // The two teams and the rules. Online the count is shorter, so the page stays until the last second and a bit.
 const replay=k.mode===17,line=k.mode===8&&s.countdown>(live.queue?1.2:2),active=k.mode===1,rest=k.mode===16
 const allowed=active&&!a.out&&!follow.active
 // In a break only the stick and the emotes work.
 const strolls=rest&&k.rest>RESET&&!a.out&&!a.orb&&!follow.active&&!live.queue?.spectator
 syncRiderGrip(allowed||strolls,a,s)
 const emote=node('emote'),grip=node('throw'),pickup=node('pickup'),skill=node('skill'),notice=node('notice'),count=node('count')
 show('watchBar',!!follow.active)
 if(follow.active)say(node('watchBar').querySelector('span'),actors[k.viewer]?.name||follow.name)
 trackActions(allowed)
 show('transport',replay);show('pause',!follow.active&&!replay&&(active||rest||k.mode===8))
 show('emote',(allowed||strolls)&&k.kind!==7&&!(a.orb&&(!s.canMove||balls[2]?.state!==0||balls[2].settle>0)))
 const reactionKey=a.orb?'G':'F'
 if(emote.dataset.key!==reactionKey){
  emote.dataset.key=reactionKey
  emote.querySelector('span').textContent=a.orb?Words.t('TRICKS'):Words.t('EMOTE')
  emote.setAttribute('aria-label',a.orb?'Ball tricks. Drag or hold G and press 1 to 5.':'Emotes and dances. Drag or hold F and press 1 to 5.')
 }
 if(reactionFan&&(emote.hidden||!(cue.actions&can.emote)))closeFan()
 show('spectator',a.out&&active&&!follow.active)
 if(a.out&&active)say(node('spectator').children[1],Words.t('WATCHING')+'   '+cap(actors[k.viewer]?.name||Words.t('TEAM')))
 show('stick',(allowed||strolls)&&s.canMove)
 show('throw',allowed&&(a.orb?k.canCall:!sea.on||s.held>=0))
 show('pickup',allowed&&!s.charging&&(!a.orb||!!(cue.actions&can.flip)))
 const ult=!!(cue.actions&can.ult),integrated=integratedMove(a)
 const orbPower=a.orb&&globalThis.ballMove?.name
 show('skill',allowed&&(!!orbPower||!a.orb&&!sea.on&&!s.charging&&(!integrated||ult)))
 skill.classList.toggle('ultReady',ult);attr(skill,'data-key',ult?(integrated?'R':'Q / R'):'Q')
 attr(skill,'aria-label',ult?(integrated?'Ultimate (R)':'Skill (Q). Swipe up for Ultimate (R)'):'Skill (Q)')
 const lining=rest&&k.rest<=RESET
 say(count,k.intro>0||line?'':k.mode===8?String(Math.ceil(s.countdown)):lining?Words.t('ROUND ')+rules.round:k.go>0?Words.t('GO!'):'')
 count.classList.toggle('word',lining)
 show('brief',line)
 if(line)once(node('brief'),[k.kind,k.stage,actors.length,court,!!live.queue].join(),()=>
  guideCard(k.kind,actors.length/2,k.stage)+(live.queue?'':'<button data-skip>'+Words.html('SKIP')+'</button>'))
 paintBreak(k,s)
 const silent=paintLink(),scored=(active||lining)&&k.kind!==7
 show('plate',scored);show('objective',(scored||k.mode===8&&!line)&&!hushed)
 show('helpCard',active&&k.now>=hintAt&&k.now<hintAt+4)
 if(line){
  drawLineup(w,h);scoreText('');say(notice,'');return
 }
 if(!cam)return // an online match opens while the phone stands upright: there is no picture before the turn
 if(s.pressure&&!replay){
  const g=pen.createRadialGradient(w/2,h/2,h*.3,w/2,h/2,w*.54)
  g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(255,20,35,'+(.27+(quietFlashes()?0:.11*Math.cos(time*6.28)))+')')
  pen.fillStyle=g;pen.fillRect(0,0,w,h)
 }
 if(k.kind===14)for(const side of [1,-1]){
  const x=side*arcade.rx,y=side*arcade.ring,cd=side>0?arcade.cd:arcade.away
  const tint=side>0?azure:red,progress=side>0?arcade.a:arcade.b
  const ring=Array.from({length:65},(_,i)=>{
   const v=y+3.3*Math.sin(i*Math.PI/32)
   return Math.abs(v)<sea.end?project([x+3.3*Math.cos(i*Math.PI/32),v,.07]):null
  })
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
 }
 meterSlots.length=signs.length=shouts.length=0
 for(const player of actors)personFx(player,h)
 balls.forEach(b=>ballFx(b,h));aimTrace(h)
 // Words lie over the marks of the balls, never under them.
 shouts.forEach(draw=>draw())
 // Close together the same word stands once, and another one moves up a line.
 signs.forEach((s,i)=>{
  for(const t of signs.slice(0,i))if(Math.abs(t[1]-s[1])<5.2*s[3]&&Math.abs(t[2]-s[2])<1.4*s[3]){if(t[0]===s[0])return;s[2]=t[2]-1.45*s[3]}
  ribbon(...s)
 })
 if(allowed&&!a.orb)dashSignal(a,h/720)
 if(soloMode(k.kind)&&active&&!actors[0].orb)minimap(h)
 if(sea.on)for(let k=0;k<4;k++){
  const p=project([k%2?sea.px:-sea.px,k<2?-sea.py:sea.py,1.9]),n=sea.counts[k]
  if(p)ribbon(n+'/'+sea.pile,p[0],p[1],h*.034,n>0?'#ffffff':'#ff7344')
 }
 if(k.impact>0&&!fxOwns(cue.color)){
  const at=project([cue.x,cue.y,cue.z]);spark(at,1-k.impact/.34,rgb(cue.color),h*.10*cue.power*clamp(12/(at?.[2]||12),.35,1))
 }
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
 if(scored)drawPortraits(k)
 if(active)drawFeed(w,h)
 if(!s.charging&&wind){wind.stop();wind=null}
 scoreText(k.kind===7&&active?Words.t('TARGETS   ')+k.hits+' / '+k.tosses+'   '+Math.round(100*k.hits/Math.max(1,k.tosses))+'%':'')
 if(scored)paintPlate(k,s)
 if(!node('objective').hidden)paintObjective(k)
 // One line of news in the place of the goal, or below a goal that counts something: what the hand does, then calls of the core, then the way back in.
 const bearing=globalThis.runnerLens?.bearing,back=allowed&&a.orb&&!s.notice&&k.ballHint!=='RUN AWAY!'&&k.kind!==18?rules.back:''
 const news=k.mode===8||lining?roundNews(k):''
 const note=silent?Words.t('RECONNECTING'):rest&&!lining?'':s.charging?(cancel?Words.t('CANCEL'):Math.round(a.power*100)+'%   '+(a.power>=1?Words.t('SUPER'):s.curve?Words.t('CURVE'):Words.t('POWER'))):
  news||s.notice||(!active?'':!sea.on&&s.ready&&s.held>=0?Words.t('DROP TO CATCH'):back||Words.t(k.ballHint))
 say(notice,note)
 vary(notice,'color',silent?red:!s.charging&&!news&&s.notice?rgb(cue.warnings):k.ballHint==='RUN AWAY!'?red:back?azure:gold)
 notice.classList.toggle('words',!s.charging&&(!!news||!!back))
 const under=k.mode===8||lining
 notice.classList.toggle('under',under)
 hushed=!!note&&!under&&!rules.line&&!rules.clock&&!rules.perks.length&&!rules.rivals.length
 notice.classList.toggle('alone',hushed);if(hushed)show('objective',false)
 const guiding=!!back&&Number.isFinite(bearing)
 notice.classList.toggle('guiding',guiding)
 if(guiding)vary(notice,'--bearing',bearing.toFixed(2)+'rad')
 if(strolls){
  stateOfPad('emote',can.emote,azure,cue.emote);drawFan(h/720)
 }
 if(!allowed)return
 const self=balls[2],main=a.orb?(self?.state===1?Words.t('THROW'):Words.t('CALL')):s.held<0?Words.t('CATCH'):s.charging?Words.t('AIM'):Words.t('THROW')
 actionLabel('throw',a.orb&&self?.state!==1?'call':!a.orb&&s.held<0?'catch':'throw',main)
 const loaded=a.armed&&s.held>=0&&!a.orb
 grip.classList.toggle('loaded',!!loaded)
 if(loaded)attr(grip,'data-ultimate',ultNames[a.h]??=String(catalog('attributes',a.h,0,false)[0][0]).toUpperCase())
 if(a.orb)actionLabel('pickup','flip',Words.t('FLIP VIEW'))
 else actionLabel('pickup',s.held>=0?'drop':'pickup',s.held>=0?Words.t('DROP'):Words.t('PICK UP'))
 const fireUlt=ult&&(integrated||abilityTouch?.pull>=1)
 if(ult&&!skill.hidden){
  const {x,y,r}=padGeometry()[3],f=h/720,top=y-r-(14+9*(abilityTouch?.pull||0))*f
  if(!integrated)pathLine([[x-13*f,top-8*f],[x,top-21*f],[x+13*f,top-8*f]],gold,5*f)
  ribbon(integrated?Words.t('READY'):Words.t('SWIPE UP'),x,top,17*f,gold)
 }
 actionLabel('skill',orbPower?'orb'+orbIcons[ballMove.id]:fireUlt?'throw':skillIcons[a.move],orbPower|| (fireUlt?Words.t('ULT'):cue.armed?Words.t('ARMED'):techniques[a.h][a.move]))
 if(orbPower&&ballMove.cd<=0&&!skill.hidden){ // what it does, over the button
  const {x,y,r}=padGeometry()[3],size=Math.max(11.5,21*h/720);pen.font=size+'px Sport'
  const half=(pen.measureText(ballMove.does).width+size*1.4)/2+6
  ribbon(ballMove.does,Math.min(x,w-half),y-r-size*1.15,size,'#fff')
 }
 spinGauge(s)
 const catching=s.held<0&&!a.orb,green=s.ready&&(cue.actions&can.catch)
 stateOfPad('throw',a.orb?can.call:catching?can.catch:can.throw,catching?green?'#5aff9d':azure:gold,a.orb?cue.call:catching?cue.lock:0)
 stateOfPad('pickup',a.orb?can.flip:s.held>=0?can.drop:can.pickup,cue.actions&can.back?red:a.orb||s.held>=0?azure:markColor(k.pickSide),0)
 stateOfPad('skill',fireUlt?can.ult:can.skill,fireUlt?gold:orbPower?colors[a.h]:'#c8aaff',orbPower?ballMove.cd:fireUlt?0:s.cd)
 if(ult)attr(skill,'aria-disabled','false')
 stateOfPad('emote',can.emote,azure,cue.emote)
 if(!emote.hidden)drawFan(h/720)
 skill.classList.toggle('armed',cue.armed)
 grip.classList.toggle('ready',!!green&&catching)
 grip.classList.toggle('held',s.charging)
 attr(pickup,'data-ball',!a.orb&&s.held<0&&s.pick?k.pickHint:'')
 vary(pickup,'--pickup',markColor(k.pickSide))
 attr(grip,'data-key',a.orb?'F':s.held<0?'C':'Space')
 attr(pickup,'data-key',a.orb?'V':'E')
 if(s.charging&&origin?.mouse)ribbon(Words.t('ESC   /   CANCEL'),w*.5,h*.9,h*.027,'#fff',ink)
 else if(s.charging&&origin)ribbon(Words.t('CANCEL'),origin.x,Math.min(h-20,origin.y+h*.19),h*.027,cancel?ink:'#fff',cancel?red:ink)
}

// Free-for-all radar under the emote button, like the Android HUD: red line from a rival winding up at you.
function minimap(h){
 const u=h/720,hw=sea.half,he=sea.end,s=u*Math.min(58/(2*hw),128/(2*he)),cx=(hudEdge??=hudWidth-node('pause').getBoundingClientRect().right)+hw*s+6*u,cy=(live.queue?194:170)*u,at=a=>[cx+a.x*s,cy-actors[0].side*a.y*s]
 pen.save();pen.fillStyle='#0a102eaa';pen.fillRect(cx-hw*s-6*u,cy-he*s-6*u,2*hw*s+12*u,2*he*s+12*u)
 pen.strokeStyle='#ffffff66';pen.lineWidth=2*u;pen.strokeRect(cx-hw*s,cy-he*s,2*hw*s,2*he*s)
 const me=at(actors[0])
 for(const b of balls)if(b&&b.state===0&&!b.buddy&&b.id!==2){const p=at(b);ring(p,1.8*u,'#ffdb39aa',true)}
 for(const a of actors){
  if(a.id===0||a.gone||a.orb||a.veiled)continue
  const p=at(a)
  if(a.aim)pathLine([p,me],red,2*u)
  ring(p,(a.aim?4.6:3.4)*u,a.aim?red:'#ffa0a6',true)
 }
 ring(me,6.2*u,'#fffaea',true);ring(me,4.4*u,azure,true)
 pen.restore()
}
function soloMode(id){return id===5||id===18}
