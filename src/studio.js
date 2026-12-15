const looks={
 luma:['Luma','Quiet neutrals, soft corners and subtle depth.','<defs><linearGradient id="ap" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#e4fcff"/><stop offset=".36" stop-color="#7fb7ff"/><stop offset=".72" stop-color="#734ee9"/><stop offset="1" stop-color="#ffc2eb"/></linearGradient><linearGradient id="ap2" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".4" stop-color="#f0c6ff"/><stop offset="1" stop-color="#645ce6"/></linearGradient></defs><rect width="160" height="84" fill="#e9edfa"/><circle cx="74" cy="44" r="37" fill="url(#ap)"/><circle cx="96" cy="52" r="24" fill="url(#ap2)" opacity=".88"/><path d="M37 47Q76 62 104 21" stroke="#fff" stroke-width=".9" fill="none"/>'],
 editorial:['Editorial','Warm paper, high-contrast serif type and red ink.','<rect width="160" height="84" fill="#f3e9d5"/><circle cx="108" cy="41" r="27" fill="#fe542f"/><text x="30" y="67" font-family="Georgia,serif" font-size="78" font-style="italic" letter-spacing="-8" fill="#32261c">Aa</text>'],
 blueprint:['Blueprint','Cobalt grids, mono labels and squared controls.','<defs><pattern id="bp" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M0 11V0H11" fill="none" stroke="#ffffff44"/></pattern></defs><rect width="160" height="84" fill="#2354e5"/><rect width="160" height="84" fill="url(#bp)"/><g fill="none" stroke="white" stroke-width="1.4"><path d="M80 7L112 24V59L80 77L48 59V24Z M48 24L80 42L112 24M80 42V77"/><path d="M80 7V42L48 59M80 42L112 59" stroke-dasharray="3 3"/><path d="M64 15L96 33V68M64 68V33L96 15"/></g>'],
 pop:['Pop','Chunky outlines, hard shadows and vivid candy colors.','<rect width="160" height="84" fill="#f2aae5"/><g stroke="#21172a" stroke-width="2.6" fill="#ffe243" transform="rotate(-12 80 42)"><path d="M66 20Q79 -10 94 20Q128 10 109 42Q132 69 94 64Q80 96 66 64Q29 71 51 42Q29 12 66 20Z"/><ellipse cx="72" cy="35" rx="2" ry="5" fill="#21172a"/><ellipse cx="88" cy="35" rx="2" ry="5" fill="#21172a"/><path d="M65 46Q80 65 95 46" fill="none" stroke-linecap="round"/></g>'],
 grove:['Grove','Moss, clay and generous curves with organic shapes.','<rect width="160" height="84" fill="#dde6bf"/><circle cx="102" cy="31" r="22" fill="#f5a944"/><path d="M0 77Q47 20 104 84H0M62 84Q106 42 160 34V84" fill="#729558"/><g fill="#174634"><path d="M81 83Q27 82 29 28Q82 33 81 83M81 83Q86 38 139 47Q127 88 81 83M80 60Q55 30 83 3Q109 30 80 60"/></g><path d="M80 84L82 19M80 83L44 46M81 82L121 55" fill="none" stroke="#d2e7a8"/>'],
 signal:['Signal','Instrument panels, precise numbers and an electric accent.','<rect width="160" height="84" fill="#1b1d22"/>'+Array.from({length:33},(_,i)=>{let h=5+Math.sin(i/32*Math.PI)**2*(12+Math.cos(i*.52)**2*47);return '<rect fill="#c0fa46" x="'+(15+4*i)+'" y="'+(42-h/2)+'" width="2.3" height="'+h+'" rx="1"/>'}).join('')]
}
const studio=$('#studio'),root=document.documentElement
let draft={look:'luma',mode:'tactile'},applied={...draft},pinned=null,entered=false,pace=1
const defaults=()=>({look:'luma',mode:'tactile'})
const logo=$('h1 svg').outerHTML
studio.innerHTML=`<div class="studio-top"><div class="s-wrap"><strong>${logo}Tactile <em>Style studio</em></strong>
<div class="s-actions"><button class="s-quiet" id="cancelPair" hidden>Cancel</button><button class="s-quiet" id="resetPair" aria-label="Reset choices">${icon('rotate-ccw')}<span>Reset</span></button><button id="applyPair">Gallery ${icon('arrow-up-right')}</button><button class="prompt-copy" id="copyPair">${icon('copy')} Copy prompt</button></div></div></div>
<div class="s-wrap workspace">
<div class="options">
<div class="s-line"><h2>Visual style</h2><span>Choose a look</span></div>
<div class="looks">${Object.entries(looks).map(([key,[label,hint,art]])=>`<button data-look-choice="${key}" title="${hint}"><svg viewBox="0 0 160 84" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art}</svg><span>${label}</span>${icon('check')}</button>`).join('')}</div>
<div class="s-line"><h2>Motion</h2><span>Mix with any style</span></div>
<div class="moves">${Object.entries(modes).map(([key,[label,hint,,,path]])=>`<button data-move="${key}"><svg viewBox="0 0 42 26" fill="none" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="${path}"/></svg><span>${label}<small>${hint}</small></span>${icon('check')}</button>`).join('')}</div>
</div>
<div class="preview"><div class="s-line"><h2>Live preview</h2><div class="s-actions"><button id="comparePair" aria-pressed="false">${icon('columns-2')} Compare</button><button id="themePair"></button></div></div>
<div id="boards"></div>
<div class="s-line player"><button id="playPair">${icon('rotate-ccw')} Replay</button><div class="pace" role="group" aria-label="Motion speed">${[.25,.5,1,1.5].map(v=>'<button data-pace="'+v+'" aria-pressed="'+(v===1)+'">'+v+'×</button>').join('')}</div>
<button class="prompt-view" id="viewPrompt">${icon('terminal')} View prompt</button></div>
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
 const path=pts.map((v,i)=>!i?'M0 '+(148-v):['blueprint','signal','pop'].includes(look)?'L'+i*30+' '+(148-v):'C'+(i*30-16)+' '+(148-pts[i-1])+' '+(i*30-15)+' '+(148-v)+' '+i*30+' '+(148-v)).join(' ')
 return `<div class="total"><b>$${val}</b><span>↗ ${diff}%</span></div><div class="gplot"><svg role="img" aria-label="Sample revenue trend, up ${diff} percent" viewBox="0 0 480 148" preserveAspectRatio="none">
 <defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".32"/><stop offset="1" stop-color="currentColor" stop-opacity=".015"/></linearGradient></defs>
 <g stroke="var(--line)" stroke-dasharray="4 4"><path d="M0 14H480M0 55H480M0 96H480M0 137H480"/></g>
 <g class="series"><path d="${path}V148H0Z" fill="url(#g${id})"/><path d="${path}" vector-effect="non-scaling-stroke" stroke="currentColor" stroke-width="3" stroke-linejoin="round" fill="none"/></g></svg><div class="gdates">${dates.split(' ').map(d=>'<span>'+d+'</span>').join('')}</div></div>`
}
function board(p,id){
 const {look,mode}=p
 return `<div class="board" data-look="${look}" data-motion="${mode}" style="--curve:${modes[mode][3]};--tempo:${modes[mode][2]/pace}">
 <div class="pair-heading">${pinned?(id?'Trying':'Pinned')+' · ':''}${label(p)}</div>
 <div class="sample">
 <section class="s-panel revenue"><div class="s-row"><h3>Revenue</h3><div class="period" style="--period:${period}">${['Week','Month'].map((s,i)=>'<button data-period="'+i+'" aria-pressed="'+(i===period)+'">'+s+'</button>').join('')}</div></div>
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
 play($('.series',box),{clipPath:['inset(0 100% 0 0)','inset(0 0 0 0)']},850,85)
}
function replaySamples(){
 $$('.board').forEach(box=>{
  $$('.s-panel,.total,.series,.s-order,.alert-switch i',box).forEach(el=>el.getAnimations().filter(a=>a.constructor.name==='Animation').forEach(a=>a.cancel()))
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
 syncTheme();replaySamples();syncPreset()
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
