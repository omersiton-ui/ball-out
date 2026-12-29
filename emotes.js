// The editor shares a 720-unit paint and hit map with the phone. Keep the
// browser focus targets native while the selected athlete stays in WebGL.
const studioPanel=$('#emoteStudio'),studioCanvas=studioPanel.querySelector('canvas')
const studioInk=studioCanvas.getContext('2d'),studioButtons=studioPanel.querySelector('.emoteControls')
let emoteStudio=null
function syncEmoteButton(empty){
 const button=$('#openEmotes')
 button.disabled=empty||!!live.queue;button.classList.add('slab')
 button.querySelector('span').textContent=Words.t('EMOTES')
 const code=catalog('emotes',hero)[0][3]
 const ctx=button.querySelector('canvas').getContext('2d')
 ctx.clearRect(0,0,104,104);stickerFrame(ctx,()=>paintSticker(code,52,54,46,0))
}
$('#openEmotes').onclick=()=>openStudio(hero)
// The locker opens it on the emotes, the shop on the victory dances.
function openStudio(h,key=0){
 if(view!=='setup'||tab!==(key?'store':'kit')||working||rise||showcase||heroLesson||awardActive||emoteStudio)return
 openEmotes(h,live.active)
 emoteStudio={focus:document.activeElement,previous:posePreview,start:performance.now(),rev:-1,width:0,busy:false}
 $('#setup').inert=true
 document.body.classList.add('editingEmotes');studioPanel.hidden=false
 chooseEmote(key);fx(14);showInvitation()
}
function exitEmotes(){
 const s=emoteStudio
 if(!s)return
 emoteStudio=null;emoteIntent(-1);posePreview=s.previous
 studioPanel.hidden=true;studioButtons.replaceChildren()
 document.body.classList.remove('editingEmotes');document.body.style.removeProperty('--studioU')
 $('#setup').inert=false
 if(s.focus?.isConnected)s.focus.focus({preventScroll:true})
 if(view==='setup'&&tab==='kit')syncEmoteButton(false)
 if(view==='setup'&&tab==='store')openSheet()
 queueMicrotask(showInvitation)
}
function emoteFocus(previous){
 const fragment=document.createDocumentFragment()
 for(const row of emoteButtons().trim().split('\n')){
  const [id,x,y,w,h,label]=row.split('|'),b=document.createElement('button')
  b.type='button';b.dataset.pick=id;b.setAttribute('aria-label',label)
  Object.assign(b.style,{
   left:'calc(50% + '+x+' * var(--studioU))',top:'calc(50% + '+(y-360)+' * var(--studioU))',
   width:'calc('+w+' * var(--studioU))',height:'calc('+h+' * var(--studioU))'
  })
  fragment.append(b)
 }
 studioButtons.replaceChildren(fragment)
 const focus=studioButtons.querySelector('[data-pick="'+previous+'"]')||studioButtons.firstElementChild
 focus?.focus({preventScroll:true})
}
studioButtons.addEventListener('click',e=>{
 const b=e.target.closest('button'),s=emoteStudio
 if(!b||!s||s.busy)return
 if(s.slid&&e.detail){s.slid=false;return} // the end of a scroll
 chooseEmote(e.detail?emoteList(4,...studioAt(e)):+b.dataset.pick)
})
// The dances scroll under a finger, a wheel and the arrow keys.
const studioAt=e=>{const u=parseFloat(document.body.style.getPropertyValue('--studioU'))||1;return[(e.clientX-innerWidth/2)/u,(e.clientY-innerHeight/2)/u+360]}
function slideEmotes(by,hold){emoteList(hold?1:2,0,by);emoteStudio.sliding=emoteStudio.dirty=true}
studioPanel.addEventListener('pointerdown',e=>{
 const s=emoteStudio,[x,y]=studioAt(e)
 if(!s||s.drag)return
 s.slid=false
 if(!emoteList(0,x,y))return
 s.slid=!!emoteList(3,4,0);s.drag={id:e.pointerId,from:y,y}
 slideEmotes(0,true)
})
studioPanel.addEventListener('pointermove',e=>{
 const s=emoteStudio,d=s?.drag
 if(d?.id!==e.pointerId)return
 const y=studioAt(e)[1]
 if(!s.slid&&Math.abs(y-d.from)<12)return
 if(s.slid)slideEmotes(d.y-y,true)
 s.slid=true;d.y=y
})
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{
 const s=emoteStudio
 if(s?.drag?.id===e.pointerId){s.drag=null;slideEmotes(0,false)}
})
studioPanel.addEventListener('wheel',e=>{
 if(!emoteStudio||!emoteList(0,...studioAt(e)))return
 e.preventDefault()
 // A notch of a mouse glides there, a touchpad already sends small steps.
 const by=e.deltaY*(e.deltaMode?30:1),notch=Math.abs(by)>=50
 slideEmotes(notch?by*.07:by,true);if(!notch)slideEmotes(0,true)
 slideEmotes(0,false)
},{passive:false})
studioPanel.addEventListener('keydown',e=>{
 const by={ArrowDown:118,ArrowUp:-118,PageDown:354,PageUp:-354}[e.key]
 if(!by||!emoteStudio||!emoteList(0,225,300))return
 e.preventDefault();slideEmotes(by,true);slideEmotes(0,true);slideEmotes(0,false)
})
window.previewDance=(f,g,w)=>Object.assign(posePreview,{f,g,w})
async function chooseEmote(key){
 const s=emoteStudio
 if(!s||s.busy)return
 const info=emoteIntent(key)
 if(!info){exitEmotes();fx(14);return}
 const [id,n,rev,cmd,arg,skin,gear,feedback]=info.split('|')
 const previewTrick=key>0&&+n>=17&&+n<22&&s.rev!==rev
 if(s.rev!==rev){s.rev=rev;s.start=performance.now()}
 posePreview={h:+id,skin:+skin,gear:+gear,studio:true,rig:+n<0||+n>=25&&+n<29,dancing:+n>=12&&+n<17||+n>=25&&+n<29,f:0,g:0,w:0}
 studioPanel.querySelector('output').textContent=feedback||''
 s.busy=!!cmd;s.dirty=true
 drawEmotes(performance.now());render(0)
 if(!cmd){
  emoteFocus(key)
  if(key>0)fx(previewTrick?64+Number(n)-17:14)
  return
 }
 const ok=await changeBook(cmd,+arg,()=>{},+id)
 if(emoteStudio!==s)return
 s.busy=false
 if(ok)fx(cmd.endsWith('Buy')||cmd==='shop'?24:14)
 chooseEmote(ok?-2:-3)
}
function drawEmotes(now){
 const s=emoteStudio,box=studioPanel.getBoundingClientRect(),w=box.width,h=box.height
 if(!w||!h||!s)return
 const px=Math.min(devicePixelRatio,2),u=Math.min(w/1190,h/720)
 if(s.width!==w||s.height!==h||s.px!==px){
  s.width=w;s.height=h;s.px=px;s.dirty=true
  studioCanvas.width=Math.round(w*px);studioCanvas.height=Math.round(h*px)
  document.body.style.setProperty('--studioU',u+'px')
 }
 if(emoteList(3,.3,0))s.dirty=true
 if(!s.dirty&&(reduced.matches||now-s.painted<1000/45))return
 s.dirty=false;s.painted=now
 studioInk.setTransform(1,0,0,1,0,0);studioInk.clearRect(0,0,studioCanvas.width,studioCanvas.height)
 studioInk.setTransform(u*px,0,0,u*px,w*px*.5,(h-720*u)*.5*px)
 stickerFrame(studioInk,()=>paintEmotes(Math.max(0,(now-s.start)*.001),reduced.matches,s.busy))
 studioPanel.setAttribute('aria-busy',String(s.busy))
 if(s.sliding&&!s.drag&&!emoteList(3,.3,0)){s.sliding=false;emoteFocus(document.activeElement?.dataset?.pick)} // the native buttons follow
}
