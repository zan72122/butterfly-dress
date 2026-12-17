import {createPage} from './offscreen.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const page=createPage(),dir=process.argv[2]||'shots/c-direct'
fs.mkdirSync(dir,{recursive:true})
page.goto(pathToFileURL('dist/index.html'))
const {goScene,stroke,state}=window.__dress
const log={}
function shot(name){
 page.screenshot({path:dir+'/'+name+'.jpg'})
 log[name]=state();console.log(name,log[name])
}
goScene('tree')
shot('direct')
stroke([{x:.45,y:.42}]);page.tick(2250)
shot('early')
goScene('hill');page.tick(1400)
shot('hill')
goScene('garden');page.tick(5700)
shot('maiden')
goScene('wide')
stroke([[130,430],[765,124],[1114,443]])
page.tick(5500)
goScene('sky');page.tick(4100)
for(let i=0;i<4;i++)stroke([[.11,.42],[.88,.35]])
page.tick(1200)
goScene('tree')
page.tick(1500)
shot('inherited')
for(let i=0;i<9;i++){
 stroke([[.12,.58],[.55,.33],[.86,.61]])
 page.tick(300)
}
page.tick(8540)
shot('repeat')
goScene('dress');page.tick(4600)
shot('dress')
goScene('wide');page.tick(3500)
shot('wide')
assert(log.direct.blossoms===0&&log.direct.dress===0)
assert(log.early.blossoms>0&&log.early.blossoms<log.maiden.blossoms)
assert(log.maiden.fullBloom&&log.maiden.gathered===4&&!log.maiden.swirls)
assert(log.inherited.petals>log.maiden.petals&&log.inherited.swirls===4)
assert(log.repeat.bursts===6&&log.repeat.petals>log.inherited.petals)
for(let v of Object.values(log))assert.equal(v.errorCount,0)
for(let k of ['swirls','dress','bloomed','butterflies','blossoms','bursts'])assert(log.wide[k]===log.dress[k]&&log.wide[k]===log.repeat[k])
fs.writeFileSync(dir+'/state.json',JSON.stringify(log,null,2))
