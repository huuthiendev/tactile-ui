const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {resolvePreset}=require('../skills/tactile-ui/scripts/preset.cjs')
const {pathToFileURL}=require('node:url')
const base=process.env.STUDIO_URL||pathToFileURL(path.join(__dirname,'..','index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:880}}),errors=[]
 p.setDefaultTimeout(4500)
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{if(window.failCopy)throw Error('denied');window.copied=text}}}))
 await p.goto(base)
 const click=s=>p.locator(s).first().click(),copy=()=>p.evaluate(()=>window.copied)
 const shot=async name=>{if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name+'.png')})}
 const out=()=>p.locator('#promptOutput').inputValue()
 assert.equal(await p.locator('.studio-top').getByRole('button',{name:/copy prompt/i}).count(),0)
 const terminal=()=>p.locator('#terminalText').textContent()
 assert.equal(await p.locator('#promptDetails,[data-scope=motion]').count(),0)
 assert.deepEqual(await p.locator('[data-scope]').allTextContents(),['Restyle UI','Build new'])
 await click('#terminalCopy')
 assert.equal(await copy(),await terminal())
 const initial=await copy()
 await click('#themePair')
 await click('#terminalCopy')
 assert.equal(await copy(),initial)
 await click('#themePair')
 assert.equal(initial,'@tactile-ui Apply Luma + Tactile (1×) to the current pages in light and dark modes.')
 assert.doesNotMatch(await copy(),/apple|localhost|file:|\$tactile/i)
 const coverage=await p.evaluate(async()=>{
 const commands=[]
 const click=s=>document.querySelector(s).click()
 for(const theme of ['light','dark']){
 if(theme==='dark')click('#themePair')
 for(const look of document.querySelectorAll('[data-look-choice]')){
 look.click()
 for(const motion of document.querySelectorAll('[data-move]')){
 motion.click()
 for(const pace of document.querySelectorAll('[data-pace]')){
 pace.click();click('#terminalCopy')
 const t=window.copied,name=motion.querySelector('span').firstChild.textContent
 const preset=look.querySelector('span').textContent+' + '+name+(name==='Still'?'':' ('+pace.textContent+')')
 if(t!=='@tactile-ui Apply '+preset+' to the current pages in light and dark modes.')throw Error(t)
 if(t!==document.querySelector('#terminalText').textContent)throw Error('Terminal mismatch')
 if(name==='Still'?t.includes('×'):!t.includes(pace.textContent))throw Error(t)
 commands.push([t,look.dataset.lookChoice,motion.dataset.move,name==='Still'?1:Number(pace.dataset.pace)])
 }
 }
 }
 }
 return commands
 })
 for(const [command,style,mode,rate] of coverage){
  const {look,motion,speed}=resolvePreset(command)
  assert.deepEqual([look,motion,speed],[style,mode,rate])
 }
 assert.equal(coverage.length,640);console.log(coverage.length,'preset prompts passed')
 await click('#resetPair')
 await click('#comparePair');await click('[data-look-choice=aura]');await click('[data-move=glide]');await click('[data-pace="0.5"]');await click('#themePair')
 await click('#viewPrompt');await p.fill('#brief','Polish only the orders page. Keep my sidebar intact.')
 const text=await out()
 assert.equal(text,'@tactile-ui Apply Aura + Glide (0.5×) in light and dark modes. Polish only the orders page. Keep my sidebar intact.')
 await click('#copyFull');assert.equal(await copy(),text)
 await shot('prompt-preview')
 assert.equal(await terminal(),text)
 await click('#presetLink')
 const link=await copy()
 assert(!/orders|sidebar|file:/.test(link))
 assert.equal(link.slice(link.indexOf('#')),'#style=aura&motion=glide&speed=0.5&theme=dark')
 await click('[data-scope=new]');assert.match(await out(),/sidebar intact/)
 assert.equal(resolvePreset(await out()).intent,'build')
 assert.equal(resolvePreset(await out()).target,'Polish only the orders page. Keep my sidebar intact.')
 await p.fill('#brief','')
 assert.equal(await out(),'@tactile-ui Build a dashboard with Aura + Glide (0.5×) in light and dark modes.')
 await click('#copyFull')
 assert.equal(await copy(),await terminal())
 assert((await out()).split(/\s+/).length<=16)
 await p.fill('#brief','Polish only the orders page. Keep my sidebar intact.')
 await click('[data-scope=restyle]')
 await p.evaluate(()=>window.failCopy=true);await click('#copyFull')
 assert(await p.locator('#promptOutput').evaluate(e=>e.selectionStart===0&&e.selectionEnd===e.value.length))
 await click('#presetLink');assert(await p.locator('#manualLink').isVisible())
 await p.keyboard.press('Escape');await p.evaluate(()=>window.failCopy=false)
 await click('#applyPair')
 assert.equal(await p.locator('header .tools').getByRole('button',{name:/copy prompt/i}).count(),0)
 await click('#galleryPrompt');await click('#copyFull');assert.equal(await copy(),text)
 await p.keyboard.press('Escape')
 await click('.themes button');await click('.speed');await click('#speed-options-3')
 await click('#galleryPrompt');assert.match(await out(),/^@tactile-ui Apply Aura/);assert.match(await out(),/1.5×/)
 for(const width of [320,390,768,1280]){
 await p.setViewportSize({width,height:750})
 const over=await p.evaluate(()=>[...document.querySelectorAll('.bar,#promptWindow,.prompt-body,.p-bottom,.p-scopes')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
 assert.deepEqual(over,[],String(width))
 if(width===390)await shot('prompt-phone')
 }
 await p.keyboard.press('Escape');await click('#edit-pair');await click('#resetPair')
 for(const width of [320,390,768,1280]){
 await p.setViewportSize({width,height:820})
 assert(await p.locator('.prompt-terminal').evaluate(el=>el.getBoundingClientRect().top>=document.querySelector('.moves').getBoundingClientRect().bottom&&el.scrollWidth<=el.clientWidth+1))
 assert(await p.locator('#terminalText').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 assert(await p.locator('.studio-top .s-wrap').evaluate(el=>el.scrollWidth<=el.clientWidth+1),String(width))
 }
 await p.goto(base+link.slice(link.indexOf('#')));await p.waitForFunction(()=>document.querySelector('.board').dataset.look==='aura')
 await click('#terminalCopy');assert.match(await copy(),/Glide \(0\.5×\)/)
 await p.reload();await click('#viewPrompt')
 assert.equal(await p.locator('#brief').inputValue(),'');assert.match(await out(),/^@tactile-ui Apply Aura/)
 assert.deepEqual(errors,[])
 console.log('Brief, comparison, gallery, clipboard fallback, link, privacy, scopes and responsive layout passed')
 }finally{await b.close()}
})()
