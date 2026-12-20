// GET requests (including automated mail previews) never submit a decision.
const el=id=>document.getElementById(id)
const parts=/^#(agree|confirm)\.([a-f0-9]{64})$/.exec(location.hash)
history.replaceState(null,'',location.pathname)
function display(text,done=true){
 el('result').textContent=text
 if(done)el('choices').hidden=true
}
if(parts&&window.top===window.self){
 const second=parts[1]==='confirm'
 el('step').textContent=second?'FAMILY   /   2 OF 2':'FAMILY   /   1 OF 2'
 el('headline').textContent=second?'Confirm permission':'Allow a private locker?'
 display(second?'This is the final step. You can still withdraw your request.':'If you agree, we will ask you to confirm by email in 24 hours. No locker is created until you confirm and add a player.',false)
 el('choices').hidden=false
 el('agree').textContent=second?'Confirm permission':'Agree and send follow-up'
 el('decline').textContent=second?'Withdraw request':'Decline request'
 let pending=false
 function controls(){
  el('agree').disabled=pending||!el('guardian').checked
  el('decline').disabled=pending
 }
 el('guardian').onchange=controls
 async function submit(choice){
  if(pending||choice!=='decline'&&!el('guardian').checked)return
  pending=true;controls()
  try{
   const r=await new Promise((resolve,reject)=>{
    const ws=new WebSocket('wss://178.104.245.139/lobby')
    const timer=setTimeout(()=>{ws.close();reject()},12000)
    ws.onclose=ws.onerror=()=>{clearTimeout(timer);reject()}
    ws.onopen=()=>ws.send(JSON.stringify({type:'family',op:'decision',key:parts[2],choice,
     country:'US',policy:'private-us-1',guardian:el('guardian').checked}))
    ws.onmessage=e=>{clearTimeout(timer);ws.close();try{resolve(JSON.parse(e.data))}catch{reject()}}
   })
   if(r.error==='expired')return display('This link has expired or was already used. Check your current status in Family on the parent device.')
   const result={approved:'Permission confirmed. Sign in to Ball Out with the same email and open Family → Manage Profiles → Add player.',
    declined:'Request closed. No locker has been activated by this request.',
    delay:'Thank you. Check your inbox in 24 hours to finish. Your original request expires after seven days.'}[r.stage]
   if(!result)throw Error()
   el('headline').textContent='Decision saved'
   display(result)
  }catch{
   display('Unable to confirm the result. Check Family in the game or try again.',false)
   pending=false;controls()
  }
 }
 el('agree').onclick=()=>submit(parts[1])
 el('decline').onclick=()=>submit('decline')
}
