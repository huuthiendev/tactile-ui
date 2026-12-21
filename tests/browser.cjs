// End-to-end offline fixture. No selector map, app dependencies, network or AGENTS.md.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const assert=require('node:assert/strict')
const {execFile}=require('node:child_process')
const skill=path.resolve(process.env.TACTILE_SKILL||path.join(__dirname,'../skills/tactile-ui'))
const {update}=require(path.join(skill,'scripts/guide.cjs'))
const {styles,modes,interactions}=require(path.join(skill,'references/presets.json'))
const dir=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'tactile-render-')))
const app=path.join(dir,'dist/index.html')
const css=obj=>Object.entries(obj).map(([k,v])=>k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+':'+v).join(';')
function design(theme){
 const {states,checks}=styles.orbit,s=states[theme],c=checks[theme]
 const rules=Object.entries({'.primary':'Primary action','#trigger':'Filter','[role=menu]':'Menu','input':'Checkbox',
  'dialog':'Dialog','.toast':'Toast','td':'Body cell'}).map(([selector,key])=>selector+'{'+css(c[key])+'}')
 return '#menu{position:absolute;top:53px;left:90px}@media(prefers-color-scheme:'+theme+'){'+rules.join('')+
  '.primary:hover{'+css(s.hover)+'}.primary:active{'+css(s.press)+'}.primary:focus-visible{'+css(s.focus)+'}input:checked{'+css(s.checked)+'}}'
}
const html=`<!doctype html><style>
*{box-sizing:border-box;font-family:Manrope;border-style:solid;border-width:0}
input{appearance:none;width:20px}
table{table-layout:fixed;width:400px;max-width:100%;border-spacing:0}
#more{padding:0;border:0;height:auto;overflow:hidden}
${design('light')}${design('dark')}
</style>
<button class="primary" onclick="unsafe()">Preview</button>
<button aria-haspopup="dialog" onclick="unsafe()">Delete account</button>
<button aria-haspopup="menu" id="trigger" aria-expanded="false" onclick="openMenu()">Status</button>
<div role="menu" hidden id="menu">Paid</div>
<input type="checkbox" aria-label="Select orders">
<button role="tab" aria-selected="false" onclick="this.setAttribute('aria-selected','true')">Weekly</button>
<table><tbody>
<tr><td id="cell">Order A</td><td><button aria-controls="more" aria-expanded="false" onclick="fold(this)">Details</button></td></tr>
<tr><td colspan="2" style="height:auto;padding:0;border:none"><div id="more" hidden><div>Details</div></div></td></tr>
<tr><td>Order B</td><td></td></tr></tbody></table>
<nav aria-label="Pagination"><button aria-label="Next page" onclick="turn()">Next</button></nav>
<button onclick="showToast()">Show toast</button><aside class="toast" hidden id="notice">Saved</aside>
<button aria-haspopup="dialog" onclick="openDialog()">Open dialog</button><dialog id="demo">Preview</dialog>
<script>
const allow=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
function unsafe(){throw Error('Unsafe activation')}
function play(el,frames,duration,delay=0){
 if(allow())el.animate(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.78,.16,1)'})
}
function openMenu(){
 trigger.setAttribute('aria-expanded','true');menu.hidden=false
 play(menu,{opacity:[0,1],transform:['scale(.97)','none']},189)
}
onkeydown=e=>{if(e.key==='Escape'){menu.hidden=true;trigger.setAttribute('aria-expanded','false')}}
function fold(b){
 const open=more.hidden;b.setAttribute('aria-expanded',open)
 more.hidden=false
 const end=()=>more.hidden=!open
 if(!allow()){end();return}
 const h=more.scrollHeight+'px'
 const a=more.animate({height:open?['0px',h]:[h,'0px']},{duration:open?351.75:257.25,easing:'cubic-bezier(.22,.78,.16,1)'})
 a.onfinish=end
 if(open)play(more.firstChild,{transform:['translateY(-4px)','none'],opacity:[.35,1]},257.25)
}
function turn(){
 cell.textContent='Order C'
 const rows=document.querySelectorAll('tr')
 play(rows[0],{opacity:[.28,1]},220.5)
 play(rows[2],{opacity:[.28,1]},220.5,35.7)
}
function showToast(){notice.hidden=false;play(notice,{opacity:[0,1],transform:['translateY(14px)','none']},346.5)}
function openDialog(){demo.showModal();play(demo,{opacity:[0,1],transform:['translateY(14px) scale(.9)','none']},367.5)}
</script>`
function cli(source,exit,...args){
 fs.writeFileSync(app,source)
 const snapshot=()=>fs.readdirSync(dir,{recursive:true}).sort().map(name=>{
  const file=path.join(dir,name)
  return [name,fs.statSync(file).isFile()?fs.readFileSync(file):null]
 })
 const before=snapshot()
 return new Promise((resolve,reject)=>execFile(process.execPath,[path.join(skill,'scripts/audit.cjs'),dir,...args],{cwd:path.dirname(skill),env:{...process.env,CODEX_HOME:dir,NODE_PATH:path.join(__dirname,'../node_modules')}},(err,out,stderr)=>{
  try{
   assert.deepEqual(snapshot(),before,'Audit changed the project')
   const reports=JSON.parse(out)
   assert.equal(err?.code??0,exit,JSON.stringify(reports.flatMap(r=>r.errors).slice(0,4)))
   resolve(reports)
  }catch(e){reject(new Error(stderr||e.message))}
 }))
}
;(async()=>{
 try{
  for(const [mode,{factor}] of Object.entries(modes)){
   for(const [role,ms] of Object.entries({menu:180,expand:335,collapse:245,page:210,dialog:350,toast:330})){
    const actual=interactions[mode][role]?.duration||0
    assert(Math.abs(actual-factor*ms)<.01,mode+' '+role)
   }
  }
  update('Orbit + Cascade',dir)
  fs.unlinkSync(path.join(dir,'AGENTS.md'))
  fs.mkdirSync(path.dirname(app))
  const clean=await cli(html,0)
  assert.equal(clean.length,4)
  for(const r of clean){
   assert.deepEqual(r.errors,[])
   assert.deepEqual(r.overrides,[])
   assert.deepEqual(r.interactions,['primary','check','menu','row','tab','page','toast','dialog'])
   assert(r.skipped.some(s=>s.includes('excluded')))
  }
  // Live route must win over a stale build, even when the live app fails.
  let served=html,writes=0
  const server=require('node:http').createServer((req,res)=>{
   if(req.method!=='GET')writes++
   if(req.url!=='/dashboard'){res.writeHead(404);return res.end()}
   res.setHeader('Content-Type','text/html')
   res.end(served)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const url='http://127.0.0.1:'+server.address().port+'/dashboard'
  const {run}=require(path.join(skill,'scripts/audit.cjs'))
  try{
   const live=await cli('<p>stale</p>',0,'--url',url)
   assert.equal(live.length,4)
   for(const [i,r] of live.entries()){
    assert.equal(r.source,'live')
    assert.equal(r.route,url)
    assert.deepEqual(r.interactions,clean[i].interactions)
    assert.equal(r.checks,clean[i].checks)
   }
   served=html.replace('},189)','},310)').replace('</script>',"fetch('/write',{method:'POST'}).catch(()=>{})</script>")
   const drift=await cli(html,1,'--url',url)
   assert(drift.some(r=>r.errors.some(e=>e.role==='menu'&&e.property==='duration')))
   assert(drift.some(r=>r.blocked.includes('POST fetch')))
   assert.equal(writes,0)
   await assert.rejects(run(dir,{url:url+'/missing'}),/HTTP 404/)
  }finally{server.close()}
  const offline=await cli('<div class="plot" style="height:161px"></div>',0,'--url',url)
  assert(offline.every(r=>r.source==='html'&&r.fallback.includes('refused')))
  console.log('Live route, motion drift, blocked writes, HTTP failures and HTML fallback passed')
  const changed=await cli(html.replace('>Preview</button>',' onpointerdown="unsafe()">Export CSV</button>').replace('},189)','},310)').replace('if(allow())el.animate','if(true)el.animate')
   .replace("cell.textContent='Order C'","cell.textContent='Order C';document.body.style.width='1800px';setTimeout(()=>document.body.style.width='',100)")
   .replace('</style>','.primary:hover{color:purple!important} input:checked{background:lime!important}</style>'),1)
  const errors=changed.flatMap(r=>r.errors)
  for(const [role,property] of [['hover','color'],['checked','backgroundColor'],['menu','duration'],['menu','unexpected motion'],['page','horizontal overflow']]){
   assert(errors.some(e=>e.role===role&&e.property===property),role+' '+property)
  }
  assert(!errors.some(e=>e.issue==='Unsafe activation'))
  assert(changed.every(r=>r.interactions.includes('press (CSS only)')))
  // A partial map must override only its specified role, retaining ARIA discovery.
  fs.writeFileSync(path.join(dir,'tactile.audit.json'),JSON.stringify({roles:{Plot:'#graph'}}))
  const custom=await cli(`<div id="graph" style="height:161px"></div>
   <button role="tab" aria-selected="false" onclick="this.setAttribute('aria-selected','true')">Orders</button>
   <button aria-haspopup="dialog" aria-labelledby="title" onclick="throw Error('unsafe')"><span id="title">Delete</span></button>`,0)
  for(const r of custom){
   assert.deepEqual(r.overrides,['Plot'])
   assert.deepEqual(r.interactions,['tab'])
   assert(r.skipped.includes('interaction.dialog'))
  }
  console.log('Browser discovery, eight interactions, both themes, reduced motion, unsafe exclusions and deliberate drift passed')
 }finally{fs.rmSync(dir,{recursive:true,force:true})}
})()
