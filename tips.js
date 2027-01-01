// The hints of the menus: the page goes dark, one thing stays in the light, a hand points at it and one sentence says what it is.
// The question mark goes through the open page. A new player takes one walk through the menus and does every step for real.
// The texts and the place of the bubble are the same on Android (Help.java). Only where the things are is known here.
const tipLayer=$('#tips'),tipHole=$('#tipHole'),tipBubble=$('#tipBubble'),tipHand=$('#tipHand'),walls=tipLayer.querySelectorAll('.wall')
// The zipper runs over 530 of the 636 parts of the shade under the bag, see bindZip.
const zipTrack=()=>{const el=$('#zipper:not(:disabled)'),r=el&&$('#bagShade').getBoundingClientRect(),k=r?.width/636;return el&&{el,x:r.left+30*k,y:r.top+(zipY-430)*k,w:576*k,h:150*k}}
const shopGift=()=>$('.shelfGifts .giftBar'),anyLook=()=>$('.lookGrid .lookTile:not(.shut)[aria-pressed=false]')
const tipAt={
 home:{play:'#homePlay',modes:'#homeModes',tour:'#homeTour',heroes:'#homeCharacters',shop:'#homeShop',missions:'#homeMissions',pass:'#homePass',rank:'#homeRank',wallet:'#homeWallet',friends:'#homeFriends',help:'#homeHelp'},
 modes:{wall:'.modeWall',rules:'.playPage .explain',against:'.opponents',setup:'.playPage footer .chip',start:'.playPage footer .gold'},
 ranked:{card:'.rankCard',rules:'.explain.ranked',start:'#find'},
 tour:{worlds:'.worlds',route:'.route',stage:'.stageCard',start:'.tourPage footer .gold'},
 lobby:{code:'.codeCard',seats:'.draftBoard .side',setup:'.draftBoard footer .chip',start:'.draftBoard footer .big'},
 heroes:{faces:'#lockerPicks',shut:'.lockedHero .acts',level:'#lockerLevel',skin:'.heroSetup [data-id=look]',moves:'.heroSetup [data-id=moves]',style:'.setupStyle',upgrade:'.trainGrid',train:'#sheet>.foot',raise:'#sheet>.foot [data-do=raiseTrain]',who:'.character .tagline',emotes:'#openEmotes'},
 skin:{grid:'.lookGrid',foot:'#sheet>.foot',owned:anyLook},
 ability:{card:'.moveCard:first-child',demo:'.moveCard:first-child [data-do=watchMove]',train:'.moveCard:first-child [data-do=toTrain]',ball:'.moveCard[data-kind="3"]'},
 style:{slots:'.techSlots',list:'.techList',bags:'.quickHead [data-do=visit]'},
 levels:{road:'.levelRoad',foot:'#sheet>.foot'},
 shop:{gift:shopGift,week:'.giftKey',shelf:'.shelf',skins:'.suits',faces:'#lockerPicks',foot:'#sheet>.foot'},
 exchange:{deals:'.exchange'},
 missions:{today:'.missionPart:first-child',week:'.missionPart:last-child',bags:'.missionFoot [data-id="rewards/bags"]'},
 bag:{zipper:zipTrack,wins:'.bagLine>span',sure:'.sureBag',inside:'.bagTop [data-do=odds]'},
 // 100 numbers stand before the 100 free prizes.
 pass:{head:'.passHead>:not(button)',free:'.passTile:nth-child(-n+200)',plus:'.passHead button'},
 profile:{card:'.identity',tabs:'.playerTabs'},ranks:{list:'.podium',play:'.rankKeys .gold'},
 settings:{sound:'[data-part=sound]+*',learn:'.learnStrip',visuals:'[data-part=visuals]+*'},
 // In a match that stands still. The place for the dash is the open court between the thumbs.
 court:{stick:'#stick',main:'#throw',pickup:'#pickup',skill:'#skill',score:'#plate',dash:()=>{const r=innerWidth*.16;return {el:$('#game'),x:pads[0][0]<.5?innerWidth*.56:innerWidth*.28,y:innerHeight*.44,w:r,h:innerHeight*.22}}},
 fit:{faces:'#lockerPicks',setup:'.heroSetup',done:'.acts .gold'}
}
// The page as the hints call it. Nothing for a window, a match or a page that explains itself.
function tipPage(){
 if(view==='game')return paused&&!drill&&!live.queue&&round.mode===1?'court':''
 if(view==='menu')return 'home'
 if(view!=='setup'||live.queue)return ''
 const q=quickOpen()
 if(tab==='kit'||tab==='fit')return q?{look:'skin',moves:'ability',tech:'style',level:'levels'}[q]:tab==='kit'?'heroes':'fit'
 if(tab==='match')return $('.rankedPage')?'ranked':$('.modeWall')?'modes':''
 if(tab==='store')return shopMode==='exchange'?'exchange':'shop'
 if(tab==='missions')return goalsMode==='pass'?'pass':'missions'
 return {tour:'tour',team:'lobby',bag:'bag',profile:guest?'':'profile',leaders:'ranks',settings:ultLab.open?'':'settings'}[tab]||''
}
// Where a thing is on the screen, or null. Of a thing in a list only the part that can be seen, after the list has moved to it.
function tipBox(page,key,show=false){
 const at=tipAt[page]?.[key],own=typeof at==='function'?at():null
 if(own?.w)return own
 const all=(typeof at==='function'?[own]:at?[...document.querySelectorAll(at)]:[]).filter(el=>el&&!el.hidden&&el.getClientRects().length)
 if(!all.length)return null
 let list=all[0].parentElement;while(list&&list!==document.body&&!(list.scrollHeight>list.clientHeight+4&&/auto|scroll/.test(getComputedStyle(list).overflowY)))list=list.parentElement
 if(list===document.body)list=null
 if(list&&show){const a=all[0].getBoundingClientRect(),b=list.getBoundingClientRect();if(a.top<b.top||a.bottom>b.bottom)list.scrollTop+=a.top-b.top-Math.max(6,(b.height-a.height)/2)}
 const box={x:1e9,y:1e9,r:-1e9,b:-1e9,el:all[0]},clip=list?.getBoundingClientRect()
 for(const el of all){const r=el.getBoundingClientRect();box.x=Math.min(box.x,r.left);box.y=Math.min(box.y,r.top);box.r=Math.max(box.r,r.right);box.b=Math.max(box.b,r.bottom)}
 if(clip){box.y=Math.max(box.y,clip.top);box.b=Math.min(box.b,clip.bottom)}
 // A row that runs on to the side ends where the player can see it.
 const row=all[0].closest('.passTrack')?.getBoundingClientRect();if(row){box.x=Math.max(box.x,row.left);box.r=Math.min(box.r,row.right)}
 box.w=box.r-box.x;box.h=box.b-box.y
 return box.w>8&&box.h>8?box:null
}
// What runs now: {walk, list, i, passed, worn, text}. One timer looks where the thing is, so that the light follows a page that moves.
let tipRun=null,tipTimer=0
const walkWaits=()=>localStorage.walked!=='yes'&&!playerBook().games&&(!live.active||!!liveLevel())
function openTips(run){
 closeTips(false)
 tipRun={i:0,...run};tipTimer=setInterval(tipTick,120);tipTick()
}
function closeTips(seen=true){
 if(!tipRun)return
 if(tipRun.walk&&seen){localStorage.walked='yes';if(tipRun.i<tipRun.list.length-1)tip(Words.t('Not sure what something does? Tap the question mark.'))}
 const court=tipRun.page==='court'
 clearInterval(tipTimer);tipRun=null;tipLayer.hidden=true
 if(court&&view==='game'&&paused)openPause()
}
function startHelp(){
 const page=tipPage(),list=catalog('help',hero,0,false).filter(r=>r[0]===page&&tipBox(page,r[1],true))
 if(list.length)openTips({list,page});else askHelp()
}
function startWalk(){openTips({walk:true,list:catalog('walk'),passed:new Set})}
// HELP on Home: how to play, or what everything on the page is for.
async function askHelp(){
 const card=(n,icon,name,note)=>'<button class="slab helpCard" data-pick="'+n+'">'+icon+'<b>'+name+'</b><small>'+note+'</small></button>'
 const n=await pickWindow(Words.t('HELP'),'<div class="helpCards">'+card(1,symbol('throw'),Words.html('HOW DO I PLAY?'),Words.html('Short lessons on the court'))+card(2,'<i class="ask">?</i>',Words.html('WHAT IS ALL THIS?'),Words.html('A look at every button on Home'))+'</div>')
 if(n===1)visit('guide');else if(n===2)tipPage()?startHelp():actions.lookAround()
}
const sectionOf={shop:'shop',heroes:'heroes',skin:'heroes',missions:'rewards',bag:'rewards',home:'home'}
const wayTo=section=>section==='home'?'#back':view==='menu'?{shop:'#homeShop',heroes:'#homeCharacters',rewards:'#homeMissions'}[section]:'.navBar [data-go='+section+']'
// The first step of the walk that is still open, and what it points at from here.
function walkStep(){
 const run=tipRun,b=playerBook(),taken=!!catalog('shelfDay',hero)[0][1],skins=catalog('look',hero).filter(r=>r[0]==='skin'),worn=skins.find(r=>r[4])?.[1],here=tipPage()
 const bags=b.bags+Number(b.pending),trained=catalog('attributes').slice(1).some(r=>r[3]>0)
 run.worn??=worn
 if(run.worn!==worn||!skins.some(r=>r[3]&&!r[4]))run.passed.add(3)
 const done=[taken,trained||b.coins<20,run.passed.has(3)||here==='skin',run.passed.has(3),!bags||here==='bag',!bags,run.passed.has(6),false]
 const i=done.indexOf(false),[page,key,way,text]=run.list[i]
 run.i=i
 if(here===page)return {key:i,box:tipBox(page,key,true),text,next:i===6,free:i===5}
 if(!here)return null
 const section=sectionOf[page]
 tipAt.way={go:wayTo(section)}
 return {key:i+'/'+section,box:tipBox('way','go'),text:way||run.list.find(r=>sectionOf[r[0]]===section&&r[2])?.[2]||text}
}
const tipBusy=()=>working||zipBusy||awardActive||awarding||rise||showcase||heroLesson||emoteStudio||loadingCourt||vertical.matches||!!document.querySelector('dialog[open]')||!$('#reward').hidden
function tipTick(){
 const run=tipRun
 if(!run)return
 if(!['menu','setup'].includes(view)&&run.page!=='court')return closeTips(run.walk&&view==='game')
 let step=null
 if(!tipBusy()){
  if(run.walk)step=walkStep()
  else if(run.page!==undefined&&run.page!==tipPage())return closeTips()
  else{run.page=tipPage();const row=run.list[run.i];step={key:run.i,box:tipBox(row[0],row[1],true),text:row[2],next:true};if(!step.box)return nextTip()}
 }
 tipLayer.hidden=!step?.box
 if(!step?.box)return
 run.step=step
 if(run.shown!==step.key){run.shown=step.key;paintTip(step)}
 placeTip(step)
}
function paintTip(step){
 const run=tipRun,face=tipBubble.querySelector('.headshot'),last=!run.walk&&run.i===run.list.length-1
 face.dataset.portrait=hero;face.style.setProperty('--tint',colors[hero]);mountPortraits(tipBubble)
 tipBubble.querySelector('p').textContent=step.text;tipBubble.style.maxWidth=''
 tipBubble.querySelector('footer span').innerHTML=run.list.map((_,n)=>'<i class="'+(n<run.i?'was':n===run.i?'now':'')+'"></i>').join('')
 $('#tipNext').hidden=!step.next;$('#tipNext').textContent=last?Words.t('DONE'):Words.t('NEXT')
 $('#tipSkip').hidden=last;$('#tipSkip').textContent=run.walk?Words.t('SKIP'):Words.t('CLOSE')
 tipLayer.classList.toggle('look',!!step.next);tipLayer.classList.toggle('free',!!step.free)
 if(keyboardMenu)(step.next?$('#tipNext'):step.box.el).focus({preventScroll:true})
}
function placeTip({box,free}){
 const hand=!!tipRun.walk,css=getComputedStyle(tipLayer),left=parseFloat(css.paddingLeft)||0,right=parseFloat(css.paddingRight)||0,k=Math.min(innerHeight/720,innerWidth/1190),pad=7*k
 const x=box.x-pad,y=box.y-pad,w=box.w+2*pad,h=box.h+2*pad,wide=innerWidth,tall=innerHeight
 const beside=()=>helpBeside(hand,(x-left)/k,y/k,w/k,h/k,tipBubble.offsetWidth/k,tipBubble.offsetHeight/k,(wide-left-right)/k,tall/k).split('|').map(Number)
 let [u,v,side]=beside()
 // On a narrow screen no side may be free for the wide bubble. A narrower one with more lines can still stand there.
 const next=Math.floor(Math.max(x-left,wide-right-x-w)-40*k)
 if(side<0&&next<tipBubble.offsetWidth&&next>Math.max(250,400*k)){tipBubble.style.maxWidth=px(next);[u,v,side]=beside()}
 const spot=[x,y,w,h,u,v].map(n=>Math.round(n)).join()
 if(spot===tipRun.spot)return
 tipRun.spot=spot
 tipHole.style.cssText='left:'+px(x)+';top:'+px(y)+';width:'+px(w)+';height:'+px(h)
 tipBubble.style.left=px(u*k+left);tipBubble.style.top=px(v*k)
 ;[[0,0,wide,y],[0,y+h,wide,tall-y-h],[0,y,x,h],[x+w,y,wide-x-w,h]].forEach(([a,b,c,d],i)=>walls[i].style.cssText='left:'+px(a)+';top:'+px(b)+';width:'+px(Math.max(0,c))+';height:'+px(Math.max(0,d)))
 // The hand of the walk reaches out from the bubble and its fingertip touches the edge of the thing: no word and no neighbour lies under it. On the zipper it shows the way to pull.
 const size=78*k,[dx,dy,turn]=[[0,1,0],[0,-1,180],[1,0,-90],[-1,0,90]][Math.max(side,0)],at=(start,long,d)=>px(start+long/2+d*(long/2+4*k+size*.42)-size/2)
 tipHand.style.cssText=!hand?'display:none':'width:'+px(size)+';height:'+px(size)+(free?';left:'+px(box.x)+';top:'+px(box.y+box.h*.55)+';--turn:-14deg;--run:'+px(box.w*.86):';left:'+at(box.x,box.w,dx)+';top:'+at(box.y,box.h,dy)+';--turn:'+turn+'deg')
}
function nextTip(){
 const run=tipRun
 if(!run)return
 if(run.walk)run.passed.add(run.i)
 else if(++run.i>=run.list.length)return closeTips()
 run.shown=undefined;tipTick()
}
$('#tipSkip').onclick=()=>{clickSound();closeTips()}
$('#tipNext').onclick=()=>{clickSound();nextTip()}
// Beside the light nothing answers. On a hint that only explains, a tap anywhere goes on.
tipLayer.addEventListener('click',e=>{
 if(e.target.closest('#tipBubble button'))return
 if(tipRun?.step?.next)return nextTip()
 if(!reduced.matches)tipHand.animate([{scale:1},{scale:1.35},{scale:1}],{duration:260})
})
// The last step is the real PLAY button: the walk is over before the match begins.
document.addEventListener('click',e=>{if(tipRun?.walk&&tipRun.i===tipRun.list.length-1&&e.target.closest('#homePlay'))closeTips()},true)
