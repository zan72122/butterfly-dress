// Run each collection size from a fresh page, with identical simulation time,
// camera, seed and pose. Use the same local Mesa adapter as shoot.mjs.
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL,fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const dir=process.argv[2]||'shots/b-growth'
const n=process.argv[3]
if(n===undefined){
 mkdirSync(dir,{recursive:true})
 const results=[]
 for(const turns of [0,1,4]){
  execFileSync(process.execPath,[fileURLToPath(import.meta.url),dir,String(turns)],{stdio:'inherit'})
  results.push(JSON.parse(readFileSync(dir+'/'+turns+'.json')))
 }
 assert.deepEqual(results.map(s=>s.dress.dress),[0,61,102])
}else{
 const {createPage}=await import('./offscreen.mjs')
 const page=createPage()
 page.goto(pathToFileURL('dist/index.html'))
 for(let i=0;i<Number(n);i++)__dress.stroke([[.11,.76],[.55,.38],[.94,.44]])
 page.tick(5000)
 const hill=__dress.state()
 page.setViewportSize({width:840,height:1050})
 __dress.goScene('dress')
 page.tick(4900)
 page.screenshot({path:dir+'/'+n+'.jpg'})
 const dress=__dress.state()
 assert.equal(dress.scene,'dress')
 assert.equal(dress.errorCount,0)
 for(const key of ['bloomed','butterflies','dress'])assert.equal(dress[key],hill[key])
 writeFileSync(dir+'/'+n+'.json',JSON.stringify({hill,dress},null,2))
 console.log(n,dress)
}
