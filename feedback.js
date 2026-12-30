const $=id=>document.getElementById(id)
const dialog=$('feedback'),button=$('comment'),form=$('response'),send=$('send')
let submission
export function offerFeedback(over){
 const available=over&&document.documentElement.hasAttribute('data-playtest')
 button.hidden=!available
 $('help').hidden=available
 if(!available)return
 form.reset()
 button.textContent='Give feedback'
 button.disabled=false
 $('notice').textContent=''
 send.disabled=false
 submission={id:crypto.randomUUID()}
}
button.onclick=()=>dialog.showModal()
$('dismiss').onclick=()=>dialog.close()
form.onsubmit=async e=>{
 e.preventDefault()
 const current=submission
 const again=form.elements.again.value,comment=$('thoughts').value.trim()
 if(!again&&!comment){
  $('notice').textContent='Choose an answer or write a comment.'
  return
 }
 if(send.disabled)return
 send.disabled=true
 $('notice').textContent='Sending…'
 try{
  const result=await fetch('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({id:current.id,again,comment}),signal:AbortSignal.timeout(10000)})
  if(!result.ok||!(await result.json()).saved)throw Error()
  if(submission!==current)return
  button.textContent='Feedback sent · Thank you!'
  button.disabled=true
  form.reset()
  dialog.close()
 }catch{
  if(submission!==current)return
  $('notice').textContent='Couldn’t confirm delivery. Please try again.'
  send.disabled=false
 }
}
