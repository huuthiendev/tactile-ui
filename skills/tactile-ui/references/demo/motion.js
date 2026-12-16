let motionMode='tactile'
const modes={
 tactile:['Tactile','Soft spring',1,'cubic-bezier(.2,.8,.2,1.12)','M2 22C14 22 12 -2 24 5S30 9 40 9'],
 snap:['Snap','Quick response',.48,'cubic-bezier(.12,.94,.24,1)','M2 22Q6 22 9 10T40 4'],
 glide:['Glide','Long, smooth ease',1.45,'cubic-bezier(.55,0,.18,1)','M2 22C25 22 16 4 40 4'],
 elastic:['Elastic','Bouncy overshoot',1.28,'linear(0,.3 10%,1.14 34%,.94 58%,1.03 76%,1)','M2 22C8 22 11 -5 18 6S24 14 28 9S34 10 40 9'],
 cascade:['Cascade','One by one',1.05,'cubic-bezier(.22,.78,.16,1)','M2 22H12V16H22V10H32V4H40'],
 flip:['Fold','3D reveal',1.14,'cubic-bezier(.27,.7,.16,1)','M2 19L13 6L28 19L40 6M13 6V17M28 19V8'],
 fade:['Fade','Opacity only',.76,'ease-in-out','M3 20L39 4M3 14L28 3M13 22L39 10'],
 still:['Still','Instant changes',0,'linear','M2 13H40']
}
function syncTempo(){
 const r=document.documentElement
 r.style.setProperty('--t',modes[motionMode][2]/speed)
 r.style.setProperty('--curve',modes[motionMode][3])
 r.dataset.motion=motionMode
}
function runMotion(el,k,duration,delay,easing,mode){
 if(systemMotion.matches||mode==='still')return
 const [, ,factor,curve]=modes[mode]
 const bounded=k.height||k.width||k.strokeDasharray||k.strokeDashoffset||k.clipPath
 const timing=mode==='tactile'?easing:bounded&&mode==='elastic'?'ease-out':curve
 const exit=k.opacity?.at(-1)===0
 const entrance=!bounded&&!exit&&!Array.isArray(k)&&k.opacity?.[0]===0&&k.transform?.at(-1)==='none'
 if(mode==='fade'){
   if(!k.height)k={opacity:exit?[1,0]:[.18,1]}
   else {
    const closing=parseFloat(k.height.at(-1))===0
    k=closing?{height:[k.height[0],k.height[0]],opacity:[1,0]}:{opacity:[0,1]}
   }
 }else if(entrance){
   if(mode==='flip')k={opacity:[0,1],transform:['perspective(620px) rotateX(-57deg)','none'],transformOrigin:['50% 0','50% 0']}
   if(mode==='elastic')k={opacity:[0,1],transform:['scale(.8)','none']}
   if(mode==='glide')k={opacity:[0,1],transform:['translateX(-22px)','none']}
   if(mode==='snap')k={opacity:[.4,1],transform:['translateY(4px)','none']}
 }
 if(mode==='cascade'&&el.classList.contains('stage')){
   const parts=[...el.querySelectorAll('tr[data-id],.folder,.settings button,.check-list label,.legend,.toast-types button,.meters label,.event,.bar,.week button')].filter(e=>!e.closest('[popover]'))
   parts.slice(0,10).forEach((e,i)=>e.animate({opacity:[0,1],translate:['0 9px','0 0']},{duration:duration*.85,delay:delay+duration*i*.14,fill:'backwards',easing:curve}))
 }
 return el.animate(k,{duration:duration*factor,easing:timing,delay:delay*(mode==='cascade'?1.7:mode==='fade'?0:factor),fill:'backwards'})
}
