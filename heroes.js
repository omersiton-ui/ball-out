// HEROES: the left column, UPGRADE, LOADOUT, LOOK, MASTERY and the quick fitting.
// A fitting is a draft. Use the selected account's inventory, never the shop.
let fit=null
Object.assign(iconPaths,{
 plus:'<path d="M24 8v32M8 24h32"/>',
 run:'<path fill="currentColor" stroke="none" d="M4 12 18 10 26 22 42 27Q46 29 45 37H8Z"/><path d="M4 43h41M2 20h5M1 28h6"/>',
 steps:'<path d="M8 40V28h12V16h12V6"/><path d="m26 12 6-7 7 7M27 41l14-14"/>',
 clock:'<circle cx="24" cy="26" r="17"/><path d="M24 16v11l8 5M18 3h12"/>',
 play:'<path fill="currentColor" stroke="none" d="M12 6 40 24 12 42Z"/>',
 lock:'<path fill="currentColor" stroke="none" d="M8 21h32v23H8Z"/><path d="M15 21v-7a9 9 0 0 1 18 0v7"/>'
})
function cancelFit(){
 if(fit.quick){fit.quick='';return openSheet('fit')}
 if(fit.leveling)return toggleGrowth()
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
 Object.assign(fit,{id,skin:b.boss>=0&&courses[b.boss][5]===id?-1:b.skin})
 frontTime=0;openSheet('fit')
}
async function saveFit(){
 const {id,skin,back}=fit
 if(skin>=0&&!catalog('look',id).some(([cmd,i,,owned])=>cmd==='skin'&&i===skin&&owned))return
 const b=playerBook(id),quiet=()=>{}
 if(skin>=0&&b.skin!==skin&&!await changeBook('skin',wearCode('skin',skin),quiet,id))return
 if(skin>=0&&!live.active&&b.boss>=0&&courses[b.boss][5]===id&&!await changeBook('boss',-1,quiet,id))return
 if(back==='tour')return openSheet(back)
 hero=id
 localStorage.hero=hero;localStorage.court=court
 fx(15)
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
 if(delta){frontTime=0;fx(14)}
 localStorage.hero=hero;localStorage.court=court
 paintCharacter(next)
 if(view==='setup')openSheet(tab)
}
// The left column of HEROES, SHOP and EDIT HERO: seven faces, the hero, one box of text.
let heroTurn=0,tryOn=null
function heroColumn(who,off=false){
 const list=$('#lockerPicks')
 if(!list.childElementCount){
  list.innerHTML=heroes.map((name,id)=>'<button aria-label="'+name+'" data-pick="'+id+'"><span class="headshot" style="--tint:'+colors[id]+'" data-portrait="'+id+'"></span></button>').join('')
  list.onclick=e=>{
   const el=e.target.closest('button[data-pick]'),id=+el?.dataset.pick
   if(!el||el.disabled||working||zipBusy||el.getAttribute('aria-pressed')==='true')return
   heroTurn=0
   if(tab==='store'){browseMarket(shopMode,id);frontTime=0;fx(14);openSheet()}
   else if(tab==='fit'){fx(14);pickFit(id)}
   else choose(id-hero)
   $('#sheet').scrollTop=0
  }
  const room=$('.character .heroSpace')
  let from=null
  room.onpointerdown=e=>{from=e.clientX;room.setPointerCapture(e.pointerId)}
  room.onpointermove=e=>{if(from!==null){heroTurn+=(e.clientX-from)/70;from=e.clientX}}
  room.onpointerup=room.onpointercancel=()=>from=null
 }
 const fixed=tab==='fit'&&fit.back==='tour'
 for(const btn of list.children){
  const id=+btn.dataset.pick,mark=off||tab==='store'?0:playerBook(id).upgrades.toString(2).replaceAll('0','').length
  btn.setAttribute('aria-pressed',id===who);btn.disabled=off||fixed&&id!==who
  if(mark!==+(btn.querySelector('.badge')?.textContent||0)){btn.querySelector('.badge')?.remove();if(mark)btn.insertAdjacentHTML('beforeend','<i class="badge up" role="img" aria-label="'+mark+' '+Words.html('Upgrade ready')+'">'+mark+'</i>')}
 }
 mountPortraits(list);$('.character .heroSpace').replaceChildren()
}
function lockerControls(b,empty){
 syncEmoteButton(empty);heroColumn(hero,empty)
 if(!courts[court])previewCourt()
}
// Name, level and XP beside the tabs. A tap opens the page of the level.
function paintGrowth(b,who){
 const link=$('#lockerLevel'),open=tab==='kit'?subtab==='level':fit?.leveling
 $('#editLevel').hidden=true
 link.hidden=tab!=='kit'&&tab!=='fit'
 if(link.hidden)return
 const full=b.level===20,cost=full?0:catalog('level',who)[0][4],count=full?Words.t('MAX LEVEL'):xpWords(b)
 link.innerHTML='<span><b>'+Words.t('LV ')+b.level+'</b><small>'+count+'</small>'+tinyBar(full?1:b.xp,full?1:b.xpTarget)+'</span>'+
  (open?'':'<strong>'+(full?Words.t('LEVELS'):Words.t('LEVEL UP')+' '+price(cost))+'</strong>')
 link.setAttribute('aria-label',Words.t('Level')+' '+b.level+', '+heroes[who]+', '+count)
}
function toggleGrowth(){
 if(working||live.queue||zipBusy||rise||live.active&&!live.account?.inventory)return
 if(tab==='fit')fit.leveling=!fit.leveling
 else if(tab==='kit')subtab=subtab==='level'?'attributes':'level'
 else return
 clickSound();previewLevel=0
 openSheet()
 $('#sheet').scrollTop=0
}
// The foot of every page: what is chosen on the left, one main action on the right.
const foot=(icon,name,change,text,action)=>'<div class="foot"><i class="footArt">'+icon+'</i><div><h3>'+name+(change?' <em>'+change+'</em>':'')+'</h3><p>'+text+'</p></div><div class="footAct">'+action+'</div></div>'
const demo=(kind,id=0)=>slab(kind,id,symbol('play')+Words.html('DEMO'))
const change=(was,next)=>'<s>'+was+'</s><i>&gt;</i><b>'+next+'</b>'
// One button for a price: pay, or what is missing and where to get it. mix: diamonds may cover missing gold.
function payButton(cmd,id,label,cost,gems,b,mix=false){
 const missing=cost-(gems?b.gems:b.coins),due=Math.ceil(missing/12)
 if(missing<=0)return slab(cmd,id,label+' '+price(cost,gems),'gold big')
 return '<div class="needRow"><b>'+Words.html('NEED')+' '+price(missing,gems)+' '+Words.html('MORE')+'</b>'+(mix&&!gems&&due<=b.gems?slab(cmd,id,Words.html('USE')+' '+price(due,true)):'')+slab('visit','rewards/missions',Words.html('HOW TO EARN'))+'</div>'
}
// Diamonds need a second tap on the same button. The key names hero, thing and price, and a new page forgets it.
let sure=''
const sureKey=(...parts)=>[roomEpoch,live.active,...parts].join('/')
function confirmed(key){
 if(sure===key){sure='';return true}
 sure=key;openSheet();return false
}
async function upgradeCommand(name,price,who,label){
 const {coins,gems}=playerBook(who)
 if(coins>=price)return name
 const due=Math.ceil((price-coins)/12),account=live.active
 if(due>gems){tip(Words.t('Need ')+(price-coins)+Words.t(' more coins. Missions and matches pay them.'));return null}
 if(!await ask(heroes[who]+' / '+label,Words.t('Price ')+price+Words.t(' gold   /   Short ')+(price-coins)+Words.t(' gold. 1 diamond covers up to 12 gold. No cash charge.'),Words.t('SPEND ')+(coins?coins+Words.t(' coins + '):'')+due+' diamonds'))return null
 const next=playerBook(who)
 if(account!==live.active||next.coins!==coins||next.gems!==gems)return null
 return 'mix'+name[0].toUpperCase()+name.slice(1)
}

