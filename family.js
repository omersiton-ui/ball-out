// Separate from live.user. A linked device cannot join the social lobby or send Firebase writes.
const families=(()=>{
 const dialog=$('#familyPanel'), content=$('#familyOptions'), note=$('#familyNote')
 let session=null, page=0
 const error=key=>({
  busy:Words.t('Please wait before requesting another message.'),
  unavailable:Words.t('We cannot send email right now. Ask a parent to open Family.'),
  verify:Words.t('Guardian access unavailable. Contact support from your verified email.'),
  recent:Words.t('Sign out and sign back in to manage your family.'),
  expired:Words.t('This code is old or was used. Ask for a new one.'),
  locked:Words.t('Waiting for approval or device disconnected. Check with your parent.'),
  wait:Words.t('Enter the link code on the other device first.'),
  pin:Words.t('Check the six digits on the other device.')
 })[key]||Words.t('Could not connect. Check your connection and try again.')
 function rpc(op,params={}){
  return new Promise((resolve,reject)=>{
   const ws=new WebSocket(lobbyURL)
   const timer=setTimeout(()=>ws.close(),15000)
   const fail=()=>{clearTimeout(timer);reject(Error(error()))}
   ws.onclose=ws.onerror=fail
   ws.onopen=()=>ws.send(JSON.stringify({type:'family',op,...params}))
   ws.onmessage=e=>{
    clearTimeout(timer);ws.close()
    try{
     const r=JSON.parse(e.data)
     if(r.error)reject(Object.assign(Error(error(r.error)),{reason:r.error}))
     else resolve(r)
    }catch{fail()}
   }
  })
 }
 function panel(title,desc){
  page++;content.replaceChildren();content.inert=false
  $('#familyTitle').textContent=title;note.textContent=desc
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 function option(text,fn,primary=false){
  const el=document.createElement('button')
  el.textContent=text;el.classList.toggle('primary',primary)
  el.onclick=async()=>{
   if(content.inert)return
   const current=page
   content.inert=true
   try{await fn()}catch(e){if(current===page)note.textContent=e.message}
   finally{if(current===page)content.inert=false}
  }
  content.append(el)
  return el
 }
 function input(placeholder,numeric=false){
  const el=document.createElement('input')
  el.type='text';el.inputMode=numeric?'numeric':'text';el.placeholder=placeholder
  el.setAttribute('aria-label',placeholder);el.maxLength=numeric?6:16;el.autocomplete='off'
  el.onkeydown=e=>{if(e.key==='Enter')content.querySelector('button.primary')?.click()}
  content.append(el)
  return el
 }
 async function parent(op,data,done){
  const user=live.user,seq=page
  if(!user||ageBand!=='adult')throw Error(error('verify'))
  if(user.emailVerified!==true){
   panel(Words.t('VERIFY EMAIL'),Words.t('Verify your sign-in email before requesting a family review. After opening the link, sign out and sign back in.'))
   option(Words.t('SEND VERIFICATION EMAIL'),async()=>{
    if(live.user!==user)return
    try{await user.sendEmailVerification();note.textContent=Words.t('Check your email, then sign out and sign back in.')}
    catch{note.textContent=Words.t('Could not send the link. Wait and try again.')}
   },true)
   return
  }
  const token=await user.getIdToken()
  if(user!==live.user||page!==seq)return
  const r=await rpc(op,{policy:'private-us-1',...data,token})
  if(page===seq&&user===live.user&&dialog.open)done(r)
 }
 function review(reference){
  panel(reference?Words.t('FAMILY REVIEW'):Words.t('PARENT PERMISSION'),reference?
   Words.t('Write this reference on the form. Email the signed scan from your verified address within 7 days. Support reviews it before you can add a player.'):
   Words.t('Read the notice and request a reference for the signed form. A parent or legal guardian must approve each private locker. Guest play stays available.'))
  if(reference){
   const code=document.createElement('strong')
   code.textContent=reference;code.className='reviewRef';content.append(code)
  }
  option(Words.t('NOTICE AND FORM'),()=>window.open('policies/family.html','_blank','noopener,noreferrer'))
  if(!reference){
   option(Words.t('GET REFERENCE'),()=>parent('requestReview',{notice:'signed-1'},list),true)
   return
  }
  option(Words.t('CANCEL REQUEST'),()=>parent('cancelReview',{reference},list))
  option(Words.t('CHECK STATUS'),()=>parent('list',{},r=>{
   if(r.reference===reference)note.textContent=Words.t('Awaiting review. Send the signed form to omer.siton2@gmail.com if you have not already.')
   else list(r)
  }),true)
 }
 function emailRequest(state,id){
  const notes={
   start:Words.t('For US families. We will send a link to your verified sign-in address. Confirm again after 24 hours. No purchase is made.'),
   sending:Words.t('Your message is on its way. Look again in a minute.'),
   first:Words.t('Open the first email to review your request. Check spam if needed.'),
   delay:Words.t('First step complete. A second email will arrive 24 hours after your decision.'),
   second:Words.t('Open the second email to confirm or withdraw. The request expires 7 days after it began.'),
   failed:Words.t('Delivery failed. Check your email settings and try again.')
  }
  panel(Words.t('PARENT PERMISSION'),notes[state])
  option(Words.t('PARENT NOTICE'),()=>window.open('policies/family.html','_blank','noopener,noreferrer'))
  if(state==='start'||state==='failed'){
   option(Words.t('US FAMILY / SEND EMAIL'),()=>parent('sendMail',{country:'US'},list),true)
   if(state==='start')option(Words.t('USE SIGNED FORM'),()=>review(''))
  }
  if(id){
   option(Words.t('CANCEL REQUEST'),()=>parent('cancelMail',{requestId:id},list))
   option(Words.t('CHECK STATUS'),()=>parent('list',{},list),state!=='failed')
  }
 }
 function askParent(){
  panel(Words.t('ASK A PARENT'),Words.t('US families only. Enter the verified email of an existing parent account. We use it only to request permission.'))
  const address=input(Words.t('PARENT EMAIL'))
  address.type='email';address.maxLength=254
  option(Words.t('SEND REQUEST'),async()=>{
   if(!address.value.trim()||!address.checkValidity())throw Error(Words.t('Check the email address.'))
   const seq=page
   await rpc('invite',{policy:'private-us-1',email:address.value.trim(),country:'US'})
   if(seq!==page||!dialog.open)return
   panel(Words.t('ASK A PARENT'),Words.t('If a parent here uses this email, they get a message now. If nothing comes, ask them to sign in and open Family.'))
   option(Words.t('BACK'),show,true)
  },true)
 }
 function list({children,verification,reference,mailState,requestId,withdrawn}){
  if(withdrawn){
   panel(Words.t('PERMISSION WITHDRAWN'),Words.t('All devices are disconnected. Existing lockers stay saved until you delete them.'))
   for(const child of children)option(child.label+' / '+Words.t('DELETE PROFILE'),()=>remove(child.id))
   option(Words.t('REQUEST PERMISSION'),()=>parent('list',{resume:true},list),true)
   return
  }
  if(mailState)return emailRequest(mailState,requestId)
  if(verification)return review(reference)
  panel(Words.t('MY FAMILY'),Words.t('Choose a profile to restore it. Each player has a separate locker.'))
  for(const child of children)option(child.label+(child.linked?Words.t('   /   LINKED'):Words.t('   /   SET UP')),()=>manage(child))
  if(children.length<20)option(Words.t('ADD PLAYER'),()=>{
   panel(Words.t('PARENT CONSENT'),Words.t('I am the parent or legal guardian. I agree to save this player’s progress, purchases and device link under my account. No public profile, friend requests or ads. I can delete this profile here.'))
   option(Words.t('AGREE AND CREATE'),()=>parent('create',{consent:1},list),true)
  },true)
  option(Words.t('WITHDRAW PERMISSION'),()=>{
   panel(Words.t('WITHDRAW PERMISSION'),Words.t('Disconnect every player and stop saving progress? Lockers are kept until you delete them.'))
   option(Words.t('DISCONNECT ALL'),()=>parent('withdraw',{confirm:true},list),true)
   option(Words.t('BACK'),()=>parent('list',{},list))
  })
 }
 function remove(id){
  panel(Words.t('DELETE PROFILE'),Words.t('Permanently delete this player\u2019s saved progress and purchased items? This cannot be undone.'))
  option(Words.t('DELETE PERMANENTLY'),()=>parent('delete',{id,confirm:id},()=>parent('list',{},list)),true)
 }
 function manage({label,id,linked}){
  panel(label,Words.t('A new link replaces the previous device only after approval.'))
  option(Words.t('LINK DEVICE'),()=>parent('issue',{id},r=>approve(id,r.code)),true)
  option(Words.t('ENTER APPROVAL PIN'),()=>approve(id))
  if(linked)option(Words.t('REVOKE DEVICE'),()=>parent('revoke',{id},list))
  option(Words.t('DELETE PROFILE'),()=>remove(id))
 }
 function approve(id,code){
  panel(code?code.match(/.{4}/g).join(' '):Words.t('APPROVE DEVICE'),Words.t('Valid for 10 minutes. Enter the link code on the child’s device. Type the six digits it shows below.'))
  const pin=input(Words.t('APPROVAL PIN'),true)
  option(Words.t('APPROVE DEVICE'),()=>parent('approve',{id,pin:pin.value},list),true)
  option(Words.t('CANCEL LINK'),()=>parent('cancel',{},list))
 }
 function detach(){
  localStorage.removeItem('ballOutFamily')
  if(!session)return
  session=null;live.familyId=null;live.account=null;live.active=false;live.generation++
  syncPractice();dialog.close();refreshMenu()
 }
 async function update(command='sync',item=0,person=0,receipt=null,device=session,catalog=null){
  const seq=page,first=!session
  if(!device||live.user||first&&view!=='menu'||live.busy)throw Error(error())
  live.busy=true
  try{
   const r=await rpc('play',{...device,command,item,hero:person,revision:live.account?.revision||0,nonce:receipt||randomKey(),prices:2,...stored()>7&&{heroes:stored()},...catalog&&{catalog}})
   if(live.user||first&&(!dialog.open||page!==seq||view!=='menu')||!first&&device!==session)return false
   if(!r.inventory||r.revision<(live.account?.revision||0)||!first&&!safeUpdate(r.inventory)||!restore(r.inventory,0,true))throw Error(error())
   session=device;live.familyId=device.id
   live.account={name:r.name,revision:r.revision,inventory:r.inventory,heroes:r.heroes,practiceLinked:true,trophies:100,peak:100}
   serverHeroes(stored())
   if(first){try{localStorage.setItem('ballOutFamily',JSON.stringify(device))}catch{}}
   syncPractice()
   if(view==='menu')refreshMenu()
   return r.ok
  }catch(e){
   if(!first&&device===session&&['locked','invalid'].includes(e.reason)){
    if(view==='setup')backToMenu()
    detach()
   }
   throw e
  }finally{live.busy=false}
 }
 async function link(device){if(await update('sync',0,0,null,device))dialog.close()}
 function show(){
  if(view!=='menu'||live.busy||!ageBand||!loaded)return
  if(session){
   panel(live.account.name,Words.t('Your private locker is linked. Refresh to see new items. Disconnect to return to this device’s original save.'))
   option(Words.t('REFRESH LOCKER'),()=>link(session),true)
   option(Words.t('DISCONNECT DEVICE'),detach)
  }else if(live.user&&ageBand==='adult'){
   panel(Words.t('FAMILY'),Words.t('Manage private profiles on a second device. Only verified guardians can approve access.'))
   option(Words.t('MANAGE PROFILES'),()=>parent('list',{},list),true)
  }else{
   panel(Words.t('FAMILY'),Words.t('Ask a parent to open Family on their device and choose Link device. Your current save stays separate.'))
   if(live.user){option(Words.t('SWITCH ACCOUNT'),async()=>{await signOut();dialog.close();choosePlayer(true)});return}
   const code=input(Words.t('LINK CODE'))
   option(Words.t('LINK DEVICE'),async()=>{
    const key=code.value.replace(/ /g,'').toUpperCase()
    if(!/^[A-Z2-9]{12}$/.test(key))throw Error(Words.t('Enter all 12 characters.'))
    const secret=randomKey()+randomKey()+randomKey()+randomKey()
    const pin=String(crypto.getRandomValues(new Uint32Array(1))[0]%1000000).padStart(6,'0')
    const seq=page,r=await rpc('join',{code:key,pin,secret})
    if(seq!==page||!dialog.open)return
    panel(r.label,Words.format('Enter {0} on your parent’s device to approve. Then tap Continue.',pin))
    option(Words.t('CONTINUE'),()=>link({id:r.id,secret}),true)
   },true)
   const seq=page
   if(ageBand==='junior')rpc('mailEnabled').then(r=>{
    if(r.enabled&&seq===page&&dialog.open)option(Words.t('ASK A PARENT'),askParent)
   }).catch(()=>{})
   if(localStorage.ballOutFamily)option(Words.t('RESTORE LINK'),()=>{
    const {id,secret}=JSON.parse(localStorage.ballOutFamily)
    return link({id,secret})
   })
   if(ageBand==='adult')option(Words.t('GUARDIAN SIGN IN'),()=>{dialog.close();choosePlayer(false)})
  }
 }
 $('#familyClose').onclick=()=>dialog.close()
 dialog.onclose=()=>{page++;content.replaceChildren();note.textContent='';$('#familyTitle').textContent=''}
 $('#homeFamily').onclick=show
 return {get id(){return session?.id},show,update,detach}
})()
