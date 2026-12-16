const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {resolvePreset}=require('./preset.cjs')
const read=name=>fs.readFileSync(path.join(__dirname,'../references',name),'utf8')
const css=read('demo/looks.css'),base=read('demo/style.css')
const studio=read('demo/studio.js'),motion=read('demo/motion.js')
const template=read('TACTITLE.md')
const charts={
 luma:'Use a soft blue area curve with a fine inspection marker.',
 aura:'Use a smooth gradient line over a translucent area.',
 pop:'Use a straight segmented line and bold outlines.',
 atrium:'Keep a smooth orange curve over the pastel panel.',
 float:'Use a smooth curve with spaced circular markers.',
 orbit:'Keep the mint curve legible over the dark horizon panel.',
 strata:'Use sharp line segments and restrained grid lines.',
 halo:'Center the total and emphasize the last point on the blue curve.',
 premiere:'Use a red segmented line with an endpoint marker.',
 groove:'Use one rounded bar per observation and center the inspection marker on each bar.'
}
function rules(text,selector){
 const start=text.indexOf(selector+'{')
 if(start<0)throw Error('Missing Studio selector '+selector)
 return Object.fromEntries([...text.slice(start,text.indexOf('}',start)).matchAll(/--([\w-]+):([^;}]+)/g)].map(m=>[m[1],m[2]]))
}
function guide(command){
 const {look,motion:mode,speed,tempo,curve}=resolvePreset(command)
 const [,style,direction]=studio.match(new RegExp(" "+look+":\\['([^']+)','([^']+)'"))
 const [,name,hint]=motion.match(new RegExp(" "+mode+":\\['([^']+)','([^']+)'"))
 const selector='[data-look='+look+']'
 const light=look==='luma'?rules(base,':root'):rules(css,selector)
 const dark=look==='luma'?rules(base,':root.dark'):rules(css,'.dark '+selector)
 const roles={bg:'Canvas',card:'Card',well:'Recessed',raised:'Raised',fg:'Text',dim:'Secondary text',line:'Divider',ink:'Action',inv:'On action',accent:'Accent',positive:'Success',warning:'Warning',error:'Error',info:'Info',series2:'Series 2',series3:'Series 3',series4:'Series 4'}
 const tokens=Object.keys(roles).filter(k=>light[k]).map(k=>'| '+roles[k]+' | `--'+k+'` | '+light[k]+' | '+(dark[k]||light[k])+' |').join('\n')
 const geometry=look==='luma'?'Use 26px card corners and 11px toolbar control corners. Use the component defaults for accents and series colors.':'Use '+light.r+' card corners and '+light.control+' control corners. Use the accent for the first data series.'
 const font=['float','strata','groove'].includes(look)?'Outfit':['atrium','orbit'].includes(look)?'Manrope':'Inter'
 const preset=style+' + '+name+' ('+speed+'×)'
 const timing=mode==='still'?'Still disables decorative animations and transitions. Apply state changes immediately.':
  hint+'. Use the shared '+name+' motion helper at '+speed+'×. CSS tempo is '+Number(tempo.toFixed(5))+' with `'+curve+'`. Multiply base durations by tempo once when porting manually. Pass unscaled durations to the helper.\n\n'+
  'Base times are 430ms for card entry, 335ms to expand and 245ms to collapse measured details, and 920ms for a standard curve reveal. '+
  ({cascade:'Stagger successive cards by '+(64.6/speed)+'ms, capped at '+(408/speed)+'ms. Use the shared row stagger for tables.',flip:'Reveal from the top edge with perspective and rotateX.',fade:'Use opacity alone. Suppress stagger and translation.',snap:'Use a short 4px vertical entrance.',glide:'Enter from 22px left.',elastic:'Use scale for entrances and ease-out for bounded dimensions.',tactile:'Preserve the component-specific spring and easing.'})[mode]
 const surface=light.surface||'0 0 0 1px #17170e08, 0 1px 3px #16161008, 0 5px 12px #16161004'
 const night=dark.surface||(look==='luma'?'inset 0 0 0 1px var(--line), 0 5px 15px #0001':surface)
 const values={preset,direction,tokens,geometry,font,motion:timing,chart:charts[look],surface,night}
 return template.replace(/{{(\w+)}}/g,(_,k)=>{if(!values[k])throw Error('Missing guide field '+k);return values[k]})
}
const begin='<!-- tactile-ui:begin ',end='<!-- tactile-ui:end -->'
const hash=s=>createHash('sha256').update(s).digest('hex')
const rule='Before creating or changing any UI component or page in this project, read and follow [TACTITLE.md](TACTITLE.md), including its project decisions. Verify the result against that guide even when the request does not mention Tactile UI.'
function update(command,dir){
 const content=guide(command)
 const block=begin+hash(content)+' -->\n'+content+end
 const files=['TACTITLE.md','AGENTS.md'].map(name=>{
  const file=path.join(dir,name)
  const stat=fs.lstatSync(file,{throwIfNoEntry:false})
  if(stat&&!stat.isFile())throw Error('Expected a regular file at '+file)
  return {file,old:stat?fs.readFileSync(file,'utf8'):''}
 })
 const [doc,agent]=files
 const before=doc.old.replaceAll('\r\n','\n')
 if(before.trim()){
  const parts=before.split(begin),tail=parts[1]?.split(end)
  if(parts.length!==2||tail.length!==2||parts[0].includes(end))throw Error('Existing TACTITLE.md needs manual reconciliation')
  const body=tail[0].slice(tail[0].indexOf('\n')+1)
  if(tail[0]!==hash(body)+' -->\n'+body)throw Error('Generated guide was edited. Preserve local changes before updating.')
  doc.next=parts[0]+block+tail[1]
 }else doc.next='# Project UI guide\n\n'+block+'\n\n## Project decisions\n\nApplies to all UI in this project unless a narrower scope is recorded here.\n'
 if(doc.old.includes('\r\n'))doc.next=doc.next.replaceAll('\n','\r\n')
 agent.next=agent.old.includes(rule)?agent.old:agent.old+(agent.old?'\n\n':'')+'## UI changes\n\n'+rule+'\n'
 for(const {file,old,next} of files)if(next!==old)fs.writeFileSync(file,next)
}
module.exports={guide,update}
if(require.main===module){
 try{
  const [command,dir,...extra]=process.argv.slice(2)
  if(!command||!dir||extra.length)throw Error('Usage: node guide.cjs "Style + Motion (1×)" project-directory')
  update(command,dir)
 }catch(e){console.error(e.message);process.exitCode=1}
}
