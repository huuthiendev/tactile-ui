const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const base=process.env.STUDIO_URL||pathToFileURL(require('node:path').join(__dirname,'..','index.html')).href
// Inspect the transition itself. The old inset shadow covered the button
// briefly even though the settled hover state looked close to normal.
async function checkButtonHover(page,selector){
 const button=page.locator(selector)
 const paint=()=>button.evaluate(el=>{
  const css=getComputedStyle(el)
  return [css.backgroundColor,css.boxShadow,css.color,el.offsetWidth,el.offsetHeight]
 })
 await page.mouse.move(0,0)
 await button.scrollIntoViewIfNeeded()
 const rest=await paint()
 await button.hover()
 for(const entering of [true,false]){
  if(!entering)await page.mouse.move(0,0)
  await button.evaluate(el=>el.getAnimations().forEach(a=>{a.pause();a.currentTime=60}))
  const frame=await paint()
  assert(!frame[1].includes('inset'),selector+' inset flash')
  assert.deepEqual(frame.slice(2),rest.slice(2),selector+' text and dimensions')
  await button.evaluate(el=>el.getAnimations().forEach(a=>a.finish()))
  if(entering)assert.notEqual((await paint())[0],rest[0],selector+' hover fill')
  else assert.deepEqual(await paint(),rest,selector+' release')
 }
}
;(async()=>{
 const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
 const p=await b.newPage({reducedMotion:'reduce'}),errors=[]
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>errors.push(e.message))
 for(const [old,look] of [['editorial','atrium'],['blueprint','aura'],['grove','orbit'],['signal','strata'],['ember','atrium'],['alloy','luma'],['bloom','aura']]){
  await p.goto(base+'#style='+old+'&motion=glide&speed=0.5&theme=dark')
  await p.waitForFunction(name=>document.querySelector('.board').dataset.look===name,look)
  assert.equal(p.url().split('#')[1],'style='+look+'&motion=glide&speed=0.5&theme=dark')
 }
 const looks=['luma','aura','pop','atrium','float','orbit','strata','halo','premiere','groove']
 assert.deepEqual(await p.locator('[data-look-choice]').evaluateAll(nodes=>nodes.map(n=>n.dataset.lookChoice)),looks)
 await p.evaluate(async()=>{
  for(const name of ['atrium-photo','strata-photo']){
   const value=getComputedStyle(document.documentElement).getPropertyValue('--'+name)
   const data=value.match(/data:image\/jpeg;base64,[a-z0-9+/=]+/i)?.[0]
   if(!data)throw Error('Missing embedded image for '+name)
   const img=new Image()
   img.src=data
   await img.decode()
  }
 })
 for(const look of looks){
  await p.setViewportSize({width:1280,height:900})
  await p.click('[data-look-choice='+look+']')
  await p.evaluate(()=>document.fonts.ready)
  const font=await p.locator('.board').evaluate(e=>getComputedStyle(e).fontFamily)
  const joined=['halo','premiere','groove'].includes(look)
  const previewRadius=await p.locator(joined?'.sample':'.s-panel.recent').evaluate(e=>getComputedStyle(e).borderRadius)
  if(look==='premiere')assert.equal(await p.locator('.revenue').evaluate(e=>getComputedStyle(e).borderBottomWidth),'0px')
  if(joined){
   assert.equal(await p.locator('.revenue').evaluate(e=>getComputedStyle(e).borderBottomLeftRadius),'0px')
   await p.click('[data-period="1"]')
   assert.equal(await p.locator('.total b').textContent(),'$96,450')
   await p.click('[data-period="0"]')
  }
  await p.click('#applyPair')
  for(const mode of ['light','dark']){
   await p.click('.themes button[aria-label="'+(mode==='light'?'Light':'Dark')+' mode"]')
   await p.evaluate(()=>document.fonts.ready)
   await p.waitForSelector('.pick.tracked')
   assert.equal(await p.locator('.grid>.tile:visible').count(),26)
   if(look!=='luma')assert.equal(await p.locator('.orders').evaluate(e=>getComputedStyle(e).borderRadius),previewRadius)
   assert.equal(await p.locator('.orders').evaluate(e=>getComputedStyle(e).fontFamily),font)
   if(joined){
    for(const days of [7,90,30]){
     await p.click('.trend .pick button:has-text("'+days+'D")')
     assert.equal(await p.locator('.trend-svg rect').count(),look==='groove'?days:0)
     if(look!=='groove'){
      const path=await p.locator('.trend-svg path[stroke]').getAttribute('d')
      assert.equal(path.includes('C'),look==='halo')
     }
    }
   }
   const issues=await p.evaluate(look=>{
    const issues=[],q=s=>document.querySelector(s)
    const css=(s,pseudo)=>getComputedStyle(q(s),pseudo)
    const check=(pass,n)=>{if(!pass)issues.push(n)}
    const color=(el,prop)=>getComputedStyle(el)[prop]
    for(const card of document.querySelectorAll('.grid>.tile')){
     const title=card.querySelector('h2').textContent
     check(card.getBoundingClientRect().height>250,title+' height')
     check(card.closest('[data-look]').dataset.look===look,title+' scope')
     check(color(card,'color')===color(card.querySelector('h2'),'color'),title+' title')
    }
    for(const item of document.querySelectorAll('.pick,.segments,nav')){
     const selected=item.querySelector('[aria-pressed=true]'),bg=getComputedStyle(item,':before')
     check(bg.backgroundImage!=='none'||bg.backgroundColor!==color(selected,'color'),item.textContent+' contrast')
     check(Math.abs(parseFloat(bg.width)-selected.offsetWidth)<2,item.textContent+' width')
    }
    const illustrated=['atrium','float','orbit','strata','halo','premiere','groove'].includes(look)
    check((css('.trend .metric-art').display!=='none')===illustrated,'feature artwork')
    const legend=document.querySelectorAll('.legends i')
    document.querySelectorAll('.wheel circle').forEach((ring,i)=>{
     check(color(ring,'stroke')===color(legend[i],'backgroundColor'),'legend '+i)
    })
    if(look!=='luma'){
     const accent=css('.donut .cap h2 .i').color
     check(css('.wheel circle').stroke===accent,'donut')
     check(css('.alpha').stroke===accent,'radar')
     check(css('.l4').backgroundColor===accent,'heatmap')
     check(css('.usage i').backgroundColor===accent,'budget')
     check(css('.treegrid button svg:last-child').color===accent,'folder')
     check(css('.orders input[type=checkbox]').borderRadius===css('.check-list input').borderRadius,'checkbox shape')
    }
    const avatar=()=>css('tr[data-id="1085"] .customer i').backgroundColor
    if(look==='premiere'){
     check(css('.tile.trend').borderBottomWidth==='0px','revenue bottom border')
     for(const el of document.querySelectorAll('.customer i')){
      const style=getComputedStyle(el)
      check(style.borderBottomWidth==='0px'&&!style.boxShadow.includes('inset'),'avatar bottom stripe')
     }
    }
    if(look==='groove')check(css('.customer i').backgroundImage.includes('gradient'),'album covers')
    const before=avatar()
    q('.orders tbody button').click()
    check(!!q('.detail')&&avatar()===before,'expanded order')
    q('.orders tbody button').click()
    q('.statuspick').click()
    check(q('#statuspick-options').matches(':popover-open')&&css('#statuspick-options').color===css('body').color,'menu')
    q('.statuspick').click()
    const tones=new Set()
    for(const [i,button] of [...document.querySelectorAll('[data-notice]')].entries()){
     document.querySelectorAll('.noticebox .pick button')[i].click()
     button.click()
     const toast=q('.toast:popover-open')
     check(toast?.dataset.kind===button.dataset.notice&&q('.notice').dataset.kind===button.dataset.notice,'notification kind')
     tones.add(css('.toast-icon').color)
     q('.dismiss').click()
    }
    check(tones.size===4,'notification colors')
    return issues
   },look)
   assert.deepEqual(issues,[],look+' '+mode)
   for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:880})
    const overflow=await p.evaluate(()=>[...document.querySelectorAll('html,.bar,.toolbar,.order-wrap,.tile.fluid .stage,.cap')].filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>[e.className,e.scrollWidth-e.clientWidth,e.textContent.slice(0,15)]))
    assert.deepEqual(overflow,[],look+' '+mode+' '+width)
   }
   const checkHover=['float','orbit','halo','premiere','groove'].includes(look)
   if(checkHover){
    await p.emulateMedia({reducedMotion:'no-preference'})
    for(const selector of ['.export','.claim','.start','.transfer','.archive','.play'])await checkButtonHover(p,selector)
    await p.click('#galleryPrompt')
    await checkButtonHover(p,'#copyFull')
    await p.keyboard.press('Escape')
    await p.emulateMedia({reducedMotion:'reduce'})
   }
   await p.click('.orders .cap button')
   assert(await p.locator('dialog[open] .orders').isVisible())
   if(checkHover)await checkButtonHover(p,'#close')
   await p.click('#close')
  }
  await p.click('#edit-pair')
  console.log(look,'26 components, light and dark, desktop to phone passed')
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
