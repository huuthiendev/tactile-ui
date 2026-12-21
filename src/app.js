const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)]
const icon=n=>'<svg aria-hidden="true" class="i"><use href="#i-'+n+'"/></svg>'
const markup=s=>s.replace(/@([a-z0-9-]+)/g,(_,n)=>icon(n))
for(const el of $$('header,.toolbar,.foot'))el.innerHTML=markup(el.innerHTML)
/*MOTION*/
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)')
const reduced={get matches(){return systemMotion.matches||motionMode==="still"}}
let speed=1, audio, effects=false
function sound(){audio??=new AudioContext();if(audio.state==='suspended')audio.resume();return audio}
function tone(hz,len=.12,volume=.045,when=0){
 const a=sound(), o=a.createOscillator(), v=a.createGain(), t=a.currentTime+when
 o.frequency.value=hz;v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(volume,t+Math.min(.025,len/5));v.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(v).connect(a.destination);o.start(t);o.stop(t+len);return o
}
document.addEventListener('click',e=>{if(effects&&e.target.closest('button'))tone(580,.075)},true)
$('#sound').onclick=e=>{effects=!effects;$('#sound').innerHTML=icon(effects?'volume-2':'volume-x');$('#sound').setAttribute('aria-pressed',effects);if(effects)tone(820)}
$$('.themes button').forEach((b,i)=>b.onclick=()=>{
 document.documentElement.classList.toggle('dark',!!i)
 $$('.themes button').forEach(o=>o.setAttribute('aria-pressed',b===o));pop($('.i',b))
})
/*CONTROLS*/
function anim(el,k,ms=450,delay=0,easing='cubic-bezier(.2,.8,.2,1)'){
 if(!reduced.matches)return runMotion(el,k,ms/speed,delay/speed,easing,motionMode)
}
const pop=el=>anim(el,{scale:[.82,1.07,1]},470)
function spring(el,from,to,ms=650){
 const frames=Array.from({length:60},(_,i)=>{let t=i/59;return {transform:'translateY('+(i===59?to:to+(from-to)*Math.exp(-7*t)*(Math.cos(t*9)+.78*Math.sin(t*9)))+'px)'}})
 el.style.transform=frames.at(-1).transform;anim(el,frames,ms,0,'linear')
}
const grid=$('.grid'),dialog=$('dialog'),items=[]
const observe=new ResizeObserver(entries=>entries.forEach(({target,contentRect:r})=>target.style.setProperty('--size',Math.min((r.width-20)/300,(r.height-78)/267,target.parentElement===grid?1:1.32))))
function tile(name,type,ico,content,setup,layout=''){
 const card=document.createElement('article');card.className='tile '+layout;card.dataset.group=type
 card.innerHTML=markup('<div class="cap"><h2>@'+ico+' '+name+'</h2><button aria-label="Expand '+name+'" title="Expand">@maximize-2</button></div><div class="stage">'+content+'</div>')
 grid.append(card);if(!layout.includes('fluid'))observe.observe(card)
 const root=$('.stage',card),button=$('.cap button',card)
 const config=setup(s=>$(s,root),s=>$$(s,root),root)||{}
 const item={card,type,root,...config};items.push(item)
 button.onclick=()=>{
 if(dialog.open){dialog.close();return}
 let placeholder=document.createComment(name);card.replaceWith(placeholder);$('#zoom').append(card)
 button.innerHTML=icon('minimize-2');button.setAttribute('aria-label','Collapse '+name); button.title='Collapse'
 dialog.setAttribute('aria-label',name);dialog.showModal();anim(dialog,{transform:['translateY(14px) scale(.9)','none'],opacity:[0,1]},350)
 dialog.onclose=()=>{placeholder.replaceWith(card);button.innerHTML=icon('maximize-2');button.title='Expand';button.setAttribute('aria-label','Expand '+name);button.focus({preventScroll:true})}
 $('#again').onclick=()=>replay(item)
 }
}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
$('#close').onclick=()=>dialog.close()
function replay(item,d=0){
 anim(item.root,{transform:['translateY(8px) scale(.95)','none'],opacity:[0,1]},450,d)
 item.replay?.(d)
}
$('.replay').onclick=()=>{anim($('.replay svg'),{transform:['rotate(0)','rotate(-360deg)']},550);items.filter(i=>!i.card.hidden).forEach((i,n)=>replay(i,n%3*80))}
$$('nav button').forEach((b,n)=>b.onclick=()=>{
 $$('nav button').forEach(o=>o.setAttribute('aria-pressed',b===o))
 const old=items.map(i=>i.card.getBoundingClientRect())
 items.forEach(i=>{i.card.hidden=n!==0&&i.type!==b.textContent.trim();if(i.card.hidden)i.hide?.()})
 items.forEach(({card},j)=>{if(card.hidden)return;let r=card.getBoundingClientRect(),p=old[j]
 anim(card,p.width?{transform:['translate('+(p.x-r.x)+'px,'+(p.y-r.y)+'px)','none']}:{scale:[.92,1],opacity:[0,1]},460)})
})
function burst(el,colors=['#fe542b','#ffb000','#ffcc27','#ff813a']){
 if(reduced.matches||motionMode==='fade')return
 if(document.body.dataset.look!=='luma')colors=[1,2,3,4].map(i=>'var(--series'+i+')')
 for(let i=0;i<22;i++){
 let a=i*2.4, x=Math.cos(a)*(65+i*2),y=Math.sin(a)*53-32,p=document.createElement('i')
 p.style.cssText='position:absolute;pointer-events:none;z-index:10;width:6px;height:9px;left:50%;top:43%;border-radius:2px;background:'+colors[i%colors.length]
 el.append(p);anim(p,[{transform:'scale(.1)'},{transform:'translate('+x+'px,'+y+'px) rotate(160deg)',opacity:1,offset:.55},{transform:'translate('+1.13*x+'px,'+(y+48)+'px) rotate(360deg)',opacity:0}],780,0,'cubic-bezier(.15,.52,.32,1)').onfinish=()=>p.remove()
 }
 if(effects)[720,910,1080].forEach((hz,i)=>tone(hz,.24,.033,i*.075))
}
/*GALLERY*/
const waves='<svg class="waves" viewBox="0 0 250 148">'+Array.from({length:46},(_,i)=>'<path d="M'+(-72+i*2)+' 180 C'+(40+i*2)+' '+(10+i*4)+' '+(155+i)+' '+(218-i*5)+' 275 '+(3+i*2)+'"/>').join('')+'</svg>'
const bank=['4289','8512','0764'].map((num,i)=>'<span class="bank b'+i+'">'+waves+'<strong>Forma</strong><svg width="22" height="24" viewBox="0 0 22 24" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round">'+[0,1,2,3].map(k=>'<path d="M'+(3+k*4)+' '+(9-2*k)+'q'+(2+1.1*k)+' '+(3+2*k)+' 0 '+(6+4*k)+'"/>').join('')+'</svg><span class="chip"></span><span class="num">•••• &nbsp;'+num+'</span><b>VISA</b></span>').join('')
tile('Card wallet','Widgets','wallet','<div class="stack"><button class="deck" aria-label="Show next card">'+bank+'</button><div class="dots row">'+[1,2,3].map(n=>'<button aria-label="Show card '+n+'"></button>').join('')+'</div></div>',(q,all)=>{
 let index=0,x=null,dragged=false
 const cards=all('.bank'),dots=all('.dots button'),deck=q('.deck')
 function show(n,initial=false){
 index=(n+3)%3
 cards.forEach((c,i)=>{let r=(i-index+3)%3, prev=+c.dataset.pos
 c.style.zIndex=3-r;c.dataset.pos=r;c.style.transform='translateY('+(-20*r)+'px) scale('+(1-r*.074)+')'
 if(!initial&&prev!==r){
 c.getAnimations().forEach(a=>a.cancel())
 const from='translateY('+(-20*prev)+'px) scale('+(1-prev*.074)+')'
 if(prev===0){
  anim(c,[{transform:from,zIndex:4,opacity:1},{transform:'translate(-23px,39px) rotate(-7deg) scale(.95)',zIndex:4,opacity:1,offset:.3},{transform:'translate(-25px,37px) rotate(-6deg) scale(.94)',zIndex:0,opacity:.4,offset:.42},{transform:c.style.transform,zIndex:3-r,opacity:1}],660,0,'ease-in-out')
  Array.from(c.children).forEach(el=>anim(el,[{visibility:'visible'},{visibility:'visible'}],245))
 }else{
  anim(c,[{transform:from},{transform:'translate(10px,-51px) rotate(3deg) scale(.94)',offset:.36},{transform:c.style.transform,offset:.83},{transform:'translateY(-3px)',offset:.91},{transform:c.style.transform}],620,0,'ease-in-out')
  if(r===0)Array.from(c.children).forEach(el=>anim(el,{opacity:[0,1]},220,160))
 }
 }
 dots[i].setAttribute('aria-pressed',!r)
 })
 deck.setAttribute('aria-label','Card ending '+['4289','8512','0764'][index]+', show next card')
 }
 dots.forEach((b,i)=>b.onclick=()=>show(i))
 deck.onpointerdown=e=>{x=e.clientX;dragged=false;deck.setPointerCapture(e.pointerId)}
 deck.onpointerup=e=>{if(x!==null&&Math.abs(e.clientX-x)>22){dragged=true;show(index+(e.clientX<x?1:-1))}x=null}
 deck.onclick=e=>{if(!dragged||!e.detail)show(index+1);dragged=false}
 show(0,true)
 return {replay(d){cards.forEach((c,i)=>anim(c,{transform:['translateY(22px) scale(.9)',c.style.transform]},650,d+80*(2-c.dataset.pos),'cubic-bezier(.18,.82,.2,1.16)'))}}
})
const rings=[['#ff3a1c','#ff7752'],['#71cf09','#a2ed25'],['#009ee9','#29d6ff']].map(([base,light],i)=>{
 const color='--series'+(i+1)
 return ['var('+color+','+base+')','color-mix(in srgb,var('+color+','+light+') 84%,white)']
})
function ring([a,b],i){
 let r=78-i*22
 return '<defs><linearGradient id="arc'+i+'" x2="1" y2="1"><stop stop-color="'+b+'"/><stop offset="1" stop-color="'+a+'"/></linearGradient></defs><circle r="'+r+'" stroke="'+a+'" opacity=".15"/><circle class="arc" r="'+r+'" stroke="url(#arc'+i+')" stroke-linecap="round" transform="rotate(-90)" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/><path d="M-5 0h10m-4-4 4 4-4 4" transform="translate(0 -'+r+') rotate('+(i===2?-90:0)+')" stroke="#171717" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>'
}
tile('Activity rings','Widgets','chart-no-axes-column','<div class="stack"><div class="row act"><svg width="170" viewBox="-90 -90 180 180" fill="none" stroke-width="19">'+rings.map(ring).join('')+'</svg><div>'+['Move','Exercise','Stand'].map((n,i)=>'<div class="stat"><label><i style="background:'+rings[i][0]+'"></i>'+n+'</label><b></b> '+['kcal','min','hrs'][i]+'</div>').join('')+'</div></div><div class="week row">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(n=>'<button aria-label="'+n+'">'+n[0]+'</button>').join('')+'</div></div>',(q,all)=>{
 const values=[[390,39,6],[580,51,11],[293,33,7],[482,38,9],[574,52,10],[424,45,8],[330,28,6]]
 let day=3
 function select(n,d=0){
 day=n;all('.week button').forEach((b,i)=>b.setAttribute('aria-pressed',i===day))
 all('.arc').forEach((c,i)=>{let prev=getComputedStyle(c).strokeDashoffset,num=values[n][i],offset=100-100*num/[640,60,16][i]
 c.style.strokeDashoffset=offset;anim(c,{strokeDashoffset:[d?'100px':prev,offset+'px']},850,d+i*80)
 let target=all('.stat b')[i],old=target.textContent
 target.textContent=num
 if(old&&!reduced.matches){
  let ghost=document.createElement('span');ghost.textContent=old;ghost.className='old';target.parentNode.append(ghost)
  anim(ghost,{transform:['none','translateY(-14px)'],opacity:[1,0]},220,d+i*50).onfinish=()=>ghost.remove()
 }
 anim(target,{transform:['translateY(14px)','none'],opacity:[0,1]},370,d+i*50)})
 }
 all('.week button').forEach((b,i)=>b.onclick=()=>select(i));select(day)
 return {replay:d=>select(day,d+1)}
})

