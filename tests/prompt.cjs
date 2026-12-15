const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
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
 await click('#copyPair')
 assert.match(await copy(),/Luma style in light mode/)
 assert.doesNotMatch(await copy(),/apple|localhost|file:|\$tactile/i)
 const coverage=await p.evaluate(async()=>{
 let count=0
 const click=s=>document.querySelector(s).click()
 for(const theme of ['light','dark']){
 if(theme==='dark')click('#themePair')
 for(const look of document.querySelectorAll('[data-look-choice]')){
 look.click()
 for(const motion of document.querySelectorAll('[data-move]')){
 motion.click()
 for(const pace of document.querySelectorAll('[data-pace]')){
 pace.click();click('#copyPair')
 const t=window.copied,name=motion.querySelector('span').firstChild.textContent
 if(!t.includes(look.querySelector('span').textContent+' style in '+theme+' mode')||!t.includes('Use '+name+' motion')||!t.includes('surface #')||t.includes('undefined'))throw Error(t)
 if(name==='Still'?t.includes('×'):!t.includes(pace.textContent+' playback'))throw Error(t)
 count++
 }
 }
 }
 }
 return count
 })
 assert.equal(coverage,384);console.log(coverage,'preset prompts passed')
 await click('#resetPair')
 await click('#comparePair');await click('[data-look-choice=blueprint]');await click('[data-move=glide]');await click('[data-pace="0.5"]');await click('#themePair')
 await click('#viewPrompt');await p.fill('#brief','Polish only the orders page. Keep my sidebar intact.')
 const text=await out()
 assert.match(text,/Blueprint style in dark mode/);assert.match(text,/Glide motion at 0.5×/);assert.match(text,/page #091c42/);assert.match(text,/sidebar intact/)
 await click('#copyFull');assert.equal(await copy(),text)
 await shot('prompt-preview')
 await click('#presetLink')
 const link=await copy()
 assert(!/orders|sidebar|file:/.test(link))
 assert.equal(link.slice(link.indexOf('#')),'#style=blueprint&motion=glide&speed=0.5&theme=dark')
 await click('[data-scope=motion]');assert.doesNotMatch(await out(),/Blueprint|page #/);assert.match(await out(),/Glide/)
 await click('[data-scope=new]');assert.match(await out(),/Build a working/)
 await click('[data-scope=restyle]')
 await p.evaluate(()=>window.failCopy=true);await click('#copyFull')
 assert(await p.locator('#promptOutput').evaluate(e=>e.selectionStart===0&&e.selectionEnd===e.value.length))
 await click('#presetLink');assert(await p.locator('#manualLink').isVisible())
 await p.keyboard.press('Escape');await p.evaluate(()=>window.failCopy=false)
 await click('#applyPair');await click('#galleryCopy');assert.equal(await copy(),text)
 await click('.themes button');await click('.speed');await click('#speed-options-3')
 await click('#galleryPrompt');assert.match(await out(),/Blueprint style in light mode/);assert.match(await out(),/1.5×/)
 for(const width of [320,390,768,1280]){
 await p.setViewportSize({width,height:750})
 const over=await p.evaluate(()=>[...document.querySelectorAll('.bar,#promptWindow,.prompt-body,.p-bottom,.p-scopes')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]))
 assert.deepEqual(over,[],String(width))
 if(width===390)await shot('prompt-phone')
 }
 await p.keyboard.press('Escape');await click('#edit-pair');await click('#resetPair')
 for(const width of [320,390,768,1280]){
 await p.setViewportSize({width,height:820})
 assert(await p.locator('.studio-top .s-wrap').evaluate(el=>el.scrollWidth<=el.clientWidth+1),String(width))
 }
 await p.goto(base+link.slice(link.indexOf('#')));await p.waitForFunction(()=>document.querySelector('.board').dataset.look==='blueprint')
 await click('#copyPair');assert.match(await copy(),/Glide motion at 0.5×/)
 await p.reload();await click('#viewPrompt')
 assert.equal(await p.locator('#brief').inputValue(),'');assert.match(await out(),/Blueprint style in dark mode/)
 assert.deepEqual(errors,[])
 console.log('Brief, comparison, gallery, clipboard fallback, link, privacy, scopes and responsive layout passed')
 }finally{await b.close()}
})()
