// Game-room navigation and human-readable views of the shared catalogs.
const iconPaths={
 orbhop:'<path d="M12 17 24 6l12 11M7 44h34"/><circle cx="24" cy="31" r="8" fill="currentColor"/>',
 orbsmoke:'<path d="M13 35a9 9 0 1 1 2-18 11 11 0 0 1 21 1 8.5 8.5 0 0 1 0 17z" fill="currentColor"/><path d="M10 43h19"/><circle cx="40" cy="6" r="2"/>',
 orbbump:'<circle cx="24" cy="24" r="6" fill="currentColor"/><path d="m10 18-6 6 6 6m28-12 6 6-6 6M17 10l7-6 7 6M17 38l7 6 7-6"/>',
 orbanchor:'<circle cx="24" cy="9" r="6"/><path d="M24 15v27M14 21h20M6 28c4 19 32 19 36 0M3 32l3-6 6 5m24 0 6-5 3 6"/>',
 orbmagnet:'<path d="M11 18v11a13 13 0 0 0 26 0V18M11 6v2M37 6v2" stroke-width="8" stroke-linecap="butt"/>',
 orbsling:'<circle cx="33" cy="15" r="9" fill="currentColor"/><path d="M5 12h13M8 20h8M5 37l36-8m-10-4 10 4-6 9"/>',
 orbslip:'<circle cx="39" cy="12" r="6" fill="currentColor"/><path d="M4 36C32 39 11 9 27 12M14 43h13M3 25h6"/>',
 gift:'<path d="M22 16C0 16 9-4 22 12v4zm4 0C48 16 39-4 26 12v4z"/><path fill="currentColor" stroke="none" d="M6 26h36l-3 18H3zm-1-8h40l-1 7H4z"/><path fill="#ffdb39" stroke="none" d="M22 18h6l-3 26h-6z"/>',
 music:'<path d="M16 35V12l23-5v23M16 19l23-5"/><ellipse cx="10" cy="36" rx="6" ry="5"/><ellipse cx="33" cy="31" rx="6" ry="5"/>',
 sound:'<path d="M4 18h8L24 8v32L12 30H4zm26-2q8 8 0 16m6-22q14 14 0 28"/>',
 voice:'<rect x="17" y="4" width="14" height="25" rx="7"/><path d="M10 21a14 14 0 0 0 28 0M24 35v8m-8 0h16"/>',
 rumble:'<rect x="15" y="8" width="18" height="32" rx="4"/><path d="M4 19v10m5-16v22m30-22v22m5-16v10"/>',
 lab:'<circle cx="24" cy="24" r="15"/><path d="M24 3v12m0 18v12M3 24h12m18 0h12"/><circle cx="24" cy="24" r="2"/>',
 reduceflashes:'<path d="m5 5 38 38M14 21l-5 8h11l-2 14 9-12m-7-17L30 5l-2 14h11l-5 6"/>',
 shirt:'<path d="m16 6 8 5 8-5 12 7-5 10-5-3v22H14V20l-5 3-5-10z"/><path d="m18 26 6 5 6-5"/>',
 frame:'<rect x="5" y="6" width="38" height="36" rx="7"/><path d="M12 23v-9h10m4 20h10v-9"/>',
 visor:'<path d="M7 27v-6C7 3 38 3 38 21v6M5 27h38l-10 9H15Z"/>',
 headset:'<path d="M7 30V20a17 17 0 0 1 34 0v10"/><rect x="4" y="22" width="11" height="19" rx="4"/><rect x="33" y="22" width="11" height="19" rx="4"/>',
 star:'<path d="m24 4 6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2Z"/>',
 wings:'<path d="M22 37 10 31 4 10l18 11Zm4 0 12-6 6-21-18 11Z"/>',
 coin:'<circle cx="24" cy="24" r="21" fill="#ffad24"/><circle cx="24" cy="23" r="18" fill="#ffdd3c" stroke="#fff492" stroke-width="3"/><path d="M11 15l9 4-4 4zm26 0-9 4 4 4z" fill="#14204a"/><path d="M16 27q8 13 16 0" stroke="#14204a" stroke-width="3" stroke-linecap="round" fill="none"/>',
 diamond:'<path d="M3 17 13 5h22l10 12-21 26z" fill="#50e5ff"/><path d="m3 17 21 26-9-26m30 0L24 43l9-26" fill="#137de5"/><path d="m13 5 2 12 9-12 9 12 2-12" fill="#c6ffff"/><path d="M3 17h42" stroke="white" stroke-width="2"/>',
 trophy:'<path d="M14 10H4q1 15 14 15m16-15h10q-1 15-14 15" stroke="#ffa529" stroke-width="4" fill="none"/><path d="M11 5h26q-1 22-11 24v8h9v6H13v-6h9v-8Q12 27 11 5" fill="#ffcc34"/><path fill="#fff1a1" d="m24 8 2 6 6 1-5 3 1 6-4-4-5 4 1-6-4-3 6-1Z"/>',
 prefs:'<path d="M6 12h36M6 24h36M6 36h36" stroke="currentColor" stroke-width="3"/><path d="M15 6v12m17 0v12M20 30v12" stroke="currentColor" stroke-width="6"/>',
 emote:'<circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="3" fill="none"/><path d="M14 18l6 2m14-2-6 2M15 27q9 14 18 0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="3"/>',
 bag:'<path d="M16 16v-4a8 8 0 0116 0v4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M5 16h38l3 24H2z" fill="currentColor"/><path fill="#112048" d="M12 14h5v28h-5zm19 0h5v28h-5zm-12 9h10v3H19z"/>',
 curve:'<path d="M7 39Q7 9 35 15M27 6l10 10-12 7"/>',
 sling:'<circle cx="34" cy="16" r="10" fill="currentColor"/><path d="M6 16h12M4 25h15M8 34h25"/>',
 decoy:'<circle cx="18" cy="26" r="11"/><circle cx="32" cy="20" r="10"/>',
 boost:'<path fill="currentColor" d="M25 6h10L24 22h10L16 42l6-16H12z"/>',
 parry:'<path d="M24 5 8 12q0 22 16 29 16-8 16-29Z" fill="currentColor"/>',
 dash:'<path d="M8 11l12 13L8 37m16-26 13 13-13 13"/>',
 switch:'<path d="M10 39c31 2 36-16 14-16S13 6 36 8M28 3l9 5-6 8"/>',
 phase:'<circle cx="28" cy="20" r="12"/><path d="M7 29l6-8m0 14 5-6m1 11 5-6"/>',
 catch:'<circle cx="24" cy="16" r="9" fill="currentColor"/><path d="m6 17 5 11 8 6v7m23-24-5 11-8 6v7"/>',
 throw:'<circle cx="31" cy="16" r="11" fill="currentColor"/><path d="m5 30 9-9m-1 17 7-8m3 12 5-6"/>',
 drop:'<circle cx="24" cy="11" r="7" fill="currentColor"/><path d="M24 22v12m-8-7 8 8 8-8M9 42h30"/>',
 pickup:'<circle cx="24" cy="14" r="9" fill="currentColor"/><path d="M6 22q18 28 36 0M24 34v8"/>',
 call:'<path d="M8 20h7l18-9v26l-18-9H8zM39 16q6 8 0 16M14 29l3 10"/>'
}
function symbol(name){
 const art=iconPaths[name.toLowerCase()]||iconPaths.bag
 return '<svg aria-hidden="true" viewBox="0 0 48 48" '+(['coin','trophy','diamond','emote','prefs','bag'].includes(name.toLowerCase())?'':'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"')+'>'+art+'</svg>'
}
// Only transform economy copy. Preserve rank names, handles, color names and accessibility labels.
function walletArt(key){
 return '<span class="walletArt" role="img" aria-label="'+(key==='coin'?Words.t('Coins'):Words.t('Diamonds'))+'">'+symbol(key)+'</span>'
}
// Use this same scanner for game canvas copy. Leave ranks, material colors and handles intact.
function walletUnits(s){
 if(!/\s/.test(s))return []
 const tokens=[]
 for(const m of s.matchAll(/\b(gold|diamonds?|coins?|gems?)\b(?!\s+(?:stars?|trim|zipper|balls?|trail|league|rank|tier|medal|I{1,3}|IV|V)\b)/gi)){
  const prior=s.slice(0,m.index)
  if(/^(gold|diamond)$/i.test(m[0])&&(!prior.trim()&&!/^(gold trains|gold,)/i.test(s)||/\b(?:tier|division|league|rank|reach|to)\s+$/i.test(prior)))continue
  tokens.push({index:m.index,word:m[0],key:/^(?:d|gem)/i.test(m[0])?'diamond':'coin'})
 }
 return tokens
}
function moneyWords(root){
 const scan=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[]
 for(let n=scan.nextNode();n;n=scan.nextNode()){
  if(!/\b(gold|diamonds?|coins?|gems?)\b/i.test(n.data)||n.parentElement.closest('svg,.walletArt,script,style,textarea,input,[data-player-name]'))continue
  const icons=walletUnits(n.data)
  if(icons.length)list.push([n,icons])
 }
 for(const [n,icons] of list){
  const s=n.data,frag=document.createDocumentFragment()
  let i=0
  for(const m of icons){
   const icon=document.createElement('span')
   icon.className='walletArt';icon.role='img';icon.setAttribute('aria-label',m.word);icon.innerHTML=symbol(m.key)
   frag.append(s.slice(i,m.index),icon);i=m.index+m.word.length
  }
  frag.append(s.slice(i));n.replaceWith(frag)
 }
}
const colors=['#44f1ff','#ffdb47','#ff6dbe','#ff8b43','#cf94ff','#9af3ff','#42ffbd']
const catalog=(id,h=hero,n=0,remote=live.active)=>{
 const data=describe(id,h,n,remote)
 return data?data.split('\n').map(line=>line.split('\t').map(x=>x==='true'?true:x==='false'?false:/^-?\d+$/.test(x)?Number(x):x)):[]
}
const courses=catalog('courses',1,0,false),modes=catalog('modes',1,0,false)
// Android and Web share the same rank thresholds and hand-drawn paths.
const badges=catalog('insignia',0,0,false).map(([min,name,tint,layers])=>({
 min,name,tint,art:'<svg class="rankArt" viewBox="0 0 96 80" role="img" aria-label="'+name+'"><title>'+name+'</title>'+
 layers.split('|').map(part=>'<path fill="'+part.slice(0,7)+'" d="'+part.slice(7)+'"/>').join('')+'</svg>'
}))
function rankFor(cups){
 let n=badges.length-1
 while(n>0&&!(cups>=badges[n].min))n--
 return badges[n]
}
const bagNames=[Words.t('Court'),Words.t('All-Star'),Words.t('Legend')],groups=['',Words.t('Gold'),Words.t('Diamonds'),Words.t('Outfit'),Words.t('Frame'),Words.t('Skin'),Words.t('Ability'),Words.t('Boost'),Words.t('Trail'),Words.t('Gear')]
const safe=(s)=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const cap=x=>String(x).toUpperCase()
const playerName=()=>localStorage.nick||'Player'
const aimGain=()=>clamp(+localStorage.aim||70,50,150)
const skinIcon=kind=>kind===1?'coin':kind===2?'diamond':kind===6?'boost':'bag'
let tab='match',subtab='ability',kind=0,tourStage=0,rankStyle=0,chosenSkill=-1,shopMode='shelf',goalsMode='goals',lookMode='skin',profileTab='achievements',hintHandle
let saving=true,working=false,bookData,dirtySave=false,cachedOffline
function playerBook(h=hero){
 const [coins,gems,cups,tier,bags,pending,level,move,style,passive,rule,styleName,help,skin,gear,trail,frame,
   games,wins,streak,record,title,wonBags,reset,stage,boss,badges,picks,next,winsAs,hits,catches,falls,earned,gain,bonus,signature,variant,gemsGained,nextLevel,localBest,xp,xpTarget,xpEarned,levelFrom,heroHits,victorySpin]
   =catalog('home',h,0,live.active&&!!live.account?.inventory)[0]
 const current=live.active&&live.account?live.account.trophies:cups
 const best=Math.max(current,(live.active?live.account?.peak:localBest)||0)
 return {coins,gems,cups:current,tier:catalog('climb',0,current,false)[0][0],best,
  bags,pending,level,move,style,passive,rule,styleName,help,skin,gear,trail,frame,games,wins,streak,record,title,wonBags,reset,stage,boss,badges,picks,next,winsAs,hits,catches,falls,earned,gain,bonus,signature,variant,gemsGained,nextLevel,xp,xpTarget,xpEarned,levelFrom,heroHits,victorySpin}
}
// Same 2-bit fields and defaults as the referee. This preference stays on this device.
const ultLab={open:false,taps:0,last:0,unlocked:false,active:false,code:0}
function applyUltRules(enabled){
 ultLab.active=!!enabled
 ultLab.code=tuneCosts(ultLab.code)
 if(!enabled)tuneCosts(0)
 localStorage.ultRules=ultLab.code
 localStorage.ultTesting=enabled?'yes':'no'
}
function lessonRules(){
 if(!ultLab.active)return 0
 if(!live.active)return tab==='tour'||tab==='fit'&&fit?.back==='tour'?0:ultLab.code
 return (hall.room?!hall.room.versus:live.kind==='private')?ultLab.code:0
}
function localInit(){
 ultLab.unlocked=localStorage.ultLab==='yes'
 ultLab.code=Number(localStorage.ultRules)||0
 applyUltRules(ultLab.unlocked&&localStorage.ultTesting==='yes')
 restoreBuilds(localStorage.ballOutBuilds||'')
 cachedOffline=localStorage.ballOut9||''
 if((!cachedOffline&&localStorage.ballOut9Previous)||!restore(cachedOffline,-new Date().getTimezoneOffset(),false)){
  const prior=localStorage.ballOut9Previous||localStorage.ballOut9Backup
  try{
   if(prior&&restore(prior,-new Date().getTimezoneOffset(),false)){
    localStorage.ballOut9Unreadable=cachedOffline
    localStorage.ballOut9=cachedOffline=prior
    tip(Words.t('Practice restored from the last backup.'))
   }else{saving=false;tip(Words.t('Practice save unavailable. Original data protected.'))}
  }catch{saving=false;tip(Words.t('Storage unavailable. Original data protected.'))}
 }
}
// A linked Practice match is a disposable copy. Neither the guest save nor
// a local save may ever overwrite the verified wallet.
let practiceOwner='',copyRevision=-1,videoPrompt=false
const linkedPlayer=()=>live.familyId?live.familyId:live.user&&live.account?.inventory&&live.account.practiceLinked?live.user.uid:''
function syncPractice(){
 if(!loaded||view==='game'||view==='end')return
 const uid=linkedPlayer()
 if(uid===practiceOwner&&(!uid||copyRevision===live.account.revision))return
 if(career(uid,uid?localStorage.getItem('tour:'+uid)||'':'')){
  practiceOwner=uid;copyRevision=uid?live.account.revision:-1
 }else tip(Words.t('Could not load World Tour. Your previous save is protected.'))
}
let sendingPractice=false, nextPractice=0, practiceTimer
function retryPractice(){
 clearTimeout(practiceTimer)
 practiceTimer=setTimeout(settlePractice,Math.max(1000,nextPractice-Date.now()))
}
async function settlePractice(){
 if(!practiceOwner||sendingPractice||practiceOwner!==linkedPlayer())return
 const key='practice:'+practiceOwner,job=localStorage.getItem(key)?.split(',')[0]
 if(!job||!/^([01][0-6])[a-f0-9]{16}$/.test(job))return
 if(!fresh()||live.busy||live.queue||Date.now()<nextPractice){retryPractice();return}
 sendingPractice=true
 try{
  if(!await liveAction('practice',Number(job[0]),Number(job[1]),null,job.slice(2)))return
  const jobs=localStorage.getItem(key)?.split(',')
  if(jobs?.[0]===job){
   if(jobs.length>1)localStorage.setItem(key,jobs.slice(1).join(','))
   else localStorage.removeItem(key)
  }
  syncPractice()
 }catch{ /* Same receipt is safe to retry after a lost acknowledgement. */ }
 finally{
  sendingPractice=false;nextPractice=Date.now()+31000
  if(localStorage.getItem(key))retryPractice()
 }
}
async function continueTour(price){
 if(videoPrompt)return
 videoPrompt=true
 stopInputs()
 let paid=false
 try{
  if(await ask(Words.t('WORLD TOUR'),Words.t('Return once with 2 seconds of protection. Your falls still count.'),Words.t('REVIVE   /   ')+price+Words.t(' DIAMONDS'))){
   paid=!practiceOwner||practiceOwner===linkedPlayer()&&await liveAction('tourRevive',price)
  }
 }catch{paid=false}
 finally{finishRevive(paid);videoPrompt=false;saveLocal()}
}
function saveLocal(){
 if(practiceOwner){
  const credit=takePractice()
  try{
   localStorage.setItem('tour:'+practiceOwner,saveBook())
   if(credit){
    const key='practice:'+practiceOwner
    const prev=localStorage.getItem(key)
    localStorage.setItem(key,(prev?prev+',':'')+(credit>7?'1':'0')+((credit-1)%7)+randomKey())
    settlePractice()
   }
  }catch{tip(Words.t('Storage unavailable. Check your connection.'))}
  return
 }
 if(!saving)return
 try{const body=saveBook();if(body!==cachedOffline){if(cachedOffline)localStorage.ballOut9Previous=cachedOffline;localStorage.ballOut9=body;cachedOffline=body}}
 catch{saving=false;tip(Words.t('Storage full. Progress will last for this session.'))}
}
function tip(message){
 clearTimeout(hintHandle);$('#tip').textContent=message;moneyWords($('#tip'))
 hintHandle=setTimeout(()=>$('#tip').textContent='',3400)
}
function ask(title,text,yes=Words.t('CONFIRM')){
 const dialog=$('#question')
 dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=text
 dialog.querySelector('[value=yes]').textContent=yes;moneyWords(dialog);dialog.returnValue=''
 dialog.showModal()
 return new Promise(y=>dialog.addEventListener('close',()=>y(dialog.returnValue==='yes'),{once:true}))
}
// A fitting is a draft. Use the selected account's inventory, never the shop.
let fit=null
function cancelFit(){
 if(fit.build){fit.build=null;return openSheet('fit')}
 if(fit.leveling)return toggleGrowth()
 if(fit.back==='team')draft.sync()
 openSheet(fit.back)
}
function startFit(){
 if(working||live.queue||zipBusy||tab==='fit')return
 const route=tab==='tour'?tourRoute()[0]:null
 fit={back:tab,arena:route?route[0]:court}
 pickFit(route?route[2]:hero)
}
function pickFit(id){
 if(fit.back==='tour'&&id!==tourRoute()[0][2])return
 previewLevel=0
 const b=playerBook(id)
 Object.assign(fit,{id,inspect:b.move,move:b.move,skin:b.boss>=0&&courses[b.boss][5]===id?-1:b.skin})
 frontTime=0;openSheet('fit')
}
function presetSheet(b){
 const {rows,slot,codes}=fit.build,code=codes[slot],orb=code%7
 const [name,help,seconds]=rows[1+orb],native=rows.slice(1,8).findIndex(r=>Number(r[3]))
 return '<div class="presets"><div class="fitTop"><b>'+heroes[fit.id]+(' '+Words.html('/ BUILDS')+'</b><b>')+(live.active?Words.t('ONLINE'):Words.t('PRACTICE'))+Words.t(' \u00a0 LV ')+b.level+'</b></div>'+
  strip(codes.map((_,i)=>button('preset',i,Words.t('BUILD 0')+(i+1),slot===i)).join(''))+
  ('<div class="fitTop"><b>'+Words.html('BALL MOVE')+'</b>')+button('pickTrait',native,Words.t('DEFAULT \u00a0 ')+rows[1+native][0],false,false,'buildEntry')+('<span>'+Words.html('Upgrades at levels 7 and 15')+'</span></div>')+
  '<div class="chooseSeven">'+rows.slice(1,8).map(([label],i)=>button('pickTrait',i,symbol('orb'+orbIcons[i])+label,i===orb)).join('')+'</div>'+
  '<p>'+help+' &nbsp; / &nbsp; '+Number(seconds)+(Words.html('s cooldown')+'</p>')+
  ('<div class="branches"><b></b><b>'+Words.html('PRECISION')+'</b><b>'+Words.html('TRICKSTER')+'</b><b>'+Words.html('MOBILITY')+'</b>')+
  rows.slice(8).map(([lv,...effects],r)=>('<small>'+Words.html('LV')+' ')+lv+'</small>'+effects.map((effect,i)=>button('pickTrait',10*(r+1)+i,effect,b.level>=lv&&Math.floor(code/(7*3**r))%3===i,b.level<lv)).join('')).join('')+'</div>'+
  helper(Words.t('Tap ')+name+Words.t(' as a ball or press Q. ')+(live.active?Words.t('Ranked uses tier I without talents.'):Words.t('Pick one talent per row.')))+
  strip(button('fitCancel',0,Words.t('BACK'))+primary('applyBuild',0,Words.t('USE BUILD 0')+(slot+1)))+'</div>'
}
function fitSheet(){
 const {id,move,skin,arena,inspect}=fit,b=playerBook(id),powers=catalog('ability',id)
 const [ult,standard,rule]=catalog('attributes',id)[0]
 const need=lessonRules()?(ultLab.code>>(id*2))&3:standard
 const looks=catalog('look',id).filter(r=>r[0]==='skin')
 paintCharacter(b,id)
 const chosen=looks.find(r=>r[1]===skin)
 if(chosen)Object.assign(gearPreview,{skin,gear:b.gear})
 $('#kitAbility').innerHTML=symbol(skillIcons[move])+'<b>'+skills[move]+'</b><small>'+(chosen?cap(chosen[2]):Words.t('BOSS'))+'</small>'
 if(fit.build)return presetSheet(b)
 if(fit.leveling){
  const title=b.level===20?Words.t('LEVELS'):Words.t('LEVEL UP')
  return '<div class="growthTitle"><strong>'+heroes[id]+' &nbsp; / &nbsp; '+title+'</strong>'+
   button('editBack',0,Words.t('BACK TO EDIT'),false,false,'accent')+'</div>'+
   xpPanel(b,catalog('level',id),id,true)
 }
 const buildRows=catalog('builds',id),build=buildRows[0],ballMove=buildRows[1+build[1+Number(build[0])]%7][0]
 return '<div class="fitTop"><b>'+(fit.back==='tour'?Words.t('REQUIRED HERO'):Words.t('CHARACTER'))+'</b>'+(button('showBuild',0,symbol('orb'+orbIcons[build[1+Number(build[0])]%7])+Words.t('BALL \u00a0 / \u00a0 ')+ballMove,false,false,'buildEntry'))+'</div>'+
  '<div class="chooseSeven">'+heroes.map((name,i)=>button('fitHero',i,
   '<span class="headshot" style="--tint:'+colors[i]+'" data-portrait="'+i+'"></span>'+name,id===i,fit.back==='tour'&&id!==i)).join('')+'</div>'+
  ('<div class="fitRule"><b>'+Words.html('ABILITY')+'</b><span>')+safe(powers[inspect][2])+'</span>'+button('fitLesson',0,Words.t('DEMO'),false,false,'showMove')+'</div>'+
  '<div class="chooseSeven">'+powers.map(([i,name,,owned])=>button('fitMove',i,
   symbol(skillIcons[i])+name+(owned?'':('<i aria-label="'+Words.html('Locked')+'"></i>')),i===move,false,(owned?'':'locked ')+(inspect===i?'inspected':''))).join('')+'</div>'+
  '<div class="fitUlt"><div><b>ULT &nbsp; / &nbsp; '+cap(ult)+'</b><strong>'+need+(need===1?Words.t(' TAKEDOWN OR CATCH'):Words.t(' TAKEDOWNS / CATCHES'))+'</strong></div>'+
   '<span>'+safe(rule)+'</span>'+button('fitLesson',1,Words.t('DEMO'),false,false,'showMove')+'</div>'+
  ('<div class="fitSkin"><b>'+Words.html('SKIN')+'</b><strong>')+cap(safe(chosen?.[2]||Words.t('Boss')))+'</strong>'+
   button('gallery',0,Words.t('BROWSE SKINS \u00a0 / \u00a0 ')+looks.filter(r=>r[3]).length+Words.t(' OWNED'),false,false,'accent')+'</div>'+
  strip(button('fitCancel',0,Words.t('CANCEL'))+primary('fitDone',0,Words.t('EQUIP')))
}
async function saveFit(){
 const {id,skin,move,back}=fit
 if(!catalog('ability',id).some(([i,,,owned])=>i===move&&owned))return
 if(skin>=0&&!catalog('look',id).some(([cmd,i,,owned])=>cmd==='skin'&&i===skin&&owned))return
 const b=playerBook(id),quiet=()=>{}
 if(skin>=0&&b.skin!==skin&&!await changeBook('skin',skin,quiet,id))return
 if(skin>=0&&!live.active&&b.boss>=0&&courses[b.boss][5]===id&&!await changeBook('boss',-1,quiet,id))return
 if(b.move!==move&&!await changeBook('ability',move,quiet,id))return
 if(back==='tour')return openSheet(back)
 if(id!==hero)rankStyle=playerBook(id).style
 hero=id;chosenSkill=-1
 localStorage.hero=hero;localStorage.court=court
 fx(15)
 if(back==='team'&&hall.room?.modern)sendLobby('setHero',{id:hall.room.id,hero:id})
 openSheet(back)
}
function choose(delta){
 if(view==='setup'&&tab==='tour')return
 if(tab==='fit'&&fit){
  const count=heroes.length
  return pickFit((fit.id+delta+count)%count)
 }
 if(live.queue||working||zipBusy)return
 hero=(hero+delta+7)%7
 const next=playerBook()
 if(delta){frontTime=0;chosenSkill=-1;rankStyle=next.style;fx(14)}
 localStorage.hero=hero;localStorage.court=court
 paintCharacter(next)
 if(view==='setup')openSheet(tab)
}
// Use the inventory of the fitted hero, even before Equip. This step
// only opens the cost and play options. The spend dialog is separate.
function paintGrowth(b,who){
 const inRoom=tab==='kit',inEdit=tab==='fit',viewing=inEdit&&fit?.leveling
 const link=inRoom?$('#lockerLevel'):$('#editLevel')
 $('#lockerLevel').hidden=!inRoom||subtab==='level'
 $('#editLevel').hidden=!inEdit&&tab!=='characters'
 if(link.hidden)return
 const full=b.level===20,count=full?Words.t('MAX LEVEL'):b.xp+' / '+b.xpTarget+Words.t(' XP')
 const action=viewing?Words.t('EDIT HERO'):full?Words.t('LEVELS'):Words.t('LEVEL UP')
 link.style.setProperty('--fill',(full?100:100*b.xp/b.xpTarget)+'%')
 link.classList.toggle('complete',full||!!viewing)
 link.innerHTML='<span>'+count+'<i></i></span><strong>'+action+'</strong>'
 link.setAttribute('aria-label',action+' for '+heroes[who]+', level '+b.level+', '+count)
}
function toggleGrowth(){
 if(working||live.queue||zipBusy||rise||live.active&&!live.account?.inventory)return
 if(tab==='fit'){
  fit.leveling=!fit.leveling
  fx(14)
 }else if(tab==='kit'||tab==='characters'){
  if(tab==='characters')navigate('kit')
  subtab='level'
  fx(14)
 }else return
 previewLevel=0
 openSheet()
 $('#sheet').scrollTop=0
}
function paintCharacter(b,heroId=hero){
 paintGrowth(b,heroId)
 document.documentElement.style.setProperty('--hero',colors[heroId])
 all('.name').forEach(el=>el.textContent=heroes[heroId])
 $('.skill').textContent=skills[b.move]
 $('#heroLevel').textContent=Words.t('LV ')+b.level
 $('#passive').textContent=Words.t('PASSIVE   /   ')+cap(b.passive)
 $('#passiveHelp').textContent=b.rule
 const skinName=catalog('look',heroId,0,live.active&&!!live.account?.inventory).find(r=>r[0]==='skin'&&r[1]===b.skin)?.[2]||Words.t('Classic')
 $('#characterName').setAttribute('aria-label','Edit '+heroes[heroId]+', '+skills[b.move]+', '+skinName)
 $('#kitAbility').innerHTML=symbol(skillIcons[b.move])+'<b>'+skills[b.move]+'</b><small>'+cap(b.boss>=0&&courses[b.boss][5]===heroId?Words.t('Boss'):skinName)+'</small>'
 $('#openKit').textContent=tab==='kit'?Words.t('CHARACTERS'):Words.t('LOCKER ROOM')
 let gear=b.gear,skin=b.skin
 if(b.boss>=0&&courses[b.boss][5]===heroId){gear=5+b.boss;skin=6+b.boss%3}
 Object.assign(gearPreview,{h:heroId,skin,gear,trail:b.trail,signature:catalog('mastery',heroId,0,live.active&&!!live.account)[0][2]>=100})
}
function updateWallet(){
 bookData=playerBook()
 const available=!live.active||!!live.account?.inventory
 for(const [key,n] of [['coin',bookData.coins],['diamond',bookData.gems],['trophy',bookData.cups]]){
  const el=$('#'+key);el.disabled=!available||!!live.queue
  el.innerHTML=symbol(key)+'<span>'+(available?n.toLocaleString('en-US'):'–')+'</span>'+(key!=='trophy'?'<b>+</b>':'')
 }
 const bags=available?bookData.bags+Number(bookData.pending):0
 $('#miniBag span').textContent=bags>999?'999+':bags||''
 $('#miniBag').classList.toggle('empty',!bags)
 $('#miniBag').setAttribute('aria-label',available?'Sport bag, '+bags+' available':'Sport bag')
 paintCharacter(bookData)
}
function tinyBar(n,total){
 return '<div class="meter"><i style="width:'+Math.min(n/total*100,100)+'%"></i></div>'
}
const button=(group,id,label,active=false,disabled=false,extra='')=>'<button data-do="'+group+'" data-id="'+id+'" class="'+extra+'" aria-pressed="'+!!active+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const option=(key,title,disabled=false)=>'<option value="'+key+'" '+(disabled?'disabled':'')+'>'+safe(title)+'</option>'
const heading=(a,b='')=>'<h2>'+cap(a)+' <em>'+cap(b)+'</em></h2>'
const strip=content=>'<div class="strip">'+content+'</div>'
const selectors=(options,selected)=>strip(options.map(([k,t])=>button('switch',k,t,k===selected)).join(''))
const primary=(cmd,id,label,inactive=false)=>button(cmd,id,label,false,inactive,'primary')
const helper=text=>'<p class="helper">'+text+'</p>'
const grid=items=>'<div class="list">'+items.join('')+'</div>'
const loginPrompt=()=>!live.loading&&!live.app?primary('connect',0,Words.t('RETRY')):live.loading?heading(Words.t('Connecting…')):
 ('<button type="button" class="googleSign" data-do="google">'+Words.html('Sign in with Google')+'</button>')+
 ('<form id="login" novalidate><label>'+Words.html('EMAIL')+'<input name="email" type="email" autocomplete="email" maxlength="254" placeholder="name@example.com" required></label>')+
 ('<label>'+Words.html('PASSWORD')+'<input name="password" type="password" autocomplete="current-password" minlength="6" maxlength="128" placeholder="'+Words.html('Your password')+'" required><button type="button" data-do="peek">'+Words.html('SHOW')+'</button></label>')+
 ('<div class="strip"><button type="submit" class="primary" value="sign">'+Words.html('SIGN IN')+'</button><button type="submit" value="new">'+Words.html('CREATE ACCOUNT')+'</button></div></form>')
