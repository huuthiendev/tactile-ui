const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const {chromium}=require('playwright')
const skill=path.resolve(process.env.TACTILE_SKILL||path.join(__dirname,'../skills/tactile-ui'))
const {guide,resolvePreset}=require(path.join(skill,'scripts/guide.cjs'))
const {styles,modes,rates}=require(path.join(skill,'references/presets.json'))

// The installed skill must work without the Studio project or application assets.
const files=fs.readdirSync(skill,{recursive:true}).filter(f=>fs.statSync(path.join(skill,f)).isFile())
assert.deepEqual(files.sort(),['SKILL.md','agents/openai.yaml','references/TACTITLE.md','references/audit.md','references/presets.json','scripts/audit.cjs','scripts/discover.cjs','scripts/guide.cjs','scripts/hook.cjs','scripts/inspect.cjs','scripts/install-hooks.cjs','scripts/interact.cjs','scripts/preview.cjs'])
for(const cmd of ['Apply Unknown + Glide','Apply Float + Faster','Apply Float + Glide (3×)'])assert.throws(()=>resolvePreset(cmd))
assert.equal(resolvePreset('$tactile-ui Apply Halo + Fold').motion,'flip')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'guide-only-'))
try{
 const copy=path.join(tmp,'skill'),app=path.join(tmp,'project')
 fs.cpSync(skill,copy,{recursive:true})
 fs.mkdirSync(app)
 execFileSync(process.execPath,[path.join(copy,'scripts/guide.cjs'),'Orbit + Cascade (1×)',app],{cwd:tmp})
 assert.deepEqual(fs.readdirSync(app).sort(),['AGENTS.md','TACTITLE.md'])
 assert(fs.readFileSync(path.join(app,'TACTITLE.md'),'utf8').includes(guide('Orbit + Cascade')))
}finally{fs.rmSync(tmp,{recursive:true,force:true})}

;(async()=>{
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  const page=await browser.newPage()
  const url=pathToFileURL(path.join(__dirname,'../index.html')).href
  await page.goto(url+'#style=luma&motion=cascade&speed=1&theme=light')
  await page.click('#applyPair')
  assert.equal(Object.keys(styles).length,10)
  for(const [key,{label}] of Object.entries(styles)){
   const text=guide(label+' + Cascade')
   const tokens=[...text.matchAll(/\| `(--[\w-]+)` \| ([^|]+) \| ([^|]+) \|/g)]
   assert(tokens.length>=9)
   for(const dark of [false,true]){
    const actual=await page.evaluate(({key,dark,names})=>{
     document.documentElement.classList.toggle('dark',dark)
     document.body.dataset.look=key
     const css=getComputedStyle(document.body)
     const h=getComputedStyle(document.querySelector('.orders h2'))
     const heading=h.fontSize+' at weight '+h.fontWeight+' with '+Number((parseFloat(h.letterSpacing)/parseFloat(h.fontSize)).toFixed(4))+'em letter spacing'
     const metric=selector=>{
      const v=getComputedStyle(document.querySelector(selector))
      return [v.fontSize,v.fontWeight,v.letterSpacing,v.height,v.borderTopLeftRadius]
     }
     return {Filter:metric('.orders .statuspick'),Checkbox:metric('.orders input[type=checkbox]'),heading,font:css.fontFamily.split(',')[0],radius:getComputedStyle(document.querySelector('.tile.orders')).borderTopLeftRadius,
      colors:names.map(n=>css.getPropertyValue(n).trim())}
    },{key,dark,names:tokens.map(t=>t[1])})
    for(const role of ['Filter','Checkbox']){
     assert.deepEqual(actual[role],styles[key].metrics[role],key+' '+role)
     assert(text.includes('| '+role+' | '+actual[role].join(' | ')+' |'))
    }
    assert.deepEqual(actual.colors,tokens.map(t=>t[dark?3:2]),key+' colors')
    assert(text.includes(actual.heading),key+' heading '+actual.heading)
    assert(text.includes(actual.radius+' card corners'),key+' radius '+actual.radius)
    assert(text.includes('**'+actual.font+'**'),key+' font '+actual.font)
   }
  }
  for(const [mode,{label}] of Object.entries(modes))for(const speed of rates){
   const {tempo,curve}=resolvePreset('Orbit + '+label+' ('+speed+'×)')
   const result=await page.evaluate(({mode,rate})=>{
    motionMode=mode
    speed=rate
    syncTempo()
    const style=document.documentElement.style
    return [+style.getPropertyValue('--t'),style.getPropertyValue('--curve')]
   },{mode,rate:speed})
   assert.deepEqual(result,[tempo,curve])
  }
  console.log('Guide-only package, 10 styles in both themes and 32 Studio motion settings passed')
 }finally{await browser.close()}
})()