// UPGRADE: nine things to train, two paths and the level. Green is what the wallet can pay right now, the same bits that light the mark on HEROES.
const upgradeBit=[1,2,3,4,5,6,7,10,11,8,9,0]
let trainPick=-1,trainFor=-1,training=null,raised=null,again=false
const trainIcon=(i,b)=>symbol(['run','dash','boost','catch','steps','phase',skillIcons[b.move],'star','clock'][i])
const cheapest=(rows,b)=>{
 let best=-1
 rows.forEach((r,i)=>{if(r[4]<r[5]&&(best<0||r[7]<rows[best][7]))best=i})
 return best<0?0:best
}
function upgradeSheet(b){
 const rows=catalog('upgrades'),ready=r=>r[4]<r[5]
 if(trainFor!==hero||trainPick<0){trainPick=cheapest(rows,b);trainFor=hero;raised=null}
 if(training?.who===hero&&rows[training.i][4]>training.rank){
  const job=training;training=null
  raised={who:hero,i:job.i,was:job.was,at:performance.now()}
  queueMicrotask(()=>trainMoment(job))
 }
 const age=raised?.who===hero?performance.now()-raised.at:999
 const can=i=>b.upgrades>>upgradeBit[i]&1,paths=catalog('paths')
 const cells=rows.map((r,i)=>{
  const [name,group,now,,rank,open,top,cost,,at]=r,fresh=age<650&&raised.i===i
  return button('pickTrain',i,trainIcon(i,b)+'<b>'+(group||name)+'</b><span class="now">'+(fresh?'<s>'+raised.was+'</s>':'')+'<em>'+now+'</em></span>'+
   '<span class="pips" style="--n:'+top+';--have:'+rank+';--open:'+open+'"></span>'+
   '<small>'+(!at?Words.t('FULL'):ready(r)?price(cost,false,true):symbol('lock')+Words.t('LV ')+at)+'</small>',
   i===trainPick,false,'slab trainCell'+(can(i)?' can':!ready(r)?' shut':'')+(fresh?' trained':''))
 }).join('')+paths.map(([side,name,rank,on,limit,,cost],k)=>button('pickTrain',9+k,symbol(side===1?'boost':'dash')+'<b>'+safe(cap(name))+'</b><span class="now">'+(on?Words.t('ON'):rank?Words.t('OWNED'):Words.t('PATH'))+'</span>'+
   '<span class="pips" style="--n:2;--have:'+rank+';--open:'+limit+'"></span><small>'+(rank===2?Words.t('FULL'):rank<limit?price(cost,false,true):symbol('lock')+Words.t('LV ')+(limit?7:3))+'</small>',
   trainPick===9+k,false,'slab trainCell'+(can(9+k)?' can':rank<limit?'':' shut'))).join('')+
  button('toLevel',Math.min(20,b.level+1),symbol('star')+'<b>'+Words.t('LEVEL')+'</b><span class="now">'+Words.t('LV ')+b.level+'</span><span class="pips" style="--n:20;--have:'+b.level+';--open:20"></span><small>'+(b.level===20?Words.t('FULL'):price(catalog('level')[0][4],false,true))+'</small>',null,false,'slab trainCell'+(can(11)?' can':''))
 if(trainPick>8)return heroMenu(b,'<div class="trainGrid">'+cells+'</div>')+pathFoot(paths[trainPick-9],b)
 const r=rows[trainPick],[name,,now,next,,,,cost,quote,at,text]=r
 return heroMenu(b,'<div class="trainGrid" style="--age:-'+Math.round(age)+'ms">'+cells+'</div>')+
  foot(trainIcon(trainPick,b),name,at?change(now,next):now,safe(text),!at?slab('none',0,Words.t('FULLY TRAINED'),'big',true):ready(r)?payButton('raiseTrain',quote,Words.t('TRAIN'),cost,false,b,true):slab('toLevel',at,Words.t('OPENS AT LV ')+at,'big'))
}
// The hero menu: one list that scrolls. On top stands what this hero wears and plays, and a tap on one opens its quick menu.
const quickTitle={look:Words.t('LOOK'),ability:Words.t('ABILITY'),ultimate:Words.t('ULTIMATE'),ball:Words.t('BALL MOVE'),tech:Words.t('PLAYSTYLE'),level:Words.t('LEVELS')}
const quickOpen=()=>tab==='fit'?fit.leveling?'level':fit.quick||'':tab!=='kit'?'':subtab==='ability'?loadPart:subtab==='look'||subtab==='level'?subtab:''
const quickMenu=(body,extra='')=>'<div class="quickHead"><h2 class="title">'+quickTitle[quickOpen()]+'</h2>'+extra+
 '<button class="slab square" data-do="quickClose" data-id="0" aria-label="'+Words.html('Close')+'"><svg viewBox="0 0 32 32"><path d="M6 6l20 20M6 26L26 6"/></svg></button></div>'+body
