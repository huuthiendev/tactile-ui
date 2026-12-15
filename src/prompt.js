// Generate a self-contained brief. Only allowlisted appearance choices go in the URL.
const styleNotes={
 luma:'Use Inter or a system sans. Give panels soft 23–26 px corners, 11 px controls and a faint edge shadow. Keep hierarchy quiet and reserve saturated color for actions and data.',
 editorial:'Use Georgia or another high-contrast serif for titles and key figures, italic section headings and sans-serif body text. Use 2 px corners, fine horizontal rules and a restrained red accent.',
 blueprint:'Use uppercase monospace section labels and tabular numbers with sans-serif body copy. Use sharp 4 px corners, fine cobalt outlines, subtle 24 px grid lines on open backgrounds and angular charts.',
 pop:'Use heavy, tightly spaced headings with 16 px panels and 8 px controls. Pair saturated color blocks with 2 px ink outlines and crisp 4 px offset shadows. Avoid blurred shadows.',
 grove:'Use serif headings, readable sans-serif labels and spacious padding. Alternate 32 px and 12 px panel corners, soften controls to 18 px, and use moss tones with warm organic background shapes.',
 signal:'Use monospace numeric displays and uppercase section labels. Keep panels compact with 9 px corners, 5 px controls, thin outlines and precise spacing. Use a dark #1d211d chart surface and lime #c0fa46 highlights.'
}
const motionNotes={
 tactile:'Use a soft spring on switches and selection indicators, a tiny compression on press and a gentle 8 px rise on reveal. Ease row height without overshooting.',
 snap:'Respond immediately with short transitions and a 4 px lift on entry. Stop cleanly with no rebound.',
 glide:'Ease panels in from 22 px to the left with a gradual start and finish. Keep controls responsive and avoid overshoot.',
 elastic:'Let small elements spring from 80% scale through a playful overshoot, then settle. Keep text, charts and layout dimensions stable.',
 cascade:'Reveal groups in reading order with a short upward drift. Stagger siblings by 55 ms at normal speed, capping the total delay at 300 ms at normal speed.',
 flip:'Hinge entering panels around their top edge from −57° to 0° with 620 px perspective and a fade. Keep text upright during ordinary control changes.',
 fade:'Crossfade content using opacity only. Avoid translation, rotation, scaling and bouncing. Update state indicators directly.',
 still:'Use instant state changes with no decorative motion, autoplay, animated scrolling or entrance effects. Keep feedback visible through color, icons and text.'
}
const galleryTools=$('header .tools')
galleryTools.insertAdjacentHTML('afterbegin','<button id="galleryPrompt" class="prompt-view" aria-label="View agent prompt" title="View agent prompt">'+icon('terminal')+'<span>View prompt</span></button><button id="galleryCopy" class="prompt-copy" aria-label="Copy prompt" title="Copy prompt">'+icon('copy')+'<span>Copy prompt</span></button>')
const sheet=document.createElement('dialog')
sheet.id='promptWindow'
sheet.setAttribute('aria-labelledby','promptTitle')
sheet.innerHTML=`<div class="prompt-body">
 <div class="prompt-head"><div><h2 id="promptTitle">Agent prompt</h2><p id="promptSummary"></p></div><button class="icon" id="promptClose" aria-label="Close prompt">${icon('x')}</button></div>
 <div class="p-scopes" role="group" aria-label="What to change"><button data-scope="restyle" aria-pressed="true">Restyle UI</button><button data-scope="new" aria-pressed="false">Build new</button><button data-scope="motion" aria-pressed="false">Motion only</button></div>
 <label for="brief">Project instructions <small>Optional</small></label>
 <textarea id="brief" rows="2" maxlength="2400" placeholder="e.g. Update the orders page and keep the sidebar unchanged."></textarea>
 <label for="promptOutput">Ready to paste <small id="wordCount"></small></label>
 <textarea id="promptOutput" rows="10" readonly spellcheck="false"></textarea>
 <div class="p-bottom"><button id="presetLink">${icon('link-2')} Copy preset link</button><button id="copyFull" class="prompt-copy">${icon('copy')} Copy prompt</button></div>
 <p role="status" id="promptNotice"></p>
 </div>`
