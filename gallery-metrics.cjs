// Read only compact design values. Never package the Studio application.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function measure(styles){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1340,height:1100},reducedMotion:'reduce'})
  await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
  await page.click('#applyPair')
  const result=await page.evaluate(async keys=>{
   const roles={
    'Card heading':'.orders h2','Revenue value':'.trend strong','Donut value':'.wheel strong',
    'Period button':'.trend .pick button','Legend':'.legends button','Primary action':'.orders .export',
    'Filter':'.statuspick','Search':'.finder','Checkbox':'.orders input[type=checkbox]',
    'Header edge':'.orders th','Body cell':'.orders tr[data-id] td:nth-child(4)','Avatar':'.customer i',
    'Status':'.orders .tag','Page button':'.pagebuttons button','Menu':'.choice-menu',
    'Alert':'.notice','Toast':'.toast','Dialog':'dialog'
   }
   const result={}
   for(const look of keys){
    document.body.dataset.look=look
    const computed=s=>getComputedStyle(document.querySelector(s))
    const type=computed('.orders h2').fontFamily.split(',')[0]
    await document.fonts.ready
    const metrics={}
    for(const [name,selector] of Object.entries(roles)){
     const s=computed(selector)
     const height=['Period button','Legend','Primary action','Filter','Search','Checkbox','Header edge','Body cell','Avatar','Page button'].includes(name)?s.height:'auto'
     metrics[name]=[s.fontSize,s.fontWeight,s.letterSpacing,height,s.borderTopLeftRadius]
    }
    const checks={}
    for(const theme of ['light','dark']){
     document.documentElement.classList.toggle('dark',theme==='dark')
     const expected=checks[theme]={}
     const fixed='fontSize fontWeight letterSpacing borderTopLeftRadius'
     for(const [name,selector] of Object.entries(roles)){
      const s=computed(selector)
      const properties=fixed.split(' ')
      if(metrics[name][3]!=='auto')properties.push('height')
      if(!['Avatar','Status','Period button','Page button','Checkbox','Card heading'].includes(name))properties.push('color')
      if(['Primary action','Filter','Search','Header edge','Checkbox','Menu','Toast','Dialog'].includes(name))properties.push('backgroundColor','borderTopWidth','boxShadow')
      if(['Primary action','Filter','Checkbox'].includes(name))properties.push('borderTopColor')
      if(['Primary action','Filter','Search','Body cell','Status','Legend'].includes(name))properties.push('paddingLeft')
      if(name==='Body cell')properties.push('borderTopWidth')
      expected[name]=Object.fromEntries(properties.map(k=>[k,s[k]]))
     }
     const panels='backgroundColor backgroundImage color borderTopLeftRadius boxShadow paddingLeft paddingTop paddingBottom'
     for(const [name,selector,properties] of [
      ['Panel','.orders',panels],['Trend','.trend',panels],['Plot','.plot','height'],['Ring','.wheel','width height'],
      ['Axis','.dates','fontSize fontWeight letterSpacing color'],['Paid','.orders .tag','color backgroundColor'],
      ['Selected page','.pagebuttons [aria-pressed=true]','fontWeight color backgroundColor backgroundImage'],
      ['Period','.trend .pick','backgroundColor paddingLeft height borderTopLeftRadius'],
      ['Heading','.orders h2','color'],['Trend heading','.trend h2','color']
     ]){
      const s=computed(selector)
      expected[name]=Object.fromEntries(properties.split(' ').map(k=>[k,s[k]]))
     }
    }
    document.documentElement.classList.remove('dark')
    const bounds=selector=>document.querySelector('.orders'+selector).getBoundingClientRect()
    const tableLayout={
     toolbarTop:bounds(' .finder').top-bounds('').top,
     headerGap:bounds(' th').top-bounds(' .finder').bottom,
     headingHeight:bounds(' h2').height
    }
    result[look]={type,metrics,checks,tableLayout}
   }
   return result
  },Object.keys(styles))
  // Capture the same interaction states that the browser audit will exercise.
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const {root}=await cdp.send('DOM.getDocument')
  const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.orders .export'})
  for(const [state,forcedPseudoClasses] of Object.entries({hover:['hover'],press:['hover','active'],focus:['focus','focus-visible']})){
   await cdp.send('CSS.forcePseudoState',{nodeId,forcedPseudoClasses})
   const samples=await page.evaluate(({state,keys})=>{
    const read=(selector,properties)=>{
     const s=getComputedStyle(document.querySelector(selector))
     return Object.fromEntries(properties.split(' ').map(k=>[k,s[k]]))
    }
    const samples={}
    for(const key of keys){
     document.body.dataset.look=key
     const pair=samples[key]={}
     for(const theme of ['light','dark']){
      document.documentElement.classList.toggle('dark',theme==='dark')
      const props=state==='focus'?'outlineColor outlineStyle outlineWidth outlineOffset':
       state==='press'?'scale':'color backgroundColor boxShadow opacity'
      const value=pair[theme]=read('.orders .export',props)
      if(state==='focus'){
       const box=document.querySelector('.orders tbody input')
       box.checked=true
       value.checked=read('.orders tbody input','backgroundColor borderTopColor')
       box.checked=false
      }
     }
    }
    return samples
   },{state,keys:Object.keys(styles)})
   for(const [key,pair] of Object.entries(samples)){
    const states=result[key].states??={}
    for(const [theme,value] of Object.entries(pair)){
     const target=states[theme]??={}
     if(value.checked){target.checked=value.checked;delete value.checked}
     target[state]=value
    }
   }
  }
  await cdp.detach()
  await page.emulateMedia({reducedMotion:'no-preference'})
  const interactions=await page.evaluate(()=>{
   const output={}
   const q=s=>document.querySelector(s)
   for(const mode of Object.keys(modes)){
    motionMode=mode;speed=1;syncTempo()
    const values=output[mode]={}
    const sample=(name,el)=>{
     const a=el.getAnimations().find(a=>a.constructor===Animation)
     if(!a){if(mode!=='still')throw Error('Missing Studio animation '+name);return}
     const {duration,delay,easing}=a.effect.getTiming()
     const frames=a.effect.getKeyframes().map(({opacity,transform,height})=>({opacity,transform,height:height==null?undefined:parseFloat(height)?'open':'closed'}))
     values[name]={duration,delay,easing,frames}
     a.finish()
    }
    q('.orders .statuspick').click()
    sample('menu',q('.choice-menu:popover-open'))
    q('.choice-menu:popover-open').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
    const toggle=q('.orders tbody button[aria-expanded]')
    toggle.click()
    const clip=q('.orders .fold-clip')
    sample('expand',clip)
    sample('detail',clip.firstElementChild.firstElementChild)
    document.getAnimations().forEach(a=>a.cancel())
    toggle.click()
    sample('collapse',clip)
    clip.closest('tr')?.remove()
    q('.orders .pagebuttons [aria-pressed=false]').click()
    const rows=document.querySelectorAll('.orders tr[data-id]')
    sample('page',rows[0])
    sample('pageNext',rows[1])
    q('button[data-notice]').click()
    sample('toast',q('.toast'))
    q('.toast .dismiss').click()
    document.getAnimations().forEach(a=>a.cancel())
   }
   return output
  })
  for(const mode of Object.keys(interactions)){
   interactions[mode].dialog=await page.evaluate(mode=>{
    document.getAnimations().forEach(a=>a.cancel())
    motionMode=mode;syncTempo()
    document.querySelector('[aria-label="Expand Orders"]').click()
    const el=document.querySelector('dialog[open]')
    const a=el.getAnimations().find(a=>a.constructor===Animation)
    el.close()
    if(!a){if(mode!=='still')throw Error('Missing dialog animation');return}
    const {duration,delay,easing}=a.effect.getTiming()
    return {duration,delay,easing,frames:a.effect.getKeyframes().map(({opacity,transform})=>({opacity,transform}))}
   },mode)
   await page.waitForSelector('[aria-label="Expand Orders"]',{state:'attached'})
  }

  const playback=await page.evaluate(()=>{
   const matrix={}
   for(const key of Object.keys(modes)){
    motionMode=key
    speed=1
    document.getAnimations().forEach(a=>a.cancel())
    document.body.dataset.look='luma'
    document.querySelector('.replay').click()
    const effects=selector=>[...document.querySelectorAll(selector)].map(el=>
     el.getAnimations().filter(a=>a.constructor===Animation).map(a=>{
      const {duration,delay,easing}=a.effect.getTiming()
      const frames=a.effect.getKeyframes().map(({offset,easing,composite,computedOffset,...props})=>props)
      return {duration,delay,easing,frames}
     }))
    matrix[key]={
     stages:effects('.trend .stage,.donut .stage,.orders .stage'),
     rows:effects('.orders tr[data-id]'),arcs:effects('.donut .wheel circle'),
     marker:effects('.trend .marker'),curve:effects('.trend .plot g')
    }
   }
   return matrix
  })
  return {result,playback,interactions}
 }finally{await browser.close()}
}
module.exports=measure
