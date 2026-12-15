const notices=[
 ['Info','info','Update available','A new version is ready to install.'],
 ['Success','circle-check','Changes saved','Your project is up to date.'],
 ['Warning','triangle-alert','Storage almost full','You have 2 GB of space left.'],
 ['Error','circle-x','Upload failed','Check your connection and retry.']
]
tile('Inline alert','Feedback','triangle-alert','<div class="noticebox">'+pillset(notices.map(n=>n[0]),1)+'<div class="notice-slot"><div class="notice"><div class="notice-text"></div><button aria-label="Dismiss alert">@x</button></div></div><button class="again-alert">@rotate-ccw Show again</button></div>',(q,all)=>{
 const box=q('.notice'),output=q('.notice-text'),again=q('.again-alert')
 let active=1
 function show(index){
  active=index;const [kind,ico,title,body]=notices[index]
  box.getAnimations().forEach(a=>a.cancel())
  box.hidden=false;box.dataset.kind=kind
  output.setAttribute('role',index>1?'alert':'status')
  output.innerHTML=icon(ico)+'<div><b>'+title+'</b><span>'+body+'</span></div>'
  anim(box,{opacity:[0,1],transform:['translateY(-5px)','none']},270)
  pop(q('.notice .i'))
 }
 q('.notice button').onclick=()=>{
  const a=anim(box,{opacity:[1,0],transform:['none','translateY(-4px)']},165)
  const done=()=>{box.hidden=true;again.focus({preventScroll:true})}
  if(a)a.onfinish=done;else done()
 }
 again.onclick=()=>show(active)
 choose(all('.pick button'),show);show(1)
 return {replay:()=>show(active)}
})
const toastButtons=notices.map(([kind,symbol])=>'<button data-notice="'+kind+'">'+icon(symbol)+kind+'</button>').join('')
tile('Toast message','Feedback','message-circle','<div class="toastbox"><div class="doc-preview"><i>@file-text</i><div><b>Project brief</b><span>In your inbox</span></div></div><button class="primary archive"></button><div class="toast-types">'+toastButtons+'</div></div>',(q,all,root)=>{
 const toast=document.createElement('div')
 toast.setAttribute('popover','manual');toast.className='toast'
 toast.innerHTML=markup('<span class="toast-icon">@circle-check</span><div role="status" aria-live="polite"></div><button class="undo">Undo</button><button class="dismiss" aria-label="Dismiss notification">@x</button><i></i>')
 root.append(toast)
 const action=q('.archive'),undo=q('.undo'),progress=q('.toast i'),live=q('.toast [role=status]')
 let archived=false,clock=null,left=0,start=0,timebar=null,origin=action
 function pause(){
  if(clock===null)return
  clearTimeout(clock);clock=null
  left=Math.max(0,left-(performance.now()-start));timebar?.pause()
 }
 function resume(){
  if(!toast.matches(':popover-open')||toast.matches(':hover,:focus-within')||clock!==null)return
  start=performance.now();clock=setTimeout(()=>close(),left);timebar?.play()
 }
 function close(immediate=false){
  pause();timebar?.cancel();timebar=null
  if(!toast.matches(':popover-open'))return
  toast.getAnimations().forEach(a=>a.cancel())
  const done=()=>{let focused=toast.matches(':focus-within');toast.hidePopover();if(focused)origin.focus({preventScroll:true})}
  const a=immediate?null:anim(toast,{opacity:[1,0],transform:['none','translateY(8px)']},150)
  if(a)a.onfinish=done;else done()
 }
 function draw(){
  q('.doc-preview span').textContent=archived?'Archived':'In your inbox'
  q('.doc-preview i').innerHTML=icon(archived?'archive':'file-text')
  action.innerHTML=icon(archived?'undo-2':'archive')+(archived?'Restore file':'Archive file')
  anim(q('.doc-preview'),{transform:['translateY(4px)','none'],opacity:[.65,1]},240)
 }
 function notify(message,canUndo,index=1,opener=action,detail=""){
  close(true);undo.hidden=!canUndo
  origin=opener
  const [kind,symbol]=notices[index]
  toast.dataset.kind=kind
  q('.toast-icon').innerHTML=icon(symbol)
  live.setAttribute('role',index>=2?'alert':'status')
  live.setAttribute('aria-live',index>=2?'assertive':'polite')
  toast.showPopover()
  live.textContent=message
  if(detail){const text=document.createElement('small');text.textContent=detail;live.append(text)}
  anim(toast,{opacity:[0,1],transform:['translateY(14px)','none']},330)
  left=canUndo?5500:detail?4200:2800
  if(!reduced.matches){timebar=progress.animate({scale:['1 1','0 1']},{duration:left,fill:'forwards'});timebar.pause()}
  resume()
 }
 all('[data-notice]').forEach((button,index)=>button.onclick=()=>{
  const [,,title,detail]=notices[index]
  notify(title,false,index,button,detail)
 })
 action.onclick=()=>{archived=!archived;draw();notify(archived?'File archived':'File restored',true)}
 undo.onclick=()=>{archived=!archived;draw();notify('Action undone',false)}
 q('.dismiss').onclick=()=>close()
 toast.onpointerenter=e=>{if(e.pointerType==='mouse')pause()}
 toast.onpointerleave=resume
 toast.onfocusin=pause;toast.onfocusout=()=>queueMicrotask(resume)
 toast.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}
 toast.addEventListener('toggle',()=>{if(!toast.matches(':popover-open'))pause()})
 draw()
 return {replay:()=>{pop(q('.doc-preview i'));if(dialog.contains(root))notify('Preview notification',false,0)},hide:()=>close(true)}
})
