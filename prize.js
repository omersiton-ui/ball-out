const tones=['#32eff4','#ce92ff','#ffdb39']
let zipSound=null,zipTimer,zipBusy=false,awardActive=null,awarding=false
// The shared match book draws the same ticket as Android, including the
// measured before/after units. This layer never runs an inventory command.
let rise=null,matchRise=null
const ticket=$('#levelShow')
ticket.insertAdjacentHTML('beforeend','<button id="levelStats" class="slab">'+Words.html('UPGRADE')+badge(true)+'</button>')
const levelCanvas=ticket.querySelector('canvas')
let levelInk=levelCanvas.getContext('2d')
function levelColor(argb){
 return 'rgba('+(argb>>>16&255)+','+(argb>>>8&255)+','+(argb&255)+','+(argb>>>24)/255+')'
}
// The shared Java painter writes to the current canvas only within a
// synchronous frame. Always restore both the ticket context and drawing state.
function stickerFrame(ctx,fn){
 const previous=levelInk
 levelInk=ctx;ctx.save()
 try{return fn()}finally{ctx.restore();levelInk=previous}
}
window.scoreCanvas={
 portrait(id,x,y,r,ink){
  if(!avatars[id])return
  this.dot(x,y,r+Math.max(2,r*.08),ink);this.dot(x,y,r,0xff0a102d)
  levelInk.save();levelInk.beginPath();levelInk.arc(x,y,r,0,Math.PI*2);levelInk.clip()
  levelInk.drawImage(avatars[id],x-r,y-r,2*r,2*r);levelInk.restore()
 },
 dot(x,y,r,ink){
  levelInk.fillStyle=levelColor(ink);levelInk.beginPath();levelInk.arc(x,y,r,0,Math.PI*2);levelInk.fill()
 },
 arc(x,y,r,from,sweep,ink,w){
  levelInk.lineWidth=w;levelInk.lineCap='round';levelInk.strokeStyle=levelColor(ink)
  levelInk.beginPath();levelInk.arc(x,y,r,from*Math.PI/180,(from+sweep)*Math.PI/180);levelInk.stroke()
 },
 plate(x,y,w,h,ink){
  const cut=Math.min(w*.25,h*.21)
  levelInk.fillStyle=levelColor(ink);levelInk.beginPath()
  levelInk.moveTo(x+cut,y);levelInk.lineTo(x+w,y);levelInk.lineTo(x+w-cut,y+h);levelInk.lineTo(x,y+h);levelInk.fill()
 },
 clip(x,y,w,h){levelInk.save();levelInk.beginPath();levelInk.rect(x,y,w,h);levelInk.clip()},
 unclip(){levelInk.restore()},
 facet(x,y,a,b,c,d,ink){
  levelInk.fillStyle=levelColor(ink);levelInk.beginPath();levelInk.moveTo(x,y);levelInk.lineTo(a,b);levelInk.lineTo(c,d);levelInk.closePath();levelInk.fill()
  if(ink>>>24===255){levelInk.lineWidth=.6;levelInk.strokeStyle=levelInk.fillStyle;levelInk.stroke()} // closes the seam to the next one
 },
 line(x,y,x2,y2,w,ink){
  levelInk.lineWidth=w;levelInk.lineCap='round';levelInk.strokeStyle=levelColor(ink)
  levelInk.beginPath();levelInk.moveTo(x,y);levelInk.lineTo(x2,y2);levelInk.stroke()
 },
 label(s,x,y,size,limit,ink){
  levelInk.save();levelInk.translate(x,y);levelInk.transform(1,0,-.12,1,0,0)
  levelInk.textAlign='center';levelInk.textBaseline='middle';levelInk.fillStyle=levelColor(ink)
  levelInk.font='bold '+size+'px Sport, sans-serif'
  const tokens=walletUnits(s)
  if(!tokens.length)levelInk.fillText(s,0,1,limit)
  else{
   const parts=[]
   let pos=0
   for(const t of tokens){
    parts.push({value:s.slice(pos,t.index)},{image:walletBitmap(t.key)})
    pos=t.index+t.word.length
   }
   parts.push({value:s.slice(pos)})
   const widths=parts.map(p=>p.image?size*1.24:levelInk.measureText(p.value).width)
   const width=widths.reduce((sum,w)=>sum+w,0)
   const scale=Math.min(1,limit/width)
   levelInk.scale(scale,scale);levelInk.textAlign='left'
   let left=-width/2
   for(let i=0;i<parts.length;i++){
    const p=parts[i]
    if(p.image){
     if(p.image.complete&&p.image.naturalWidth)levelInk.drawImage(p.image,left+.08*size,-size*.54,size*1.08,size*1.08)
    }else levelInk.fillText(p.value,left,1)
    left+=widths[i]
   }
  }
  levelInk.restore()
 }
}
const walletImages={}
function walletBitmap(id){
 if(!walletImages[id]){
  const image=new Image()
  image.onload=()=>{if(emoteStudio)emoteStudio.dirty=true} // with less motion that page is painted once
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(symbol(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" '))
  walletImages[id]=image
 }
 return walletImages[id]
}
function celebrateHero(h,points=0,offer=true){
 if(rise||emoteStudio||awardActive||showcase||heroLesson||!['setup','end'].includes(view))return false
 const b=playerBook(h),label=openPromotion(h,points,live.active)
 if(!label)return false
 const actor={h,skin:b.skin,gear:b.gear,podium:true,rise:true}
 rise={actor,start:performance.now(),at:-1,focus:document.activeElement,view,previous:posePreview,width:0}
 posePreview=actor;ticket.setAttribute('aria-label',label);ticket.hidden=false
 $('#'+view).inert=true;document.body.classList.add('showingLevel')
 ticket.querySelector('button').focus({preventScroll:true})
 ticket.querySelector('#levelStats').hidden=!(offer&&b.upgrades&254)
 if(reduced.matches)fx(24)
 if(typeof showInvitation==='function')showInvitation()
 paintTicket(rise.start);render(0)
 return true
}
function paintTicket(t){
 const r=rise,box=ticket.getBoundingClientRect(),w=box.width,h=box.height
 if(!w||!h)return
 const px=Math.min(devicePixelRatio,2),unit=Math.min(w/1190,h/720)
 if(r.width!==w||r.height!==h||r.scale!==px){
  r.width=w;r.height=h;r.scale=px
  levelCanvas.width=Math.round(w*px);levelCanvas.height=Math.round(h*px)
  ticket.style.setProperty('--ticket',unit+'px');document.body.style.setProperty('--awardU',unit+'px')
  r.dirty=true
 }
 const seconds=Math.max(0,(t-r.start)*.001),elapsed=r.skip||reduced.matches?1.56:Math.min(1.56,seconds)
 r.actor.phase=reduced.matches?14:(elapsed<1.56?elapsed*20:31.2+Math.max(0,seconds-1.56)*17)%32
 if(elapsed===r.at&&!r.dirty)return
 r.dirty=false;levelInk.setTransform(1,0,0,1,0,0);levelInk.clearRect(0,0,levelCanvas.width,levelCanvas.height)
 levelInk.setTransform(unit*px,0,0,unit*px,w*px*.5,(h-720*unit)*.5*px)
 r.actor.riseZ=paintPromotion(elapsed,r.skip||reduced.matches?elapsed:r.at)
 r.actor.yaw=.17-.36*Math.sin(Math.PI*clamp((elapsed-.16)/.75,0,1))
 r.at=elapsed
}
function dismissLevel(){
 if(!rise)return
 const r=rise;rise=null;posePreview=r.previous;ticket.hidden=true
 document.body.classList.remove('showingLevel');document.body.style.removeProperty('--awardU')
 $('#'+r.view).inert=false
 if(view===r.view&&r.focus?.isConnected)r.focus.focus({preventScroll:true})
 queueMicrotask(showInvitation)
}
ticket.addEventListener('click',e=>{
 if(!rise||performance.now()-rise.start<235)return
 const go=e.target.closest('button')
 if(go){dismissLevel();if(go.id==='levelStats')view==='end'?leaveReport('heroes/upgrade'):visit('heroes/upgrade');else fx(14)}
 else rise.skip=true
})
// One moment on the screen: a list of [seconds, what happens]. A tap runs what is left at once and without sound.
const reel={list:[],at:0,timer:0,quiet:false,busy:false,cut:0}
function playCues(list){
 reel.list=list.sort((a,b)=>a[0]-b[0]);reel.at=performance.now()
 if(reduced.matches)skipSteps();else runSteps(0)
}
function runSteps(to){
 clearTimeout(reel.timer);reel.busy=true
 while(reel.list.length&&reel.list[0][0]<=to+.004)reel.list.shift()[1]()
 reel.busy=false
 if(reel.list.length)reel.timer=setTimeout(()=>runSteps((performance.now()-reel.at)/1000),Math.max(0,reel.at+1000*reel.list[0][0]-performance.now()))
}
function skipSteps(to=1e4){
 reel.quiet=true;reel.cut=performance.now();reel.at=reel.cut-1000*to
 runSteps(to);reel.quiet=false
}
// More of the same moment, counted from now.
function moreSteps(list){
 if(reel.quiet||reduced.matches){const q=reel.quiet;reel.quiet=true;for(const [,f] of list)f();reel.quiet=q;return}
 if(!reel.list.length&&!reel.busy)reel.at=performance.now()
 const now=(performance.now()-reel.at)/1000
 reel.list=reel.list.concat(list.map(([t,f])=>[t+now,f])).sort((a,b)=>a[0]-b[0])
 if(!reel.busy)runSteps(now)
}
const ding=(id,pitch=1)=>{if(!reel.quiet)fx(id,pitch)}
// A number that counts. Skipping the moment sets the last value.
function roll(node,from,to,ms,text=n=>''+n){
 clearInterval(node.roll)
 const born=performance.now(),step=()=>{
  const now=performance.now(),q=reel.quiet||reel.cut>born||reduced.matches?1:unit((now-born)/ms)
  node.textContent=text(Math.round(mix(from,to,q*(2-q))))
  if(q===1)clearInterval(node.roll)
 }
 node.roll=setInterval(step,16);step()
}
// Shards of light in the slanted shape of the game, on one canvas over the page.
const sparkle={list:[],on:false}
function sparks(x,y,n,color,force=1,up=.55){
 if(reduced.matches||reel.quiet||x!==x)return
 for(let i=0;i<n;i++){
  const a=2*Math.PI*Math.random(),v=(.25+.75*Math.random())*force*innerHeight*1.15
  sparkle.list.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up*force*innerHeight,life:0,end:.45+.5*Math.random(),size:innerHeight*(.008+.014*Math.random()),turn:6*Math.random(),color:i%4?color:'#fffaea'})
 }
 if(sparkle.on)return
 let sheet=$('#sparkSheet')
 if(!sheet){sheet=document.createElement('canvas');sheet.id='sparkSheet';sheet.setAttribute('aria-hidden','true');document.body.append(sheet)}
 const k=Math.min(devicePixelRatio||1,1.5);sheet.width=innerWidth*k;sheet.height=innerHeight*k
 const ink=sheet.getContext('2d');let last=performance.now()
 sparkle.on=true
 const step=()=>{
  const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now
  ink.setTransform(k,0,0,k,0,0);ink.clearRect(0,0,innerWidth,innerHeight)
  sparkle.list=sparkle.list.filter(p=>(p.life+=dt)<p.end)
  for(const p of sparkle.list){
   p.vx*=1-2.6*dt;p.vy+=(2.3*innerHeight-2.6*p.vy)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.turn+=7*dt
   const s=p.size*(1-.6*p.life/p.end),w=s*(.35+Math.abs(Math.cos(p.turn)))
   ink.globalAlpha=Math.min(1,3*(1-p.life/p.end));ink.fillStyle=p.color
   ink.beginPath();ink.moveTo(p.x-w+s*.3,p.y-s*.5);ink.lineTo(p.x+w+s*.3,p.y-s*.5);ink.lineTo(p.x+w-s*.3,p.y+s*.5);ink.lineTo(p.x-w-s*.3,p.y+s*.5);ink.fill()
  }
  if(sparkle.list.length)nextFrame(step);else{sparkle.on=false;sheet.remove()}
 }
 nextFrame(step)
}
// The browser checks stop requestAnimationFrame and it returns nothing. Moments go on by timer then.
const nextFrame=f=>requestAnimationFrame(f)||setTimeout(f,16)
const middle=node=>{const r=node.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}

