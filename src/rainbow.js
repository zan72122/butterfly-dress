// Keepsakes. Each friend whose wish comes true gives one band of a solid
// rainbow that stands in the sky of every scene. The gifts outlive the page.
const keepsakeRoot=group(scene)
const bandHue=[[1.8,.15,.19],[1.9,.62,.05],[1.75,1.45,.09],[.26,1.38,.3],[.11,.66,1.9],[.38,.25,1.6],[1.15,.27,1.6]]
const play={pieces:0,crowns:0,wreath:0,tags:0,spins:0,buds:0,budMask:0,unicorn:0,magic:0,planted:0,friends:0}
const bandLight={value:new Array(7).fill(0)}
const bandCount=()=>{let n=0;for(let k=0;k<7;k++)n+=play.pieces>>k&1;return n}
// Seven concentric closed tubes, flattened in depth. Colour carries the band
// index, the position along the arc and the angle around the section.
const arcSeed=seed
seed=51713
const arcBatch=new Batch()
for(let k=0;k<7;k++){
 const R=1-k*.037
 arcBatch.add(rings(8,120,(a,t)=>{
  const q=-.1+(PI+.2)*t,w=.0185,d=.011
  return [cos(q)*(R+w*sin(a)),sin(q)*(R+w*sin(a)),d*cos(a),C().setRGB(k/6,t,.5+.5*sin(a))]
 },true))
}
const rainbowMat=shader(`
 int k=int(col.r*6.+.5);
 float lit=bands[k],t=col.g;
 vec3 hue=k==0?vec3(${bandHue[0]}):k==1?vec3(${bandHue[1]}):k==2?vec3(${bandHue[2]}):k==3?vec3(${bandHue[3]}):k==4?vec3(${bandHue[4]}):k==5?vec3(${bandHue[5]}):vec3(${bandHue[6]});
 float shown=smoothstep(t-.08,t+.02,lit*1.12-.06);
 float fresh=exp(-max(0.,lit-1.)*1.6)*shown;
 vec3 N=normalize(normalMatrix*n),E=normalize(-(modelViewMatrix*vec4(p,1.)).xyz);
 float core=abs(dot(N,E));
 vec3 ghost=vec3(1.05,1.08,1.2)*(.75+.35*core)+vec3(.25,.2,.3)*pow(.5+.5*sin(t*40.-time*1.5+float(k)),6.);
 float sweep=exp(-pow((t-lit*1.12+.1)*9.,2.))*step(lit,1.2);
 tint=mix(ghost,hue*(.95+.4*core)+fresh*.5*sin(t*60.-time*4.),shown)+vec3(1.4,1.2,1.)*sweep*1.3;
 tint=mix(tint,fogTint,fogAmount);
 alpha=mix((.16+.1*core)*ghostAlpha,.72+.26*core,shown)+.3*sweep;
 `,{bands:bandLight,fogTint:{value:C(0xbcd8ff)},fogAmount:{value:.2},ghostAlpha:{value:1}},'uniform float bands[7];uniform vec3 fogTint;uniform float fogAmount,ghostAlpha;varying float alpha;','gl_FragColor=vec4(tint,alpha);')