function landscape(canvas,n){
 const ctx=canvas.getContext('2d'),pal=[['#fc5422','#ffbe70','#ffe7a8','#e84311','#a02b17','#501d1b','#1d1919'],['#187ab3','#f9d4a9','#fff7bc','#51798d','#265064','#1a3542','#0c202e'],['#f0b23b','#fae6af','#fffcdb','#b4b35c','#587447','#224332','#0a211a']][n]
 // Tint the album illustration with the same permanent inks as the wallet.
 const css=getComputedStyle(canvas)
 if(css.getPropertyValue('--art')){
  const tint=i=>css.getPropertyValue(i<2?'--warm':i<4?'--art':'--deep')
  pal.forEach((color,i)=>{if(i!==2)pal[i]='color-mix(in srgb,'+tint(i)+' 65%,'+color+')'})
 }
 let seed=78+n,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 let g=ctx.createLinearGradient(0,0,0,370);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);ctx.fillStyle=g;ctx.fillRect(0,0,500,500)
 ctx.fillStyle=pal[2];ctx.beginPath();ctx.arc(294-60*n,206,87,0,Math.PI*2);ctx.fill()
 for(let k=0;k<4;k++){
 let jag=0
 ctx.fillStyle=pal[k+3];ctx.beginPath();ctx.moveTo(0,500)
 for(let x=0;x<=500;x++){
 jag=jag*.96+rand()*5-2.5
 let y=244+k*55+Math.sin(x*.009+k*4+n)*49+Math.sin(x*.039+k)*7+jag
 ctx.lineTo(x,y)
 if(k>1&&rand()<.35){let h=rand()*30+5;ctx.fillRect(x,y-h,1,h+4);for(let i=1;i<h;i+=2)ctx.fillRect(x-rand()*i*.13,y-h+i,i*.24,3)}
 }ctx.lineTo(500,500);ctx.fill()
 }
 for(let j=0;j<7;j++){let x=64+rand()*111,y=94+rand()*62;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+6,y,x+10,y+5);ctx.quadraticCurveTo(x+13,y,x+21,y-2);ctx.quadraticCurveTo(x+13,y+2,x+10,y+9);ctx.fill()}
 const pic=ctx.getImageData(0,0,500,500)
 for(let i=0;i<pic.data.length;i+=4){let v=(rand()-.5)*34;for(let j=0;j<3;j++)pic.data[i+j]+=v}
 ctx.putImageData(pic,0,0)
}
tile('Now playing','Widgets','music-2','<div class="stack"><div class="album"><div class="vinyl"></div><canvas width="500" height="500"></canvas></div><div class="track"></div><div class="artist"></div><div class="row transport"><button aria-label="Previous track">@skip-back</button><button class="play" aria-label="Play music">@play</button><button aria-label="Next track">@skip-forward</button></div></div>',(q,all)=>{
 let id=0,timer,step=0,notes=[],spin
 const tracks=[['Golden Hour','Sora',[0,7,11,14,19,14,11,7]],['Blue Drift','Aoi',[0,3,10,14,19,22,17,12]],['Pine Trails','Mori',[0,5,9,16,21,16,12,9]]]
 function next(){
 let k=step++%8, f=[196,164.81,220][id]*2**([0,-5,-3,-7][Math.floor(step/8)%4]/12)
 notes=notes.filter(o=>!o.ended)
 const add=(freq,len,vol)=>{let o=tone(freq,len,vol);o.onended=()=>o.ended=true;notes.push(o)}
 add(f*2**(tracks[id][2][k]/12),1.48,.056);if(!(k%4))add(f/2,2.1,.08)
 }
 function toggle(on){
 clearInterval(timer);timer=null;notes.forEach(o=>o.stop());notes=[];spin?.cancel()
 if(on){next();timer=setInterval(next,[330,440,260][id]);if(!reduced.matches)spin=q('.vinyl').animate({transform:['rotate(0)','rotate(360deg)']},{duration:3000,iterations:Infinity})}
 q('.album').classList.toggle('playing',on);q('.play').innerHTML=icon(on?'pause':'play');q('.play').setAttribute('aria-label',on?'Pause music':'Play music')
 }
 function change(delta){id=(id+delta+3)%3;step=0;landscape(q('canvas'),id);q('.track').textContent=tracks[id][0];q('.artist').textContent=tracks[id][1]
 if(timer)toggle(true);anim(q('canvas'),{transform:['translateX(25px)','none'],opacity:[.5,1]});pop(q('.track'))}
 change(0);all('.transport button').forEach((b,i)=>b.onclick=()=>i===1?toggle(!timer):change(i-1))
 return {restyle:()=>landscape(q('canvas'),id),replay:d=>anim(q('.vinyl'),{translate:['-55px','4px','0px']},740,d),hide:()=>toggle(false)}
})