let heroTop=0,heroPart='' // where the list stands, and the part that a link asked for
// This device can dress a hero as a beaten rival: then neither skin nor gear of the hero shows.
const asRival=who=>{const b=playerBook(who);return !live.active&&b.boss>=0&&courses[b.boss][5]===who}
const wornSkin=who=>tab==='fit'?fit.skin:asRival(who)?-1:playerBook(who).skin
const wornLook=(r,who)=>tab==='fit'&&r[0]==='skin'?fit.skin===r[1]:r[4]&&!(tab!=='fit'&&['skin','gear'].includes(r[0])&&asRival(who))
function heroSetup(b,who){
 const [slot,...codes]=catalog('builds',who)[0],orb=codes[slot]%7,skin=wornSkin(who),row=catalog('look',who).find(r=>r[0]==='skin'&&r[1]===skin),[ult]=catalog('attributes',who)[0]
 const tile=(key,art,name)=>slab('quick',key,art+'<small>'+(key==='look'?Words.t('SKIN'):quickTitle[key])+'</small><b>'+safe(cap(name))+'</b>','setupTile')
 return '<div class="heroSetup" data-part="top">'+tile('look',skin<0?'<span class="thumb" data-look="'+[who,6+b.boss%3,5+b.boss].join('/')+'"></span>':lookThumb('skin',skin,who,b),row?.[2]||Words.t('Boss'))+
  tile('ability',symbol(skillIcons[who]),catalog('ability',who)[0][1])+tile('ultimate',symbol('star'),ult)+tile('ball',symbol('orb'+orbIcons[orb]),catalog('builds',who)[1+orb][0])+'</div>'+
  '<div class="setupStyle"><h3 class="part">'+Words.t('PLAYSTYLE')+badge(techWaits(who)&&'new')+'</h3>'+techSlots(who,'quickTech')+'</div>'
}
function heroMenu(b,cells){
 const done=catalog('mastery').filter(r=>r[2]>=r[3]).length,part=heroPart,top=$('#sheet .heroMenu')?.scrollTop??heroTop
 heroPart=''
 queueMicrotask(()=>{
  const el=$('#sheet .heroMenu')
  if(!el)return
  el.scrollTop=part?el.querySelector('[data-part='+part+']').offsetTop-el.offsetTop:top
  el.onscroll=()=>heroTop=el.scrollTop
  mountThumbs()
 })
 return '<div class="heroMenu">'+heroSetup(b,hero)+'<h3 class="part" data-part="upgrade">'+Words.t('UPGRADE')+'<small>'+Words.t('Upgrades count in every mode, online and Ranked too.')+'</small></h3>'+cells+
  '<h3 class="part" data-part="mastery">'+Words.t('MASTERY')+'<small>'+done+' / '+catalog('mastery').length+'</small></h3>'+masterySheet()+'<h3 class="part" data-part="prestige">'+Words.t('PRESTIGE')+'</h3>'+prestigeSheet()+'</div>'
}
actions.quick=(id,key)=>{
 sure='';talents=false;techPick=-1;lookPick=-99;previewLevel=0
 if(tab==='fit')fit.quick=key
 else if(key==='look'){subtab='look';lookMode='skin'}
 else{subtab='ability';loadPart=key}
 if(key==='look')lookMode='skin'
 return true
}
actions.quickTech=slot=>{actions.quick(0,'tech');techSlot=slot;return true}
actions.quickClose=()=>{if(tab==='fit')cancelFit();else{subtab='attributes';previewLevel=0;openSheet()}}
function pathFoot([side,name,rank,on,limit,action,cost,first,second],b){
 const wear=on||!rank?'':slab('path',side+1,Words.t('EQUIP'))
 return foot(symbol(side===1?'boost':'dash'),safe(cap(name)),'',safe(rank===2?second:rank===1?first+(limit===2?' > '+second:' '+Words.t('Rank 2 opens at level 7.')):first),
  rank<limit?wear+payButton('path',action,rank?Words.t('UPGRADE'):Words.t('UNLOCK'),cost,false,b,true):on?slab('path',1,Words.t('TAKE OFF'),'big'):rank?slab('path',side+1,Words.t('EQUIP'),'gold big'):slab('toLevel',3,Words.t('OPENS AT LV ')+3,'big'))
}
actions.pickTrain=id=>{trainPick=id;raised=null;return true}
actions.toLevel=id=>{subtab='level';previewLevel=Math.min(id,20);return true}
actions.toTrain=id=>{subtab='attributes';heroPart='upgrade';trainPick=id;trainFor=hero;return true}
actions.raiseTrain=async quote=>{
 const who=hero,account=live.active,i=trainPick,r=catalog('upgrades',who)[i]
 if(r[8]!==quote||r[4]>=r[5])return openSheet()
 const purchase=await upgradeCommand('train',r[7],who,r[0])
 if(!purchase||who!==hero||account!==live.active||tab!=='kit'||subtab!=='attributes')return
 const {coins,gems}=playerBook(who),held=document.activeElement?.dataset?.do==='raiseTrain'
 again=false;training={who,i,rank:r[4],was:r[2],coins,gems}
 // Online the page is already painted from the preview. A refusal paints the old state again.
 const ok=await changeBook(purchase,quote,()=>{if(training)openSheet()},who)
 training=null
 if(held)$('#sheet [data-do=raiseTrain]')?.focus({preventScroll:true})
 if(!ok){raised=null;if(tab==='kit')openSheet();return}
 // A tap while the last one was saved counts.
 const next=catalog('upgrades',who)[i]
 if(again&&hero===who&&tab==='kit'&&subtab==='attributes'&&trainPick===i&&next[4]<next[5]&&next[7]<=playerBook(who).coins)queueMicrotask(()=>actions.raiseTrain(next[8]))
}
$('#sheet').addEventListener('click',e=>{if(working&&training===null&&e.target.closest('[data-do=raiseTrain]'))again=true},true)
// Coins fly to the cell, the wallet counts down, the hero cheers. The page itself shows the new step at once.
function trainMoment({i,rank,coins,gems}){
 fx(24,1+rank*.05);cheer(1)
 const cell=$('.trainGrid')?.children[i],b=playerBook()
 if(!cell)return
 payChips('#coin',cell,coins,b.coins)
 if(gems!==b.gems)payChips('#diamond',cell,gems,b.gems)
}
function flyChips(a,z,kind,n){
 if(reduced.matches)return
 for(let i=0;i<n;i++){
  const chip=document.createElement('i')
  chip.className='payChip';chip.innerHTML=symbol(kind);document.body.append(chip)
  const x=a.left+a.width*.3,y=a.top+a.height*.5,dx=z.left+z.width*.5-x,dy=z.top+z.height*.5-y
  chip.animate([{transform:'translate('+x+'px,'+y+'px) scale(.6)',opacity:0},{transform:'translate('+(x+dx*.35+(i-2)*14)+'px,'+(y+dy*.2+26)+'px) scale(1.15)',opacity:1,offset:.4},{transform:'translate('+(x+dx)+'px,'+(y+dy)+'px) scale(.7)',opacity:1}],{duration:330,delay:i*32,easing:'cubic-bezier(.5,0,.7,1)',fill:'both'}).onfinish=()=>chip.remove()
 }
}
const gainChips=(from,purse)=>purse&&flyChips(from,purse.getBoundingClientRect(),purse.id,6)
function payChips(purse,to,was,now){
 const from=$(purse),start=performance.now()
 if(!from||!to||was<=now||reduced.matches)return
 flyChips(from.getBoundingClientRect(),to.getBoundingClientRect(),purse.slice(1),Math.min(6,Math.ceil((was-now)/12)+1))
 const count=()=>{
  const el=$(purse+' span'),q=unit((performance.now()-start)/420)
  if(!el||view!=='setup')return
  el.textContent=Math.round(was+(now-was)*q).toLocaleString('en-US')
  if(q<1)requestAnimationFrame(count)
 }
 count()
}
// The page of one hero level: what it opens, and how to get there.
let previewLevel=0
const xpWords=b=>b.xp.toLocaleString('en-US')+' / '+b.xpTarget.toLocaleString('en-US')+' XP'
function levelSheet(b,who=hero){
 const full=b.level===20,target=previewLevel||Math.min(b.level+1,20)
 queueMicrotask(()=>{const el=$('.levelRoad'),now=el?.querySelector('[aria-pressed=true]');if(now)el.scrollLeft=now.offsetLeft-el.offsetLeft-(el.clientWidth-now.clientWidth)/2})
 const [[,step,gift],...stats]=catalog('climbTo',who,target),[,quote,,,gold,,gems,fast]=catalog('level',who)[0]
 const next=!full&&target===b.level+1,done=target<=b.level
 return '<div class="levelRoad">'+Array.from({length:20},(_,i)=>i+1).map(n=>button('previewLevel',n,'<b>'+n+'</b><small>'+(n<b.level?'✓':n===b.level?Words.t('NOW'):Words.t('LV'))+'</small>',n===target,false,'slab'+(n<=b.level?' earned':''))).join('')+'</div>'+
  '<div class="levelGift"><strong class="title">'+Words.t('LEVEL')+' '+target+'</strong><p>'+safe(gift||Words.t('Your hero gets a little better at everything.'))+'</p></div>'+
  '<div class="levelStats">'+stats.map(([name,was,now,had,cap],i)=>'<div>'+trainIcon(i,b)+'<b>'+name+'</b><span>'+(was===now?now:change(was,now))+'</span><small>'+(cap>had?Words.t('+1 step to train'):Words.t('No new step'))+'</small></div>').join('')+'</div>'+
  (next?foot(symbol('star'),xpWords(b),'',Words.t('Play as ')+heroes[who]+Words.t(' to get there. Long matches and wins give more XP.'),
    '<div class="tabRow">'+payButton('level',quote,Words.t('LEVEL UP'),gold,false,b,true)+(b.coins>=gold&&b.gems>=gems?slab('fastLevel',fast,price(gems,true)):'')+'</div>'):
   foot(symbol(done?'goal':'lock'),done?Words.t('YOU HAVE THIS LEVEL'):Words.t('LEVEL')+' '+target,'',done?Words.t('Train the steps it opened.'):step.toLocaleString('en-US')+Words.t(' XP from the level before.'),
    done?tab==='fit'?'':slab('switch','attributes',Words.t('TRAIN'),'big'):slab('previewLevel',b.level+1,Words.t('NEXT LEVEL'),'big')))
}
actions.previewLevel=id=>{previewLevel=clamp(id,1,20);return true}
const buyLevel=cmd=>async id=>{
 const editing=tab==='fit'&&fit?.leveling
 if(!editing&&tab!=='kit')return
 const who=editing?fit.id:hero,account=live.active,gems=cmd==='fastLevel',actor=playerBook(who)
 const row=catalog('level',who)[0],cost=gems?row[6]:row[4]
 if(row[5]||id!==(gems?row[7]:row[1]))return openSheet()
 if(gems&&cost>actor.gems)return tip(Words.t('Need ')+(cost-actor.gems)+Words.t(' more diamonds.'))
 const purchase=gems?'level':await upgradeCommand('level',cost,who,row[2])
 if(!purchase||gems&&!await spend(heroes[who]+' / '+row[2],Words.t('Complete ')+(actor.xpTarget-actor.xp)+Words.t(' XP now. You can also play to level up for free.'),Words.t('LEVEL UP'),cost,true))return
 if(account!==live.active||(editing?tab!=='fit'||!fit.leveling||who!==fit.id:tab!=='kit'||who!==hero))return
 const fresh=playerBook(who)
 if(fresh.level!==actor.level||fresh.xp!==actor.xp)return openSheet()
 return changeBook(purchase,id,()=>{
  previewLevel=0;openSheet()
  if(playerBook(who).level===actor.level+1&&celebrateHero(who))return
  fx(24);cheer(2);tip(heroes[who]+'   /   '+Words.t('Level ')+(actor.level+1))
 },who)
}
actions.level=buyLevel('level')
actions.fastLevel=buyLevel('fastLevel')