rainbowMat.fragmentShader='varying float alpha;'+rainbowMat.fragmentShader
rainbowMat.transparent=true;rainbowMat.depthWrite=false;rainbowMat.side=T.FrontSide
const rainbowArc=arcBatch.put(keepsakeRoot,rainbowMat)
rainbowArc.renderOrder=30;rainbowArc.frustumCulled=false
seed=arcSeed
// Where the arch stands, and which point of each band the gift flies to.
const rainbowStage={
 hill:{at:[-4.5,-8.5,-40],r:18.5,turn:.1,aim:2.2,fog:[0xc9e2ff,.08]},
 sky:{at:[-6,-23,-70],r:43,turn:-.1,aim:1.95,fog:[0xd5e6ff,.18]},
 garden:{at:[-5,-24,-57],r:41,turn:.08,aim:1.9,fog:[0xffd6c4,.22]}
}
const stageOf=name=>inGarden(name)?'garden':above(name)?'sky':'hill'
function bandPoint(k,stage,out=V()){
 const s=rainbowStage[stage],R=s.r*(1-k*.037),q=s.aim+.05*k
 out.set(cos(q)*R,sin(q)*R,0).applyAxisAngle(V(0,1,0),s.turn)
 return out.add(V(...s.at))
}
function placeRainbow(){
 const s=rainbowStage[stageOf(view)]
 rainbowArc.position.set(...s.at);rainbowArc.scale.setScalar(s.r);rainbowArc.rotation.y=s.turn
 rainbowMat.uniforms.fogTint.value.set(s.fog[0]);rainbowMat.uniforms.fogAmount.value=s.fog[1]
}
// A closed pillow: the outline swells to a rounded rim, poles at front and back.
function pillow(outline,depth,n=48,l=8,col=white){
 return rings(n,l,(a,t)=>{
  const s=sin(PI*t)**.55,[x,y]=outline(a)
  return [x*s,y*s,-cos(PI*t)*depth*(.3+.7*s),typeof col==='function'?col(a,t):col]
 })
}
const starOutline=a=>{const r=.46+.54*(.5+.5*cos(5*a))**2.4;return [r*sin(a),r*cos(a)]}
const heartOutline=a=>[16*sin(a)**3/17,(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/17+.1]
const starGeo=pillow(starOutline,.3,60,8),heartGeo=pillow(heartOutline,.34,40,8)
// Gifts in flight. Each pops out of the friend, turns once so the child sees
// who gave it, then flies to its band, which fills along its length.
const gifts=[]
const giftTrailN=60
const giftTrail=instances(rings(4,2,(a,t)=>[sin(a)*sin(PI*t),t*2-1,cos(a)*sin(PI*t),white]),
 {glint:new Array(giftTrailN*4).fill(0)},shader(`
 p*=glint.w;p+=glint.xyz;
 tint=vec3(6.,4.6,2.2)*(1.1+.6*sin(time*7.+glint.x*13.));`,{},'attribute vec4 glint;'))
keepsakeRoot.add(giftTrail);giftTrail.renderOrder=31
function gemMaterial(k){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.25,envMapIntensity:1.2})
 const [r,g,b]=bandHue[k]
 m.color.setRGB(min(1,r*.6+.25),min(1,g*.6+.25),min(1,b*.6+.25))
 m.emissive.setRGB(r*.55,g*.55,b*.55)
 return m
}
// bandFilled: when the band began to fill. Infinity while its gift is in flight.
const bandFilled=new Array(7).fill(-1e9)
function giveBand(k,from){
 if(play.pieces>>k&1)return false
 play.pieces|=1<<k
 bandFilled[k]=Infinity
 const gem=mesh(keepsakeRoot,starGeo,gemMaterial(k))
 gem.renderOrder=29
 gifts.push({k,gem,from:from.clone(),born:clock.value})
 chime('gift')
 saveSoon()
 return true
}
const giftCurve=new T.QuadraticBezierCurve3(V(),V(),V()),giftPoint=V(),giftHover=V()
function updateGifts(t){
 placeRainbow()
 const lights=bandLight.value
 for(let k=0;k<7;k++){
  const d=t-bandFilled[k]
  lights[k]=play.pieces>>k&1&&d>=0?min(3,clamp(d/2.4)+max(0,d-2.4)*.12):0
 }
 let trail=0
 const glint=giftTrail.geometry.attributes.glint
 for(let i=gifts.length-1;i>=0;i--){
  const g=gifts[i],age=t-g.born
  const end=bandPoint(g.k,stageOf(view))
  giftHover.copy(g.from).y+=.55
  let s
  if(age<1.5){
   const u=smooth(age/.55)
   giftPoint.lerpVectors(g.from,giftHover,u)
   giftPoint.y+=.05*sin(age*6)
   s=(.2+.8*u)*(1+.25*exp(-age*4)*sin(age*30))
  }else{
   const u=clamp((age-1.5)/2.1),e=u*u*(3-2*u)
   giftCurve.v0.copy(giftHover);giftCurve.v2.copy(end)
   giftCurve.v1.set((giftHover.x+end.x)/2,max(giftHover.y,end.y)+6,(giftHover.z+end.z)/2)
   giftCurve.getPoint(e,giftPoint)
   s=1-.45*e
   if(u>=1){
    bandFilled[g.k]=t;chime('band')
    keepsakeRoot.remove(g.gem);g.gem.material.dispose();gifts.splice(i,1)
    continue
   }
  }
  // Constant size on screen, about a tenth of the height while it hovers.
  s*=.052*giftPoint.distanceTo(camera.position)*41/camera.fov
  g.gem.position.copy(giftPoint);g.gem.scale.setScalar(s)
  g.gem.lookAt(camera.position);g.gem.rotateY(age*5.5)
  for(let j=0;j<10&&trail<giftTrailN;j++,trail++){
   const a=j*2.4+t*3,f=1-j/10
   glint.setXYZW(trail,giftPoint.x+.5*s*sin(a)*(1-f),giftPoint.y-.32*s*j/10+.2*s*cos(a)*(1-f),giftPoint.z+.3*s*cos(a),(.06+.03*sin(j+t*9))*s*f)
  }
 }
 giftTrail.geometry.instanceCount=trail
 glint.needsUpdate=true
}
// Short synthesized chimes on a pentatonic scale, created on the first touch.
let audio=null,lastChime={}
addEventListener('pointerdown',()=>{try{audio??=new AudioContext();audio.resume()}catch(e){}})
const chimeScale=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.5,1567.98,1760,2093]
function tone(f,at,len,vol,type='sine',slide=0){
 const o=audio.createOscillator(),g=audio.createGain()
 o.type=type;o.frequency.setValueAtTime(f,at)
 if(slide)o.frequency.exponentialRampToValueAtTime(f*slide,at+len*.6)
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.012)
 g.gain.exponentialRampToValueAtTime(.0001,at+len)
 o.connect(g).connect(audio.destination);o.start(at);o.stop(at+len+.05)
}
function chime(kind,pitch=0){
 try{
  if(!audio||audio.state!=='running')return
  const now=audio.currentTime
  if(now-(lastChime[kind]??-9)<(kind==='plant'?.11:.05))return
  lastChime[kind]=now
  const n=i=>chimeScale[min(chimeScale.length-1,max(0,i))]
  if(kind==='plant')tone(n(pitch%8),now,.32,.035,'triangle')
  if(kind==='tag'){tone(392,now,.28,.07,'sine',2.2);for(let i=0;i<3;i++)tone(n(5+i),now+.18+i*.07,.18,.035,'triangle')}
  if(kind==='gift')[4,6,8,10].forEach((i,j)=>tone(n(i),now+j*.08,.6,.05))
  if(kind==='band')for(let i=0;i<8;i++)tone(n(i+2),now+i*.06,.9,.035,'triangle')
  if(kind==='fairy')for(let i=0;i<6;i++)tone(n(7+(i%2)),now+i*.05,.16,.025)
  if(kind==='bud')[0,2,4].forEach(i=>tone(n(i)/2,now,1.3,.04,'triangle'))
  if(kind==='crown')[5,7,9].forEach((i,j)=>tone(n(i),now+j*.1,1.1,.04))
  if(kind==='spin')tone(n(2+pitch),now,.5,.04,'triangle',1.5)
  if(kind==='magic'||kind==='unicorn')for(let i=0;i<11;i++)tone(n(i),now+i*.07,1.4,.03,'triangle')
 }catch(e){}
}
// Normalized screen positions of the friends, for taps and for the checks.
const landmarks={}
function onScreen(p){
 const v=p.clone().project(camera)
 if(v.z>1||v.z<-1)return null
 return [.5+.5*v.x,.5-.5*v.y]
}
function where(name){
 const f=landmarks[name],p=f?.()
 return p?onScreen(p):null
}
// Nearest named landmark to a tap, within a generous radius for small fingers.
function touched(point,names,radius=.13){
 let best=null,dist=radius
 for(const name of names){
  const s=where(name)
  if(!s)continue
  const d=Math.hypot((s[0]-point[0])*innerWidth/innerHeight,s[1]-point[1])
  if(d<dist){dist=d;best=name}
 }
 return best
}
// Keep gifts between visits. A '?new' address starts a fresh day.
const storeKey='butterfly-dress-keepsakes-v1'
let saveDue=false,savedAt=-9
function saveSoon(){saveDue=true}
function readKeepsakes(){
 try{
  if(typeof localStorage==='undefined'||/[?&]new\b/.test(location.search))return null
  return JSON.parse(localStorage.getItem(storeKey)||'null')
 }catch(e){return null}
}
function writeKeepsakes(t){
 if(!saveDue||t-savedAt<1.5)return
 saveDue=false;savedAt=t
 try{
  if(typeof localStorage==='undefined')return
  localStorage.setItem(storeKey,JSON.stringify({play,corridor:corridorRecord()}))
 }catch(e){}
}
