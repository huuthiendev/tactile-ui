const assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const {guide,update}=require('../skills/tactile-ui/scripts/guide.cjs')
const root=fs.mkdtempSync(path.join(os.tmpdir(),'tactile-guide-'))
const doc=path.join(root,'TACTITLE.md'),agent=path.join(root,'AGENTS.md')
const read=p=>fs.readFileSync(p,'utf8')
try{
 const results=new Set()
 for(const style of ['Luma','Aura','Pop','Atrium','Float','Orbit','Strata','Halo','Premiere','Groove']){
  for(const mode of ['Tactile','Elastic','Snap','Glide','Cascade','Fold','Fade','Still']){
   for(const speed of [.25,.5,1,1.5]){
    const text=guide(style+' + '+mode+' ('+speed+'×)')
    assert(!/undefined|NaN|\{\{/.test(text))
    results.add(text)
   }
  }
 }
 assert.equal(results.size,320)
 fs.writeFileSync(agent,'Keep the existing router.\n')
 update('Orbit + Cascade',root)
 const initial=read(doc),rules=read(agent)
 assert(rules.startsWith('Keep the existing router.'))
 assert.equal(path.resolve(root,rules.match(/\]\((.*?)\)/)[1]),doc)
 assert(initial.includes('#e0f5e9')&&initial.includes('#070c0b'))
 update('Orbit + Cascade',root)
 assert.equal(read(doc),initial)
 const note='Reuse components/Panel.tsx'
 fs.writeFileSync(doc,(initial+note).replaceAll('\n','\r\n'))
 update('Pop + Still',root)
 assert(read(doc).endsWith(note)&&read(doc).includes('#f7b9e8')&&!read(doc).includes('#e0f5e9'))
 assert.equal(read(agent),rules)
 for(const edited of ['My own guide',read(doc).replace('#f7b9e8','custom')]){
  fs.writeFileSync(doc,edited)
  assert.throws(()=>update('Luma + Snap',root))
  assert.equal(read(doc),edited)
  assert.equal(read(agent),rules)
 }
 console.log('320 combinations, instruction discovery, repeat use, updates and edit protection passed')
}finally{fs.rmSync(root,{recursive:true,force:true})}
