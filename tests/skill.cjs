const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const skill=path.resolve(process.env.TACTILE_SKILL||path.join(__dirname,'../skills/tactile-ui'))
const {resolvePreset,files}=require(path.join(skill,'scripts/preset.cjs'))
const read=file=>fs.readFileSync(file,'utf8')
const demo=path.join(__dirname,'../index.html')
assert(read(demo)===read(path.join(skill,'assets/studio.html')),'Rebuild Studio and the skill')
for(const name of fs.readdirSync(path.join(__dirname,'../src')).filter(n=>/\.(js|css)$/.test(n))){
 assert(read(path.join(__dirname,'../src',name))===read(path.join(skill,'references/demo',name)),name+' out of sync')
}
assert.throws(()=>resolvePreset('Apply Unknown + Glide'))
assert.throws(()=>resolvePreset('Apply Glow + Faster'))
assert.throws(()=>resolvePreset('Apply Float + Glide (3×)'))
assert.equal(resolvePreset('$tactile-ui Apply Halo + Fold').motion,'flip')
assert.equal(resolvePreset('@tactile-ui Build a dashboard with Orbit + Still in light and dark modes.').target,'dashboard')

function inspectCards(){
 const props='color backgroundColor backgroundImage borderRadius borderColor boxShadow fontFamily fontSize fontWeight letterSpacing padding height width fill stroke'.split(' ')
 const list={}
 for(const card of document.querySelectorAll('.tile')){
  const name=card.querySelector('h2').textContent.trim()
  const selectors=['.stage','.cap h2','.cap h2 svg','button','input','.primary','.pick','.export','.customer i','.tag','.metric-art','.marker','.alert-switch','.notice','.settings button i','.wheel circle','.l4','.tree-top']
  const elements=[card,...selectors.map(s=>card.querySelector(s)).filter(Boolean)]
  list[name]=elements.map(el=>{
   const style=getComputedStyle(el)
   return props.map(k=>style[k].replace(/data:image[^)]*/g,url=>String(url.length)))
  })
 }
 return list
}

async function comparePreview(studio,host,preset,dark){
 const {look,motion}=preset
 const width=(await studio.locator('.board').boundingBox()).width
 const sample=await studio.locator('.board').evaluate(el=>el.innerHTML)
 await host.setContent(`<!doctype html><main style="width:${width}px" data-tactile data-motion="${motion}" class="${dark?'dark':''}">
  <div class="choosing" data-tactile-surface><div data-tactile-preview>
   <div class="board" data-look="${look}" data-motion="${motion}">${sample}</div>
  </div></div></main>`)
 await host.addStyleTag({content:files(preset)['tactile.css']})
 await host.evaluate(()=>document.fonts.ready)
 function inspect(){
  return [...document.querySelectorAll('.board,.sample,.period,.s-panel,.total b,.s-order button,.alert-switch i,.s-panel h3,.board .metric-art')].map(e=>{
   const style=getComputedStyle(e)
   return 'backgroundImage backgroundColor color fontFamily fontWeight fontSize boxShadow width height borderRadius'.split(' ').map(k=>style[k].replace(/data:image[^)]*/g,url=>String(url.length)))
  })
 }
 assert.deepEqual(await host.evaluate(inspect),await studio.evaluate(inspect),look+' compact preview')
}

async function comparePage(studio,host,preset,dark){
 const kit=files(preset)
 const {look,motion}=preset
 // Use the same rendered DOM, including the same data, on an unrelated page.
 // No Studio application controller or original stylesheet runs on that page.
 const grid=await studio.locator('.grid').evaluate(el=>el.outerHTML)
 const {y}=await studio.locator('.grid').boundingBox()
 const sprite=kit['icons.svg'].replace('<svg ','<svg style="position:absolute;width:0;height:0" ')
 await host.setContent('<!doctype html><style>html{scrollbar-gutter:stable}body{margin:0}#other{position:absolute;top:-100px}</style><button id="other">Unrelated</button>'+
  '<div data-tactile data-motion="'+motion+'" class="'+(dark?'dark':'')+'"><div data-tactile-surface data-look="'+look+'">'+sprite+
  '<main class="wrap">'+grid+'</main></div></div>')
 const control=()=>host.locator('#other').evaluate(e=>Array.from(getComputedStyle(e),k=>getComputedStyle(e).getPropertyValue(k)))
 const before=await control()
 await host.addStyleTag({content:kit['tactile.css']})
 await host.locator('.wrap').evaluate((el,y)=>el.style.paddingTop=y+'px',y)
 await host.evaluate(async code=>{
  window.kit=await import(URL.createObjectURL(new Blob([code],{type:'text/javascript'})))
  for(const card of document.querySelectorAll('.tile:not(.fluid)'))kit.observe.observe(card)
  await document.fonts.ready
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 },kit['tactile.mjs'])
 assert.deepEqual(await control(),before,'Scoped styles changed an outside button')
 const expected=await studio.evaluate(inspectCards),actual=await host.evaluate(inspectCards)
 assert.equal(Object.keys(expected).length,26)
 for(const name of Object.keys(expected))assert.deepEqual(actual[name],expected[name],look+' '+dark+' '+name)
 for(const selector of ['.trend','.orders']){
  const snap=p=>p.locator(selector).screenshot({animations:'disabled'})
  const [a,b]=await Promise.all([snap(studio),snap(host)])
  if(!a.equals(b)){
   if(process.env.SHOTS){
    for(const [suffix,buf] of [['reference',a],['result',b]])fs.writeFileSync(path.join(process.env.SHOTS,look+selector+'-'+suffix+'.png'),buf)
   }
   const stats=await host.evaluate(async urls=>{
    const [ref,out]=await Promise.all(urls.map(async url=>{
     const img=new Image()
     img.src=url
     await img.decode()
     const c=document.createElement('canvas')
     c.width=img.width;c.height=img.height
     const ctx=c.getContext('2d')
     ctx.drawImage(img,0,0)
     return ctx.getImageData(0,0,c.width,c.height)
    }))
    if(ref.width!==out.width||ref.height!==out.height)throw Error('Image dimensions differ')
    let max=0,changed=0,visible=0
    for(let i=0;i<ref.data.length;i+=4){
     const d=Math.max(...[0,1,2,3].map(k=>Math.abs(ref.data[i+k]-out.data[i+k])))
     max=Math.max(max,d)
     if(d)changed++
     if(d>5)visible++
    }
    return {changed,visible,max}
   },[a,b].map(s=>'data:image/png;base64,'+s.toString('base64')))
   // Allow subpixel antialiasing at rounded edges, never layout shifts.
   assert(stats.max<=16&&stats.visible<=10&&stats.changed<=120,look+' '+dark+' '+selector+' '+JSON.stringify(stats))

  }
 }
}

