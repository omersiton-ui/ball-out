// HEROES: the left column, UPGRADE, ABILITIES, PLAYSTYLE, SKIN, HERO GOALS and EDIT HERO.
// A fitting is a draft. Use the selected account's inventory, never the shop.
let fit=null
Object.assign(iconPaths,{
 plus:'<path d="M24 8v32M8 24h32"/>',
 run:'<path fill="currentColor" stroke="none" d="M4 12 18 10 26 22 42 27Q46 29 45 37H8ZM4 41H45V45H4Z"/>',
 rolling:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M29 9a15 15 0 1 0 .1 0ZM29 16a8 8 0 1 1-.1 0ZM2 14H12V19H2ZM0 25H10V30H0ZM4 36H14V41H4Z"/>',
 steps:'<path fill="currentColor" stroke="none" d="M6 44V30H18V18H30V6H44V12H36V24H24V36H12V44Z"/>',raise:'<path fill="currentColor" stroke="none" d="M24 3 43 24H31V45H17V24H5Z"/>',
 clock:'<circle cx="24" cy="26" r="17"/><path d="M24 16v11l8 5M18 3h12"/>',
 play:'<path fill="currentColor" stroke="none" d="M12 6 40 24 12 42Z"/>',
 always:'<path d="M13.5 14C0 14 0 34 13.5 34 23 34 25 14 34.5 14 48 14 48 34 34.5 34 25 34 23 14 13.5 14Z"/>',
 lock:'<path fill="currentColor" stroke="none" d="M8 21h32v23H8Z"/><path d="M15 21v-7a9 9 0 0 1 18 0v7"/>'
})
// Two heroes to begin with, the others are earned. A locked one can be looked at in HEROES and EDIT HERO, and never plays: every other page falls back to the last own one.
const roster=who=>catalog('roster')[who]
let myHero=0
function ownHero(){
 if(live.returnTo||live.queue||view==='game'||live.active&&!live.account?.inventory)return // a stage of the tour lends its hero
 const rows=catalog('roster')
 if(rows[hero][1])myHero=hero
 else if(view!=='setup'||!['kit','fit'].includes(tab)){hero=rows[myHero][1]?myHero:rows.findIndex(r=>r[1]);localStorage.hero=hero}
}
// Who this hero is, all that they can do, and the one way to get them.
function lockedSheet(b,who){
 const [,,cost,gems,bag,quote,first]=roster(who),name=heroes[who],lack=bag?'':needs(cost,gems,b)
 return '<div class="lockedHero" style="--tint:'+colors[who]+'"><div class="lockHead"><i>'+symbol('lock')+'</i><div><h2 class="title">'+Words.format('GET {0}',name)+'</h2><p class="line">'+
  (bag?(first?Words.html('Only in bags. Every bag after your first can have this hero.'):Words.html('Only in bags. Every bag can have this hero.')):gems?Words.format('This hero costs {0} diamonds.',cost):Words.format('This hero costs {0} coins. Win matches to get coins.',cost))+'</p></div></div>'+(bag&&first?'':'<p class="luck"><b>'+Words.html('IN A BAG')+'</b>'+catalog('luck')[who].slice(2).map((n,i)=>'<span style="color:'+tones[i]+'">'+bagNames[i]+' &nbsp;'+n+'</span>').join('')+'</p>')+movesSheet(who)+
  '<div class="acts">'+(bag?slab('visit','rewards/bags',Words.t('TO THE BAGS'),'gold big'):lack?getMore(gems,'big'):slab('heroBuy',quote,(sure===sureKey('hero',who)?Words.t('YES, BUY IT'):Words.format('GET {0}',name))+' '+price(cost,gems),'gold big'))+'</div>'+
  helper(first?Words.t('Your first bag always has a new hero.'):bag?Words.t('You get bags when you play.'):lack?'':Words.t('The hero stays yours forever.'))+(lack&&!first?'<p class="helper">'+lack+'</p>':'')+'</div>'
}
actions.heroBuy=async quote=>{
 const who=buildHero(),[,has,,gems]=roster(who)
 if(has||gems&&!confirmed(sureKey('hero',who)))return
 await changeBook('heroBuy',quote,()=>{openSheet();showAward(['hero',10,who,0,heroes[who],Words.t('NEW HERO'),true,2,1,2,catalog('guide',who)[0][1],0])},who)
}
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
 if(back!=='tour'&&!roster(id)[1])return
 const b=playerBook(id),quiet=()=>{}
 if(skin>=0&&b.skin!==skin&&!await changeBook('skin',wearCode('skin',skin),quiet,id))return
 if(skin>=0&&!live.active&&b.boss>=0&&courses[b.boss][5]===id&&!await changeBook('boss',-1,quiet,id))return
 if(back==='tour')return openSheet(back)
 hero=id
 localStorage.hero=hero;localStorage.court=court
 openSheet(back)
}
function choose(delta){
 if(view==='setup'&&tab==='tour')return
 if(tab==='fit'&&fit){
  const count=heroes.length
  return pickFit((fit.id+delta+count)%count)
 }
 if(live.queue||working||zipBusy)return
 hero=(hero+delta+heroes.length)%heroes.length
 const next=playerBook()
 if(delta){frontTime=0;fx(14)}
 if(roster(hero)[1])localStorage.hero=hero
 localStorage.court=court
 paintCharacter(next)
 if(view==='setup')openSheet(tab)
}
// The left column of HEROES, SHOP and EDIT HERO: a row of faces, the hero, one box of text.
let heroTurn=0,tryOn=null
// The row is wider than its place. The chosen face comes into sight with half a neighbour beside it and no further, so a tap never takes the row away from the finger.
function showFace(glide){
 const list=$('#lockerPicks'),on=list.querySelector('[aria-pressed=true]'),x=on.offsetLeft-list.offsetLeft,w=on.offsetWidth
 list.scrollTo({left:clamp(list.scrollLeft,x+1.5*w-list.clientWidth,x-.5*w),behavior:glide&&!reduced.matches?'smooth':'instant'})
}
function heroColumn(who,off=false){
 const list=$('#lockerPicks')
 if(!list.childElementCount){
  list.innerHTML=heroes.map((name,id)=>'<button aria-label="'+name+'" data-pick="'+id+'" style="--tint:'+colors[id]+'"><span class="headshot" data-portrait="'+id+'"></span></button>').join('')
  list.onclick=e=>{
   const el=e.target.closest('button[data-pick]'),id=+el?.dataset.pick
   if(!el||el.disabled||working||zipBusy||el.getAttribute('aria-pressed')==='true')return
   heroTurn=0
   if(tab==='store'&&!roster(id)[1]){hero=id;subtab='attributes';fx(14);visit('heroes/upgrade')}
   else if(tab==='store'){browseMarket(shopMode,id);frontTime=0;fx(14);openSheet()}
   else if(tab==='fit'){fx(14);pickFit(id)}
   else choose(id-hero)
   $('#sheet').scrollTop=0
  }
  // An arrow at an end says that there are more.
  list.onscroll=()=>{const rest=list.scrollWidth-list.clientWidth;$('.character').dataset.more=(list.scrollLeft>9?'<':'')+(list.scrollLeft<rest-9?'>':'')}
  new ResizeObserver(()=>{showFace();list.onscroll()}).observe(list) // the page opens, or the window changes
  const room=$('.character .heroSpace')
  let from=null
  room.onpointerdown=e=>{from=e.clientX;room.setPointerCapture(e.pointerId)}
  room.onpointermove=e=>{if(from!==null){heroTurn+=(e.clientX-from)/70;from=e.clientX}}
  room.onpointerup=room.onpointercancel=()=>from=null
 }
 const fixed=tab==='fit'&&fit.back==='tour',rows=catalog('roster')
 for(const btn of list.children){
  const id=+btn.dataset.pick,shut=!off&&!fixed&&!rows[id][1],mark=off||shut||tab==='store'?0:playerBook(id).upgrades.toString(2).replaceAll('0','').length
  btn.setAttribute('aria-pressed',id===who);btn.disabled=off||fixed&&id!==who
  btn.classList.toggle('locked',shut)
  if(shut!==!!btn.querySelector('.lock')){btn.querySelector('.lock')?.remove();if(shut)btn.insertAdjacentHTML('beforeend','<i class="lock" role="img" aria-label="'+Words.html('Locked')+'">'+symbol('lock')+'</i>')}
  if(mark!==+(btn.querySelector('.badge')?.textContent||0)){btn.querySelector('.badge')?.remove();if(mark)btn.insertAdjacentHTML('beforeend','<i class="badge up" role="img" aria-label="'+mark+' '+Words.html('Upgrade ready')+'">'+mark+'</i>')}
 }
 mountPortraits(list);$('.character .heroSpace').replaceChildren()
 const at=roomEpoch+'/'+who
 if(list.dataset.at!==at){list.dataset.at=at;queueMicrotask(()=>showFace(true))}
}
function lockerControls(b,empty){
 syncEmoteButton(empty);heroColumn(hero,empty)
 if(!courts[court])previewCourt()
}
// Name, level and XP beside the tabs. A tap opens the page of the level.
function paintGrowth(b,who){
 const link=$('#lockerLevel'),open=tab==='kit'?subtab==='level':fit?.leveling
 $('#editLevel').hidden=true
 link.hidden=tab!=='kit'&&tab!=='fit'||!(tab==='fit'&&fit.back==='tour')&&!roster(who)[1]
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
// What a skin does and what circles the ball: beside each other, or each in a line of its own.
const facts=text=>text.split(/ +\/ +/).map(s=>'<span class="fact">'+safe(s)+'</span>').join(' ')
const foot=(icon,name,change,text,action)=>'<div class="foot"><i class="footArt">'+icon+'</i><div><h3>'+name+(change?' <em>'+change+'</em>':'')+'</h3><p>'+text+'</p></div><div class="footAct">'+action+'</div></div>'
const change=(was,next)=>'<s>'+was+'</s><i>&gt;</i><b>'+next+'</b>'
// What is missing for a price. In the foot of a skin or an offer it stands beside the name, so that its button stays small.
const needs=(cost,gems,b)=>{const n=cost-(gems?b.gems:b.coins);return n>0?'<b class="need">'+Words.html('NEED')+' '+price(n,gems)+' '+Words.html('MORE')+'</b>':''}
const getMore=(gems,look)=>slab('visit','rewards/missions',gems?Words.html('GET DIAMONDS'):Words.html('GET COINS'),look)
// One button for a price: pay, or what is missing and where to get it. mix: diamonds may cover missing gold.
function payButton(cmd,id,label,cost,gems,b,mix=false){
 const need=needs(cost,gems,b),due=Math.ceil((cost-(gems?b.gems:b.coins))/12)
 if(!need)return slab(cmd,id,label+' '+price(cost,gems),'gold big')
 return '<div class="needRow">'+need+(mix&&!gems&&due<=b.gems?slab(cmd,id,Words.html('USE')+' '+price(due,true)):'')+getMore(gems)+'</div>'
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
 if(!await ask(heroes[who]+' / '+label,Words.format('It costs {0} coins. You need {1} more. 1 diamond pays for 12 coins. No real money.',price,price-coins),Words.t('SPEND ')+(coins?coins+Words.t(' coins + '):'')+due+' diamonds'))return null
 const next=playerBook(who)
 if(account!==live.active||next.coins!==coins||next.gems!==gems)return null
 return 'mix'+name[0].toUpperCase()+name.slice(1)
}

// UPGRADE: nine things to train, two paths and the level. Green is what the wallet can pay right now, the same bits that light the mark on HEROES.
const upgradeBit=[1,2,3,4,5,6,7,10,11,8,9,0]
// As a player thinks of it: run, throw, catch, your abilities, as a ball, the extras and the level.
const trainOrder=[0,4,1,2,3,8,6,7,5,9,10,11]
let trainPick=-1,trainFor=-1,training=null,raised=null,again=false
const trainIcon=(i,b)=>symbol(['run','dash','boost','catch','steps','rolling',skillIcons[b.move],'star','clock'][i])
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
 const cells=[...rows.map((r,i)=>{
  const [name,group,now,,rank,open,top,cost,,at]=r,fresh=age<650&&raised.i===i
  return button('pickTrain',i,trainIcon(i,b)+'<b>'+(group||name)+'</b><span class="now">'+(fresh?'<s>'+raised.was+'</s>':'')+'<em>'+(rank?now:'')+'</em></span>'+
   '<span class="pips" style="--n:'+top+';--have:'+rank+';--open:'+open+'"></span>'+
   '<small>'+(!at?Words.t('FULL'):ready(r)?price(cost,false,true):symbol('lock')+Words.t('LV ')+at)+'</small>',
   i===trainPick,false,'slab trainCell'+(can(i)?' can':!ready(r)?' shut':'')+(fresh?' trained':''))
 }),...paths.map(([side,name,rank,on,limit,,cost],k)=>button('pickTrain',9+k,symbol(side===1?'boost':'dash')+'<b>'+safe(cap(name))+'</b><span class="now">'+(on?Words.t('ON'):rank?Words.t('OWNED'):Words.t('EXTRA'))+'</span>'+
   '<span class="pips" style="--n:2;--have:'+rank+';--open:'+limit+'"></span><small>'+(rank===2?Words.t('FULL'):rank<limit?price(cost,false,true):symbol('lock')+Words.t('LV ')+(limit?7:3))+'</small>',
   trainPick===9+k,false,'slab trainCell'+(can(9+k)?' can':rank<limit?'':' shut'))),
  button('toLevel',Math.min(20,b.level+1),symbol('star')+'<b>'+Words.t('LEVEL')+'</b><span class="now">'+Words.t('LV ')+b.level+'</span><span class="pips" style="--n:20;--have:'+b.level+';--open:20"></span><small>'+(b.level===20?Words.t('FULL'):price(catalog('level')[0][4],false,true))+'</small>',null,false,'slab trainCell'+(can(11)?' can':''))]
 const grid=trainOrder.map(i=>cells[i]).join('')
 if(trainPick>8)return heroMenu(b,'<div class="trainGrid">'+grid+'</div>')+pathFoot(paths[trainPick-9],b)
 const r=rows[trainPick],[name,,now,next,,,,cost,quote,at,text]=r
 return heroMenu(b,'<div class="trainGrid" style="--age:-'+Math.round(age)+'ms">'+grid+'</div>')+
  foot(trainIcon(trainPick,b),name,at?change(now,next):now,safe(text),!at?slab('none',0,Words.t('FULLY UPGRADED'),'big',true):ready(r)?payButton('raiseTrain',quote,Words.t('UPGRADE'),cost,false,b,true):slab('toLevel',at,Words.t('OPENS AT LV ')+at,'big'))+(b.upgrades?helper(Words.t('Green: you can pay for it now.')):'')
}
// The hero menu: one list that scrolls. On top stands what this hero wears and plays, and a tap on one opens its quick menu.
const quickTitle={look:Words.t('SKIN'),moves:Words.t('ABILITIES'),tech:Words.t('PLAYSTYLE'),level:Words.t('LEVELS')}
const quickOpen=()=>tab==='fit'?fit.leveling?'level':fit.quick||'':tab==='kit'&&quickTitle[subtab]?subtab:''
const quickMenu=(body,extra='')=>'<div class="quickHead"><h2 class="title">'+quickTitle[quickOpen()]+'</h2>'+extra+
 '<button class="slab square" data-do="quickClose" data-id="0" aria-label="'+Words.html('Close')+'"><svg viewBox="0 0 32 32"><path d="M6 6l20 20M6 26L26 6"/></svg></button></div>'+body
