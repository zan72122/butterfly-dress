let view='wide',zoom=0,frameTime=0,started=performance.now(),previous=started,dragging=null
function goScene(name){
 if(inGarden(name)){
  if(!inGarden(view)){
   if(above(view))aerial.toggle(false)
   if(!orchard)settleFriends()
   orchard??=wakingGarden()
   orchard.toggle(true,name)
  }
  orchard.enter(name,false)
  view=name
  return
 }
 if(!above(name)&&name!=='wide'&&name!=='hill')return
 if(inGarden(view))orchard.toggle(false)
 if(above(name)!==above(view)){
  if(above(name)){
   if(!aerial)settleFriends()
   aerial??=takeOff()
   launchAt=max(clock.value,(performance.now()-started)/1000)
   skyPath=[]
   nearSky=name==='dress'?1:0
  }
  aerial.toggle(above(name))
 }
 view=name
}
function moveCamera(){
 let portrait=clamp((1.45-camera.aspect)*1.5),h=zoom
 camera.fov=41+portrait*6.5
 camera.position.set(.54*portrait+.72*h*(1-.64*portrait),1.86-.15*h,5.62-1.05*h+max(0,1/camera.aspect-1.24)*1.2)
 camera.rotation.x=-.086-.005*h
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.toneMappingExposure=1.02-.044*h
}
function unproject([x,y]){
 let p=V(2*x-1,1-2*y,.5).unproject(camera).sub(camera.position)
 return p.multiplyScalar((.62-camera.position.z)/p.z).add(camera.position)
}
function trace(points,release){
 if(!points.length)return
 let first=points[0],end=points.at(-1),p=unproject(end),direction=end[0]>=first[0]?1:-1
 let len=0
 for(let i=1;i<points.length;i++)len+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
 if(inGarden(view)){
  if(release&&len<.045&&friendTap(end))return
  if(release)orchard.input(points,len,direction)
  return
 }
 if(above(view)){
  if(release&&first[1]-end[1]>max(.22,1.2*abs(first[0]-end[0]))){goScene('garden');return}
  if(len>=.045){
   // Keep angular position continuous even when the next swipe reverses.
   turnOffset-=spin*1.61*exp(-max(0,clock.value-skyWind)*.89)
   skyPath=points;skyWind=clock.value;spin=direction
   turnOffset+=spin*1.61
   if(release){swirls=min(4,swirls+1);carouselSpin(spin)}
  }else if(release)goScene(view==='sky'?'dress':'wide')
  return
 }
 corridorTrace(points,release)
 if(release&&len<.045&&friendTap(end))return
 if(release&&view==='hill'&&dress&&first[1]-end[1]>max(.18,.75*abs(first[0]-end[0]))){
  goScene('sky')
  return
 }
 let breezePath=points.map(unproject)
 if(len<.045)breezePath=[p.clone().add(V(-.4,-.51,0)),p,p.clone().add(V(.41,.4,.12))]
 path=breezePath
 let x=p.x,z= min(2.6,max(-3,(1-p.y)*1.94))
 wind.value.set(x,z,clock.value,direction)
 if(release){
  if(len<.045&&((p.x-px)**2+(p.y-1.32)**2<.86||view==='hill'))goScene(view==='hill'?'wide':'hill')
  if(len>.135||clock.value-lastTap<2.1||turns){
   if(!turns){
    spring.value=clock.value
    flowerMat.uniforms.origin.value.set(x,z)
   }
   turns++
   invite()
  }
  lastTap=clock.value
 }
}
function stroke(points){
 let arr=points.map(p=>Array.isArray(p)?p:[p.x,p.y])
 if(arr.some(([x,y])=>abs(x)>1||abs(y)>1))arr=arr.map(([x,y])=>[x/innerWidth,y/innerHeight])
 trace(arr,true)
}
const eventPos=e=>[e.clientX/innerWidth,e.clientY/innerHeight]
addEventListener('pointerdown',e=>{
 if(dragging)return
 renderer.domElement.setPointerCapture(e.pointerId)
 dragging={id:e.pointerId,points:[eventPos(e)]}
 trace(dragging.points,false)
})
addEventListener('pointermove',e=>{
 if(e.pointerId!==dragging?.id)return
 let arr=dragging.points
 arr.push(eventPos(e))
 if(arr.length>70)dragging.points=arr.filter((_,i)=>i%2===0)
 trace(arr,false)
})
function release(e){
 if(e.pointerId!==dragging?.id)return
 trace([...dragging.points,eventPos(e)],true)
 dragging=null
}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
function state(){
 const t=clock.value,o=flowerMat.uniforms.origin.value
 let bloomed=turns?flowers.filter(([x,z,open,r])=>open||(t-spring.value)*1.06-Math.hypot(x-o.x,z-o.y)*.21+r*.34>=1).length:already
 return {fps:+(1000/(frameTime||1000)).toFixed(2),errorCount:errors,bloomed,butterflies:total+smallCount,dress,scene:view,swirls,...orchard?.status(),...keepsakeStatus()}
}
function frame(ms){
 const start=Date.now()
 let dt=max(0,ms-previous);previous=ms
 if(dt)frameTime=frameTime ? .85*frameTime+.15*dt : dt
 let t=clock.value=max(0,(ms-started)/1000)
 if(inGarden(view))orchard.update(t,dt)
 else if(above(view))aerial.update(t,dt)
 else{
  zoom+=((view==='wide'?0:1)-zoom)*(1-exp(-dt*.0044))
  moveCamera()
  clouds.position.x=sin(t*.041)*3
  animatePrincess(t,exp(-(t-wind.value.z)*1.46))
  fly(t)
 }
 updateKeepsakes(t,dt)
 render()
 watchLoad(start)
 requestAnimationFrame(frame)
}
window.__dress={state,goScene,stroke,where}
frame(started)
