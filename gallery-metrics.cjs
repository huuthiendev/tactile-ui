// Read only compact design values. Never package the Studio application.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
async function measure(styles){
 const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1340,height:1100},reducedMotion:'reduce'})
  await page.goto(pathToFileURL(path.join(__dirname,'index.html')).href)
  await page.click('#applyPair')
  return await page.evaluate(async keys=>{
   const roles={
    'Card heading':'.orders h2','Revenue value':'.trend strong','Donut value':'.wheel strong',
    'Period button':'.trend .pick button','Legend':'.legends button','Primary action':'.orders .export',
    'Filter':'.statuspick','Search':'.finder','Checkbox':'.orders input[type=checkbox]',
    'Header edge':'.orders th','Body cell':'.orders tr[data-id] td:nth-child(4)','Avatar':'.customer i',
    'Status':'.orders .tag','Page button':'.pagebuttons button','Menu':'.choice-menu',
    'Alert':'.notice','Toast':'.toast','Dialog':'dialog'
   }
   const result={}
   for(const look of keys){
    document.body.dataset.look=look
    const computed=s=>getComputedStyle(document.querySelector(s))
    const type=computed('.orders h2').fontFamily.split(',')[0]
    await document.fonts.ready
    const metrics={}
    for(const [name,selector] of Object.entries(roles)){
     const s=computed(selector)
     const height=['Period button','Legend','Primary action','Filter','Search','Checkbox','Header edge','Body cell','Avatar','Page button'].includes(name)?s.height:'auto'
     metrics[name]=[s.fontSize,s.fontWeight,s.letterSpacing,height,s.borderTopLeftRadius]
    }
    result[look]={type,metrics}
   }
   return result
  },Object.keys(styles))
 }finally{await browser.close()}
}
module.exports=measure
