// Generate a short skill command. Only allowlisted appearance choices go in the URL.
const galleryTools=$('header .tools')
galleryTools.insertAdjacentHTML('afterbegin','<button id="galleryPrompt" class="prompt-view" aria-label="View agent prompt" title="View agent prompt">'+icon('terminal')+'<span>View prompt</span></button>')
const sheet=document.createElement('dialog')
sheet.id='promptWindow'
sheet.setAttribute('aria-labelledby','promptTitle')
sheet.innerHTML=`<div class="prompt-body">
 <div class="prompt-head"><div><h2 id="promptTitle">Agent prompt</h2><p id="promptSummary"></p></div><button class="icon" id="promptClose" aria-label="Close prompt">${icon('x')}</button></div>
 <div class="p-scopes" role="group" aria-label="What to change"><button data-scope="restyle" aria-pressed="true">Restyle UI</button><button data-scope="new" aria-pressed="false">Build new</button></div>
 <label for="brief">Project instructions <small>Optional</small></label>
 <textarea id="brief" rows="2" maxlength="2400" placeholder="e.g. Update the orders page and keep the sidebar unchanged."></textarea>
 <label for="promptOutput">Ready to paste <small id="wordCount"></small></label>
 <textarea id="promptOutput" rows="4" readonly spellcheck="false"></textarea>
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
 const style=vals.get('style')
 // Keep shared links to retired presets usable.
 const retired={editorial:'atrium',blueprint:'aura',ember:'atrium',grove:'orbit',signal:'strata',alloy:'luma',bloom:'aura'}
 const look=Object.hasOwn(retired,style)?retired[style]:style
 const mode=vals.get('motion'),rate=Number(vals.get('speed'))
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
 const {look,mode,rate}=selection()
 const task=brief.value.trim()
 const preset=looks[look][0]+' + '+modes[mode][0]+(mode==='still'?'':' ('+rate+'×)')
 const action=scope==='new'
  ? (task?'Build with ':'Build a dashboard with ')+preset
  : 'Apply '+preset+(task?'':' to the current pages')
 return '@tactile-ui '+action+' in light and dark modes.'+(task?' '+task:'')
}
function refreshPrompt(){
 const {look,mode,rate}=selection()
 $('#promptSummary').textContent=[looks[look][0],modes[mode][0],mode==='still'?'':rate+'×','Light & dark'].filter(Boolean).join('  ·  ')
 const text=generatePrompt()
 $('#terminalText').textContent=text
 output.value=text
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
$('#terminalCopy').onclick=$('#copyFull').onclick=()=>copyText()
$('#viewPrompt').onclick=$('#galleryPrompt').onclick=showPrompt
$('#promptClose').onclick=()=>sheet.close()
sheet.onclick=e=>{if(e.target===sheet)sheet.close()}
sheet.onclose=()=>{$('#manualLink').hidden=true}
brief.oninput=refreshPrompt
for(const btn of $$('[data-scope]'))btn.onclick=()=>{
 scope=btn.dataset.scope
 for(const item of $$('[data-scope]'))item.setAttribute('aria-pressed',btn===item)
 brief.placeholder={new:'e.g. Build a recipe organizer with filters and a weekly plan.',restyle:'e.g. Update the orders page and keep the sidebar unchanged.'}[scope]
 refreshPrompt()
}