let heroTop=0,heroPart='' // where the list stands, and the part that a link asked for
// This device can dress a hero as a beaten rival: then neither skin nor gear of the hero shows.
const asRival=who=>{const b=playerBook(who);return !live.active&&b.boss>=0&&courses[b.boss][5]===who}
const wornSkin=who=>tab==='fit'?fit.skin:asRival(who)?-1:playerBook(who).skin
const wornLook=(r,who)=>tab==='fit'&&r[0]==='skin'?fit.skin===r[1]:r[0]==='boss'&&r[1]<0?!asRival(who):r[4]&&!(tab!=='fit'&&['skin','gear'].includes(r[0])&&asRival(who))
// First the role, a line about the hero, what rivals can do and the number of the ball ability. Then [kind, group, name, what, when, how, how often]
// for the ability, the ultimate, as a ball and what is always on. The kinds are those of the lesson on the court.
const chargeNeed=who=>lessonRules()&&who<PRICED?(ultLab.code>>(who*2))&3:catalog('attributes',who)[0][1]
const heroGuide=who=>catalog('guide',who,chargeNeed(who))
const moveIcon=(kind,who,orb)=>symbol([skillIcons[who],'star','always','orb'+orbIcons[orb]][kind])
function heroSetup(b,who){
 const skin=wornSkin(who),row=catalog('look',who).find(r=>r[0]==='skin'&&r[1]===skin),[[,,,orb],...cards]=heroGuide(who)
 return '<div class="heroSetup" data-part="top">'+
  slab('quick','look','<small>'+quickTitle.look+'</small>'+(skin<0?heroThumb(who,6+b.boss%3,5+b.boss):lookThumb('skin',skin,who,b))+'<b>'+safe(cap(row?.[2]||Words.t('Boss')))+'</b>','setupTile')+
  slab('quick','moves','<small>'+quickTitle.moves+'</small>'+cards.map(([kind,,name])=>'<span>'+moveIcon(kind,who,orb)+'<b>'+safe(cap(name))+'</b></span>').join(''),'setupTile moves')+'</div>'+
  '<div class="setupStyle"><h3 class="part">'+Words.t('PLAYSTYLE')+badge(techWaits(who)&&'new')+'<small>'+Words.t('Special moves from bags. One fits in each place.')+'</small></h3>'+techSlots(who,'quickTech')+'</div>'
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
  '<h3 class="part" data-part="mastery">'+Words.t('HERO GOALS')+'<small>'+done+' / '+catalog('mastery').length+' &nbsp; '+Words.t('Long goals for this hero. Each one has a prize.')+'</small></h3>'+masterySheet()+'<h3 class="part" data-part="prestige">'+Words.t('PRESTIGE')+'</h3>'+prestigeSheet()+'</div>'
}
actions.quick=(id,key)=>{
 sure='';lookPick=-99;previewLevel=0
 if(tab==='fit')fit.quick=key;else subtab=key
 if(key==='look')lookMode='skin'
 return true
}
actions.quickTech=slot=>{actions.quick(0,'tech');techSlot=slot;return true}
actions.quickClose=()=>{if(tab==='fit')cancelFit();else{subtab='attributes';previewLevel=0;openSheet()}}
function pathFoot([side,name,rank,on,limit,action,cost,first,second],b){
 const wear=on||!rank?'':slab('path',side+1,Words.t('USE'))
 return foot(symbol(side===1?'boost':'dash'),safe(cap(name)),'',safe(rank===2?second:rank===1?first+(limit===2?' > '+second:' '+Words.t('The second upgrade opens at level 7.')):first),
  rank<limit?wear+payButton('path',action,rank?Words.t('UPGRADE'):Words.t('UNLOCK'),cost,false,b,true):on?slab('path',1,Words.t('TAKE OFF'),'big'):rank?slab('path',side+1,Words.t('USE'),'gold big'):slab('toLevel',3,Words.t('OPENS AT LV ')+3,'big'))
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
 const cell=$('.trainGrid')?.children[trainOrder.indexOf(i)],b=playerBook()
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
 queueMicrotask(()=>{const el=$('.levelRoad'),now=el?.querySelector('[aria-pressed=true]');if(now)el.scrollTop=now.offsetTop-el.offsetTop-(now.clientHeight+6)})
 const [[,step,gift],...stats]=catalog('climbTo',who,target),[,quote,,,gold,,gems,fast]=catalog('level',who)[0]
 const next=!full&&target===b.level+1,done=target<=b.level
 return '<div class="levelRoad">'+Array.from({length:20},(_,i)=>i+1).map(n=>button('previewLevel',n,'<b>'+Words.t('LV ')+n+'</b>'+(n>b.level?'':'<small>'+(n<b.level?'✓':Words.t('NOW'))+'</small>'),n===target,false,'slab'+(n<=b.level?' earned':''))).join('')+'</div>'+
  '<div class="levelGift"><strong class="title">'+Words.t('LEVEL')+' '+target+'</strong><p>'+safe(gift||Words.t('Your hero gets a little better.'))+'</p></div>'+
  '<div class="levelStats">'+stats.map(([name,was,now,had,cap],i)=>'<div'+(was===now?'':' class="grows"')+'>'+trainIcon(i,b)+'<b>'+name+'</b><span>'+(was===now?now:change(was,now))+'</span><small>'+(cap>had?Words.t('1 more upgrade'):was===now?Words.t('Stays the same'):Words.t('Better right away'))+'</small></div>').join('')+'</div>'+
  (next?foot(symbol('raise'),xpWords(b),'',Words.format('Play as {0} to get XP, or pay now.',heroes[who]),
    '<div class="tabRow">'+payButton('level',quote,Words.t('LEVEL UP'),gold,false,b,true)+(b.coins>=gold&&b.gems>=gems?slab('fastLevel',fast,price(gems,true)):'')+'</div>'):
   foot(symbol(done?'goal':'lock'),done?Words.t('YOU HAVE THIS LEVEL'):Words.t('LEVEL')+' '+target,'',done?Words.t('Now you can buy the upgrades it opened.'):step.toLocaleString('en-US')+Words.t(' XP from the level before.'),
    done?tab==='fit'?'':slab('switch','attributes',Words.t('UPGRADE'),'big'):slab('previewLevel',b.level+1,Words.t('NEXT LEVEL'),'big')))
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

// ABILITIES: everything this hero can do, a card for each. The same button does three of them.
function movesSheet(who){
 const [[,,counter,orb],...cards]=heroGuide(who)
 return '<div class="moveCards">'+cards.map(([kind,group,name,what,when,how,often])=>'<section class="moveCard" data-kind="'+kind+'">'+moveIcon(kind,who,orb)+
   '<div><div class="moveTop"><small>'+group+'</small><em>'+(kind===1?'<i></i>'.repeat(parseInt(often)):often&&(kind||who)?symbol('clock'):'')+safe(often)+'</em></div><h3>'+safe(cap(name))+'</h3>'+
   '<p>'+safe(what)+'</p>'+(when?'<p class="when">'+safe(when)+'</p>':'')+'<p class="how">'+safe(how)+(kind===2||!kind&&!who?'':' <kbd>'+(kind===1?'R':'Q')+'</kbd>')+'</p></div>'+
   '<div class="moveKeys">'+slab('watchMove',kind,symbol('play')+Words.t('DEMO'))+(kind<2&&tab!=='fit'&&roster(who)[1]?slab('toTrain',6+kind,Words.t('UPGRADE')):'')+'</div></section>').join('')+helper(Words.format('Facing {0}? {1}',heroes[who],counter))+'</div>'
}
// EDIT HERO: the ability in short.
function signature(who){
 const [,[,,name,what,,how,often]]=heroGuide(who)
 return '<div class="about signature"><h3><strong>'+symbol(skillIcons[who])+safe(name)+'</strong><em>'+(who?symbol('clock'):'')+safe(often)+'</em></h3><p>'+safe(what)+'</p><b>'+safe(how)+'</b></div>'
}
const buildHero=()=>tab==='fit'?fit.id:hero
// PLAYSTYLE: four places that work together, and every move for the open one with what it does. Moves come from bags, nothing here has a price.
let techSlot=0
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
function techSheet(){
 const who=buildHero(),tiers=techTiers(),all=catalog('techs',who).filter(r=>r[1]===techSlot)
 keepScroll('.techList')
 // What the player has stands on top.
 return techSlots(who,'techSlot',techSlot)+'<div class="techList">'+[...all.filter(r=>r[7]),...all.filter(r=>!r[7])].map(([key,slot,tier,name,path,good,cost,has,on])=>
   '<div>'+slab('watchTech',7*slot+(key&7)-1,techArt(path,has?tiers[tier].tint:'#8797c4')+'<span>'+symbol('play')+Words.t('DEMO')+'</span>','techDemo')+
   button('wearTech',!has?-1:on?8*slot:key,'<span><b>'+safe(cap(name))+'<i style="color:'+tiers[tier].tint+'">'+tiers[tier].name+'</i></b><em class="plus">'+safe(good)+'</em>'+(cost?'<em class="minus">'+safe(cost)+'</em>':'')+'</span>'+
    (on?'<strong class="on">'+symbol('goal')+Words.t('ON')+'</strong>':has?'<strong class="use">'+Words.t('USE')+'</strong>':'<strong>'+symbol('lock')+Words.t('IN BAGS')+'</strong>'),on,false,'slab techRow'+(has?'':' unowned'))+'</div>').join('')+'</div>'+
  helper(Words.t('One in each place. All four work together.'))
}
actions.techSlot=id=>{techSlot=id;$('#sheet .techList')?.remove();return true}
// What the player has is put on with a tap, and off with the next one.
actions.wearTech=code=>code<0?tip(Words.t('You find these moves in bags.')):changeBook('tech',code,()=>{cheer(1);openSheet()},buildHero())
actions.path=async id=>{
 const who=hero
 let purchase='path'
 if(id>2){
  const row=catalog('paths').find(r=>r[5]===id)
  if(!row||row[2]>=row[4])return
  purchase=await upgradeCommand('path',row[6],who,cap(row[1]))
  if(!purchase||hero!==who)return
 }
 return changeBook(purchase,id,()=>{if(id>2){fx(24);cheer(1)}openSheet()},who)
}

// LOOK: the hero on the stage wears what is tapped. Nothing is saved before EQUIP or BUY.
let lookPick=-1,lookFor=-1,lookOwned=false
const heroThumb=(who,skin,gear)=>'<span class="thumb" data-look="'+[who,skin,skin<EXCLUSIVE?gear:0].join('/')+'"></span>'
function lookThumb(type,id,who,b){
 if(type==='trail')return trailThumb(id)
 if(type==='boss')return id<0?heroThumb(who,0,0):heroThumb(who,6+id%3,5+id)
 return type==='gear'?heroThumb(who,under(b.skin),id):heroThumb(who,id,b.gear)
}
// A skin that only this hero has: its name, how rare it is and how to get it. r: a row of "look".
function suitText(r,on,draft=false){
 const [,,name,has,,cost]=r,[,rare,tint]=catalog('tiers')[r[13]]||[]
 return '<b>'+safe(cap(name))+'</b><i'+(rare?' style="--tone:'+rgb(tint)+'"':'')+(r[13]>0?' class="glow"':'')+'>'+(rare||'&nbsp;')+'</i>'+
  (on?'<small class="on">'+Words.t('ON')+'</small>':has?'<small>'+Words.t('OWNED')+'</small>':cost&&!draft?'<small>'+price(cost,true)+'</small>':'<small class="far">'+symbol('lock')+Words.t('IN BAGS')+'</small>')
}
// The page of the hero and the SHOP show the same tile.
const suitTile=(cmd,key,r,who,b,picked,on,draft)=>button(cmd,key,lookThumb('skin',r[1],who,b)+suitText(r,on,draft),picked,false,'slab lookTile suit')
// The parts of the page: the skins that only this hero has, then what is left of the ones that everybody had, and the other lists.
const lookParts=rows=>[['skin','',r=>r[13]>=0||!r[1]],['skin',Words.t('OLD SKINS'),r=>r[13]<0&&r[1]],['gear',Words.t('GEAR'),()=>true],['trail',Words.t('TRAILS'),()=>true],...live.active||tab==='fit'||rows.filter(r=>r[0]==='boss').length<2?[]:[['boss',Words.t('RIVALS'),()=>true]]]
// Everything this hero can wear, in one list. What is owned is worn with the tap.
function lookSheet(b,who){
 const rows=catalog('look',who),parts=lookParts(rows),on=r=>wornLook(r,who)
 if(!parts.some(k=>k[0]===lookMode))lookMode='skin'
 const all=rows.filter(r=>r[0]===lookMode)
 if(lookFor!==who||!all.some(r=>r[1]===lookPick))lookPick=(all.find(on)||all[0])[1]
 lookFor=who
 const [cmd,id,name,has,,cost,text,,quote,,,,from]=all.find(r=>r[1]===lookPick),worn=on(all.find(r=>r[1]===lookPick)),key=sureKey('skin',who,quote,cost)
 const covered=cmd==='gear'&&wornSkin(who)>=EXCLUSIVE // his skin has its own on the head: gear is shown on Classic
 tryOn=cmd==='boss'?id<0?{skin:b.skin,gear:b.gear}:{skin:6+id%3,gear:5+id}:{[cmd]:id,...covered?{skin:0}:{}}
 if(cmd==='trail'&&id)$('.character .heroSpace').innerHTML=trailPreview(id)
 keepScroll('.lookGrid')
 const to=cmd==='trail'&&id===5?'heroes/mastery':from||'shop/today'
 const lack=cmd==='skin'&&cost&&!has&&tab!=='fit'?needs(cost,true,b):''
 const how=cmd==='boss'?Words.t('Beat this rival in World Tour.'):cmd==='gear'?Words.t('Comes from bags and the SHOP.'):Words.t('Comes from bags, the shop and hero goals.')
 return '<div class="lookGrid">'+parts.map(([part,label,mine],n)=>{
   const list=rows.filter(r=>r[0]===part&&mine(r)),here=r=>part===cmd&&r[1]===id
   if(!list.length)return ''
   const tiles=list.filter(r=>!lookOwned||r[3]||here(r)).map(r=>n?button('pickLook',part+'/'+r[1],lookThumb(part,r[1],who,b)+'<b>'+safe(cap(r[2]))+'</b>'+
    (on(r)?'<small class="on">'+Words.t('ON')+'</small>':r[3]?'<small>'+Words.t('OWNED')+'</small>':'<small>'+symbol('lock')+'</small>'),here(r),false,'slab lookTile'+(r[3]?'':' shut')):suitTile('pickLook',part+'/'+r[1],r,who,b,here(r),on(r),tab==='fit')).join('')
   return '<h3 class="part">'+(label||Words.t('SKINS'))+'<small>'+list.filter(r=>r[3]).length+' / '+list.length+'</small></h3>'+(n?tiles:'<div class="suits">'+tiles+'</div>')
  }).join('')+'</div>'+
  foot(cmd==='trail'?trailThumb(id):lookThumb(cmd,id,who,b),safe(cap(name)),lack,cmd==='skin'?facts(text):safe(!has?how:cmd==='trail'?Words.t('Your throws leave this trail.'):covered?Words.t('Your skin has its own. You see gear on Classic.'):Words.t('In your collection.')),
   (cmd==='skin'?slab('gallery',id,Words.t('BIG VIEW')):'')+(worn?slab('none',0,Words.t('IN USE'),'big',true):has?slab('wear',id,Words.t('USE'),'gold big'):tab==='fit'?slab('none',0,symbol('lock'),'big',true):lack?getMore(true,'big'):cost&&cmd==='skin'?payButton('buySkin',id,sure===key?Words.t('YES, BUY IT'):Words.t('BUY'),cost,true,b):cmd==='boss'?slab('visit','play/tour',Words.t('WORLD TOUR'),'big'):to==='rewards/bags'?slab('visit',to,Words.t('TO THE BAGS'),'aqua big'):slab('visit',to,to==='heroes/mastery'?Words.t('HERO GOALS'):to==='rewards/pass'?Words.t('BALL PASS'):Words.t('TO THE SHOP'),'big')))+
  helper(Words.t('Only this hero has these skins.'))
}
// A page that is painted again keeps its place in the list and finds its pictures.
function keepScroll(css){
 const top=$('#sheet '+css)?.scrollTop
 queueMicrotask(()=>{
  const el=$('#sheet '+css)
  if(el&&top!=null)el.scrollTop=top
  else{el?.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});if(el?.scrollTop<60)el.scrollTop=0}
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
 return changeBook(cmd,wearCode(cmd,id),()=>{cheer(1);openSheet()},who)
}
actions.buySkin=id=>{
 const who=hero,row=catalog('look',who).find(r=>r[0]==='skin'&&r[1]===id)
 if(!row||row[3]||!row[5]||!confirmed(sureKey('skin',who,row[8],row[5])))return
 const was=playerBook(who)
 return changeBook('skin',row[8],()=>boughtLook('skin',id,cap(row[2]),who,!was.skin,was),who)
}
// Bought. The hero shows it. It is worn at once when the plain one was on, else EQUIP waits.
function boughtLook(cmd,id,name,who,plain,was){
 if(cmd==='skin'||cmd==='gear'){
  const row=catalog('look',who).find(r=>r[0]===cmd&&r[1]===id)
  openSheet();return showAward([cmd,cmd==='gear'?9:id<6?3:5,who,id,name,cmd==='gear'?Words.t('Gear'):Words.t('Skin'),true,cmd==='gear'?1:2,1,2,cmd==='gear'?'':row?.[6]||'',0])
 }
 fx(24);cheer(2)
 const worn=catalog('look',who).find(r=>r[0]===cmd&&r[1]===id)?.[4]
 openSheet()
 const now=playerBook(who),to=$('#sheet .foot')
 payChips('#diamond',to,was.gems,now.gems);payChips('#coin',to,was.coins,now.coins)
 tip(name+(plain||worn?Words.t(' is now on ')+heroes[who]+'.':Words.t(' is yours.')))
 // The purchase is still closing. Wear it right after.
 if(plain&&!worn)setTimeout(()=>{if(!working&&view==='setup')changeBook(cmd,wearCode(cmd,id),()=>openSheet(),who)},0)
}
// Titles are chosen on MY PROFILE.
function clothesList(type,rows){
 const items=rows.filter(item=>item[0]===type)
 return '<div class="items inventory">'+items.map(([cmd,i,label,has,on,,goal])=>slab(cmd,i,'<span>'+safe(cap(label))+'<small>'+(on?Words.t('IN USE'):has?Words.t('USE'):goal||Words.t('LOCKED'))+'</small></span>','piece',!has||on,on)).join('')+'</div>'+
  helper(items.filter(r=>r[3]).length+' / '+items.length+Words.t(' owned')+Words.t('    /    You get titles for medals and hero goals.'))
}

function masterySheet(){
 const rows=catalog('mastery')
 return '<div class="tasks">'+rows.map(([i,name,n,total,gift])=>'<div class="'+(n>=total?'done':'')+(i===6?' all':'')+'"><b>'+safe(name)+'</b><span>'+Math.min(n,total)+' / '+total+'</span>'+'<small>'+symbol(n>=total?'goal':'gift')+safe(gift)+'</small>'+tinyBar(n,total)+'</div>').join('')+'</div>'
}
function gearSheet(b){
 if(subtab==='paths')subtab='attributes'
 if(subtab==='mastery'||subtab==='prestige'){heroPart=subtab;subtab='attributes'}
 $('#sheet').dataset.part=subtab;tryOn=null;prestigeHero=hero;$('#openEmotes').hidden=!roster(hero)[1]
 if(!roster(hero)[1]){$('#sheet').dataset.part='locked';return lockedSheet(b,hero)}
 return subtab==='attributes'?upgradeSheet(b):quickBody(b,hero)
}
function quickBody(b,who){
 const key=quickOpen()
 return key==='look'?quickMenu(lookSheet(b,who),button('lookOwned',0,Words.t('ONLY MINE'),lookOwned,false,'slab')):
  key==='tech'?quickMenu(techSheet(),tab==='fit'?'':'<span class="found"><small>'+Words.html('YOUR MOVES')+'</small>'+Words.format('{0} OF {1}',catalog('techs',who).filter(r=>r[7]).length,28)+'</span>'+slab('visit','rewards/bags',Words.t('MORE IN BAGS'),'aqua')):
  quickMenu(key==='level'?levelSheet(b,who):movesSheet(who))
}

function fitSheet(){
 const {id,skin}=fit,b=playerBook(id)
 tryOn=null
 paintCharacter(b,id);heroColumn(id)
 const looks=catalog('look',id).filter(r=>r[0]==='skin'),worn=looks.find(r=>r[1]===skin)
 if(worn)Object.assign(gearPreview,{skin,gear:b.gear})
 queueMicrotask(mountThumbs)
 const name=heroes[id];$('#sheet').dataset.part=fit.leveling?'level':'edit'
 if(fit.back!=='tour'&&!roster(id)[1]){$('#sheet').dataset.part='locked';return lockedSheet(b,id)}
 if(fit.leveling||fit.quick)return quickBody(b,id)
 return '<div class="heroMenu">'+heroSetup(b,id)+signature(id)+'</div>'+
  '<div class="acts">'+slab('fitCancel',0,Words.t('CANCEL'))+slab('fitDone',0,Words.format('PLAY AS {0}',name),'gold big')+'</div>'+helper(Words.t('Tap a card to change it.'))
}
actions.quickFit=()=>startFit()
actions.gallery=id=>openGallery(tab==='fit',tab==='fit'?-1:id)
actions.fitCancel=()=>cancelFit()
actions.fitDone=()=>saveFit()
actions.looks=(id,key)=>{
 if(key==='frame'||key==='title'){trialFrame=-1;profileTab=key;return openSheet('profile')}
 lookMode=key;subtab='look';return openSheet('kit')
}
const watchDemo=(kind,tech)=>tab==='fit'?fitLesson(kind,tech):playLesson(kind,hero,gearPreview.skin,gearPreview.gear,bookData.level,tech)
actions.watchMove=kind=>watchDemo(kind)
actions.watchTech=tech=>watchDemo(4,tech)
