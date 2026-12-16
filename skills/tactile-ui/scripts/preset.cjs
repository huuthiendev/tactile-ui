#!/usr/bin/env node
// Resolve the human-facing Studio command without executing any prompt text.
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')
const source=file=>read('references/demo/'+file)
const studio=source('studio.js'),motion=source('motion.js')
const styles=new Map([...studio.matchAll(/^ (\w+):\['([^']+)'/gm)].map(([,key,label])=>[label.toLowerCase(),key]))
const modes=new Map([...motion.matchAll(/^ (\w+):\['([^']+)','[^']+',([\d.]+),'([^']+)'/gm)]
 .map(([,key,label,factor,curve])=>[label.toLowerCase(),{key,factor:Number(factor),curve}]))
const rates=studio.match(/\$\{\[([.\d,]+)\]\.map\(v=>'<button data-pace/)[1].split(',').map(Number)
const reference=pathToFileURL(path.join(root,'assets/studio.html')).href

function resolvePreset(command){
 const text=command.trim().replace(/^(?:use\s+)?[@$]tactile-ui\s+(?:to\s+)?/i,'')
 const match=text.match(/^(?:(apply|build(?: a dashboard)? with)\s+)?([a-z]+)\s*\+\s*([a-z]+)\b(?:\s*\(\s*(\d*\.?\d+)\s*[×x]\s*\))?/i)
 if(!match)throw Error('Expected a Studio selection such as @tactile-ui Apply Luma + Cascade (1×)')
 const [,action='',style,name,rate]=match
 const look=styles.get(style.toLowerCase())
 const mode=modes.get(name.toLowerCase())
 const speed=rate===undefined?1:Number(rate)
 if(!look||!mode)throw Error('Unknown preset. Choose a current combination in assets/studio.html.')
 if(!rates.includes(speed)||text.slice(match[0].length).trimStart().startsWith('('))throw Error('Use a Studio speed of 0.25×, 0.5×, 1× or 1.5×.')
 const hash='#style='+look+'&motion='+mode.key+'&speed='+speed+'&theme='
 return {look,motion:mode.key,speed,tempo:mode.factor/speed,curve:mode.curve,
  intent:/^build/i.test(action)?'build':'restyle',
  target:text.slice(match[0].length).replace(/\s*in light and dark modes\./i,'').trim()||(/dashboard/i.test(action)?'dashboard':''),
  light:reference+hash+'light',dark:reference+hash+'dark'}
}
function between(text,start,end){
 const i=text.indexOf(start),j=text.indexOf(end,i+start.length)
 if(i<0||j<0)throw Error('Studio source changed near '+start)
 return text.slice(i,j)
}

function moduleSource({look,motion:mode,speed}){
 const app=source('app.js'),gallery=source('gallery.js')
 return [
  '// Tactile Studio. Import only the helpers your components use.',
  'export const look='+JSON.stringify(look)+', motionMode='+JSON.stringify(mode)+', speed='+speed,
  "const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')",
  "const reduced={get matches(){return systemMotion.matches||motionMode==='still'}}",
  between(app,'const $=', 'const icon='),
  between(motion,'const modes=', 'function syncTempo'),
  motion.slice(motion.indexOf('function runMotion(')),
  between(app,'function anim(', 'function spring('),
  between(gallery,'function cascade(', '// Grow inside'),
  between(gallery,'function revenueSeries(', '// Decorative layer'),
  between(app,'function trackSelection(', "$$('nav,.segments,.pick')")
   .replace('new MutationObserver(', 'const changes=new MutationObserver(')
   .replace(')).observe(group','))\n changes.observe(group')
   .replace(';place()\n}', ';place()\n return ()=>{changes.disconnect();ro.disconnect()}\n}'),
  between(app,'const observe=new ResizeObserver(', 'function tile(')
   .replace('target.parentElement===grid', "target.parentElement?.classList.contains('grid')"),
  'export {anim, pop, cascade, trackSelection, observe, revenueSeries, revealRevenue}',
  'export function enter(card,index=0){',
  ' return '+between(studio,'anim(i.card,{opacity:', ')))})').replace('anim(i.card','anim(card').replace('38*n','38*index')+'))',
  '}',
  'export function replayStage(stage,delay=0){',
  ' return '+between(app,'anim(item.root,','\n').replace('item.root','stage').replace(',d)',',delay)'),
  '}',
 ].join('\n')+'\n'
}

function files(preset){
 const html=read('assets/studio.html')
 const css=between(html,'<style>','</style>').slice('<style>'.length)
 const first=css.indexOf(':root{')
 if(first<0)throw Error('Studio base theme missing')
 // @scope isolates element resets, controls and common class names from siblings.
 // Translate html and body into two local roots so dark token inheritance is intact.
 const scoped=css.slice(first)
  .replace(/--(atrium|strata)-photo:url\([^)]+\)/g,(value,name)=>name===preset.look?value:'')
  .replace(/:root|(?<![\w-])html\b/g,':scope')
  .replace(/(?<![\w-])body\b/g,':where([data-tactile-surface])')
  .replace(/(?<!:scope)\.dark /g,':scope.dark ')
  .replaceAll('#studio',':is(#studio,[data-tactile-preview])')
 const vars='--t:'+preset.tempo+';--tempo:'+preset.tempo+';--curve:'+preset.curve
 return {
  'tactile.css':css.slice(0,first)+'@scope ([data-tactile]) to ([data-tactile]) {\n'+scoped+'\n:scope{'+vars+'}\n}\n',
  'tactile.mjs':moduleSource(preset),
  'icons.svg':'<svg xmlns="http://www.w3.org/2000/svg">'+between(html,'<defs><symbol','</defs></svg>')+'</defs></svg>\n',
  'NOTICE.txt':html.slice(html.lastIndexOf('<!--')+4,html.lastIndexOf('-->')).trim()+'\n'
 }
}
function writeKit(preset,target){
 const kit=files(preset)
 fs.mkdirSync(target,{recursive:true})
 for(const name of Object.keys(kit)){
  if(fs.existsSync(path.join(target,name)))throw Error('Choose an empty output directory. Existing file: '+name)
 }
 for(const [name,data] of Object.entries(kit))fs.writeFileSync(path.join(target,name),data,{flag:'wx'})
}
module.exports={resolvePreset,files,writeKit}
if(require.main===module){
 try{
  const [command,target,...extra]=process.argv.slice(2)
  if(!command||extra.length)throw Error('Usage: node preset.cjs "Style + Motion (1×)" [new-directory]')
  const preset=resolvePreset(command)
  if(target)writeKit(preset,target)
  console.log(JSON.stringify(preset,null,2))
 }catch(error){console.error(error.message);process.exitCode=1}
}