document.body.append(sheet)
const brief=$('#brief'),output=$('#promptOutput'),notice=$('#promptNotice')
const feedback=document.createElement('div')
feedback.id='copiedNote';feedback.setAttribute('role','status');document.body.append(feedback)
let scope='restyle',copyTimer
function selection(){
 const preview=document.body.classList.contains('choosing')
 const {look,mode}=preview?draft:applied
 return {look,mode,rate:preview?pace:speed,theme:root.classList.contains('dark')?'dark':'light'}
}
function presetHash(){
 const {look,mode,rate,theme}=selection()
 return '#'+new URLSearchParams({style:look,motion:mode,speed:rate,theme})
}
function syncPreset(){
 if(location.hash!==presetHash())try{history.replaceState(null,'',presetHash())}catch{}
}
function loadPreset(hash=location.hash){
 const vals=new URLSearchParams(hash.slice(1))
 const look=vals.get('style'),mode=vals.get('motion'),rate=Number(vals.get('speed'))
 draft={look:Object.hasOwn(looks,look)?look:'luma',mode:Object.hasOwn(modes,mode)?mode:'tactile'}
 pinned=null
 root.classList.toggle('dark',vals.get('theme')==='dark')
 setPace([.25,.5,1,1.5].includes(rate)?rate:1)
}
window.addEventListener('hashchange',()=>{
 const next=location.hash
 if(sheet.open)sheet.close()
 if(dialog.open)dialog.close()
 if(!document.body.classList.contains('choosing'))$('#edit-pair').click()
 loadPreset(next)
})
for(const b of $$('.themes button, .speed + .choice-menu [role=option]'))b.addEventListener('click',syncPreset)
new MutationObserver(()=>{if(!document.body.classList.contains('choosing'))syncPreset()}).observe($('.speed span'),{childList:true})
function generatePrompt(){
 const {look,mode,theme,rate}=selection()
 const [motion,,factor,ease]=modes[mode]
 const task=brief.value.trim()
 const intro={
 restyle:'Restyle the current screen or the specific UI requested above. Use the current stack and shared components. Preserve routes, content, data flow, business logic and working interactions.',
 new:'Build a working, responsive interface for the requested product. Follow the project’s stack and conventions. Wire up the primary flow and include relevant loading, empty and error states.',
 motion:'Refine motion in the existing interface. Preserve its layout, typography, colors, theme, content and functionality. Limit changes to interaction feedback and transitions.'
 }[scope]
 const lines=[task||(scope==='new'?'Build a dashboard with an interactive trend chart, a filterable table and a settings panel.':''),intro].filter(Boolean)
 if(scope!=='motion'){
  const surface=document.body.classList.contains('choosing')?$$('.board').at(-1):document.body
  const css=getComputedStyle(surface)
  const token=(name,fallback)=>css.getPropertyValue('--'+name).trim()||fallback
  lines.push('Follow the '+looks[look][0]+' style in '+theme+' mode. '+styleNotes[look],
    'Use shared tokens for page '+token('bg')+', surface '+token('card')+', secondary surface '+token('well')+', text '+token('fg')+', muted text '+token('dim')+', primary action '+token('ink')+' and accent '+token('accent','#267aff')+'. Check contrast and retain support for existing themes.',
    'Align control heights and spacing. Keep dropdown padding even. For interactive tables, leave 6 px below the header, use one continuous highlight for an expanded row and its details, and prevent width changes during pagination.')
 }
 const ms=n=>Math.round(n*factor/rate)
 lines.push('Use '+motion+' motion'+(mode==='still'?'':' at '+rate+'× playback speed')+'. '+motionNotes[mode]+(mode==='still'?'':' Target '+ms(170)+' ms for feedback, '+ms(335)+' ms for panels and '+ms(245)+' ms for closing. These times already include the speed setting. Use '+ease+' for emphasis. Reverse interrupted transitions from their current position.'))
 lines.push('Keep hover labels stationary, support keyboard focus and honor reduced motion. Implement the changes, then verify the main interactions at phone and desktop widths. Report what changed and any checks you could not run.')
 return lines.join('\n\n')
}
function refreshPrompt(){
 const {look,mode,theme,rate}=selection()
 $('#promptSummary').textContent=[scope==='motion'?'':looks[look][0],modes[mode][0],mode==='still'?'':rate+'×',scope==='motion'?'':theme==='dark'?'Dark':'Light'].filter(Boolean).join('  ·  ')
 output.value=generatePrompt()
 output.scrollTop=0
 $('#wordCount').textContent=output.value.split(/\s+/).length+' words'
 notice.textContent='Preset links include appearance settings only. Your project instructions stay out of the link.'
}
function showPrompt(){
 refreshPrompt()
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 output.scrollTop=0
}
function announceCopy(){
 feedback.textContent='Prompt copied · Paste it into your coding agent'
 feedback.classList.add('visible')
 clearTimeout(copyTimer);copyTimer=setTimeout(()=>feedback.classList.remove('visible'),2700)
}
async function copyText(link=false){
 const value=link?(location.protocol==='file:'?presetHash():location.origin+location.pathname+presetHash()):generatePrompt()
 try{
  await navigator.clipboard.writeText(value)
  if(!sheet.open)announceCopy()
  else if(!link)notice.textContent='Prompt copied. Paste it into your coding agent.'
  else notice.textContent=location.protocol==='file:'?'Preset copied. Append it to the address of your local demo.':/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)?'Local link copied. It opens on this computer while the demo is running.':'Preset link copied. No project instructions included.'
 }catch{
  showPrompt()
  const target=link?$('#manualLink'):output
  if(link){target.hidden=false;target.value=value}
  target.focus();target.select();target.setSelectionRange(0,value.length)
  notice.textContent='Automatic copying is unavailable. Copy the selected '+(link?'preset':'prompt')+' with your device’s Copy command.'
 }
}
notice.insertAdjacentHTML('beforebegin','<input id="manualLink" aria-label="Preset link" readonly hidden>')
$('#presetLink').onclick=()=>copyText(true)
if(location.protocol==='file:')$('#presetLink').lastChild.textContent=' Copy preset'
$('#copyPair').onclick=$('#copyFull').onclick=$('#galleryCopy').onclick=()=>copyText()
$('#viewPrompt').onclick=$('#galleryPrompt').onclick=showPrompt
$('#promptClose').onclick=()=>sheet.close()
sheet.onclick=e=>{if(e.target===sheet)sheet.close()}
sheet.onclose=()=>{$('#manualLink').hidden=true}
brief.oninput=refreshPrompt
for(const btn of $$('[data-scope]'))btn.onclick=()=>{
 scope=btn.dataset.scope
 for(const item of $$('[data-scope]'))item.setAttribute('aria-pressed',btn===item)
 brief.placeholder={new:'e.g. Build a recipe organizer with filters and a weekly plan.',motion:'e.g. Polish the search panel and table transitions.',restyle:'e.g. Update the orders page and keep the sidebar unchanged.'}[scope]
 refreshPrompt()
}