// LOADOUT: ability, ultimate, ball move, techniques.
let loadPart='ability',talents=false
const chips=(cmd,list,on)=>'<div class="tabRow chips">'+list.map(([k,t])=>button(cmd,k,t,k===on,false,'slab')).join('')+'</div>'
const picks7=(cmd,items,on)=>'<div class="picks7">'+items.map(([icon,name,note,extra],i)=>button(cmd,i,icon+'<b>'+name+'</b><small>'+note+'</small>',i===on,false,'slab pickTile '+(extra||''))).join('')+'</div>'
function signature(who,withCounter=false){
 const [[id,name,what,when,counter,input,,delay]]=catalog('ability',who)
 return '<div class="about signature"><h3><strong>'+symbol(skillIcons[id])+safe(name)+'</strong><em>'+(id?symbol('clock'):'')+safe(delay)+'</em></h3>'+
  '<p>'+safe(what)+'</p><p class="when">'+safe(when)+'</p><b>'+safe(input)+'</b></div>'+
  (withCounter?helper(Words.format('Facing {0}? {1}',heroes[id],counter)):'')
}
function abilitySheet(b,who){
 return signature(who,true)+'<div class="acts">'+(tab==='fit'?slab('fitLesson',0,symbol('play')+Words.t('DEMO'),'big'):demo('watchStat',2)+slab('toTrain',6,trainIcon(6,b)+Words.t('TRAIN'),'big'))+'</div>'
}
const chargeNeed=who=>{const [,normal]=catalog('attributes',who)[0];return lessonRules()?(ultLab.code>>(who*2))&3:normal}
function ultimateSheet(b,who){
 const [name,,rule,,,,,,when]=catalog('attributes',who)[0],need=chargeNeed(who)
 return '<div class="about ultimate"><i class="footArt">'+symbol('star')+'</i><h3>'+cap(name)+'</h3><p>'+safe(rule)+'</p><p class="when">'+safe(when)+'</p>'+
   '<div class="charges">'+Array.from({length:need},()=>'<i></i>').join('')+'<span>'+need+(need===1?Words.t(' takedown or catch charges it'):Words.t(' takedowns or catches charge it'))+'</span></div></div>'+
  '<div class="acts">'+(tab==='fit'?slab('fitLesson',1,symbol('play')+Words.t('DEMO'),'big'):demo('watchStat',1)+slab('toTrain',7,symbol('star')+Words.t('TRAIN'),'big'))+'</div>'
}
// Three saved builds. A tap saves at once.
function ballSheet(b,who){
 const rows=catalog('builds',who),[slot,...codes]=rows[0],code=codes[slot],orb=code%7,[label,help,seconds]=rows[1+orb]
 const bar='<div class="tabRow">'+[0,1,2].map(i=>button('buildSlot',i,Words.t('BUILD ')+(i+1),i===slot,false,'slab')).join('')+button('talents',0,Words.t('TALENTS'),talents,false,'slab')+'</div>'
 if(talents)return '<div class="talents">'+slab('talents',0,'‹ '+Words.t('BUILD ')+(slot+1))+'<b>'+Words.html('PRECISION')+'</b><b>'+Words.html('TRICKSTER')+'</b><b>'+Words.html('MOBILITY')+'</b>'+
   rows.slice(8).map(([lv,...effects],r)=>'<small>'+Words.t('LV ')+lv+'</small>'+effects.map((t,i)=>button('pickTrait',10*(r+1)+i,t,b.level>=lv&&Math.floor(code/(7*3**r))%3===i,b.level<lv,'slab')).join('')).join('')+'</div>'
 return picks7('pickTrait',rows.slice(1,8).map(([name,,,own],i)=>[symbol('orb'+orbIcons[i]),name,own?Words.t('OUR PICK'):i===orb?Words.t('ON'):'',i===orb?'worn':'']),orb)+
  '<div class="about"><h3>'+label+' <em>'+symbol('clock')+Words.t('every ')+Number(seconds)+' s</em></h3><p>'+safe(help)+'</p><p class="when">'+Words.t('You use it while you are a ball. Tap the ability button or press Q.')+'</p></div>'+bar
}
const saveBuild=(who,change)=>{
 const [slot,...codes]=catalog('builds',who)[0],now={slot,codes};change(now)
 localStorage.ballOutBuilds=equipBuild(who,now.slot,...now.codes);return true
}
const buildHero=()=>tab==='fit'?fit.id:hero
actions.buildSlot=id=>saveBuild(buildHero(),b=>b.slot=id)
actions.talents=()=>{talents=!talents;return true}
actions.pickTrait=id=>saveBuild(buildHero(),({slot,codes})=>{
 const r=Math.floor(id/10),stride=r?7*3**(r-1):1
 codes[slot]+=(id%10-Math.floor(codes[slot]/stride)%(r?3:7))*stride
})
// PLAYSTYLE: four slots for techniques that work together, and what the chosen slot can take. They come from bags, nothing here has a price.
let techSlot=0,techPick=-1
const techArt=(path,tint)=>'<svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor" style="color:'+tint+'"><path d="'+path+'"/></svg>'
const techTiers=()=>catalog('tiers').map(([slot,name,tint])=>({slot,name,tint:rgb(tint)}))
// The four slots as pictures, for places that have no room for names.
const wornTechs=who=>{
 const worn=catalog('techs',who).filter(r=>r[8]),tiers=techTiers()
 return tiers.map(({slot},s)=>{const t=worn.find(r=>r[1]===s);return '<i title="'+slot+'">'+(t?techArt(t[4],tiers[t[2]].tint):symbol('plus'))+'</i>'}).join('')
}
// An owned technique for a slot that is still empty: the PLAYSTYLE tab shows a mark.
const techWaits=who=>{const all=catalog('techs',who);return all.some(r=>r[7]&&!all.some(q=>q[1]===r[1]&&q[8]))}
const techSlots=(who,cmd,open=-1)=>{
 const all=catalog('techs',who),tiers=techTiers()
 return '<div class="techSlots">'+tiers.map(({slot},s)=>{
   const t=all.find(r=>r[1]===s&&r[8])
   return button(cmd,s,(t?techArt(t[4],tiers[t[2]].tint):symbol('plus'))+'<small>'+slot+'</small><b>'+(t?safe(cap(t[3])):Words.t('EMPTY'))+'</b>',s===open,false,'slab techSlot'+(t?'':' empty'))
  }).join('')+'</div>'
}
function techSheet(b){
 const tiers=techTiers()
 const who=buildHero(),all=catalog('techs',who).map(([key,slot,tier,name,path,good,cost,has,on])=>({key,slot,tier,name:cap(name),path,text:good+' '+cost,has,on,tint:tiers[tier].tint}))
 const list=all.filter(t=>t.slot===techSlot)
 if(!list[techPick])techPick=Math.max(0,list.findIndex(t=>t.on))
 const q=list[techPick]
 return techSlots(who,'techSlot',techSlot)+
  '<div class="styleGrid techGrid">'+list.map((t,i)=>button('techPick',i,techArt(t.path,t.has?t.tint:'#5b6a96')+'<b>'+safe(t.name)+'</b><small style="color:'+(t.on||t.has?'':t.tint)+'">'+(t.on?Words.t('ON'):t.has?Words.t('OWNED'):symbol('lock')+tiers[t.tier].name)+'</small>',i===techPick,false,
   'slab trainCell'+(t.on?' worn':t.has?'':' unowned'))).join('')+'<div class="techCount"><b>'+all.filter(t=>t.has).length+' / '+all.length+'</b>'+Words.t('TECHNIQUES FOUND')+'</div></div>'+
  foot(techArt(q.path,q.tint),safe(q.name),'<i class="tierName" style="color:'+q.tint+'">'+tiers[q.tier].name+'</i>',safe(q.text),
   !q.has?tab==='fit'?slab('none',0,symbol('lock'),'big',true):slab('visit','rewards/bags',Words.t('IN BAGS'),'aqua big'):q.on?slab('wearTech',8*q.slot,Words.t('TAKE OFF'),'big'):slab('wearTech',q.key,Words.t('EQUIP'),'gold big'))+
  helper(q.has?Words.t('One in each slot, all four at once.'):Words.t('Only bags have techniques, they are never sold.'))
}
actions.techSlot=id=>{techSlot=id;techPick=-1;return true}
// What the hero owns is worn with the tap.
actions.techPick=id=>{
 techPick=id
 const t=catalog('techs',buildHero()).filter(r=>r[1]===techSlot)[id]
 return t?.[7]&&!t[8]&&!working?actions.wearTech(t[0]):true
}
actions.wearTech=code=>changeBook('tech',code,()=>{fx(15);cheer(1);openSheet()},buildHero())
actions.loadPart=(id,key)=>{loadPart=key;talents=false;sure='';return true}
actions.path=async id=>{
 const who=hero
 let purchase='path'
 if(id>2){
  const row=catalog('paths').find(r=>r[5]===id)
  if(!row||row[2]>=row[4])return
  purchase=await upgradeCommand('path',row[6],who,cap(row[1]))
  if(!purchase||hero!==who)return
 }
 return changeBook(purchase,id,()=>{fx(id>2?24:15);if(id>2)cheer(1);openSheet()},who)
}

