// HEROES: the left column, UPGRADE, LOADOUT, LOOK, MASTERY and the quick fitting.
// A fitting is a draft. Use the selected account's inventory, never the shop.
let fit=null
Object.assign(iconPaths,{
 run:'<path fill="currentColor" stroke="none" d="M4 12 18 10 26 22 42 27Q46 29 45 37H8Z"/><path d="M4 43h41M2 20h5M1 28h6"/>',
 steps:'<path d="M8 40V28h12V16h12V6"/><path d="m26 12 6-7 7 7M27 41l14-14"/>',
 clock:'<circle cx="24" cy="26" r="17"/><path d="M24 16v11l8 5M18 3h12"/>',
 play:'<path fill="currentColor" stroke="none" d="M12 6 40 24 12 42Z"/>',
 lock:'<path fill="currentColor" stroke="none" d="M8 21h32v23H8Z"/><path d="M15 21v-7a9 9 0 0 1 18 0v7"/>'
})
function cancelFit(){
 if(fit.build){fit.build=false;return openSheet('fit')}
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
async function saveFit(){
 const {id,skin,move,back}=fit
 if(!catalog('ability',id).some(([i,,,owned])=>i===move&&owned))return
 if(skin>=0&&!catalog('look',id).some(([cmd,i,,owned])=>cmd==='skin'&&i===skin&&owned))return
 const b=playerBook(id),quiet=()=>{}
 if(skin>=0&&b.skin!==skin&&!await changeBook('skin',wearCode('skin',skin),quiet,id))return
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
  const id=+btn.dataset.pick,mark=!off&&tab!=='store'&&!!playerBook(id).upgrades
  btn.setAttribute('aria-pressed',id===who);btn.disabled=off||fixed&&id!==who
  if(mark!==!!btn.querySelector('.badge')){btn.querySelector('.badge')?.remove();if(mark)btn.insertAdjacentHTML('beforeend',badge(true))}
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
 const full=b.level===20,cost=full?0:catalog('level',who)[0][4],count=full?Words.t('MAX LEVEL'):b.xp+' / '+b.xpTarget+' XP'
 link.innerHTML='<span><b>'+Words.t('LV ')+b.level+'</b><small>'+count+'</small>'+tinyBar(full?1:b.xp,full?1:b.xpTarget)+'</span>'+
  '<strong>'+(open?Words.t('BACK'):full?Words.t('LEVELS'):Words.t('LEVEL UP')+' '+price(cost))+'</strong>'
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

// UPGRADE: nine things to train. The cheapest one that can be paid is chosen first.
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
 const cells=rows.map((r,i)=>{
  const [name,group,now,,rank,open,top,cost,,at]=r,fresh=age<650&&raised.i===i
  return button('pickTrain',i,trainIcon(i,b)+'<b>'+(group||name)+'</b><span class="now">'+(fresh?'<s>'+raised.was+'</s>':'')+'<em>'+now+'</em></span>'+
   '<span class="pips" style="--n:'+top+';--have:'+rank+';--open:'+open+'"></span>'+
   '<small>'+(!at?Words.t('FULL'):ready(r)?price(cost):symbol('lock')+Words.t('LV ')+at)+'</small>',
   i===trainPick,false,'slab trainCell'+(ready(r)&&cost<=b.coins?' can':!ready(r)?' shut':'')+(fresh?' trained':''))
 }).join('')
 const r=rows[trainPick],[name,,now,next,,,,cost,quote,at,text]=r
 return '<div class="trainGrid" style="--age:-'+Math.round(age)+'ms">'+cells+'</div>'+
  foot(trainIcon(trainPick,b),name,at?change(now,next):now,safe(text),!at?slab('none',0,Words.t('FULLY TRAINED'),'big',true):ready(r)?payButton('raiseTrain',quote,Words.t('TRAIN'),cost,false,b,true):slab('toLevel',at,Words.t('OPENS AT LV ')+at,'big'))+
  helper(Words.t('Online matches count half of this. Ranked counts none.'))
}
actions.pickTrain=id=>{trainPick=id;raised=null;return true}
actions.toLevel=id=>{subtab='level';previewLevel=Math.min(id,20);return true}
actions.toTrain=id=>{subtab='attributes';trainPick=id;trainFor=hero;return true}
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
function levelSheet(b,who=hero){
 const full=b.level===20,target=previewLevel||Math.min(b.level+1,20),start=Math.floor((target-1)/5)*5+1
 const [[,step,gift],...stats]=catalog('climbTo',who,target),[,quote,,,gold,,gems,fast]=catalog('level',who)[0]
 const next=!full&&target===b.level+1,done=target<=b.level
 return '<div class="levelRoad">'+slab('previewLevel',start-1,'‹','square',start===1)+[0,1,2,3,4].map(n=>button('previewLevel',start+n,'<b>'+(start+n)+'</b><small>'+(start+n<b.level?'✓':start+n===b.level?Words.t('NOW'):Words.t('LV'))+'</small>',start+n===target,false,'slab'+(start+n<=b.level?' earned':''))).join('')+slab('previewLevel',start+5,'›','square',start===16)+'</div>'+
  '<div class="levelGift"><strong class="title">'+Words.t('LEVEL')+' '+target+'</strong><p>'+safe(gift||Words.t('Your hero gets a little better at everything.'))+'</p></div>'+
  '<div class="levelStats">'+stats.map(([name,was,now,had,cap],i)=>'<div>'+trainIcon(i,b)+'<b>'+name+'</b><span>'+(was===now?now:change(was,now))+'</span><small>'+(cap>had?Words.t('+1 step to train'):Words.t('No new step'))+'</small></div>').join('')+'</div>'+
  (next?foot(symbol('star'),b.xp+' / '+b.xpTarget+' XP','',Words.t('Play as ')+heroes[who]+Words.t(' to get there. A match gives up to 50 XP.'),
    '<div class="tabRow">'+payButton('level',quote,Words.t('LEVEL UP'),gold,false,b,true)+(b.coins>=gold&&b.gems>=gems?slab('fastLevel',fast,price(gems,true)):'')+'</div>'):
   foot(symbol(done?'goal':'lock'),done?Words.t('YOU HAVE THIS LEVEL'):Words.t('LEVEL')+' '+target,'',done?Words.t('Train the steps it opened.'):step+Words.t(' XP from the level before.'),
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

// LOADOUT: ability, ultimate, ball move, playstyle.
let loadPart='ability',stylePick=-1,talents=false
const chips=(cmd,list,on)=>'<div class="tabRow chips">'+list.map(([k,t])=>button(cmd,k,t,k===on,false,'slab')).join('')+'</div>'
const picks7=(cmd,items,on)=>'<div class="picks7">'+items.map(([icon,name,note,extra],i)=>button(cmd,i,icon+'<b>'+name+'</b><small>'+note+'</small>',i===on,false,'slab pickTile '+(extra||''))).join('')+'</div>'
function abilityPart(b,who,cmd,n,on){
 const rows=catalog('ability',who),[,label,,owned,,cost,,what,when,,seconds]=rows[n]
 return picks7(cmd,rows.map(([i,name,,has,,price1])=>[symbol(skillIcons[i]),name,i===on?Words.t('ON'):has?Words.t('OWNED'):b.picks?Words.t('FREE'):price(price1,true),i===on?'worn':has?'':'shut']),n)+
  '<div class="about"><h3>'+label+' <em>'+(seconds?symbol('clock')+Words.t('every ')+seconds+' s':Words.t('every throw'))+'</em></h3><p>'+safe(what)+'</p><p class="when">'+safe(when)+'</p></div>'
}
function abilitySheet(b){
 const n=chosenSkill>=0?chosenSkill:b.move,[,label,,owned,on,cost]=catalog('ability')[n],key=sureKey('ability',hero,n,cost)
 return abilityPart(b,hero,'pickMove',n,b.move)+'<div class="acts">'+demo('watchStat',2)+
  (on?slab('toTrain',6,trainIcon(6,b)+Words.t('TRAIN'))+slab('none',0,Words.t('EQUIPPED'),'big',true):owned?slab('ability',n,Words.t('EQUIP')+' '+label,'gold big'):
   b.picks?slab('ability',n,sure===key?Words.t('CONFIRM'):Words.t('USE FREE PICK'),'gold big'):payButton('ability',n,sure===key?Words.t('CONFIRM'):Words.t('UNLOCK'),cost,true,b))+'</div>'
}
const chargeNeed=who=>{const [,normal]=catalog('attributes',who)[0];return lessonRules()?(ultLab.code>>(who*2))&3:normal}
function ultimateSheet(b){
 const [name,,rule,,,,,,when]=catalog('attributes')[0],need=chargeNeed(hero)
 return '<div class="about ultimate"><i class="footArt">'+symbol('star')+'</i><h3>'+cap(name)+'</h3><p>'+safe(rule)+'</p><p class="when">'+safe(when)+'</p>'+
   '<div class="charges">'+Array.from({length:need},()=>'<i></i>').join('')+'<span>'+need+(need===1?Words.t(' takedown or catch charges it'):Words.t(' takedowns or catches charge it'))+'</span></div></div>'+
  '<div class="acts">'+demo('watchStat',1)+slab('toTrain',7,symbol('star')+Words.t('TRAIN'),'big')+'</div>'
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
function styleSheet(b){
 const styles=catalog('style'),paths=catalog('paths'),third=catalog('ability')[b.move]
 const items=[...styles.map(([i,name,help,can,on,need])=>({cmd:'style',id:i,icon:['shirt','boost','parry','star'][i],name,text:i?help:Words.t('The plain hero. Nothing is stronger, nothing is weaker.'),on,has:can,need,group:Words.t('STYLE')})),
  ...paths.map(([side,name,rank,on,limit,action,cost,first,second])=>({cmd:'path',id:rank?on?1:side+1:action,icon:side===1?'boost':'dash',name:cap(name),text:rank===2?second:rank===1?first+(limit===2?'':' '+Words.t('Rank 2 opens at level 7.')):first,on,has:rank>0,need:limit?0:3,cost:!rank&&limit?cost:0,up:rank===1&&limit===2?[action,cost,second]:null,group:Words.t('PATH')})),
  {cmd:'variant',id:1-b.variant,icon:skillIcons[b.move],name:cap(third[6]),text:Words.t('Another version of ')+third[1]+'.',on:b.variant===1,has:b.level>=12,need:12,group:third[1]}]
 if(stylePick<0||stylePick>6)stylePick=Math.max(0,items.findIndex(x=>x.on))
 const q=items[stylePick],off=q.cmd!=='style'&&q.on
 return '<div class="styleGrid">'+items.map((x,i)=>button('pickStyle',i,symbol(x.icon)+'<b>'+safe(cap(x.name))+'</b><small>'+(x.on?Words.t('ON'):x.has?x.group:x.need?symbol('lock')+Words.t('LV ')+x.need:price(x.cost))+'</small>',i===stylePick,false,'slab trainCell'+(x.on?' worn':x.has||x.cost?'':' shut')+(x.up&&x.up[1]<=b.coins||x.cost&&x.cost<=b.coins?' can':''))).join('')+'</div>'+
  foot(symbol(q.icon),safe(cap(q.name)),'',safe(q.up?q.text+' > '+q.up[2]:q.text),
   q.cost?payButton('path',q.id,Words.t('UNLOCK'),q.cost,false,b,true):q.up?(q.on?'':slab('path',q.id,Words.t('EQUIP')))+payButton('path',q.up[0],Words.t('UPGRADE'),q.up[1],false,b,true):
   !q.has?slab('none',0,Words.t('OPENS AT LV ')+q.need,'big',true):off?slab(q.cmd,q.id,Words.t('TAKE OFF'),'big'):q.on?slab('none',0,Words.t('EQUIPPED'),'big',true):slab(q.cmd,q.id,Words.t('EQUIP'),'gold big'))+
  helper(Words.t('One style and one path at a time. Switching is free.'))
}
actions.loadPart=(id,key)=>{loadPart=key;talents=false;sure='';return true}
actions.pickStyle=id=>{stylePick=id;return true}
actions.pickMove=id=>{chosenSkill=id;sure='';return true}
actions.ability=async id=>{
 const who=hero,[,name,,own,,cost]=catalog('ability',who)[id]
 if(!own&&!confirmed(sureKey('ability',who,id,cost)))return
 return changeBook('ability',id,()=>{fx(own?15:24);cheer(own?1:2);openSheet();tip(name+Words.t(' equipped on ')+heroes[who]+'.')},who)
}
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
function lookSheet(b){
 const keys=[['skin',Words.t('SKINS')],['gear',Words.t('GEAR')],['trail',Words.t('TRAILS')]]
 if(!live.active)keys.push(['boss',Words.t('RIVALS')])
 if(!keys.some(k=>k[0]===lookMode))lookMode='skin'
 const all=catalog('look').filter(r=>r[0]===lookMode),mine=all.filter(r=>r[3])
 if(lookFor!==hero||!all.some(r=>r[1]===lookPick))lookPick=(all.find(r=>r[4])||all[0])[1]
 lookFor=hero
 const items=lookOwned?all.filter(r=>r[3]||r[1]===lookPick):all
 const [cmd,id,name,has,on,cost,text,tone,quote,,reason]=all.find(r=>r[1]===lookPick),key=sureKey('skin',hero,quote,cost)
 tryOn=cmd==='boss'?id<0?{skin:b.skin,gear:b.gear}:{skin:6+id%3,gear:5+id}:{[cmd]:id}
 if(cmd==='trail'&&id)$('.character .heroSpace').innerHTML=trailPreview(id)
 keepScroll('.lookGrid')
 const how=cmd==='boss'?Words.t('Beat this rival in World Tour.'):reason||(cmd==='gear'?Words.t('Comes from bags and the SHOP.'):Words.t('Comes from bags, daily offers and mastery.'))
 return '<div class="lookBar">'+chips('lookPart',keys,lookMode)+button('lookOwned',0,(lookOwned?Words.t('OWNED'):Words.t('ALL'))+' <small>'+mine.length+' / '+all.length+'</small>',lookOwned,false,'slab')+'</div>'+
  '<div class="lookGrid">'+items.map(([type,i,label,own,worn,cost1,,c])=>button('pickLook',i,lookThumb(type,i,hero,b)+'<b>'+safe(cap(label))+'</b>'+(worn?'<small class="on">'+Words.t('ON')+'</small>':own?'<small>'+Words.t('OWNED')+'</small>':'<small>'+(cost1?price(cost1,true):symbol('lock'))+'</small>'),i===lookPick,false,'slab lookTile'+(own?'':' shut'))).join('')+'</div>'+
  foot(cmd==='trail'?trailThumb(id):'<span class="swatch" style="--dye:'+(cmd==='skin'?rgb(tone):colors[hero])+'"></span>',safe(cap(name)),'',safe(has?cmd==='skin'?text:cmd==='trail'?Words.t('Your throws leave this trail.'):Words.t('In your collection.'):cost?text:how),
   (cmd==='skin'?slab('gallery',id,Words.t('BIG VIEW')):'')+(on?slab('none',0,Words.t('EQUIPPED'),'big',true):has?slab('wear',id,Words.t('EQUIP'),'gold big'):cost&&cmd==='skin'?payButton('buySkin',id,sure===key?Words.t('CONFIRM'):Words.t('BUY'),cost,true,b):cmd==='boss'?slab('visit','play/tour',Words.t('WORLD TOUR'),'big'):slab('visit',cmd==='skin'?'rewards/missions':'shop/today',cmd==='skin'?Words.t('HOW TO EARN'):Words.t('TO THE SHOP'),'big')))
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
actions.lookPart=(id,key)=>{lookMode=key;lookPick=-99;sure='';$('#sheet .lookGrid').scrollTop=0;return true}
actions.lookOwned=()=>{lookOwned=!lookOwned;return true}
actions.pickLook=id=>{lookPick=id;sure='';cheer(.5);return true}
actions.wear=id=>{
 const cmd=lookMode
 return changeBook(cmd,wearCode(cmd,id),()=>{fx(15);cheer(1);openSheet()},hero)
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
 if(['style','paths'].includes(subtab)){loadPart='style';subtab='ability'}
 $('#sheet').dataset.part=subtab;tryOn=null
 if(subtab==='attributes')return upgradeSheet(b)
 if(subtab==='level')return levelSheet(b)
 if(subtab==='ability')return chips('loadPart',[['ability',Words.t('ABILITY')],['ultimate',Words.t('ULTIMATE')],['ball',Words.t('BALL MOVE')],['style',Words.t('PLAYSTYLE')]],loadPart)+
  (loadPart==='ability'?abilitySheet(b):loadPart==='ultimate'?ultimateSheet(b):loadPart==='ball'?ballSheet(b,hero):styleSheet(b))
 if(subtab==='look')return lookSheet(b)
 const bar=chips('switch',[['mastery',Words.t('TASKS')],['prestige',Words.t('PRESTIGE')]],subtab)
 if(subtab==='prestige'){prestigeHero=hero;return bar+prestigeSheet()}
 return bar+masterySheet()
}

function fitSheet(){
 const {id,move,skin,inspect,back}=fit,b=playerBook(id)
 paintCharacter(b,id);heroColumn(id)
 const looks=catalog('look',id).filter(r=>r[0]==='skin'),worn=looks.find(r=>r[1]===skin)
 if(worn)Object.assign(gearPreview,{skin,gear:b.gear})
 const name=heroes[id];$('#sheet').dataset.part=fit.leveling?'level':'edit'
 if(fit.leveling)return levelSheet(b,id)
 if(fit.build)return ballSheet(b,id)+'<div class="acts">'+slab('fitCancel',0,Words.t('DONE'),'gold big')+'</div>'
 const builds=catalog('builds',id),orb=builds[0][1+builds[0][0]]%7,[ult]=catalog('attributes',id)[0],need=chargeNeed(id)
 const chip=(cmd,key,icon,small,big)=>slab(cmd,key,symbol(icon)+'<b>'+big+'</b><small>'+small+'</small>','tile')
 return abilityPart(b,id,'fitMove',inspect,move)+
  '<div class="fitChips">'+chip('showBuild',0,'orb'+orbIcons[orb],Words.t('Ball move'),builds[1+orb][0])+chip('gallery',0,'shirt',Words.t('Skin'),safe(cap(worn?.[2]||Words.t('Boss'))))+
   chip('fitLesson',1,'play',Words.t('Ultimate')+' '+need+'x',cap(ult))+chip('fitLesson',0,'play',Words.t('Demo'),techniques[id][inspect])+'</div>'+
  '<div class="acts">'+slab('fitCancel',0,Words.t('CANCEL'))+(inspect!==move?slab('none',0,Words.t('UNLOCK IT IN LOADOUT'),'big',true):slab('fitDone',0,Words.t('EQUIP')+' '+name,'gold big'))+'</div>'
}
actions.quickFit=()=>startFit()
actions.showBuild=()=>{fit.build=true;talents=false;return true}
actions.fitMove=id=>{
 if(fit.inspect===id)return fitLesson(0)
 fit.inspect=id
 if(catalog('ability',fit.id)[id][3])fit.move=id
 return true
}
actions.fitLesson=id=>fitLesson(id)
actions.gallery=id=>openGallery(tab==='fit',tab==='fit'?-1:id)
actions.fitCancel=()=>cancelFit()
actions.fitDone=()=>saveFit()
actions.looks=(id,key)=>{
 if(key==='frame'||key==='title'){trialFrame=-1;profileTab=key;return openSheet('profile')}
 lookMode=key;subtab='look';return openSheet('kit')
}
actions.watchStat=id=>{
 const ability=id===2&&chosenSkill>=0?chosenSkill:bookData.move
 return playLesson(id===2?0:id,hero,ability,gearPreview.skin,gearPreview.gear,bookData.level,!catalog('ability')[ability][3])
}
