const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {createHash}=require('node:crypto')
const home=path.resolve(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'))
const runtime=path.join(home,'tactile-ui-runtime')
const guide='TACTITLE.md'
const ui=/\.(?:[cm]?[jt]sx?|s?css|sass|less|html|vue|astro|svelte)$/i
const excluded=/^(?:\.|node_modules$|dist$|build$|out$|target$|coverage$|vendor$|tests?$|__tests__$|storybook-static$)/
const hash=text=>createHash('sha256').update(text).digest('hex')
function project(start){
 let dir=path.resolve(start)
 while(true){
  const file=path.join(dir,guide)
  if(fs.lstatSync(file,{throwIfNoEntry:false})?.isFile())return dir
  if(path.dirname(dir)===dir||fs.existsSync(path.join(dir,'.git')))return null
  dir=path.dirname(dir)
 }
}
function profile(dir){
 const text=fs.readFileSync(path.join(dir,guide),'utf8')
 let preset
 try{preset=require('./audit.cjs').selection(dir)}catch{return {name:'custom guide'}}
 const {styles,modes}=require('../references/presets.json')
 const style=styles[preset.look]
 const heading=style.label+' + '+modes[preset.motion].label+' ('+preset.speed+'×)'
 const colors=new Set([...text.matchAll(/#[a-f\d]{3,8}\b/gi)].map(m=>m[0].toLowerCase()))
 return {name:heading,preset,style,colors}
}
// Only report concrete literals. The browser handles inheritance and calculated styles.
function inspect(text,design){
 const issues=[]
 if(!design.style)return issues
 const {style,preset,colors}=design
 const add=(pos,reason)=>issues.push({line:text.slice(0,pos).split('\n').length,reason})
 for(const rule of text.matchAll(/(?:^|(?<=[{}]))([^{}]+)\{([^{}]+)\}/g)){
  const [,selector,body]=rule
  if(/@font-face/.test(selector))continue
  const role=/\.primary\b/.test(selector)?'Primary action':/\.filter-trigger\b/.test(selector)?'Filter':
   /\.avatar\b/.test(selector)?'Avatar':/\.order\s+td\b/.test(selector)?'Body cell':
   /\[type=['"]?checkbox/.test(selector)?'Checkbox':null
  for(const match of body.matchAll(/(?:^|[;\n])\s*([\w-]+)\s*:\s*([^;\n]+)/g)){
   if(issues.length>=40)return issues
   const key=match[1],value=match[2].trim().replace(/^['"]|['"]$/g,'').replace(/\s*!important$/,'')
   const pos=rule.index+selector.length+1+match.index+match[0].indexOf(key)
   if(/^(?:color|background|background-color|border-color|fill|stroke|--[\w-]+)$/.test(key)&&/^#[a-f\d]{6}$/i.test(value)&&!colors.has(value.toLowerCase()))
    add(pos,key+' '+value+' outside guide palette. Check shared light and dark tokens.')
   if(key==='font-family'||key==='fontFamily'){
    const family=value.split(',')[0].replaceAll(/['"]/g,'').replace(/ Variable$/i,'').trim()
    if(/^[a-z ]+$/i.test(family)&&! /^(inherit|unset|monospace)$/i.test(family)&&family.toLowerCase()!==style.type.toLowerCase())
     add(pos,'font '+family+' differs from '+style.type)
   }
   const props={'height':3,'border-radius':4,borderRadius:4,'font-size':0,fontSize:0}
   if(role&&Object.hasOwn(props,key)&&/^\d+px$/.test(value)){
    const target=style.metrics[role][props[key]]
    if(target!=='auto'&&target!==value)add(pos,role+' '+key+' '+value+' vs '+target)
   }
   if(/^(?:animation|transition)(?:-duration|Duration)?$/.test(key)&&/\b[\d.]+m?s\b/.test(value)){
    if(preset.motion==='still'&&/\b[1-9]\d*m?s\b/.test(value))add(pos,'Still requires immediate state changes')
    if(preset.motion==='cascade'&&/\bentry\b/.test(value)){
     const ms=value.match(/([\d.]+)(m?s)\b/)
     if(ms&&Math.abs(Number(ms[1])*(ms[2]==='s'?1000:1)-451.5/preset.speed)>.1)add(pos,'Cascade card entry should take '+451.5/preset.speed+'ms')
    }
   }
  }
 }
 return issues
}
function inventory(dir){
 const files={}
 let budget=6000
 function walk(rel,depth){
  for(const ent of fs.readdirSync(path.join(dir,rel),{withFileTypes:true})){
   if(--budget<0)return
   const name=ent.name,key=path.join(rel,name),full=path.join(dir,key)
   if(ent.isSymbolicLink()||excluded.test(name))continue
   if(ent.isDirectory()){
    if(depth<9&&!fs.existsSync(path.join(full,'.git'))&&!fs.existsSync(path.join(full,guide)))walk(key,depth+1)
   }else if(ent.isFile()&&ui.test(name)&&!/(?:\.min|\.test|\.spec|\.d)\.[^.]+$/.test(name)){
    const stat=fs.statSync(full,{throwIfNoEntry:false})
    if(stat&&stat.size<=512000)files[key]=stat.mtimeMs
   }
  }
 }
 walk('',0)
 return {files,limited:budget<0}
}
function context(event,message){
 return {hookSpecificOutput:{hookEventName:event,additionalContext:message}}
}
async function handle(input){
 const event=input.hook_event_name
 if(!['UserPromptSubmit','PostToolUse','Stop'].includes(event)||!input.cwd)return
 const dir=project(fs.realpathSync(input.cwd))
 if(!dir)return
 const design=profile(dir),prefix='Tactile UI · '+design.name+' — '
 const cache=path.join(runtime,'turns')
 fs.mkdirSync(cache,{recursive:true,mode:0o700})
 const key=hash(JSON.stringify([dir,input.session_id,input.turn_id]))
 const statePath=path.join(cache,key+'.json')
 const save=data=>{
  const tmp=statePath+'.'+process.pid+'.tmp'
  fs.writeFileSync(tmp,JSON.stringify(data),{mode:0o600})
  fs.renameSync(tmp,statePath)
 }
 const {files,limited}=inventory(dir)
 const scan=name=>inspect(fs.readFileSync(path.join(dir,name),'utf8'),design)
 if(event==='UserPromptSubmit'){
  for(const entry of fs.readdirSync(cache)){
   if(!/^[a-f0-9]{64}\.json$/.test(entry))continue
   const file=path.join(cache,entry)
   if(fs.statSync(file,{throwIfNoEntry:false})?.mtimeMs<Date.now()-86400000)fs.rmSync(file,{force:true})
  }
  const previous={}
  let remaining=4000000
  for(const name of Object.keys(files)){
   if((remaining-=fs.statSync(path.join(dir,name)).size)<0)break
   const issues=scan(name).map(e=>hash(e.reason))
   if(issues.length)previous[name]=issues
  }
  save({base:files,seen:files,previous})
  return context(event,prefix+'For UI work read '+path.join(dir,guide)+' including project decisions. Preserve the existing stack, reuse shared controls, apply both themes and reduced motion. '+(design.style?'Use '+design.style.type+' and the saved motion. ':'')+'Verify the affected running route with audit.cjs --url first. Use a current HTML build only when the server is unavailable. Discovery is automatic. Selector overrides are optional. Browser audit instructions: '+path.resolve(__dirname,'../references/audit.md')+'. Skip this for non-UI tasks.')
 }
 if(!fs.existsSync(statePath))return
 const state=JSON.parse(fs.readFileSync(statePath,'utf8'))
 const baseline=event==='Stop'?state.base:state.seen
 const changed=Object.keys(files).filter(k=>files[k]!==baseline[k])
 const deleted=Object.keys(baseline).filter(k=>!(k in files))
 if(event==='Stop')fs.rmSync(statePath,{force:true})
 if(!changed.length&&!deleted.length)return
 const findings=[]
 let relevant=deleted.length>0
 for(const name of changed){
  if(findings.length>=6)break
  const text=fs.readFileSync(path.join(dir,name),'utf8')
  // Plain JS and TS can contain JSX, DOM rendering or styles alongside non-UI code.
  if(!/\.[cm]?[jt]s$/i.test(name)||/theme|motion|token|component/i.test(name)||
   /<\w+[\s/>]|\b(?:createElement|className|innerHTML|styled|keyframes)\b|\.style\./.test(text))relevant=true
  const prior=[...(state.previous[name]||[])]
  for(const issue of inspect(text,design)){
   const at=prior.indexOf(hash(issue.reason))
   if(at!==-1)prior.splice(at,1)
   else findings.push(name+':'+issue.line+' '+issue.reason)
  }
 }
 const messages=findings.slice(0,6)
 if(limited)messages.push('Project scan reached its file limit. Check omitted paths separately.')
 if(event==='PostToolUse'){
  save({...state,seen:files})
  if(!messages.length&&!relevant)return
  return context(event,prefix+(messages.length?'Review possible drift. '+messages.join('\n'):'UI edit detected. Check the saved design and verify the running route before delivery.'))
 }
 if(!relevant&&!messages.length)return
 if(!design.style)return {systemMessage:prefix+'Custom project guide detected. Verify manually.'}
 let result
 try{
  const latest=Math.max(...changed.map(k=>files[k]),0)
  result=await require('./preview.cjs').preview(dir,latest,runtime)
 }catch{
  result={skip:'Browser audit unavailable. Check the runtime and preview manually.'}
 }
 if(result.failures?.length)messages.unshift(...result.failures.slice(0,6))
 if(result.skip)messages.push(result.skip)
 const summary=result.checks?result.checks+' browser checks, '+result.failures.length+' distinct findings. Exercised: '+(result.actions.join(', ')||'none')+'. Skipped: '+(result.skipped.join(', ')||'none')+'. ':''
 const feedback=prefix+summary+messages.join('\n')
 if((findings.length||result.stale||result.failures?.length)&&!input.stop_hook_active&&!state.continued){
  save({...state,continued:true,seen:files})
  return {decision:'block',reason:feedback+'\nReview only this task’s edits against TACTITLE.md. Respect intentional exceptions. Fix confirmed drift in scope, rerun the audit. Report unverified items. Do not change unrelated UI.'}
 }
 return {systemMessage:feedback}
}
module.exports={handle,project,inspect,profile}
if(require.main===module){
 process.stdin.setEncoding('utf8')
 let data=''
 process.stdin.on('data',part=>{data+=part})
 process.stdin.on('end',async()=>{
  try{
   const result=await handle(JSON.parse(data))
   if(result)process.stdout.write(JSON.stringify(result))
  }catch{process.stdout.write(JSON.stringify({systemMessage:'Tactile UI could not finish its checks. Verify the changed UI directly.'}))}
 })
}
