// REWARDS: bags, missions, ball pass, prestige.
let selectedSeason=-1,passLeft=-1,seasonTrack=-1,prestigeHero=-1 // passLeft: how far the levels are scrolled, -1 to the own level
const passRows=[]
iconPaths.trim='<path stroke-width="3" d="M11 5h26v38H11Z"/><path stroke-width="4" d="M8 12V3h9M31 3h9v9M40 36v9h-9M17 45H8v-9"/>'
const backArrow='<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="7" d="M31 7 14 24 31 41"/></svg>'
iconPaths.lock??='<path d="M10 22h28v20H10ZM16 22v-7a8 8 0 0 1 16 0v7"/>'
const bagIcon=(tier,extra='')=>'<i class="bagMark '+extra+'" style="color:'+tones[tier]+'">'+symbol('bag')+'</i>'
// What a level of the pass gives: a real picture and the amount. gift: kind, which one, how many, see BallPass.gift.
const giftTone=([kind,id])=>kind===1?'#ffdb39':kind===2?'#43e6ff':kind===20?tones[id]:kind===8?rgb(catalog('look').find(r=>r[0]==='trail'&&r[1]===id)[7]):'#ffdb39'
function giftArt([kind,id,n]){
 return kind<3?symbol(kind===1?'coin':'diamond'):kind===20?bagIcon(id)+(n>1?'<em>x'+n+'</em>':''):kind===21?'<canvas class="giftFace" width="160" height="160" data-face="'+id+'"></canvas>':
  kind===8?trailThumb(id):lookThumb('skin',id,hero,playerBook())
}
// Dances are painted by the shared Java painter, as on Android.
function paintFaces(parent=document){
 for(const c of parent.querySelectorAll('.giftFace')){const g=c.getContext('2d');g.clearRect(0,0,160,160);stickerFrame(g,()=>paintSticker(+c.dataset.face,80,84,70,0))}
}
let passTook=-1 // the prize that was taken last: its check pops in
// on: 0 not reached, 1 waits for a tap, 2 taken. id: what a tap asks for, see BallPass.take.
function passTile(label,gift,n,id,on,open,next,fresh){
 const [kind,tier,many]=gift,thing=kind!==20&&kind>2,flip=on&&n>fresh
 const inside='<span class="giftArt" style="color:'+giftTone(gift)+'">'+giftArt(gift)+'</span><b>'+safe(kind<3?many:kind===20?cap(bagNames[tier]):label)+'</b>'+(on===2?'<i class="done" aria-label="'+Words.html('Added')+'"></i>':'')
 const look='passTile'+(id>100?' plus':'')+(thing?' thing':'')+(on===2?' earned':on?' ready':next?' next':open?'':' shutLane')+(flip?' flip':'')+(id===passTook?' took':''),style=' style="--i:'+(flip?n-fresh:n%7)+'"'
 return on===1?'<button data-do="passTake" data-id="'+id+'" aria-label="'+Words.html('Take')+' '+safe(label)+'" class="'+look+'"'+style+'>'+inside+'</button>':'<span class="'+look+'"'+style+'>'+inside+'</span>'
}
// One track with all levels. It opens with the last earned level on the left. The button goes to the other end or back.
const passHome=el=>clamp(el.children[Math.max(0,(el.dataset.first||el.dataset.level)-1)].offsetLeft-el.children[0].offsetLeft,0,el.scrollWidth-el.clientWidth)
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
const sideways='.passTrack,#lockerPicks'
addEventListener('scroll',({target:el})=>{if(el.matches?.(sideways))el.style.touchAction=el.scrollLeft<1?'':el.scrollLeft>el.scrollWidth-el.clientWidth-1?'pan-left':'pan-x'},true)
addEventListener('wheel',e=>{const el=e.target.closest?.(sideways);if(el&&!e.deltaX)el.scrollLeft+=e.deltaY},{passive:true})
const seasonTabs=on=>'<div class="tabRow">'+catalog('pass',hero,-1).slice(2).map(([i,title,,tone])=>'<button data-do="season" data-id="'+i+'" class="slab" aria-pressed="'+(i===on)+'" style="--tone:'+rgb(tone)+'">'+safe(title)+'</button>').join('')+'</div>'
function passSheet(){
 const [[s,name,range,period,active,level,xp,paid,price1,event,goal,venue,look,ball,tail,track,tint],[states,waiting]]=catalog('pass',hero,selectedSeason)
 selectedSeason=s;seasonTrack=track
 const rows=passRows[s]??=Array.from({length:20},(_,i)=>catalog('passRewards',hero,s*100+5*i)).flat(),next=rows[level]
 queueMicrotask(()=>{passTrack();paintFaces($('#sheet'));mountThumbs();passTook=-1})
 const at=id=>+states[id],first=rows.find(([n])=>at(n)===1||at(n+100)===1)?.[0]||''
 // The bar runs from the level the player saw last.
 const key='passShown:'+s,total=level*100+(level===100?0:xp),seen=Math.min(total,+(localStorage[key]??total)),from=Math.floor(seen/100)
 localStorage[key]=total
 const lane=plus=>rows.map(([n,free,bonus,...g])=>passTile(plus?bonus:free,plus?g.slice(3):g.slice(0,3),n,n+(plus?100:0),at(n+(plus?100:0)),!plus||paid,n===level+1&&(!plus||paid),from)).join('')
 const bar=n=>level===100?100:Math.floor(n/100)<level?0:n%100
 if(seen<total)queueMicrotask(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const i=$('.passHead .meter i');if(i)i.style.width=bar(total)+'%'})))
 return '<section class="passPage" style="--tone:'+rgb(tint)+'">'+
  seasonTabs(s)+
  '<div class="passHead"><b class="level"><small>'+Words.html('LV')+'</small>'+level+'</b><div><h3>'+cap(name)+'<small>'+range+' &nbsp; '+period+'</small></h3>'+tinyBar(bar(seen),100)+
  '<p class="line">'+(level===100?Words.t('COMPLETE'):xp+Words.t(' / 100 XP'))+(next&&active?'<span>'+Words.html('Next')+': '+safe(next[1])+(paid?' + '+safe(next[2]):'')+' '+Words.html('at level')+' '+(level+1)+'</span>':'')+'</p></div>'+
  (paid?'<span class="premiumOn">'+symbol('star')+Words.html('PREMIUM ON')+'</span>':active?slab('ballPass',s,Words.t('PREMIUM')+' '+price(price1,true),'gold'):'')+'</div>'+
  '<div class="passLanes"><b></b><strong>'+Words.t('FREE')+'</strong><strong>'+Words.t('PREMIUM')+(paid?'':symbol('lock'))+'</strong>'+
  '<div class="passTrack" tabindex="0" aria-label="'+Words.html('Levels')+'" data-level="'+level+'" data-first="'+first+'">'+rows.map(([n])=>'<b class="'+(n===level+1?'here':n<=level?'past':'')+'">'+n+'</b>').join('')+lane(false)+lane(true)+'</div></div>'+
  '<div class="passFoot">'+slab('passJump',0,Words.t('LEVEL 100'))+slab('switch','prestige',Words.t('PRESTIGE'))+
  '<p class="line"><b>'+safe(event)+' +30 XP: '+safe(goal)+Words.t(' on ')+safe(venue)+'.</b><br>'+Words.html('A match gives 25 XP or more, a win 40 or more. Tap a prize to take it.')+'</p>'+(waiting>1?slab('passTake',0,Words.t('TAKE ALL (')+waiting+')','gold'):'')+'</div></section>'
}
// full: the page of the pass with all heroes over it. Without: the part of a hero page.
function prestigeSheet(full){
 const rows=catalog('prestige'),[id,name,lv,rank,wins,total]=rows[prestigeHero<0?hero:prestigeHero]
 if(lv<20&&!full)return '<p class="line shutLine">'+symbol('lock')+Words.html('Opens at level 20. Then every 20 wins give you a new Prestige.')+'</p>'
 const note='<p class="line">'+Words.html('Prestige is only for looks.')+' '+Words.html('BALL PASS level 100 skins get better after 10 and 40 wins with a hero.')+' '+Words.html('Your wins with')+' '+name+': '+total+'. '+
  Words.html('Fireball')+' '+Math.min(500,playerBook(id).heroHits)+' / 500 '+Words.html('hits. Streak trail: 3 wins in a row. Victory spin: 10,000 games.')+'</p>'
 return '<section class="prestigePage'+(full?' full':'')+'">'+(full?seasonTabs(-1)+'<div class="prestigeHeroes">'+rows.map(([i,who,,p])=>
   '<button data-do="prestigeHero" data-id="'+i+'" class="slab" aria-pressed="'+(i===id)+'"><span class="headshot" data-portrait="'+i+'"></span><b>'+who+'</b><small>P'+p+'</small></button>').join('')+'</div>':'')+
  '<div class="passHead"><b class="level"><small>P</small>'+rank+'</b><div><h3>'+name+'<small>'+Words.t('LV ')+lv+'</small></h3>'+tinyBar(rank===10?20:wins,20,20)+
  '<p class="line">'+(lv<20?Words.html('Opens at level 20. Then every 20 wins give you a new Prestige.'):rank===10?Words.t('Prestige complete'):wins+Words.t(' / 20 wins to Prestige ')+(rank+1))+'</p></div></div>'+
  '<div class="passSteps">'+[[1,Words.t('Apex kit'),'star'],[3,Words.t('Lucky star'),'star'],[5,Words.t('Gold trim'),'trim','#ffb46b'],[7,Words.t('Wings'),'star'],[10,Words.t('Prism trim'),'trim']].map(([step,label,icon,tone])=>
   '<span class="passTile'+(rank>=step?' earned':'')+'"><small>P'+step+'</small><i style="color:'+(tone||'var(--aqua)')+'">'+symbol(icon)+'</i><b>'+label+'</b>'+(rank>=step?'<i class="done"></i>':'')+'</span>').join('')+'</div>'+
  (full?'<div class="passFoot">'+slab('switch','pass',backArrow+Words.t('BALL PASS'))+note+'</div>':note)+'</section>'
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
 if(goalsMode==='prestige')return prestigeSheet(true)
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
 const [cost,left,,until,most]=catalog('extras')[0]
 const all=catalog('chest'),tier=all.find(a=>a[12])?.[0]??(all[2][1]?2:all[1][1]?1:0),ready=parcel||b.bags&&!b.pending
 const reset=b.reset>Date.now()?new Date(b.reset).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''
 if(parcel)return '<div class="bagTab" style="--tier:'+rareTint[parcel.kind]+'">'+heading(Words.t('RARE BAG'),parcel.name)+'<p class="bagChance">'+safe(catalog('rareBag')[0]?.[3]||'')+'</p>'+
  '<button id="zipper" data-tier="2" aria-label="'+Words.html('Slide the zipper to the right or press Enter to open')+'">'+bagSVG(2)+'</button><div id="pullHint"><b>'+Words.html('SLIDE THE ZIPPER TO OPEN')+'</b></div></div>'
 const chance=ready?roster(0)[6]?Words.html('Your first bag always has a new hero.'):until===1?Words.html('An epic or legendary skin, for sure!'):all[tier][10]+' '+walletArt('coin')+' &nbsp; / &nbsp; '+all[tier][11]+Words.t(' skins'):''
 return '<div class="bagTab" style="--tier:'+tones[tier]+'">'+heading(b.pending?Words.t('YOUR'):b.bags?bagNames[tier]:'',b.pending?Words.t('REWARD'):Words.t('SPORT BAG'))+
  (ready||b.pending?'':'<p class="bagChance">'+(!live.active&&practiceOwner?Words.html('Bags count online.'):Words.html('No bag right now. Three ways to get one'))+'</p>')+
  ('<button id="zipper" data-tier="'+tier+'" aria-label="'+Words.html('Slide the zipper to the right or press Enter to open')+'" ')+(ready?'':'disabled')+'>'+bagSVG(tier)+'</button>'+
  (ready?'<div id="pullHint"><b>'+Words.html('SLIDE THE ZIPPER TO OPEN')+'</b></div><i class="zipBar"><u></u></i><p class="bagChance">'+chance+'</p>':'')+
  (b.bags||b.pending?'':'<div class="tabRow bagWays">'+[['play/modes',Words.t('WIN A MATCH'),b.wonBags<3?'gold':''],['rewards/missions',Words.t('FINISH A MISSION'),b.wonBags<3?'':'gold'],['profile',Words.t('EARN A MEDAL'),'']].map(([to,name,look])=>slab('visit',to,name,look)).join('')+'</div>')+
  '<div class="bagTop">'+(b.pending?'':b.bags?b.bags>1?slab('openAll',0,Words.t('OPEN ALL')+' ('+b.bags+')','aqua'):'':
   left?slab('extraBag',0,'<span>'+Words.t('EXTRA BAG')+'<small>'+left+' '+Words.t('left today')+'</small></span>'+price(cost,true),'aqua'):'')+slab('odds',0,Words.t('WHAT\'S INSIDE'))+'</div>'+sureBag(until,most)+
  '<div class="bagLine"><span><i class="pips">'+[0,1,2].map(i=>'<u class="'+(i<b.wonBags?'on':'')+'"></u>').join('')+'</i>'+Words.html('BAGS FOR WINS')+' <em>'+b.wonBags+' / 3</em><small>'+(reset?Words.t('New ones at')+' '+reset:Words.t('3 bags every 5 hours'))+'</small></span>'+
  (b.pending?primary('open',0,Words.t('VIEW REWARD')):'')+
  (b.bags||b.pending?'<div class="bagStack">'+all.map(([i,n])=>'<span class="'+(n?'':'none')+'" style="color:'+tones[i]+'">'+cap(bagNames[i])+'<b>'+n+'</b></span>').join('')+'</div>':'')+'</div></div>'
}
// How many bags until the one with a skin that is epic or better. It goes down with every bag, and the bar fills.
let nearBag=0
function sureBag(n,most){
 if(!n){nearBag=0;return ''}
 const pop=nearBag>n;nearBag=n
 return '<div class="sureBag'+(pop?' pop':'')+'" style="--full:'+(1+most-n)/most+'">'+(n===1?'<b>'+Words.html('EPIC SKIN')+'</b><small>'+Words.html('in this bag, for sure!')+'</small>':
  '<span><b>'+n+'</b> '+Words.html('bags until an')+'</span><small>'+Words.html('epic skin for sure')+'</small>')+'<i></i></div>'
}
// Of all the bags with a new hero, how many are each one: the ones still to come, the common ones first.
function newcomers(){
 const mine=catalog('roster'),grades=catalog('tiers'),rows=catalog('luck').filter(r=>!mine[r[0]][1]).sort((a,b)=>a[1]-b[1])
 return rows.length?'<table class="newcomers"><tr><th>'+Words.html('NEW HEROES')+'</th><th></th>'+[0,1,2].map(i=>'<th style="color:'+tones[i]+'">'+bagNames[i]+'</th>').join('')+'</tr>'+
  rows.map(([h,t,...n])=>'<tr><td>'+localHead(h)+heroes[h]+'</td><td style="color:'+rgb(grades[t][2])+'">'+safe(cap(grades[t][1]))+'</td>'+n.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>':''
}
function showOdds(){
 const d=$('#question'),promise=catalog('extras')[0][5]
 const all=catalog('chest'),byTier=n=>catalog('tiers').map((r,i)=>['<i style="color:'+rgb(r[2])+'">'+safe(cap(r[1]))+'</i> '+(n===17?Words.t('skin'):Words.t('move')),n+i])
 d.querySelector('h2').textContent=Words.t('WHAT\'S INSIDE')
 const head='<tr><th>'+Words.html('Prize')+'</th>'+[0,1,2].map(i=>'<th style="color:'+tones[i]+'">'+bagNames[i]+'</th>').join('')+'</tr>'
 const table=rows=>'<table>'+head+rows.map(([v,n])=>'<tr><td>'+v+'</td>'+all.map(a=>'<td>'+a[n]+'</td>').join('')+'</tr>').join('')+'</table>'
 d.querySelector('p').innerHTML='<span>'+Words.html('How often a prize comes out of a bag')+'</span>'+table([[walletArt('coin'),4],[walletArt('diamond'),5],[Words.t('Frame, gear or trail'),7],[Words.t('Free upgrade'),9],[Words.t('A new hero'),21]])+table([...byTier(17),...byTier(13)])+
  ('<span>'+Words.html('One prize in each bag. While it opens, a Court bag can turn into All-Star (24%) and All-Star into Legend (12%), three times. If you have everything of one kind, you get')+' ')+walletArt('coin')+'. '+Words.html('You never get the same thing twice.')+'</span>'+(promise?'<span class="promise">'+safe(promise)+'</span>':'')+newcomers()
 d.classList.add('odds');mountPortraits()
 d.querySelector('[value=cancel]').hidden=true;d.querySelector('[value=yes]').textContent=Words.t('DONE')
 d.addEventListener('close',()=>{d.querySelector('[value=cancel]').hidden=false;d.classList.remove('odds')},{once:true})
 d.showModal()
}
actions.missionHow=id=>{missionAsked=missionAsked===id?-1:id;return true}
actions.season=id=>{goalsMode='pass';selectedSeason=id;passLeft=-1;return true}
actions.passJump=()=>{const el=$('.passTrack');el.scrollTo({left:passAway(el)?passHome(el):el.scrollWidth,behavior:reduced.matches?'instant':'smooth'})}
actions.prestigeHero=id=>{prestigeHero=id;return true}
actions.ballPass=async id=>{
 const [[s,name,,,active,level,,paid,cost]]=catalog('pass',hero,id),account=live.active
 if(!active||paid||s!==id)return openSheet()
 if(bookData.gems<cost)return tip(Words.t('Need ')+(cost-bookData.gems)+Words.t(' more diamonds.'))
 if(!await spend(name+Words.t(' / Premium'),Words.t('Open the second row for this season. You can also take every prize in it up to level ')+level+'.',Words.t('UNLOCK'),cost,true))return
 if(account!==live.active||tab!=='missions'||id!==selectedSeason||goalsMode!=='pass')return
 // The second row lights up: its prizes wait for the finger like the others.
 return changeBook('ballPass',s,()=>{passLeft=-1;openSheet();fx(24);buzz(56);sparks(innerWidth/2,innerHeight*.72,40,'#ffdb39',1)})
}
// A tap lifts the prize off its level, it lands in the middle of the screen, and from there it goes where it belongs. id 0 takes all that wait.
actions.passTake=async(id,key,node)=>{
 if(working||awardActive||zipBusy)return
 const s=selectedSeason,rows=passRows[s],states=catalog('pass',hero,s)[1][0],from=(id?node.querySelector('.giftArt'):node).getBoundingClientRect()
 const row=n=>{const [,free,bonus,...g]=rows[(n-1)%100];return n>100?[bonus,g.slice(3)]:[free,g.slice(0,3)]}
 const take=id?[row(id)]:Array.from({length:200},(_,i)=>i+1).filter(n=>states[n]==='1').map(row)
 node.classList.add('held');holdWallet()
 if(!await changeBook('passTake',id,()=>{}))return dropWallet()
 passTook=id;openSheet()
 if(id)return presentPrize(...take[0],from)
 const sum=(kind,tier)=>take.reduce((n,[,g])=>n+(g[0]===kind&&(tier==null||g[1]===tier)?g[2]:0),0)
 const kinds={5:Words.t('Skin'),8:Words.t('Trail'),21:Words.t('Dance')}
 showGains(take.length+Words.t(' PRIZES'),[...[['coin',sum(1)],['diamond',sum(2)]].filter(r=>r[1]),...[0,1,2].map(i=>['bag',sum(20,i),cap(bagNames[i])+' '+Words.t('BAG'),tones[i]]).filter(r=>r[1]),
  ...take.filter(([,g])=>kinds[g[0]]).map(([name,g])=>[giftArt(g),1,kinds[g[0]]+'   /   '+name,giftTone(g)])])
 paintFaces($('#reward'))
}
function presentPrize(name,gift,from){
 const [kind,tier,many]=gift,money=kind<3,big=!money&&kind!==20||many>1,tint=giftTone(gift),wrap=$('#reward')
 const waits=()=>[...catalog('pass',hero,selectedSeason)[1][0]].indexOf('1'),more=from&&waits()>0,shown=awardActive={pass:1}
 const note={5:Words.t('For all your heroes. It is in HEROES, SKIN.'),8:Words.t('A throw trail for all your heroes. It is in HEROES, SKIN.'),20:Words.t('It waits in REWARDS. Open it now?'),21:Words.t('A dance for all your heroes. It is in HEROES, EMOTES.')}[kind]||''
 awardOwner=awardAccount();posePreview=null
 const acts='<button class="slab'+(kind!==20&&!more?' gold':'')+'" data-prize="done">'+Words.html('DONE')+'</button>'+(kind===20?'<button class="slab gold" data-prize="bag">'+Words.html('OPEN BAG')+'</button>':'')+
  (more?'<button class="slab '+(kind===20?'aqua':'gold')+'" data-prize="next">'+Words.html('NEXT PRIZE')+'</button>':''),leave=()=>{if(awardActive!==shown)return;closeAward();openSheet()}
 if(kind===5){ // the skin of the last level comes out on the stage, like every skin
  fillReward(tint,'<div class="revealPanel"><div class="strip">'+acts+'</div></div>')
  stagePrize(5,tier,hero,3,1,{skin:tier,gear:playerBook().gear})
 }else{
 fillReward(tint,'<div class="passPrize'+(money?' cash':'')+(big?' big':'')+'"><i class="prizeRays"></i><div class="prizeArt">'+giftArt(gift)+'</div><strong>'+(money?'+0':safe(cap(name)))+'</strong><small>'+note+'</small>'+
  (money?'':'<div class="acts">'+acts+'</div>')+'</div>')
 mountThumbs();paintFaces(wrap)
 const art=wrap.querySelector('.prizeArt'),keys=[...wrap.querySelectorAll('button')],to=art.getBoundingClientRect(),dx=from?from.left+from.width/2-to.left-to.width/2:0,dy=from?from.top+from.height/2-to.top-to.height/2:0,k=from?from.width/to.width:.3 // the daily gift comes out of its box, in the middle
 keys.forEach(x=>x.disabled=true)
 if(!reduced.matches)art.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+k+')'},{transform:'translate('+dx*.3+'px,'+(dy*.3-innerHeight*.12)+'px) scale('+(k+(1-k)*.8)+') rotate(-9deg)',offset:.55},{transform:'none'}],{duration:360,easing:'cubic-bezier(.3,.7,.4,1)'})
 playCues([[.34,()=>{
   wrap.classList.add('landed');const [x,y]=middle(art);sparks(x,y,big?44:24,tint,big?1.1:.8,.45);fx(big?56:54,big?1:1.12);buzz(big?56:54)
   if(money)roll(wrap.querySelector('strong'),0,many,420,n=>'+'+n)
  }],[.56,()=>{wrap.classList.add('ready');keys.forEach(x=>x.disabled=false);keys.at(-1)?.focus({preventScroll:true})}],
  ...money?[[1.05,()=>{if(awardActive!==shown)return;fx(57);flyMoney(kind===1?'coin':'diamond',many,art);wrap.querySelector('.passPrize').classList.add('out')}],[1.62,leave]]:[]])
 }
 wrap.onclick=e=>{
  const go=e.target.closest('button')?.dataset.prize
  if(!go){if(unveil)skipUnveil();else if(reel.list.length&&!money){wrap.classList.add('still');skipSteps()}return}
  fx(14);leave()
  if(go==='bag')visit('rewards/bags')
  if(go==='next'){const n=waits(),node=$('.passTrack [data-id="'+n+'"]');if(node){const list=$('.passTrack');list.scrollLeft=passHome(list);actions.passTake(n,n,node)}}
 }
}
actions.openAll=()=>{openBatch()}
actions.extraBag=()=>{buyExtra()}
actions.open=()=>unzip()
actions.odds=()=>showOdds()
