const tones=['#32eff4','#ce92ff','#ffdb39']
let zipSound=null,zipTimer,zipBusy=false,awardActive=null,awarding=false
// The shared match book draws the same ticket as Android, including the
// measured before/after units. This layer never runs an inventory command.
let rise=null,matchRise=null
const ticket=$('#levelShow'),levelCanvas=ticket.querySelector('canvas')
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
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(symbol(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" '))
  walletImages[id]=image
 }
 return walletImages[id]
}
function celebrateHero(h,points=0){
 if(rise||emoteStudio||awardActive||showcase||heroLesson||!['setup','end'].includes(view))return false
 const b=playerBook(h),label=openPromotion(h,points,live.active)
 if(!label)return false
 const actor={h,skin:b.skin,gear:b.gear,podium:true,rise:true}
 rise={actor,start:performance.now(),at:-1,focus:document.activeElement,view,previous:posePreview,width:0}
 posePreview=actor;ticket.setAttribute('aria-label',label);ticket.hidden=false
 $('#'+view).inert=true;document.body.classList.add('showingLevel')
 ticket.querySelector('button').focus({preventScroll:true})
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
 if(e.target.closest('button')){dismissLevel();fx(14)}
 else rise.skip=true
})
function checkMatchLevel(t){
 if(!matchRise||view!=='end'||t-playedAt<matchRise.delay)return
 const a=live.active?live.account:playerBook(matchRise.h)
 if(!a||live.active&&(!matchRise.id||a.match!==matchRise.id))return
 const h=matchRise.h
 if(!a.xpEarned||!a.levelFrom||playerBook(h).level!==a.levelFrom+1)return
 if(celebrateHero(h,a.xpEarned))matchRise=null
}

