// Interactive data gallery. Values are deterministic samples bundled with the page.
const money=n=>'$'+n.toLocaleString('en-US')
const number=n=>n.toLocaleString('en-US')
const pillset=(labels,index=0)=>'<div class="pick">'+labels.map((s,i)=>'<button aria-pressed="'+(index===i)+'">'+s+'</button>').join('')+'</div>'
function choose(buttons,redraw){
 buttons.forEach((b,i)=>b.onclick=()=>{
  buttons.forEach(o=>o.setAttribute('aria-pressed',o===b))
  redraw(i)
 })
}
function cascade(nodes,delay=0){
 nodes.forEach((el,i)=>anim(el,{transform:['translateY(8px)','none'],opacity:[.15,1]},330,delay+Math.min(i,7)*43))
}
// Grow inside the table cell. Reversals start at the currently painted height.
function foldRow(parent,opening,markup,colspan,instant=false){
 const toggle=$('button',parent)
 toggle.setAttribute('aria-expanded',String(opening))
 let row=parent.nextElementSibling
 if(!row?.classList.contains('fold')){
  if(!opening)return
  parent.insertAdjacentHTML('afterend','<tr class="fold '+(colspan>2?'detail':'children')+'"><td colspan="'+colspan+'"><div class="fold-clip">'+markup+'</div></td></tr>')
  row=parent.nextElementSibling
  row.firstElementChild.firstElementChild.style.height='0px'
 }
 const clip=$('.fold-clip',row)
 const from=clip.offsetHeight
 clip.getAnimations().forEach(a=>a.cancel())
 const to=opening?clip.firstElementChild.offsetHeight:0
 clip.style.height=opening?'auto':'0px'
 const animation=instant||from===to?null:anim(clip,{height:[from+'px',to+'px']},opening?335:245,0,'cubic-bezier(.23,.82,.22,1)')
 if(!opening){
  if(animation)animation.onfinish=()=>row.remove()
  else row.remove()
 }else if(animation){
  anim(clip.firstElementChild.firstElementChild,{opacity:[.35,1],transform:['translateY(-4px)','none']},245)
 }
}
function orderDetail(r){
 const pending=r.status==='Pending',refunded=r.status==='Refunded'
 const fields=[
  [r.productIcon,'Order #'+r.id,r.product],
  ['calendar-days','Order placed','Nov '+r.date+', 2026 · 1 item'],
  [pending?'timer':'credit-card',pending?'Awaiting payment':'Paid via '+r.card,pending?money(r.amount)+' due':r.last4+' · '+money(r.amount)],
  refunded?['undo-2','Refunded',money(r.amount)+' returned to '+r.card]:['truck','Delivery',r.shipping+' · '+r.city]
 ]
 return '<div class="order-info"><div class="order-facts">'+fields.map(([symbol,label,value])=>'<div><span>'+icon(symbol)+label+'</span><b>'+value+'</b></div>').join('')+'</div></div>'
}

