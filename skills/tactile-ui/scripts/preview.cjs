// A hook must never load executable dependencies or run commands from the project.
const fs=require('node:fs'),path=require('node:path')

function findMapping(dir){
 const candidates=['tactile.audit.json','tests/tactile.audit.json']
 const tests=path.join(dir,'tests')
 if(fs.lstatSync(tests,{throwIfNoEntry:false})?.isDirectory()){
  for(const f of fs.readdirSync(tests).filter(f=>f.endsWith('.json')).slice(0,50))candidates.push('tests/'+f)
 }
 const matches=[]
 for(const file of new Set(candidates)){
  const full=path.join(dir,file)
  const stat=fs.lstatSync(full,{throwIfNoEntry:false})
  if(!stat?.isFile()||stat.size>65536||fs.realpathSync(full)!==full)continue
  let data
  try{data=JSON.parse(fs.readFileSync(full,'utf8'))}catch{continue}
  if(file.endsWith('tactile.audit.json')&&data&&typeof data==='object'&&!Array.isArray(data))return data
  if(data?.roles&&Object.values(data.roles).length&&Object.values(data.roles).every(s=>typeof s==='string')){
   if(data.file||data.url)matches.push(data)
  }
 }
 return matches.length===1?matches[0]:null
}
function localPreview(dir,config,latest,runtime,manual=false){
 if(config.url)return {skip:'Server preview requires the project browser test. Hooks never contact a live server.'}
 const fallback=['dist/index.html','build/index.html','out/index.html','index.html'].find(f=>fs.existsSync(path.join(dir,f)))
 const file=path.resolve(dir,config.file||fallback||'dist/index.html')
 if(!file.startsWith(dir+path.sep)||!file.endsWith('.html'))return {skip:'Expected an in-project HTML preview.'}
 const stat=fs.lstatSync(file,{throwIfNoEntry:false})
 if(!stat?.isFile()||fs.realpathSync(file)!==file||stat.mtimeMs<latest)
  return {skip:'Build missing or older than UI edits. Rebuild the preview before verification.',stale:true}
 const pw=path.join(runtime,'node_modules/playwright')
 const {chromium}=require(manual&&!fs.existsSync(pw)?require.resolve('playwright',{paths:[dir,__dirname,process.cwd()]}):pw)
 const root=path.dirname(file)
 const url='http://localhost/'+encodeURIComponent(path.basename(file))
 const isolate=async context=>{
  await context.setOffline(true)
  await context.route('**/*',async route=>{
   try{
    const req=route.request(),src=new URL(req.url())
    if(src.origin!=='http://localhost'||req.method()!=='GET')return route.abort()
    const item=path.resolve(root,'.'+decodeURIComponent(src.pathname))
    if(item!==file&&(!item.startsWith(root+path.sep)||!/[.](m?js|css|woff2?|ttf|png|webp|jpg|svg|ico)$/i.test(item)))return route.abort()
    if(fs.realpathSync(item)!==item)return route.abort()
    return await route.fulfill({path:item,headers:{'Content-Security-Policy':"connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'"}})
   }catch{return route.abort().catch(()=>{})}
  })
 }
 return {chromium,url,isolate}
}
async function preview(dir,latest,runtime){
 const config=findMapping(dir)||{}
 const manifest=path.join(dir,'package.json')
 const info=fs.lstatSync(manifest,{throwIfNoEntry:false})
 if(!config.url&&info?.isFile()&&info.size<1048576){
  const scripts=JSON.parse(fs.readFileSync(manifest,'utf8')).scripts
  if(scripts?.dev||scripts?.start||scripts?.serve)return {skip:'Use the running app route with --url. Hooks never contact a server.'}
 }
 const local=localPreview(dir,config,latest,runtime)
 if(local.skip)return local
 const reports=await require('./audit.cjs').run(dir,config,local)
 const failures=reports.flatMap(r=>r.errors.map(e=>{
  if(!e.property)return r.theme+' '+String(e.role||'page')+' '+(e.role?e.issue:e.width?'horizontal overflow':'runtime error')
  const compact=x=>JSON.stringify(x)?.slice(0,85)
  return r.theme+' '+e.role+' '+e.property+' expected '+compact(e.expected)+', found '+compact(e.actual)
 }))
 return {actions:[...new Set(reports.flatMap(r=>r.interactions||[]))],checks:reports.reduce((n,r)=>n+r.checks,0),failures:[...new Set(failures)],skipped:[...new Set(reports.flatMap(r=>r.skipped))]}
}
// A fresh browser per audit, restricted to the selected development origin.
function livePreview(url,runtime,dir){
 const target=new URL(url)
 if(!['http:','https:'].includes(target.protocol)||!['localhost','127.0.0.1','[::1]'].includes(target.hostname)||target.username||target.password)
  throw Error('Use a local preview URL without credentials')
 const pw=path.join(runtime,'node_modules/playwright')
 const {chromium}=require(fs.existsSync(pw)?pw:require.resolve('playwright',{paths:[dir,__dirname,process.cwd()]}))
 const blocked=new Set()
 const live={url:target.href,chromium,blocked,live:true}
 live.isolate=async context=>{
  await context.routeWebSocket(/.*/,socket=>socket.close())
  await context.route('**/*',async route=>{
   const req=route.request(),src=new URL(req.url())
   if(src.origin!==target.origin||!['GET','HEAD'].includes(req.method())||
      (req.isNavigationRequest()&&(src.pathname!==target.pathname||src.search!==target.search))){
    blocked.add(req.method()+' '+req.resourceType())
    return route.abort()
   }
   try{
    const response=await route.fetch({maxRedirects:0,timeout:8000})
    if(response.status()>=300&&response.status()<400&&response.status()!==304){
     blocked.add('redirect')
     return route.abort()
    }
    if(req.isNavigationRequest()){
     live.connected=true
     if(!response.ok())live.httpError=response.status()
    }
    return await route.fulfill({response})
   }catch(err){
    if(!live.connected&&req.isNavigationRequest()&&/ECONNREFUSED|ERR_CONNECTION_REFUSED/.test(err.message))live.unavailable=true
    return route.abort().catch(()=>{})
   }
  })
 }
 return live
}
module.exports={preview,findMapping,localPreview,livePreview}
