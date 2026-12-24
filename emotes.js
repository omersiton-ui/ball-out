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
 const b=e.target.closest('button')
 if(b&&!emoteStudio?.busy)chooseEmote(+b.dataset.pick)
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
 posePreview={h:+id,skin:+skin,gear:+gear,studio:true,rig:+n<0||+n>=25,dancing:+n>=12&&+n<17||+n>=25,f:0,g:0,w:0}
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
 if(!s.dirty&&(reduced.matches||now-s.painted<1000/45))return
 s.dirty=false;s.painted=now
 studioInk.setTransform(1,0,0,1,0,0);studioInk.clearRect(0,0,studioCanvas.width,studioCanvas.height)
 studioInk.setTransform(u*px,0,0,u*px,w*px*.5,(h-720*u)*.5*px)
 stickerFrame(studioInk,()=>paintEmotes(Math.max(0,(now-s.start)*.001),reduced.matches,s.busy))
 studioPanel.setAttribute('aria-busy',String(s.busy))
}
