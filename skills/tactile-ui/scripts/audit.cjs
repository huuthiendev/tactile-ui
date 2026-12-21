// Compare an app's rendered roles with the Studio baseline for its saved preset.
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const {resolvePreset}=require('./guide.cjs')
const {styles,playback}=require('../references/presets.json')

function selection(dir){
 const text=fs.readFileSync(path.join(dir,'TACTITLE.md'),'utf8')
 const match=text.match(/<!-- tactile-ui:begin [^\n]+\r?\n## ([^\r\n]+)/)
 if(!match)throw Error('Expected a generated preset heading in TACTITLE.md')
 return resolvePreset(match[1])
}
function compareMotion(report,actual,preset,reduced){
 const baseline=playback[preset.motion]
 for(const [role,list] of Object.entries(actual)){
  const samples=baseline[role]
  if(!Object.hasOwn(baseline,role))throw Error('Unknown replay role '+role)
  if(!list.length)report.errors.push({role,issue:'missing replay target'})
  for(const [index,effects] of list.entries()){
   const expected=reduced?[]:samples[index%samples.length]
   const id=role+'['+index+']'
   if(index>=samples.length&&role!=='stages'&&!reduced){
    report.skipped.push(id+' outside Studio sample')
    continue
   }
   report.checks++
   if(effects.length!==expected.length){
    report.errors.push({role:id,property:'animation count',expected:expected.length,actual:effects.length})
    continue
   }
   const byDuration=(a,b)=>a.duration-b.duration
   effects.sort(byDuration)
   for(const [i,target] of [...expected].sort(byDuration).entries()){
    const value=effects[i]
    for(const key of ['duration','delay','easing','frames']){
     const wanted=typeof target[key]==='number'?target[key]/preset.speed:target[key]
     const found=value[key]
     // Final donut percentages depend on app data.
     const framesMatch=()=>wanted.length===found.length&&wanted.every((frame,n)=>
      Object.keys(frame).length===Object.keys(found[n]).length&&Object.entries(frame).every(([name,v])=>
       name==='strokeDasharray'&&n===1?parseFloat(found[n][name])>0:found[n][name]===v))
     const ok=key==='frames'?framesMatch():typeof wanted==='number'?Math.abs(found-wanted)<.1:found===wanted
     report.checks++
     if(!ok)report.errors.push({role:id,property:key,expected:wanted,actual:found})
    }
   }
  }
 }
}
async function audit(page,dir,{roles,theme,replay,motion},reduced=false){
 const preset=selection(dir),style=styles[preset.look],expected=style.checks[theme]
 if(!expected||!roles)throw Error('Supply theme and roles')
 const report={theme,reduced,checks:0,errors:[],skipped:Object.keys(expected).filter(k=>!Object.hasOwn(roles,k))}
 for(const role of Object.keys(roles))if(!Object.hasOwn(expected,role))throw Error('Unknown role '+role)
 await page.evaluate(()=>document.fonts.ready)
 const result=await page.evaluate(({roles,expected,font,layout})=>{
  const errors=[]
  let checks=0
  for(const [role,selector] of Object.entries(roles)){
   const nodes=[...document.querySelectorAll(selector)].filter(el=>el.checkVisibility({visibilityProperty:true}))
   if(!nodes.length)errors.push({role,selector,issue:'missing or hidden'})
   for(const [index,el] of nodes.entries()){
    const css=getComputedStyle(el)
    const values={...expected[role]}
    if(values.fontSize)values.fontFamily=font
    for(const [property,want] of Object.entries(values)){
     const actual=property==='fontFamily'?css.fontFamily.split(',')[0].replace(/["']/g,'').replace(/ Variable$/,''):css[property]
     checks++
     if(want!==actual)errors.push({role,selector,index,property,expected:want,actual})
    }
   }
  }
  // The controls can each be correct while their shared toolbar is displaced.
  if(innerWidth>980&&roles.Search&&roles.Panel&&roles['Header edge']){
   const position=(role,property,actual)=>{
    checks++
    if(Math.abs(actual-layout[property])>.5)errors.push({role,property,expected:layout[property],actual})
   }
   for(const panel of document.querySelectorAll(roles.Panel)){
    const find=role=>role&&[...panel.querySelectorAll(role)].find(e=>e.checkVisibility())
    const field=find(roles.Search),header=find(roles['Header edge'])
    if(!field||!header)continue
    const rect=field.getBoundingClientRect()
    position('Search','toolbarTop',rect.top-panel.getBoundingClientRect().top)
    position('Header edge','headerGap',header.getBoundingClientRect().top-rect.bottom)
    const heading=find(roles['Card heading'])
    if(heading)position('Card heading','headingHeight',heading.getBoundingClientRect().height)
   }
  }
  return {checks,errors}
 },{roles,expected,font:style.type,layout:style.tableLayout})
 report.checks+=result.checks
 report.errors.push(...result.errors)
 if(!replay||!motion||!Object.keys(motion).length){
  report.skipped.push('motion')
  return report
 }
 if(motion.curve&&['halo','groove'].includes(preset.look))throw Error('Use a separate chart check for Halo or Groove')
 for(const role of Object.keys(playback[preset.motion]))if(!Object.hasOwn(motion,role))report.skipped.push('motion.'+role)
 const actual=await page.evaluate(async({replay,motion})=>{
  const button=document.querySelector(replay)
  if(!button||!button.checkVisibility()||button.disabled)throw Error('Missing or disabled replay control')
  button.click()
  await new Promise(requestAnimationFrame)
  return Object.fromEntries(Object.entries(motion).map(([role,selector])=>[role,
   [...document.querySelectorAll(selector)].filter(el=>el.checkVisibility()).map(el=>el.getAnimations()
    .filter(a=>a.constructor.name!=='CSSTransition').map(a=>{
     const {duration,delay,easing}=a.effect.getTiming()
     const frames=a.effect.getKeyframes().map(({offset,easing,composite,computedOffset,...props})=>props)
     return {duration,delay,easing,frames}
    }))]))
 },{replay,motion})
 compareMotion(report,actual,preset,reduced)
 return report
}
// Entry and replay use different targets and timing. Sample the cards on a clean load.
async function entry(page,selector,speed,reduced){
 const cards=await page.evaluate(async selector=>{
  await new Promise(requestAnimationFrame)
  return [...document.querySelectorAll(selector)].filter(el=>el.checkVisibility()).map(el=>
   el.getAnimations().filter(a=>a.constructor.name!=='CSSTransition').map(a=>{
    const {duration,delay,easing}=a.effect.getTiming()
    const first=a.effect.getKeyframes()[0]
    return {duration,delay,easing:easing==='linear'?first?.easing:easing}
   }))
 },selector)
 const errors=[]
 let checks=0
 if(!cards.length)errors.push({role:'entry',issue:'missing card targets'})
 for(const [i,effects] of cards.entries()){
  const role='entry['+i+']'
  const expected=reduced?0:1
  checks++
  if(effects.length!==expected){
   errors.push({role,property:'animation count',expected,actual:effects.length})
   continue
  }
  if(reduced)continue
  const target={duration:451.5/speed,delay:Math.min(i*64.6,408)/speed,easing:playback.cascade.stages[0][0].easing}
  for(const [property,want] of Object.entries(target)){
   const actual=effects[0][property]
   checks++
   if(typeof want==='string'?actual!==want:Math.abs(actual-want)>.1)
    errors.push({role,property,expected:want,actual})
  }
 }
 return {checks,errors}
}
async function run(dir,config={},local){
 if(!local&&config.url){
  const {livePreview,localPreview}=require('./preview.cjs')
  const runtime=path.join(process.env.CODEX_HOME||path.join(require('node:os').homedir(),'.codex'),'tactile-ui-runtime')
  const live=livePreview(config.url,runtime,dir)
  try{return await run(dir,config,live)}
  catch(error){
   if(live.httpError)throw Error('Live route returned HTTP '+live.httpError)
   if(!live.unavailable||live.connected)throw error
  }
  const fallback=localPreview(dir,{...config,url:null},0,runtime,true)
  if(fallback.skip)throw Error('Live connection refused. '+fallback.skip)
  const results=await run(dir,config,fallback)
  for(const report of results)report.fallback='Live connection refused. Only the HTML build was tested.'
  return results
 }
 const {chromium}=local||require(require.resolve('playwright',{paths:[dir,process.cwd(),__dirname]}))
 const url=local?.url||config.url||pathToFileURL(path.resolve(dir,config.file||'dist/index.html')).href
 const source=new URL(url)
 if(source.protocol!=='file:'&&(!['http:','https:'].includes(source.protocol)||!['localhost','127.0.0.1','[::1]'].includes(source.hostname)))throw Error('Use a local preview')
 const preset=selection(dir)
 const discover=require('./discover.cjs'),interact=require('./interact.cjs')
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',...(local?{chromiumSandbox:true}:{})})
 async function open(theme,reduced){
  const page=await browser.newPage({viewport:{width:1340,height:1100},colorScheme:theme,reducedMotion:reduced?'reduce':'no-preference',serviceWorkers:'block',acceptDownloads:false})
  if(local)await local.isolate(page.context())
  page.setDefaultTimeout(1800)
  return page
 }
 try{
  const reports=[]
  for(const theme of ['light','dark']){
   const page=await open(theme,true)
   const errors=[]
   page.on('pageerror',e=>errors.push({issue:e.message}))
   async function load(){
    const response=await page.goto(url,{timeout:12000,waitUntil:'domcontentloaded'})
    if(local?.live){
     if(!response?.ok())throw Error('Live route returned HTTP '+response?.status())
     if(config.ready)await page.waitForSelector(config.ready,{timeout:8000})
     else await page.waitForLoadState('load',{timeout:8000})
     await page.waitForTimeout(200)
     if(page.url()!==url)throw Error('Live route changed before discovery')
    }
    await page.mouse.move(0,0)
    if(config[theme])await page.click(config[theme])
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    let found=await page.evaluate(discover,config.roles)
    if(!config[theme]&&local&&found.actions.theme&&found.dark!=null&&found.dark!==(theme==='dark')){
     await page.click(found.actions.theme)
     await page.mouse.move(0,0)
     await page.evaluate(()=>new Promise(requestAnimationFrame))
     found=await page.evaluate(discover,config.roles)
    }
    await page.evaluate(()=>document.fonts.ready)
    return found
   }
   const found=await load()
   const roles={...found.roles,...config.roles}
   const replay=config.replay||(local&&found.actions.replay)
   const motion={...found.motion,...config.motion}
   if(['halo','groove'].includes(preset.look)&&!config.motion?.curve)delete motion.curve
   if(!Object.keys(roles).length&&!(local&&Object.keys(found.actions).some(k=>k!=='theme'&&k!=='replay'))){
    reports.push({theme,checks:0,errors:[{role:'discovery',issue:'No supported roles found'}],skipped:['motion','interactions']})
    await page.close()
    continue
   }
   const cards=preset.motion==='cascade'&&roles.Panel&&roles.Trend?roles.Trend+', '+roles.Panel:null
   const entries=[]
   if(cards&&theme==='light'){
    for(const reduced of [true,false]){
     const trial=await open(theme,reduced)
     await trial.goto(url,{waitUntil:'domcontentloaded'})
     await trial.waitForSelector(cards)
     entries.push(await entry(trial,cards,preset.speed,reduced))
     await trial.close()
    }
   }
   for(const reduced of [true,false]){
    if(!reduced){
     if(!replay&&!Object.keys(found.actions).length&&!entries.length)break
     if(!local&&!replay)break
     await page.emulateMedia({reducedMotion:'no-preference'})
     await page.waitForTimeout(100)
    }
    const report=await audit(page,dir,{roles,theme,replay,motion},reduced)
    report.discovered=Object.keys(found.roles)
    report.skipped.push(...found.limited.map(role=>role+' after 60 instances'))
    report.overrides=Object.keys(config.roles||{})
    if(found.dark!=null&&found.dark!==(theme==='dark'))report.errors.push({role:'theme',issue:'Theme did not switch'})
    if(reduced){
     for(const width of [390,1340]){
      await page.setViewportSize({width,height:1100})
      await page.evaluate(()=>new Promise(requestAnimationFrame))
      report.checks++
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))report.errors.push({width,issue:'horizontal overflow'})
     }
    }
    reports.push(report)
    if(entries.length){
     const item=entries.shift()
     report.checks+=item.checks
     report.errors.push(...item.errors)
    }
    if(local&&config.interactions!==false){
     // Reset between trials so pagination, selections and overlays cannot leak.
     if(!reduced&&replay)await page.evaluate(()=>document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity).forEach(a=>a.finish()))
     await interact(page,preset,report,async(role,selector)=>{
      const extra=await audit(page,dir,{roles:{[role]:selector},theme},reduced)
      report.checks+=extra.checks
      report.errors.push(...extra.errors)
      report.skipped=report.skipped.filter(r=>r!==role)
     },config.roles)
     if(reduced)await load()
    }else report.skipped.push('interactions')
   }
   reports.find(r=>r.theme===theme).errors.push(...errors)
   await page.close()
  }
  for(const report of reports){
   report.source=local?.live?'live':'html'
   if(local?.live){
    report.route=source.origin+source.pathname
    report.blocked=[...local.blocked]
    if(report.blocked.length)report.errors.push({role:'network',issue:'Blocked requests. Review coverage before accepting results.'})
   }
  }
  return reports
 }finally{await browser.close()}
}
module.exports={audit,run,selection,entry}
if(require.main===module){
 const [target,...args]=process.argv.slice(2)
 const index=args.indexOf('--url')
 if(index>=0&&!args[index+1])throw Error('Expected a local URL after --url')
 const url=index>=0?args.splice(index,2)[1]:process.env.TACTILE_AUDIT_URL
 const [file]=args
 if(!target)throw Error('Usage: node scripts/audit.cjs app-directory [mapping.json] [--url http://localhost:PORT/route]')
 const dir=fs.realpathSync(target)
 const {findMapping,localPreview}=require('./preview.cjs')
 const config=file?JSON.parse(fs.readFileSync(file,'utf8')):findMapping(dir)||{}
 const runtime=path.join(process.env.CODEX_HOME||path.join(require('node:os').homedir(),'.codex'),'tactile-ui-runtime')
 if(url)config.url=url
 const local=config.url?null:localPreview(dir,config,0,runtime,true)
 if(local?.skip)throw Error(local.skip)
 run(dir,config,local).then(reports=>{
  console.log(JSON.stringify(reports,null,2))
  if(reports.some(r=>r.errors.length))process.exitCode=1
 }).catch(e=>{console.error(e.message);process.exitCode=2})
}