function checkMatchLevel(t){
 if(!matchRise||view!=='end'||t<matchRise.at)return
 const a=live.active?live.account:playerBook(matchRise.h)
 if(!a||live.active&&(!matchRise.id||a.match!==matchRise.id))return
 const h=matchRise.h
 if(!a.xpEarned||!a.levelFrom||playerBook(h).level<=a.levelFrom)return
 if(celebrateHero(h,a.xpEarned,!matchRise.lost))matchRise=null
}

const bagBox=(l,t,r,b,k,c)=>'<rect x="'+l+'" y="'+t+'" width="'+(r-l)+'" height="'+(b-t)+'" rx="'+k+'" fill="'+c+'"/>'
function bagSVG(tier){
 const color=tones[tier]
 return '<svg class="duffel" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 430" fill="none" aria-hidden="true">'+
  // The drawing of Prize.drawBag, moved by 380 and -130: the zipper lies at the same place in both.
  '<ellipse id="bagShade" cx="380" cy="381" rx="318" ry="26" fill="#020714" opacity=".58"/><g id="bagBody">'+
  [[37,'#070c22'],[27,'#273967'],[4,color]].map(([w,c])=>'<path d="M229 136C276 -28 484 -28 531 136" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>').join('')+
  bagBox(21,116,739,386,89,'#070c22')+bagBox(31,121,729,374,78,'#304477')+bagBox(50,92,710,379,84,'#070c22')+bagBox(60,102,700,366,74,'#273967')+
  [1,-1].map(d=>'<g transform="translate(380 -130) scale('+d+' 1)">'+bagBox(249,302,366,490,41,'#070c22')+bagBox(259,311,357,481,31,'#425587')+bagBox(260,352,358,482,26,'#16254b')+
   '<path d="M284 356h50" stroke="'+color+'" stroke-width="6" stroke-linecap="round"/><path d="'+[0,1,2].map(i=>'M'+(279+i*22)+' 409h10l-5 31h-10Z').join('')+'" fill="'+color+'"/></g>').join('')+
  bagBox(107,120,653,373,46,'#152449')+bagBox(123,130,637,348,42,'#2a4075')+
  '<path d="'+Array.from({length:15},(_,i)=>'M'+(372+(i-7)*28)+' 192h-7l-12 126h7Z').join('')+'" fill="#568fdc" opacity=".12"/>'+
  [206,554].map(x=>bagBox(x-25,148,x+25,374,9,'#070c22')+'<path d="M'+x+' 166v196" stroke="'+color+'" stroke-width="27" stroke-linecap="round"/><path d="M'+(x-8)+' 170v187" stroke="#fff" stroke-opacity=".33" stroke-width="3"/>'+
   '<path d="M'+(x-10)+' 299l20 25m0-25-20 25" stroke="#10132e" stroke-width="3"/>'+bagBox(x-22,219,x+22,247,7,'#070c22')+'<path d="M'+(x-14)+' 232h28" stroke="#a5b4d8" stroke-width="6" stroke-linecap="round"/>').join('')+
  bagBox(241,217,519,343,20,'#070c22')+bagBox(249,224,511,334,16,'#20325d')+
  '<path d="M268 240h224" stroke="'+color+'" stroke-width="4"/><image href="logo.svg" x="263" y="257" width="64" height="64"/>'+
  ('<text x="334" y="300" fill="#fffaec" style="font:35px Sport">'+Words.html('BALL')+' <tspan fill="#ffdb39">'+Words.html('OUT')+'</tspan></text>')+
  '<path id="pocket" fill="#050b21"/><path id="inside" fill="'+color+'"/><path id="teeth" stroke="#dceaff" stroke-width="5"/><path id="zipLine" stroke="'+color+'" stroke-width="3"/>'+
  [1,2,3].map(i=>'<circle class="zipStop" cx="'+(115+176.6*i)+'" cy="184" r="10" fill="#fff" stroke="#070c22" stroke-width="5"/>').join('')+
  '<g id="pull" transform="translate(115 184)"><rect x="-22" y="-20" width="44" height="44" rx="8" fill="#ffdb39" stroke="#080e28" stroke-width="7"/>'+
  '<rect x="-15" y="3" width="30" height="78" rx="9" fill="#ffdb39" stroke="#080e28" stroke-width="6"/><rect x="-6" y="42" width="12" height="27" rx="6" fill="#101431"/></g></g><g id="zipHand"><path transform="translate(74 238) rotate(-14) scale(2)" d="M18 4a4 4 0 0 1 8 0V20l12 3q5 1.5 5 7l-2 10q-1 6-7 6H22q-4 0-6.5-3L5 30q-2-3 .5-5t5.5 .5l7 5Z"/></g></svg>'
}
// The Vault says "hero / type / thing".
// One line of "contents" as a row of showGains. A skin that only one hero has shows itself in the colour of its rarity.
function gain(key,n){
 const [who,,name]=key.split(/\s+\/\s+/),h=heroes.indexOf(who),athlete=who===Words.t('Hero')?heroes.indexOf(key.split(/\s+\/\s+/)[1]):-1
 if(athlete>=0)return [heroThumb(athlete,0,0),n,Words.t('NEW HERO')+'   /   '+heroes[athlete],colors[athlete]]
 const r=h<0?null:catalog('look',h).find(r=>r[13]>=0&&r[2]===name)
 return r?[heroThumb(h,r[1],0),n,key,rgb(catalog('tiers')[r[13]][2])]:[gainIcon(key),n,key]
}
// What the account has more of than before.
const gainsSince=old=>catalog('contents').map(([key,n])=>gain(key,n-(old.get(key)||0))).filter(r=>r[1]>0)
const gainIcon=key=>({[Words.t('Outfit')]:'shirt',[Words.t('Skin')]:'shirt',[Words.t('Frame')]:'frame',[Words.t('Free upgrade')]:'boost',[Words.t('Gear')]:'visor',[Words.t('Trail')]:'sling',[Words.t('Hero')]:'star'})[key.split(/\s+\/\s+/).at(-2)]||'star'
// The next bag, or the missions that bring more. An empty bag is never shown on the way.
function nextBag(){
 const b=playerBook()
 if(b.bags||b.pending)openSheet('bag')
 else{goalsMode='goals';openSheet('missions')}
}
async function openBatch(){
 if(working||awarding||zipBusy||rise)return
 const before=playerBook(),old=new Map(catalog('contents')),had=stock()
 if(before.bags<(before.pending?1:2))return
 holdWallet()
 const own=!awardActive&&tab==='bag'
 if(!await changeBook('open',1,()=>{}))return dropWallet()
 // The wallet of a playtest account never changes, so the receipt says what the bags gave.
 const after=playerBook(),[gold,stones]=catalog('batch')[0],coins=Math.max(gold,after.coins-before.coins),gems=Math.max(stones,after.gems-before.gems)
 const gains=gainsSince(old)
 if(!own)closeAward()
 else if(bag&&!reduced.matches)await rushBag() // the bag on the page opens first, as one bag would
 if(!await parade(had))return
 showGains(before.bags+Words.t(' BAGS OPENED'),[...coins>0?[['coin',coins]]:[],...gems>0?[['diamond',gems]]:[],...gains])
}
// "KAI / Stat boost / Footwork": the thing is large, whose it is stands below.
function gainText(n,name){
 if(!name)return '<b>+'+n.toLocaleString('en-US')+'</b>'
 const part=name.split(/\s+\/\s+/),thing=part.pop()
 return '<b>'+safe(thing)+'</b><small>'+(part.length?safe(part.join(' ')):n>1?'':Words.html('NEW'))+(n>1?' x'+n:'')+'</small>'
}
// Many prizes at once: one grid. A row: [icon or picture, number, name, colour].
function showGains(title,rows){
 const wrap=$('#reward')
 posePreview=null;awardActive=null;document.body.classList.remove('fitting')
 fillReward(tones[2],'<div class="batchPrize"><h2 class="title">'+title+'</h2><section>'+
  (rows.map(([icon,n,name,color])=>'<p class="'+(name?'':'money')+'"'+(color?' style="color:'+color+'"':'')+'>'+(icon[0]==='<'?icon:symbol(icon))+gainText(n,name)+'</p>').join('')||'<p class="in"><b>'+Words.html('It is yours now')+'</b></p>')+
  '</section><button class="slab gold big primary">'+Words.html('DONE')+'</button></div>')
 mountThumbs()
 const list=[...wrap.querySelectorAll('p:not(.in)')],done=wrap.querySelector('button'),gap=Math.min(.09,.9/Math.max(1,list.length))
 done.disabled=true
 playCues([[.02,()=>{sparks(innerWidth/2,innerHeight*.42,46,tones[2],1.1);fx(57);buzz(54)}],
  ...list.map((p,i)=>[.14+gap*i,()=>{p.classList.add('in');ding(49,1+.05*Math.min(i,12))}]),
  [.3+gap*list.length,()=>{done.disabled=false;done.classList.add('in');done.focus({preventScroll:true})}]])
 wrap.onclick=e=>{if(!e.target.closest('button')&&reel.list.length){wrap.classList.add('still');skipSteps()}}
 done.onclick=async()=>{
  done.disabled=true
  const money=rows.filter(r=>!r[2]&&$('#heldWallet'))
  for(const r of money)flyMoney(r[0],r[1],list[rows.indexOf(r)])
  if(!reduced.matches&&money.length){wrap.querySelector('.batchPrize').classList.add('out');await giveTime(680)}
  closeAward();tab==='bag'?nextBag():openSheet(tab)
 }
}
const zipY=184 // below the handles, on the front of the bag
function zipPosition(q){
 const x=115+530*q
 const gap=86*q
 const hole='M115 '+zipY+'Q'+(115+265*q)+' '+(zipY-gap*1.7)+' '+x+' '+zipY+'Q'+(115+265*q)+' '+(zipY+gap)+' 115 '+zipY
 $('#pocket').setAttribute('d',hole+'L645 '+(zipY-11)+'v22H115Z');$('#inside').setAttribute('d',hole+'Z')
 let top='',bottom='',metal=''
 for(let i=0;i<=53;i++){
  const u=q?unit(i/(53*q)):1,d=gap*u*(1-u),ax=115+i*10
  const y=zipY-d*3.4,z=zipY+d*2
  top+=(i?'L':'M')+ax+' '+(y-12);bottom+=(i?'L':'M')+ax+' '+(z+12)
  metal+='M'+ax+' '+(y-9)+'v8M'+(ax+5)+' '+(z+9)+'v-8'
 }
 $('#teeth').setAttribute('d',metal);$('#zipLine').setAttribute('d',top+bottom)
 document.querySelectorAll('.zipStop').forEach((c,i)=>c.setAttribute('fill',q*3>=i+1-.001?'var(--tier)':'#fff'));$('.zipBar u')?.style.setProperty('width',100*q+'%')
 $('#pull').setAttribute('transform','translate('+x+' '+zipY+') rotate('+(-q*31)+')')
}
function unZipAudio(){
 if(!ctx||!enabled||!samples[55])return
 if(!zipSound){
  const player=ctx.createBufferSource(),amp=ctx.createGain()
  player.buffer=samples[55];player.loop=true;player.connect(amp).connect(volumes.effects);amp.gain.value=0
  player.start();zipSound={player,amp}
 }
 zipSound.amp.gain.setTargetAtTime(.39,ctx.currentTime,.009)
 clearTimeout(zipTimer);zipTimer=setTimeout(silenceZip,84)
}
function silenceZip(){
 if(!zipSound)return
 zipSound.amp.gain.setTargetAtTime(0,ctx.currentTime,.019)
 zipSound.player.stop(ctx.currentTime+.12);zipSound=null
}
// The bag on the page. want: where the finger pulls the zipper, q: where it is. One pull: the thirds only decide the tier, nothing halts there.
// Past the first third the bag is opened in the book (the prize is fixed from then on). Let go after that and the zipper glides on to the end.
let bag=null
const bagStill=b=>b.want===b.q&&performance.now()-b.hop>900
function bindZip(){
 const el=$('#zipper')
 if(bag?.sent){bag.el=el;el.innerHTML=bagSVG(bag.tier)} // the page was drawn again while the bag opens
 else bag={el,q:0,want:0,tier:+el.dataset.tier,stop:0,rises:0,tooth:0,hop:-9999,last:performance.now(),pointer:null}
 const b=bag,page=el.closest('.bagTab')
 page.classList.toggle('show',localStorage.openedBag!=='yes') // a hand shows the way to somebody who never opened a bag
 zipPosition(b.q);if(b.sent)paintBag(b,performance.now())
 let offset=0
 const at=e=>{const r=$('#bagShade').getBoundingClientRect(),k=r.width/636;return [(e.clientX-r.left)/k+62,(e.clientY-r.top)/k+388]}
 const move=e=>{
  if(b.pointer!==e.pointerId)return
  b.want=unit((at(e)[0]-115-offset)/530);wakeBag(b)
 }
 el.onpointerdown=e=>{
  if(b.pointer!==null||bookData.pending&&!parcel||el.disabled)return
  const [x,y]=at(e),grab=x-115-b.q*530
  e.preventDefault()
  if(Math.abs(grab)>91||y<zipY-83||y>zipY+139){ // a tap on the bag: it hops, so the player knows that it is alive
   b.hop=performance.now();fx(50,1.25);buzz(10);wakeBag(b)
   $('#pullHint b').textContent=Words.t('START AT THE GOLD ZIPPER');$('#pullHint').classList.add('call');page.classList.add('show');return
  }
  b.pointer=e.pointerId;offset=grab;el.setPointerCapture(e.pointerId);$('#pullHint b').textContent=Words.t('SLIDE THE ZIPPER TO OPEN');fx(52);buzz(10);page.classList.add('pulling')
 }
 el.onpointermove=move
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(b.pointer!==e.pointerId)return
  if(e.type==='pointerup')move(e)
  b.pointer=null
 }
 el.onclick=e=>{if(e.detail===0&&!b.sent&&(!bookData.pending||parcel)){fx(52);commitBag(b);wakeBag(b)}}
}
function wakeBag(b){
 if(b.awake)return
 b.awake=true;b.last=performance.now()
 const step=()=>{
  if(bag!==b||!b.el.isConnected&&!b.sent){b.awake=false;return}
  bagStep(b,performance.now())
  if(bag===b&&(b.sent||b.pointer!==null||!bagStill(b)))nextFrame(step);else b.awake=false
 }
 step()
}
function bagStep(b,now){
 const dt=Math.min(.05,(now-b.last)/1000);b.last=now
 if(!b.sent&&b.want>=1/3&&!working)commitBag(b)
 if(b.sent&&b.pointer===null)b.want=Math.min(1,b.want+2.6*dt)
 const was=b.q;b.q=b.want // stays under the finger
 if(b.q!==was){
  unZipAudio()
  const tooth=Math.floor(b.q*24)
  if(tooth!==b.tooth){b.tooth=tooth;fx(49,.8+.55*b.q);if(tooth%3===0)buzz(10)}
 }
 while(b.sent&&b.stop<3&&b.q>=(b.stop+1)/3-.003&&(b.stop<2||b.reply))bagStop(b,now)
 if(b.stop===3){paintBag(b,now);finishBag(b);return}
 paintBag(b,now)
}
function bagStop(b,now){
 b.stop++
 const rises=b.reply&&(b.stop===3?b.rises:b.stop===2&&(b.rises>1||b.rises&&Math.random()<.5)?1:0)
 if(rises){
  b.rises-=rises;b.tier+=rises;b.flash=now
  const tab=b.el.closest('.bagTab'),title=tab.querySelector('h2')
  b.el.innerHTML=bagSVG(b.tier);b.el.dataset.tier=b.tier;zipPosition(b.q)
  tab.style.setProperty('--tier',tones[b.tier]);if(title)title.outerHTML=heading(bagNames[b.tier],Words.t('SPORT BAG'))
  $('#pullHint b').textContent=cap(bagNames[b.tier])+'!'
  const [cx,cy]=middle($('#bagBody'));sparks(cx,cy,34,tones[b.tier],1)
  fx(53,1.35+.15*b.tier);fx(24,1.2);buzz(56)
 }
 if(b.stop===3)silenceZip()
}
function paintBag(b,now){
 const body=$('#bagBody');if(!body)return
 zipPosition(b.q)
 const u=(now-b.hop)/360,lift=u>0&&u<1?62*Math.sin(Math.PI*u):0,s=u>=1&&u<2.6?.75*Math.exp(-3.2*(u-1))*Math.sin(9*(u-1)):0
 const sx=1+.075*s-lift*.0007,sy=1-.105*s+lift*.0011
 body.setAttribute('transform','translate(380 '+(394-lift)+') scale('+sx.toFixed(4)+' '+sy.toFixed(4)+') translate(-380 -394)')
 $('#bagShade').setAttribute('rx',318*(1-lift/210)*(1+.05*s))
 $('#inside').style.opacity=Math.min(.95,.25+.55*b.q+.4*unit(1-(now-(b.flash||-9999))/300))
 b.el.style.setProperty('--glow',(.10+.55*b.q+.7*unit(1-(now-(b.flash||-9999))/420)).toFixed(3))
}
async function commitBag(b){
 b.sent=zipBusy=true;b.hold=b.el.closest('#sheet').innerHTML;holdWallet()
 $('#pullHint b').textContent=Words.t('OPENING…');$('#pullHint').classList.remove('call')
 const ok=parcel?!!parcel:await changeBook('open',0,()=>{})
 if(bag!==b)return
 if(!ok){bag=null;zipBusy=false;dropWallet();if(view==='setup'&&tab==='bag')openSheet('bag');return}
 b.reply=catalog('award')[0]||[]
 b.rises=clamp((b.reply[9]??b.tier)-b.tier,0,2)
}
// Everything is ready: the bag bursts and the card comes out of it.
function finishBag(b){
 const [x,y]=middle($('#bagBody'))
 sparks(x,y,44,tones[b.tier],1.15);buzz(2);fx(50,.8)
 $('#reward').style.cssText+=';--bx:'+(x-innerWidth/2)+'px;--by:'+(y-innerHeight/2)+'px' // the card flies out of the bag
 b.el.classList.add('burst');bag=null
 setTimeout(()=>{zipBusy=false;if(b.done)return b.done();showAward();if(!(awardActive?.[1]<3))dropWallet()},110)
}
// Of many bags the new heroes and the legendary skins come out one by one, five at most, then everything together.
const stock=()=>new Map(catalog('stock').map(([type,h,id,n])=>[[type,h,id].join(),n]))
const newSince=old=>catalog('stock').filter(([type,h,id,n])=>n>(old.get([type,h,id].join())||0))
const starry=([type,h,id])=>type===10||type===5&&catalog('look',h).find(r=>r[0]==='skin'&&r[1]===id)?.[13]===3
async function parade(old){
 const stars=newSince(old).filter(starry).sort((a,b)=>b[0]-a[0]).slice(0,5)
 for(const [i,[type,h,id]] of stars.entries()){
  const wrap=$('#reward'),left=stars.length-1-i,b=playerBook(h),shown=awardActive={star:1}
  awardOwner=awardAccount()
  fillReward(tones[2],'<div class="revealPanel"><div class="strip"><button class="slab gold" id="nextStar">'+Words.html('CONTINUE')+(left?'<i class="badge">'+left+'</i>':'')+'</button></div></div>')
  stagePrize(type,id,h,3,0,{skin:type===5?id:b.skin,gear:b.gear})
  await new Promise(ok=>$('#nextStar').onclick=()=>{fx(14);ok()})
  if(awardActive!==shown)return false
  wrap.classList.remove('ready');endUnveil()
 }
 awardActive=null
 return true
}
// OPEN ALL: the same bag, pulled open in half a second.
function rushBag(){
 const b=bag;b.sent=zipBusy=true;b.reply=[];b.hold=b.el.closest('#sheet').innerHTML
 return new Promise(ok=>{b.done=ok;wakeBag(b)})
}
function unzip(){
 if(!zipBusy&&!working&&bookData.pending)showAward()
}
// The old balance stays in the bar until the coins have landed.
function holdWallet(){
 if($('#heldWallet')||view!=='setup')return
 const box=document.createElement('div');box.id='heldWallet';box.className='navBar'
 for(const id of ['coin','diamond']){
  const el=$('#'+id);if(!el)continue
  const r=el.getBoundingClientRect(),copy=el.cloneNode(true)
  copy.removeAttribute('id');copy.dataset.money=id;copy.tabIndex=-1
  copy.style.cssText='position:absolute;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'
  box.append(copy)
 }
 document.body.append(box);document.body.classList.add('holding')
}
function dropWallet(){$('#heldWallet')?.remove();document.body.classList.remove('holding')}
addEventListener('resize',dropWallet)
// The trail of the match itself, behind a ball: moving on the stage, still on a tile.
function drawTrail(c,clock){
 const g=c.getContext('2d'),k=c.width/320
 g.clearRect(0,0,c.width,c.height);g.save();g.translate(c.width/2,c.height/2);g.scale(k,k)
 stickerFrame(g,()=>paintTrail(+c.dataset.trail,clock));g.restore()
}
let trailTick=0
function trailPreview(id){
 trailTick||=nextFrame(moveTrails)
 return '<canvas class="trailSample" width="640" height="240" data-trail="'+id+'"></canvas>'
}
function moveTrails(now=performance.now()){
 const all=document.querySelectorAll('.trailSample')
 trailTick=all.length&&nextFrame(moveTrails)
 for(const c of all)drawTrail(c,reduced.matches?.8:now*.001%12.566)
}
const trailThumb=id=>id?'<canvas class="trailThumb" width="240" height="110" data-trail="'+id+'"></canvas>':'<svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor"><path d="M38 18Q14 17 0 43q5-24 34-36Z"/><path d="M29 26Q18 24 8 42q5-17 21-20Z" opacity=".6"/><circle cx="34" cy="15" r="11" stroke="#152349" stroke-width="3"/><path d="M28 11q4-5 9-2" stroke="#fff" stroke-width="3" fill="none"/></svg>'
function statReceipt(h,id){
 const [,,count,limit]=catalog('stats',h)[id]
 const steps=Array.from({length:limit},(_,i)=>'<i class="'+(i<count-1?'past':i===count-1?'new':'')+'"></i>')
 return '<div class="statReceipt"><div aria-hidden="true">'+steps.join('')+'</div>'+count+' / '+limit+(count===limit?' \u00a0 '+Words.t('FULL'):'')+'</div>'
}
// ---- How a prize comes out. Unveil.java has the times, the light, the sounds and the drawing, the same as on Android.
let unveil=null
const unveilSheet=document.createElement('canvas'),unveilInk=unveilSheet.getContext('2d')
unveilSheet.id='unveil';unveilSheet.hidden=true;unveilSheet.setAttribute('aria-hidden','true');document.body.append(unveilSheet)
window.unveilPlan=(open,burst,ready,over,dance,model,loud,tall)=>{unveil={open,burst,ready,over,dance,model,loud,tall,cues:[],cue:0}}
window.unveilCue=(...c)=>unveil.cues.push(c)
window.unveilLight=(x,feet,mid,lift,high,yaw,dark,glow,rays,ring,white,dancing,ink)=>Object.assign(unveil,{x,feet,mid,lift,high,yaw,dark,glow,rays,ring,white,dancing,ink})
// how: 1 he chose it himself, 2 out of a gift box. land: the buttons may come. Without a model the scene ends there and a card takes over.
function beginUnveil(type,item,h,rarity,how,wear,land){
 endUnveil();openUnveil(type,item,h,rarity,how,live.active,wear.skin,wear.gear)
 const u=Object.assign(unveil,{h,...wear,land,start:performance.now(),at:-1,width:0,late:0})
 posePreview=null;document.body.classList.add('unveiling');unveilSheet.hidden=false
 const step=()=>{if(unveil===u){unveilTick(performance.now());if(unveil===u)nextFrame(step)}}
 step()
}
function endUnveil(){unveil=null;unveilSheet.hidden=true;document.body.classList.remove('unveiling')}
function unveilTick(now){
 const u=unveil,box=document.documentElement,w=box.clientWidth,h=box.clientHeight
 let t=reduced.matches?99:(now-u.start)/1000
 const wait=t-u.open+.3 // on a slow network the light climbs until the model is here
 if(u.model&&t<99&&!u.landed&&wait>0&&u.late<9&&!dressed(u.h,u.skin)){u.start+=1000*wait;u.late+=wait;t-=wait}
 while(u.cue<u.cues.length&&u.cues[u.cue][0]<=t){if(t<99||u.cue===u.loud)unveilPlay(u);u.cue++}
 lightUnveil(t)
 const px=Math.min(devicePixelRatio,2),unit=Math.min(w/1190,h/720)
 if(u.width!==w||u.height!==h){u.width=w;u.height=h;u.at=-1;unveilSheet.width=Math.round(w*px);unveilSheet.height=Math.round(h*px)}
 if(w&&h&&u.at<u.over+.1){
  u.at=t;unveilInk.setTransform(1,0,0,1,0,0);unveilInk.clearRect(0,0,unveilSheet.width,unveilSheet.height)
  unveilInk.setTransform(unit*px,0,0,unit*px,w*px*.5,(h-720*unit)*.5*px)
  stickerFrame(unveilInk,()=>paintUnveil(t))
 }
 if(u.model?t>=u.ready&&!u.landed:t>=u.burst){u.landed=true;if(!u.model)endUnveil();u.land()}
}
function unveilPlay(u,at=u.cue){const [,id,pitch,pulse]=u.cues[at];fx(id,pitch);if(pulse)buzz(pulse===3?56:10)}
// A tap shows what it is at once, with the one sound that belongs to it.
function skipUnveil(){
 const u=unveil,t=(performance.now()-u.start)/1000
 if(u.landed)return
 if(u.cue<=u.loud&&u.loud<u.cues.length)unveilPlay(u,u.loud)
 u.cue=u.cues.length;u.start-=1000*Math.max(0,u.ready-t);unveilTick(performance.now())
}
unveilSheet.onclick=()=>{if(unveil)skipUnveil()}
let awardOwner='',homeAfter=false
const awardAccount=()=>live.active?'live:'+live.user?.uid:'practice:'+practiceOwner
// Where the player finds the thing later.
const prizePlace=type=>({3:Words.t('It is in HEROES, SKIN.'),4:Words.t('It is in MY PROFILE.'),5:Words.t('It is in HEROES, SKIN.'),6:Words.t('It is in HEROES, PLAYSTYLE.'),
 8:Words.t('It is in HEROES, SKIN.'),9:Words.t('It is in HEROES, SKIN.'),10:Words.t('This hero is yours forever.')})[type]||''
