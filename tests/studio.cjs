const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:900}}),err=[]
 p.on('pageerror',e=>{err.push(e.message);console.log('pageError',e.message)})
 p.setDefaultTimeout(3800)
 const wait=n=>p.waitForTimeout(n),el=s=>p.locator(s).first(),click=s=>el(s).click(),attr=(s,a)=>el(s).getAttribute(a)
 await p.goto('file://'+require('path').resolve(__dirname,'../index.html'))
 await wait(450)
 assert.equal(await p.locator('.tile').count(),26)
 await click('#comparePair');await click('[data-look-choice=atrium]')
 assert.equal(await p.locator('.board').count(),2)
 await click('[data-period="1"]');await click('.alert-switch');await click('[data-row="0"]')
 await wait(480)
 assert.equal(await p.locator('.s-extra:visible').count(),2)
 assert.equal(await p.locator('.alert-switch[aria-checked=false]').count(),2)
 assert.equal(await p.locator('.total b').allTextContents().then(a=>a.join(' ')),'$96,450 $96,450')
 for(const width of [320,375,390,560,680,768,940,941,1024,1280,1440]){
 await p.setViewportSize({width,height:860})
 await wait(130)
 const issues=await p.evaluate(()=>[...document.querySelectorAll('#studio,.s-wrap,.s-actions,.options button,.s-row,.player,.preview,.sample,.s-order button,.board')].filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.textContent.slice(0,14),el.scrollWidth-el.clientWidth]))
 assert.deepEqual(issues,[],String(width))
 const grid=await p.locator('[data-look-choice]').evaluateAll(buttons=>[
  new Set(buttons.map(b=>b.offsetLeft)).size,new Set(buttons.map(b=>b.offsetTop)).size
 ])
 assert.deepEqual(grid,[5,2],'style grid at '+width)
 }
 await click('#resetPair');assert.equal(await p.locator('.board').count(),1)
 let total=0
 const all=await p.evaluate(()=>[...document.querySelectorAll('[data-look-choice]')].map(b=>b.dataset.lookChoice))
 const ms=await p.evaluate(()=>[...document.querySelectorAll('[data-move]')].map(b=>b.dataset.move))
 for(const theme of [0,1]){
 if(theme)await click('#themePair')
 for(const style of all){
 await click('[data-look-choice='+style+']')
 for(const m of ms){
 await click('[data-move='+m+']')
 assert.equal(await attr('.board','data-look'),style);assert.equal(await attr('.board','data-motion'),m)
 let n=await el('.sample').evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.constructor.name==='Animation').length)
 assert(m==='still'?n===0:n>0,style+m+n)
 total++
 }
 }
 }
 console.log(total,'motion and style previews')
 await click('#resetPair')
 for(const [i,look] of all.entries()){
 const m=ms[i%ms.length]
 await click('[data-look-choice='+look+']');await click('[data-move='+m+']');await click('#applyPair')
 assert.equal(await attr('body','data-look'),look);assert.equal(await attr('html','data-motion'),m)
 assert.equal(await p.locator('.tile:visible').count(),26)
 await click('.replay');await wait(120)
 const count=await el('.grid').evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.constructor.name==='Animation').length)
 assert(m==='still'?count===0:count>0,m+' '+count)
 await click('.orders tbody button');await wait(80);assert.equal(await p.locator('.detail').count(),1)
 await el('.orders tbody button').evaluate(b=>b.click())
 await p.locator(".detail").waitFor({state:"detached",timeout:2400});assert.equal(await p.locator(".detail").count(),0)
 await click('#edit-pair');console.log(look,m,'gallery pass')
 }
 await click('[data-move=flip]');await click('#cancelPair');assert.equal(await attr('html','data-motion'),ms[(all.length-1)%ms.length])
 await click('#edit-pair')
 await p.emulateMedia({reducedMotion:'reduce'})
 await click('[data-move=elastic]');await click('#applyPair');await click('.replay');await wait(80)
 assert.equal(await p.evaluate(()=>document.getAnimations().length),0)
 assert.deepEqual(err,[])
 console.log('Reduced motion and cancel pass')
 }finally{await b.close()}
})()
