// When all seven bands shine, the foal's mother comes down a rainbow slide
// into the scene being played, and stays with the friends from then on.
// Touching her makes the bands shimmer and the corridor bloom again in a wave.
const unicornGroup=group(keepsakeRoot)
unicornGroup.visible=false
let unicornRoot=null,unicornAnim=null,unicornArrival=null,unicornRear=-9
function buildUnicorn(){
 if(unicornRoot)return
 const saved=seed
 seed=40127
 const body=group(unicornGroup)
 unicornAnim=foal(body,true)
 const skull=body.userData.skull,horn=new Batch()
 horn.tube([[-.07,.06,0],[-.115,.19,0],[-.16,.33,0],[-.2,.45,0]],t=>.036*(1-t)**.85+.002,(a,t)=>sin(2*a+t*44)>0?0xffd36a:0xfff7e6,12,36)
 horn.put(skull,jewel)
 // A long tail in the colours of the seven bands.
 const tail=new Batch()
 for(let k=0;k<7;k++){
  const d=(k-3)*.016,[r,g,b]=bandHue[k]
  const col=C().setRGB(min(1,r*.55+.3),min(1,g*.55+.3),min(1,b*.55+.3))
  tail.tube([[.33,.45,d],[.45,.42+d,d],[.55,.25,d*1.6],[.6,.05+d,d*2]],t=>.022*sin(PI*t)**.5,col,6,18)
 }
 tail.put(body.children[0],lit)
 unicornRoot=unicornGroup
 seed=saved
}
// Where she stands in each scene: position, yaw and size.
const unicornStage={
 hill:()=>[V(-2.35,height(-2.35,-.55),-.55),.95,1.2],
 garden:()=>[V(4.55,orchardHeight(4.55,.75)-.03,.75),.75,1.75]
}
let slide=null
function rainbowSlide(spot,size){
 const pts=[[-5.5,6.5,-6.5],[-3.6,4.4,-3.6],[-1.5,1.7,-1.2],[0,.08,0]].map(([x,y,z])=>spot.clone().add(V(x*size,y*size,z*size)))
 const path=new T.CatmullRomCurve3(pts),frames=path.computeFrenetFrames(90,false),b=new Batch()
 for(let k=0;k<7;k++){
  b.add(rings(6,90,(a,t,i,j)=>{
   const p=path.getPointAt(t),side=V().crossVectors(path.getTangentAt(t),V(0,1,0)).normalize()
   p.addScaledVector(side,((k-3)*.085+.03*sin(a))*size).y+=.022*cos(a)*size
   return [...p,C().setRGB(k/6,t,.5+.5*sin(a))]
  },true))
 }
 const m=new T.Mesh(b.geo(),slideMat)
 m.frustumCulled=false;m.renderOrder=30
 return {mesh:m,path}
}
const slideMat=rainbowMat.clone()
slideMat.uniforms={...rainbowMat.uniforms,bands:{value:new Array(7).fill(0)},fogAmount:{value:0},fogTint:{value:C(white)},ghostAlpha:{value:0}}
landmarks.unicorn=()=>unicornGroup.visible?unicornGroup.position.clone().add(V(0,.75*unicornGroup.scale.y,0)):null
function unicornTap(point){
 if(!play.unicorn||unicornArrival&&!unicornArrival.landed||!touched(point,['unicorn'],.16))return false
 const t=clock.value
 unicornRear=t;play.magic++
 for(let k=0;k<7;k++)bandFilled[k]=t-2.4
 corridorMat.uniforms.magic.value=t
 corridorMat.uniforms.magicAt.value.set(unicornGroup.position.x,unicornGroup.position.z)
 burstHearts(landmarks.unicorn().add(V(0,.3,0)),6,.09)
 for(const name of ['bunny','bunny2','fawn','foal']){const p=landmarks[name]?.();if(p&&where(name))burstHearts(p.add(V(0,.25,0)),2,.06)}
 chime('magic')
 saveSoon()
 return true
}
function updateUnicorn(t){
 const stage=stageOf(view)
 if(!play.unicorn&&bandCount()===7&&!gifts.length&&bandFilled.every(f=>t-f>2.6)&&view!=='dress'){
  play.unicorn=1;play.friends|=16
  buildUnicorn()
  if(stage!=='sky'){
   const [spot,yaw,size]=unicornStage[stage]()
   slide=rainbowSlide(spot,size);keepsakeRoot.add(slide.mesh)
   unicornArrival={start:t,stage,spot,yaw,size}
  }
  chime('unicorn')
  saveSoon()
 }
 if(!unicornRoot){unicornGroup.visible=false;return}
 if(unicornArrival&&(unicornArrival.stage!==stage||t-unicornArrival.start>7)){
  keepsakeRoot.remove(slide.mesh);slide.mesh.geometry.dispose();slide=null;unicornArrival=null
 }
 if(stage==='sky'){
  unicornGroup.visible=false
  unicornAnim(t,.35)
  return
 }
 if(view==='dress'){unicornGroup.visible=false;return}
 const [spot,yaw,size]=unicornStage[stage]()
 unicornGroup.visible=true
 unicornGroup.scale.setScalar(size)
 unicornGroup.rotation.set(0,yaw,0)
 let trot=0
 if(unicornArrival){
  const a=t-unicornArrival.start,reveal=a<5?smooth(a/1.5):1-smooth((a-5)/1.6)
  slideMat.uniforms.bands.value.fill(reveal)
  const u=clamp((a-1)/3),e=u<1?u*u*(3-2*u):1
  if(u<1){
   slide.path.getPointAt(e,unicornGroup.position)
   const ahead=slide.path.getPointAt(min(1,e+.02))
   unicornGroup.rotation.y=Math.atan2(ahead.x-unicornGroup.position.x,ahead.z-unicornGroup.position.z)+PI/2-.36
   trot=1
  }else unicornGroup.position.copy(spot)
  if(a>=4&&!unicornArrival.landed){
   unicornArrival.landed=true;unicornRear=t
   burstHearts(spot.clone().add(V(0,1.3*size*.7,0)),7,.1*size)
   for(const name of ['bunny','bunny2','fawn','foal']){const p=landmarks[name]?.();if(p&&where(name))burstHearts(p.add(V(0,.25,0)),3,.06)}
  }
 }else unicornGroup.position.copy(spot)
 const rear=t-unicornRear<1.6?sin(PI*(t-unicornRear)/1.6):0
 unicornGroup.rotation.z=-.42*rear
 unicornGroup.position.y+=.12*size*rear
 unicornAnim(t,max(trot,.6*rear))
}
// One update for everything above, after the scene's own update and before rendering.
function updateKeepsakes(t,dt){
 updateChase(t)
 updateGarden(t)
 updateUnicorn(t)
 updateCarousel(t,dt)
 updateGifts(t)
 updateHearts(t)
 writeKeepsakes(t)
}
function friendTap(point){
 if(unicornTap(point))return true
 if(view==='wide')return hillFriendTap(point)
 if(view==='tree')return gardenTap(point)
 return false
}
function keepsakeStatus(){
 let crowned=0
 for(let i=0;i<4;i++)crowned+=play.crowns>>i&1
 return {rainbow:bandCount(),corridor:play.planted,tags:play.tags,wreath:!!play.wreath,spins:play.spins,
  fairyBuds:play.buds,crowns:crowned,unicorn:!!play.unicorn,magic:play.magic}
}
// Gifts from earlier visits: bands, flowers along the old corridors, crowns.
;(function restoreKeepsakes(){
 const d=readKeepsakes()
 if(!d?.play)return
 for(const k of Object.keys(play))if(typeof d.play[k]==='number')play[k]=d.play[k]
 play.planted=0
 const c=Array.isArray(d.corridor)?d.corridor:[]
 for(let i=0;i+3<c.length;i+=4)plant(c[i],c[i+1],c[i+2],c[i+3],-100)
 if(play.unicorn)buildUnicorn()
})()
