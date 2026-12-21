const fs=require('node:fs')
const path=require('node:path')
const {createHash}=require('node:crypto')
const {styles,modes,rates}=require('../references/presets.json')
const template=fs.readFileSync(path.join(__dirname,'../references/TACTITLE.md'),'utf8')
function resolvePreset(command){
 const text=command.trim().replace(/^(?:use\s+)?[@$]tactile-ui\s+(?:to\s+)?/i,'')
 const match=text.match(/^(?:(apply|build(?: a dashboard)? with)\s+)?([a-z]+)\s*\+\s*([a-z]+)\b(?:\s*\(\s*(\d*\.?\d+)\s*[×x]\s*\))?/i)
 if(!match)throw Error('Expected a Studio selection such as @tactile-ui Apply Luma + Cascade (1×)')
 const [,action='',style,name,rate]=match
 const look=Object.keys(styles).find(k=>styles[k].label.toLowerCase()===style.toLowerCase())
 const key=Object.keys(modes).find(k=>modes[k].label.toLowerCase()===name.toLowerCase())
 const mode=modes[key]
 const speed=rate===undefined?1:Number(rate)
 if(!look||!mode)throw Error('Unknown preset. Choose a current combination in Studio.')
 if(!rates.includes(speed)||text.slice(match[0].length).trimStart().startsWith('('))throw Error('Use a Studio speed of 0.25×, 0.5×, 1× or 1.5×.')
 return {look,motion:key,speed,tempo:mode.factor/speed,curve:mode.curve,
  intent:/^build/i.test(action)?'build':'restyle',
  target:text.slice(match[0].length).replace(/\s*in light and dark modes\./i,'').trim()||(/dashboard/i.test(action)?'dashboard':'')}
}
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
function cascadeTiming(speed){
 const ms=value=>Number((value/speed).toFixed(3))+'ms'
 return '\n\nCascade replay timing below is final. Do not multiply these numbers by tempo again. Only animate the contents, keeping headings in place.'+
  '\n- Stages fade from 0 and translate from 8px below at scale .95 to rest over '+ms(472.5)+'. Delay by '+ms(136)+' times the zero-based card index modulo three.'+
  '\n- Reveal the area and line together with a right inset from 100% to 0 over '+ms(966)+'. Fade the marker over '+ms(325.5)+' starting '+ms(986)+' after stage start. Draw each donut arc from zero length over '+ms(661.5)+' with '+ms(161.5)+' stagger after stage start.'+
  '\n- For the row movement above, delay the first row by '+ms(80)+' times the card index modulo three. Also fade each row from .28 to 1 over '+ms(220.5)+' with '+ms(35.7)+' stagger after stage start. Pagination uses just that fade starting immediately.'+
  '\n- On entry fade cards from 10px below at scale .99. Animate measured detail height and fade detail content from .35 and −4px over '+ms(257.25)+'. Open menus from .97 scale over '+ms(189)+', dialogs from .9 and 14px below over '+ms(367.5)+', and toasts from 14px below over '+ms(346.5)+'.'
}
function guide(command){
 const {look,motion:mode,speed,tempo,curve}=resolvePreset(command)
 const {label:style,direction,light,dark,type:font,metrics,tableLayout}=styles[look]
 const {label:name,hint}=modes[mode]
 const roles={bg:'Canvas',card:'Card',well:'Recessed',raised:'Raised',fg:'Text',dim:'Secondary text',line:'Divider',ink:'Action',inv:'On action',accent:'Accent',positive:'Success',warning:'Warning',error:'Error',info:'Info',series2:'Series 2',series3:'Series 3',series4:'Series 4'}
 const tokens=Object.keys(roles).filter(k=>light[k]).map(k=>'| '+roles[k]+' | `--'+k+'` | '+light[k]+' | '+(dark[k]||light[k])+' |').join('\n')
 const geometry=look==='luma'?'Use 26px card corners and 11px toolbar control corners. Use #267aff for the area curve. Use #2878ff, #ff6b2d, #ffbd24 and #19bf96 for categorical charts.':'Use '+light.r+' card corners and '+light.control+' control corners. Use the accent for the first data series.'
 const preset=style+' + '+name+' ('+speed+'×)'
 const timing=mode==='still'?'Still disables decorative animations and transitions. Apply state changes immediately.':
  hint+'. Use '+name+' at '+speed+'×. CSS tempo is '+Number(tempo.toFixed(5))+' with `'+curve+'`. Multiply base durations by tempo once. Use the project motion system.\n\n'+
  'Base times are 430ms for card entry, 335ms to expand and 245ms to collapse measured details, and 920ms for a standard curve reveal. '+
  ({cascade:'Final card entry duration is '+Number((451.5/speed).toFixed(3))+'ms. The following delays are already scaled. Stagger successive cards by '+(64.6/speed)+'ms, capped at '+(408/speed)+'ms. On a table replay, move up 9px over '+(382.5/speed)+'ms with '+(63/speed)+'ms between the first ten rows.',flip:'Reveal from the top edge with 620px perspective and rotateX from −57° to 0°.',fade:'Use opacity alone. Suppress stagger and translation.',snap:'Use a short 4px vertical entrance.',glide:'Enter from 22px left.',elastic:'Use scale for entrances and ease-out for bounded dimensions.',tactile:'Preserve the component-specific spring and easing.'})[mode]
 const surface=light.surface||'0 0 0 1px #17170e08, 0 1px 3px #16161008, 0 5px 12px #16161004'
 const night=dark.surface||(look==='luma'?'inset 0 0 0 1px var(--line), 0 5px 15px #0001':surface)
 const [size,weight,tracking]=metrics['Card heading']
 const heading=size+' at weight '+weight+' with '+Number((parseFloat(tracking)/parseFloat(size)).toFixed(4))+'em letter spacing'
 const dimensions=Object.entries(metrics).map(([role,values])=>'| '+role+' | '+values.join(' | ')+' |').join('\n')
 const details={
  orbit:'Use '+light.panel+' for light panels and '+dark.panel+' for dark panels. Keep revenue on a 160° gradient from #07100d at 23% to #10291f at 85% in both themes, with a faint dotted sky and curved horizon glow. Inside it use #f6fff9 text, #c2dbd1 labels, #ffffff17 wells, #ccffe121 lines, #63ffac selection with #062415 text and a 2.5px #60ffaf line with 4px #26ff9799 glow. Give primary actions a faint white top highlight. Selected pages use a #80ffbc to #46f3a0 gradient with #042f1b text at weight 650. Use 510 for the orders toolbar. The primary shadow is 0 3px 10px -4px #12cb7855.',
  premiere:'On revenue only, use a masked fan of red light streaks from the upper right at 26° and opacity .32 in light or 1 in dark. Draw a 3px angular trend with endpoint dot and red shadow. Keep avatars and card bottoms free of colored stripes. Use weight 510 for the orders toolbar and 650 for the selected page. The primary shadow is 0 2px 5px -3px #af00163d.',
  luma:'Use flat card fills and muted heading icons. Draw a 3px blue curve. Paid uses #087e51 or #58dfa2 in dark on #0ead6c1a. Pending uses #a15a00 or #ffc34d on #ffa6001e. Keep avatars pastel and checkboxes neutral.'
 }[look]||direction
 const states=look==='luma'
  ?'Use inverted ink and inverse text for toasts with a 0 10px 32px #0003 shadow. Selected pages use ink with inverse text. Keep card heading line height at 19px.'
  :'Use card and foreground for toasts with the panel shadow plus 0 12px 40px #0002. For customer avatars mix a categorical series color at 20% with the card fill and use foreground text. Tint status backgrounds at 10% of their text color.'
 const replay=mode==='cascade'?cascadeTiming(speed):''
 const layout='For the desktop orders card, set the heading line height to '+tableLayout.headingHeight+'px. Start the search field '+tableLayout.toolbarTop+'px below the outer top of the panel, including 2px above the toolbar. Leave '+tableLayout.headerGap+'px from the toolbar bottom to the header row.'
 const controls=Object.entries(styles[look].states).map(([theme,{hover,press,checked,focus}])=>
  '- '+theme+' mode — primary hover background '+hover.backgroundColor+', shadow '+hover.boxShadow+', opacity '+hover.opacity+'. Press scale '+press.scale+'. Use a '+focus.outlineWidth+' '+focus.outlineStyle+' '+focus.outlineColor+' keyboard focus outline with '+focus.outlineOffset+' offset. Checked boxes use '+checked.backgroundColor+' fill and '+checked.borderTopColor+' border.'
 ).join('\n')
 const values={dimensions,details,states,controls,layout,heading,preset,direction,tokens,geometry,font,motion:timing+replay,chart:charts[look],surface,night}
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
module.exports={guide,update,resolvePreset}
if(require.main===module){
 try{
  const [command,dir,...extra]=process.argv.slice(2)
  if(!command||!dir||extra.length)throw Error('Usage: node guide.cjs "Style + Motion (1×)" project-directory')
  update(command,dir)
 }catch(e){console.error(e.message);process.exitCode=1}
}