// LOOK: the hero on the stage wears what is tapped. Nothing is saved before EQUIP or BUY.
let lookPick=-1,lookFor=-1,lookOwned=false
const lookIcon={gear:['','visor','headset','star','wings']}
function lookThumb(type,id,who,b){
 if(type==='trail')return trailThumb(id)
 if(type==='boss')return '<span class="thumb" data-look="'+[who,id<0?0:6+id%3,id<0?0:5+id].join('/')+'"></span>'
 return '<span class="thumb" data-look="'+[who,type==='skin'?id:b.skin,type==='gear'?id:b.gear].join('/')+'"></span>'
}
const lookParts=()=>[['skin',Words.t('SKINS')],['gear',Words.t('GEAR')],['trail',Words.t('TRAILS')],...live.active||tab==='fit'?[]:[['boss',Words.t('RIVALS')]]]
// Everything this hero can wear, in one list. What is owned is worn with the tap.
function lookSheet(b,who){
 const parts=lookParts(),rows=catalog('look',who),on=r=>wornLook(r,who)
 if(!parts.some(k=>k[0]===lookMode))lookMode='skin'
 const all=rows.filter(r=>r[0]===lookMode)
 if(lookFor!==who||!all.some(r=>r[1]===lookPick))lookPick=(all.find(on)||all[0])[1]
 lookFor=who
 const [cmd,id,name,has,,cost,text,tone,quote,,reason]=all.find(r=>r[1]===lookPick),worn=on(all.find(r=>r[1]===lookPick)),key=sureKey('skin',who,quote,cost)
 tryOn=cmd==='boss'?id<0?{skin:b.skin,gear:b.gear}:{skin:6+id%3,gear:5+id}:{[cmd]:id}
 if(cmd==='trail'&&id)$('.character .heroSpace').innerHTML=trailPreview(id)
 keepScroll('.lookGrid')
 const how=cmd==='boss'?Words.t('Beat this rival in World Tour.'):reason||(cmd==='gear'?Words.t('Comes from bags and the SHOP.'):Words.t('Comes from bags, daily offers and mastery.'))
 return '<div class="lookGrid">'+parts.map(([part,label])=>{
   const list=rows.filter(r=>r[0]===part)
   return '<h3 class="part">'+label+'<small>'+list.filter(r=>r[3]).length+' / '+list.length+'</small></h3>'+list.filter(r=>!lookOwned||r[3]||part===cmd&&r[1]===id).map(r=>button('pickLook',part+'/'+r[1],lookThumb(part,r[1],who,b)+'<b>'+safe(cap(r[2]))+'</b>'+
    (on(r)?'<small class="on">'+Words.t('ON')+'</small>':r[3]?'<small>'+Words.t('OWNED')+'</small>':'<small>'+(r[5]?price(r[5],true):symbol('lock'))+'</small>'),part===cmd&&r[1]===id,false,'slab lookTile'+(r[3]?'':' shut'))).join('')
  }).join('')+'</div>'+
  foot(cmd==='trail'?trailThumb(id):'<span class="swatch" style="--dye:'+(cmd==='skin'?rgb(tone):colors[who])+'"></span>',safe(cap(name)),'',safe(has?cmd==='skin'?text:cmd==='trail'?Words.t('Your throws leave this trail.'):Words.t('In your collection.'):cost?text:how),
   (cmd==='skin'?slab('gallery',id,Words.t('BIG VIEW')):'')+(worn?slab('none',0,Words.t('EQUIPPED'),'big',true):has?slab('wear',id,Words.t('EQUIP'),'gold big'):tab==='fit'?slab('none',0,symbol('lock'),'big',true):cost&&cmd==='skin'?payButton('buySkin',id,sure===key?Words.t('CONFIRM'):Words.t('BUY'),cost,true,b):cmd==='boss'?slab('visit','play/tour',Words.t('WORLD TOUR'),'big'):slab('visit',cmd==='skin'?'rewards/missions':'shop/today',cmd==='skin'?Words.t('HOW TO EARN'):Words.t('TO THE SHOP'),'big')))
}
// A page that is painted again keeps its place in the list and finds its pictures.
function keepScroll(css){
 const top=$('#sheet '+css)?.scrollTop
 queueMicrotask(()=>{
  const el=$('#sheet '+css)
  if(el&&top!=null)el.scrollTop=top
  else el?.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  mountThumbs()
 })
}
actions.lookOwned=()=>{lookOwned=!lookOwned;return true}
actions.pickLook=(id,key)=>{
 [lookMode,lookPick]=[key.split('/')[0],+key.split('/')[1]];sure='';cheer(.5)
 const r=catalog('look',buildHero()).find(r=>r[0]===lookMode&&r[1]===lookPick)
 return r[3]&&!working&&!wornLook(r,buildHero())?actions.wear(lookPick):true
}
actions.wear=id=>{
 const cmd=lookMode
 if(tab==='fit'&&cmd==='skin'){fit.skin=id;return true} // counts with EQUIP, like the hero
 return dress(cmd,id,buildHero())
}
async function dress(cmd,id,who){
 if((cmd==='skin'||cmd==='gear')&&asRival(who)&&!await changeBook('boss',-1,()=>{},who))return
 return changeBook(cmd,wearCode(cmd,id),()=>{fx(15);cheer(1);openSheet()},who)
}
actions.buySkin=id=>{
 const who=hero,row=catalog('look',who).find(r=>r[0]==='skin'&&r[1]===id)
 if(!row||row[3]||!row[5]||!confirmed(sureKey('skin',who,row[8],row[5])))return
 const was=playerBook(who)
 return changeBook('skin',row[8],()=>boughtLook('skin',id,cap(row[2]),who,!was.skin,was),who)
}
// Bought. The hero shows it. It is worn at once when the plain one was on, else EQUIP waits.
function boughtLook(cmd,id,name,who,plain,was){
 fx(24);cheer(2)
 const worn=catalog('look',who).find(r=>r[0]===cmd&&r[1]===id)?.[4]
 openSheet()
 const now=playerBook(who),to=$('#sheet .foot')
 payChips('#diamond',to,was.gems,now.gems);payChips('#coin',to,was.coins,now.coins)
 tip(name+(plain||worn?Words.t(' equipped on ')+heroes[who]+'.':Words.t(' is yours.')))
 // The purchase is still closing. Wear it right after.
 if(plain&&!worn)setTimeout(()=>{if(!working&&view==='setup')changeBook(cmd,wearCode(cmd,id),()=>openSheet(),who)},0)
}
// Titles are chosen on MY PROFILE.
function clothesList(type,rows){
 const items=rows.filter(item=>item[0]===type)
 return '<div class="items inventory">'+items.map(([cmd,i,label,has,on,,goal])=>slab(cmd,i,'<span>'+safe(cap(label))+'<small>'+(on?Words.t('EQUIPPED'):has?Words.t('EQUIP'):goal||Words.t('LOCKED'))+'</small></span>','piece',!has||on,on)).join('')+'</div>'+
  helper(items.filter(r=>r[3]).length+' / '+items.length+Words.t(' owned')+Words.t('    /    Earn titles in Achievements and Mastery.'))
}

