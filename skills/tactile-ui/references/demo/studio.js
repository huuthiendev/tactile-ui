const looks={
 luma:['Luma','Quiet neutrals, soft corners and subtle depth.','<defs><linearGradient id="ap" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#e4fcff"/><stop offset=".36" stop-color="#7fb7ff"/><stop offset=".72" stop-color="#734ee9"/><stop offset="1" stop-color="#ffc2eb"/></linearGradient><linearGradient id="ap2" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".4" stop-color="#f0c6ff"/><stop offset="1" stop-color="#645ce6"/></linearGradient></defs><rect x="-100" y="-20" width="360" height="124" fill="#e9edfa"/><circle cx="74" cy="44" r="37" fill="url(#ap)"/><circle cx="96" cy="52" r="24" fill="url(#ap2)" opacity=".88"/><path d="M37 47Q76 62 104 21" stroke="#fff" stroke-width=".9" fill="none"/>'],
 aura:['Aura','Frosted layers, violet light and soft, floating controls.','<defs><linearGradient id="aura-sky" x2="1" y2=".65"><stop stop-color="#b5edff"/><stop offset=".46" stop-color="#b6afff"/><stop offset="1" stop-color="#ffd2fb"/></linearGradient><linearGradient id="aura-pane" x2=".6" y2="1"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#b5d2ff" stop-opacity=".7"/><stop offset="1" stop-color="#6823ff" stop-opacity=".95"/></linearGradient></defs><rect x="-100" y="-20" width="360" height="124" fill="url(#aura-sky)"/><g fill="url(#aura-pane)" stroke="#fff" stroke-opacity=".73">'+[0,1,2,3,4].map(i=>'<rect x="58" y="9" width="44" height="66" rx="14" transform="rotate('+(i*18-36)+' 80 83)"/>').join('')+'</g>'],
 pop:['Pop','Chunky outlines, hard shadows and vivid candy colors.','<rect x="-100" y="-20" width="360" height="124" fill="#f2aae5"/><g stroke="#21172a" stroke-width="2.6" fill="#ffe243" transform="rotate(-12 80 42)"><path d="M66 20Q79 -10 94 20Q128 10 109 42Q132 69 94 64Q80 96 66 64Q29 71 51 42Q29 12 66 20Z"/><ellipse cx="72" cy="35" rx="2" ry="5" fill="#21172a"/><ellipse cx="88" cy="35" rx="2" ry="5" fill="#21172a"/><path d="M65 46Q80 65 95 46" fill="none" stroke-linecap="round"/></g>'],
 atrium:['Atrium','Open space, pastel panels and sharp orange accents.','<circle cx="27" cy="25" r="14" fill="#ff621d"/><path d="M20 25h14m-7-7v14" stroke="white" stroke-width="2" transform="rotate(-45 27 25)"/>'],
 float:['Float','Ice blue, airy shadows and rounded typography.','<defs><linearGradient id="float-cover" x2=".85" y2="1"><stop stop-color="#435269"/><stop offset="1" stop-color="#0e182a"/></linearGradient></defs><rect x="-100" y="-20" width="360" height="124" fill="#def6ff"/><g transform="rotate(-13 80 42)"><rect x="45" y="12" width="83" height="51" rx="8" fill="#27c5ef"/><rect x="30" y="22" width="83" height="51" rx="8" fill="url(#float-cover)"/><rect x="39" y="32" rx="2" width="13" height="10" fill="#d8e3eb"/><path d="M40 61h32" stroke="white" stroke-dasharray="2 2" stroke-width="3"/><circle cx="94" cy="61" r="6" fill="white"/><circle cx="101" cy="61" r="6" fill="#51dcff" opacity=".9"/></g>'],
 orbit:['Orbit','Mint light, glass surfaces and a midnight horizon.','<defs><radialGradient id="mint-halo"><stop stop-color="#073620"/><stop offset=".76" stop-color="#095a36"/><stop offset=".96" stop-color="#41f89f"/><stop offset="1" stop-color="#99ffd4"/></radialGradient></defs><rect x="-100" y="-20" width="360" height="124" fill="#070f0e"/><circle cx="80" cy="178" r="134" fill="url(#mint-halo)"/><g fill="#65ffaf"><path d="M80 7Q81 23 97 24Q81 25 80 41Q79 25 63 24Q79 23 80 7"/><circle cx="49" cy="18" r="1"/><circle cx="121" cy="33" r="1.3"/><circle cx="31" cy="43" r="1"/></g>'],
 strata:['Strata','Architectural photography, graphite and citrus.','<path fill="#e9ff78" d="M18 44h30v30H18z"/><path stroke="#151515" fill="none" stroke-width="2" d="M25 67l15-15m-14 0h14v14"/>'],
 halo:['Halo','Centered numbers, open space and a soft blue glow.','<defs><linearGradient id="halo-blue" x2="0" y2="1"><stop stop-color="#f8fbff"/><stop offset="1" stop-color="#b5d6ff"/></linearGradient></defs><rect x="-100" y="-20" width="360" height="124" fill="url(#halo-blue)"/><path d="M-60 70H20C43 70 46 29 70 45S105 22 136 19" fill="none" stroke="#0676ed" stroke-width="4"/><circle cx="136" cy="19" r="7" fill="#0676ed" stroke="white" stroke-width="3"/>'],
 premiere:['Premiere','Cinematic red, bold numbers and sharp chart lines.',''],
 groove:['Groove','Vinyl textures, vibrant covers and rhythmic bars.','']
}
const studio=$('#studio'),root=document.documentElement
let draft={look:'luma',mode:'tactile'},applied={...draft},pinned=null,entered=false,pace=1
const defaults=()=>({look:'luma',mode:'tactile'})
const logo=$('h1 svg').outerHTML
studio.innerHTML=`<div class="studio-top"><div class="s-wrap"><strong>${logo}Tactile <em>Style studio</em></strong>
<div class="s-actions"><button class="s-quiet" id="cancelPair" hidden>Cancel</button><button class="s-quiet" id="resetPair" aria-label="Reset choices">${icon('rotate-ccw')}<span>Reset</span></button><button id="applyPair">Gallery ${icon('arrow-up-right')}</button></div></div></div>
<div class="s-wrap workspace">
<div class="options">
<div class="s-line"><h2>Visual style</h2><span>Choose a look</span></div>
<div class="looks">${Object.entries(looks).map(([key,[label,hint,art]])=>`<button data-look-choice="${key}" title="${hint}"><svg viewBox="0 0 160 84" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${art}</svg><span>${label}</span>${icon('check')}</button>`).join('')}</div>
<div class="s-line"><h2>Motion</h2><span>Mix with any style</span></div>
<div class="moves">${Object.entries(modes).map(([key,[label,hint,,,path]])=>`<button data-move="${key}"><svg viewBox="0 0 42 26" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${path}"/></svg><span>${label}<small>${hint}</small></span>${icon('check')}</button>`).join('')}</div>
<section class="prompt-terminal" aria-labelledby="terminalTitle">
 <div class="terminal-bar"><h3 id="terminalTitle">${icon('terminal')} Agent prompt</h3>
 <button id="terminalCopy" aria-label="Copy displayed prompt">${icon('copy')} Copy</button></div>
 <pre id="terminalText" aria-live="polite" aria-atomic="true"></pre>
