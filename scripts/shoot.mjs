import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

const args=process.argv.slice(2)
const dir=args.find(v=>!v.startsWith('--'))||'shots/final'
const quick=args.includes('--quick'),first=args.includes('--first')
fs.mkdirSync(dir,{recursive:true})
async function launch(){
 if(args.includes('--mesa')){
  const {createPage}=await import('./offscreen.mjs')
  return {newPage:createPage,close(){}}
 }
 if(args.includes('--virtual')){
  const {launchChromium}=await import('./chromium.mjs')
  return launchChromium()
 }
 const require=createRequire(import.meta.url)
 let pw
 try {pw=require('playwright')} catch{
  const p=process.env.HOME+'/pwenv/lib/'
  pw=require(p+fs.readdirSync(p).find(n=>n.startsWith('python'))+'/site-packages/playwright/driver/package')
 }
 return pw.chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
}
const browser=await launch()
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request '+r.url())})
 await page.goto(pathToFileURL(path.resolve('dist/index.html')).href)
 await page.waitForFunction(()=>!!window.__dress,null,{timeout:60000})
 const state=()=>page.evaluate(()=>window.__dress.state())
 const log={backend:args.includes('--virtual')?'Chromium SwiftShader (virtual time)':page.tick?'Mesa llvmpipe':'Chromium'}
 async function shot(name){
  await page.screenshot({path:dir+'/'+name+'.jpg',quality:94,timeout:60000})
  log[name]=await state();console.log(name,log[name])
 }
 await shot('initial')
 if(page.tick){
  log.timing=[]
  for(let i=0;i<7;i++)log.timing.push(await page.tick(16.67))
  log.medianMs=[...log.timing].sort((a,b)=>a-b)[3]
  console.log('ms',log.timing,log.medianMs)
 }
 if(!first){
  await page.evaluate(()=>__dress.stroke([[.08,.72],[.22,.43],[.43,.32],[.68,.69],[.92,.31]]))
  await page.waitForTimeout(1120)
  await shot('swipe')
  await page.waitForTimeout(3800)
  await shot('bloom')
  if(!quick){
   const t=Date.now()
   await page.waitForTimeout(60000);log.idleMs=Date.now()-t;await shot('idle60')
  }
  await page.evaluate(()=>__dress.goScene('hill'))
  await page.setViewportSize({width:840,height:1050})
  await page.waitForTimeout(1800)
  await shot('hill')
  await page.evaluate(()=>__dress.goScene('wide'))
  await page.setViewportSize({width:1280,height:720})
  await page.waitForTimeout(1500)
  if(page.pointer){
   await page.pointer('pointerdown',1050,445);await page.pointer('pointermove',580,188);await page.pointer('pointerup',190,357)
  }else{
   await page.mouse.move(1050,445);await page.mouse.down()
   await page.mouse.move(580,188,{steps:6});await page.mouse.move(190,357,{steps:6});await page.mouse.up()
  }
  await page.waitForTimeout(2700)
  await shot('again')
  if(page.pointer){
   await page.pointer('pointerdown',837,380);await page.pointer('pointerup',837,380)
  }else await page.mouse.click(837,380)
  log.tap=await state()
  async function drag(x1,y1,x2,y2){
   if(page.pointer){
    await page.pointer('pointerdown',x1,y1);await page.pointer('pointermove',x2,y2);await page.pointer('pointerup',x2,y2)
   }else{
    await page.mouse.move(x1,y1);await page.mouse.down()
    await page.mouse.move(x2,y2,{steps:5});await page.mouse.up()
   }
  }
  const same=(a,b)=>['bloomed','butterflies','dress'].every(k=>a[k]===b[k])
  const different=(a,b)=>!fs.readFileSync(dir+'/'+a+'.jpg').equals(fs.readFileSync(dir+'/'+b+'.jpg'))
  async function measure(name){
   if(!page.tick)return
   const times=[]
   for(let i=0;i<7;i++)times.push(await page.tick(16.67))
   log[name+'Timing']=times
   log[name+'MedianMs']=[...times].sort((a,b)=>a-b)[3]
   console.log(name,times,log[name+'MedianMs'])
  }
  await page.waitForTimeout(1200)
  await drag(614,545,633,141)
  await page.waitForTimeout(490)
  await shot('lift')
  await page.waitForTimeout(4020)
  await shot('sky')
  await measure('sky')
  await drag(197,488,1045,254)
  await page.waitForTimeout(550)
  await shot('gust')
  await drag(578,249,578,249)
  await page.setViewportSize({width:840,height:1050})
  await page.waitForTimeout(3580)
  await shot('dress')
  await measure('dress')
  await page.waitForTimeout(6200)
  await shot('drift')
  await drag(348,252,348,252)
  await page.setViewportSize({width:1280,height:720})
  await page.waitForTimeout(2600)
  await shot('return')
  await page.evaluate(()=>__dress.stroke([[.15,.73],[.58,.35],[.82,.44]]))
  await page.waitForTimeout(2600)
  await shot('more')
  await page.evaluate(()=>__dress.goScene('sky'))
  await page.waitForTimeout(4700)
  await shot('skyMore')
  await page.evaluate(()=>__dress.goScene('dress'))
  await page.setViewportSize({width:840,height:1050})
  await page.waitForTimeout(3590)
  await shot('dressMore')
  await page.evaluate(()=>__dress.goScene('hill'))
  await page.waitForTimeout(2300)
  await shot('hillReturn')
  await page.setViewportSize({width:1280,height:720})
  await page.evaluate(()=>__dress.goScene('sky'))
  await page.waitForTimeout(4050)
  await drag(630,551,637,125)
  await page.waitForTimeout(1260)
  await shot('garden')
  await drag(815,327,815,327)
  await page.waitForTimeout(1610)
  await shot('approach')
  await page.waitForTimeout(1860)
  await shot('touch')
  await page.waitForTimeout(2270)
  await shot('wave')
  await page.waitForTimeout(5140)
  await shot('tree')
  await measure('tree')
  await page.waitForTimeout(4200)
  await shot('treeIdle')
  await drag(150,508,1080,233)
  await page.waitForTimeout(520)
  await shot('snow')
  await page.setViewportSize({width:840,height:1050})
  await page.waitForTimeout(2180)
  await shot('treePortrait')
  await drag(429,222,424,752)
  await page.setViewportSize({width:1280,height:720})
  await page.waitForTimeout(1640)
  await shot('gardenFull')
  await measure('garden')
  await drag(440,188,432,493)
  await page.waitForTimeout(4410)
  await shot('skyReturn')
  await page.evaluate(()=>__dress.goScene('wide'))
  await page.waitForTimeout(1850)
  await shot('wideReturn')
  await page.evaluate(()=>__dress.goScene('garden'))
  await page.waitForTimeout(940)
  await shot('gardenAgain')
  await page.evaluate(()=>__dress.goScene('tree'))
  await page.setViewportSize({width:1024,height:768})
  await page.waitForTimeout(1380)
  await shot('treeAgain')
  // The expansion: rainbow pieces from every play, then the unicorn, then a new visit.
  const where=n=>page.evaluate(n=>__dress.where(n),n)
  async function touch(name){
   const p=await where(name)
   if(p)await page.evaluate(p=>__dress.stroke([p]),p)
   return !!p
  }
  log.touched={}
  await page.setViewportSize({width:1280,height:720})
  await page.evaluate(()=>__dress.goScene('wide'))
  await page.waitForTimeout(1600)
  await shot('playWide')
  const fawn=await where('fawn')
  await page.evaluate(f=>__dress.stroke([[.05,.9],[.2,.8],[f[0]-.06,f[1]+.12],[f[0]+.05,f[1]+.16],[.55,.95]]),fawn)
  await page.waitForTimeout(3000)
  await shot('wreath')
  for(let i=0;i<3;i++){log.touched['bunny'+i]=await touch('bunny');await page.waitForTimeout(2500)}
  await shot('tagged')
  await measure('play')
  await page.evaluate(()=>__dress.goScene('sky'))
  await page.waitForTimeout(4000)
  for(let i=0;i<3;i++){await page.evaluate(()=>__dress.stroke([[.15,.5],[.5,.35],[.85,.5]]));await page.waitForTimeout(900)}
  await page.waitForTimeout(3000)
  await shot('carousel')
  await measure('carousel')
  await page.evaluate(()=>__dress.goScene('garden'))
  await page.waitForTimeout(1000)
  await page.evaluate(()=>__dress.goScene('tree'))
  await page.waitForTimeout(3500)
  await shot('fairyTree')
  for(let i=0;i<3;i++){log.touched['fairy'+i]=await touch('fairy'+i);await page.waitForTimeout(1600);await page.waitForTimeout(2600)}
  await shot('buds')
  for(const n of ['foal','bunny','bunny2','fawn']){log.touched['crown-'+n]=await touch(n);await page.waitForTimeout(1300)}
  await shot('crowns')
  await measure('crowns')
  for(let i=0;i<40&&!(await state()).unicorn;i++)await page.waitForTimeout(500)
  await page.waitForTimeout(1500)
  await shot('unicorn')
  await page.waitForTimeout(3500)
  await shot('unicornHere')
  log.touched.unicorn=await touch('unicorn')
  await page.waitForTimeout(700)
  await shot('magic')
  await page.evaluate(()=>__dress.goScene('wide'))
  await page.waitForTimeout(2500)
  await shot('unicornHill')
  await measure('unicornHill')
  await page.evaluate(()=>__dress.goScene('sky'))
  await page.waitForTimeout(4500)
  await shot('carouselAll')
  await page.evaluate(()=>__dress.goScene('wide'))
  await page.waitForTimeout(2500)
  await shot('home')
  // The next visit: everything gathered is still there; '?new' starts fresh.
  const address=pathToFileURL(path.resolve('dist/index.html')).href
  await page.goto(address)
  await page.waitForFunction(()=>!!window.__dress,null,{timeout:60000})
  await page.waitForTimeout(1500)
  await shot('nextDay')
  await measure('nextDay')
  await page.goto(address+'?new')
  await page.waitForFunction(()=>!!window.__dress,null,{timeout:60000})
  await page.waitForTimeout(1500)
  await shot('fresh')
  const retained=v=>same(log.hillReturn,v)&&log.hillReturn.swirls===v.swirls
  const fixed=['bloomed','butterflies','dress','swirls']
  log.checks={
   firstGift:log.bloom.corridor>0&&log.bloom.rainbow>=1,
   corridor:log.playWide.corridor>=log.bloom.corridor&&log.wreath.corridor>log.playWide.corridor,
   wreath:log.wreath.wreath&&!log.playWide.wreath&&different('playWide','wreath'),
   bunnyTag:Object.keys(log.touched).filter(k=>k.startsWith('bunny')).every(k=>log.touched[k])&&log.tagged.tags>=3,
   carousel:log.carousel.scene==='sky'&&log.carousel.spins>=3,
   fairies:log.buds.fairyBuds>=3&&log.fairyTree.fullBloom,
   crowns:log.crowns.crowns===4&&log.crowns.rainbow===7,
   rainbowGrows:['initial','bloom','playWide','wreath','tagged','carousel','fairyTree','buds','crowns']
     .every((k,i,a)=>!i||log[k].rainbow>=log[a[i-1]].rainbow)&&log.initial.rainbow===0,
   unicorn:log.unicorn.unicorn&&different('unicorn','unicornHere'),
   magic:log.touched.unicorn&&log.magic.magic>=1&&log.unicornHill.unicorn&&log.carouselAll.scene==='sky',
   playKeepsOriginal:['tagged','carousel','buds','crowns','magic','home'].every(k=>fixed.every(f=>log[k][f]>=log.treeAgain[f]))
     &&log.home.fullBloom&&log.home.gathered===4&&log.home.blossoms===log.treeAgain.blossoms,
   nextDay:['rainbow','tags','wreath','spins','fairyBuds','crowns','unicorn','magic'].every(k=>log.nextDay[k]===log.home[k])
     &&log.nextDay.corridor===log.home.corridor&&log.nextDay.scene==='wide',
   fresh:log.fresh.rainbow===0&&!log.fresh.unicorn&&log.fresh.corridor===0,
   playBudget:page.tick?log.playMedianMs<=649.18*1.5:null,
   carouselBudget:page.tick?log.carouselMedianMs<=649.18*1.5:null,
   crownsBudget:page.tick?log.crownsMedianMs<=649.18*1.5:null,
   unicornHillBudget:page.tick?log.unicornHillMedianMs<=649.18*1.5:null,
   nextDayBudget:page.tick?log.nextDayMedianMs<=649.18*1.5:null,
   garden:log.garden.scene==='garden'&&!log.garden.blossoms&&!log.garden.gathered,
   approach:log.approach.scene==='tree'&&different('approach','garden')&&different('touch','approach'),
   branchWave:log.wave.blossoms>log.garden.blossoms&&log.wave.blossoms<log.tree.blossoms,
   full:log.tree.fullBloom&&log.tree.gathered===4&&log.tree.petals>log.garden.petals,
   treeIdle:different('tree','treeIdle')&&log.treeIdle.fullBloom,
   snow:log.snow.bursts>log.tree.bursts&&log.snow.petals>log.tree.petals,
   back:log.gardenFull.scene==='garden'&&log.skyReturn.scene==='sky'&&log.wideReturn.scene==='wide',
   cherryKeep:log.gardenAgain.scene==='garden'&&log.treeAgain.scene==='tree'&&log.treeAgain.fullBloom&&
    log.treeAgain.bursts===log.snow.bursts&&log.treeAgain.blossoms===log.tree.blossoms,
   progress:['garden','approach','touch','wave','tree','treeIdle','snow','treePortrait','gardenFull',
    'skyReturn','wideReturn','gardenAgain','treeAgain'].every(k=>retained(log[k])),
   gardenBudget:page.tick?log.gardenMedianMs<=649.18*1.5:null,
   treeBudget:page.tick?log.treeMedianMs<=649.18*1.5:null,
   lift:log.lift.scene==='sky'&&log.sky.scene==='sky'&&different('lift','sky'),
   airTap:log.dress.scene==='dress'&&log.return.scene==='wide',
   keep:[log.lift,log.sky,log.gust,log.dress,log.drift,log.return].every(v=>same(log.tap,v)),
   skyInput:log.gust.swirls>log.sky.swirls&&log.skyMore.swirls===log.gust.swirls,
   airIdle:different('dress','drift'),
   collectAgain:log.more.dress>log.return.dress&&log.more.butterflies>log.return.butterflies,
   revisit:log.skyMore.scene==='sky'&&log.dressMore.scene==='dress'&&log.hillReturn.scene==='hill'
     &&[log.skyMore,log.dressMore,log.hillReturn].every(v=>same(log.more,v)),
   skyBudget:page.tick?log.skyMedianMs<=649.18*1.5:null,
   dressBudget:page.tick?log.dressMedianMs<=649.18*1.5:null,
   bloom:log.bloom.bloomed>log.initial.bloomed,
   flock:log.swipe.butterflies>log.initial.butterflies,
   dress:log.bloom.dress>0,
   idle:quick?null:log.idleMs>=60000&&log.idle60.bloomed===log.bloom.bloomed&&
    !fs.readFileSync(dir+'/bloom.jpg').equals(fs.readFileSync(dir+'/idle60.jpg')),
   hill:log.hill.scene==='hill',wide:log.again.scene==='wide',
   growth:log.again.dress>log.hill.dress&&log.again.butterflies>log.bloom.butterflies,
   tap:log.tap.scene==='hill',
   noErrors:!errors.length&&Object.values(log).every(v=>!v?.errorCount),
   withinBudget:page.tick?log.medianMs<=649.18*1.5:null
  }
  console.log(log.checks)
  if(Object.values(log.checks).includes(false))process.exitCode=1
 }
 log.errors=errors
 fs.writeFileSync(dir+'/state.json',JSON.stringify(log,null,2))
 if(errors.length){console.error(errors);process.exitCode=1}
}finally{await browser.close()}