function masterySheet(){
 const rows=catalog('mastery')
 return '<div class="tasks">'+rows.map(([i,name,n,total,gift])=>'<div class="'+(n>=total?'done':'')+(i===6?' all':'')+'"><b>'+safe(name)+'</b><span>'+Math.min(n,total)+' / '+total+'</span>'+'<small>'+symbol(n>=total?'goal':'gift')+safe(gift)+'</small>'+tinyBar(n,total)+'</div>').join('')+'</div>'
}
function gearSheet(b){
 if(subtab==='paths')subtab='attributes'
 if(subtab==='techs'){loadPart='tech';subtab='ability'}
 if(subtab==='mastery'||subtab==='prestige'){heroPart=subtab;subtab='attributes'}
 $('#sheet').dataset.part=subtab;tryOn=null;prestigeHero=hero
 return subtab==='attributes'?upgradeSheet(b):quickBody(b,hero)
}
function quickBody(b,who){
 const key=quickOpen()
 return key==='look'?quickMenu(lookSheet(b,who),button('lookOwned',0,lookOwned?Words.t('OWNED'):Words.t('ALL'),lookOwned,false,'slab')):
  quickMenu(key==='level'?levelSheet(b,who):key==='tech'?techSheet(b):key==='ball'?ballSheet(b,who):key==='ability'?abilitySheet(b,who):ultimateSheet(b,who))
}