</section>
</div>
<div class="preview"><div class="s-line"><h2>Live preview</h2><div class="s-actions"><button id="comparePair" aria-pressed="false">${icon('columns-2')} Compare</button><button id="themePair"></button></div></div>
<div id="boards"></div>
<div class="s-line player"><button id="playPair">${icon('rotate-ccw')} Replay</button><div class="pace" role="group" aria-label="Motion speed">${[.25,.5,1,1.5].map(v=>'<button data-pace="'+v+'" aria-pressed="'+(v===1)+'">'+v+'×</button>').join('')}</div>
<button class="prompt-view" id="viewPrompt">${icon('sliders-horizontal')} Edit prompt</button></div>
<div id="pairStatus" role="status"></div><div id="motionWarning" hidden>Reduced motion is on for this device. Previews will update instantly.</div>
</div></div>`
const label=p=>looks[p.look][0]+' + '+modes[p.mode][0]
const periodData=[
 ['24,860','14.6','Mon Tue Wed Thu Fri Sat Sun',[24,34,30,55,48,66,51,58,82,70,90,85,103,97,118,110,133]],
 ['96,450','8.3','01 05 10 15 20 25 30',[21,49,54,36,65,79,58,46,66,84,73,99,123,96,112,109,138]]]
let period=0,alerts=true,opened=-1
const orders=[['MC','Mia Chen','Paid','$349','Studio headphones','Nov 28'],['EB','Evan Brooks','Pending','$148','Mechanical keyboard','Nov 27']]
function graph(look,id){
 const [val,diff,dates,pts]=periodData[period]
 // Interpolate only the decorative sample. The gallery plots one bar per day.
 const chart=look==='groove'?pts.flatMap((y,i)=>{
  const step=(pts[i+1]-y)/3
  return i===pts.length-1?[y]:[y,y+step,y+2*step]
 }):pts
 return `<div class="total"><b>$${val}</b><span>↗ ${diff}%</span></div><div class="gplot"><svg role="img" aria-label="Sample revenue trend, up ${diff} percent" viewBox="0 0 480 148" preserveAspectRatio="none">
 <g stroke="var(--line)" stroke-dasharray="4 4"><path d="M0 14H480M0 55H480M0 96H480M0 137H480"/></g>
 <g class="series">${revenueSeries(look,'sample-'+id,chart.map(v=>148-v),480,148)}</g></svg><div class="gdates">${dates.split(' ').map(d=>'<span>'+d+'</span>').join('')}</div></div>`
}
function board(p,id){
 const {look,mode}=p
 return `<div class="board" data-look="${look}" data-motion="${mode}" style="--curve:${modes[mode][3]};--tempo:${modes[mode][2]/pace}">
 <div class="pair-heading">${pinned?(id?'Trying':'Pinned')+' · ':''}${label(p)}</div>
 <div class="sample">
 <section class="s-panel revenue">${metricArt}<div class="s-row"><h3>Revenue</h3><div class="period" style="--period:${period}">${['Week','Month'].map((s,i)=>'<button data-period="'+i+'" aria-pressed="'+(i===period)+'">'+s+'</button>').join('')}</div></div>
 <div class="s-graph">${graph(look,id)}</div></section>
 <section class="s-panel recent"><div class="s-row"><h3>Recent orders</h3><button role="switch" aria-label="Order alerts" aria-checked="${alerts}" class="alert-switch">${icon('bell')}<i></i></button></div>
 ${orders.map(([name,cust,status,price,prod,date],i)=>`<div class="s-order"><button class="s-row" aria-expanded="${opened===i}" data-row="${i}"><i>${name}</i><b>${cust}</b><span>${status}</span><strong>${price}</strong>${icon('chevron-down')}</button><div class="s-extra" ${opened===i?'':'hidden'}><div>${prod}<span>${date}</span></div></div></div>`).join('')}
 </section></div>
 <div class="s-hint">${looks[look][1]}</div></div>`
}
function replayBoard(box,chartOnly=false){
 const m=box.dataset.motion
 if(systemMotion.matches||m==='still')return
 const play=(el,k,t,d=0)=>runMotion(el,k,t/pace,d/pace,'cubic-bezier(.2,.8,.2,1)',m)
 const reveal={opacity:[0,1],transform:['translateY(10px) scale(.97)','none']}
 if(!chartOnly){
  $$('.s-panel',box).forEach((e,i)=>play(e,reveal,495,i*90))
  $$('.s-order',box).forEach((e,i)=>play(e,reveal,390,130+i*(m==='cascade'?130:64)))
  play($('.alert-switch i',box),{scale:[.7,1.09,1]},400,200)
 }
 play($('.total',box),reveal,420,60)
 revealRevenue($('.series',box),box.dataset.look,play,850,85)
}
function replaySamples(){
 $$('.board').forEach(box=>{
  $$('.s-panel,.total,.series,.series rect,.s-order,.alert-switch i',box).forEach(el=>el.getAnimations().filter(a=>a.constructor.name==='Animation').forEach(a=>a.cancel()))
  replayBoard(box)
 })
}
function syncTheme(){
 const dark=root.classList.contains('dark')
 $('#themePair').innerHTML=icon(dark?'sun':'moon')
 $('#themePair').setAttribute('aria-label',dark?'Preview light mode':'Preview dark mode')
}
function render(){
 for(const b of $$('[data-look-choice]'))b.setAttribute('aria-pressed',b.dataset.lookChoice===draft.look)
 for(const b of $$('[data-move]'))b.setAttribute('aria-pressed',b.dataset.move===draft.mode)
 $('#boards').innerHTML=pinned?board(pinned,0)+board(draft,1):board(draft,0)
 $('#comparePair').setAttribute('aria-pressed',!!pinned)
 $('#comparePair').innerHTML=icon(pinned?'x':'columns-2')+(pinned?'End comparison':'Compare')
 studio.classList.toggle('comparing',!!pinned)
 $('#cancelPair').hidden=!entered
 $('#motionWarning').hidden=!systemMotion.matches
 $('#playPair').disabled=systemMotion.matches||draft.mode==='still'&&(!pinned||pinned.mode==='still')
 $('#pairStatus').textContent=pinned?'The first preview is pinned. Change the second with the style and motion controls.':'Preview a style, then copy the prompt or open Gallery to try all 26 components.'
 syncTheme();replaySamples();syncPreset();refreshPrompt()
}
$('#boards').onclick=e=>{
 const btn=e.target.closest('button');if(!btn)return
 if(btn.hasAttribute('data-period')){
  period=+btn.dataset.period
  $$('.board').forEach((box,i)=>{
    $('.period',box).style.setProperty('--period',period)
    $$('[data-period]',box).forEach((b,j)=>b.setAttribute('aria-pressed',period===j))
    $('.s-graph',box).innerHTML=graph(box.dataset.look,i)
    replayBoard(box,true)
  })
 }else if(btn.classList.contains('alert-switch')){
  alerts=!alerts;$$('.alert-switch').forEach(b=>b.setAttribute('aria-checked',alerts))
 }else if(btn.hasAttribute('data-row')){
  const index=+btn.dataset.row;opened=opened===index?-1:index
  $$('[data-row]').forEach(b=>{
   const d=b.nextElementSibling,open=+b.dataset.row===opened
   if(open===(b.getAttribute('aria-expanded')==='true'))return
   const from=d.getBoundingClientRect().height
   d.getAnimations().forEach(a=>a.cancel())
   d.hidden=false;b.setAttribute('aria-expanded',open)
   const m=b.closest('.board').dataset.motion
   const a=runMotion(d,{height:[from+'px',(open?d.scrollHeight:0)+'px'],opacity:open?[0,1]:[1,0]},(open?335:245)/pace,0,'cubic-bezier(.23,.82,.22,1)',m)
   if(!open){if(a)a.onfinish=()=>d.hidden=true;else d.hidden=true}
  })
 }
}
for(const b of $$('[data-look-choice]'))b.onclick=()=>{draft.look=b.dataset.lookChoice;render()}
for(const b of $$('[data-move]'))b.onclick=()=>{draft.mode=b.dataset.move;render()}
function setPace(v){
 pace=v;$$('[data-pace]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pace===v));render()
}
for(const b of $$('[data-pace]'))b.onclick=()=>setPace(+b.dataset.pace)
$('#playPair').onclick=replaySamples
$('#themePair').onclick=()=>{root.classList.toggle('dark');syncTheme();syncPreset()}
$('#comparePair').onclick=()=>{
 if(pinned)pinned=null
 else {pinned={...draft};draft.mode=draft.mode==='cascade'?'tactile':'cascade'}
 render()
}
$('#resetPair').onclick=()=>{root.classList.remove('dark');draft=defaults();pinned=null;period=0;opened=-1;alerts=true;setPace(1)}
/*PROMPT*/
let galleryDark=false,scrollYBefore=0
function settleGallery(){
 for(const animation of document.getAnimations()){
  const target=animation.effect?.target
  if(!target?.closest?.('main,header,dialog'))continue
  if(animation.effect.getComputedTiming().endTime===Infinity)animation.cancel()
  else if(animation.playState!=='finished'&&animation.playbackRate)animation.finish()
 }
}
function enterGallery(commit){
 if(commit){applied={...draft};galleryDark=root.classList.contains('dark')}
 if(commit)settleGallery()
 root.classList.toggle('dark',galleryDark)
 $$('.themes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(galleryDark)))
 if(commit){speed=pace;setSpeedLabel([.25,.5,1,1.5].indexOf(speed))}
 motionMode=applied.mode;syncTempo()
 document.body.dataset.look=applied.look
 document.body.classList.remove('choosing')
 syncPreset()
 if(commit)items.forEach(i=>i.restyle?.())
 $('#edit-pair').innerHTML=icon('sliders-horizontal')+'<span>'+label(applied)+'</span>'
 $('#edit-pair').setAttribute('aria-label','Change style and motion · '+label(applied))
 $('#edit-pair').focus({preventScroll:true})
 scrollTo(0,commit?0:scrollYBefore)
 requestAnimationFrame(()=>{if(commit)items.filter(i=>!i.card.hidden).forEach((i,n)=>anim(i.card,{opacity:[0,1],transform:['translateY(10px) scale(.99)','none']},430,Math.min(38*n,240)))})
}
$('#edit-pair').onclick=()=>{
 settleGallery()
 entered=true;scrollYBefore=scrollY;galleryDark=root.classList.contains('dark')
 draft={...applied};pinned=null
 document.body.removeAttribute('data-look');document.body.classList.add('choosing')
 root.removeAttribute('data-motion')
 setPace(speed);scrollTo(0,0);$('#applyPair').focus({preventScroll:true})
}
$('#applyPair').onclick=()=>enterGallery(true)
$('#cancelPair').onclick=()=>enterGallery(false)
systemMotion.addEventListener('change',()=>{if(document.body.classList.contains('choosing'))render();else if(systemMotion.matches)settleGallery()})
loadPreset()
