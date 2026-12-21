const fs=require('fs'), read=p=>fs.readFileSync(p,'utf8')
const names='volume-x volume-2 moon sun rotate-ccw gauge chevron-down check x arrow-up-right arrow-down-left wallet chart-no-axes-column equal music-2 flame timer sliders-horizontal plane smile download toggle-right heart lock-keyhole lock-keyhole-open pause play skip-forward skip-back plus minus wind coffee bluetooth wifi bell send move-right delete refresh-cw arrow-right maximize-2 minimize-2 repeat-2 circle-check arrow-up headphones cloud-download cloud-check sparkles chart-spline chart-pie chart-column-big radar grid-3x3 search table-2 folder-tree folder folder-open file-text file-image film chevron-left chevron-right chevrons-up-down arrow-down pencil calendar-days star list-checks settings-2 wallet-cards filter list-filter credit-card truck shopping-bag lamp-desk camera keyboard cable speaker laptop info triangle-alert circle-x message-circle undo-2 trash-2 archive link-2 terminal columns-2 arrow-left copy'.split(' ')
const icons=names.map(n=>{let p='node_modules/lucide-static/icons/'+n+'.svg';return '<symbol id="i-'+n+'" viewBox="0 0 24 24">'+read(p).split(/<svg[^>]+>/)[1].split('</svg>')[0]+'</symbol>'}).join('')
const source=name=>read('src/'+name)
const section=name=>source(name).trimEnd()+'\n\n'
const studio=source('studio.js').replace('/*PROMPT*/',()=>source('prompt.js'))
const app=section('app.js')
 .replace('/*MOTION*/',()=>source('motion.js'))
 .replace('/*FEEDBACK*/',()=>section('feedback.js'))
 .replace('/*CONTROLS*/',()=>section('controls.js'))
 .replace('/*GALLERY*/',()=>section('gallery.js'))
const fonts=['inter','outfit','manrope']
const base64=file=>fs.readFileSync(file).toString('base64')
const embeddedFonts=fonts.map(name=>{
 const data=base64('node_modules/@fontsource-variable/'+name+'/files/'+name+'-latin-wght-normal.woff2')
 return `@font-face{font-family:${name};src:url(data:font/woff2;base64,${data});font-weight:${name==='manrope'?'200 800':'100 900'};font-display:swap}`
}).join('\n')
const photos=['atrium','strata'].map(name=>`--${name}-photo:url(data:image/jpeg;base64,${base64('src/assets/'+name+'.jpg')})`).join(';')
const css=embeddedFonts+'\n:root{'+photos+'}\n'+source('style.css')+'\n'+source('gallery.css')+source('studio.css')+source('prompt.css')+source('looks.css')
let file=source('index.html')
 .replace('/*CSS*/',()=>css)
 .replace('/*JS*/',()=>app+'\n;(()=>{\n'+studio+'\n})()\n')
 .replace('SYMBOLS',()=>icons)
file+='\n<!--\n'+['lucide-static',...fonts.map(name=>'@fontsource-variable/'+name)].map(n=>read('node_modules/'+n+'/LICENSE').replaceAll('--','—')).join('\n')+'\n-->'
fs.writeFileSync('index.html',file)

// Only design values belong in the portable skill.
const base=source('style.css'),looks=source('looks.css'),motion=source('motion.js')
function rules(text,selector){
 const start=text.indexOf(selector+'{')
 if(start<0)throw Error('Missing Studio selector '+selector)
 return Object.fromEntries([...text.slice(start,text.indexOf('}',start)).matchAll(/--([\w-]+):([^;}]+)/g)].map(m=>[m[1],m[2]]))
}

const styles={}
for(const [,key,label,direction] of studio.matchAll(/^ (\w+):\['([^']+)','([^']+)'/gm)){
 const selector='[data-look='+key+']'
 const light=key==='luma'?rules(base,':root'):rules(looks,selector)
 const dark=key==='luma'?rules(base,':root.dark'):rules(looks,'.dark '+selector)
 styles[key]={label,direction,light,dark}
}
const modes={}
for(const [,key,label,hint,factor,curve] of motion.matchAll(/^ (\w+):\['([^']+)','([^']+)',([\d.]+),'([^']+)'/gm)){
 modes[key]={label,hint,factor:Number(factor),curve}
}
const rates=studio.match(/\$\{\[([.\d,]+)\]\.map\(v=>'<button data-pace/)[1].split(',').map(Number)
require('./gallery-metrics.cjs')(styles).then(({result:measured,playback,interactions})=>{
 for(const key of Object.keys(styles))Object.assign(styles[key],measured[key])
 fs.writeFileSync('skills/tactile-ui/references/presets.json',JSON.stringify({styles,modes,rates,playback,interactions},null,2)+'\n')
}).catch(error=>{console.error(error);process.exitCode=1})