const fire='<svg class="fire" viewBox="0 0 120 120"><defs><linearGradient id="hot" x1=".2" y1="1" x2=".8" y2=".05"><stop stop-color="#ffc409"/><stop offset=".49" stop-color="#ff7600"/><stop offset="1" stop-color="#ff3722"/></linearGradient><linearGradient id="core" x1=".4" y1=".2" x2=".55" y2="1"><stop stop-color="#fffb9e"/><stop offset="1" stop-color="#ffb300"/></linearGradient></defs><g fill="url(#hot)"><path d="M44 9Q41 2 51 6C72 16 80 32 79 48Q90 44 92 31Q93 26 97 32C133 85 96 114 62 114C21 114 4 80 19 49Q21 44 23 50L31 60C27 40 55 32 44 9Z"/><path d="M14 14q-8 13 5 14 6-6-5-14M107 9q-13 10-4 14 7 0 4-14"/></g><path fill="url(#core)" d="M58 51C62 76 33 78 43 100C52 121 88 111 84 86Q79 95 75 92C80 79 74 61 58 51Z"/></svg>'
tile('Daily streak','Feedback','flame','<div class="stack">'+fire+'<div class="count"><span>7</span> day streak</div><div class="small">Keep the momentum going</div><button class="primary claim">Claim reward</button></div>',(q,all,root)=>{
 function ignite(){anim(q('.fire'),{transform:['scale(.7) translateY(8px)','scale(1.12) translateY(-6px)','scale(1)']},570)}
 q('.claim').onclick=()=>{
 let claimed=q('.claim').classList.toggle('done')
 q('.count span').textContent=claimed?8:7;spring(q('.count span'),claimed?17:-17,0)
 q('.claim').innerHTML=claimed?icon('check')+' Claimed · Reset':'Claim reward'
 q('.small').textContent=claimed?'You earned a bonus day':'Keep the momentum going'
 pop(q('.claim'));ignite();if(claimed)burst(root)}
 return {replay:()=>{ignite();burst(root);spring(q('.count span'),20,0)}}
})
const digits='<span class="digit">0</span>'
tile('Focus timer','Widgets','timer','<div class="stack"><div class="segments"><button>Focus</button><button>Break</button></div><div class="flip row">'+digits.repeat(2)+'<b></b>'+digits.repeat(2)+'</div><div class="timerbar row"><button class="primary start">@play Start</button><button class="icon reset" aria-label="Reset timer">@rotate-ccw</button></div></div>',(q,all)=>{
 let mode=0,time=1500,interval,end
 const controls=all('.segments button')
 function draw(force=false){
 let digits=('0'+Math.floor(time/60)).slice(-2)+('0'+time%60).slice(-2)
 all('.digit').forEach((el,i)=>{if(!force&&el.textContent===digits[i])return;el.textContent=digits[i];anim(el,{transform:['perspective(150px) rotateX(80deg)','perspective(150px) rotateX(-7deg)','none']},340,force?i*60:0)})
 q('.start').innerHTML=interval?icon('pause')+' Pause':icon('play')+(time===0?' Restart':' Start')
 }
 function stop(){clearInterval(interval);interval=null}
 function reset(i){mode=i;time=i?300:1500;stop();controls.forEach((b,n)=>b.setAttribute('aria-pressed',i===n));draw(true)}
 controls.forEach((b,i)=>b.onclick=()=>reset(i))
 q('.reset').onclick=()=>reset(mode)
 q('.start').onclick=()=>{if(interval)stop();else{
 if(time===0)reset(mode);end=Date.now()+time*1000;interval=setInterval(()=>{let now=Math.max(0,Math.ceil((end-Date.now())/1000));if(now===time)return;time=now;if(!now){stop();if(effects)tone(880,.6)}draw()},180)}
 draw()}
 reset(0);return {replay:()=>draw(true)}
})
const ranges=['Brightness','Volume','Airflow']
tile('Sliders','Controls','sliders-horizontal','<div class="meters">'+ranges.map((n,i)=>'<label><span class="row">@'+['sun','volume-2','wind'][i]+n+'<output></output></span><span class="rail"><i></i><input type="range" aria-label="'+n+'" value="'+[76,44,60][i]+'"></span></label>').join('')+'</div>',(q,all)=>{
 const play=d=>all('.rail i').forEach((el,i)=>anim(el,{width:['0%',el.style.width]},690,d+i*90))
 all('input').forEach((input,i)=>{
 let draw=()=>{all('.rail i')[i].getAnimations().forEach(a=>a.cancel());all('.rail i')[i].style.width=input.value+'%';all('output')[i].textContent=input.value+'%';all('.meters svg')[i].style.opacity=.45+input.value*.0055}
 input.oninput=draw;input.onchange=()=>{if(effects)tone(220+input.value*6)};draw()
 })
 return {replay:play}
})

