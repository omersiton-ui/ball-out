// SHOP: the store pages.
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
// Keep preview state separate from the party roster and the equipped match hero.
let marketHero=0,marketIndex=0,shopToken=''
const rareTint=['#ffdb39','#43e6ff','#ce94ff']
const departments=['shelf','shop','exchange']
function browseMarket(key,h){
 shopMode=departments.includes(key)?key:'shelf';marketHero=h;marketIndex=0
 shopToken='';sure='';frontTime=0
}
function offerings(){
 // The basics and the money exchange come from the same shelf of the catalog.
 const rows=catalog('storeFront',marketHero,shopMode==='exchange'?1:departments.indexOf(shopMode))
 const list=(shopMode==='shop'?rows.filter(r=>r[2]>2):shopMode==='exchange'?rows.filter(r=>r[2]<=2):rows).map(
  ([idx,name,type,id,cost,gems,owned,equipped,tint,detail,equip,caption,cmd])=>({idx,name,type,id,cost,gems,owned,equipped,tint:rgb(tint),detail,equip,caption,cmd}))
 if(shopMode==='shop')for(const [cmd,id,name,owned,on,cost,detail,tone,quote] of catalog('look',marketHero))
  if(cmd==='skin'&&cost&&!list.some(q=>q.id===id&&q.type!==9))list.push({idx:quote,name,type:5,id,cost,gems:true,owned,equipped:on,tint:rgb(tone),detail,equip:'skin',cmd:'skin'})
 // On some days one very rare bag, for diamonds. It leaves with the offers of that day.
 const [rare]=shopMode==='shelf'?catalog('rareBag',marketHero):[]
 if(rare){
  const [idx,id,name,help,cost,opened,...odds]=rare,tiers=catalog('tiers')
  list.push({idx,name,type:20,id,cost,gems:true,owned:opened,equipped:opened,tint:rareTint[id],cmd:'open',
   detail:help+' '+Words.t('Every hero can use what is inside.'),odds:id?odds.map((n,t)=>n?tiers[t][1]+' '+n+'%':'').filter(Boolean).join('  /  '):Words.t('The same chances as a Legend bag that you win.')})
 }
 for(const q of list)q.token=[marketHero,q.cmd,q.idx,q.cost,+q.owned].join('-')
 // The newest and dearest first. What the player already has goes to the end.
 return shopMode==='shop'?list.sort((a,b)=>a.owned-b.owned||b.id-a.id):list
}
// The shelf really rotates every day. A changed quote always needs a new tap.
let marketMinute=0,marketLastSync=-1
function rotationClock(){
 const online=live.active,now=Date.now()+(online?live.delta||0:0)
 const date=new Date(now),offset=online?0:-date.getTimezoneOffset()
 const today=Math.floor((now+offset*60000)/86400000)
 const next=online?(today+1)*86400000:new Date(date.getFullYear(),date.getMonth(),date.getDate()+1).getTime()
 const seconds=Math.max(1,Math.ceil((next-now)/1000))
 return {today,label:Words.t('NEW IN')+' '+[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,'0')).join(':')}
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
  liveAction('sync',0).then(()=>{if(view==='setup'&&tab==='store')openSheet()}).catch(()=>tip(Words.t('Reopen the shop to refresh.')))
 }
}
// What it is, on this hero.
function offerArt(q,b){
 if(q.type===20)return bagSVG(2)
 if([3,5,9].includes(q.type))return '<span class="thumb" data-look="'+[marketHero,q.type===9?b.skin:q.id,q.type===9?q.id:b.gear].join('/')+'"></span>'
 return q.type===8?trailThumb(q.id):inventoryArt(q.type,q.id,q.gems)
}
const kindName=q=>q.type===20?Words.t('RARE BAG'):q.type===8?Words.t('Trail'):q.type===9?Words.t('Gear'):Words.t('Skin')
// The one gold button of the shop. The same button asks once more before it spends.
function buyButton(q,b){
 if(q.equipped)return slab('none',0,q.type===20?Words.t('OPENED'):Words.t('EQUIPPED'),'big',true)
 if(q.owned)return slab('buyItem',q.token,Words.t('EQUIP'),'gold big')
 const again=shopToken===q.token
 return payButton('buyItem',q.token,again?Words.t('CONFIRM'):Words.t('BUY'),q.cost,q.gems,b)
}
function storeSheet(){
 const h=marketHero,b=playerBook(h),items=offerings()
 marketIndex=clamp(marketIndex,0,items.length-1)
 const q=items[marketIndex],name=heroes[h]
 $('#sheet').dataset.part=shopMode;heroColumn(h)
 const dress=q.type===3||q.type===5?{skin:q.id}:q.type===9?{gear:q.id}:q.type===8?{trail:q.id}:{}
 const worn=dress.skin??b.skin
 tryOn={h,skin:b.skin,gear:b.gear,trail:b.trail,...dress,tint:q.type===8?parseInt(q.tint.slice(1),16):catalog('look',h).find(r=>r[0]==='skin'&&r[1]===worn)?.[7]??0x92cdff}
 const money=q.type<=2
 $('#passive').dataset.shop=money?Words.t('ONE WALLET'):cap(q.name)
 $('#passiveHelp').dataset.shop=money?Words.t('All heroes share it.'):q.odds?q.odds:Words.t('for ')+name+(q.equipped?'  /  '+Words.t('equipped'):q.owned?'  /  '+Words.t('owned'):'')
 if(q.type===8)$('.character .heroSpace').innerHTML=trailPreview(q.id)
 if(shopMode==='exchange')return exchangeSheet(items,b)
 const cards=items.map((p,i)=>button('shopCard',i,offerArt(p,b)+'<b>'+safe(cap(p.name))+'</b><small>'+(p.equipped?p.type===20?Words.t('OPENED'):Words.t('ON'):p.owned?Words.t('OWNED'):(items.length>6&&shopMode==='shelf'&&p.type!==20?'':kindName(p)+' ')+price(p.cost,p.gems))+'</small>',marketIndex===i,false,'slab offer'+(p.owned?' has':'')+(p.type===20?' rareBag':''))).join('')
 const act=foot('<span class="swatch" style="--dye:'+q.tint+'"></span>',safe(cap(q.name)),'',safe(q.detail),buyButton(q,b))
 if(shopMode==='shop'){keepScroll('.lookGrid');return '<div class="lookGrid shopGrid">'+cards+'</div>'+act}
 const [day,taken,amount,slot]=catalog('shelfDay',h)[0]
 queueMicrotask(mountThumbs)
 return '<div class="shelfTop"><time id="refreshShelf" data-day="'+day+'">'+rotationClock().label+'</time></div>'+
  '<div class="shelfGifts">'+(taken?'<div class="giftDone">'+symbol('goal')+Words.t('Gift collected. The next one comes with the new offers.')+'</div>':button('dailyGift',slot,symbol('gift')+'<b>'+Words.html('DAILY GIFT')+'</b><small>'+Words.html('Free, once a day')+'</small><strong>'+Words.html('CLAIM')+' '+price(amount)+'</strong>',null,false,'slab aqua giftBar'))+slab('victoryDances',0,symbol('trophy')+Words.html('VICTORY DANCES'),'dancesBar')+'</div>'+
  '<div class="shelf'+(items.length>6?' rare':'')+'">'+cards+'</div>'+act
}
function exchangeSheet(items,b){
 return '<div class="exchange">'+items.map(q=>{
  const gain=+q.name.match(/\d+/)[0],again=shopToken===q.token
  return '<section class="panel"><h3>'+(q.gems?Words.t('GET COINS'):Words.t('GET DIAMONDS'))+'</h3><div class="deal">'+price(q.cost,q.gems)+symbol('next')+price(gain,!q.gems)+'</div>'+
   payButton('exchange',q.idx,again?Words.t('CONFIRM'):Words.t('EXCHANGE'),q.cost,q.gems,b)+'</section>'
 }).join('')+'</div>'+helper(Words.t('No real money here. You earn both in matches, missions and bags.'))
}
async function buyListing(token){
 const q=offerings()[marketIndex],who=marketHero
 if(!q||token!==q.token){shopToken='';openSheet();tip(Words.t('Selection changed. Check the current price.'));return}
 if(q.equipped)return
 if(!q.owned&&shopToken!==token){shopToken=token;return openSheet()}
 shopToken=''
 if(q.type===20)return changeBook('open',q.idx,()=>{parcel={name:q.name,kind:q.id};fx(24);bag=null;openSheet('bag')},who)
 const was=playerBook(who),plain=!was[q.type===9?'gear':q.type===8?'trail':'skin']
 return changeBook(q.owned?q.equip:q.cmd,q.owned?wearCode(q.equip,q.id):q.idx,()=>{
  if(!q.owned)return boughtLook(q.equip,q.id,cap(q.name),who,plain,was)
  fx(15);cheer(1);openSheet()
  tip(q.name+Words.t(' equipped on ')+heroes[who]+'.')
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