// Compare actual WAAPI frames and timing with Studio's public interaction paths.
// Exercise the entry, bounded height, stage stagger, tap and revenue chart.
async function checkMotion(studio,host){
 await studio.emulateMedia({reducedMotion:'no-preference'})
 await host.emulateMedia({reducedMotion:'no-preference'})
 const labels=await studio.locator('[data-move] span').evaluateAll(nodes=>nodes.map(n=>n.firstChild.textContent))
 const cases=[]
 for(const label of labels)for(const speed of [.25,.5,1,1.5]){
  const preset=resolvePreset('Groove + '+label+' ('+speed+'×)')
  cases.push({mode:preset.motion,rate:speed,code:files(preset)['tactile.mjs']})
 }
 const compare=async page=>page.evaluate(async cases=>{
  const results=[]
  for(const {mode,rate,code} of cases){
   let api
   if(code){
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    api=await import(url)
    URL.revokeObjectURL(url)
   }else{
    motionMode=mode
    speed=rate
    api={anim,pop,cascade,revenueSeries,revealRevenue,
     enter:(card,n)=>anim(card,{opacity:[0,1],transform:['translateY(10px) scale(.99)','none']},430,Math.min(38*n,240)),
     replayStage:(stage,d)=>anim(stage,{transform:['translateY(8px) scale(.95)','none'],opacity:[0,1]},450,d)}
   }
   const box=document.createElement('div')
   box.innerHTML='<div class="stage"><div class="settings"><button>One</button><button>Two</button></div></div><svg><g></g></svg>'
   document.body.append(box)
   const stage=box.firstChild,group=box.querySelector('g')
   group.innerHTML=api.revenueSeries('groove','sample',[112,20,58],600,170)
   api.enter(box,2)
   api.replayStage(stage,40)
   api.anim(box,{height:['0px','90px']},335,0,'cubic-bezier(.23,.82,.22,1)')
   api.pop(box.querySelector('button'))
   api.revealRevenue(group,'groove',api.anim,920,0)
   const effects=box.getAnimations({subtree:true}).map(a=>[a.effect.getTiming(),a.effect.getKeyframes()])
   results.push([mode,rate,effects])
   box.remove()
  }
  return results
 },page===host?cases:cases.map(({mode,rate})=>({mode,rate})))
 const expected=await compare(studio)
 assert.equal(expected.length,32)
 for(const [mode,,effects] of expected)assert.equal(effects.length===0,mode==='still')
 assert.deepEqual(await compare(host),expected)
 await host.emulateMedia({reducedMotion:'reduce'})
 for(const [,,effects] of await compare(host))assert.equal(effects.length,0)
 console.log('32 motion and speed combinations match Studio, including reduced motion')
}

;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  const opts={reducedMotion:'reduce',viewport:{width:1280,height:940}}
  const studio=await browser.newPage(opts),host=await browser.newPage(opts),errors=[]
  for(const p of [studio,host])p.on('pageerror',e=>errors.push(e.message))
  await studio.goto(resolvePreset('Luma + Tactile').light)
  const names=await studio.locator('[data-look-choice] span').allTextContents()
  for(const name of names){
   const preset=resolvePreset(name+' + Cascade (1×)')
   for(const theme of ['dark','light']){
    await studio.goto(preset[theme])
    await studio.waitForSelector('.board[data-look='+preset.look+']')
    await studio.evaluate(()=>document.fonts.ready)
    await comparePreview(studio,host,preset,theme==='dark')
   }
   await studio.click('#applyPair')
   for(const dark of [false,true]){
    if(dark)await studio.click('.themes button:last-child')
    await studio.evaluate(()=>document.fonts.ready)
    await studio.evaluate(()=>scrollTo(0,0))
    await comparePage(studio,host,preset,dark)
   }
   console.log(name,'26 component styles and two screenshot matches per theme')
   await studio.click('#edit-pair')
  }
  await checkMotion(studio,host)
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
