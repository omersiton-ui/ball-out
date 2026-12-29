// REWARDS: bags, missions, ball pass, prestige.
let selectedSeason=-1,passLeft=-1,seasonTrack=-1,prestigeHero=-1 // passLeft: how far the levels are scrolled, -1 to the own level
const passRows=[]
iconPaths.lock??='<path d="M10 22h28v20H10ZM16 22v-7a8 8 0 0 1 16 0v7"/>'
const bagIcon=(tier,extra='')=>'<i class="bagMark '+extra+'" style="color:'+tones[tier]+'">'+symbol('bag')+'</i>'
// What a level of the pass gives: icon and amount. The words come from BallPass.reward.
function passTile(label,n,level,open,fresh){
 const got=n<=level&&open,money=label.match(/^(\d+) (Gold|diamonds?)$/),tier=['Court bag','All-Star bag','Legend bag'].indexOf(label)
 const thing=!money&&tier<0
 return '<span class="passTile'+(thing?' thing':'')+(got?' earned':n===level+1&&open?' next':'')+(got&&n>fresh?' flip" style="--i:'+(n-fresh):'')+'">'+
  (tier>=0||/\bbag\b/.test(label)?bagIcon(Math.max(tier,0)):money?symbol(money[2]==='Gold'?'coin':'diamond'):symbol('star'))+
  '<b>'+safe(money?money[1]:tier>=0?bagNames[tier]:label)+'</b>'+(got?'<i class="done" aria-label="'+Words.html('Added')+'"></i>':'')+'</span>'
}
// One track with all levels. It opens with the last earned level on the left. The button goes to the other end or back.
const passHome=el=>clamp(el.children[Math.max(0,el.dataset.level-1)].offsetLeft-el.children[0].offsetLeft,0,el.scrollWidth-el.clientWidth)
const passAway=el=>Math.abs(el.scrollLeft-passHome(el))>el.children[0].clientWidth
function passTrack(){
 const el=$('.passTrack');if(!el)return
 el.scrollLeft=passLeft<0?passHome(el):passLeft
 el.onscroll=()=>{
  passLeft=el.scrollLeft
  const key=$('.passFoot [data-do=passJump]'),away=passAway(el),say=away?Words.t('MY LEVEL'):Words.t('LEVEL 100')
  if(key.textContent!==say)key.textContent=say
  key.disabled=!away&&passLeft>el.scrollWidth-el.clientWidth-9
 }
 el.onscroll()
}
// The lists that go sideways. Chrome takes a finger that pulls one further than its end for "back" and leaves the page, so only the ways that are open can be pulled.
const sideways='.passTrack,.levelRoad,#lockerPicks'
addEventListener('scroll',({target:el})=>{if(el.matches?.(sideways))el.style.touchAction=el.scrollLeft<1?'':el.scrollLeft>el.scrollWidth-el.clientWidth-1?'pan-left':'pan-x'},true)
addEventListener('wheel',e=>{const el=e.target.closest?.(sideways);if(el&&!e.deltaX)el.scrollLeft+=e.deltaY},{passive:true})
function passSheet(){
 const [[s,name,range,period,active,level,xp,paid,price1,event,goal,venue,look,ball,tail,track,tint],...list]=catalog('pass',hero,selectedSeason)
 selectedSeason=s;seasonTrack=track
 const rows=passRows[s]??=Array.from({length:20},(_,i)=>catalog('passRewards',hero,s*100+5*i)).flat(),next=rows[level]
 queueMicrotask(passTrack)
 // The bar runs from the level the player saw last.
 const key='passShown:'+s,total=level*100+(level===100?0:xp),seen=Math.min(total,+(localStorage[key]??total)),from=Math.floor(seen/100)
 localStorage[key]=total
 const lane=plus=>rows.map(([n,free,bonus])=>passTile(plus?bonus:free,n,level,!plus||paid,from)).join('')
 const bar=n=>level===100?100:Math.floor(n/100)<level?0:n%100
 if(seen<total)queueMicrotask(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const i=$('.passHead .meter i');if(i)i.style.width=bar(total)+'%'})))
 return '<section class="passPage" style="--tone:'+rgb(tint)+'">'+
  '<div class="tabRow">'+list.map(([i,title])=>slab('season',i,cap(title),'',false,i===s)).join('')+'</div>'+
  '<div class="passHead"><b class="level"><small>'+Words.html('LV')+'</small>'+level+'</b><div><h3>'+cap(name)+'<small>'+range+' &nbsp; '+period+'</small></h3>'+tinyBar(bar(seen),100)+
  '<p class="line">'+(level===100?Words.t('COMPLETE'):xp+Words.t(' / 100 XP'))+(next&&active?' &nbsp; '+Words.html('Next')+': <b>'+safe(next[1])+'</b> '+Words.html('at level')+' '+(level+1):'')+'</p></div>'+
  (paid?'<span class="premiumOn">'+symbol('star')+Words.html('PREMIUM ON')+'</span>':active?slab('ballPass',s,Words.t('PREMIUM')+' '+price(price1,true),''):'')+'</div>'+
  '<div class="passLanes"><b></b><strong>'+Words.t('FREE')+'</strong><strong>'+Words.t('PREMIUM')+(paid?'':symbol('lock'))+'</strong>'+
  '<div class="passTrack" tabindex="0" aria-label="'+Words.html('Levels')+'" data-level="'+level+'">'+rows.map(([n])=>'<b class="'+(n===level+1?'here':'')+'">'+n+'</b>').join('')+lane(false)+lane(true)+'</div></div>'+
  '<div class="passFoot">'+slab('passJump',0,Words.t('LEVEL 100'))+
  '<p class="line"><b>'+safe(event)+' +30 XP</b> '+safe(goal)+Words.t(' on ')+safe(venue)+'.<br>'+Words.html('A match gives 25 XP or more, a win 40 or more. Prizes arrive by themselves.')+'</p></div></section>'
}
function prestigeSheet(){
 const rows=catalog('prestige'),[id,name,lv,rank,wins,total]=rows[prestigeHero<0?hero:prestigeHero]
 if(lv<20)return '<p class="line shutLine">'+symbol('lock')+Words.html('Opens at level 20. Then every 20 wins give you a new Prestige.')+'</p>'
 return '<section class="prestigePage"><div class="passHead"><b class="level"><small>P</small>'+rank+'</b><div><h3>'+name+' <small>'+Words.t('LV ')+lv+'</small></h3>'+tinyBar(rank===10?20:wins,20,20)+
  '<p class="line">'+(rank===10?Words.t('Prestige complete'):wins+Words.t(' / 20 wins to Prestige ')+(rank+1))+'</p></div></div>'+
  '<div class="passSteps">'+[[1,Words.t('Apex kit'),'star'],[3,Words.t('Lucky star'),'star'],[5,Words.t('Gold trim'),'trophy'],[7,Words.t('Wings'),'star'],[10,Words.t('Prism trim'),'trophy']].map(([step,label,icon])=>
   '<span class="passTile'+(rank>=step?' earned':'')+'"><small>P'+step+'</small>'+symbol(icon)+'<b>'+label+'</b>'+(rank>=step?'<i class="done"></i>':'')+'</span>').join('')+'</div>'+
  '<p class="line">'+Words.html('Prestige is only for looks.')+' '+Words.html('BALL PASS level 100 skins get better after 10 and 40 wins with a hero.')+' '+Words.html('Your wins with')+' '+name+': <b>'+total+'</b><br>'+
  Words.html('Fireball')+' <b>'+Math.min(500,playerBook(id).heroHits)+' / 500</b> '+Words.html('hits. Streak trail: 3 wins in a row. Victory spin: 10,000 games.')+'</p></section>'
}
// The bars of a mission row start where the player saw them last.
let missionAsked=-1 // the mission whose way is explained in the line below
function missionRow([i,name,n,total,gift],seen){
 const old=Math.min(n,seen[i]??n),done=n>=total,tier=Math.max(0,['Court','All-Star','Legend'].indexOf(gift))
 return '<button data-do="missionHow" data-id="'+i+'" aria-pressed="'+(i===missionAsked)+'" class="mission'+(done?' done':'')+(done&&old<total?' fresh':'')+'" style="--i:'+i%4+'"><strong>'+safe(name)+'</strong><b>'+(done?Words.html('DONE'):n+' / '+total)+'</b>'+
  '<div class="meter" style="--fill:'+(done?'#46e07a':i<4?'var(--gold)':'var(--tint)')+'"><i data-to="'+100*Math.min(1,n/total)+'" style="width:'+100*Math.min(1,old/total)+'%"></i></div>'+'<span class="gift" style="color:'+tones[tier]+'">'+bagIcon(tier,done?'got':'')+'<small>'+[Words.html('COURT'),Words.html('ALL-STAR'),Words.html('LEGEND')][tier]+'</small></span></button>'
}
function goalsSheet(b){
 if(goalsMode==='pass')return passSheet()
 const rows=catalog('goals'),shown=localStorage.goalShown?.split(',').map(Number)||[],linked=!live.active&&practiceOwner
 // A new day or week starts at zero again.
 const seen=shown.map((n,i)=>n>rows[i]?.[2]?0:n)
 localStorage.goalShown=rows.map(r=>r[2]).join()
 setTimeout(()=>document.querySelectorAll('.mission .meter i').forEach(i=>i.style.width=i.dataset.to+'%'),160)
 const now=Date.now()+(live.active?live.delta||0:0),d=new Date(now),hours=Math.max(1,Math.ceil(((live.active?Math.ceil(now/864e5)*864e5:new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getTime())-now)/36e5))
 const part=(from,title,note)=>{
  const list=rows.slice(from,from+4),left=list.filter(r=>r[2]<r[3]).length
  return '<section class="missionPart"><header><h3 class="title">'+title+'</h3><span>'+(4-left)+' / 4</span><small>'+note+'</small></header>'+list.map(r=>missionRow(r,seen)).join('')+'</section>'
 }
 const bags=b.bags+Number(b.pending),[cost,left]=catalog('extras')[0]
 return '<div class="missionPage">'+part(0,Words.t('TODAY'),Words.t('New in')+' '+hours+' h')+part(4,Words.t('THIS WEEK'),Words.t('New on Monday'))+'</div>'+
  '<div class="missionFoot"><p class="line'+(missionAsked<0?'':' how')+'" role="status">'+(missionAsked>=0?safe(rows[missionAsked][5]):linked?Words.html('Missions and bags count online.'):Words.html('Tap a mission to see how to do it. Each one gives you a bag.'))+'</p>'+
  slab('visit','profile',Words.t('MEDALS'))+(!bags&&left&&!linked?slab('odds',0,Words.t('WHAT\'S INSIDE'))+slab('extraBag',0,'<span>'+Words.t('EXTRA BAG')+'<small>'+left+' '+Words.t('left today')+'</small></span>'+price(cost,true),'aqua'):'')+(bags?slab('visit','rewards/bags',(bags===1?Words.t('OPEN BAG'):Words.t('OPEN BAGS'))+' ('+bags+')','gold'):slab('visit','play/modes',Words.t('PLAY'),'gold'))+'</div>'
}
async function buyExtra(){
 if(working||awarding||zipBusy)return
 const [cost,left,order]=catalog('extras')[0],account=live.active
 if(!left||playerBook().bags)return
 if(playerBook().gems<cost)return tip(Words.t('Need ')+(cost-playerBook().gems)+Words.t(' more diamonds.'))
 if(!await spend(Words.t('EXTRA COURT BAG'),left+Words.t(' left today. The same chances as a Court bag you win.'),Words.t('OPEN'),cost,true))return
 if(account!==live.active||playerBook().bags||catalog('extras')[0][2]!==order)return
 holdWallet()
 if(await changeBook('open',order,()=>{})){
  document.body.classList.remove('fitting');posePreview=null
  // The price is paid at once, the prize lands later.
  const prize=catalog('award')[0]||[]
  for(const [key,n,type] of [['coin',playerBook().coins,1],['diamond',playerBook().gems,2]]){
   const el=$('#heldWallet [data-money='+key+'] span');if(el)el.textContent=(n-(prize[1]===type?prize[8]:0)).toLocaleString('en-US')
  }
  showAward()
 }else dropWallet()
}
// A rare bag that was paid for in the shop. It waits closed here until the player pulls its zipper; the prize is already saved.
let parcel=null
function bagSheet(b){
 if(bag?.sent)return bag.hold
 if(!b.pending)parcel=null
 const [cost,left]=catalog('extras')[0]
 const all=catalog('chest'),tier=all.find(a=>a[12])?.[0]??(all[2][1]?2:all[1][1]?1:0),ready=parcel||b.bags&&!b.pending
 const reset=b.reset>Date.now()?new Date(b.reset).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''
 if(parcel)return '<div class="bagTab" style="--tier:'+rareTint[parcel.kind]+'">'+heading(Words.t('RARE BAG'),parcel.name)+'<p class="bagChance">'+safe(catalog('rareBag')[0]?.[3]||'')+'</p>'+
  '<button id="zipper" data-tier="2" aria-label="'+Words.html('Slide the zipper to the right or press Enter to open')+'">'+bagSVG(2)+'</button><div id="pullHint"><b>'+Words.html('SLIDE THE ZIPPER TO OPEN')+'</b></div></div>'
 return '<div class="bagTab" style="--tier:'+tones[tier]+'">'+heading(b.pending?Words.t('YOUR'):b.bags?bagNames[tier]:Words.t('SPORT'),b.pending?Words.t('REWARD'):Words.t('BAG'))+
  (ready?'<p class="bagChance">'+all[tier][10]+' '+walletArt('coin')+' &nbsp; / &nbsp; '+all[tier][11]+Words.t(' skins')+'</p>':b.pending?'':'<p class="bagChance">'+(!live.active&&practiceOwner?Words.html('Bags count online.'):Words.html('No bag right now. Three ways to get one'))+'</p>')+
  (b.bags||b.pending?'<div class="bagStack">'+all.map(([i,n])=>'<span class="'+(n?'':'none')+'" style="color:'+tones[i]+'">'+cap(bagNames[i])+' &nbsp; '+n+'</span>').join('')+'</div>':
   '<div class="tabRow bagWays">'+[['play/modes',Words.t('WIN A MATCH'),b.wonBags<3?'gold':''],['rewards/missions',Words.t('FINISH A MISSION'),b.wonBags<3?'':'gold'],['profile',Words.t('EARN A MEDAL'),'']].map(([to,name,look])=>slab('visit',to,name,look)).join('')+'</div>')+
  ('<button id="zipper" data-tier="'+tier+'" aria-label="'+Words.html('Slide the zipper to the right or press Enter to open')+'" ')+(ready?'':'disabled')+'>'+bagSVG(tier)+'</button>'+(ready?'<div id="pullHint"><b>'+Words.html('SLIDE THE ZIPPER TO OPEN')+'</b></div>':'')+
  '<div class="bagLine"><span><i class="pips">'+[0,1,2].map(i=>'<u class="'+(i<b.wonBags?'on':'')+'"></u>').join('')+'</i>'+Words.html('BAGS FOR WINS')+' '+b.wonBags+' / 3<small>'+(reset?Words.t('New ones at')+' '+reset:Words.t('New ones every 5 hours'))+'</small></span>'+
  (b.pending?primary('open',0,Words.t('VIEW REWARD')):b.bags?b.bags>1?slab('openAll',0,Words.t('OPEN ALL')+' ('+b.bags+')','aqua'):'':
   left?slab('extraBag',0,'<span>'+Words.t('EXTRA BAG')+'<small>'+left+' '+Words.t('left today')+'</small></span>'+price(cost,true),'aqua'):'')+
  slab('odds',0,Words.t('WHAT\'S INSIDE'))+'</div></div>'
}
function showOdds(){
 const d=$('#question')
 const all=catalog('chest'),byTier=n=>catalog('tiers').map((r,i)=>['<i style="color:'+rgb(r[2])+'">'+safe(cap(r[1]))+'</i> '+(n===17?Words.t('skin'):Words.t('move')),n+i])
 d.querySelector('h2').textContent=Words.t('WHAT\'S INSIDE')
 const head='<tr><th>'+Words.html('Prize')+'</th>'+[0,1,2].map(i=>'<th style="color:'+tones[i]+'">'+bagNames[i]+'</th>').join('')+'</tr>'
 const table=rows=>'<table>'+head+rows.map(([v,n])=>'<tr><td>'+v+'</td>'+all.map(a=>'<td>'+a[n]+'</td>').join('')+'</tr>').join('')+'</table>'
 d.querySelector('p').innerHTML='<span>'+Words.html('How often a prize comes out of a bag')+'</span>'+table([[walletArt('coin'),4],[walletArt('diamond'),5],[Words.t('Frame, gear or trail'),7],[Words.t('Free upgrade'),9]])+table([...byTier(17),...byTier(13)])+
  ('<span>'+Words.html('One prize in each bag. While it opens, a Court bag can turn into All-Star (24%) and All-Star into Legend (12%), three times. If you have everything of one kind, you get')+' ')+walletArt('coin')+'. '+Words.html('You never get the same thing twice.')+'</span>'
 d.classList.add('odds')
 d.querySelector('[value=cancel]').hidden=true;d.querySelector('[value=yes]').textContent=Words.t('DONE')
 d.addEventListener('close',()=>{d.querySelector('[value=cancel]').hidden=false;d.classList.remove('odds')},{once:true})
 d.showModal()
}
actions.missionHow=id=>{missionAsked=missionAsked===id?-1:id;return true}
actions.season=id=>{selectedSeason=id;passLeft=-1;return true}
actions.passJump=()=>{const el=$('.passTrack');el.scrollTo({left:passAway(el)?passHome(el):el.scrollWidth,behavior:reduced.matches?'instant':'smooth'})}
actions.prestigeHero=id=>{prestigeHero=id;return true}
actions.ballPass=async id=>{
 const [[s,name,,,active,level,,paid,cost]]=catalog('pass',hero,id),account=live.active
 if(!active||paid||s!==id)return openSheet()
 if(bookData.gems<cost)return tip(Words.t('Need ')+(cost-bookData.gems)+Words.t(' more diamonds.'))
 if(!await spend(name+Words.t(' / Premium'),Words.t('Open the second row for this season. You also get everything up to level ')+level+'?',Words.t('UNLOCK'),cost,true))return
 if(account!==live.active||tab!=='missions'||id!==selectedSeason||goalsMode!=='pass')return
 const before=playerBook(),old=new Map(catalog('contents')),bags=catalog('chest').map(r=>r[1])
 return changeBook('ballPass',s,()=>{
  openSheet();fx(15)
  // What the second track adds at once, on one page.
  const now=playerBook(),coins=now.coins-before.coins,gems=now.gems-before.gems+cost
  showGains(Words.t('PREMIUM ON'),[...coins>0?[['coin',coins]]:[],...gems>0?[['diamond',gems]]:[],
   ...catalog('chest').map(([i,n])=>['bag',n-bags[i],cap(bagNames[i])+' '+Words.t('BAG'),tones[i]]).filter(r=>r[1]>0),
   ...gainsSince(old)])
 })
}
actions.openAll=()=>{openBatch()}
actions.extraBag=()=>{buyExtra()}
actions.open=()=>unzip()
actions.odds=()=>showOdds()
