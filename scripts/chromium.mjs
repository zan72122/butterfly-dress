// Chromium (SwiftShader) page with the same interface as offscreen.mjs.
// performance.now is virtual and each animation frame is stepped by tick(),
// so simulated time and frame order match the Mesa harness. tick() returns the
// wall time of one frame including the GPU work, forced by a 1-pixel readback.
import {createRequire} from 'node:module'
export async function launchChromium(){
 const require=createRequire(import.meta.url)
 const pw=require('playwright')
 const browser=await pw.chromium.launch({args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 async function newPage(options){
  const page=await browser.newPage(options)
  await page.addInitScript(()=>{
   const real=performance.now.bind(performance)
   let now=0,callback=null
   performance.now=()=>now
   window.requestAnimationFrame=f=>{callback=f;return 1}
   window.cancelAnimationFrame=()=>{}
   window.__tick=dt=>{
    now+=dt
    const start=real(),f=callback
    callback=null
    try{f?.(now)}catch(e){errors++;console.error('frame '+(e?.stack||e))}
    const canvas=document.querySelector('canvas'),gl=canvas?.getContext('webgl2')
    if(gl)gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
    return +(real()-start).toFixed(2)
   }
  })
  let down=false
  const tick=dt=>page.evaluate(dt=>window.__tick(dt),dt)
  return {
   on:(...a)=>page.on(...a),
   goto:url=>page.goto(url),
   waitForFunction:(...a)=>page.waitForFunction(...a),
   evaluate:(...a)=>page.evaluate(...a),
   setViewportSize:size=>page.setViewportSize(size),
   async waitForTimeout(ms){
    if(ms<60000)return tick(ms)
    const end=Date.now()+ms
    let prev=Date.now()
    while(Date.now()<end){const t=Date.now();await tick(t-prev);prev=t}
    const t=Date.now();await tick(t-prev)
   },
   async screenshot(options){
    console.log('draw ms',await tick(100))
    return page.screenshot(options)
   },
   async pointer(name,x,y){
    await page.mouse.move(x,y)
    if(name==='pointerdown'&&!down){down=true;await page.mouse.down()}
    if(name==='pointerup'&&down){down=false;await page.mouse.up()}
   },
   tick,
   raw:page
  }
 }
 return {newPage,close:()=>browser.close()}
}