function fitSheet(){
 const {id,skin}=fit,b=playerBook(id)
 tryOn=null
 paintCharacter(b,id);heroColumn(id)
 const looks=catalog('look',id).filter(r=>r[0]==='skin'),worn=looks.find(r=>r[1]===skin)
 if(worn)Object.assign(gearPreview,{skin,gear:b.gear})
 const name=heroes[id];$('#sheet').dataset.part=fit.leveling?'level':'edit'
 if(fit.leveling||fit.quick)return quickBody(b,id)
 return '<div class="heroMenu">'+heroSetup(b,id)+signature(id)+'</div>'+
  '<div class="acts">'+slab('fitCancel',0,Words.t('CANCEL'))+slab('fitDone',0,Words.t('EQUIP')+' '+name,'gold big')+'</div>'
}
actions.quickFit=()=>startFit()
actions.fitLesson=id=>fitLesson(id)
actions.gallery=id=>openGallery(tab==='fit',tab==='fit'?-1:id)
actions.fitCancel=()=>cancelFit()
actions.fitDone=()=>saveFit()
actions.looks=(id,key)=>{
 if(key==='frame'||key==='title'){trialFrame=-1;profileTab=key;return openSheet('profile')}
 lookMode=key;subtab='look';return openSheet('kit')
}
actions.watchStat=id=>{
 return playLesson(id===2?0:id,hero,gearPreview.skin,gearPreview.gear,bookData.level)
}
