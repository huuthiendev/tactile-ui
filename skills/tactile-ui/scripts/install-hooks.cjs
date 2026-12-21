// Codex owns approval. Change only the handlers registered by this installer.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const home=path.resolve(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'))
const events=['UserPromptSubmit','PostToolUse','Stop']
const quote=value=>"'"+value.replaceAll("'","'\\''")+"'"
const id='tactile-ui:codex:v1'
function install(dir,remove=false){
 const target=path.join(dir,'hooks.json')
 fs.mkdirSync(dir,{recursive:true,mode:0o700})
 const info=fs.lstatSync(target,{throwIfNoEntry:false})
 if(info&&!info.isFile())throw Error('Expected hooks.json to be a regular file')
 const previous=info?fs.readFileSync(target,'utf8'):''
 const config=info?JSON.parse(previous):{}
 const hooks=config.hooks??={}
 if(typeof hooks!=='object'||Array.isArray(hooks))throw Error('Invalid Codex hooks')
 const script=path.join(dir,'skills/tactile-ui/scripts/hook.cjs')
 if(!remove&&!fs.existsSync(script))throw Error('Install the skill under CODEX_HOME/skills/tactile-ui before registering hooks.')
 const command='if [ -f '+quote(script)+' ]; then '+quote(process.execPath)+' '+quote(script)+'; fi # '+id
 for(const event of events){
  const groups=hooks[event]||[]
  let found=false
  const handler={type:'command',command,timeout:event==='Stop'?45:8}
  for(const group of groups){
   group.hooks=group.hooks.flatMap(h=>{
    if(!h.command?.endsWith('# '+id))return [h]
    if(found||remove)return []
    found=true
    return [handler]
   })
  }
  const next=groups.filter(g=>g.hooks.length)
  if(!remove&&!found)next.push({...event==='PostToolUse'?{matcher:'^(apply_patch|Edit|Write|Bash)$'}:{},hooks:[handler]})
  if(next.length)hooks[event]=next
  else delete hooks[event]
 }
 const value=JSON.stringify(config,null,2)+'\n'
 if(previous===value||(!previous&&remove))return false
 const tmp=target+'.tmp-'+process.pid
 fs.writeFileSync(tmp,value,{flag:'wx',mode:info?.mode??0o600})
 if(info&&fs.readFileSync(target,'utf8')!==previous)throw Error('hooks.json changed during installation. Retry.')
 fs.renameSync(tmp,target)
 return true
}
module.exports=install
if(require.main===module){
 const action=process.argv[2]
 if(!['install','remove'].includes(action))throw Error('Use install or remove')
 const changed=install(home,action==='remove')
 console.log(changed?'Updated '+path.join(home,'hooks.json'):'No changes')
 if(action==='install')console.log('Review the three Tactile UI commands in Codex /hooks or Settings > Hooks.')
}
