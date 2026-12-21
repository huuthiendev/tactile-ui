// Only run on disposable, offline previews. Never guess an action from its position.
const discover=require('./discover.cjs')
const {styles,interactions}=require('../references/presets.json')

// Observe from before the input until the layout and animation settle. Reading only
// after the click misses short animations and one-frame scrollbar flashes.
function observe({selector,kind}){
 const button=document.querySelector(selector),root=document.documentElement
 const table=button.closest('table,[role=grid]')||document.querySelector('table,[role=grid]')
 const row=button.closest('tr,[role=row]')
 const prior=new Set(document.getAnimations()),observed=new Set()
 const result={frames:0,effects:[],width:false,overflow:false,scrollbar:false}
 const size=()=>[root.clientWidth,table?.offsetWidth,button.offsetWidth,button.offsetHeight]
 const initial=size(),scroll=root.scrollHeight>innerHeight
 const rows=()=>[...table?.querySelectorAll('tbody tr,[role=row]')||[]].filter(el=>el.cells?el.cells.length>1:el.querySelector('[role=gridcell],[role=cell]'))
 const describe=()=>rows().map(el=>el.textContent).join('|')
 const before=kind==='page'&&describe()
 let raf,active=false
 function sample(){
  result.frames++
  const now=size()
  if(initial[0]!==now[0]||initial[1]!==now[1]||
   (kind==='button'&&button.isConnected&&(initial[2]!==now[2]||initial[3]!==now[3])))result.width=true
  if(root.scrollWidth>innerWidth)result.overflow=true
  if(kind==='page'&&!scroll&&root.scrollHeight>innerHeight)result.scrollbar=true
  active=false
  for(const a of document.getAnimations()){
   if(a.playState==='running'&&a.effect.getTiming().iterations!==Infinity&&!prior.has(a))active=true
   if(prior.has(a)||observed.has(a)||result.effects.length>=48)continue
   const el=a.effect?.target
   if(!el)continue
   observed.add(a)
   const {duration,delay,easing}=a.effect.getTiming(),keys=a.effect.getKeyframes()
   const frames=keys.map(({opacity,transform,height})=>({opacity,transform,height:height==null?undefined:parseFloat(height)?'open':'closed'}))
   const index=kind==='page'?rows().indexOf(el):-1
   const detail=row&&(row.nextElementSibling?.contains(el)||document.getElementById(button.getAttribute('aria-controls'))?.contains(el))
   const overlay=el.closest('[role=menu],[role=listbox],.choices,.choice-menu,dialog,[role=dialog],.toast,[data-sonner-toast]')
   // Match the element that moved, ignoring unrelated spinners and icon transitions.
   if(!detail&&!overlay&&index<0&&!button.contains(el)&&kind!=='tab')continue
   result.effects.push({duration,delay,easing:easing==='linear'?keys[0]?.easing||easing:easing,frames,index,detail:!!detail,overlay:!!overlay})
  }
  raf=requestAnimationFrame(sample)
 }
 sample()
 window.__tactileSample=async max=>{
  const start=performance.now()
  let quiet=0
  do{
   await new Promise(requestAnimationFrame)
   quiet=active?0:quiet+1
  }while(quiet<3&&performance.now()-start<max)
  cancelAnimationFrame(raf)
  delete window.__tactileSample
  if(kind==='page'){
   result.updated=before!==describe()
   result.rows=rows().length
   result.scrollbar=result.scrollbar&&root.scrollHeight<=innerHeight
  }
  if(row){
   const content=document.getElementById(button.getAttribute('aria-controls'))||row.nextElementSibling
   result.expanded=button.getAttribute('aria-expanded')
   result.open=!!content&&content.getBoundingClientRect().height>1&&!content.matches('tr:has(td:nth-child(2))')
  }
  return result
 }
}
async function interact(page,preset,report,compareOverlay,overrides){
 const {theme,reduced}=report
 const state=styles[preset.look].states[theme],timings=interactions[preset.motion]
 const quiet=reduced||preset.motion==='still'
 const skip=message=>report.skipped.push('interaction.'+message)
 const check=(role,property,expected,actual,tolerance=0)=>{
  report.checks++
  if(expected===actual||typeof expected==='number'&&typeof actual==='number'&&Math.abs(expected-actual)<=tolerance)return
  report.errors.push({role,property,expected,actual})
 }
 const effect=(role,actual)=>{
  const wanted=timings[role]
  if(quiet||!wanted)return
  check(role,'animation present',true,!!actual)
  if(!actual)return
  for(const key of ['duration','delay'])check(role,key,wanted[key]/preset.speed,actual[key],.5)
  check(role,'easing',wanted.easing,actual.easing)
  for(const [i,frame] of wanted.frames.entries()){
   const key=i?actual.frames.length-1:0
   for(const [property,value] of Object.entries(frame))
    check(role,'frame '+i+' '+property,value,actual.frames[key]?.[property]??'missing')
  }
 }
 async function stylesOf(role,locator,target){
  const found=await locator.evaluate((el,keys)=>{
   const css=getComputedStyle(el)
   return Object.fromEntries(keys.map(k=>[k,css[k]]))
  },Object.keys(target))
  for(const [k,v] of Object.entries(target))check(role,k,v,found[k])
 }
 const tested=report.interactions=[]
 const initial=await page.evaluate(discover,overrides)
 for(const kind of ['primary','check','menu','row','tab','sort','page','toast','dialog']){
  const {actions}=await page.evaluate(discover,overrides)
  const passive=kind==='primary'&&!actions.primary
  const selector=passive?actions.passive:actions[kind]
  if(!selector){skip(kind);continue}
  const el=page.locator(selector)
  const sample=async(action,name=kind)=>{
   await page.evaluate(observe,{selector,kind:name})
   await action()
   const r=await page.evaluate(max=>window.__tactileSample(max),quiet?160:Math.min(2600,820/preset.speed))
   check(name,'width or control size shift',false,r.width)
   check(name,'horizontal overflow',false,r.overflow)
   if(quiet)check(name,'unexpected motion',0,r.effects.filter(a=>a.duration>1).length)
   return r
  }
  try{
   await el.scrollIntoViewIfNeeded()
   await page.mouse.move(0,0)
   if(kind==='primary'){
    await page.keyboard.press('Tab')
    await el.focus()
    await stylesOf('focus',el,state.focus)
    await el.blur()
    await sample(()=>el.hover(),'button')
    await stylesOf('hover',el,state.hover)
    if(passive){
     // Inspect :active on exports and submissions without dispatching input.
     const cdp=await page.context().newCDPSession(page)
     try{
      await cdp.send('DOM.enable')
      await cdp.send('CSS.enable')
      const {root}=await cdp.send('DOM.getDocument')
      const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector})
      await sample(()=>cdp.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses:['active','hover']}),'button')
      await stylesOf('press',el,state.press)
      tested.push('hover','focus','press (CSS only)')
      skip('primary activation')
     }finally{await cdp.detach();await page.mouse.move(0,0)}
     continue
    }
    // Release away from the element to avoid firing the button's click action.
    try{
     await sample(()=>page.mouse.down(),'button')
     await stylesOf('press',el,state.press)
    }finally{await page.mouse.move(0,0);await page.mouse.up()}
   }
   if(kind==='check'){
    const checked=()=>el.evaluate(e=>e.matches(':checked,[aria-checked=true]'))
    const was=await checked()
    for(const wanted of [!was,was]){
     await sample(async()=>{await el.press('Space');await page.mouse.move(0,0)})
     check(kind,'checked',wanted,await checked())
     if(wanted)await stylesOf('checked',el,state.checked)
    }
   }
   if(['menu','dialog','toast'].includes(kind)){
    const role={menu:'Menu',toast:'Toast',dialog:'Dialog'}[kind]
    const r=await sample(()=>el.click())
    effect(kind,r.effects.find(a=>a.overlay&&a.frames.some(k=>k.opacity!=null||k.transform)))
    const overlay=(await page.evaluate(discover,overrides)).roles[role]
    check(kind,'visible',true,!!overlay)
    if(overlay){
     await compareOverlay(role,overlay)
     const popup=page.locator(overlay).first()
     const box=await popup.boundingBox()
     check(kind,'clipped',false,!box||box.x<0||box.y<0||box.x+box.width>page.viewportSize().width+1||box.y+box.height>page.viewportSize().height+1)
     if(kind!=='toast'){
      if(kind==='menu'){
       const trigger=await el.boundingBox()
       if(trigger&&box){
        const gap=Math.max(box.y-trigger.y-trigger.height,trigger.y-box.y-box.height)
        check('menu','trigger gap in px',7,gap,2)
       }
       await page.keyboard.press('ArrowDown')
      }
      await page.keyboard.press('Escape')
      await page.waitForTimeout(90)
      check(kind,'dismissed',false,await popup.isVisible())
      check(kind,'focus restored',true,await el.evaluate(e=>e===document.activeElement))
     }
    }
   }
   if(kind==='row'){
    for(const name of ['expand','collapse']){
     const r=await sample(()=>el.click(),name)
     const open=name==='expand'
     check(name,'aria-expanded',String(open),r.expanded)
     check(name,'visible detail',open,r.open)
     const effects=r.effects.filter(a=>a.detail)
     const movement=effects.find(a=>a.frames.some(k=>k.height))||effects.find(a=>a.frames.some(k=>k.opacity))
     effect(name,movement)
     if(open)effect('detail',effects.find(a=>a!==movement&&a.frames.some(k=>k.opacity)))
    }
   }
   if(kind==='tab'){
    await sample(()=>el.click())
    check(kind,'selection',true,await el.evaluate(b=>b.matches('[aria-pressed=true],[aria-selected=true],[aria-checked=true]')))
   }
   if(kind==='sort'){
    const order=()=>el.evaluate(b=>b.closest('[aria-sort]').getAttribute('aria-sort'))
    const before=await order()
    await sample(()=>el.click())
    const after=await order()
    check(kind,'sort direction changed',true,after!==before&&['ascending','descending'].includes(after))
   }
   if(kind==='page'){
    const r=await sample(()=>el.click())
    check(kind,'transient scrollbar',false,r.scrollbar)
    check(kind,'rows changed',true,r.updated)
    for(const i of [0,1])if(r.rows>i)effect(i?'pageNext':'page',r.effects.find(a=>a.index===i&&a.frames.some(k=>k.opacity)))
   }
   tested.push(kind)
  }catch(error){
   report.errors.push({role:kind,issue:'Interaction did not finish',property:'interaction',expected:'usable',actual:error.name})
   await page.evaluate(()=>window.__tactileSample?.(0)).catch(()=>{})
  }
 }
 if(initial.excluded)skip(initial.excluded+' buttons excluded from activation')
}
module.exports=interact
