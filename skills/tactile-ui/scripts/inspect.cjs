// Read project structure only. Never run package scripts or copy source into the guide.
const fs=require('node:fs'),path=require('node:path')
function inspect(dir){
 const root=path.resolve(dir)
 const manifest=path.join(root,'package.json')
 const pkg=fs.existsSync(manifest)?JSON.parse(fs.readFileSync(manifest,'utf8')):{}
 const deps=Object.keys({...pkg.dependencies,...pkg.devDependencies})
 const stack=deps.filter(k=>/^(react(-dom|-native)?|vue|nuxt|next|svelte|astro|vite|angular|preact|solid-js|typescript|primevue|primereact|vuetify|tailwindcss|sass|styled-components|bootstrap|lucide.*|framer-motion|motion|gsap|playwright|puppeteer|recharts|chart.js|echarts|@(?:angular|sveltejs|mui|radix-ui|headlessui|chakra-ui|playwright|fontsource[^/]*)\/.+)$/.test(k))
 const files={instructions:[],configuration:[],entry:[],styles:[],components:[],motion:[]}
 let remaining=4000
 function visit(rel,level){
  for(const entry of fs.readdirSync(path.join(root,rel),{withFileTypes:true})){
   if(--remaining<0)return
   const name=entry.name,file=path.join(rel,name)
   if(entry.isSymbolicLink()||name.startsWith('.'))continue
   if(entry.isDirectory()){
    if(level<6&&!/^(node_modules|dist|build|vendor|coverage|target|out|public)$/.test(name))visit(file,level+1)
    continue
   }
   if(!entry.isFile())continue
   if(/^(AGENTS|CLAUDE|TACTITLE)\.md$/.test(name))files.instructions.push(file)
   else if(/^(components\.json|(?:vite|tailwind|postcss|next|nuxt)\.config\..+|tsconfig.*\.json|.*lock\.(?:json|yaml)|yarn.lock)$/.test(name))files.configuration.push(file)
   else if(/\.(?:css|scss|sass|less|jsx?|tsx?|vue|svelte|html|astro)$/i.test(name)){
    if(/^(main|index|app|layout|router|page)\./i.test(name))files.entry.push(file)
    if(/\.(css|scss|sass|less)$|theme|token|palette/i.test(file))files.styles.push(file)
    if(/(^|\/)(components|ui|primitives|shared)\/|^[A-Z].*\.(jsx|tsx|vue|svelte)$/.test(file)||/^[A-Z].*\.(jsx|tsx|vue|svelte)$/.test(name))files.components.push(file)
    if(/motion|transition|animat/i.test(file))files.motion.push(file)
   }
  }
 }
 visit('',0)
 return {stack,scripts:Object.keys(pkg.scripts||{}),candidates:Object.fromEntries(Object.entries(files).map(([k,v])=>[k,v.slice(0,25)])),limited:remaining<=0||Object.values(files).some(v=>v.length>25)}
}
module.exports=inspect
if(require.main===module)console.log(JSON.stringify(inspect(process.argv[2]||'.'),null,2))
