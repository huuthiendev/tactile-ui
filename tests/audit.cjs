const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const skill=path.resolve(process.env.TACTILE_SKILL||path.join(__dirname,'../skills/tactile-ui'))
const {audit,run,entry}=require(path.join(skill,'scripts/audit.cjs'))
const inspect=require(path.join(skill,'scripts/inspect.cjs'))
const {update}=require(path.join(skill,'scripts/guide.cjs'))
const {styles,modes}=require(path.join(skill,'references/presets.json'))
const root=fs.mkdtempSync(path.join(os.tmpdir(),'tactile-audit-'))
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href
const roles={Panel:'.orders',Trend:'.trend','Card heading':'.orders h2','Revenue value':'.trend strong',
 'Donut value':'.wheel strong',Filter:'.statuspick',Checkbox:'.orders th input','Primary action':'.orders .export',
 'Header edge':'.orders th:first-child','Body cell':'.orders tr[data-id] td:nth-child(4)',Plot:'.plot',Ring:'.wheel',
 'Selected page':'.pagebuttons button[aria-pressed=true]',Search:'.finder',Period:'.trend .pick',Paid:'.orders tr[data-id]:first-child .tag'}
const replay='.replay',motion={stages:'.trend .stage,.donut .stage,.orders .stage',rows:'.orders tr[data-id]',arcs:'.donut .wheel circle',marker:'.trend .marker',curve:'.trend .plot g'}
;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  fs.mkdirSync(path.join(root,'src/ui'),{recursive:true})
  fs.writeFileSync(path.join(root,'package.json'),JSON.stringify({dependencies:{vue:'3',primevue:'4'},scripts:{build:'exit 1'}}))
  for(const src of ['main.ts','theme.scss','ui/Button.vue','motion.ts'])fs.writeFileSync(path.join(root,'src',src),'')
  fs.symlinkSync(path.join(root,'src'),path.join(root,'linked'))
  const {stack,candidates}=inspect(root)
  assert.deepEqual(stack,['vue','primevue'])
  assert.deepEqual(candidates.styles,['src/theme.scss'])
  assert.deepEqual(candidates.components,['src/ui/Button.vue'])
  assert.deepEqual(candidates.motion,['src/motion.ts'])
  const page=await browser.newPage({viewport:{width:1340,height:1100},reducedMotion:'reduce'})
  await page.goto(url+'#style=luma&motion=cascade&speed=1&theme=light')
  await page.click('#applyPair')
  await page.mouse.move(0,0)
  for(const [look,{label}] of Object.entries(styles)){
   update(label+' + Cascade',root)
   for(const theme of ['light','dark']){
    await page.evaluate(({theme,look})=>{
     document.documentElement.classList.toggle('dark',theme==='dark')
     document.body.dataset.look=look
    },{theme,look})
    const result=await audit(page,root,{theme,roles},true)
    assert.deepEqual(result.errors,[],look+' '+theme+JSON.stringify(result.errors.slice(0,2)))
   }
  }
  const misplaced=await page.addStyleTag({content:'.orders .order-tools{margin-top:0!important}'})
  const layout=await audit(page,root,{theme:'dark',roles},true)
  assert(layout.errors.some(e=>e.property==='toolbarTop'&&e.expected-e.actual===2))
  await misplaced.evaluate(el=>el.remove())
  await page.evaluate(()=>{document.body.dataset.look='luma';document.documentElement.classList.remove('dark')})
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const [key,{label}] of Object.entries(modes)){
   const speed=1.5
   update('Luma + '+label+' ('+speed+'×)',root)
   await page.evaluate(({key,rate})=>{
    document.getAnimations().forEach(a=>a.cancel())
    motionMode=key;speed=rate;syncTempo()
   },{key,rate:speed})
   const result=await audit(page,root,{theme:'light',roles:{Plot:roles.Plot},replay,motion})
   assert.deepEqual(result.errors,[],key+JSON.stringify(result.errors.slice(0,2)))
  }
  update('Luma + Cascade',root)
  await page.evaluate(()=>{motionMode='cascade';speed=.5;syncTempo()})
  await page.addStyleTag({content:'.orders .export{transition:none!important;background:purple!important;font-size:28px!important;border-radius:1px!important;padding-left:40px!important}'})
  const mismatch=await audit(page,root,{theme:'light',roles:{'Primary action':roles['Primary action'],Filter:'.not-there'},replay,motion})
  for(const prop of ['backgroundColor','fontSize','paddingLeft','borderTopLeftRadius','duration','delay'])
   assert(mismatch.errors.some(e=>e.property===prop),prop)
  assert(mismatch.errors.some(e=>e.role==='Filter'))
  await page.evaluate(()=>{
   document.getAnimations().forEach(a=>a.cancel())
   document.querySelectorAll('.trend,.donut,.orders').forEach((card,i)=>{
    const effect=card.animate({opacity:[0,1]},{duration:451.5,delay:i*64.6,easing:'cubic-bezier(.22,.78,.16,1)'})
    effect.pause()
   })
  })
  const cards='.trend,.donut,.orders'
  assert.deepEqual((await entry(page,cards,1,false)).errors,[])
  assert.equal((await entry(page,cards,1,true)).errors.length,3)
  await page.evaluate(()=>document.querySelector('.orders').getAnimations()[0].effect.updateTiming({delay:135.66}))
  const drift=await entry(page,cards,1,false)
  assert.equal(drift.errors.length,1)
  assert.equal(drift.errors[0].property,'delay')
  await assert.rejects(()=>run(root,{url:'https://example.org'}),/local preview/)
  console.log('Project discovery, 10 looks in both themes, 8 replay modes at 1.5× and deliberate drift passed')
 }finally{await browser.close();fs.rmSync(root,{recursive:true,force:true})}
})()