function showAward(info=catalog('award')[0]){
 if(view!=='setup')return
 if(!info)return showNews()
 let [cmd,type,h,id,name,family,equip,rarity,value,tier,caption,queued]=info
 if(type===10){equip=!(tab==='fit');family=Words.t('NEW HERO');caption=catalog('guide',h)[0][1]}
 const b=playerBook(h),wrap=$('#reward'),money=type<3
 const staged=[3,5,9,10].includes(type)
 // A rare move is a card, but the light climbs before it.
 if((info.gift&&!staged||type===6&&cmd==='take'&&!reel.quiet&&catalog('techs',h)[id-7]?.[2]>0)&&!info.lit&&!reduced.matches){
  awardActive=info;awardOwner=awardAccount();$('#inviteBanner').hidden=true;$('#setup').inert=true;info.lit=true
  return beginUnveil(type,id,h,rarity,info.gift?2:0,{skin:b.skin,gear:b.gear},()=>{if(awardActive===info)showAward(info)})
 }
 const dress=[3,5,9,10,13].includes(type),power=[6,7,8,12].includes(type)
 awardActive=info;awardOwner=awardAccount();$('#inviteBanner').hidden=true
 document.body.classList.toggle('fitting',!staged&&(dress||power))
 if(dress||power)posePreview={h,skin:type===12&&id===6?9:power||type===9||type===10?b.skin:type===13?6+id%3:id,gear:type===9?id:type===13?5+id:b.gear}
 if(type===9)posePreview.skin=under(b.skin)
 const remaining=cmd==='take'?b.bags:0
 const [price,left]=catalog('extras')[0],extra=cmd==='take'&&!remaining&&left
 const label=cmd==='take'&&parcel?cap(parcel.name):cmd==='take'?cap(bagNames[tier])+Words.t(' SPORT BAG'):cmd==='receipt'?Words.t('UNLOCKED'):info.gift?Words.t('FREE GIFT'):Words.t('IT IS YOURS')
 const tech=type===6?catalog('techs',h)[id-7]:null,look=type===3||type===5?catalog('look',h).find(r=>r[0]==='skin'&&r[1]===id):null
 const [,rare,tint]=catalog('tiers')[tech?tech[2]:look?look[13]:-1]||[],tierName=rare?rare+' ':'' // a move and a skin of one hero say how rare they are
 const icon=type===11?'trophy':skinIcon(type)
 const focus=(type===4?'<div class="previewBadge" style="border-color:'+frameTints[id]+'"><img src="logo.svg" alt=""></div>':
  type===7?statReceipt(h,id):type===8?trailPreview(id):tech?techArt(tech[4],rgb(tint)):symbol(icon))
 const wearer=power?'<div class="rewardHero">'+heroes[h]+(' <span>'+Words.html('LV')+' ')+b.level+'</span></div>':''
 const text=safe(type===5&&look?look[6]:caption),about=/\b(coins?|gold|diamonds?)$/i.test(text)?text:text.replace(/([^.!?])$/,'$1.')
 fillReward(rare?rgb(tint):info.gift?rgb(catalog('tiers')[rarity][2]):tones[rarity],wearer+'<div class="revealPanel'+(power?' power':'')+(money?' coins':'')+'"><h2>'+label+'</h2><div class="revealCard"><b>'+(money?Words.t('REWARD'):cap(tierName+family))+'</b>'+
  (dress?'':focus)+(money?'<strong class="amount" aria-label="'+safe(name)+'">+0</strong>':'<strong>'+safe(cap(name))+'</strong>')+'<span>'+(type===7?Words.t('+0.4% FOR GOOD'):type===10?cap(b.role):!power&&type>2&&type!==4&&type<10?heroes[h]:'')+'</span>'+
  '<small>'+about+(cmd==='receipt'||cmd==='take'||type===10||info.gift?' '+prizePlace(type):'')+'</small></div><div class="strip'+(remaining||extra?' multi':'')+'"><button id="collect" class="slab'+(equip||remaining?'':' gold')+'">'+(money?Words.t('COLLECT'):Words.t('CONTINUE'))+'</button>'+
  (equip?('<button id="wear" class="slab gold primary">'+(type===10?Words.format('PLAY AS {0}',heroes[h]):Words.html('USE'))+'</button>'):'')+
  (remaining||extra?'<button id="another" class="slab aqua">'+Words.html('OPEN AGAIN')+(extra?' '+priceTag(price,true):'<i class="badge">'+remaining+'</i>')+'</button>':'')+'</div>'+
  (cmd==='receipt'&&queued>1?'<p class="more">'+(queued-1)+' '+Words.html('MORE')+'</p>':'')+'</div>'+
  (remaining>1?('<button class="batchNext slab aqua">'+Words.html('OPEN ALL ('))+remaining+')</button>':'')+
  (cmd==='receipt'&&queued>2?('<button id="skipAwards" class="batchNext slab">'+Words.html('SKIP ALL ('))+queued+')</button>':''))
 $('#collect').onclick=()=>collectAward(false)
 if(equip)$('#wear').onclick=()=>collectAward(true)
 if(remaining||extra)$('#another').onclick=extra?buyExtra:()=>collectAward(false,true)
 if(remaining>1)wrap.querySelector('.batchNext').onclick=openBatch
 if($('#skipAwards'))$('#skipAwards').onclick=()=>collectAward(false,false,true)
 if(staged){
  return stagePrize(type,id,h,rarity,info.gift?2:cmd==='take'&&!parcel?0:1,{skin:posePreview.skin,gear:posePreview.gear})
 }
 revealCard(rarity,()=>{if(money)roll(wrap.querySelector('.amount'),0,value,420,n=>'+'+n.toLocaleString('en-US'))},()=>awardActive===info)
}
// The buttons are in #reward already: the scene runs behind them and lets them in at its end.
function stagePrize(type,id,h,rarity,how,wear){
 const wrap=$('#reward'),keys=[...wrap.querySelectorAll('button')],shown=awardActive,mine=()=>awardActive===shown;wrap.classList.remove('ready')
 keys.forEach(x=>x.disabled=true);wrap.onclick=e=>{if(unveil&&!e.target.closest('button'))skipUnveil()}
 beginUnveil(type,id,h,rarity,how,wear,()=>{
  if(!mine())return
  wrap.classList.add('ready');setTimeout(()=>{if(mine()){keys.forEach(x=>x.disabled=false);(wrap.querySelector('#collect')||keys.at(-1)).focus({preventScroll:true})}},reduced.matches?0:120)
 })
}
function fillReward(tint,html){
 const wrap=$('#reward')
 wrap.hidden=false;wrap.classList.remove('still');wrap.style.setProperty('--tier',tint);wrap.innerHTML=html
 for(const node of wrap.querySelectorAll('small,.newsLine'))moneyWords(node)
 $('#setup').inert=true
}
// Every card: dark .18 s, card pops and lands at .45 with its burst and sound, buttons at .60, they work at .72.
function revealCard(rarity,land,current){
 const wrap=$('#reward'),buttons=[...wrap.querySelectorAll('button')]
 buttons.forEach(x=>x.disabled=true)
 playCues([[.42,()=>{
   if(!current())return
   const [x,y]=middle(wrap.querySelector('.revealCard'))
   wrap.classList.add('landed');sparks(x,y,14+14*rarity,getComputedStyle(wrap).getPropertyValue('--tier').trim(),.8+.15*rarity,.4)
   fx(rarity===0?54:56,1+rarity*.036);buzz(rarity===0?54:56);land?.()
  }],
  [.6,()=>{if(current())wrap.classList.add('ready')}],
  [.72,()=>{if(current()){buttons.forEach(x=>x.disabled=false);wrap.querySelector('#collect')?.focus({preventScroll:true})}}]])
 wrap.onclick=e=>{if(!e.target.closest('button')&&reel.list.length){wrap.classList.add('still');skipSteps()}}
}
// News without an item: a new rank or a new season. One card each, after the prizes.
const news=[]
function seasonNews(){
 const a=live.account
 if(!live.active||!a?.season||!live.user)return
 const key='season:'+live.user.uid,seen=+localStorage[key]||0
 localStorage[key]=a.season
 if(seen&&seen<a.season&&a.reward)news.push({head:Words.t('SEASON ')+(a.season-1)+' '+Words.t('IS OVER'),art:rankFor(a.trophies).art,name:a.reward.replace(/^S\d+ /,''),
  line:Words.t('Your best rank! The prize is yours.'),where:Words.t('SEASON ')+a.season+' '+Words.t('starts at')+' '+a.trophies})
}
function showNews(){
 seasonNews()
 const n=news.shift()
 if(!n)return leaveCards()
 awardActive=n;awardOwner=awardAccount();$('#inviteBanner').hidden=true
 fillReward(n.tint||'#ff9a3d','<div class="revealPanel news"><h2>'+n.head+'</h2><div class="revealCard">'+(n.old?'<i class="oldCrest">'+n.old+'</i>':'')+n.art+'<strong>'+safe(cap(n.name))+'</strong><span class="newsLine">'+safe(n.line)+'</span><small>'+safe(n.where)+'</small></div>'+
  '<div class="strip"><button id="collect" class="slab gold">'+Words.html('CONTINUE')+'</button></div></div>')
 $('#collect').onclick=()=>{fx(14);closeAward();showNews()}
 revealCard(1,null,()=>awardActive===n)
}
// The cards after a match are over: go where the player wanted to go.
function leaveCards(){
 if(!homeAfter)return
 homeAfter=false;backToMenu()
}
// Coins or diamonds jump out of the card and land in the bar. The number there counts with them.
function flyMoney(key,amount,from){
 holdWallet()
 const wallet=$('#heldWallet [data-money='+key+']');if(!wallet)return
 const label=wallet.querySelector('span'),after=key==='coin'?playerBook().coins:playerBook().gems
 if(reduced.matches){label.textContent=after.toLocaleString('en-US');return}
 const [x,y]=middle(from),r=wallet.getBoundingClientRect(),tx=r.left+r.width*.24,ty=r.top+r.height/2,n=Math.min(12,4+Math.ceil(amount/8)),reach=innerHeight*.17
 for(let i=0;i<n;i++){
  const chip=document.createElement('span'),a=i*2.4,mx=x+Math.cos(a)*reach*(.6+.4*(i%3)/2),my=y+Math.sin(a)*reach*.8
  chip.className='chip';chip.innerHTML=symbol(key);document.body.append(chip)
  const at=(px,py,s)=>'translate('+px+'px,'+py+'px) scale('+s+')'
  chip.animate([{transform:at(x,y,.2),easing:'cubic-bezier(.1,.8,.4,1)'},{transform:at(mx,my,1.15),offset:.34,easing:'cubic-bezier(.6,0,.9,.6)'},
   {transform:at(mix(mx,tx,.6),Math.min(my,ty)+(my-ty)*.32,.9),offset:.76,easing:'linear'},{transform:at(tx,ty,.55)}],{duration:430,delay:22*i,fill:'both'}).finished.then(()=>{
   chip.remove()
   if(!wallet.isConnected)return
   if(i%2===0){fx(49,1.1+.05*i);buzz(10)}
   wallet.animate([{scale:1.14},{scale:1}],{duration:120})
  }).catch(()=>chip.remove())
 }
 setTimeout(()=>{if(wallet.isConnected)roll(label,after-amount,after,22*n+60)},390)
}
function closeAward(){
 endUnveil();awardActive=parcel=null;awardOwner='';posePreview=null;queueMicrotask(showInvitation)
 clearTimeout(reel.timer);reel.list=[]
 const popup=$('#reward')
 popup.hidden=true;popup.replaceChildren();popup.removeAttribute('style');popup.classList.remove('landed','ready','still');popup.onclick=null
 document.body.classList.remove('fitting');$('#setup').inert=false;dropWallet()
}
async function collectAward(equip,again=false,skip=false){
 if(awarding||!awardActive)return
 awarding=true
 const shown=awardActive,[cmd,type,h,id,,,,,value]=shown
 const popup=$('#reward')
 try{
  if(awardOwner!==awardAccount()){closeAward();openSheet();return}
  if(cmd==='take'||cmd==='receipt'||equip&&cmd!=='hero'){
   // A second device can have collected this item while it was on screen.
   // Never consume the next one with a stale click.
   if(cmd==='take'||cmd==='receipt'){
    const head=catalog('award')[0]
    if(!head||!head.slice(0,4).every((x,i)=>x===shown[i])){
     closeAward();openSheet();showAward();return
    }
   }
   if((cmd==='skin'||cmd==='gear')&&asRival(h))await changeBook('boss',-1,()=>{},h)
   const done=await changeBook(cmd,skip?2:cmd==='take'||cmd==='receipt'?Number(equip):wearCode(cmd,id),()=>{},h)
   if(awardActive!==shown)return
   if(!done){
    const message=popup.querySelector('small')
    if(message)message.textContent=Words.t('Check your connection and try again.')
    if(!popup.querySelector('#later')){
     const later=document.createElement('button')
     later.id='later';later.className='batchNext slab';later.textContent=Words.t('LATER')
     later.onclick=()=>{if(!awarding){closeAward();openSheet();socialReady()}}
     popup.append(later)
    }
    return
   }
  }
  const money=type<3&&cmd==='take'
  if(cmd==='take'&&tab==='bag')nextBag() // the next bag stands ready below while the coins fly
  if(money){fx(57);flyMoney(type===1?'coin':'diamond',value,popup.querySelector('.revealCard'))}
  if(!reduced.matches&&$('.rewardHero'))$('.rewardHero').animate([{opacity:1},{transform:'translateX(-22vw)',opacity:0}],{duration:220,fill:'both'})
  if(!reduced.matches){
   popup.animate([{},{background:unveil?'#070c24':'#070c2400'}],{duration:money?620:240,fill:'forwards'})
   const exit=popup.querySelector('.revealPanel').animate([{opacity:1},{transform:'scale(1.05)',offset:.25},{opacity:0,transform:'translateY(-6vh) scale(.6)'}],{duration:230,easing:'ease-in',fill:'both'})
   await Promise.race([exit.finished.catch(()=>{}),giveTime(400)])
   if(money&&!again)await giveTime(420)
  }
  popup.getAnimations().forEach(a=>a.cancel())
  if(awardActive!==shown)return
  closeAward()
  if(type===10&&tab==='fit')pickFit(h)
  else if((type===13||type===10)&&equip&&roster(h)[1]){hero=h;localStorage.hero=h}
  if(cmd==='hero'){if(equip)return backToMenu();if(tab!=='fit')return openSheet(tab);return}
  if(cmd==='take'&&again&&playerBook().bags>0)openSheet('bag')
  else{openSheet(tab);if(cmd==='receipt'||cmd==='take')showAward();if(!awardActive)socialReady()}
 }finally{awarding=false}
}
