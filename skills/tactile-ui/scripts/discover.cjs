// Executed in the preview page. Do not annotate or change the application's DOM.
function discover(overrides={}){
 const all=(selector,root=document)=>[...root.querySelectorAll(selector)]
 const visible=el=>el&&el.checkVisibility({visibilityProperty:true})&&el.getClientRects().length&&
  !el.closest('[hidden],[inert],tr[aria-hidden=true],[data-audit-skip]')&&(el instanceof SVGElement||el.getBoundingClientRect().height>0)
 const list=(s,root)=>all(s,root).filter(visible)
 const first=(s,root)=>list(s,root)[0]
 const name=el=>(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')?.split(/\s+/).map(id=>document.getElementById(id)?.textContent).join(' ')||el.title||el.innerText||'').trim().replace(/\s+/g,' ')
 const path=el=>{
  if(!el)return
  const parts=[]
  while(el&&el!==document.documentElement){
   if(el.id&&document.querySelectorAll('#'+CSS.escape(el.id)).length===1){parts.unshift('#'+CSS.escape(el.id));break}
   parts.unshift(el.localName+':nth-child('+([...el.parentElement.children].indexOf(el)+1)+')')
   el=el.parentElement
  }
  return parts.join('>')
 }
 const roles={},motion={},actions={},limited=[]
 const add=(role,items,out=roles)=>{
  const found=[...new Set(items.filter(visible))]
  if(found.length>60)limited.push(role)
  if(found.length)out[role]=found.slice(0,60).map(path).join(',')
 }
 const buttons=list('button,[role=button],[role=tab],[role=radio],[role=combobox]')
 const candidates=(role,items)=>overrides[role]?list(overrides[role]):items
 const allowed=el=>el&&!el.disabled&&!el.closest('a,form,[download],[aria-disabled=true],[data-audit-skip]')&&
  !el.hasAttribute('form')&&!/\b(delete|destroy|remove|refund|charge|pay|buy|send|publish|save|submit|download|export|archive|confirm|logout|subscribe|purchase|transfer|sign out|reset)\b/i.test(name(el)+' '+el.innerText)
 const safe=buttons.filter(allowed)
 const action=(key,el)=>{if(allowed(el))actions[key]=path(el)}
 const toggler=safe.find(el=>/^(?:(?:switch|change) to |toggle )?(?:dark|light)(?: mode| theme)?$|^toggle theme$/i.test(name(el)))
 action('theme',toggler)
 let dark
 if(toggler){
  const label=name(toggler)
  if(toggler.hasAttribute('aria-pressed')&&/dark|light/i.test(label))dark=(toggler.getAttribute('aria-pressed')==='true')===/dark/i.test(label)
  else if(/dark|light/i.test(label))dark=/light/i.test(label)
 }
 const declared=first('[data-theme=light],[data-theme=dark]')
 if(declared)dark=declared.dataset.theme==='dark'
 const replay=safe.find(el=>/^replay( (motion|animation[s]?|dashboard))?$/i.test(name(el)))
 action('replay',replay)
 const primaries=candidates('Primary action',buttons.filter(el=>el.matches('.primary,.btn-primary,.export,[data-variant=primary],[data-variant=default],[class~="bg-primary"],[data-role=primary]')))
 add('Primary action',primaries)
 action('primary',primaries.find(allowed))
 const passive=primaries.find(el=>!el.matches(':disabled,[aria-disabled=true]'))
 if(!actions.primary&&passive)actions.passive=path(passive)
 const boxes=candidates('Checkbox',list('input[type=checkbox],[role=checkbox]'))
 add('Checkbox',boxes.filter(el=>!el.matches(':checked,[aria-checked=true],:indeterminate')))
 const selectable=boxes.filter(el=>allowed(el)&&!el.matches(':indeterminate')&&
  (el.closest('table,[role=grid],[role=listbox]')||/^(select|toggle|check)\b/i.test(name(el))))
 action('check',selectable.find(el=>el.closest('tbody'))||selectable[0])
 const fields=list('input[type=search],[role=searchbox],input[placeholder*="search" i],input[aria-label*="search" i]')
 add('Search',fields.map(el=>el.closest('label,.search,.finder,[role=search],.search-field')||el))
 const menus=candidates('Filter',buttons.filter(el=>!el.closest('tr,[role=row]')&&
  (el.matches('[aria-haspopup=menu],[aria-haspopup=listbox],[role=combobox],.filter-trigger,.statuspick')||
   (el.matches('[aria-expanded]')&&/status|filter|sort|show|choose|options/i.test(name(el))))))
 add('Filter',menus)
 action('menu',menus.find(el=>allowed(el)&&el.getAttribute('aria-expanded')!=='true'))
 action('sort',safe.find(el=>el.closest('th[aria-sort],[role=columnheader][aria-sort]')))
 action('row',safe.find(el=>el.closest('tbody tr,[role=row]')&&el.matches('[aria-expanded=false]:not([aria-haspopup])')))
 const pages=buttons.filter(el=>el.closest('.pager,.pagebuttons,.pagination,nav[aria-label*="page" i],nav[aria-label*="pagination" i]'))
 const selected='[aria-pressed=true],[aria-current=page],[aria-current=true]'
 add('Selected page',pages.filter(el=>el.matches(selected)))
 add('Page button',pages.filter(el=>!el.matches(selected)&&/^\d+$/.test(el.innerText.trim())))
 action('page',pages.find(el=>allowed(el)&&/^next( page)?$/i.test(name(el)))||
  pages.find(el=>allowed(el)&&!el.matches(selected)&&/^\d+$/.test(el.innerText.trim())))
 action('dialog',safe.find(el=>/^(open|show|preview|view) (a )?(dialog|modal|preview|details|information|info)$/i.test(name(el))))
 action('toast',safe.find(el=>/^(show|preview|test|trigger) (a )?((success|error|info|warning) )?(toast|notification)$/i.test(name(el))))
 const tabs=list('[role=tab],.period button,.pick button,[aria-label*="period" i] button')
 action('tab',tabs.find(el=>allowed(el)&&el.matches('[aria-selected=false],[aria-checked=false],[aria-pressed=false]')))
 const panels=list('article,section,[data-slot=card],.card,.panel,.tile').filter(el=>
  first('h2,h3,[data-slot=card-title]',el)&&first('table,.plot,.ring,.wheel,[role=grid]',el)&&
  !first('article,[data-slot=card],.card,.panel,.tile',el))
 const trend=panels.filter(el=>first('.plot',el))
 const others=panels.filter(el=>!trend.includes(el))
 const heading=el=>first('h2,h3,[data-slot=card-title]',el)
 add('Panel',others);add('Trend',trend);add('Heading',others.map(heading));add('Trend heading',trend.map(heading))
 add('Card heading',panels.map(heading))
 add('Revenue value',trend.map(el=>first('.summary strong,.charttop strong,strong',el)))
 const rows=list('tbody tr,[role=row]').filter(el=>el.cells?el.cells.length>1:el.querySelectorAll('[role=gridcell],[role=cell]').length>1)
 for(const [role,selector] of Object.entries({
  'Header edge':'thead tr:first-child th:first-child,[role=row] > [role=columnheader]:first-child','Avatar':'tbody .avatar,tbody .customer i',
  Status:'tbody .tag,tbody .status-badge',Plot:'.plot',Ring:'.wheel,.ring:has(svg)',
  'Donut value':'.wheel strong,.ring strong',Axis:'.axis,.dates',
  Legend:'button.legend,.legend button,.legends button',Period:'.period:has(button),.trend .pick',
  'Period button':'.period button:is([aria-pressed=false],[aria-checked=false]),.trend .pick button[aria-pressed=false]',
  Menu:'[role=menu],[role=listbox],.choices,.choice-menu',Dialog:'dialog[open],[role=dialog]',
  Alert:'[role=alert]:not(.toast),.notice',Toast:'.toast,[data-sonner-toast]'
 }))add(role,list(selector))
 add('Paid',list('tbody .tag,tbody .status-badge').filter(el=>/^paid$/i.test(name(el))))
 add('Body cell',rows.map(row=>first('td.product',row)||[...row.cells||row.querySelectorAll('[role=gridcell],[role=cell]')].find(c=>!c.childElementCount&&c.textContent.trim()&&!c.matches('.id,.date,.amount')&&!/^[#$\d]/.test(c.textContent.trim()))||first('td.customer',row)))
 const stages=panels.map(el=>first('.stage',el))
 if(replay){
  add('stages',stages,motion)
  add('rows',rows,motion)
  add('arcs',list('.ring circle,.wheel circle'),motion)
  add('marker',list('.plot .marker'),motion)
  add('curve',list('.plot').map(el=>first('.curve,svg > g',el)),motion)
 }
 return {roles,motion,actions,dark,limited,excluded:buttons.length-safe.length}
}
module.exports=discover