const eventIds=[1,2,3,8,9],playground=11,pirate=12,deathmatch=13,lastChance=14
function courtForMode(id){
 const prev=court
 if(id===playground)court=5
 else if(id===pirate)court=1 // the ships sail on the Tideline sea
 else if(court===5)court=0
 if(court!==prev){localStorage.court=court;localStorage.hero=hero;paintCharacter(playerBook())}
}
let allModes=false,casualEvent=0
function picks(){
 const p=live.referee?.picks
 if(p&&eventIds.includes(p.favorite)&&eventIds.includes(p.rotation)&&p.favorite!==p.rotation)return p
 const day=Math.floor((Date.now()+live.delta)/86400000)
 return {favorite:1,rotation:eventIds[1+day%(eventIds.length-1)],popular:false}
}
function offersEvents(){return live.kind==='casual'&&hall.ready&&hall.events===1}
function needsTeam(id){return id===2||id===8||id===18}
function chooseMode(id){
 if(live.active){
  const p=picks()
  if(id&&(!offersEvents()||id!==p.rotation&&id!==p.favorite&&!(hall.edition>=94&&(id===playground||id===deathmatch||id===lastChance))))return
  casualEvent=id
 }else kind=id
 courtForMode(id)
 if(needsTeam(id)&&+localStorage.size===1)localStorage.size=2
 allModes=false
}
const practiceGroups=[
 [Words.t('CORE'),[0,13,6,5,7]],[Words.t('OBJECTIVES'),[14,16,17,15,2]],
 [Words.t('WILD CARDS'),[19,18,1,3,4]],[Words.t('ARENAS'),[11,12,10,9,8]]
]
function modeMark(id){
 const [body,detail]=modes[id][3].split('|')
 return '<svg class="modeMark" aria-hidden="true" viewBox="-2 -2 52 52" stroke="#10132e" stroke-linejoin="round"><path stroke-width="2.6" fill="'+modes[id][4]+'" d="'+body+'"/><path stroke-width="3.6" fill="none" stroke-linecap="round" d="'+detail+'"/></svg>'
}
function libraryGrid(id){
 return '<div class="modeList">'+practiceGroups.map(([name,group])=>
  '<section aria-label="'+name+'"><h3>'+name+'</h3>'+group.map(i=>
   button('event',i,modeMark(i)+'<span>'+cap(modes[i][1])+'</span>',id===i)).join('')+'</section>').join('')+'</div>'
}
const botLevels=[Words.t('EASY'),Words.t('NORMAL'),Words.t('HARD'),Words.t('SUPER HARD')]
const offlineDifficulty=()=>[0,1,2,3].includes(+localStorage.botDifficulty)?+localStorage.botDifficulty:1
function modePicker(id,local){
 const visible=local||offersEvents(),p=picks(),team=clamp(+localStorage.size||3,1,5)
 const featured=(key,tag)=>button('event',key,
   modeMark(key)+'<small>'+tag+(needsTeam(key)?' / 2v2+':'')+'</small><strong>'+cap(modes[key][1])+'</strong>',id===key)
 const teamRow=id===7?('<strong class="moving">'+Words.html('MOVING TARGETS')+'</strong>'):('<div class="teams" role="group" aria-label="'+Words.html('Team size')+'">')+
  [1,2,3,4,5].map(n=>button('team',n,(id===5||id===18)?n*2+Words.t(' solo'):n+'v'+n,n===team,n===1&&needsTeam(id))).join('')+'</div>'
 const cards=('<div class="featured" role="group" aria-label="'+Words.html('Game mode')+'">')+button('event',0,modeMark(0)+Words.t('CLASSIC'),id===0)+
  (visible?featured(p.rotation,Words.t('DAILY ROTATION'))+featured(p.favorite,p.popular?Words.t('COMMUNITY PICK'):Words.t('SPOTLIGHT')):'')+'</div>'
 const more=visible?'<div class="modeRule">'+(local||hall.edition>=94?button('event',playground,modeMark(playground)+('<span>'+Words.html('PLAYGROUND')+'</span>'),id===playground):'')+
    (!local&&hall.edition>=94?button('event',deathmatch,modeMark(deathmatch)+('<span>'+Words.html('DEATHMATCH')+'</span>'),id===deathmatch)+button('event',lastChance,modeMark(lastChance)+('<span>'+Words.html('LAST CHANCE')+'</span>'),id===lastChance):'')+
  (local?button('library',1,Words.t('ALL MODES')):'')+'</div>':''
 return teamRow+(visible?cards:'')+more+(local&&id!==7?button('bots',0,Words.t('BOTS \u00a0 / \u00a0 ')+botLevels[offlineDifficulty()]+' &nbsp; &gt;',false,false,'botPick'):'')
}
function courtChoice(){
 const ink=rgb(courses[court][8])
 const content=court===5?('<strong>'+Words.html('SLIDE PARK')+'</strong>'):kind===pirate&&!live.active?('<strong>'+Words.html('PIRATE SEAS')+'</strong>'):
  ('<button data-do="changeCourt" data-id="-1" aria-label="'+Words.html('Previous court')+'">‹</button>')+
  ('<select id="court" aria-label="'+Words.html('Court')+'">')+courses.filter(row=>row[0]!==5).map(row=>option(row[0],row[1])).join('')+'</select>'+
  ('<button data-do="changeCourt" data-id="1" aria-label="'+Words.html('Next court')+'">›</button>')
 return '<div class="courtSelect" style="--arena:'+ink+'">'+content+'</div><p>'+safe(courses[court][2])+'</p>'
}
function startButton(){
 return '<button id="go" data-do="play" class="primary" '+(loaded?'':'disabled')+'>'+(loaded?(ultLab.active?Words.t('PLAY   /   ULT LAB'):kind===7?Words.t('START TRAINING'):Words.t('PLAY')):Words.t('LOADING…'))+'</button>'
}
function rankedCard(){
 const p=live.account,cups=Math.max(0,p.trophies||0),rank=rankFor(cups)
 const [name,min,next,promotion]=catalog('climb',0,cups,false)[0]
 return ('<div class="rankedCard"><span>'+Words.html('SEASON')+' ')+Number(p.season||1)+'</span>'+
  '<div>'+rank.art+'<strong>'+cap(name)+'<b>'+cups+(' '+Words.html('TROPHIES')+'</b><small>Best &nbsp; ')+Math.max(cups,p.peak||0)+'</small></strong></div>'+
  tinyBar(cups-min,next-min)+'<small>'+(next-cups)+Words.t(' to ')+safe(promotion)+'</small></div>'+
  button('goto','leaders',Words.t('LEADERBOARD'),false,false,'accent')
}
function rankedTeam(){
 const n=Number(localStorage.rankedTeam||localStorage.size)
 return Number.isInteger(n)&&n>=1&&n<=5?n:3
}
function matchSheet(b){
 const team=clamp(+localStorage.size||3,1,5)
 if(live.active&&!live.user)return (hall.pending||entryPage==='team'||live.kind==='private'?heading(Words.t('Play with'),'friends')+helper(Words.t('Sign in to find a player, invite a friend or join a private room.')):heading('Ball Out',Words.t('Live')))+'<p id="connection" role="status"></p>'+loginPrompt()
 if(live.queue){
  const q=live.queue
  if(q.ranked){
   return ('<div class="rankQueue"><h2>'+Words.html('RANKED')+'</h2>')+rankFor(live.account.trophies||0).art+
    '<strong id="searchLabel" role="status">'+safe(q.label||Words.t('FINDING A MATCH'))+'</strong>'+
    '<div id="foundPlayers" aria-hidden="true">'+rankedSeats(q)+'</div>'+
    primary('cancel',0,Words.t('CANCEL SEARCH'))+'</div>'
  }
  if(q.party){
   const names=q.party.roster.map(m=>'<span'+(m.self?' class="you"':'')+'>'+safe(m.name)+'</span>')
   return heading(q.party.versus?Words.t('Your team'):Words.t('Private'),team+'v'+team)+
    '<div class="search squadQueue"><img src="logo.svg" alt=""><strong id="searchLabel">'+
    (q.party.versus?Words.t('FINDING OPPONENTS'):Words.t('OPENING PRIVATE COURT'))+'</strong><div>'+names.join('')+'</div></div>'+button('cancel',0,Words.t('CANCEL SEARCH'))
  }
  return heading(q.group==='PUBLIC'?Words.t('Classic'):Words.t('Private'),q.team+'v'+q.team)+
   ('<div class="search"><img src="logo.svg" alt=""><strong id="searchLabel">'+Words.html('FINDING A MATCH')+'</strong>')+
   (q.group==='PUBLIC'?'':'<b>'+q.group+'</b>')+'</div>'+button('cancel',0,Words.t('CANCEL SEARCH'))
 }
 if(guestMode()){
  const picks=heroes.map((name,i)=>button('guestHero',i,
   '<span class="headshot" data-portrait="'+i+'"></span>'+name,hero===i)).join('')
  return ('<div class="quickTabs"><h2>'+Words.html('QUICK PLAY')+'</h2><strong class="guestTitle">'+Words.html('GUEST MATCH')+'</strong></div>')+
   ('<section class="guestCourt"><div class="guestRow"><h3>'+Words.html('TEAM SIZE')+'</h3><div class="teams">')+
   [1,2,3,4,5].map(n=>button('team',n,n+'v'+n,n===team)).join('')+'</div></div>'+
   ('<div class="guestRow"><h3>'+Words.html('HERO')+'</h3><div class="guestHeroes">')+picks+'</div></div>'+
   ('<h3>'+Words.html('CLASSIC   /')+'   ')+cap(courses[0][1])+('   '+Words.html('/   UNRANKED')+'</h3><p role="status">')+
   safe(live.error||Words.t('Play with temporary names. CPU players fill empty team spots.'))+'</p>'+
   '<button id="go" data-do="guest" class="primary" '+(loaded?'':'disabled')+'>'+(loaded?Words.t('FIND MATCH'):Words.t('LOADING...'))+'</button></section>'
 }
 if(live.active&&!live.account?.inventory)return heading(Words.t('Quick'),Words.t('Play'))+'<p id="connection" role="status"></p>'+button('connect',0,Words.t('RETRY'))
 const practice=!live.active,ranked=!practice&&live.kind==='ranked',privateRoom=!practice&&live.kind==='private'
 const active=practice?strip(button('library',0,Words.t('MODES'),true)+button('goto','tour',Words.t('WORLD TOUR'))+button('goto','missions',Words.t('MISSIONS'))+
  button('lastMatch',0,Words.t('HISTORY'))):hall.edition>=94?strip(button('switch','casual',Words.t('CLASSIC'),live.kind==='casual')+button('switch','ranked',Words.t('RANKED'),ranked)+
  button('createParty',0,hall.room?Words.t('MY LOBBY'):Words.t('CREATE A LOBBY'),false,false,'accent')+button('joinCode',0,Words.t('JOIN A LOBBY'))):
  selectors([['casual',Words.t('CLASSIC')],['ranked',Words.t('RANKED')],['private',Words.t('ROOM CODE')]],live.kind)
 const styles=ranked?('<label>'+Words.html('STYLE')+'<select id="rankStyle">')+catalog('style').map(([id,name])=>option(id,name)).join('')+'</select></label>':
  !practice?button('quickStyle',0,Words.t('STYLE   /   ')+cap(b.styleName),false,false,'qStyle'):''
 const room=privateRoom?('<label>'+Words.html('ROOM')+'<input type="text" id="group" aria-label="'+Words.html('Room code')+'" maxlength="6" value="')+live.group+('"><button data-do="code">'+Words.html('NEW')+'</button></label>')+button('friends',0,Words.t('INVITE FRIENDS')):''
 const id=practice?kind:live.kind==='casual'?casualEvent:0
 const automatic=hall.ready&&hall.autoRanked
 const explainer=privateRoom?Words.t('Join with the same code and team size.'):ranked?(automatic?Words.t('Human players only. Equal power on both teams.'):Words.t('Connecting to Ranked...')):modes[id][2]
 const autoCourt=('<div class="rankSizes"><strong>'+Words.html('TEAM SIZE')+'</strong><div class="teams" role="group" aria-label="'+Words.html('Ranked team size')+'">')+
  [1,2,3,4,5].map(n=>button('rankTeam',n,n+'v'+n,n===rankedTeam())).join('')+'</div></div>'
 const look=catalog('look',hero).find(row=>row[0]==='skin'&&row[1]===b.skin)
 const outfit=b.boss>=0&&courses[b.boss][5]===hero?Words.t('BOSS'):cap(look?.[2]||Words.t('Classic'))
 const fitButton='<button data-do="quickFit" id="matchHero"><strong>'+heroes[hero]+'</strong><span>'+symbol(skillIcons[b.move])+'<b>'+skills[b.move]+'</b><small>'+outfit+('</small><i>'+Words.html('EDIT')+'</i></span></button>')
 const go=practice?startButton():'<button id="find" data-do="find" class="primary" disabled>'+(privateRoom?Words.t('JOIN ROOM'):ranked?Words.t('PLAY RANKED'):Words.t('FIND MATCH'))+'</button>'
 const header=('<div class="quickTabs"><h2>'+Words.html('QUICK PLAY')+'</h2>')+active+'</div>'
 if(practice&&allModes)return header+libraryGrid(id)
 return header+'<div class="quickBody">'+
  '<section class="quickLeft'+(ranked?' rankedLeft':'')+'" aria-label="'+(ranked?Words.t('Rank and style'):Words.t('Mode and size'))+'">'+
  (ranked?rankedCard():modePicker(id,practice))+room+styles+
  (practice?'':'<p id="connection" role="status"></p>')+'</section>'+
  ('<section class="quickRight" aria-label="'+Words.html('Court and character')+'">')+(ranked?autoCourt:courtChoice())+
  '<h3>'+(ranked?Words.t('RANDOM MODE + COURT'):modeMark(id)+cap(modes[id][1]))+'</h3><p class="qRule">'+safe(explainer)+'</p>'+fitButton+go+'</section></div>'
}
function tourRoute(){return catalog('route',hero,tourStage,false)}
function tourSheet(){
 const [[w,night,required,unlocked,alternate,key,current],...venues]=tourRoute()
 const stages=catalog('tour',hero,w+(night?venues.length:0)),secret=stages.pop()
 const [id,num,open,,n,a,b,,tip,,goal,mode,reward]=stages.find(row=>row[0]===tourStage)||secret
 const stars=mask=>[1,2,4].map(bit=>mask&bit?'\u2605':'\u2606').join('')
 const label=night?Words.t('NORMAL TOUR'):unlocked?Words.t('NIGHTMARE'):Words.t('NIGHTMARE / WIN 9-15')
 paintCharacter(playerBook(required),required)
 return ('<div class="routeHead"><select aria-label="'+Words.html('World')+'" id="world">')+
  venues.map(([start,name,total,crest],i)=>option(i,(i+1)+'  '+name+'  /  '+total+Words.t(' of 45')+(crest?'  \u2605':''))).join('')+
  '</select>'+button('stage',alternate,label,night,!unlocked)+'</div>'+
  '<div class="stages">'+stages.map(([i,label,ok,mask],slot)=>button('stage',i,
   '<strong>'+(slot===14?Words.t('BOSS'):slot===7?Words.t('MID'):label)+'</strong><span>'+(ok?stars(mask):Words.t('LOCKED'))+'</span>',i===id,false,ok?'':'closed')).join('')+'</div>'+
  '<div class="routeHead">'+button('stage',current,Words.t('CURRENT'))+
  button('stage',secret[0],Words.t('SECRET  /  ')+(secret[2]?stars(secret[3]):key+Words.t(' STARS')),id===secret[0],!secret[2])+'</div>'+
  '<div class="passLine"><strong>'+cap(mode)+' &nbsp; '+n+'v'+n+'</strong>'+button('quickFit',required,heroes[required]+Words.t(' REQUIRED / EDIT'))+'</div>'+
  helper(goal+'. '+a+'. '+b+'.')+'<div class="tourCue">'+safe(tip)+'</div>'+
  '<div class="tourPrize">'+(night&&venues[w][3]?'<i aria-label="Nightmare crest">\u2605</i> ':'')+safe(reward)+'</div>'+
  primary('play',1,!open?Words.t('WIN THE PREVIOUS STAGE'):loaded?Words.t('PLAY ')+num+'   /   '+heroes[required]:'LOADING\u2026',!open||!loaded)
}
function drillButton(h,move){
 const [,name,rank,price,quote]=catalog('training',h)[move]
 return button('drill',quote,rank>=7?'MAX':(move===7?Words.t('TRAIN ULT '):Words.t('TRAIN '))+priceTag(price),false,rank>=7,move===7?'ultTrain':'primary')
}
async function upgradeCommand(name,price,who,label){
 const {coins,gems}=playerBook(who)
 if(coins>=price)return name
 const due=Math.ceil((price-coins)/12),account=live.active
 if(due>gems){tip(Words.t('Need ')+(due-gems)+Words.t(' more diamonds. Earn them through missions.'));return null}
 if(!await ask(heroes[who]+' / '+label,Words.t('Price ')+price+Words.t(' gold   /   Short ')+(price-coins)+Words.t(' gold. 1 diamond covers up to 12 gold. No cash charge.'),Words.t('SPEND ')+(coins?coins+Words.t(' coins + '):'')+due+' diamonds'))return null
 const next=playerBook(who)
 if(account!==live.active||next.coins!==coins||next.gems!==gems)return null
 return 'mix'+name[0].toUpperCase()+name.slice(1)
}
async function trainMove(quote){
 const page=tab,h=page==='store'?marketHero:hero,online=live.active
 const row=catalog('training',h).find(r=>r[4]===quote)
 if(!row||row[2]>=7)return
 const [i,name,rank,price,,text]=row
 const purchase=await upgradeCommand('train',price,h,name)
 if(!purchase)return
 if(tab!==page||online!==live.active||(tab==='store'?marketHero:hero)!==h||catalog('training',h)[i][4]!==quote)return
 return changeBook(purchase,quote,()=>{fx(15);openSheet();tip(name+Words.t(' upgraded'))},h)
}
function rewardTag(n,gems=false){
 const kind=gems?'diamond':'coin'
 return '<span class="rewardTag" role="img" aria-label="Earn '+n+' '+kind+(n===1?'':'s')+'">+'+n+symbol(kind)+'</span>'
}
function priceTag(n,gems=false){
 const kind=gems?'diamond':'coin'
 return '<span class="priceTag" role="img" aria-label="'+n+' '+kind+'s">'+symbol(kind)+n+'</span>'
}
function spend(title,desc,action,amount,gems=false,exchange=0){
 const answer=ask(title,desc,action)
 const line=$('#question p')
 line.insertAdjacentHTML('beforeend','<span class="spendLine">'+priceTag(amount,gems)+(exchange?Words.t(' for ')+priceTag(exchange,!gems):'')+'</span>')
 return answer
}
function pathSheet(b,rows){
 const neutral=rows.every(r=>!r[3])
 const tip=!rows[0][4]?Words.t('Reach level 3 to unlock paths for ')+heroes[hero]+'.':
  rows.every(r=>r[2])?Words.t('Both paths owned. Switch for free and keep your upgrades.'):
  Words.t('Unlocking a path equips it. You can own both.')
 return '<div class="pathTree">'+button('path',1,neutral?Words.t('BALANCED'):Words.t('UNEQUIP'),neutral,neutral,'baseNode')+
   '<div class="pathSplit">'+rows.map(([side,name,rank,on,limit,action,cost,first,second])=>{
    const active=on?Words.t(' equipped'):''
    const cmd=rank===0?
     (limit?button('path',action,Words.t('UNLOCK ')+priceTag(cost)):button('path',action,Words.t('LEVEL 3'),false,true)):
     button('path',side+1,on?Words.t('EQUIPPED'):Words.t('EQUIP'),on,on)
    const boost=rank===1&&limit===2?button('path',action,Words.t('UPGRADE ')+priceTag(cost),false,false,'upgradePath'):
     '<small>'+(rank===2?Words.t('MAX RANK'):rank===1?Words.t('UPGRADE AT LV 7'):'')+'</small>'
    return '<section class="branch'+active+'" data-side="'+side+'"><div class="node">'+symbol(side===1?'boost':'dash')+'</div>'+
     '<h3>'+cap(name)+(on?' <i aria-hidden="true"></i>':'')+'</h3>'+
     [first,second].map((line,i)=>'<p class="'+(i<rank?'earned':'')+'">'+line+'</p>').join('')+cmd+boost+'</section>'
   }).join('')+'</div></div>'+helper(tip)
}
function clothesList(type,rows){
 const items=rows.filter(item=>item[0]===type)
 if(type==='skin'){
  const active=items.find(r=>r[4])||items[0]
  const owned=items.filter(r=>r[3]).length
  return '<div class="lookHero" style="--fabric:'+rgb(active[7])+'"><span>'+cap(active[2])+('<small>'+Words.html('EQUIPPED')+'</small></span><span>')+owned+' / '+items.length+('<small>'+Words.html('OWNED')+'</small></span></div>')+
   '<div class="lookScale">'+items.map(([,i,,has,,,,tone])=>'<i style="background:'+(has?rgb(tone):'#34466a')+'"></i>').join('')+'</div>'+
   primary('gallery',0,Words.t('BROWSE SKINS'))+helper(Words.t('Swipe to compare. Preview every skin before you equip.'))
 }
 const icons={skin:'shirt',gear:'visor',trail:'phase',frame:'frame',title:'trophy',boss:'boost'}
 const chips=items.map(([cmd,i,label,has,on,price,goal])=>{
  const note=on?Words.t('EQUIPPED'):has?Words.t('EQUIP'):price?priceTag(price):goal||Words.t('LOCKED')
  const icon=cmd==='trail'?'<span class="streakMini" style="--strand:'+(traces[i]||'#67dfff')+'"></span>':cmd==='frame'?'<i style="--tint:'+frameTints[i]+'">'+symbol('frame')+'</i>':
    cmd==='title'?'':cmd==='gear'&&i===0?'':symbol(cmd==='gear'?['','visor','headset','star','wings'][i]:icons[cmd])
  return button(cmd,i,icon+'<span>'+safe(cap(label))+'<small>'+note+'</small></span>',on,!has&&!price||on,'piece')
 }).join('')
 const owned=items.filter(r=>r[3]).length
 return '<div class="items inventory">'+chips+'</div>'+(type==='trail'?trailPreview(items.find(r=>r[4])?.[1]||0):'')+helper(owned+' / '+items.length+Words.t(' owned')+(type==='title'?Words.t('    /    Earn titles in Achievements and Mastery.'):''))
}
function lookTabs(type,keys){
 return strip(keys.map(([n,title])=>button('looks',n,title,type===n)).join(''))
}
let trainingHero=-1,trainingSlot=0
function statsPanel(b,rows){
 const [[name,normal,,delay,,windowTime,role,first],...stats]=rows
 const n=lessonRules()?(ultLab.code>>(hero*2))&3:normal
 if(trainingHero!==hero){trainingSlot=first;trainingHero=hero}
 const [,value,,rank,,next,open,cost,quote,help,,stat]=stats[trainingSlot]
 const upgrade=open===b.level
 const status=upgrade?value+' &nbsp; &gt; &nbsp; '+next:open?Words.t('Level cap reached'):Words.t('Fully trained')
 const action=upgrade?button('raiseStat',quote,Words.t('TRAIN STAT ')+priceTag(cost),false,false,b.coins>=cost?'primary':'poor'):
   button('switch','level',open?Words.t('NEXT AT LV ')+open:'MAX',false,!open,'accent')
 return ('<div class="statHead"><h3>'+Words.html('ATTRIBUTES')+'</h3><span>')+safe(role)+' &nbsp; / &nbsp; '+safe(b.styleName)+'</span></div>'+
  '<div class="statGauges trainingSlots">'+stats.map(([text,amount,,count,limit],i)=>
   button('focusStat',i,'<span>'+text+'</span><b>'+amount+'</b><span class="ranks">'+Array.from({length:limit},(_,j)=>'<i class="'+(j<count?'filled':'')+'"></i>').join('')+
    '</span><small>'+count+' / '+limit+'</small>',trainingSlot===i)).join('')+'</div>'+
  '<div class="trainDetail"><div><strong>'+cap(stat)+'</strong><span>'+status+'</span><small>'+
   safe(upgrade?help:!open?Words.t('All upgrades earned.'):Words.t('Level up to unlock the next slot.'))+'</small></div>'+action+'</div>'+
  '<div class="statDemos">'+button('watchStat',0,'<strong>ABILITY &nbsp; / &nbsp; '+skills[b.move]+'</strong><span>'+(b.move===0?Words.t('On throw'):delay+Words.t(' reset'))+'</span>')+
   button('watchStat',1,'<strong>ULT &nbsp; / &nbsp; '+cap(name)+'</strong><span>'+n+(n>1?Words.t(' takedowns / catches'):Words.t(' takedown or catch'))+'</span>')+'</div>'+
  helper(Words.t('Catch window ')+windowTime+Words.t(' \u00a0 / \u00a0 Ranked uses equal levels.'))
}
let previewLevel=0
function xpPanel(b,rows,who=hero,editing=false){
 const [level,active,guard]=rows,full=b.level===20,target=previewLevel||Math.min(b.level+1,20)
 const [goal,...data]=catalog('growth',who,target),[,growth,gift,step,first,second]=goal
 const show=gift||b.nextLevel
 const progress=('<div class="xpHeader"><div><strong>'+Words.html('HERO XP')+'</strong> &nbsp; ')+(full?Words.t('MAX LEVEL'):b.xp+' / '+b.xpTarget)+
  '<div><i style="width:'+(full?100:100*b.xp/b.xpTarget)+'%"></i></div></div>'+
  button('previewLevel',previewLevel?0:target,previewLevel?Words.t('BACK TO XP'):Words.t('ALL LEVELS'))+'</div>'
 if(previewLevel){
  const start=Math.floor((target-1)/5)*5+1
  const tab=offset=>button('previewLevel',start+offset,Words.t('LV ')+(start+offset),start+offset===target,false,start+offset<=b.level?'earned':'')
  return progress+'<div class="xpRoad">'+button('previewLevel',target-5,'‹',false,start===1)+[0,1,2,3,4].map(tab).join('')+
   button('previewLevel',target+5,'›',false,start===16)+'</div>'+
   ('<div class="xpGoal"><strong>'+Words.html('LV')+' ')+target+' &nbsp; / &nbsp; '+(step?step+Words.t(' XP'):Words.t('BASE'))+(target<=b.level?Words.t(' \u00a0 OWNED'):'')+'</strong>'+
   '<span>'+growth+'</span><small>'+(gift||Words.t('Each cap limits the ranks you can train.'))+'</small></div>'+
   '<div class="xpDetails">'+data.map(([i,text,was,next,cap,old])=>
    '<div><b>'+text+'</b>'+(was===next?'<span>'+was+'</span>':'<em>'+was+' &nbsp; &gt; &nbsp; '+next+'</em>')+
    '<strong class="'+(cap>old?'higher':'')+('">'+Words.html('CAP')+' ')+cap+'</strong></div>').join('')+'</div>'+
   helper(Words.t('Online XP \u00a0 / \u00a0 Hit +2 \u00a0 Catch +3 \u00a0 Rescue +5 \u00a0 Out +2 \u00a0 / \u00a0 Up to 20'))
 }
 const [,quote,,,gold,,gems,fast]=level
 const comparison=i=>{
  const [,name,was,next]=data[i]
  const text=name.split(' ').pop().replace('RESET',name.split(' ')[0])+' &nbsp; '+(full?next:was+' &gt; '+next)
  return editing?'<span>'+text+'</span>':button('focusStat',i,text)
 }
 const body=progress+helper(full?Words.t('Level 20 reached. Train any open slots in Stats.'):Words.t('Practice +5 XP \u00a0 / \u00a0 World Tour +15 \u00a0 / \u00a0 Online +20 to 50'))+
  '<div class="xpGoal"><strong>'+(full?'MAX':Words.t('LV ')+target)+' &nbsp; / &nbsp; '+cap(growth)+'</strong><div>'+
   comparison(first)+comparison(second)+'</div><small>'+show+'</small></div>'+
  (full?(editing?'':primary('switch','attributes',Words.t('TRAIN ATTRIBUTES'))):helper(Words.t('Play as ')+heroes[who]+Words.t(' to level up automatically, or skip ')+(b.xpTarget-b.xp)+Words.t(' XP'))+
   '<div class="xpOptions">'+button('level',quote,Words.t('LV ')+target+Words.t(' NOW ')+priceTag(gold),false,false,b.coins<gold?'poor':'gold')+
    button('fastLevel',fast,Words.t('LV ')+target+Words.t(' NOW ')+priceTag(gems,true),false,false,b.gems<gems?'poor':'gem')+'</div>')
 if(editing)return body+helper(Words.t('Online bonuses \u00a0 / \u00a0 Win +10 XP \u00a0 / \u00a0 Plays up to +20'))+
  helper(Words.t('Level changes are saved separately from your outfit.'))
 return body+'<div class="xpTraining">'+[active,guard].map(([cmd,id,name,help,cost,max])=>button(cmd,id,
   '<span>'+(id?Words.t('CATCH'):Words.t('ABILITY'))+' &nbsp; '+name.split(' ').pop()+'<small>'+(id?Words.t('Window +6 ms'):name.split('  ')[0]+' '+help)+'</small></span>'+(max?'MAX':priceTag(cost)),false,max)).join('')+
  '</div>'+helper(Words.t('Gold trains abilities and catch timing separately. Ranked uses equal power.'))
}
function gearSheet(b){
 let text=selectors([['attributes',Words.t('STATS')],['level',Words.t('LEVEL')],['ability',Words.t('ABILITIES')],['paths',Words.t('PATHS')],['style',Words.t('STYLE')],['mastery',Words.t('MASTERY')],['look',Words.t('LOOK')]],subtab)
 const rows=catalog(subtab)
 if(subtab==='attributes'){
  text+=statsPanel(b,rows)
 }else if(subtab==='ability'){
  const n=chosenSkill>=0?chosenSkill:b.move
  const [index,label,rule,owned,wear,price,variation]=rows[n]
  const unlock=owned?Words.t('EQUIP'):b.picks?Words.t('USE FREE PICK'):Words.t('UNLOCK ')+priceTag(price,true)
  const rowsTrain=catalog('training'),ult=rowsTrain[7]
  text+='<div class="moves">'+rows.map(([i,name,,has,on,cost])=>button('pickMove',i,symbol(name)+'<strong>'+name+'</strong><span>'+(on?Words.t('ON'):has?Words.t('READY'):b.picks?Words.t('FREE'):symbol('diamond')+cost)+'</span>',n===i,false,on?'wearing':'')).join('')+'</div>'
  text+='<div class="moveInfo">'+button('watchStat',2,Words.t('DEMO'),false,false,'showMove')+'<strong>'+heroes[hero]+'   /   '+label+'</strong><p>'+rule+'</p><small>'+rowsTrain[index][5]+'</small></div>'+
   (owned?strip(button('ability',index,wear?Words.t('EQUIPPED'):Words.t('EQUIP'),wear,wear)+drillButton(hero,index)):primary('ability',index,unlock))+
   '<div class="ultDrill"><span>'+ult[1]+' &nbsp; / &nbsp; '+ult[5]+'</span>'+drillButton(hero,7)+'</div>'
 }else if(subtab==='paths'){
  text+=pathSheet(b,rows)
 }else if(subtab==='level'){
  text+=xpPanel(b,rows)
 }else if(subtab==='style'){
  const path=catalog('level')[3][1]
  text+=grid(rows.map(([i,name,help,can,on,need])=>button('style',i,'<span>'+name+'<small>'+(i===0?Words.t('Use base stats'):help)+'</small></span><b>'+(on?Words.t('ON'):can?Words.t('USE'):Words.t('LV ')+need)+'</b>',on,!can,'upgrade')))
  text+=button('switch','paths',Words.t('PATHS   /   ')+[Words.t('DASH RESET'),Words.t('BALANCED'),Words.t('POWER')][path],false,false,'wide')+
   button('variant',1-b.variant,Words.t('LV 12   /   ')+cap(catalog('ability')[b.move][6])+(b.variant?Words.t('    ON'):''),b.variant===1,b.level<12,'wide')
 }else if(subtab==='mastery'){
  text+=taskRows(rows)
 }else{
  const keys=[['skin',Words.t('SKINS')],['gear',Words.t('GEAR')],['trail',Words.t('TRAILS')]]
  if(!live.active)keys.push(['boss',Words.t('RIVALS')])
  text+=lookTabs(lookMode,keys)+clothesList(lookMode,rows)
 }
 return text
}
function taskRows(rows){
 return '<div class="taskList">'+rows.map(([i,name,n,total,gift])=>'<div><strong>'+safe(name)+'</strong><b>'+n+' / '+total+'</b><span>'+safe(gift)+'</span>'+tinyBar(n,total)+'</div>').join('')+'</div>'
}
const jerseyColors=['','','','#b994ff','#ffbe48','#62e6ff','#bc9bff','#69ede4','#ff947e','#ffca41','#65faff','#ff7035','#9374ff','#ff75b4']
const accessoryColors=['','#7effcd','#aaeaff','#ffdf57','#ddbdff']
const insignia=[
 '',
 '<path d="M5 19Q6 10 24 10t19 9v7H5z"/><path d="M5 25h38q-3 9-17 11-10 2-21-11" fill="#101937" stroke="currentColor" stroke-width="3"/><path fill="#fff" d="M10 17h18v3H10z"/>',
 '<path d="M8 28V21a16 16 0 0132 0v7" fill="none" stroke="currentColor" stroke-width="5"/><rect x="3" y="21" width="12" height="20" rx="5"/><rect x="33" y="21" width="12" height="20" rx="5"/><path d="M7 26v8m30-8v8" stroke="#fff" stroke-width="3"/>',
 '<path d="M24 2l6 15 16 2-12 11 3 15-13-8-14 8 3-15L1 19l17-2z"/><path fill="#fff7c0" d="M24 2v24L1 19l17-2Zm0 24 22-7-12 11 3 15Z"/>',
 '<path d="M22 21Q11 19 1 8q-1 11 9 17l-6-1q3 7 11 9h-4l11 7Zm4 0Q37 19 47 8q1 11-9 17l6-1q-3 7-11 9h4l-11 7Z"/><path d="m8 19 10 7m22-7-10 7" stroke="#fff" stroke-width="3"/>'
]
function inventoryArt(type,idx,gems){
 if(!type)return symbol(gems?'coin':'diamond')
 const tint=type===8?traces[idx]:type===9?accessoryColors[idx]:jerseyColors[idx]
 let drawing
 if(type===9)drawing=insignia[idx]
 else if(type===8)drawing='<path d="M38 18Q14 17 0 43q5-24 34-36Z"/><path d="M29 26Q18 24 8 42q5-17 21-20Z" opacity=".6"/><circle cx="34" cy="15" r="11" stroke="#152349" stroke-width="3"/><path d="M28 11q4-5 9-2" stroke="#fff" stroke-width="3" fill="none"/>'
 else drawing='<path d="m4 12 12-7q8 9 16 0l12 7 3 11-9 3-2-6v23H12V20l-2 6-9-3Z"/><path d="M15 6q9 15 18 0M12 39h24" fill="none" stroke="#fff" stroke-width="3"/>'+
  (idx%3===0?'<path d="m12 18 12 7 12-7v7L24 32l-12-7Z" fill="#26255c"/>':idx%3===1?'<path d="M12 30 36 16v7L12 37Z" fill="#204978"/>':'<path d="M18 15h5v22h-5zm9 0h3v22h-3z" fill="#3f3564"/>')
 return '<svg aria-hidden="true" viewBox="0 0 48 48" style="color:'+tint+'" fill="currentColor">'+drawing+'</svg>'
}
function rankSheet(b){
 const online=live.active
 const data=online?live.leaders.slice(0,15).map(({name,trophies},i)=>[i+1,name,trophies]):
  catalog('ranking').sort((a,b)=>a[0]-b[0])
 const rows=data.map(([place,name,cups])=>{
  const mine=online?name===live.account.name:name===playerName()||name==='Player'
  return '<li'+(mine?' class="mine"':'')+'><strong>'+place+'</strong>'+rankFor(cups).art+
   '<span>'+safe(!online&&name==='Player'?playerName():name)+'</span><b>'+symbol('trophy')+cups+'</b></li>'
 }).join('')
 return heading(online?Words.t('TOP 15'):Words.t('PRACTICE'),online?Words.t('SEASON ')+live.account.season:Words.t('LEADERS'))+
  (rows?'<ol class="ladder">'+rows+'</ol>':helper(Words.t('Win a ranked match to join the leaderboard.')))+
  helper(safe(b.tier)+'   /   '+b.cups+Words.t(' trophies   /   Season best   ')+b.best)+
  (online&&live.account.seasonEnd?helper(Words.t('Ends ')+new Date(live.account.seasonEnd).toISOString().slice(0,10)+Words.t(' UTC   /   Reset to ')+live.account.resetScore+
    (live.account.ranked?Words.t('   /   Peak reward   ')+live.account.seasonGold+Words.t(' gold + ')+live.account.seasonGems+' diamonds':Words.t('   /   Play Ranked to earn rewards'))):'')+
  button('goto','profile',Words.t('MY PROFILE'),false,false,'wide')
}
function ultLabSheet(){
 const rows=heroes.map((name,i)=>{
  const [ult]=catalog('attributes',i,0,false)[0]
  const selected=(ultLab.code>>(2*i))&3
  return '<div class="ultRow" role="group" aria-label="'+name+' takedowns or catches to charge">'+
    '<strong style="color:'+colors[i]+'">'+name+'</strong><span>'+safe(ult)+'</span>'+
    [1,2,3].map(n=>button('ultCost',i*4+n,n,selected===n)).join('')+'</div>'
 }).join('')
 return ('<div class="ultEditor"><div><b>'+Words.html('TAKEDOWNS OR CATCHES')+'</b>')+
  button('ultToggle',0,ultLab.active?Words.t('TESTING ON'):Words.t('TESTING OFF'),ultLab.active)+'</div>'+
  rows+helper(Words.t('Practice and private matches only. Match settings with friends. No rewards.'))+
  strip(button('ultReset',0,Words.t('RESET DEFAULTS'))+primary('ultDone',0,Words.t('DONE')))+'</div>'
}
function settingsSheet(){
 if(ultLab.open)return ultLabSheet()
 return heading(Words.t('CONTROL'),Words.t('ROOM'))+
  ('<label>'+Words.html('AIM')+'<input type="range" id="gain" min="50" max="150" step="5" value="')+aimGain()+'"><output id="pct">'+aimGain()+'%</output></label>'+
  strip(['floating','fixed'].map(n=>button('stickMode',n,cap(n),(localStorage.stick||'floating')===n)).join(''))+
  '<div class="settingGrid">'+[['music',Words.t('MUSIC')],['sound',Words.t('SOUND')],['voice',Words.t('VOICE')],['lab',Words.t('AIM LAB')],['rumble',Words.t('HAPTICS')],['reduceFlashes',Words.t('REDUCE FLASHES')]].map(([k,v])=>{
   const on=k==='lab'||k==='reduceFlashes'?localStorage[k]==='yes':localStorage[k]!=='no'
   return button('toggle',k,symbol(k)+'<span>'+v+'<small>'+(on?Words.t('ON'):Words.t('OFF'))+'</small></span>',on)
  }).join('')+'</div>'+
  helper(Words.t('Swipe on open court on the right to dash. Press Shift on a keyboard.'))+
  strip(button('pads',0,Words.t('EDIT CONTROLS'))+button('tutorial',0,Words.t('TUTORIAL'))+button('goto','guide',Words.t('ALL LESSONS')))+
  (ultLab.unlocked?strip(button('ultOpen',0,ultLab.active?Words.t('ULT LAB   /   TESTING ON'):Words.t('ULT LAB   /   TESTING OFF'),ultLab.active)):'')
}
let selectedSeason=-1,passPage=-1,seasonTrack=-1,prestigeHero=-1
function passSheet(){
 const [[s,name,range,period,active,level,xp,paid,price,event,goal,venue,look,ball,tail,track,tint],...list]=catalog('pass',hero,selectedSeason)
 selectedSeason=s;seasonTrack=track
 if(passPage<0)passPage=Math.min(19,Math.floor(level/5))
 const rewards=catalog('passRewards',hero,s*100+passPage*5)
 const lane=plus=>'<strong>'+(plus?Words.t('PREMIUM'):Words.t('FREE'))+'</strong>'+rewards.map(([n,free,bonus])=>{
  const earned=n<=level&&(!plus||paid),label=plus?bonus:free
  const icon=earned?'&#10003;':label.includes('Gold')?symbol('coin'):label.includes('diamond')?symbol('diamond'):label.includes('bag')?symbol('bag'):'&#9733;'
  return '<span class="'+(earned?'earned':'')+'"><i>'+icon+'</i>'+safe(earned?label:label.replace(/ (Gold|diamonds?)$/,''))+'</span>'
 }).join('')
 return '<section class="seasonDesk" style="--tone:'+rgb(tint)+'">'+
  strip(list.map(([i,title])=>button('season',i,title,i===s)).join(''))+
  '<div class="passLine"><b>S'+(s+1)+' / '+cap(name)+'</b><span>'+range+' / '+period+'</span></div>'+
  ('<div class="passLine"><b>'+Words.html('LV')+' ')+level+' / 100</b>'+tinyBar(level===100?100:xp,100)+'<span>'+(level===100?Words.t('COMPLETE'):xp+Words.t(' / 100 XP'))+'</span></div>'+
  '<p><b>'+event+(' '+Words.html('+30 XP')+'</b> &nbsp; ')+goal+Words.t(' on ')+venue+'</p>'+
  '<div class="passLanes"><b></b>'+rewards.map(([n])=>('<b>'+Words.html('LV')+' ')+n+'</b>').join('')+lane(false)+lane(true)+'</div>'+
  strip(button('seasonPage',-1,Words.t('&lt; PREV'))+button('seasonPage',0,passPage===19?Words.t('MY LEVEL'):Words.t('LEVEL 100'))+button('seasonPage',1,Words.t('NEXT &gt;')))+
  ('<p><b>'+Words.html('Legendary /')+' ')+look+'</b> &nbsp; '+ball+Words.t(' ball + ')+tail+(' '+Words.html('+ entrance')+'</p>')+
  ('<div class="passLine"><span>'+Words.html('Play +25 XP / Win +15 XP')+'<br>'+Words.html('Rewards auto-claimed')+'</span>')+
   (paid?('<b>'+Words.html('PREMIUM ACTIVE')+'</b>'):active?button('ballPass',s,Words.t('PREMIUM ')+priceTag(price,true),false,false,'primary'):'')+'</div></section>'
}
function prestigeSheet(){
 const rows=catalog('prestige'),[id,name,lv,rank,wins,total]=rows[prestigeHero<0?hero:prestigeHero]
 return '<section class="seasonDesk prestigeDesk"><div class="chooseSeven">'+rows.map(([i,title,,p])=>
  button('prestigeHero',i,'<span class="headshot" data-portrait="'+i+'"></span>'+title+'<small>P'+p+'</small>',id===i)).join('')+
  '</div><div class="passLine"><b>'+name+Words.t(' / LV ')+lv+('</b><b>'+Words.html('PRESTIGE')+' ')+rank+(' '+Words.html('OF 10')+'</b></div>')+
  tinyBar(rank*20+wins,200)+helper(lv<20?Words.t('Reach hero level 20, then win 20 matches per rank.'):rank===10?Words.t('Prestige complete'):wins+Words.t(' / 20 wins to Prestige ')+(rank+1))+
  '<div class="passSteps">'+[[1,Words.t('Apex kit')],[3,Words.t('Lucky star')],[5,Words.t('Gold trim')],[7,Words.t('Wings')],[10,Words.t('Prism trim')]].map(([step,label])=>
   '<span class="'+(rank>=step?'earned':'')+'"><b>P'+step+'</b>'+label+'</span>').join('')+'</div>'+
  helper(Words.t('Cosmetics only / Fireball ')+playerBook(id).heroHits+Words.t(' of 500 hits / Streak trail 3+ wins / Victory spin 10,000 games'))+
  ('<p>'+Words.html('Legendary skins evolve at 25 and 100 hero wins.')+' <b>')+name+' / '+total+' wins</b></p></section>'
}
function goalsSheet(){
 const tabs=selectors([['goals',Words.t('DAILY & WEEKLY')],['achievements',Words.t('ACHIEVEMENTS')],['pass',Words.t('BALL PASS')],['prestige',Words.t('PRESTIGE')]],goalsMode)
 if(goalsMode==='pass')return tabs+passSheet()
 if(goalsMode==='prestige')return tabs+prestigeSheet()
 return tabs+
  (goalsMode==='goals'?'<div class="taskList">'+catalog('goals').map(([i,name,n,total,gift])=>
   '<div><strong><i>'+(i<4?Words.t('DAY'):Words.t('WEEK'))+'</i>'+safe(name)+'</strong><b>'+n+'/'+total+'</b><span>'+safe(gift)+'</span>'+tinyBar(n,total)+'</div>').join('')+'</div>':
   '<div class="achList">'+catalog('achievements').map(([,name,n,total,detail])=>'<div><strong>'+name+'</strong><b>'+n+'/'+total+'</b><small>'+detail+'</small>'+tinyBar(n,total)+'</div>').join('')+'</div>')+
  helper(goalsMode==='goals'?Words.t('Open bags beside Locker Room. Mission rewards do not count toward the win limit.'):Words.t('Finish games to earn Gold, diamonds, portraits and lobby themes. Legends unlock bonus bags.'))
}
function switchAccount(use){
 if(use&&(!accountAllowed()||live.familyId))return
 if(live.queue||working||zipBusy)return
 roomTrail.length=0;allModes=false
 if(live.active===use&&view==='setup'&&tab==='match'&&(!use||live.account?.inventory))return
 if(live.active&&!use)kind=casualEvent
 else if(!live.active&&use){const p=picks();casualEvent=kind===p.rotation||kind===p.favorite||kind===playground||kind===deathmatch||kind===lastChance?kind:0;live.kind='casual'}
 live.active=use;chosenSkill=-1;rankStyle=0;tab='match';lookMode='skin';subtab='ability';live.error=''
 if(view==='setup')entryPage='match'
 if(use){initLive();ensureLocker()}
 openSheet(tab)
}
function openSheet(page=tab){
 if(view!=='setup')return
 if(live.familyId){
  if(page==='team')return
  live.active=['kit','profile','store','bag','missions','fit','characters'].includes(page)
 }
 if(heroLesson&&(live.queue||page!==tab||live.active&&!live.account?.inventory))closeLesson()
 if(showcase&&(live.queue||page!==tab||live.active&&!live.account?.inventory))hideGallery()
 if(live.queue)page='match'
 if(live.active&&!live.account?.inventory&&page!=='settings'&&page!=='guide')page='match'
 const old=tab
 if(page!=='settings'){ultLab.open=false;ultLab.taps=0}
 $('#setup').classList.toggle('ultPage',ultLab.open)
 if(page==='match'&&!live.queue) courtForMode(live.active?live.kind==='casual'?casualEvent:0:kind)
 if(old!==page){previewLevel=0;roomEpoch++;allModes=page==='match'&&directModes&&!live.active;trialFrame=-1;$('#tip').textContent='';if(page==='store')resetMarket()}
 tab=page
 updateWallet()
 const b=bookData,empty=live.active&&!live.account?.inventory,sheet=$('#sheet')
 $('#setup').classList.toggle('quick',page==='match'&&!empty&&!live.queue)
 $('#setup').classList.toggle('searching',!!live.queue)
 $('#setup').classList.toggle('rankSearch',!!live.queue?.ranked)
 $('#setup').classList.toggle('inLobby',page==='team')
 $('#teamCourt').hidden=page!=='team'
 $('#wallet').inert=page==='team'
 if(page!=='team')$('#teamCourt').replaceChildren()
 $('#setup').classList.toggle('leaderboard',page==='leaders')
 $('#setup').classList.toggle('playerPage',page==='profile')
 $('#setup').classList.toggle('lockerPage',page==='kit')
 $('#setup').classList.toggle('fitPage',page==='fit')
 if(emoteStudio&&page!=='kit')exitEmotes()
 if(page==='kit')lockerControls(b,empty)
 $('#setup').classList.toggle('marketPage',page==='store')
 $('#setup').classList.toggle('focusPage',page!=='match')
 const title=({team:Words.t('LOBBY'),kit:Words.t('LOCKER ROOM'),fit:Words.t('EDIT HERO'),characters:Words.t('CHARACTERS'),tour:Words.t('WORLD TOUR'),settings:ultLab.open?Words.t('ULT LAB'):Words.t('SETTINGS'),missions:Words.t('MISSIONS'),profile:Words.t('MY PROFILE'),store:Words.t('SHOP'),leaders:Words.t('LEADERBOARD'),bag:Words.t('SPORT BAG'),guide:Words.t('HOW TO PLAY')})[page]
 $('#editHero').hidden=page!=='kit'
 $('#screenTitle').hidden=!title
 $('#screenTitle').innerHTML=title?title+(['kit','store','profile','bag'].includes(page)?'<small>'+(live.active?Words.t('ONLINE'):Words.t('PRACTICE'))+'</small>':''):''
 $('#back').textContent=Words.t('BACK')
 const online=live.active||guestMode()&&page==='match'
 $('#soloMode').setAttribute('aria-pressed',!online)
 $('#liveMode').setAttribute('aria-pressed',online)
 for(const btn of all('#sections button')){
  btn.setAttribute('aria-pressed',btn.dataset.page===page)
  btn.disabled=empty||!!live.queue
 }
 for(const btn of all('#setup .prev,#setup .next,#prefs,#soloMode,#liveMode'))btn.disabled=!!live.queue
 if(page==='tour'||page==='fit'&&fit?.back==='tour')for(const btn of all('#setup .prev,#setup .next'))btn.disabled=true
 $('#sections [data-page=tour]').hidden=live.active
 if(page==='team'){sheet.replaceChildren();sheet.dataset.page=page;draft.open();return}
 $('#openKit').disabled=$('#characterName').disabled=empty||!!live.queue
 const panels={fit:fitSheet,match:matchSheet,kit:gearSheet,tour:tourSheet,settings:settingsSheet,missions:goalsSheet,profile:profileSheet,
   store:storeSheet,leaders:rankSheet,bag:bagSheet,guide:guideSheet,characters:characterSheet}
 sheet.innerHTML=panels[page](b)
 if(!['profile','match'].includes(page))moneyWords(sheet)
 else sheet.querySelectorAll('.helper,.priceTag,.bagChance').forEach(moneyWords)
 sheet.dataset.page=page
 if(page==='missions'||old==='missions')music()
 if(old!==tab){sheet.scrollTop=0;if(page!=='profile'&&page!=='store')sheet.animate?.([{opacity:.32,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:reduced.matches?0:150})}
 if($('#login'))$('#login').onsubmit=signIn
 for(const [key,value] of Object.entries({court,rankStyle,world:page==='tour'?tourRoute()[0][0]:0})){
  const node=$('#'+key);if(node)node.value=value
 }
 if($('#connection')){$('#connection').textContent=onlineNote();$('#connection').classList.toggle('online',fresh())}
 if($('#find'))$('#find').disabled=matchUnavailable()
 if(page==='profile'||page==='characters'||page==='fit'||page==='store'||page==='missions'&&goalsMode==='prestige'||page==='match'&&guestMode())mountPortraits()
 if(page==='bag')bindZip()
 if(page==='guide')bindGuide()
 if(!live.active)saveLocal()
}
function lockerControls(b,empty){
 const list=$('#lockerPicks'),pack=$('#lockerBag')
 syncEmoteButton(empty)
 if(!list.childElementCount){
  list.innerHTML=heroes.map((name,id)=>'<button aria-label="'+name+'" data-pick="'+id+'"><span class="headshot" data-portrait="'+id+'"></span></button>').join('')
  list.onclick=e=>{
   const el=e.target.closest('button[data-pick]')
   if(!el||el.disabled||+el.dataset.pick===hero)return
   choose(+el.dataset.pick-hero)
   $('#sheet').scrollTop=0
  }
  pack.prepend($('#miniBag svg').cloneNode(true))
  pack.onclick=()=>navigate(pack.classList.contains('empty')?'missions':'bag')
 }
 for(const btn of list.children){
  btn.setAttribute('aria-pressed',+btn.dataset.pick===hero)
  btn.disabled=empty
 }
 mountPortraits(list)
 const bags=b.bags+Number(b.pending)
 pack.disabled=empty
 pack.classList.toggle('empty',!bags)
 pack.querySelector('strong').textContent=bags?bags>999?'999+':bags:''
 pack.setAttribute('aria-label',bags?'Open Sport Bag, '+bags+' available':'No Sport Bags. View missions.')
 if(!courts[court])previewCourt()
}
function navigate(page){
 if(working||live.queue||zipBusy)return
 if(live.active&&!live.account?.inventory&&!['settings','guide','match'].includes(page))return
 fx(14)
 if(page!==tab){
  const i=roomTrail.indexOf(page)
  if(page===entryPage)roomTrail.length=0
  else if(i>=0)roomTrail.length=i
  else if(tab!=='fit')roomTrail.push(tab)
 }
 if(page==='kit'){subtab='attributes';chosenSkill=-1}
 if(page==='profile')profileTab='achievements'
 if(page==='tour'){
  const max=playerBook().stage
  tourStage=max
 }
 openSheet(page)
}
async function changeBook(command,id,callback,person=hero){
 if(working)return false
 working=true;$('#setup').classList.add('saving')
 try{
  // Only device-local World Tour rivals remain in a linked Practice queue.
  const rival=command==='receipt'&&catalog('award')[0]?.[1]===12
  if(!live.active&&practiceOwner&&command!=='boss'&&!rival)throw Error('Open the connected Locker Room to make changes.')
  const wasLive=live.active,session=live.generation
  const ok=wasLive?await liveAction(command,id,person,()=>{
   $('#setup').classList.remove('saving')
   updateWallet();openSheet()
  }):operate(command,person,id)
  if(wasLive&&(session!==live.generation||!live.active))return false
  if(!ok)throw Error('Check your balance, ownership and level.')
  if(!wasLive)saveLocal()
  updateWallet()
  if(callback)callback()
  else{fx(15);openSheet()}
  return true
 }catch(e){
  tip(e.message);if(view==='setup'&&$('#reward').hidden)openSheet()
  return false
 }finally{working=false;$('#setup').classList.remove('saving');queueMicrotask(showInvitation)}
}
function guideSheet(){
 return heading(Words.t('HOW TO'),Words.t('PLAY'))+
  ('<div class="guidePage"><select id="drill" aria-label="'+Words.html('Start at lesson')+'">')+drillList().split('|').map((name,i)=>option(i,(i+1)+'   /   '+name)).join('')+'</select>'+
  ('<button class="accent" id="startDrill">'+Words.html('PRACTICE ON COURT')+'</button></div>')
}
function bindGuide(){
 $('#startDrill').onclick=()=>teach(+$('#drill').value)
}
function roomEvents(){
 $('#prefs').innerHTML=symbol('prefs');$('#prefs').onclick=()=>navigate('settings')
 function quickMode(online){
  directModes=false;returnGuest=false
  if(!accountAllowed()){
   if(!ageBand||live.queue||working||zipBusy||awardActive||tab!=='match')return
   guestOnline=online;live.error='';allModes=false;return openSheet('match')
  }
  if(working||live.queue||zipBusy||awardActive||tab!=='match'||online===live.active)return
  const selected=live.active?live.kind==='casual'?casualEvent:0:kind
  hall.practice=!online;hall.pending=hall.friendsFromHome=false
  live.kind='casual'
  switchAccount(online)
  const offer=picks()
  if(online)casualEvent=(selected===offer.rotation||selected===offer.favorite||(selected===playground||selected===deathmatch||selected===lastChance)&&hall.edition>=94)&&offersEvents()?selected:0
  else kind=selected
  openSheet('match')
 }
 $('#soloMode').onclick=()=>quickMode(false)
 $('#liveMode').onclick=()=>quickMode(true)
 $('#back').onclick=roomBack
 $('#screenTitle').onclick=()=>{
  if(tab!=='settings'||working||ultLab.open)return
  const t=performance.now()
  if(t-ultLab.last>900)ultLab.taps=0
  ultLab.last=t
  if(++ultLab.taps===5){
   ultLab.taps=0;ultLab.open=ultLab.unlocked=true;localStorage.ultLab='yes'
   fx(15);openSheet();$('#sheet').scrollTop=0
  }
 }
 $('#openKit').onclick=()=>navigate(tab==='kit'?'characters':'kit')
 $('#passiveDemo').onclick=()=>{
  if(tab==='fit')return fitLesson(2)
  const h=tab==='tour'?tourRoute()[0][2]:hero,b=playerBook(h)
  playLesson(2,h,b.move,b.skin,b.gear,b.level)
 }
 $('#editHero').onclick=$('#characterName').onclick=startFit
 $('#lockerLevel').onclick=$('#editLevel').onclick=toggleGrowth
 $('#trophy').onclick=()=>navigate('leaders');$('#coin').onclick=()=>navigate('store');$('#diamond').onclick=()=>navigate('store')
 $('.character .prev').onclick=()=>choose(-1);$('.character .next').onclick=()=>choose(1)
 $('#sections').onclick=e=>{const el=e.target.closest('[data-page]');if(el)navigate(el.dataset.page)}
 $('#sheet').oninput=e=>{
  const el=e.target
  if(el.id==='group')live.group=el.value=el.value.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g,'')
  if(el.id==='gain'){$('#pct').textContent=el.value+'%';localStorage.aim=el.value}
  if(el.id==='nickname'){el.value=el.value.replace(/[^A-Za-z0-9_-]/g,'');localStorage.nick=el.value}
 }
 $('#sheet').onchange=e=>{
  const el=e.target,id=el.id,v=el.value
  if(id==='court'){
   court=+v;choose(0);return
  }else if(id==='world'){
   const [route,...venues]=tourRoute(),start=venues[+v][0]
   tourStage=start+clamp(route[6]-start,0,14)
  }
  else if(id==='rankStyle')rankStyle=+v
  else return
  fx(14);openSheet()
 }
 $('#sheet').onclick=async e=>{
  const node=e.target.closest('[data-do]')
  if(!node||node.disabled||working||zipBusy)return
  const cmd=node.dataset.do,key=node.dataset.id,id=+key
  if(turn.open)return
  if(!['open','cancel','connect'].includes(cmd))fx(14)
  switch(cmd){
   case 'season':selectedSeason=id;passPage=-1;break
   case 'seasonPage':passPage=id===0?(passPage===19?-1:19):(passPage+20+id)%20;break
   case 'prestigeHero':prestigeHero=id;break
   case 'ballPass':{
    const [[s,name,,,active,level,,paid,price]]=catalog('pass',hero,id),account=live.active
    if(!active||paid||s!==id)return openSheet()
    if(bookData.gems<price)return tip(Words.t('Need ')+(price-bookData.gems)+Words.t(' more diamonds.'))
    if(!await spend(name+Words.t(' / Premium'),Words.t('Unlock the second track for this season only, including all rewards through level ')+level+'?',Words.t('UNLOCK'),price,true))return
    if(account!==live.active||tab!=='missions'||id!==selectedSeason||goalsMode!=='pass')return
    return changeBook('ballPass',s,()=>{openSheet();fx(15);tip(Words.t('Premium rewards added'))})
   }
   case 'quickFit':return startFit()
   case 'quickStyle':navigate('kit');subtab='style';return openSheet()
   case 'lastMatch':return openArchive()
   case 'changeCourt':{
    do{court=(court+id+courses.length)%courses.length}while(court===5)
    return choose(0)
   }
   case 'showBuild':{
    const rows=catalog('builds',fit.id),[slot,...codes]=rows[0]
    fit.build={rows,slot,codes};break
   }
   case 'preset':fit.build.slot=id;break
   case 'pickTrait':{
    const {codes,slot}=fit.build,r=Math.floor(id/10),stride=r?7*3**(r-1):1
    codes[slot]+=(id%10-Math.floor(codes[slot]/stride)%(r?3:7))*stride;break
   }
   case 'applyBuild':
    localStorage.ballOutBuilds=equipBuild(fit.id,fit.build.slot,...fit.build.codes)
    fit.build=null;break
   case 'fitHero':return pickFit(id)
   case 'fitMove':
    if(fit.inspect===id)return fitLesson(0)
    fit.inspect=id
    if(catalog('ability',fit.id)[id][3])fit.move=id
    break
   case 'fitLesson':return fitLesson(id)
   case 'gallery':return openGallery(tab==='fit')
   case 'editBack':return toggleGrowth()
   case 'fitCancel':return cancelFit()
   case 'fitDone':return saveFit()
   case 'goto':return navigate(key)
   case 'character':return choose(id-hero)
   case 'confirmHero':return roomBack()
   case 'event':directModes=false;chooseMode(id);break
   case 'bots':localStorage.botDifficulty=(offlineDifficulty()+1)%4;break
   case 'rankTeam':localStorage.rankedTeam=id;break
   case 'team':localStorage.size=id;break
   case 'library':directModes=false;allModes=!!id;break
   case 'play':return begin(id===1)
   case 'guestHero':hero=id;return choose(0)
   case 'guest':return findGuest()
   case 'find':return findMatch()
   case 'createParty':return navigate('team')
   case 'joinCode':return hall.room?navigate('team'):playerEntry(true)
   case 'google':return googleLogin()
   case 'friends':return openFriends()
   case 'tutorial':return teach()
   case 'peek':{
    const p=$('#login input[name=password]')
    p.type=p.type==='password'?'text':'password';node.textContent=p.type==='password'?Words.t('SHOW'):Words.t('HIDE');return
   }
   case 'connect':return switchAccount(true)
   case 'code':live.group=roomKey();break
   case 'entry':return choosePlayer(false)
   case 'personalize':return editIdentity()
   case 'logout':{
    if(live.busy||live.queue)return
    if(await ask(Words.t('Switch account?'), Words.t('Your progress stays with this account.'), Words.t('SWITCH ACCOUNT'))){
     try{await signOut();choosePlayer(true)}catch{tip(Words.t('Could not sign out. Try again.'))}
    }
    return
   }
   case 'cancel':leaveQueue();break
   case 'switch':
    if(tab==='match'){live.kind=key;if(live.kind!=='casual')casualEvent=0;if(live.kind==='private'&&!live.group)live.group=roomKey()}
    if(tab==='kit'){subtab=key;previewLevel=0}
    if(tab==='store')browseMarket(key,marketHero)
    if(tab==='missions'){
     goalsMode=key
     if(key==='pass')selectedSeason=passPage=-1
     if(key==='prestige')prestigeHero=hero
    }
    break
   case 'stage':tourStage=id;frontTime=0;break
   case 'pickMove':chosenSkill=id;break
   case 'editName':return playerEntry(false)
   case 'profileTab':profileTab=key;trialFrame=-1;return openSheet('profile')
   case 'pinSlot':return selectPinSlot(id)
   case 'medal':{
    const selected=$('.rareShowcase [aria-pressed=true]')
    if(selected)return saveMedalPin(+selected.dataset.id,id)
    const [,name,n,total,goal]=catalog('achievements')[id]
    if(id<8&&n>=total&&bookData.title!==name)await changeBook('title',id+1)
    if($('#medalNote'))$('#medalNote').textContent=goal+'  ('+n+' / '+total+')'
    return
   }
   case 'previewFrame':trialFrame=id;return openSheet('profile')
   case 'rival':{
    if(live.active||id<0||id>=courses.length||!courses[id])return
    const h=courses[id][5],target=bookData.boss===id?-1:id
    if(!catalog('courses')[id][6])return tip(Words.t('Beat this rival in World Tour to unlock them.'))
    return changeBook('boss',target,()=>{
     if(target!==-1){hero=h;localStorage.hero=h}
     openSheet('profile')
    },h)
   }
   case 'looks':
    if(key==='frame'||key==='title'){trialFrame=-1;profileTab=key;return openSheet('profile')}
    lookMode=key;subtab='look';return openSheet('kit')
   case 'path':{
    if(id>2){
     const row=catalog('paths').find(r=>r[5]===id)
     if(!row||row[2]>=row[4])return
     const who=hero,purchase=await upgradeCommand('path',row[6],who,cap(row[1]))
     if(!purchase||hero!==who)return
     return changeBook(purchase,id)
    }
    return changeBook(cmd,id)
   }
   case 'ability':{
    const [,,,_own,,cost]=catalog('ability')[id]
    const label=heroes[hero]+' / '+skills[id]
    if(!_own&&!await (bookData.picks?ask(label,Words.t('Use one free pick for this ability?'),Words.t('UNLOCK')):spend(label,Words.t('Unlock and equip for ')+heroes[hero]+'?',Words.t('UNLOCK'),cost,true)))return
    return changeBook(cmd,id)
   }
   case 'focusStat':
    trainingHero=hero;trainingSlot=id;subtab='attributes';break
   case 'watchStat':{
    const ability=id===2&&chosenSkill>=0?chosenSkill:bookData.move
    return playLesson(id===2?0:id,hero,ability,gearPreview.skin,gearPreview.gear,bookData.level,!catalog('ability')[ability][3])
   }
   case 'raiseStat':{
    const who=hero,account=live.active
    const row=catalog('attributes',who)[trainingSlot+1]
    if(row[8]!==id||!row[5])return openSheet()
    const title=heroes[who]+' / '+row[11]
    const purchase=await upgradeCommand('train',row[7],hero,row[1])
    if(!purchase)return
    if(who!==hero||account!==live.active||tab!=='kit'||subtab!=='attributes')return
    return changeBook(purchase,id,()=>{
     fx(24);openSheet()
     $('#sheet .trainingSlots [aria-pressed=true]')?.classList.add('trained')
     tip(title+' +1')
    },who)
   }
   case 'previewLevel':previewLevel=clamp(id,0,20);break
   case 'level':case 'fastLevel':case 'train':{
    const editing=tab==='fit'&&fit?.leveling
    if(!editing&&tab!=='kit'||editing&&cmd==='train')return
    const who=editing?fit.id:hero,account=live.active,gems=cmd==='fastLevel',level=cmd!=='train'
    const actor=playerBook(who)
    const row=catalog('level',who)[level?0:1+id],cost=gems?row[6]:row[4]
    if(row[5]||level&&id!==(gems?row[7]:row[1]))return openSheet()
    const missing=cost-(gems?actor.gems:actor.coins)
    if(gems&&missing>0)return tip(Words.t('Need ')+missing+Words.t(' more diamonds.'))
    const lv=actor.level
    const text=level?Words.t('Complete ')+(actor.xpTarget-actor.xp)+Words.t(' XP now. ')+row[3]+'. You can also play to level up for free.':
      id===0?Words.t('Train ')+skills[actor.move]+Words.t(' for ')+heroes[who]+'. '+row[2].split('  ')[0]+' '+row[3]+'.':row[3]
    const purchase=gems?'level':await upgradeCommand(level?'level':'train',cost,who,row[2])
    if(!purchase||gems&&!await spend(heroes[who]+' / '+row[2],text,Words.t('LEVEL UP'),cost,true))return
    if(account!==live.active||(editing?tab!=='fit'||!fit.leveling||who!==fit.id:tab!=='kit'||who!==hero))return
    const fresh=playerBook(who)
    if(fresh.level!==lv||level&&fresh.xp!==actor.xp)return openSheet()
    return changeBook(purchase,!level&&id===0?catalog('training',who)[actor.move][4]:id,()=>{
     previewLevel=0;openSheet()
     if(level&&playerBook(who).level===lv+1&&celebrateHero(who))return
     fx(15)
     tip(heroes[who]+'   /   '+(level?Words.t('Level ')+(lv+1):id?Words.t('Catch window +6 ms'):Words.t('Ability trained')))
    },who)
   }
   case 'frame':{
    const row=catalog('look').find(r=>r[0]==='frame'&&r[1]===id)
    if(!row[3]&&!await spend(row[2],Words.t('Buy this frame?'),Words.t('BUY'),row[5]))return
    return changeBook(cmd,id)
   }
   case 'shopHero':browseMarket(shopMode,id);break
   case 'shopCard':{
    marketIndex=id;shopToken=''
    if(shopMode==='shelf'&&id===3){
     const deal=offerings()[3]
     if(!deal.owned){
      openSheet()
      return ask(Words.t('DAILY DEAL   /   ')+heroes[marketHero],deal.name+'   /   '+deal.cost+Words.t(' diamonds   /   Save 5 diamonds. ')+deal.detail,Words.t('TRY ON'))
     }
    }
    break
   }
   case 'dailyGift':{
    const row=catalog('shelfDay',marketHero)[0]
    if(shopMode!=='shelf'||row[3]||+key!==+row[5])return
    shopToken=''
    return changeBook('shelf',+key,()=>{fx(15);homeWallet();openSheet();tip(Words.t('Daily gift   /   +')+row[4]+' coins')},marketHero)
   }
   case 'refreshShop':{
    if(shopMode!=='shelf'||+key!==+catalog('shelfDay',marketHero)[0][1]){shopToken='';return openSheet()}
    if(shopToken!=='refresh-'+key){shopToken='refresh-'+key;return openSheet()}
    shopToken=''
    return changeBook('refresh',+key,()=>openSheet(),marketHero)
   }
   case 'buyItem':return buyListing(key)
   case 'drill':return trainMove(id)
   case 'openAll':return openBatch()
   case 'extraBag':return buyExtra()
   case 'open':return unzip()
   case 'odds':return showOdds()
   case 'ultCost':{
    const h=id>>2,n=id&3
    if(h<0||h>=heroes.length||!n)return
    ultLab.code=(ultLab.code&~(3<<(2*h)))|n<<(2*h)
    applyUltRules(true);break
   }
   case 'ultToggle':applyUltRules(!ultLab.active);break
   case 'ultReset':ultLab.code=tuneCosts(0);applyUltRules(false);break
   case 'ultDone':
   case 'ultOpen':ultLab.open=cmd==='ultOpen';$('#sheet').scrollTop=0;break
   case 'stickMode':localStorage.stick=key;break
   case 'toggle':
    if(key==='sound')$('#sound').click()
    else if(key==='music'){musicOn=!musicOn;localStorage.music=musicOn?'yes':'no';music()}
    else if(key==='reduceFlashes'){reduceFlashes=!reduceFlashes;localStorage.reduceFlashes=reduceFlashes?'yes':'no'}
    else if(key==='lab')localStorage.lab=localStorage.lab==='yes'?'no':'yes'
    else localStorage[key]=localStorage[key]==='no'?'yes':'no'
    break
   case 'pads':return editPads()
   default:return changeBook(cmd,id)
  }
  openSheet()
 }
}