function orders(){
 const data=['Mia Chen','Evan Brooks','Hana Sato','Leo Martin','Aria Patel','Noah Ellis','Ruby Kim','Luca Rossi','Sara Ahmed','Lin Nguyen','Eli Walker','Ava Silva','Kai Park','Maya Lee','Felix Reed','Sofia Costa','Ivy Wilson','Nina Bell'].map((customer,i)=>({
 id:1086-i,customer,product:['Studio headphones','Desk lamp','Camera strap','Mechanical keyboard','USB-C hub','Wireless speaker','Laptop stand'][(i*3)%7],
 date:28-i,productIcon:['headphones','lamp-desk','camera','keyboard','cable','speaker','laptop'][(i*3)%7],amount:[349,185,69,148,89,229,119][i*3%7],status:['Paid','Pending','Paid','Refunded','Paid','Paid','Pending'][i%7],
 card:['Visa','Mastercard','Amex'][i%3],last4:'•••• '+['4242','8851','1005','6432','3719'][i%5],
 shipping:i%3===2?'Express':'Standard',city:['San Francisco','Austin','Boston','Seattle','Chicago','Denver'][i%6],
 initials:customer.split(' ').map(s=>s[0]).join(''),hue:[19,210,159,325,46,185][i%6],series:i%4+1}))
 const fields=['id','customer','product','date','status','amount']
 const headers=['Order','Customer','Product','Date','Status','Amount'].map((s,i)=>'<th><button data-field="'+fields[i]+'">'+s+' @chevrons-up-down</button></th>').join('')
 tile('Orders','Tables','table-2','<div class="order-tools"><label class="finder">@search<input type="search" placeholder="Search orders" aria-label="Search orders"></label><button class="statuspick">@list-filter<span></span>@chevron-down</button><button class="export" title="Export filtered orders" aria-label="Export CSV">@download<span>Export CSV</span></button></div><div class="order-wrap"><table aria-label="Sample orders"><thead><tr><th><input type="checkbox" aria-label="Select page"></th>'+headers+'<th></th></tr></thead><tbody></tbody></table></div><div class="pager"><span aria-live="polite"></span><div class="pagebuttons"></div></div>',(q,all)=>{
 let key='id',dir=-1,page=0,open=null,results=[],shown=[]
 const selected=new Set()
 const body=q('tbody'),search=q('input[type=search]'),allcheck=q('thead input'),report=q('.pager span'),size=5
 // A colspan wider than the visible header creates extra columns on small screens.
 const columnCount=()=>all('thead th').filter(th=>getComputedStyle(th).display!=='none').length
 function syncSpans(){
  const count=columnCount()
  all('td[colspan]').forEach(cell=>cell.colSpan=count)
 }
 for(const query of ['(max-width: 680px)','(max-width: 850px)'])matchMedia(query).addEventListener('change',syncSpans)
 function summarize(){
  allcheck.checked=shown.length>0&&shown.every(r=>selected.has(r.id))
  allcheck.indeterminate=!allcheck.checked&&shown.some(r=>selected.has(r.id));allcheck.disabled=!shown.length
  report.textContent=selected.size?selected.size+' selected · '+money(data.reduce((s,r)=>s+(selected.has(r.id)?r.amount:0),0)):results.length===1?'1 order':results.length?(page*size+1)+'–'+(page*size+shown.length)+' of '+results.length+' orders':'0 orders'
  q('.export').disabled=!results.length&&!selected.size
  q('.export').title=selected.size?'Export selected orders':'Export filtered orders'
  all('tbody input').forEach(c=>{c.checked=selected.has(+c.value);c.closest('tr').classList.toggle('selected',c.checked)})
 }
 function render(animate=true){
 open=null
 const term=search.value.trim().toLowerCase()
 results=data.filter(r=>(!status||r.status===status)&&['#'+r.id,r.customer,r.product,r.status,'Nov '+r.date,money(r.amount)].join(' ').toLowerCase().includes(term))
 results.sort((a,b)=>dir*(typeof a[key]==='string'?a[key].localeCompare(b[key]):a[key]-b[key]))
 shown=results.slice(page*size,(page+1)*size)
 all('thead button').forEach(b=>{let active=b.dataset.field===key;b.parentElement.setAttribute('aria-sort',active?(dir===1?'ascending':'descending'):'none');$('use',b).setAttribute('href','#i-'+(active?(dir===1?'arrow-up':'arrow-down'):'chevrons-up-down'))})
 body.innerHTML=shown.map(r=>'<tr data-id="'+r.id+'"><td><input type="checkbox" aria-label="Select order '+r.id+'" value="'+r.id+'"></td><td>#'+r.id+'</td><td><div class="customer"><i style="--h:'+r.hue+';--avatar-tone:var(--series'+r.series+');--cover:var(--cover-'+r.series+')">'+r.initials+'</i>'+r.customer+'</div></td><td>'+r.product+'</td><td>Nov '+r.date+'</td><td><span class="tag '+r.status+'">'+r.status+'</span></td><td>'+money(r.amount)+'</td><td><button aria-label="Details for '+r.id+'" aria-expanded="false">'+icon('chevron-down')+'</button></td></tr>').join('')||'<tr><td class="zero" colspan="'+columnCount()+'">No matching orders <button>Clear filters</button></td></tr>'
 const n=Math.ceil(results.length/size)
 q('.pagebuttons').innerHTML='<button aria-label="Previous page" '+(page===0?'disabled':'')+'>'+icon('chevron-left')+'</button>'+Array.from({length:n},(_,i)=>'<button aria-label="Page '+(i+1)+'" aria-pressed="'+(i===page)+'">'+(i+1)+'</button>').join('')+'<button aria-label="Next page" '+(page>=n-1?'disabled':'')+'>'+icon('chevron-right')+'</button>'
 all('.pagebuttons button').forEach((b,i)=>b.onclick=()=>{page=i===0?page-1:i===n+1?page+1:i-1;open=null;render();let next=all('.pagebuttons button')[i];(next.disabled?all('.pagebuttons button')[page+1]:next).focus({preventScroll:true})})
 summarize();if(animate)fadeRows()
 }
 function reset(){page=0;open=null;selected.clear();render(false)}
 let status=''
 const statuses=['All statuses','Paid','Pending','Refunded']
 const setStatus=picker(q('.statuspick'),'Filter by payment status',statuses,0,i=>{
  status=i?statuses[i]:'';reset()
 })
 search.oninput=reset
 all('thead button').forEach(b=>b.onclick=()=>{dir=key===b.dataset.field?-dir:1;key=b.dataset.field;page=0;render()})
 allcheck.onchange=()=>{shown.forEach(r=>allcheck.checked?selected.add(r.id):selected.delete(r.id));summarize()}
 body.onchange=e=>{const c=e.target;c.checked?selected.add(+c.value):selected.delete(+c.value);summarize()}
 body.onclick=e=>{
 if(e.target.closest('.zero button')){search.value=status='';setStatus(0);reset();search.focus();return}
 let tr=e.target.closest('tr[data-id]');if(!tr||e.target.closest('input'))return
 if(e.target.closest('td')===tr.cells[0]){$('input',tr).click();return}
 const id=+tr.dataset.id,closing=id===open
 if(open!==null)foldRow(q('tr[data-id="'+open+'"]'),false,'',columnCount())
 open=closing?null:id
 if(!closing)foldRow(tr,true,orderDetail(shown.find(r=>r.id===id)),columnCount())
 }
 q('.export').onclick=()=>{
 const rows=selected.size?results.filter(r=>selected.has(r.id)):results
 const csv=['Order,Customer,Product,Date,Status,Amount (USD)',...rows.map(r=>[r.id,r.customer,r.product,'2026-11-'+r.date,r.status,r.amount].join(','))].join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='sample-orders.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 function fadeRows(d=0){all('tbody tr[data-id]').forEach((tr,i)=>anim(tr,{opacity:[.28,1]},210,d+i*21))}
 render(false);return {replay:fadeRows}
 },'fluid full orders')
}
function fileTree(){
 const folders=[['Brand',[['Wordmark.svg',2],['Guidelines.pdf',12]]],['Photography',[['Sunset.jpg',8],['Coast.jpg',6],['Studio.jpg',4]]],['Video',[['Intro.mp4',64],['Preview.mp4',28]]],['Documents',[['Roadmap.pdf',4],['Notes.txt',1]]]]
 tile('File tree','Tables','folder-tree','<div class="tree-top"><span></span><button>Expand all</button></div><table class="treegrid" aria-label="Project files"><thead><tr><th>Name</th><th>Size</th></tr></thead><tbody></tbody></table>',(q,all)=>{
 const expanded=new Set()
 const rows=folders.map(([name,files],i)=>{
  const row=q('tbody').insertRow()
  row.className='folder'
  row.innerHTML='<td><button aria-expanded="false">'+icon('chevron-right')+icon('folder')+name+'</button></td><td>'+files.reduce((n,f)=>n+f[1],0)+' MB</td>'
  row.onclick=e=>{if(e.target.closest('button'))toggle(i,!expanded.has(i));else $('button',row).click()}
  return row
 })
 function toggle(i,on,instant=false){
  if(on)expanded.add(i);else expanded.delete(i)
  const files=folders[i][1].map(([name,size])=>'<div class="child">'+icon(i===2?'film':i===1?'file-image':'file-text')+name+'<span>'+size+' MB</span></div>').join('')
  foldRow(rows[i],on,'<div class="branch"><div>'+files+'</div></div>',2,instant)
  $('button svg:last-child use',rows[i]).setAttribute('href','#i-'+(on?'folder-open':'folder'))
  q('.tree-top button').textContent=expanded.size===folders.length?'Collapse all':'Expand all'
 }
 q('.tree-top span').textContent='4 folders · 9 files'
 q('.tree-top button').onclick=()=>{const on=expanded.size!==folders.length;rows.forEach((_,i)=>{if(expanded.has(i)!==on)toggle(i,on)})}
 toggle(0,true,true)
 return {replay:d=>cascade(all('tbody tr'),d)}

 },'fluid half tree')
}
function budget(){
 const cats=['Design','Engineering','Marketing','Operations','Research'],budget=[3200,6500,2400,1800,1200],spent=[2370,5240,880,1000,410]
 tile('Editable budget','Tables','wallet-cards','<div class="tree-top"><span>Edit a monthly limit</span><button>Reset limits</button></div><table class="budgetgrid" aria-label="Monthly limits"><thead><tr><th>Team</th><th>Used</th><th>Limit</th></tr></thead><tbody>'+cats.map((n,i)=>'<tr><td>'+n+'</td><td><div class="usage"><i></i></div><span></span></td><td><input aria-label="'+n+' limit" type="number" min="1" max="99999" step="1" value="'+budget[i]+'"></td></tr>').join('')+'</tbody></table><div class="sum"><span>Total limit</span><strong></strong></div>',(q,all)=>{
 const inputs=all('input')
 function sync(){
 let sum=0,valid=true
 inputs.forEach((el,i)=>{
 const ok=el.value!==''&&el.validity.valid;let pct=ok?Math.round(spent[i]/+el.value*100):0;valid=valid&&ok;sum+=+el.value
 el.setAttribute('aria-invalid',!ok);all('.usage i')[i].style.width=Math.min(pct,100)+'%';all('.usage i')[i].style.background=pct>100?'var(--error,#fa5730)':'var(--accent,#2778ff)'
 all('td span')[i].textContent=ok?pct+'%':'—';all('td span')[i].title=money(spent[i])+' used'
 })
 q('.sum strong').textContent=valid?money(sum):'Enter 1–99,999';if(valid)pop(q('.sum strong'))
 }
 inputs.forEach(el=>{el.oninput=sync;el.onfocus=()=>el.select();el.onkeydown=e=>{if(e.key==='Enter')el.blur()}})
 q('.tree-top button').onclick=()=>{inputs.forEach((el,i)=>el.value=budget[i]);sync()}
 sync();return {replay:d=>all('.usage i').forEach((el,i)=>anim(el,{scale:['0 1','1 1']},600,d+i*65))}
 },'fluid half budget')
}

// Use the same curve, fill and ink in the comparison boards and the gallery.
// IDs are unique because several SVG charts can be on screen at once.
function revenueSeries(look,id,ys,width,height){
 const step=width/(ys.length-1)
 if(look==='groove'){
  // Keep each bar centered on the same date as the inspection marker.
  const bar=Math.min(22,step*.66)
  return ys.map((y,i)=>`<rect x="${i*step-bar/2}" y="${y}" width="${bar}" height="${height-y}" rx="${Math.min(4,bar/2)}" fill="var(--accent)"/>`).join('')
 }
 const straight=look==='pop'||look==='strata'||look==='premiere'
 const path=ys.map((y,i)=>{
  const x=i*step
  if(!i)return 'M0 '+y
  return straight?'L'+x+' '+y:'C'+(x-step*.55)+' '+ys[i-1]+','+(x-step*.45)+' '+y+','+x+' '+y
 }).join(' ')
 const area=path+' V'+height+' H0 Z'
 const line=look==='aura'?'url(#'+id+'-line)':'var(--accent,#267aff)'
 let nodes=''
 if(look==='halo'||look==='premiere')nodes=`<circle cx="${width}" cy="${ys.at(-1)}" r="5" fill="var(--accent)" stroke="var(--card)" stroke-width="2"/>`
 if(look==='float')nodes=ys.map((y,i)=>i%Math.ceil(ys.length/7)===0?`<circle cx="${i*step}" cy="${y}" r="4" fill="var(--card)" stroke="var(--accent)" stroke-width="2"/>`:'').join('')
 return `<defs>
 <linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--accent,#267aff)" stop-opacity=".31"/><stop offset="1" stop-color="var(--accent,#267aff)" stop-opacity=".015"/></linearGradient>
 ${look==='aura'?`<linearGradient id="${id}-line"><stop stop-color="var(--series2)"/><stop offset=".44" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--series3)"/></linearGradient>`:''}
 </defs><path fill="url(#${id})" d="${area}"/><path stroke="${line}" stroke-width="3" vector-effect="non-scaling-stroke" stroke-linejoin="round" fill="none" d="${path}"/>${nodes}`
}

function revealRevenue(group,look,play,duration,delay){
 if(look==='groove'){
  const bars=group.querySelectorAll('rect')
  bars.forEach((bar,i)=>play(bar,{transform:['scaleY(0)','scaleY(1)']},duration*.52,delay+duration*.45*i/bars.length))
 }else if(look==='halo'){
  play(group,{opacity:[0,1],transform:['translateY(12px)','none']},duration*.8,delay)
 }else{
  play(group,{clipPath:['inset(0 100% 0 0)','inset(0 0% 0 0)']},duration,delay)
 }
}

// Decorative layer shared by the sample and the full revenue card.
const metricArt='<div class="metric-art" aria-hidden="true"><i></i></div>'
function trend(){
 tile('Revenue trend','Charts','chart-spline',metricArt+'<div class="charttop"><div><strong></strong><span class="delta"></span></div>'+pillset(['7D','30D','90D'],1)+'</div><div class="plot"><div class="levels"></div><svg class="trend-svg" viewBox="0 0 600 170" preserveAspectRatio="none"><g></g></svg><div class="marker"><span></span><i></i></div><input aria-label="Inspect daily revenue" type="range" min="0" step="1"></div><div class="dates"></div>',(q,all)=>{
 // Keep the backdrop fixed to the full card while the plot animates.
 const art=q('.metric-art')
 art.closest('.tile').prepend(art)
 const values=Array.from({length:180},(_,i)=>Math.round(280+3*i+101*Math.sin(i*1.18)+76*Math.cos(i*.78)+79*Math.sin(i*.23)))
 values.splice(-30,30,460,525,494,605,610,570,667,748,693,663,705,646,580,610,749,779,854,785,816,966,919,853,903,962,940,1014,1097,1031,1078,1154)
 const slider=q('input'),group=q('g'),mark=q('.marker')
 let series,dates
 function show(i){
 const x=100*i/(series.length-1),y=100-series[i]/12
 slider.value=i;slider.setAttribute('aria-valuetext',dates[i]+' '+money(series[i]))
 mark.style.left=x+'%';mark.style.setProperty('--y',y+'%')
 q('.marker span').textContent=dates[i]+' · '+money(series[i])
 q('.marker span').style.translate=x<23?'0':x>77?'-100%':'-50%'
 q('.marker span').style.top=y<35?'calc('+y+'% + 15px)':'calc('+y+'% - 42px)'
 }
 function reveal(d=0){
 revealRevenue(group,document.body.dataset.look,anim,920,d)
 anim(mark,{opacity:[0,1]},310,d+580)
 }
 function draw(index){
 let days=[7,30,90][index]
 series=values.slice(-days);slider.max=days-1
 dates=series.map((_,i)=>new Date(2026,10,31-days+i).toLocaleDateString('en-US',{month:'short',day:'numeric'}))
 const sum=a=>a.reduce((s,n)=>s+n,0),total=sum(series),diff=(total/sum(values.slice(-days*2,-days))-1)*100
 q('strong').textContent=money(total);q('.delta').textContent=(diff>0?'↗ +':'↘ ')+diff.toFixed(1)+'%';q('.delta').title='Change from previous '+days+' days'
 group.innerHTML=revenueSeries(document.body.dataset.look,'ocean',series.map(v=>170-v/1200*170),600,170)
 q('.levels').innerHTML=[1200,900,600,300,0].map(v=>'<span><b>'+money(v)+'</b></span>').join('')
 q('.dates').innerHTML=Array.from({length:5},(_,i)=>'<span>'+dates[Math.round((days-1)*i/4)]+'</span>').join('')
 show(Math.round(.68*(days-1)));reveal();pop(q('strong'))
 }
 slider.oninput=()=>show(+slider.value)
 slider.onpointermove=e=>{if(e.pointerType==='mouse'){const r=slider.getBoundingClientRect();show(Math.max(0,Math.min(series.length-1,Math.round((e.clientX-r.x)/r.width*(series.length-1)))))}}
 choose(all('.pick button'),draw);draw(1)
 return {replay:reveal,restyle:()=>draw(all('.pick button').findIndex(b=>b.getAttribute('aria-pressed')==='true'))}
 },'fluid wide trend')
}
function donut(){
 const data=[['Direct',42,'var(--series1,#2878ff)'],['Search',28,'var(--series2,#ff6b2d)'],['Social',18,'var(--series3,#ffbd24)'],['Referral',12,'var(--series4,#19bf96)']]
 tile('Traffic sources','Charts','chart-pie','<div class="wheel"><svg viewBox="-90 -90 180 180" aria-hidden="true"></svg><div><strong></strong><small></small></div></div><div class="legends">'+data.map(([s,v,c])=>'<button><i style="background:'+c+'"></i>'+s+'<b>'+v+'%</b></button>').join('')+'</div>',(q,all)=>{
 let offset=0,current=-1
 q('.wheel svg').innerHTML=data.map(([,v,c])=>{let a=offset;offset+=v;return '<circle r="71" transform="rotate(-90)" stroke="'+c+'" fill="none" stroke-width="26" stroke-dasharray="'+(v-1)+' '+(101-v)+'" stroke-dashoffset="'+(-a)+'" pathLength="100"/>'}).join('')
 const rings=all('circle'),keys=all('.legends button')
 function focus(i){
 q('strong').textContent=number(i<0?24800:248*data[i][1]);q('small').textContent=i<0?'Visits':data[i][0]
 rings.forEach((c,j)=>{c.style.opacity=i===-1||i===j?1:.3;c.style.strokeWidth=j===i?33:26;keys[j].setAttribute('aria-pressed',current===j)})
 }
 rings.forEach((c,i)=>[c,keys[i]].forEach(b=>{
 b.onpointerenter=e=>{if(e.pointerType==='mouse')focus(i)};b.onpointerleave=()=>focus(current)
 b.onclick=()=>{current=current===i?-1:i;focus(current);pop(q('strong'))}
 }))
 function play(d){rings.forEach((c,i)=>anim(c,{strokeDasharray:['0 100',c.getAttribute('stroke-dasharray')]},630,d+i*95))}
 focus(-1);play(0);return {replay:play}
 },'fluid donut')
}
function bars(){
 tile('Weekly orders','Charts','chart-column-big','<div class="charttop"><strong></strong>'+pillset(['Online','Store'])+'</div><div class="bars">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(s=>'<button><i><b></b></i>'+s+'</button>').join('')+'</div><div class="chartfoot"></div>',(q,all)=>{
 const sets=[[76,92,58,116,85,149,107],[37,54,49,76,86,128,93]],buttons=all('.bars button')
 let active=5,set=0
 function inspect(i){active=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));q('.chartfoot').textContent=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+' · '+sets[set][i]+' orders'}
 function draw(n){set=n;let values=sets[n]
 buttons.forEach((b,i)=>{let bar=$('i',b);bar.style.height=values[i]/1.85+'%';$('b',b).textContent=values[i];b.onclick=()=>inspect(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')inspect(i)}})
 q('strong').textContent=number(values.reduce((a,b)=>a+b,0));inspect(active)
 }
 function play(d){all('.bars i').forEach((b,i)=>anim(b,{scale:['1 0','1 1']},650,d+i*48))}
 choose(all('.pick button'),draw);draw(0);play(0);return {replay:play}
 },'fluid columns')
}
function radar(){
 const point=(i,v)=>[Math.sin(i*Math.PI/3)*v,-Math.cos(i*Math.PI/3)*v]
 const poly=values=>values.map((v,i)=>point(i,v).join(',')).join(' ')
 const metrics=['Speed','Clarity','Ease','Support','Value','Design']
 tile('Product scores','Charts','radar','<div class="row">'+pillset(['Alpha','Beta','Compare'],2)+'</div><div class="spider"><svg viewBox="-145 -114 290 228">'+[20,40,60,80].map(v=>'<polygon points="'+poly(metrics.map(()=>v))+'" fill="none" stroke="var(--line)"/>').join('')+metrics.map((m,i)=>'<line x2="'+point(i,80)[0]+'" y2="'+point(i,80)[1]+'" stroke="var(--line)"/>').join('')+'<polygon class="alpha"/><polygon class="beta"/></svg>'+metrics.map((m,i)=>'<button style="left:'+(50+point(i,111)[0]/2.9)+'%;top:'+(50+point(i,99)[1]/2.28)+'%">'+m+'</button>').join('')+'</div><div class="radar-key"></div>',(q,all)=>{
 const sets=[[89,64,84,78,47,95],[58,86,57,49,92,60]],polys=[q('.alpha'),q('.beta')]
 let active=0,mode=2
 function show(n){
 active=n;all('.spider button').forEach((b,i)=>b.setAttribute('aria-pressed',n===i))
 q('.radar-key').innerHTML=sets.map((s,i)=>mode===2||mode===i?'<span>'+['Alpha','Beta'][i]+' '+s[active]+'/100</span>':'').join('')
 }
 function play(d){polys.forEach((p,i)=>anim(p,{scale:[0,1.06,1]},710,d+i*100))}
 polys.forEach((p,i)=>p.setAttribute('points',poly(sets[i].map(v=>v*.8))))
 all('.spider button').forEach((b,i)=>{b.onclick=()=>show(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)}})
 choose(all('.pick button'),i=>{mode=i;polys.forEach((p,j)=>p.style.opacity=i===2||i===j?1:0);show(active);play(0)})
 show(0);play(0);return {replay:play}
 },'fluid radar')
}
function heatmap(){
 const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
 tile('Activity heatmap','Charts','grid-3x3','<div class="charttop"><strong></strong>'+pillset(['Views','Clicks'])+'</div><div class="heat"></div><div class="heat-foot"><span></span><div>Less '+[0,1,2,3,4].map(n=>'<i class="l'+n+'"></i>').join('')+' More</div></div>',(q,all)=>{
 let current=42,mode=0
 const cells=Array.from({length:84},(_,i)=>[Math.round(80+720*(Math.sin(i*5.6+1)*.35+.52)*((i%12+1)/12+.25)),Math.round(5+55*(Math.cos(i*7.7)*.45+.54))])
 const label=i=>days[Math.floor(i/12)]+' '+String(i%12*2).padStart(2,'0')+':00'
 function show(i){current=i;let buttons=all('.heat button');buttons.forEach((b,j)=>{b.tabIndex=i===j?0:-1;b.setAttribute('aria-pressed',i===j)})
 q('strong').textContent=number(cells[i][mode]);q('.heat-foot span').textContent=label(i)}
 function play(d){all('.heat button').forEach((b,i)=>anim(b,{scale:[.1,1],opacity:[0,1]},430,d+i%12*30+Math.floor(i/12)*14))}
 function draw(n){
 mode=n;q('.heat').innerHTML=days.map((day,j)=>'<span>'+day+'</span>'+cells.slice(j*12,j*12+12).map((v,k)=>'<button class="l'+Math.min(4,Math.floor(v[n]/[150,12][n]))+'" aria-label="'+label(j*12+k)+' · '+v[n]+[' views',' clicks'][n]+'"></button>').join('')).join('')+'<span></span>'+['00','04','08','12','16','20'].map(t=>'<small>'+t+'</small>').join('')
 all('.heat button').forEach((b,i)=>{
 b.onclick=()=>show(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')show(i)}
 b.onkeydown=e=>{let diff={ArrowLeft:-1,ArrowRight:1,ArrowUp:-12,ArrowDown:12}[e.key];if(diff){e.preventDefault();let next=Math.max(0,Math.min(83,i+diff));show(next);all('.heat button')[next].focus()}}
 });show(current);play(0)
 }
 choose(all('.pick button'),draw);draw(0);return {replay:play}
 },'fluid heatmap')
}
trend();donut();orders();fileTree();budget();bars();radar();heatmap()

tile('Date picker','Forms','calendar-days','<div class="cal"><div><button aria-label="Previous month">@chevron-left</button><b></b><button aria-label="Next month">@chevron-right</button></div><div class="days"></div><output></output></div>',(q,all)=>{
 let chosen=new Date(2026,10,18),view=new Date(2026,10,1)
 function draw(dir=1){
 const y=view.getFullYear(),m=view.getMonth(),days=new Date(y,m+1,0).getDate(),offset=(view.getDay()+6)%7
 q('.cal b').textContent=view.toLocaleDateString('en-US',{month:'long',year:'numeric'})
 q('.days').innerHTML='MTWTFSS'.split('').map(c=>'<span>'+c+'</span>').join('')+'<i></i>'.repeat(offset)+Array.from({length:days},(_,i)=>'<button aria-label="'+new Date(y,m,i+1).toLocaleDateString('en-US',{dateStyle:'long'})+'" aria-pressed="'+(chosen.getTime()===new Date(y,m,i+1).getTime())+'">'+(i+1)+'</button>').join('')
 all('.days button').forEach((b,i)=>b.onclick=()=>{chosen=new Date(y,m,i+1);all('.days button').forEach(o=>o.setAttribute('aria-pressed',o===b));pop(b);update()})
 anim(q('.days'),{opacity:[0,1],transform:['translateX('+dir*25+'px)','none']},370)
 update()
 }
 function update(){q('output').textContent=chosen.toLocaleDateString('en-US',{dateStyle:'full'})}
 all('.cal>div:first-child button').forEach((b,i)=>b.onclick=()=>{let dir=i?1:-1;view.setMonth(view.getMonth()+dir);draw(dir)})
 draw();return {replay:()=>draw()}
},'formbox')
tile('Multi-select','Forms','list-checks','<div class="check-list"><div class="tree-top"><strong></strong><button></button></div>'+['Product design','Engineering','Research','Marketing'].map((s,i)=>'<label><i style="background:'+['var(--series2,#fe6836)','var(--series1,#187dff)','var(--series4,#19bc92)','var(--series3,#f9b820)'][i]+'"></i>'+s+'<input type="checkbox" '+(i%2?'':'checked')+'></label>').join('')+'</div>',(q,all)=>{
 const inputs=all('input')
 function sync(){let count=inputs.filter(c=>c.checked).length;q('strong').textContent=count+' of 4 teams';q('.tree-top button').textContent=count===4?'Clear all':'Select all'}
 inputs.forEach(c=>c.onchange=sync)
 q('.tree-top button').onclick=()=>{let check=!inputs.every(c=>c.checked);inputs.forEach(c=>c.checked=check);sync()}
 sync();return {replay:d=>cascade(all('label'),d)}
},'formbox')
tile('Star rating','Forms','star','<div class="stack rating"><strong></strong><div class="row">'+[1,2,3,4,5].map(n=>'<button aria-label="'+n+' stars">@star</button>').join('')+'</div><output></output></div>',(q,all)=>{
 let rating=4
 function paint(n){
 all('button').forEach((b,i)=>{b.classList.toggle('gold',n>i);b.setAttribute('aria-pressed',rating===i+1)})
 q('strong').textContent=n+'.0';q('output').textContent=['Unrated','Poor','Fair','Okay','Very good','Excellent'][n]
 }
 all('button').forEach((b,i)=>{b.onpointerenter=e=>{if(e.pointerType==='mouse')paint(i+1)};b.onpointerleave=()=>paint(rating)
 b.onclick=()=>{rating=rating===i+1?0:i+1;paint(rating);pop(b);pop(q('strong'))}})
 paint(4);return {replay:d=>all('.gold').forEach((b,i)=>anim(b,{scale:[.4,1.14,1]},530,d+70*i))}
},'formbox')
tile('Quantity stepper','Forms','shopping-bag','<div class="stack qty"><div class="bag">@shopping-bag</div><b>Studio tote</b><span>$24 each</span><div class="row counter"><button aria-label="Remove one">@minus</button><strong></strong><button aria-label="Add one">@plus</button></div><output></output></div>',(q,all)=>{
 let count=2
 function show(delta){
 count+=delta;q('strong').textContent=count;all('button')[0].disabled=count<=1;all('button')[1].disabled=count>=99
 q('output').textContent=money(count*24)+' total';spring(q('strong'),delta*12,0);pop(q('output'))
 }
 all('button').forEach((b,i)=>b.onclick=()=>show(i?1:-1));show(0)
 return {replay:()=>{pop(q('.bag'));spring(q('strong'),15,0)}}
},'formbox')