tile('Boarding pass','Widgets','plane','<button class="ticket" aria-label="Flip boarding pass"><span class="strip">@plane Aero<span>ECONOMY</span></span><span class="front"><span class="route"><b>SGN</b><i>@plane</i><b>HND</b></span><span class="city"><span>Ho Chi Minh City</span>Tokyo</span><span class="tear"></span><span class="flight">'+['Flight','Gate','Boarding','Seat'].map((n,i)=>'<span>'+n+'<b>'+['AE 128','14','09:40','6A'][i]+'</b></span>').join('')+'</span></span><span class="back" hidden><span class="barcode"></span><b>AE 128 &nbsp; · &nbsp; SGN – HND &nbsp; · &nbsp; 6A</b>Tap to flip back</span></button>',q=>{
 const ticket=q('.ticket')
 ticket.onclick=()=>{q('.front').hidden=!q('.front').hidden;q('.back').hidden=!q('.front').hidden;anim(ticket,{transform:['perspective(600px) rotateY(-88deg)','perspective(600px) rotateY(6deg)','none']},520)}
 return {replay:d=>anim(ticket,{transform:['translateY(26px) rotate(-4deg)','none']},640,d)}
})
tile('Mood slider','Controls','smile','<div class="stack"><div class="face"><svg viewBox="0 0 110 110"><g fill="#37200d"><ellipse cx="35" cy="49" rx="5" ry="8"/><ellipse cx="75" cy="49" rx="5" ry="8"/></g><path class="mouth" stroke="#37200d" stroke-width="5" fill="none" stroke-linecap="round"/></svg></div><output class="mood"></output><div class="rail moodrail"><i></i><input type="range" min="0" max="100" value="85" aria-label="Mood"></div><div class="ends"><span>Rough</span>Great</div></div>',(q,all)=>{
 let input=q('input')
 input.oninput=()=>{
 let v=+input.value, diff=(v-50)/50, word=['Awful','Not great','Okay','Good','Amazing'][Math.min(4,Math.floor(v/20))]
 q('.mouth').setAttribute('d','M36 '+(69-diff*6)+' Q55 '+(69+diff*28)+' 74 '+(69-diff*6))
 q('.rail i').style.width=v+'%';q('.face svg').style.translate=diff*6+'px '+(-diff*2)+'px'
 q('.face').style.filter='hue-rotate('+(diff-1)*17+'deg)'
 if(q('output').textContent!==word){q('output').textContent=word;pop(q('.face'));input.setAttribute('aria-valuetext',word)}
 }
 input.oninput();return {replay:()=>{pop(q('.face'));anim(q('.face svg'),{translate:['-9px 4px','7px -3px',q('.face svg').style.translate]},780)}}
})
tile('File transfer','Feedback','cloud-download','<div class="stack"><div class="cloud">@cloud-download</div><b class="filename">Photos.zip</b><span class="small fileinfo" aria-live="polite">24 MB · Transfer demo</span><button class="primary transfer"><i></i><span>Start transfer</span></button></div>',q=>{
 let frame,progress=0,running=false,btn=q('.transfer')
 function draw(){
 const ok=progress>=1
 q('.transfer i').style.width=progress*100+'%'
 q('.transfer span').textContent=ok?'Transfer again':running?'Cancel · '+Math.floor(progress*100)+'%':'Start transfer'
 btn.classList.toggle('done',ok)
 }
 function start(){
 if(running){running=false;cancelAnimationFrame(frame);progress=0;draw();return}
 q('.cloud').innerHTML=icon('cloud-download');q('.fileinfo').textContent='24 MB · Transfer demo'
 let last=performance.now();running=true;progress=0;draw()
 function tick(time){progress=Math.min(1,progress+Math.max(0,time-last)*speed/2600);last=time;draw()
 if(progress<1)frame=requestAnimationFrame(tick)
 else{running=false;q('.fileinfo').textContent='Demo complete';q('.cloud').innerHTML=icon('cloud-check');pop(q('.cloud'));if(effects)tone(816,.3)}
 }
 frame=requestAnimationFrame(tick)
 }
 btn.onclick=start
 return {replay:()=>{if(!running)start()}}
})
tile('Quick settings','Controls','toggle-right','<div class="settings">'+['Wi-Fi','Bluetooth','Notifications'].map((n,i)=>'<button role="switch" aria-checked="'+(i!==1)+'"><span>@'+['wifi','bluetooth','bell'][i]+'</span>'+n+'<i></i></button>').join('')+'</div>',(q,all)=>{
 all('button').forEach(b=>b.onclick=()=>{b.setAttribute('aria-checked',b.getAttribute('aria-checked')!=='true');pop($('span',b))})
 return {replay:d=>all('button').forEach((b,i)=>anim(b,{transform:['translateX(-23px)','none'],opacity:[0,1]},450,d+70*i))}
})
tile('Like button','Feedback','heart','<div class="stack"><button class="like" aria-label="Like" aria-pressed="false"><svg viewBox="0 0 130 120"><defs><radialGradient id="red" cx=".37" cy=".18" r=".82"><stop stop-color="#ff868c"/><stop offset=".46" stop-color="#fe3655"/><stop offset="1" stop-color="#db022d"/></radialGradient></defs><path fill="url(#red)" d="M65 111 Q60 111 47 100C22 79 5 61 5 41C5 6 45 -5 65 22C85 -5 125 6 125 41C125 62 108 79 83 100Q70 111 65 111"/><path d="M17 39Q20 19 38 19" stroke="#fff" opacity=".55" stroke-width="6" stroke-linecap="round" fill="none"/></svg></button><button class="likes">@heart <b>1,284</b> likes</button></div>',(q,all,root)=>{
 let liked=false
 function like(){liked=!liked;q('.like').setAttribute('aria-pressed',liked)
 q('.likes b').textContent=liked?'1,285':'1,284';spring(q('.likes b'),liked?12:-12,0);pop(q('.like'));if(liked)burst(root,['#ff2851','#ff7091','#ffa3b7'])}
 all('button').forEach(b=>b.onclick=like)
 return {replay:()=>{pop(q('.like'));burst(root,['#ff2851','#ff7091','#ffa3b7'])}}
})
tile('Slide to unlock','Controls','lock-keyhole','<div class="stack"><div class="lock">@lock-keyhole</div><b class="locked">Locked</b><div class="unlock"><span>Slide to unlock</span><i>@arrow-right</i><input aria-label="Slide to unlock" type="range" min="0" max="100" value="0"></div></div>',q=>{
 let input=q('input'),track=q('.unlock'),open=false
 function move(instant){
 q('.unlock i').style.transitionDuration=instant?'0s':'calc(.48s * var(--t))'
 q('.unlock i').style.transform='translateX('+input.value*194/100+'px)';q('.unlock span').style.opacity=1-Math.min(open?100-input.value:input.value,50)/50
 }
 function set(on){open=on;track.classList.toggle('open',on);input.value=open?100:0;move(false)
 q('.unlock i').getAnimations().filter(a=>a instanceof Animation && !(a instanceof CSSTransition)).forEach(a=>a.cancel());q('.lock').innerHTML=icon(on?'lock-keyhole-open':'lock-keyhole');q('.locked').textContent=on?'Unlocked':'Locked'
 input.setAttribute('aria-label',open?'Slide to lock':'Slide to unlock');q('.unlock span').textContent=input.getAttribute('aria-label')
 pop(q('.lock'));if(effects)tone(on?940:350)}
 input.oninput=()=>move(true)
 input.onchange=()=>set(open?+input.value>16:+input.value>=84)
 input.onkeydown=e=>{if(['Enter',' ','ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();set(e.key==='Enter'||e.key===' '?!open:['ArrowRight','ArrowUp'].includes(e.key))}}
 input.onpointercancel=()=>set(open)
 return {replay:()=>{pop(q('.lock'));anim(q('.unlock i'),{translate:['0px',open?'-49px':'49px','0px']},750)}}
})
/*FEEDBACK*/
items.forEach((i,n)=>anim(i.card,{transform:['translateY(12px) scale(.985)','none'],opacity:[0,1]},470,Math.min(n*47,310)))
items.find(i=>$('.deck',i.card)).replay(80);items.find(i=>$('.meters',i.card)).replay(170)


// Keep indicators aligned as the filter bar wraps or a card enters its dialog.
function trackSelection(group){
 let row=-1
 function place(move=false){
  const b=$('button[aria-pressed=true]',group)
  if(!b||!b.offsetWidth)return
  group.classList.toggle('sliding',move&&row===b.offsetTop)
  row=b.offsetTop
  for(const [k,v] of Object.entries({x:b.offsetLeft,y:row,w:b.offsetWidth,h:b.offsetHeight}))group.style.setProperty('--'+k,v+'px')
  group.classList.add('tracked')
 }
 new MutationObserver(()=>place(true)).observe(group,{attributes:true,subtree:true,attributeFilter:['aria-pressed']})
 const ro=new ResizeObserver(()=>place())
 ro.observe(group);$$('button',group).forEach(b=>ro.observe(b));place()
}
$$('nav,.segments,.pick').forEach(trackSelection)
