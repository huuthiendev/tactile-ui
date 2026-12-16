// Both pickers share the same keyboard, focus and popover behavior.
function picker(button, name, choices, initial, change) {
 const menu=document.createElement('div')
 const id=button.classList[0]+'-options'
 menu.id=id; menu.className='choice-menu'
 menu.setAttribute('popover','manual');menu.setAttribute('role','listbox')
 menu.setAttribute('aria-label',name)
 button.after(menu)
 button.setAttribute('aria-haspopup','listbox')
 button.setAttribute('aria-controls',id)
 button.setAttribute('aria-expanded','false')
 let current=initial,cursor=initial
 const options=choices.map((label,index)=>{
  const item=document.createElement('div')
  item.id=id+'-'+index;item.setAttribute('role','option')
  item.innerHTML=(label==='All statuses'?icon('list-filter'):['Paid','Pending','Refunded'].includes(label)?'<i class="'+label+'"></i>':'')+'<span>'+label+'</span>'+icon('check')
  item.onpointermove=()=>highlight(index)
  item.onpointerdown=e=>e.preventDefault()
  item.onclick=()=>commit(index)
  menu.append(item);return item
 })
 function set(index){
  current=index
  $('span',button).textContent=choices[index]
  button.setAttribute('aria-label',name+', '+choices[index])
  options.forEach((el,i)=>el.setAttribute('aria-selected',i===index))
 }
 function highlight(index){
  cursor=index
  options.forEach((el,i)=>el.classList.toggle('pointed',i===index))
  menu.setAttribute('aria-activedescendant',options[index].id)
 }
 function position(){
  const box=button.getBoundingClientRect(),gap=7
  const above=box.bottom+menu.offsetHeight+gap>innerHeight-8&&box.top>innerHeight-box.bottom
  menu.style.left=Math.max(8,Math.min(box.left,document.documentElement.clientWidth-menu.offsetWidth-8))+'px'
  menu.style.top=Math.max(6,above?box.top-gap-menu.offsetHeight:box.bottom+gap)+'px'
  menu.style.transformOrigin=above?'bottom center':'top center'
 }
 function outside(e){if(!menu.contains(e.target)&&!button.contains(e.target))close()}
 function close(){
  if(!menu.matches(':popover-open'))return
  menu.hidePopover();button.setAttribute('aria-expanded','false')
  document.removeEventListener('pointerdown',outside,true)
  window.removeEventListener('resize',position)
  document.removeEventListener('scroll',position,true)
 }
 function commit(index){
  close();button.focus({preventScroll:true})
  if(index===current)return
  set(index);change(index);anim($('span',button),{opacity:[.25,1],transform:['translateY(3px)','none']},190)
 }
 function open(){
  menu.showPopover();position();highlight(current)
  button.setAttribute('aria-expanded','true')
  menu.tabIndex=-1;menu.focus({preventScroll:true})
  anim(menu,{opacity:[0,1],transform:['scale(.97)','none']},180)
  document.addEventListener('pointerdown',outside,true)
  window.addEventListener('resize',position)
  document.addEventListener('scroll',position,true)
 }
 button.onclick=()=>menu.matches(':popover-open')?close():open()
 button.onpointerdown=e=>{if(menu.matches(':popover-open'))e.preventDefault()}
 button.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();open()}}
 menu.onfocusout=close
 menu.onkeydown=e=>{
  if(e.key==='Tab'){close();button.focus({preventScroll:true});return}
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();button.focus({preventScroll:true});return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();commit(cursor);return}
  const keys={ArrowDown:(cursor+1)%options.length,ArrowUp:(cursor+options.length-1)%options.length,Home:0,End:options.length-1}
  if(e.key in keys){e.preventDefault();highlight(keys[e.key])}
  else if(e.key.length===1){
   const i=choices.findIndex(s=>s.toLowerCase().startsWith(e.key.toLowerCase()))
   if(i>=0)highlight(i)
  }
  options[cursor].scrollIntoView({block:'nearest'})
 }
 set(initial)
 return set
}
const setSpeedLabel=picker($('.speed'),'Animation speed',['0.25×','0.5×','1×','1.5×'],2,i=>{
 speed=[.25,.5,1,1.5][i];syncTempo()
})
