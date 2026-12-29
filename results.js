// The screen after a match: banner, report, tables and the way on.
let matchBase=null
// The missions as they were before the match, so that the report can say what moved.
new MutationObserver(()=>{if(view==='game'&&round.mode!==17)matchBase=catalog('goals').map(r=>r[2])}).observe(document.body,{attributeFilter:['data-view']})
const clockText=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const share=(n,of)=>(of?clamp(100*n/of,0,100):100)+'%'
function reportBalances(p){
 const b=playerBook()
 $('#resultWallet').innerHTML=[['trophy',b.cups,p?.trophies?p.gain:0],['coin',b.coins,p?.coins],['diamond',b.gems,p?.gems]].map(([id,n,gain])=>
  '<span data-money="'+id+'" data-now="'+n+'" data-gain="'+(gain||0)+'">'+symbol(id)+'<b>'+n.toLocaleString('en-US')+'</b></span>').join('')
}
// What the match paid: the book of this device, or the receipt of the referee. Null: the receipt is not here yet.
function matchPay(){
 const a=live.active?live.account:null,h=actors[0].h,b=playerBook(h),local=catalog('payout')[0]||[]
 if(live.active&&(!live.lastMatch||a?.match!==live.lastMatch))return null
 const src=a||b,linked=!live.active&&!!practiceOwner
 const [time,win,play,extra,why,passFrom]=a?[a.payTime,a.payWin,a.payPlay,a.payExtra,a.bagWhy,a.passFrom]:local
 const p={h,b,linked,coins:src.earned||0,gems:src.gemsGained||0,bags:linked?0:(a?a.bags:b.bonus)||0,why:why||0,xp:src.xpEarned||0,from:src.levelFrom||0,gain:src.gain||0}
 p.trophies=!linked&&(live.active?live.kind==='ranked':p.gain!==0)
 p.level=p.from>0&&b.level>p.from
 const rows=[[Words.t('TIME PLAYED')+' '+clockText(round.now),time],[status.won>0?Words.t('WIN'):Words.t('RESULT'),win],
  [Words.t('HITS AND CATCHES'),play],[Words.t('MEDALS AND PASS'),extra]].filter(r=>r[1]>0)
 p.rows=rows.reduce((n,r)=>n+r[1],0)===p.coins?rows:[] // an older server sends only the sum
 const pass=catalog('pass',hero,-1)[0],total=pass[5]*100+pass[6]
 if(!linked&&passFrom>=0&&total>passFrom)p.pass={level:pass[5],xp:pass[6],gain:total-passFrom,up:pass[5]>Math.floor(passFrom/100)}
 return p
}
// One row for every bag and why it came. More bags than reasons: the last row carries the rest.
function bagRows(p){
 const moved=missionMoves().filter(m=>m[2]>=m[3]&&m.old<m[3]),tierOf=list=>list.length?Math.max(...list.map(m=>['Court','All-Star','Legend'].indexOf(m[4]))):1
 const rows=[[1,Words.t('WIN BAG')+' '+p.b.wonBags+' / 3',0],[2,Words.t('MISSION'),tierOf(moved.filter(m=>m[0]<4))],[4,Words.t('WEEKLY MISSION'),tierOf(moved.filter(m=>m[0]>3))],
  [8,Words.t('FIRST WIN'),2],[16,Words.t('BALL PASS'),0],[32,Words.t('MEDAL'),2]].filter(r=>p.why&r[0]).map(r=>[r[1],r[2],1]).slice(0,p.bags)
 if(p.bags>rows.length)rows.length?rows.at(-1)[2]+=p.bags-rows.length:rows.push([p.bags===1?Words.t('NEW BAG'):Words.t('NEW BAGS'),0,p.bags])
 return rows
}
function missionMoves(){
 return catalog('goals').map((r,i)=>Object.assign(r,{old:matchBase?matchBase[i]>r[2]?0:matchBase[i]:r[2]}))
}
function reportHTML(p){
 const a=actors[0],k=round,solo=soloMode(k.kind),b=p?.b||playerBook(a.h),lost=status.won<0
 const row=(name,n)=>'<div class="stat"><span>'+name+'</span><b>'+n+'</b></div>'
 const you='<section class="panel you"><h3 class="title">'+heroes[a.h]+'<small>'+Words.t('LV ')+b.level+'</small></h3><div class="heroSlot"></div>'+
  (k.mvp===0?'<i class="mvpTag">'+Words.html('MVP')+'</i>':'')+
  '<div class="stats">'+row(Words.html('HITS'),a.hits)+row(Words.html('CATCHES'),a.catches)+row(Words.html('FALLS'),a.falls)+'</div>'+
  (p&&!lost&&b.upgrades?'<button class="slab upgrade" data-act="upgrade">'+Words.html('UPGRADE')+badge(true)+'</button>':'')+'</section>'
 if(!p)return you+'<section class="panel earned waiting"><h3 class="title">'+Words.html('EARNED')+'</h3><p class="line"><i class="spin"></i>'+Words.html('Counting your prizes')+'</p></section><section class="panel extra"></section>'
 const max=!b.xpTarget
 const xp='<button class="resultXP'+(p.level?' up':'')+'" data-act="level"'+(p.level?'':' tabindex="-1"')+'><span>'+heroes[p.h]+' <em>'+Words.t('LV ')+'<b>'+b.level+'</b></em></span><span class="left">'+(max?Words.t('MAX'):b.xp+' / '+b.xpTarget+Words.t(' XP'))+'</span><strong>'+(max&&!p.xp?'':'+'+p.xp+Words.t(' XP'))+'</strong>'+
  '<div class="meter two"><i style="width:'+(max?'100%':share(b.xp,b.xpTarget))+'"></i><u style="width:'+(max?'100%':p.level?'0%':share(b.xp-p.xp,b.xpTarget))+'"></u></div></button>'
 const pass=p.pass?'<div class="passXP"><span>'+Words.html('BALL PASS')+' <em>'+Words.t('LV ')+'<b>'+p.pass.level+'</b></em></span><strong>+'+p.pass.gain+'</strong><div class="meter two"><i style="width:'+p.pass.xp+'%"></i><u style="width:'+(p.pass.up?0:Math.max(0,p.pass.xp-p.pass.gain))+'%"></u></div></div>':''
 let cups=''
 if(p.trophies){
  const [tier,start,next]=catalog('climb',0,b.cups,false)[0]
  cups='<div class="cups'+(p.gain<0?' down':'')+'" style="--rank:'+rankFor(b.cups).tint+'">'+rankFor(b.cups).art+'<span>'+safe(cap(tier))+'</span><small>'+b.cups+' / '+next+'</small><div class="meter"><i style="width:'+share(b.cups-start,next-start)+'"></i></div><strong>'+(p.gain<0?'':'+')+p.gain+'</strong></div>'
 }
 const earned='<section class="panel earned"><header><h3 class="title">'+Words.html('EARNED')+'</h3><b class="total">'+symbol('coin')+'<span>+'+p.coins.toLocaleString('en-US')+'</span></b>'+(p.gems?'<b class="total gem">'+symbol('diamond')+'<span>+'+p.gems+'</span></b>':'')+'</header>'+
  '<div class="payRows">'+p.rows.map(([name,n])=>'<div class="pay"><span>'+safe(name)+'</span><b>+'+n+symbol('coin')+'</b></div>').join('')+'</div>'+xp+pass+cups+'</section>'
 return you+earned+'<section class="panel extra">'+extraHTML(p)+'</section>'
}
// A move the rivals use and this player never has: one sentence, and a lesson of a few seconds.
let trickRow=''
function nextTrick(p){
 localStorage.tried=triedMoves(+localStorage.tried||0)
 trickRow=round.stage<0||playerBook().games<12?nextMove(+localStorage.tried,actors[0].h,p.b.games):''
 if(!trickRow)return ''
 const [,name,text]=trickRow.split('|')
 return '<header><h3 class="title">'+Words.html('TRY THIS')+'</h3></header><button class="trick" data-act="trick"><b>'+safe(name)+'</b><span>'+safe(text)+'</span><i class="slab aqua">'+symbol('play')+Words.html('SHOW ME')+'</i></button>'
}
function extraHTML(p){
 const trick=nextTrick(p)
 if(p.linked)return trick+tourStars()+'<p class="line note">'+Words.html('Games against bots give coins and XP. Missions and bags need real players.')+'</p>'
 const bags=bagRows(p),stars=tourStars(),head=(title,n='')=>'<header><h3 class="title">'+title+'</h3>'+(n?'<b class="count">'+n+'</b>':'')+'</header>'
 const medal=catalog('award')[0],fresh=medal?.[0]==='receipt'?medal[11]:0
 const all=missionMoves(),moved=all.filter(m=>m[2]>m.old).sort((a,b)=>(b[2]>=b[3])-(a[2]>=a[3]))
 const room=clamp(Math.floor((362-(stars?165:0)-(bags.length?45+55*Math.min(3,bags.length):0)-(fresh?55:0)-(p.b.streak>=2?55:0)-(trick?170:0))/64),trick&&bags.length?0:1,4),open=all.filter(m=>m[2]<m[3]&&m[2]<=m.old).sort((a,b)=>b[2]/b[3]-a[2]/a[3])
 const list=[...moved,...open].slice(0,room)
 return trick+stars+(bags.length?head(Words.html('BAGS'),'+'+p.bags)+bags.slice(0,3).map(([name,tier,n])=>'<div class="bagRow" style="--tier:'+tones[tier]+'">'+symbol('bag')+'<span>'+safe(name)+'</span>'+(n>1?'<b>x'+n+'</b>':'')+'</div>').join(''):'')+
  (list.length?head(Words.html('MISSIONS'))+list.map(m=>'<div class="goal'+(m[2]>=m[3]?' done':'')+'"><span>'+safe(m[1])+'</span><b>'+(m[2]>=m[3]?'':m[2]+' / '+m[3])+'</b><div class="meter"><i data-to="'+share(m[2],m[3])+'" data-from="'+share(m.old,m[3])+'" style="width:'+share(m[2],m[3])+'"></i></div></div>').join(''):'')+
  (fresh?'<div class="bagRow medalRow" style="--tier:var(--gold)">'+symbol('trophy')+'<span>'+(fresh===1?Words.html('1 NEW MEDAL'):fresh+' '+Words.html('NEW MEDALS'))+'</span></div>':'')+
  (p.b.streak>=2?'<div class="bagRow" style="--tier:#ff9a3d">'+symbol('ultimate')+'<span>'+p.b.streak+' '+Words.html('WINS IN A ROW')+'</span></div>':'')
}
const tourRow=n=>{const start=[...Array(18).keys()].map(w=>catalog('tour',hero,w,false)).find(rows=>rows.some(r=>r[0]===n));return start?.find(r=>r[0]===n)}
function tourStars(){
 if(round.stage<0)return ''
 const row=tourRow(round.stage)
 return row?'<header><h3 class="title">'+Words.html('STAGE')+' '+row[1]+'</h3></header>'+[row[10],row[5],row[6]].map((goal,i)=>'<div class="starRow'+(round.stars>>i&1?' got':'')+'"><i>&#9733;</i><span>'+safe(goal)+'</span></div>').join(''):''
}
// Builds the panels. The receipt of an online match may come seconds later and calls this again.
function showPayout(){
 if(view!=='end')return
 const box=$('#payout'),end=$('#end')
 const none=guestResult?Words.t('GUEST MATCH   /   UNRANKED'):follow.finished?Words.t('WATCHED   /   ')+follow.finished:isUltTest()?Words.t('ULT LAB   /   NO REWARDS'):''
 end.classList.toggle('plain',!!none)
 if(none){reportBalances();box.innerHTML='<p class="line">'+safe(none)+'</p>';$('#stats').hidden=false;return}
 const p=matchPay(),late=p&&$('#payout .waiting')
 reportBalances(p);box.innerHTML=reportHTML(p)
 $('#openBags').hidden=!p||p.linked||!p.b.bags
 if(p)$('#openBags').textContent=(p.b.bags===1?Words.t('OPEN BAG'):Words.t('OPEN BAGS'))+' ('+p.b.bags+')'
 placeHero()
 if(late&&end.classList.contains('panels')){box.querySelectorAll('.panel').forEach(x=>x.classList.add('in'));end.classList.add('playing');moreSteps(earnedSteps(p))}
}
// The 3D stage is a layer of its own: large beside the banner, then it shrinks into the empty box of the first panel.
// In a square of height h the feet stand at .93 and the figure is .58 high. up: how far the panel still has to rise.
function placeHero(){
 const slot=$('#payout .heroSlot');if(!slot)return
 const r=slot.getBoundingClientRect(),up=parseFloat(getComputedStyle(slot.parentNode).translate.split(' ')[1])||0,tall=.72*innerHeight,h=tall/.58,x=.2*innerWidth,y=.9*innerHeight,s=document.body.style
 s.setProperty('--hx',x-h*.45+'px');s.setProperty('--hy',y-h*.93+'px');s.setProperty('--hw',h*.9+'px');s.setProperty('--hh',h+'px')
 s.setProperty('--seat','translate('+(r.left+r.width/2-x)+'px,'+(r.bottom-up+.06*r.height-y)+'px) scale('+.76*r.height/tall+')')
}
addEventListener('resize',()=>{if(view==='end')placeHero()})
// A new division gets its card before Home.
function rankNews(p){
 if(!p.trophies||p.gain<=0)return
 const climb=n=>catalog('climb',0,n,false)[0],now=p.b.cups,[name,,next]=climb(now),rank=rankFor(now)
 if(climb(now-p.gain)[0]!==name)news.push({head:Words.t('NEW RANK'),old:rankFor(now-p.gain).art,art:rank.art,tint:rank.tint,name,line:now+' '+Words.t('trophies'),where:next>now?Words.t('Next rank at')+' '+next:''})
}
// EARNED, XP, trophies, bags, missions: every row with its tick, the total counts with them.
function earnedSteps(p){
 const box=$('#payout'),list=[],lost=status.won<0,q=s=>box.querySelector(s),money=(id,k)=>{const n=$('#resultWallet [data-money='+id+']');if(n&&+n.dataset.gain){const now=+n.dataset.now,g=+n.dataset.gain;roll(n.querySelector('b'),now-g,now-g+Math.round(g*k),140)}}
 const total=q('.total span'),rows=[...box.querySelectorAll('.pay')],plus=n=>'+'+n.toLocaleString('en-US')
 let sum=0,t=0
 rankNews(p)
 if(total)total.textContent='+0'
 for(const id of ['coin','diamond','trophy'])money(id,0)
 rows.forEach((r,i)=>{const from=sum;sum+=p.rows[i][1];const to=sum;list.push([t,()=>{r.classList.add('in');roll(total,from,to,150,plus);money('coin',to/Math.max(1,p.coins));ding(49,.95+.09*i);if(!reel.quiet)buzz(10)}]);t+=.13})
 if(!rows.length){list.push([0,()=>{roll(total,0,p.coins,380,plus);money('coin',1);ding(49)}]);t=.35}
 list.push([t+.05,()=>money('diamond',1)])
 const bar=(s,up,to)=>{const i=q(s+' .meter i');if(!i)return
  const u=q(s+' .meter u'),old=u.style.width
  i.style.width=old
  list.push([t+.1,()=>{i.style.width=up&&!reel.quiet?'100%':to}])
  if(up){const n=q(s+' em b'),now=n.textContent;n.textContent=s==='.resultXP'?p.from:p.pass.level-1
   u.style.width=i.style.width=s==='.resultXP'?share(20,100):'40%'
   list.push([t+.46,()=>{u.style.width='0%';n.textContent=now;q(s).classList.add('pop');i.style.transition='none';i.style.width='0%';i.offsetWidth;i.style.transition='';i.style.width=to;if(!lost)ding(24,1.15);if(!reel.quiet)buzz(54)}])}
 }
 const xpTo=q('.resultXP .meter i')?.style.width,passTo=q('.passXP .meter i')?.style.width
 bar('.resultXP',p.level,xpTo);bar('.passXP',p.pass?.up,passTo)
 list.push([t+.1,()=>{for(const s of ['.resultXP','.passXP'])q(s)?.classList.add('in');ding(53)}])
 t+=p.level||p.pass?.up?.75:.45
 const cups=q('.cups')
 if(cups){const i=cups.querySelector('i'),to=i.style.width,[,start,next]=catalog('climb',0,p.b.cups,false)[0]
  if(p.gain>0)i.style.width=share(p.b.cups-p.gain-start,next-start)
  list.push([t,()=>{cups.classList.add('in');i.style.width=to;money('trophy',1);if(p.gain>0)ding(49,1.35)}]);t+=.2}
 for(const n of box.querySelectorAll('.extra>*')){
  const i=n.querySelector('.meter i')
  if(i)i.style.width=i.dataset.from
  const bag=n.classList.contains('bagRow'),star=n.classList.contains('got')
  list.push([t,()=>{n.classList.add('in');if(i)setTimeout(()=>i.style.width=i.dataset.to,reel.quiet?0:60);if(bag){ding(52,1.1);if(!reel.quiet)buzz(10)}else if(star)ding(53,1.2)}])
  t+=bag||star?.13:.05
 }
 list.push([t+.12,reportReady])
 return list
}
function reportReady(){
 $('#end').classList.add('ready');$('#end').classList.remove('playing')
 if(matchRise)matchRise.at=performance.now()+300 // the level card opens by itself after the report
 if(hall.expect&&hall.room)draft.sync() // a friend went back to the lobby during the last seconds
}
function resultTitle(){
 const won=status.won,k=round
 if(won>0)return Words.t('VICTORY')
 if(soloMode(k.kind)&&rules.worth.length>1)return Words.t('PLACE ')+(1+rules.worth.filter(n=>n>rules.worth[0]).length)+' / '+rules.worth.length
 return won<0?Words.t('DEFEATED'):Words.t('DRAW')
}
function matchScore(k,s){
 if(k.kind===7||follow.finished&&!k.blue&&!k.red)return ''
 if(soloMode(k.kind))return rules.worth.length?Words.t('YOU ')+(rules.worth[0]??0)+Words.t('   BEST ')+Math.max(...rules.worth.slice(1),0):''
 return rules.goal>1?k.blue+' - '+k.red:rules.target?s.blue+' - '+s.red:''
}
function showResults(rewatch=false){
 const resultCourt=court
 if(follow.active)endViewing(true)
 const wasOnline=!!live.queue
 if(!rewatch)guestResult=!!live.queue?.guest
 $('#bestMoment').hidden=!!follow.finished||!round.complete
 if(!rewatch&&!$('#bestMoment').hidden)saveFilm()
 if(wasOnline){leaveQueue();if($('#question').open)$('#question').close('cancel')}
 if(!live.active&&!rewatch)saveLocal()
 const s=status,k=round,end=$('#end'),title=resultTitle(),solo=soloMode(k.kind),half=actors.length/2,mine=actors[0]
 running=false;resultsOpen=true;viewAs('end')
 matchRise=!guestResult&&!rewatch&&!follow.finished&&!isUltTest()?{h:mine.h,at:Infinity,id:live.lastMatch,lost:s.won<0}:null
 end.className=s.won>0?'win':s.won<0?'loss':'draw'
 $('#outcome strong').textContent=title
 $('#outcome small').textContent=[cap(k.kind?modes[k.kind][1]:venues[resultCourt]),matchScore(k,s)].filter(Boolean).join('   ')
 $('#result').textContent=title
 $('#roundInfo').textContent=[matchScore(k,s),cap(venues[resultCourt]),cap(modes[k.kind][1])+(solo?'':' '+half+'v'+half),clockText(k.now)].filter(Boolean).join('   /   ')
 $('#exit').textContent=Words.t('HOME')
 // A won stage leads to the next one. REPLAY stays for the missing stars.
 const next=k.stage>=0&&s.won>0&&!follow.finished?tourRow(k.stage+1):null,onward=!!next?.[2]
 $('#again').hidden=!!follow.finished;$('#again').disabled=false
 $('#again').textContent=onward?Words.t('NEXT STAGE'):Words.t('PLAY AGAIN');$('#again').dataset.stage=onward?k.stage+1:k.stage
 $('#replayStage').hidden=!onward||k.stars===7
 $('#openBags').hidden=true
 // The own hero in what he wears now: a happy pose after a win, calm after a loss.
 const seed=Math.floor(Math.random()*2**30),own={h:mine.h,gear:mine.gear,skin:mine.skin,trail:mine.trail,mood:s.won,seed}
 // First the whole team on the court: winners dance, everybody their own dance, a beaten team is sad. One tap goes on.
 const dance=!rewatch&&!reduced.matches&&!isUltTest(),spin=s.won>0&&!follow.finished&&!guestResult&&playerBook().victorySpin
 posePreview=dance?teamScene(k,s.won,solo,spin,seed):own
 statTables(k,solo)
 $('#payout').replaceChildren();showTable(false);showPayout()
 frontTime=0
 rematchChanged();clearTimeout(rematchTimer);if(canRematch())rematchTimer=setTimeout(rematchChanged,live.rematch.until-Date.now()+30)
 if(rewatch){end.classList.add('panels','ready');return}
 end.classList.add('playing');end.classList.toggle('dance',dance);clearScene=dance?FINALE:.95
 if(dance)$('#outcome small').textContent=Words.t('TAP TO CONTINUE')
 playCues([[0,()=>{}],[.10,()=>{end.classList.add('banner');if(s.won>0)ding(24,.9);else ding(50,.7);if(!reel.quiet)buzz(54)}],
  [.34,()=>{if(s.won>0&&!reel.quiet){const [x,y]=middle($('#outcome strong'));sparks(x,y,40,'#ffdb39',1.15)}}],
  ...(dance&&s.won>0?[1.1,1.9,2.7,3.5,4.3,5.1,5.9].map((t,i)=>[t,()=>sparks(innerWidth*(i%2?.86:.14),innerHeight*.3,22,['#54efe8','#ff5fa8','#ffdb39'][i%3],.8)]):[]),
  [clearScene,()=>{end.classList.remove('dance');if(posePreview?.team){posePreview=own;frontTime=0}end.classList.add('panels');placeHero();ding(50,1.2)}],
  [clearScene+.25,()=>{const now=end.matches('.plain')?null:matchPay();if(now)moreSteps(earnedSteps(now));else reportReady()}]])
}
let rematchTimer=0,clearScene=.95 // when the panels come, in seconds
function teamScene(k,won,solo,spin,seed){
 const half=actors.length/2,side=follow.finished&&won<0?1:0
 const team=solo?[actors[0]]:actors.slice(side*half,(side+1)*half).filter(a=>!a.gone||a.id===0)
 const star=team.find(a=>a.id===k.mvp)||team[0],rest=team.filter(a=>a!==star)
 rest.splice((rest.length+1)>>1,0,star)
 return {h:star.h,team:rest.map(a=>({...a,dance:danceOf(a.id,seed)})),side:side?-1:1,mood:side?-won:won,spin,seed}
}
// The tables of today take the place of the three panels.
function showTable(on){
 $('#stats').hidden=!on;$('#end').classList.toggle('table',on)
 $('#tableSwitch').textContent=on?Words.t('REWARDS'):soloMode(round.kind)?Words.t('MATCH STATS'):Words.t('TEAM STATS')
 if(on&&reel.list.length){$('#end').classList.add('still');skipSteps()}
}
function statTables(k,solo){
 $('#stats').replaceChildren()
 for(let side=0;side<2;side++){
  const table=document.createElement('table')
  const heading=solo?Words.t('PLAYERS'):side?Words.t('RIVALS'):follow.finished?Words.t('WATCHING'):Words.t('YOUR TEAM')
  table.innerHTML='<thead><tr><th>'+heading+'</th>'+(k.kind===13?('<th>'+Words.html('KILLS')+'</th><th>K/D</th><th>'+Words.html('DEATHS')+'</th>'):('<th>'+Words.html('HITS')+'</th><th>'+Words.html('OUTS')+'</th><th>'+Words.html('FALLS')+'</th>'))+('<th>'+Words.html('CATCH')+'</th></tr></thead>')
  const body=table.createTBody(),size=actors.length/2
  for(const a of actors.slice(side*size,(side+1)*size)){
   const tr=body.insertRow(),mvp=a.id===k.mvp
   tr.classList.toggle('me',a.id===0)
   tr.classList.toggle('mvp',mvp)
   tr.innerHTML='<td><strong>'+heroes[a.h]+(mvp?Words.t(' \u00a0 MVP'):'')+'</strong><small>'+safe(a.name)+'</small></td>'+
    [a.hits,k.kind===13?(a.hits/Math.max(1,a.falls)).toFixed(2):a.outs,a.falls,a.catches].map(v=>'<td>'+v+'</td>').join('')
   if(avatars[a.h]){
    const head=document.createElement('canvas');head.width=head.height=96;head.className='statsPortrait'
    head.style.setProperty('--trim',mvp?'var(--gold)':crests[a.crest]||frameTints[a.frame]||'var(--aqua)')
    head.getContext('2d').drawImage(avatars[a.h],0,0)
    tr.cells[0].prepend(head)
   }
  }
  $('#stats').append(table)
 }
}
// The way back carries the name of the page it opens.
const backName=()=>follow.finished?Words.t('FRIENDS'):round.stage>=0?Words.t('STAGES'):live.active&&live.votes?Words.t('LOBBY'):live.active&&live.kind==='ranked'?Words.t('RANKED'):Words.t('MODES')
// live.js calls this when the rivals answer or the 18 seconds are over.
function rematchChanged(){
 if(view==='end')$('#backLobby').textContent=backName()
 const r=live.rematch,b=$('#again'),votes=live.active&&!follow.finished?live.votes:null
 $('#votes').hidden=!votes;b.removeAttribute('aria-pressed')
 if(view!=='end'||b.hidden||round.stage>=0)return
 if(votes){
  // Friends of a lobby: a head for everybody, with a tick once they asked for the next match.
  const all=votes.players,yes=all.filter(p=>p.yes).length,mine=!!all.find(p=>p.self)?.yes
  b.innerHTML=Words.html('PLAY AGAIN')+(votes.note?'<small>'+safe(votes.note)+'</small>':all.length?'<small>'+yes+' / '+all.length+' '+Words.html('ready')+'</small>':'')
  b.setAttribute('aria-pressed',mine);b.disabled=false
  $('#votes').className=all.length>5?'many':''
  $('#votes').innerHTML=all.map(p=>'<span class="'+(p.yes?'yes':'')+'" aria-label="'+safe(p.name)+(p.yes?', '+Words.html('ready'):'')+'"><i class="headshot" data-portrait="'+p.hero+'"></i>'+(p.yes?draft.tick:'')+'<b>'+safe(p.name)+'</b></span>').join('')
  mountPortraits($('#votes'))
  return
 }
 const waiting=r?.asked&&r.of!==0
 b.innerHTML=Words.html('PLAY AGAIN')+(waiting&&r.of?' '+(r.players||1)+'/'+r.of:'')+(waiting?'<small>'+safe(r.note||Words.t('Waiting for the others'))+'</small>':canRematch()?'<small>'+Words.html('Same players')+'</small>':'')
 b.disabled=!!waiting
}
function postGame(again){
 if(guestResult)return showRoom()
 if(follow.finished){follow.finished='';showRoom('match',false);openFriends();return}
 if(!live.active)return showRoom(round.stage>=0?'tour':'match')
 if(live.votes){
  if(hall.room){hall.expect=true;return draft.sync()} // the others are back in the lobby already
  const mine=live.votes.players.find(p=>p.self),yes=!mine?.yes
  if(!sendLobby(...again?['voteParty',{id:live.votes.id,hero,yes}]:['returnParty',{id:live.votes.id,hero}])){
   connectLobby()
   const button=$(again?'#again':'#backLobby')
   button.textContent=Words.t('RECONNECTING')
   setTimeout(()=>{if(button.textContent===Words.t('RECONNECTING'))rematchChanged()},1800)
   return
  }
  if(again){if(mine)mine.yes=yes;return rematchChanged()}
  hall.expect=true
  showRoom('team')
 }else{
  showRoom('match',!again)
  if(again)findMatch(null,{any:live.any})
 }
}
// From the report to a page of the menu.
function leaveReport(where){
 follow.finished=''
 showRoom('match',false);visit(where)
}
// Medals wait for this moment: their cards come before Home.
function leaveHome(){
 const waiting=!guestResult&&!follow.finished&&(!live.active||live.account?.inventory)&&(catalog('award')[0]?.[0]==='receipt'||news.length)
 follow.finished=''
 if(!waiting)return backToMenu()
 homeAfter=true;leaveReport('rewards/bags');showAward()
 if(!awardActive)leaveCards()
}
function resultsEvents(){
 $('#bestMoment').onclick=()=>filmControl(1)
 $('#exit').onclick=leaveHome
 $('#backLobby').onclick=()=>postGame(false)
 $('#openBags').onclick=()=>{leaveReport('rewards/bags');showAward()}
 $('#tableSwitch').onclick=()=>showTable($('#stats').hidden)
 $('#replayStage').onclick=()=>{tourStage=round.stage;begin(true)}
 $('#again').onclick=()=>{
  if(guestResult){showRoom('match',false);return findGuest()}
  if(live.active)return askRematch()?rematchChanged():postGame(true)
  if(round.stage>=0){tourStage=+$('#again').dataset.stage;return begin(true)}
  begin()
 }
 $('#end').onclick=e=>{
  const act=e.target.closest('[data-act]'),end=$('#end')
  if(act?.dataset.act==='level'&&matchRise&&end.matches('.ready')){matchRise.at=0;return}
  if(act?.dataset.act==='upgrade')return leaveReport('heroes/upgrade')
  if(act?.dataset.act==='trick'){const id=parseInt(trickRow);showMenu();return void teach(id,true)}
  if(e.target.closest('#endButtons,.reportTools'))return
  if(!reel.list.length)return
  if(!end.matches('.panels'))skipSteps(clearScene);else{end.classList.add('still');skipSteps()}
 }
}
