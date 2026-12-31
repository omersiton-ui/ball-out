// SHOP: the store pages.
// Keep preview state separate from the party roster and the equipped match hero.
let marketHero=0,marketIndex=0,shopToken=''
const rareTint=['#ffdb39','#43e6ff','#ce94ff','#ff86c8']
const departments=['shelf','shop','exchange']
function browseMarket(key,h){
 shopMode=departments.includes(key)?key:'shelf';marketHero=h;marketIndex=-1
 shopToken='';sure='';frontTime=0
}
// Its tabs keep the hero that the player looks at. From any other page the shop opens with his own.
const enterMarket=key=>browseMarket(key,view==='setup'&&tab==='store'?marketHero:roster(hero)[1]?hero:myHero)
function offerings(){
 // The visor and the money exchange come from the same shelf of the catalog.
 const rows=catalog('storeFront',marketHero,shopMode==='shelf'?0:1),looks=catalog('look',marketHero).filter(r=>r[13]>=0)
 const list=(shopMode==='shop'?rows.filter(r=>r[2]===9):shopMode==='exchange'?rows.filter(r=>r[2]<=2):rows).map(
  ([idx,name,type,id,cost,gems,owned,equipped,tint,detail,equip,caption,cmd])=>({idx,name,type,id,cost,gems,owned,equipped,tint:rgb(tint),detail,equip,caption,cmd}))
 // The skins of this hero: the one that is for sale, then what only bags have, and last the first one, which everybody owns.
 if(shopMode==='shop')list.unshift(...[...looks.slice(1),looks[0]].map(row=>{
  const [,id,name,owned,on,cost,detail,tone,quote]=row
  return {idx:quote,name,type:5,id,cost,gems:true,owned,equipped:on,tint:rgb(tone),detail,equip:'skin',cmd:'skin',row}
 }))
 for(const q of list)if(q.type===5&&!q.owned)q.save=Math.max(0,(looks.find(r=>r[1]===q.id)?.[9]||0)-q.cost)
 // The large place of the day: on some days one very rare bag, for diamonds. It leaves with the offers of that day.
 const [rare]=shopMode==='shelf'?catalog('rareBag',marketHero):[]
 if(rare){
  const [idx,id,name,help,cost,opened,...odds]=rare,tiers=catalog('tiers')
  list.unshift({idx,name,type:20,id,cost,gems:true,owned:opened,equipped:opened,tint:rareTint[id],cmd:'open',
   detail:help,more:id===3?Words.format('Most often for {0}.',heroes[marketHero]):id?Words.t('Every hero can use what is inside.'):'',odds:id?odds.map((n,t)=>n?tiers[t][1]+' '+n+'%':'').filter(Boolean).join('  /  '):Words.t('The same chances as a Legend bag that you win.')})
 }
 // Else a hero whom the player can get. The page of that hero sells them, not this one.
 const guest=shopMode==='shelf'&&!rare?catalog('shelfDay',marketHero)[0][3]:-1
 if(guest>=0){
  const [,,cost,gems]=roster(guest),b=playerBook(guest)
  list.unshift({idx:guest,name:heroes[guest],type:10,id:guest,cost,gems,tint:colors[guest],cmd:'meet',detail:catalog('guide',guest)[0][1],odds:cap(b.role)})
 }
 for(const q of list)q.token=[marketHero,q.cmd,q.idx,q.cost,+q.owned].join('-')
 // What the player already has goes to the end.
 return shopMode==='shop'?list.sort((a,b)=>a.owned-b.owned):list
}
// The shelf really rotates every day. A changed quote always needs a new tap.
let marketMinute=0,marketLastSync=-1
function rotationClock(){
 const online=live.active,now=Date.now()+(online?live.delta||0:0)
 const date=new Date(now),offset=online?0:-date.getTimezoneOffset()
 const today=Math.floor((now+offset*60000)/86400000)
 const next=online?(today+1)*86400000:new Date(date.getFullYear(),date.getMonth(),date.getDate()+1).getTime()
 const seconds=Math.max(1,Math.ceil((next-now)/1000))
 return {today,label:[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':')}
}
let homeDay=0
function tickShelf(t){
 if(t<marketMinute||working||awardActive||rise||showcase||$('#question').open)return
 marketMinute=t+1000
 const clock=$('#refreshShelf'),{today,label}=rotationClock()
 if(view==='menu'){ // a new day comes to an open Home too
  if(homeDay===today||live.active&&(live.busy||!fresh()))return
  const first=!homeDay;homeDay=today
  if(!first)live.active?liveAction('sync',0).then(refreshMenu).catch(()=>{}):refreshMenu()
  return
 }
 if(!clock)return
 if(clock.dataset.day===String(today)){
  if(clock.textContent!==label)clock.textContent=label
  return
 }
 if(!live.active){shopToken='';openSheet();return}
 if(marketLastSync!==today&&!live.busy&&fresh()){
  marketLastSync=today;shopToken=''
  liveAction('sync',0).then(()=>{if(view==='setup'&&tab==='store')openSheet()}).catch(()=>tip(Words.t('Close the shop and open it again.')))
 }
}
// What it is, on this hero.
function offerArt(q,b){
 return q.type===20?bagSVG(2):q.type===10?heroThumb(q.id,0,0):lookThumb(q.equip,q.id,marketHero,b)
}
const kindName=q=>q.type===20?Words.t('RARE BAG'):q.type===10?Words.t('NEW HERO'):q.type===8?Words.t('Trail'):q.type===9?Words.t('Gear'):Words.t('Skin')
// The one gold button of the shop. The same button asks once more before it spends.
function buyButton(q,b){
 if(q.equipped)return slab('none',0,q.type===20?Words.t('OPENED'):Words.t('IN USE'),'big',true)
 if(q.owned)return slab('buyItem',q.token,Words.t('USE'),'gold big')
 if(q.type===10)return slab('meet',q.id,Words.format('SEE {0}',q.name),'gold big')
 if(!q.cost)return slab('visit','rewards/bags',Words.t('TO THE BAGS'),'aqua big')
 const again=shopToken===q.token
 return payButton('buyItem',q.token,again?Words.t('YES, BUY IT'):Words.t('BUY'),q.cost,q.gems,b)
}
function storeSheet(){
 const h=marketHero,b=playerBook(h),items=offerings()
 // The page opens on the first thing for this hero, so that they stand there and wear it.
 if(marketIndex<0)marketIndex=items.findIndex(q=>q.type<10)
 marketIndex=clamp(marketIndex,0,items.length-1)
 const q=items[marketIndex],name=heroes[h]
 $('#sheet').dataset.part=shopMode;$('#setup').dataset.part=shopMode;heroColumn(h)
 const dress=q.type===5?{skin:q.id}:q.type===9?{gear:q.id,skin:under(b.skin)}:q.type===8?{trail:q.id}:{}
 const worn=dress.skin??b.skin
 tryOn=q.type===10?{h:q.id,skin:0,gear:0,trail:0,tint:parseInt(q.tint.slice(1),16)}:{h,skin:b.skin,gear:b.gear,trail:b.trail,...dress,tint:q.type===8?parseInt(q.tint.slice(1),16):catalog('look',h).find(r=>r[0]==='skin'&&r[1]===worn)?.[7]??0x92cdff}
 const money=q.type<=2
 $('#heroRole').dataset.shop=money?Words.t('YOUR COINS'):cap(q.name)
 $('#heroLine').dataset.shop=money?Words.t('All your heroes share them.'):q.odds?q.odds:Words.t('for ')+name+(q.equipped?'  /  '+Words.t('in use'):q.owned?'  /  '+Words.t('owned'):'')
 if(q.type===8)$('.character .heroSpace').innerHTML=trailPreview(q.id)
 if(shopMode==='exchange')return exchangeSheet(items,b)
 const card=(p,i)=>button('shopCard',i,offerArt(p,b)+'<i>'+(p.save?Words.t('SAVE')+' '+price(p.save,true):cap(kindName(p)))+'</i><b>'+safe(cap(p.name))+'</b><small'+(p.equipped?' class="on"':'')+'>'+
  (p.equipped?p.type===20?Words.t('OPENED'):Words.t('ON'):p.owned?Words.t('OWNED'):price(p.cost,p.gems))+'</small><em class="light" style="color:'+(p.type===5?rgb(catalog('tiers')[looks[p.id]][2]):p.tint)+'"></em>',marketIndex===i,false,'slab offer'+(shopMode==='shop'?' lookTile suit':i?'':' special')+(p.save?' less':'')+(p.owned?' has':'')+(p.type===20?' rareBag':''))
 const looks=Object.fromEntries(catalog('look',h).filter(r=>r[0]==='skin'&&r[13]>=0).map(r=>[r[1],r[13]]))
 const cards=items.map((p,i)=>p.row?suitTile('shopCard',i,p.row,h,b,marketIndex===i,p.equipped):card(p,i)).join('')
 const lack=q.equipped||q.owned||!q.cost||q.type===10?'':needs(q.cost,q.gems,b)
 const act=foot(q.type===20?symbol('bag'):offerArt(q,b),safe(cap(q.name)),lack,facts(q.detail)+(q.more?'<span class="more"> '+safe(q.more)+'</span>':''),lack?getMore(q.gems,'big'):buyButton(q,b))
 if(shopMode==='shop'){keepScroll('.lookGrid');return '<div class="lookGrid"><div class="suits">'+cards+'</div></div>'+act+helper(Words.t(items.some(p=>p.type===5&&!p.owned&&p.cost)?'Tap a skin to try it on.':'Most skins only come from bags.'))}
 const [day,taken,slot]=catalog('shelfDay',h)[0]
 queueMicrotask(mountThumbs);queueMicrotask(weekDue)
 return '<div class="shelfTop">'+symbol('clock')+'<span>'+Words.html('NEW THINGS IN')+'</span><time id="refreshShelf" data-day="'+day+'">'+rotationClock().label+'</time></div>'+
  '<div class="shelfGifts">'+(taken?'<div class="giftDone">'+symbol('goal')+'<span>'+Words.format('Today you got: {0}. Day {1} is tomorrow.','<b>'+safe(cap(catalog('gift')[0][3]))+'</b>',catalog('giftWeek')[0][2])+'</span></div>':button('dailyGift',slot,symbol('gift')+'<b>'+Words.html('FREE GIFT')+'</b><span class="giftMix" aria-hidden="true">'+['coin','diamond','bag','shirt'].map(symbol).join('')+'</span>',null,false,'slab aqua giftBar'))+
  weekKey()+slab('victoryDances',0,symbol('dancer')+Words.html('VICTORY DANCES'),'dancesBar')+'</div>'+
  '<div class="shelf'+(items.length>4?'':' three')+'">'+cards+'</div>'+act+helper(Words.t('New offers for every hero, every day.'))
}
function exchangeSheet(items,b){
 return '<div class="exchange">'+items.map(q=>{
  const gain=+q.name.match(/\d+/)[0],again=shopToken===q.token
  return '<section class="panel"><h3>'+(q.gems?Words.t('GET COINS'):Words.t('GET DIAMONDS'))+'</h3>'+symbol(q.gems?'coin':'diamond')+'<div class="deal">'+price(q.cost,q.gems)+symbol('next')+price(gain,!q.gems)+'</div>'+
   payButton('exchange',q.idx,again?Words.t('YES, SWAP'):Words.t('SWAP'),q.cost,q.gems,b)+'</section>'
 }).join('')+'</div>'+helper(Words.t('You get coins and diamonds when you play. They never cost real money.'))
}
async function buyListing(token){
 const q=offerings()[marketIndex],who=marketHero
 if(!q||token!==q.token){shopToken='';openSheet();tip(Words.t('The price changed. Look again.'));return}
 if(q.equipped)return
 if(!q.owned&&shopToken!==token){shopToken=token;return openSheet()}
 shopToken=''
 if(q.type===20)return changeBook('open',q.idx,()=>{parcel={name:q.name,kind:q.id};fx(24);bag=null;openSheet('bag')},who)
 const was=playerBook(who),plain=!was[q.type===9?'gear':q.type===8?'trail':'skin']
 return changeBook(q.owned?q.equip:q.cmd,q.owned?wearCode(q.equip,q.id):q.idx,()=>{
  if(!q.owned)return boughtLook(q.equip,q.id,cap(q.name),who,plain,was)
  cheer(1);openSheet()
  tip(q.name+Words.t(' is now on ')+heroes[who]+'.')
 },who)
}
actions.shopCard=id=>{marketIndex=id;shopToken='';cheer(.5);return true}
actions.exchange=id=>{
 const q=offerings().find(p=>p.idx===id),who=marketHero
 if(!q)return true
 if(shopToken!==q.token){shopToken=q.token;return true}
 shopToken=''
 const was=playerBook(who)
 return changeBook(q.cmd,q.idx,()=>{
  fx(24);openSheet()
  payChips(q.gems?'#diamond':'#coin',$(q.gems?'#coin':'#diamond'),q.gems?was.gems:was.coins,q.gems?playerBook(who).gems:playerBook(who).coins)
  tip(q.name+Words.t(' added.'))
 },who)
}
actions.meet=id=>{hero=id;visit('heroes/upgrade')}
actions.dailyGift=async(id,key)=>{
 if(shopMode!=='shelf'||working||awardActive||catalog('shelfDay',marketHero)[0][1])return
 shopToken='';const old=stock();holdWallet()
 if(!await changeBook('shelf',+key,()=>{},marketHero))return dropWallet()
 openSheet();showGift(old);weekStamp=playerBook().games>0
}
// The seven days of the gift, see Gift.java. The key beside it: which day it is, and seven dots.
let weekStamp=false,weekTold=-1
function weekKey(){
 const [taken,done,next,lost]=catalog('giftWeek')[0]
 return slab('giftWeek',0,'<b>'+Words.format('DAY {0}',taken?Math.max(1,done):next)+'</b><span class="pips" aria-hidden="true">'+[1,2,3,4,5,6,7].map(i=>'<i class="'+(i<=done?'got':!taken&&i===done+1?'now':'')+'"></i>').join('')+'</span>','giftKey'+(!taken&&lost?' lost':''))
}
// The box of today is stamped after its gift, and a missed day is said once, before anything else.
function weekDue(){
 if(view!=='setup'||tab!=='store'||shopMode!=='shelf'||working||awardActive||$('#question').open)return
 const [day,taken]=catalog('shelfDay',marketHero)[0]
 if(weekStamp){weekStamp=false;showWeek(true)}
 else if(!taken&&catalog('giftWeek')[0][3]&&weekTold!==day){weekTold=day;showWeek()}
}
actions.giftWeek=()=>showWeek()
// Stairs up to the big gift. What is done has its mark, and a missed day takes all marks away.
function showWeek(stamp=false){
 const d=$('#question'),[taken,done,,lost,,line,rule,,box]=catalog('giftWeek')[0],tint=i=>rgb(catalog('tiers')[box[i]][2]),missed=!taken&&lost,today=taken?done:done+1,back=d.querySelector('[value=cancel]'),yes=d.querySelector('[value=yes]')
 d.querySelector('h2').textContent=Words.t('DAILY GIFT')
 d.querySelector('p').innerHTML='<strong class="'+(missed?'lost':'')+'">'+safe(line)+'</strong><span class="week">'+[1,2,3,4,5,6,7].map(i=>{
  const got=i<=done,now=i===today,say=now&&!taken?Words.t('TODAY'):taken&&i===done+1?Words.t('NEXT'):i===7?Words.t('BIG GIFT'):''
  return '<span class="day'+(got?' got':'')+(now?' now':'')+(i===7?' big':'')+(now&&stamp?' stamp':'')+'" style="--i:'+i+';--tier:'+tint(i)+'"><b>'+Words.format('DAY {0}',i)+'</b>'+symbol('gift')+
   (got||missed&&i<=(lost-1)%7+1?'<em'+(got?'':' class="fall"')+'>'+symbol('goal')+'</em>':'')+'<small>'+say+'</small></span>'}).join('')+'</span><span class="rule">'+safe(rule)+'</span><button value="odds">'+Words.html('WHAT\'S INSIDE')+'</button>'
 back.hidden=!!taken;back.textContent=Words.t('BACK');yes.textContent=taken?Words.t('DONE'):Words.t('TAKE IT')
 d.classList.add('days');d.classList.toggle('free',!taken);d.returnValue=''
 d.addEventListener('close',()=>{
  back.hidden=false;back.textContent=Words.t('CANCEL');d.classList.remove('days','free')
  if(d.returnValue==='odds')actions.giftOdds()
  else if(d.returnValue==='yes'&&!taken)actions.dailyGift(0,catalog('shelfDay',marketHero)[0][2])
 },{once:true})
 d.showModal();if(stamp&&!reduced.matches){setTimeout(()=>{fx(57);buzz(24)},260)}
}
// The box opens, and then the prize is shown like any other of its kind.
function showGift(old){
 const [kind,count,grade,name]=catalog('gift')[0],[got]=newSince(old)
 if(got&&![1,2,20].includes(kind)){
  const [type,h,id]=got,cmd={5:'skin',8:'trail',9:'gear'}[type]||'boost',row=type===7?null:catalog('look',h).find(r=>r[0]===cmd&&r[1]===id)
  const line=type===5?row[6]:type===7?catalog('stats',h)[id][5]||'':type===8?Words.format('Throw trail for {0}',heroes[h]):''
  dropWallet()
  return showAward(Object.assign([cmd,type,h,id,row?row[2]:catalog('stats',h)[id][1],Words.t(kindNames[type]),type!==7,grade,1,2,line,0],{gift:true}))
 }
 const shown=awardActive={pass:1};awardOwner=awardAccount();$('#setup').inert=true
 beginUnveil(kind,0,marketHero,grade,2,{},()=>{if(awardActive===shown)presentPrize(name,[kind,kind===20?count:0,kind===20?1:count])})
}
const kindNames={5:'Skin',7:'Free upgrade',8:'Trail',9:'Gear'}
// How often each thing comes, today and for this account.
actions.giftOdds=()=>{
 const d=$('#question'),rows=catalog('giftOdds'),half=Math.ceil(rows.length/2),art=(kind,count)=>kind===20?symbol('bag'):symbol({1:'coin',2:'diamond',5:'shirt',7:'boost',8:'sling',9:'visor'}[kind])
 d.querySelector('h2').textContent=Words.t('WHAT\'S INSIDE')
 d.querySelector('p').innerHTML='<span>'+(catalog('giftWeek')[0][0]?Words.html('One of these tomorrow. Never the same kind two days in a row.'):Words.html('One of these today. Never the same kind two days in a row.'))+'</span>'+[rows.slice(0,half),rows.slice(half)].map(part=>
  '<table class="giftTable">'+part.map(([kind,count,grade,name,chance])=>'<tr><td style="color:'+(kind===20?tones[count]:kind<3?'inherit':rgb(catalog('tiers')[grade][2]))+'">'+art(kind,count)+safe(cap(name))+'</td><td>'+chance+'</td></tr>').join('')+'</table>').join('')
 d.classList.add('odds')
 d.querySelector('[value=cancel]').hidden=true;d.querySelector('[value=yes]').textContent=Words.t('DONE')
 d.addEventListener('close',()=>{d.querySelector('[value=cancel]').hidden=false;d.classList.remove('odds');if(tab==='store')showWeek()},{once:true})
 d.showModal()
}
actions.victoryDances=()=>{openStudio(marketHero,17);return true}
actions.buyItem=(id,key)=>buyListing(key)
