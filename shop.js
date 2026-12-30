// SHOP: the store pages.
// Keep preview state separate from the party roster and the equipped match hero.
let marketHero=0,marketIndex=0,shopToken=''
const rareTint=['#ffdb39','#43e6ff','#ce94ff','#ff86c8']
const departments=['shelf','shop','exchange']
function browseMarket(key,h){
 shopMode=departments.includes(key)?key:'shelf';marketHero=h;marketIndex=0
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
 // On some days one very rare bag, for diamonds. It leaves with the offers of that day.
 const [rare]=shopMode==='shelf'?catalog('rareBag',marketHero):[]
 if(rare){
  const [idx,id,name,help,cost,opened,...odds]=rare,tiers=catalog('tiers')
  list.push({idx,name,type:20,id,cost,gems:true,owned:opened,equipped:opened,tint:rareTint[id],cmd:'open',
   detail:help,more:id===3?Words.format('Most often for {0}.',heroes[marketHero]):id?Words.t('Every hero can use what is inside.'):'',odds:id?odds.map((n,t)=>n?tiers[t][1]+' '+n+'%':'').filter(Boolean).join('  /  '):Words.t('The same chances as a Legend bag that you win.')})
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
function tickShelf(t){
 if(t<marketMinute||working||awardActive||rise||showcase||$('#question').open)return
 marketMinute=t+1000
 const clock=$('#refreshShelf')
 if(!clock)return
 const {today,label}=rotationClock()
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
 return q.type===20?bagSVG(2):lookThumb(q.equip,q.id,marketHero,b)
}
const kindName=q=>q.type===20?Words.t('RARE BAG'):q.type===8?Words.t('Trail'):q.type===9?Words.t('Gear'):Words.t('Skin')
// The one gold button of the shop. The same button asks once more before it spends.
function buyButton(q,b){
 if(q.equipped)return slab('none',0,q.type===20?Words.t('OPENED'):Words.t('IN USE'),'big',true)
 if(q.owned)return slab('buyItem',q.token,Words.t('USE'),'gold big')
 if(!q.cost)return slab('visit','rewards/bags',Words.t('TO THE BAGS'),'aqua big')
 const again=shopToken===q.token
 return payButton('buyItem',q.token,again?Words.t('YES, BUY IT'):Words.t('BUY'),q.cost,q.gems,b)
}
function storeSheet(){
 const h=marketHero,b=playerBook(h),items=offerings()
 marketIndex=clamp(marketIndex,0,items.length-1)
 const q=items[marketIndex],name=heroes[h]
 $('#sheet').dataset.part=shopMode;$('#setup').dataset.part=shopMode;heroColumn(h)
 const dress=q.type===5?{skin:q.id}:q.type===9?{gear:q.id,skin:under(b.skin)}:q.type===8?{trail:q.id}:{}
 const worn=dress.skin??b.skin
 tryOn={h,skin:b.skin,gear:b.gear,trail:b.trail,...dress,tint:q.type===8?parseInt(q.tint.slice(1),16):catalog('look',h).find(r=>r[0]==='skin'&&r[1]===worn)?.[7]??0x92cdff}
 const money=q.type<=2
 $('#heroRole').dataset.shop=money?Words.t('YOUR COINS'):cap(q.name)
 $('#heroLine').dataset.shop=money?Words.t('All your heroes share them.'):q.odds?q.odds:Words.t('for ')+name+(q.equipped?'  /  '+Words.t('in use'):q.owned?'  /  '+Words.t('owned'):'')
 if(q.type===8)$('.character .heroSpace').innerHTML=trailPreview(q.id)
 if(shopMode==='exchange')return exchangeSheet(items,b)
 const card=(p,i)=>button('shopCard',i,offerArt(p,b)+'<i>'+(p.save?Words.t('SAVE')+' '+price(p.save,true):cap(kindName(p)))+'</i><b>'+safe(cap(p.name))+'</b><small'+(p.equipped?' class="on"':'')+'>'+
  (p.equipped?p.type===20?Words.t('OPENED'):Words.t('ON'):p.owned?Words.t('OWNED'):price(p.cost,p.gems))+'</small>',marketIndex===i,false,'slab offer'+(shopMode==='shop'?' lookTile suit':'')+(p.save?' less':'')+(p.owned?' has':'')+(p.type===20?' rareBag':''))
 const cards=items.map((p,i)=>p.row?suitTile('shopCard',i,p.row,h,b,marketIndex===i,p.equipped):card(p,i)).join('')
 const lack=q.equipped||q.owned||!q.cost?'':needs(q.cost,q.gems,b)
 const act=foot(q.type===20?symbol('bag'):offerArt(q,b),safe(cap(q.name)),lack,facts(q.detail)+(q.more?'<span class="more"> '+safe(q.more)+'</span>':''),lack?getMore(q.gems,'big'):buyButton(q,b))
 if(shopMode==='shop'){keepScroll('.lookGrid');return '<div class="lookGrid"><div class="suits">'+cards+'</div></div>'+act+helper(Words.t(items.some(p=>p.type===5&&!p.owned&&p.cost)?'Tap a skin to try it on.':'Most skins only come from bags.'))}
 const [day,taken,amount,slot]=catalog('shelfDay',h)[0]
 queueMicrotask(mountThumbs)
 return '<div class="shelfTop">'+symbol('clock')+'<span>'+Words.html('NEW THINGS IN')+'</span><time id="refreshShelf" data-day="'+day+'">'+rotationClock().label+'</time></div>'+
  '<div class="shelfGifts">'+(taken?'<div class="giftDone">'+symbol('goal')+Words.t('Gift collected. The next one comes with the new offers.')+'</div>':button('dailyGift',slot,symbol('gift')+'<b>'+Words.html('FREE GIFT')+'</b><small>'+Words.html('Free, once a day')+'</small><strong class="gain">+'+price(amount)+'</strong>',null,false,'slab aqua giftBar'))+slab('victoryDances',0,symbol('dancer')+Words.html('VICTORY DANCES'),'dancesBar')+'</div>'+
  '<div class="shelf'+(items.length>4?' rare':'')+'">'+cards+'</div>'+act+helper(Words.t('New offers for every hero, every day.'))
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
actions.dailyGift=(id,key,node)=>{
 const row=catalog('shelfDay',marketHero)[0],at=node.getBoundingClientRect()
 if(shopMode!=='shelf'||row[1]||+key!==+row[3])return
 shopToken=''
 return changeBook('shelf',+key,()=>{fx(24);cheer(1);openSheet();gainChips(at,$('#coin'));tip(Words.t('Daily gift')+'   /   +'+row[2]+' '+Words.t('coins'))},marketHero)
}
actions.victoryDances=()=>{openStudio(marketHero,17);return true}
actions.buyItem=(id,key)=>buyListing(key)