function bagSVG(tier){
 const color=tones[tier]
 return '<svg class="duffel" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 430" fill="none" aria-hidden="true">'+
  '<defs><pattern id="rib" width="24" height="20" patternUnits="userSpaceOnUse" patternTransform="skewX(-10)"><rect width="8" height="20" fill="#39598b"/></pattern></defs>'+
  '<ellipse cx="380" cy="405" rx="318" ry="17" fill="#070e2b"/>'+
  '<path d="M209 164Q255 -49 393 54Q489 -30 553 162" stroke="#070e2b" stroke-width="39"/>'+
  '<path d="M209 164Q255 -49 393 54Q489 -30 553 162" stroke="'+color+'" stroke-width="17"/>'+
  '<rect x="10" y="173" width="740" height="207" rx="51" fill="#293e70" stroke="#080e28" stroke-width="14"/>'+
  '<rect x="10" y="222" width="740" height="158" rx="38" fill="#16254b" stroke="#080e28" stroke-width="12"/>'+
  '<path d="M38 235h65m554 0h64M38 282l-7 37m29-37-7 37m29-37-7 37m604-37-7 37m29-37-7 37m29-37-7 37" stroke="'+color+'" stroke-width="12"/>'+
  '<rect x="104" y="132" width="552" height="262" rx="60" fill="#263e76" stroke="#111c3d" stroke-width="26"/>'+
  '<rect x="115" y="170" width="530" height="202" rx="36" fill="url(#rib)"/>'+
  [202,558].map(x=>'<g transform="translate('+x+' 0)"><rect x="-24" y="161" width="48" height="228" fill="'+color+'" stroke="#07132f" stroke-width="12"/>'+
   '<path d="M-13 290l26 37m0-37-26 37" stroke="#122157" stroke-width="4"/><rect x="-29" y="222" width="58" height="32" rx="5" fill="#121b40"/><path d="M-16 238h32" stroke="#bce1ff" stroke-width="6"/></g>').join('')+
  '<rect x="245" y="225" width="270" height="120" rx="20" fill="#172751" stroke="#101a35" stroke-width="12"/>'+
  '<path d="M267 248h226" stroke="'+color+'" stroke-width="5"/><image href="logo.svg" x="257" y="260" width="72" height="72"/>'+
  ('<text x="332" y="309" fill="#fffaec" style="font:42px Sport">'+Words.html('BALL')+' <tspan fill="#ffdb39">'+Words.html('OUT')+'</tspan></text>')+
  '<path id="pocket" fill="#050b21"/><path id="teeth" stroke="#dceaff" stroke-width="5"/><path id="zipLine" stroke="'+color+'" stroke-width="3"/>'+
  '<g id="pull"><rect x="-22" y="-20" width="44" height="44" rx="8" fill="#ffdb39" stroke="#080e28" stroke-width="7"/>'+
  '<rect x="-15" y="3" width="30" height="78" rx="9" fill="#ffdb39" stroke="#080e28" stroke-width="6"/><rect x="-6" y="42" width="12" height="27" rx="6" fill="#101431"/></g></svg>'
}
async function buyExtra(){
 if(working||awarding||zipBusy)return
 const [cost,left,order]=catalog('extras')[0],account=live.active
 if(!left||playerBook().bags)return
 if(playerBook().gems<cost)return tip(Words.t('Need ')+(cost-playerBook().gems)+Words.t(' more diamonds.'))
 if(!await spend(Words.t('EXTRA COURT BAG'),left+Words.t(' left today. Same drop rates as an earned Court bag.'),Words.t('OPEN'),cost,true))return
 if(account!==live.active||playerBook().bags||catalog('extras')[0][2]!==order)return
 if(await changeBook('open',order,()=>{})){
  document.body.classList.remove('fitting');posePreview=null
  showAward()
 }
}
async function openBatch(){
 if(working||awarding||zipBusy)return
 const before=playerBook(),old=new Map(catalog('contents'))
 if(before.bags<(before.pending?1:2))return
 if(!await changeBook('open',1,()=>{}))return
 const after=playerBook(),gains=catalog('contents').map(([key,count])=>[key,count-(old.get(key)||0)]).filter(([,n])=>n>0)
 const wrap=$('#reward')
 posePreview=null;awardActive=null;document.body.classList.remove('fitting')
 wrap.hidden=false;$('#setup').inert=true
 wrap.innerHTML='<div class="batchPrize"><h2>'+before.bags+(' '+Words.html('BAGS OPENED')+'</h2><div>')+(after.coins>before.coins?rewardTag(after.coins-before.coins):'')+' '+(after.gems>before.gems?rewardTag(after.gems-before.gems,true):'')+'</div><section>'+
  (gains.map(([name,n])=>'<p>'+safe(name)+' &nbsp; +'+n+'</p>').join('')||Words.t('Added to your wallet'))+('</section><button class="primary">'+Words.html('DONE')+'</button></div>')
 fx(57);buzz(54)
 wrap.querySelector('button').onclick=()=>{wrap.hidden=true;wrap.replaceChildren();$('#setup').inert=false;openSheet('bag')}
 wrap.querySelector('button').focus()
}
function bagSheet(b){
 const [price,left]=catalog('extras')[0]
 const all=catalog('chest'),tier=all.find(a=>a[12])?.[0]??(all[2][1]?2:all[1][1]?1:0)
 const reset=Math.max(0,Math.ceil((b.reset-Date.now())/60000))
 return '<div class="bagTab" style="--tier:'+tones[tier]+'">'+heading(b.pending?Words.t('YOUR'):b.bags?bagNames[tier]:Words.t('SPORT'),b.pending?Words.t('REWARD'):Words.t('BAG'))+
  (b.bags&&!b.pending?'<p class="bagChance">'+all[tier][10]+' '+walletArt('coin')+' &nbsp; / &nbsp; '+all[tier][11]+' skins</p>':'')+
  '<div class="bagStack">'+all.map(([i,n])=>'<span style="color:'+tones[i]+'">'+cap(bagNames[i])+' &nbsp; '+n+'</span>').join('')+'</div>'+
  ('<button id="zipper" aria-label="'+Words.html('Slide the zipper to the right or press Enter to open')+'" ')+(b.bags&&!b.pending?'':'disabled')+'>'+bagSVG(tier)+'</button>'+
  (b.pending?primary('open',0,Words.t('VIEW REWARD')):b.bags?('<div id="pullHint">'+Words.html('SLIDE THE ZIPPER TO OPEN')+' ')+(b.bags>1?button('openAll',0,Words.t('OPEN ALL (')+b.bags+')'):'')+'</div>':left?primary('extraBag',0,Words.t('EXTRA BAG ')+priceTag(price,true)+' &nbsp; / &nbsp; '+left+Words.t(' LEFT TODAY')):('<p id="pullHint">'+Words.html('WIN MATCHES OR COMPLETE GOALS')+'</p>'))+
  '<div class="passLine"><span>WIN BAGS &nbsp; '+b.wonBags+' / 3'+(reset?' &nbsp; '+Math.floor(reset/60)+'h '+reset%60+'m':Words.t(' \u00a0 / \u00a0 5 HOURS'))+('</span><button data-do="odds">'+Words.html('DROP RATES')+'</button></div></div>')
}
function zipPosition(q){
 const x=115+530*q
 const gap=86*q
 $('#pocket').setAttribute('d','M115 157Q'+(115+265*q)+' '+(157-gap*1.7)+' '+x+' 157Q'+(115+265*q)+' '+(157+gap)+' 115 157L645 146v22H115Z')
 let top='',bottom='',metal=''
 for(let i=0;i<=53;i++){
  const u=q?unit(i/(53*q)):1,d=gap*u*(1-u),ax=115+i*10
  const y=157-d*3.4,z=157+d*2
  top+=(i?'L':'M')+ax+' '+(y-12);bottom+=(i?'L':'M')+ax+' '+(z+12)
  metal+='M'+ax+' '+(y-9)+'v8M'+(ax+5)+' '+(z+9)+'v-8'
 }
 $('#teeth').setAttribute('d',metal);$('#zipLine').setAttribute('d',top+bottom)
 $('#pull').setAttribute('transform','translate('+x+' 157) rotate('+(-q*31)+')')
}
function unZipAudio(){
 if(!ctx||!enabled||!samples[55])return
 if(!zipSound){
  const player=ctx.createBufferSource(),amp=ctx.createGain()
  player.buffer=samples[55];player.loop=true;player.connect(amp).connect(ctx.destination);amp.gain.value=0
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
function bindZip(){
 const el=$('#zipper')
 zipPosition(0)
 let pointer=null,progress=0,offset=0
 const animate=e=>{
  if(pointer!==e.pointerId||zipBusy)return
  const rect=el.querySelector('svg').getBoundingClientRect()
  const next=unit(((e.clientX-rect.left)*760/rect.width-115-offset)/530)
  if(next<=progress)return
  unZipAudio()
  if(Math.floor(next*3)>Math.floor(progress*3)&&next<1)fx(53,1+next*.12)
  progress=next;zipPosition(progress)
  if(progress>.96){pointer=null;unzip()}
 }
 el.onpointerdown=e=>{
  if(pointer!==null||zipBusy||bookData.pending)return
  const box=el.querySelector('svg').getBoundingClientRect(),x=(e.clientX-box.left)*760/box.width,y=(e.clientY-box.top)*430/box.height
  const grab=x-115-progress*530
  if(Math.abs(grab)>91||y<74||y>296){$('#pullHint').textContent=Words.t('START AT THE GOLD ZIPPER');return}
  pointer=e.pointerId;offset=grab;el.setPointerCapture(pointer);fx(52);e.preventDefault()
 }
 el.onpointermove=animate
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
  if(pointer!==e.pointerId)return
  if(e.type==='pointerup')animate(e)
  pointer=null;silenceZip()
 }
 el.onclick=async e=>{
  if(e.detail!==0||zipBusy)return
  zipBusy=true;fx(52)
  for(let i=1;i<=14&&el.isConnected;i++){zipPosition(i/14);unZipAudio();await giveTime(24)}
  zipBusy=false;if(el.isConnected)unzip()
 }
}
async function unzip(){
 if(zipBusy||working)return
 if(bookData.pending){showAward();return}
 zipBusy=true;silenceZip();zipPosition(1)
 $('#zipper').classList.add('unzipped');$('#pullHint').textContent=Words.t('OPENING…')
 const ok=await changeBook('open',0,()=>{})
 if(ok){await giveTime(235);showAward()}
 zipBusy=false
}
function showPurchased(type,idx,name,cmd,who=hero){
 showAward([cmd,type,who,idx,name,groups[type],type!==6,1,0,1,type===6?Words.t('Equipped on ')+heroes[who]+'.':Words.t('Added to your locker.')])
}
function trailPreview(id){
 return '<div class="trailSample strand'+id+'" style="--trail:'+(traces[id]||'#49e9ff')+'"><i></i>'+(id===7?'<b>✦</b><b>✦</b><b>✦</b>':'')+'</div>'
}
function statReceipt(h,id){
 const [,,count,limit]=catalog('stats',h)[id]
 const steps=Array.from({length:limit},(_,i)=>'<i class="'+(i<count-1?'past':i===count-1?'new':'')+'"></i>')
 return '<div class="statReceipt"><div aria-hidden="true">'+steps.join('')+'</div>'+count+' / '+limit+(count===limit?limit===10?Words.t(' \u00a0 MAX'):Words.t(' \u00a0 LV CAP'):'')+'</div>'
}
let awardOwner=''
const awardAccount=()=>live.active?'live:'+live.user?.uid:'practice:'+practiceOwner
function showAward(info=catalog('award')[0]){
 if(!info||view!=='setup')return
 const [cmd,type,h,id,name,family,equip,rarity,value,tier,caption,queued]=info
 const wrap=$('#reward'),b=playerBook(h)
 const dress=[3,5,9,12].includes(type),power=[6,7,8,11,13].includes(type)
 awardActive=info;awardOwner=awardAccount();$('#inviteBanner').hidden=true
 document.body.classList.toggle('fitting',dress||power)
 if(dress||power)posePreview={h,skin:type===11&&id===6?9:power||type===9?b.skin:type===12?6+id%3:id,gear:type===9?id:type===12?5+id:b.gear}
 const remaining=cmd==='take'?b.bags:0
 const [price,left]=catalog('extras')[0],extra=cmd==='take'&&!remaining&&left
 const label=cmd==='take'?cap(bagNames[tier])+Words.t(' SPORT BAG'):cmd==='receipt'?Words.t('UNLOCKED'):Words.t('PURCHASED')
 const badge=type===6?skillIcons[id]:type===10?'trophy':skinIcon(type)
 const focus=(type===4?'<div class="previewBadge" style="border-color:'+frameTints[id]+'"><img src="logo.svg" alt=""></div>':
  type===7?statReceipt(h,id):type===8?trailPreview(id):symbol(badge))
 wrap.hidden=false;wrap.style.setProperty('--tier',tones[rarity])
 const wearer=power?'<div class="rewardHero">'+heroes[h]+(' <span>'+Words.html('LV')+' ')+b.level+'</span></div>':''
 wrap.innerHTML=wearer+'<div class="revealPanel'+(power?' power':'')+'"><h2>'+label+'</h2><div class="revealCard"><b>'+(type<3?Words.t('REWARD'):cap(family))+'</b>'+
  (dress?'':focus)+'<strong>'+safe(cap(name))+'</strong><span>'+(type===7?Words.t('+0.4% PERMANENT'):!power&&type>2&&type!==4&&type<10?heroes[h]:'')+'</span>'+
  '<small>'+safe(type===5?catalog('look',h)[id][6]:caption)+'</small></div><div class="strip'+(remaining||extra?' multi':'')+'"><button id="collect">'+(type<3?Words.t('TAP TO COLLECT'):Words.t('CONTINUE'))+'</button>'+
  (equip?('<button id="wear" class="primary">'+Words.html('EQUIP')+'</button>'):'')+
  (remaining||extra?'<button id="another"><strong>'+(extra?priceTag(price,true):remaining)+('</strong>'+Words.html('OPEN AGAIN')+'</button>'):'')+'</div></div>'+
  (remaining>1?('<button class="batchNext">'+Words.html('OPEN ALL ('))+remaining+')</button>':'')+
  (cmd==='receipt'&&queued>2?('<button id="skipAwards" class="batchNext" style="left:auto;right:4vw">'+Words.html('SKIP ALL ('))+queued+')</button>':'')
 $('#setup').inert=true
 $('#collect').onclick=()=>collectAward(false)
 if(equip)$('#wear').onclick=()=>collectAward(true)
 if(remaining||extra)$('#another').onclick=extra?buyExtra:()=>collectAward(false,true)
 if(remaining>1)wrap.querySelector('.batchNext').onclick=openBatch
 if($('#skipAwards'))$('#skipAwards').onclick=()=>collectAward(false,false,true)
 const buttons=wrap.querySelectorAll('button')
 buttons.forEach(x=>x.disabled=true)
 setTimeout(()=>{
  if(awardActive!==info)return
  buttons.forEach(x=>x.disabled=false);$('#collect').focus({preventScroll:true})
  fx(rarity===0?54:56,1+rarity*.036);buzz(rarity===0?54:56)
 },reduced.matches?0:605)
}
function animateWallet(type,amount){
 const wallet=type===1?$('#coin'):$('#diamond'),start=$('.revealCard').getBoundingClientRect(),end=wallet.getBoundingClientRect()
 const label=wallet.querySelector('span'),after=type===1?bookData.coins:bookData.gems
 const birth=performance.now()
 if(!reduced.matches){
  for(let n=0;n<9;n++){
   const chip=document.createElement('span')
   chip.className='chip';chip.innerHTML=symbol(type===1?'coin':'diamond');document.body.append(chip)
   const x=start.left+start.width/2,y=start.top+start.height/2
   const tx=end.left+end.width*.22,ty=end.top+end.height/2
   chip.animate([{transform:'translate('+x+'px,'+y+'px) scale(.1)'},{transform:'translate('+(x+Math.cos(n*2.4)*55)+'px,'+(y+Math.sin(n*2.4)*55)+'px) scale(1.2)',offset:.28},
     {transform:'translate('+tx+'px,'+ty+'px) scale(.5)'}],{duration:520,delay:32*n,fill:'both',easing:'ease-in-out'}).finished.then(()=>chip.remove())
  }
 }
 const roll=now=>{
  const q=reduced.matches?1:unit((now-birth-350)/440)
  label.textContent=(after-Math.round(amount*(1-q))).toLocaleString('en-US')
  if(q<1)requestAnimationFrame(roll)
  else wallet.animate([{scale:1.18},{scale:1}],{duration:180})
 }
 requestAnimationFrame(roll)
}
function closeAward(){
 awardActive=null;awardOwner='';posePreview=null
 const popup=$('#reward')
 popup.hidden=true;popup.replaceChildren()
 document.body.classList.remove('fitting');$('#setup').inert=false
}
async function collectAward(equip,again=false,skip=false){
 if(awarding||!awardActive)return
 awarding=true
 const shown=awardActive,[cmd,type,h,id,,,,,value]=shown
 const popup=$('#reward')
 try{
  if(awardOwner!==awardAccount()){closeAward();openSheet();return}
  if(cmd==='take'||cmd==='receipt'||equip){
   // A second device can have collected this item while it was on screen.
   // Never consume the next one with a stale click.
   if(cmd==='take'||cmd==='receipt'){
    const head=catalog('award')[0]
    if(!head||!head.slice(0,4).every((x,i)=>x===shown[i])){
     closeAward();openSheet();showAward();return
    }
   }
   const done=await changeBook(cmd,skip?2:cmd==='take'||cmd==='receipt'?Number(equip):id,()=>{},h)
   if(awardActive!==shown)return
   if(!done){
    const message=popup.querySelector('small')
    if(message)message.textContent=Words.t('Check your connection and try again.')
    if(!popup.querySelector('#later')){
     const later=document.createElement('button')
     later.id='later';later.className='batchNext';later.textContent=Words.t('LATER')
     later.onclick=()=>{if(!awarding){closeAward();openSheet();socialReady()}}
     popup.append(later)
    }
    return
   }
  }
  if(type<3){fx(57);animateWallet(type,value)}
  else fx(equip?15:14)
  if(!reduced.matches&&$('.rewardHero'))$('.rewardHero').animate([{opacity:1},{transform:'translateX(-22vw)',opacity:0}],{duration:330,fill:'both'})
  if(!reduced.matches){
   const exit=popup.querySelector('.revealPanel').animate([{opacity:1},{transform:'translateY(4vh) scale(1.05)',offset:.18},
    {opacity:0,transform:'translateY(-58vh) scale(.23)'}],{duration:440,easing:'ease-in',fill:'both'})
   await Promise.race([exit.finished.catch(()=>{}),giveTime(650)])
  }
  if(!reduced.matches&&type<3&&!again)await giveTime(397)
  if(awardActive!==shown)return
  closeAward()
  if(type===12&&equip){hero=h}
  if(type===13){hero=h;tab='kit';subtab='ability';chosenSkill=-1}
  if(cmd==='take'&&again&&playerBook().bags>0)openSheet('bag')
  else if(cmd==='take'&&tab==='bag'&&entryPage==='bag')backToMenu()
  else{openSheet(tab);if(cmd==='receipt'||cmd==='take')showAward();if(!awardActive)socialReady()}
 }finally{awarding=false;queueMicrotask(showInvitation)}
}
function showOdds(){
 const d=$('#question')
 const all=catalog('chest')
 d.querySelector('h2').textContent=Words.t('BAG ODDS')
 d.querySelector('p').innerHTML=('<span>'+Words.html('Final tier after the zipper opens')+'</span><table><tr><th>'+Words.html('Prize')+'</th><th>'+Words.html('Court')+'</th><th>'+Words.html('All-Star')+'</th><th>'+Words.html('Legend')+'</th></tr>')+
  [walletArt('coin'),walletArt('diamond'),Words.t('Skins incl. outfits'),Words.t('Frame, gear or trail'),Words.t('Ability'),Words.t('Stat boost')].map((v,i)=>'<tr><td>'+v+'</td>'+all.map(a=>'<td>'+a[i+4]+'</td>').join('')+'</tr>').join('')+
  ('</table><span>'+Words.html('One reward. Each of three pulls can raise Court to All-Star (24%) or All-Star to Legend (12%). Full categories pay')+' ')+walletArt('coin')+'. No duplicates.</span>'
 d.querySelector('[value=cancel]').hidden=true;d.querySelector('[value=yes]').textContent=Words.t('DONE')
 d.addEventListener('close',()=>d.querySelector('[value=cancel]').hidden=false,{once:true})
 d.showModal()
}
