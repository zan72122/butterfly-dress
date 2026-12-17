const above=name=>name==='sky'||name==='dress'
let aerial,launchAt=0,nearSky=0,swirls=0,skyWind=-20,spin=1,turnOffset=0,skyPath=[]
// Rotate the bell of the skirt into the slipstream. Apply the same map to
// lining, embroidery, organza and landing sites, keeping the waist fixed.
function liftFold(x,y,z){
 const u=clamp((1.26-y)/1.22),w=smooth(u)
 // Twist the pleats in the wind and draw the deepest hem folds together.
 const turn=.36*w+.137*sin(6*u)*u,c=cos(turn),s=sin(turn)
 const billow=.077*sin(x*6+z*4+u*5)*w
 return [(x*c-z*s)*(1-.26*w)+.87*u**1.53,y-.15*w-.165*x*u+billow,
  (z*c+x*s)*(1-.24*w)+.083*w*sin(5*x+3*u)]
}
// Guide paths leave the crown, temple and nape at different heights.
// The loose tips turn against the wind. The whole curl moves in the depth pass too.
function windLocks(lock){
 const guides=[
  [[.04,.31,-.14],[.28,.31,-.25],[.62,.52,-.43],[.68,.91,-.64],[.92,1.13,-.73],[1.08,1.02,-.78],[.99,.87,-.74]],
  [[.09,.24,-.18],[.32,.16,-.25],[.81,.37,-.41],[.95,.69,-.54],[.88,.94,-.69],[1.04,1.32,-.79]],
  [[-.12,.15,-.21],[.18,.23,-.32],[.61,.18,-.51],[1.01,.53,-.75],[1.36,.59,-.86],[1.41,.74,-.96],[1.32,.85,-.93]],
  [[.14,.2,-.16],[.33,.11,-.11],[.56,.04,-.23],[.97,.21,-.45],[1.35,.47,-.64],[1.71,.35,-.81],[1.83,.48,-.96]],
  [[.23,.12,.18],[.31,.12,.07],[.42,.19,-.09],[.75,.13,-.27],[1.21,.31,-.38],[1.54,.24,-.61],[1.67,.09,-.71]],
  [[.13,.13,-.19],[.34,-.04,-.21],[.63,-.11,-.42],[1.21,.13,-.71],[1.49,.08,-.99],[1.76,.27,-1.14]],
  [[.21,.01,-.11],[.43,-.16,-.14],[.84,-.13,-.26],[1.07,.03,-.32],[1.36,-.01,-.41],[1.59,-.19,-.69],[1.46,-.22,-.8]],
  [[-.22,.1,-.12],[.04,-.09,-.32],[.61,-.29,-.52],[.96,-.12,-.54],[1.58,-.25,-.68],[1.88,-.1,-.71]],
  [[.19,.03,-.14],[.32,-.21,-.12],[.59,-.27,-.16],[1.02,-.17,-.21],[1.29,-.3,-.37],[1.49,-.53,-.52],[1.81,-.5,-.68]],
  [[.03,-.01,-.23],[.25,-.28,-.22],[.78,-.44,-.25],[1.25,-.29,-.58],[1.59,-.34,-.86],[1.76,-.43,-.99]],
  [[.12,.04,-.16],[.3,-.25,-.19],[.59,-.38,-.32],[1.01,-.49,-.45],[1.36,-.42,-.62],[1.48,-.58,-.78],[1.21,-.71,-.8]],
  [[.23,-.02,-.1],[.32,-.33,-.1],[.56,-.51,.02],[.93,-.48,-.08],[1.2,-.63,-.16],[1.56,-.62,-.4]],
  [[.1,.04,-.19],[.12,-.29,-.26],[.42,-.53,-.12],[.69,-.54,-.07],[1.02,-.72,-.16],[1.26,-.69,-.28]]
 ]
 for(const [j,guide] of guides.entries()){
  const width=[.026,.038,.056,.071,.032,.077,.046,.081,.061,.066,.041,.035,.031][j]
  for(const r of [width,width*.58,.02,.013,.009,.0065,.004]){
   const phi=range(0,tau),drift=range(-.25,.19),spread=.046+.162*(1-r/width)
   const pts=guide.map(([x,y,z],k)=>{
    const t=k/(guide.length-1),a=phi+t*(8+3*cos(j))
    const d=spread*(.18+t)*(.77+.36*cos(5*t+j))
    if(j<2)y*=.83
    return [x+d*cos(a)+drift*t*t,y+d*sin(a)+.049*t*cos(j+7*t+phi),z+d*sin(a+2)]
   })
   lock(pts,r,.67-j*.059+range(-.2,.2),r>.01?36:27)
  }
 }
}
// Gather the silk and the jewellery on the same curved seam.
function skyBodice(parent,skinMat,satin){
 const body=new Batch(),trim=new Batch(),metal=jewel.clone()
 metal.metalness=.4;metal.roughness=.36
 metal.envMapIntensity=1.44
 metal.emissive.setHex(0x633e21)
 const stitch=0xffe4b6
 const gown=(a,t,d=0)=>{
  const wave=21*a+3*t+1.7*sin(3*a-2*t)
  const pleat=.005*sin(wave)+.002*sin(43*a-4*t)
  const r=.204+.075*t-.055*sin(t*PI)+pleat+d
  return [r*sin(a),(.466-.062*cos(a)**8+.009*sin(a*7))*t,.79*r*cos(a)]
 }
 body.add(rings(104,19,(a,t)=>[...gown(a,t),mix(0xe8b493,0xfff9ed,.51+.23*cos(21*a+3*t)+.21*t)]))
 body.put(parent,satin)
 mesh(parent,rings(56,24,(a,t)=>{
  const spread=1-smooth((t-.14)*2.88),r=.096+.163*spread
  return [r*sin(a)-.036*t,.387+.37*t,r*cos(a)*(.728+.23*t)+.029*t,
   mix(0xffc39a,0xe68973,.36*t+.14*cos(2*a)*bell((t-.32)/.14))]
 }),skinMat)
 const seam=(a,t)=>gown(a,t,.006)
 for(let j=-5;j<=5;j++){
  const strand=(t,d=0)=>seam(j*(.082+.176*t)+.11*sin(5*t+.6*j)+d,t)
  trim.tube(Array.from({length:14},(_,i)=>strand(i/13)),j%2?.0018:.0031,stitch,5,20)
  for(let i=0;i<6;i++){
   const t=.062+.153*i+.04*sin(j+3*i),dir=(i+j)%2?1:-1
   trim.tube([strand(t),strand(t+.027,.051*dir),strand(t+.077,.065*dir)],u=>.007*sin(PI*u),i%2?cream:white,5,6,.63)
   trim.ball(white,...strand(t),.005)
  }
 }
 for(let i=0;i<66;i++){
  const a=tau*i/66
  trim.ball(i%3?cream:white,...seam(a,1),.01,.012,.009,0,a,0,6,4)
  trim.ball(stitch,...seam(a,.025),.009,.008,.01,0,a,0,6,4)
 }
 for(const t of [.045,.91]){
  const [x,y,z]=seam(0,t)
  for(let i=0;i<12;i++)trim.ball(white,.027*cos(tau*i/12),y+.036*sin(tau*i/12),z+.004,.006)
  trim.ball(0x47bfd0,x,y,z+.006,.02,.028,.012)
 }
 trim.put(parent,metal)
}
const sunHair=`
 vec3 E=normalize(vViewPosition),L=normalize(mat3(viewMatrix)*vec3(.86,.59,-.43));
 float edge=1.-abs(dot(normal,E));
 float tip=smoothstep(.07,.97,cloth.z);
 float fine=tangentHair.w;
 float h=dot(normalize(tangentHair.xyz),normalize(L+E));
 float gloss=exp(-13.*(h-.12)*(h-.12));
 float arc=atan(cloth.y,cloth.x);
 float stripe=arc*6.+3.*cloth.z;
 float streak=.21*sin(stripe)/(1.+.5*fwidth(stripe));
 float sun=smoothstep(-.42,.68,dot(normal,L));
 float back=(.045+.95*tip)*(.19+.49*fine+.3*edge);
 float wave=exp(-17.*(h+.24)*(h+.24));
 outgoingLight*=.79+streak;
 outgoingLight+=diffuseColor.rgb*(.125+.19*gloss);
 outgoingLight+=mix(vec3(.86,.39,.095),vec3(1.52,1.03,.42),tip)*back*(.46+.81*gloss+sun);
 outgoingLight+=vec3(1.,.62,.26)*(.84*sun+.073*edge)*(.15+.71*wave+.6*gloss);

`
const sunSilk=`
 float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
 float sheen=pow(abs(dot(normal,normalize(vec3(.64,.42,.58)))),5.);
 float through=smoothstep(-.55,.92,dot(normal,normalize(vec3(.86,.59,-.43))));
 #ifndef OPAQUE
  diffuseColor.a*=.5+.39*grazing*grazing;
  outgoingLight+=vec3(.25,.19,.13)*(.7+grazing);
 #endif
 outgoingLight*=.76;
 outgoingLight+=diffuseColor.rgb*vec3(.145,.135,.17);
 outgoingLight+=vec3(.026,.021,.043)+vec3(1.,.78,.52)*(.21*sheen+.58*through*grazing);
`
function skyPortrait(){
 const face=group(head),hair=group(head),dressTop=group(upper)
 const skinMat=lit.clone(),eyeMat=lit.clone(),satin=silk(false,false,true,sunSilk)
 skinMat.roughness=.67
 skinMat.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   float ndl=dot(normal,normalize(vec3(.86,.59,-.43)));
   float rim=1.-abs(dot(normal,normalize(vViewPosition)));
   float wrap=smoothstep(-.91,.53,ndl);
   vec3 bounce=vec3(.27,.235,.245)+vec3(.235,.167,.11)*wrap;
   outgoingLight=.62*outgoingLight+diffuseColor.rgb*bounce;
   outgoingLight+=diffuseColor.rgb*vec3(1.72,1.25,.65)*rim*rim*wrap;
   #include <opaque_fragment>`)
 }
 eyeMat.roughness=.42
 eyeMat.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=.26*outgoingLight+.68*diffuseColor.rgb;
   #include <opaque_fragment>`)
 }
 const expression=portrait(face,true,skinMat,eyeMat)
 coiffure(hair,true)
 skyBodice(dressTop,skinMat,satin)
 for(const root of [face,hair,dressTop])root.traverse(m=>{
  if(!m.isMesh)return
  if(!m.material.transparent)m.renderOrder=-2
  m.castShadow=!m.material.transparent
  m.receiveShadow=true
 })
 const materials=new Map()
 for(const mat of [hairMat,flyaway,fabric,gauze,voile,brocade,sleeveSilk]){
  const lock=mat===hairMat||mat===flyaway
  const air=silk(lock,mat===fabric||mat===gauze,mat===sleeveSilk,lock?sunHair:sunSilk)
  air.copy(mat)
  if(mat===gauze)air.opacity=.34
  if(mat===sleeveSilk)air.opacity=.36
  materials.set(mat,air)
 }
 // Preserve the existing sky lighting on the arms.
 const armsInSun=complexion.clone()
 armsInSun.onBeforeCompile=sh=>{
  complexion.onBeforeCompile(sh)
  sh.fragmentShader=sh.fragmentShader.replaceAll('vec3(-.86,.59,-.43)','vec3(.86,.59,-.43)')
   .replace('#include <opaque_fragment>',`
    float edgeSun=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    outgoingLight+=vec3(1.47,.84,.27)*edgeSun*smoothstep(-.46,.35,dot(normal,vec3(.78,.51,-.32)));
    #include <opaque_fragment>`)
 }
 materials.set(complexion,armsInSun)
 const swaps=[]
 princess.traverse(m=>{
  if(materials.has(m.material)&&m.parent!==hillHair)swaps.push([m,m.material,materials.get(m.material)])
 })
 function toggle(on){
  for(const o of [hillFace,hillHair,...hillBodice])o.visible=!on
  for(const o of [face,hair,dressTop])o.visible=on
  head.position.y=on?.887:.924
  for(const [m,base,air] of swaps)m.material=on?air:base
 }
 return {expression,toggle}
}
function takeOff(){
 const saved=seed
 seed=7264
 const shared=[princess,...animalRoots,swarm,distantFlock,sparks,keepsakeRoot]
 const hillOnly=scene.children.filter(o=>!shared.includes(o)&&!o.isLight&&o!==sun.target)
 const root=group(scene),gardens=highCountry(root),bank=group(root)
 const cloth=princess.children.filter(o=>o.isMesh).map(m=>{
  const g=m.geometry.clone(),p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setXYZ(i,...liftFold(p.getX(i),p.getY(i),p.getZ(i)))
  g.computeVertexNormals()
  return [m,m.geometry,g]
 })
 // Keep portrait randomness independent of the garden, petals and flock.
 const beforePortrait=seed
 const look=skyPortrait()
 seed=beforePortrait
 // Share the flight buffers and depth pass while reducing wing tessellation
 // for the more distant camera. Retain the head, four lobes and both antennae.
 const hillGeometry=swarm.geometry,airGeometry=new T.InstancedBufferGeometry()
 const model=butterfly(false,true)
 if(economical)lighter(model)
 airGeometry.index=model.index
 Object.assign(airGeometry.attributes,hillGeometry.attributes,model.attributes)
 const wings=wingMat.clone()
 wings.uniforms=wingMat.uniforms
 wings.fragmentShader=wings.fragmentShader.replace('vec4(c,1.)','vec4(pow(max(c,vec3(.001)),vec3(1.31))*1.09,1.)')
 const foot=new Batch()
 for(let s of [-1,1]){
  const x=.61+s*.131,y=-.32+s*.117,z=.045+s*.106
  foot.tube([[.19,.62,z],[.34,.22,z],[x-.05,y+.17,z],[x,y,z]],t=>.057+.061*(1-t)+.018*sin(PI*t),skin,13,18)
  const dir=.038*s-.044
  foot.tube([[x,y+.046,z],[x,y-.014,z],[x+dir,y-.112,z+.061],[x+dir*1.43,y-.181,z+.114]],t=>.063*(1-.17*t)*sqrt(1-t**9),(a,t)=>mix(0xb43452,0xffac9c,t+.24*sin(a)),13,16)
  foot.ball(gold,x+dir,y-.08,z+.115,.029,.024,.014)
  foot.tube([[x-.053,y+.049,z],[x,y+.024,z+.055],[x+.054,y+.063,z]],.009,gold,6,8)
 }
 const slippers=foot.put(princess)
 const guardHair=[]
 for(const animal of animalRoots)animal.traverse(m=>{if(m.userData.fuzz)guardHair.push(m)})
 const home=animalRoots.map(m=>m.position.clone())
 const branch=cherryTree.clone()
 // Cull the canopy above the highest possible ray from the wide camera.
 const canopy=branch.geometry,indices=[],verts=canopy.attributes.position
 for(let i=0;i<canopy.index.count;i+=3){
  const a=canopy.index.getX(i),b=canopy.index.getX(i+1),c=canopy.index.getX(i+2)
  if(min(verts.getY(a),verts.getY(b),verts.getY(c))<4.51)indices.push(a,b,c)
 }
 branch.geometry=new T.BufferGeometry()
 Object.assign(branch.geometry.attributes,canopy.attributes)
 branch.geometry.setIndex(indices)
 branch.scale.set(-1.17,1.23,1);branch.position.set(.54,.26,0);bank.add(branch)
 // The lip of the hill has the same species and contact light as the meadow.
 const ground=hillOnly.find(m=>m.material===landMat)
 const slope=(x,z)=>.075-.13*x-.058*z*z+.046*sin(x*2+z)
 mesh(bank,grid(-7,-4,9,7,104,67,(x,z)=>[slope(x,z)-1.24*smooth((x-.58)/1.36),mix(0x193725,0x98af2b,rnd())]),ground.material)
 // From this camera the meadow is entirely in the distance. Use the
 // closed, lower tessellation mesh for each of the two flower species.
 const wildflowers=hillOnly.filter(o=>o.material===flowerMat)
 for(const [species,m] of wildflowers.entries()){
  let data={base:[],traits:[],irradiance:[]}
  for(let i=0;i<(m.geometry.attributes.position.count>150?157:332);i++){
   const x=range(-5.36,1.45),z=range(-2.44,2.1)
   if(abs(x)<2.72&&abs(z)<.48)continue
   let size=range(.135,.387)
   data.base.push(x,slope(x,z)-.021-1.24*smooth((x-.58)/1.36),z,size)
   data.traits.push(range(0,tau),rnd(),range(.38,.86),1)
   data.irradiance.push(.83,range(.47,1.18),0,0)
  }
  bank.add(instances(wildflowers[species|1].geometry,data,flowerMat))
 }
 const shrubs=new Batch()
 for(let i=0;i<1170;i++){
  const x=range(-5.75,1.4),z=range(-2.83,1.89),y=slope(x,z)-1.24*smooth((x-.58)/1.36)
  const shade=min(1,.41+min(...[-1.91,-2.63,.53].map((v,j)=>Math.hypot(x-v,z-home[j].z)))*.88)
  for(let j=0;j<4;j++){
   shrubs.ball(mix(0x1a380f,0xabc42b,rnd()**2).multiplyScalar(shade),x+.061*sin(2*j),y+.014,z+.053*cos(2*j),.048,range(.061,.16)*shade,.031,0,j,range(-1.3,1.3),4,2)
  }
 }
 shrubs.tube([[-5.3,.18,-1.72],[-5.19,1.06,-1.71],[-5,2.02,-1.74],[-4.75,2.73,-1.71],[-4.37,3.32,-1.65]],t=>.29-.15*t,0x512f32,12,16)
 for(let i=0;i<132;i++){
  const x=range(-5.64,-1.57),y=4.48+.18*sin(5*x)+.12*cos(13*x),z=-1.06+range(-.33,.23)
  for(let j=0;j<8;j++){
   let r=range(.03,.085),c=mix(0xe17298,0xffdfce,rnd())
   let X=x+range(-.26,.26),Y=y+range(-.22,.12),Z=z+range(-.11,.22)
   for(let k=0;k<5;k++){
    let a=k*tau/5
    shrubs.ball(c,X+r*.58*sin(a),Y+r*.58*cos(a),Z+.26*r*sin(j+a),r*.41,r*.61,r*.28,.34,j,-a,5,2)
   }
  }
 }
 for(let i=0;i<149;i++){
  const u=rnd(),x=-1.71+1.56*u,y=4.54+.083*sin(8*u)-.091*u+range(-.12,.21)
  floret(shrubs,x,y,-1.18+.14*cos(i),range(.022,.083),mix(0xfd83ad,0xffdfcb,rnd()))
 }
 shrubs.put(bank,distant)
 const whirl=vortex(root)
 const sunHome=sun.position.clone(),aim=sun.target.position.clone(),fillHome=fill.position.clone()
 function toggle(on){
  skyResolution=on
  resize()
  swarm.geometry=on?airGeometry:hillGeometry
  for(const m of guardHair)m.visible=!on&&!economical
  root.visible=on
  for(let o of hillOnly)o.visible=!on
  for(let [m,base,air] of cloth)m.geometry=on?air:base
  look.toggle(on)
  swarm.material=distantFlock.material=on?wings:wingMat
  lining.onBeforeRender=on?()=>shadeLandings(true):shadeLandings
  shadowPixels.fill(0);contacts.needsUpdate=true
  slippers.visible=on
  princess.scale.x=on?-1:1
  if(on){
   fill.position.set(2.8,3.5,5)
  }else{
   sun.target.position.copy(aim);sun.position.copy(sunHome);fill.position.copy(fillHome)
   princess.position.set(px,py,0)
   animalRoots.forEach((m,i)=>{m.position.copy(home[i]);m.visible=true;m.scale.x=abs(m.scale.x)})
  }
 }
 function update(t,dt){
  nearSky+=((view==='dress'?1:0)-nearSky)*(1-exp(-dt*.0024))
  const h=nearSky,lift=smooth((t-launchAt)/3.75),kick=exp(-max(0,t-skyWind)*.89)
  let y=.65+.89*lift+3.08*h+.077*sin(t*1.9)+.27*kick
  princess.position.set(.05+.083*sin(t*.78),y,0)
  bank.visible=h<.56;bank.position.y=-h*2.9
  const narrow=max(0,.8/camera.aspect-1)
  camera.position.set(.26*h,2.15+3.44*h+.21*(lift-1),8.85-3.04*h+2.54*narrow)
  camera.fov=31.8+8.7*h;camera.rotation.x=0
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  renderer.toneMappingExposure=.994-.04*h
  sun.target.position.set(-.28,y+1.13,0)
  sun.position.copy(sun.target.position).add(V(4.6,3.38,-2.74))
  animatePrincess(t,kick,look.expression)
  upper.rotation.set(-.063+.032*sin(t*1.7),-.17,.079+.056*sin(1.3*t))
  head.rotation.set(-.19+.055*sin(t*1.58),-.52+.106*sin(t*.8),.043,'YXZ')
  arms[1].rotation.set(-.12,-.23,.23+.14*sin(t*1.64)+.24*kick)
  companion.set(-.812,.551,.348);bendElbow(0,1.06+.16*sin(t*1.75)-.53*kick)
  upper.localToWorld(companion);companion.y+=.122+.084*sin(t*2.25)
  animalRoots.forEach((m,i)=>{
   const X=[-1.91,-2.63,.53][i],p=home[i]
   let hop=i<2?m.position.y-height(p.x,p.z):0
   m.visible=h<.36
   m.position.set(X,slope(X,p.z)+hop+bank.position.y,p.z)
   if(i===2)m.scale.x=-1
  })
  fairyLight.position.copy(companion);fairyLight.intensity=.127+.08*kick
  gardens(t,h,lift)
  whirl(t,y,h,lift,kick)
 }
 if(economical)lightenTree(scene)
 seed=saved
 return {toggle,update}
}
function vortex(root){
 const petalN=475
 const petal=instances(rings(7,6,(a,t)=>{
  const u=sin(PI*t)**.62,w=sin(a)*u
  return [w*.64,1.96*t-1,.164*u*cos(a)+.28*w*w+.32*t*t,mix(0xff7fa3,0xffeee1,t)]
 }),{loc:new Array(petalN*4).fill(0),twist:new Array(petalN*4).fill(0)},shader(`
 float a=time*twist.x+twist.y,b=twist.z+sin(a*.69);
 mat2 A=mat2(cos(a),sin(a),-sin(a),cos(a)),B=mat2(cos(b),sin(b),-sin(b),cos(b));
 p.yz=A*p.yz;n.yz=A*n.yz;p.xy=B*p.xy;n.xy=B*n.xy;
 p=p*loc.w+loc.xyz;
 tint=col*(.6+abs(dot(n,lightDir))*1.2)+vec3(.38,.11,.094)*twist.w;`,{},'attribute vec4 loc,twist;'))
 root.add(petal)
 const {loc,twist}=petal.geometry.attributes
 for(let i=0;i<petalN;i++)twist.setXYZW(i,range(1.11,4.28),i,range(0,tau),rnd())
 const place=V(),site=V(),cheek=V()
 function orbit(a,phase,r){
  let x=cos(a)*(2.62+.118*sin(3*a)),z=sin(a)
  return place.set(x+r*cos(phase),1.24+.213*x-.81*z+.13*cos(2*a+.61)-.36*max(0,-z)**4+r*sin(phase),z*1.34+.63*r*cos(phase))
 }
 const silkWind=new Batch()
 for(let j=0;j<12;j++){
  const a0=.22+j%3*2.11+.44*sin(17*j)
  const curve=Array.from({length:75},(_,k)=>orbit(a0+2.51*k/74,j*4.6+k*.12,.044+.043*(j%4)).toArray())
  const col=[0xffdfab,0xffa8b6,0xfff2f6,0x97f5ff][j%4]
  silkWind.tube(curve,t=>(.0025+.002*(j%3)+.016*(j%2))*sin(PI*t)**1.19*(.66+.37*sin(t*13.+j)),col,6,86)
 }
 const ribbon=shader(`
 p.y+=.083*sin(p.x*3.+time*1.83+p.z);
 tint=col*(1.4+pow(abs(dot(n,lightDir)),4.)+1.23*sin(p.x*3.+p.z*4.+time*3.));`)
 ribbon.transparent=true;ribbon.depthWrite=false;ribbon.opacity=.24;ribbon.side=T.FrontSide
 const threads=silkWind.put(root,ribbon)
 return (t,y,h,lift,kick)=>{
  const spread=1-.51*h+.092*kick
  threads.position.y=y+.26*(1-lift);threads.scale.x=spread
  const drift=t*.397+turnOffset-spin*1.61*kick
  const pull=skyPath.length>1?1-smooth((t-skyWind-.24)/1.26):0
  const guide=pull?new T.CatmullRomCurve3(skyPath.map(unproject)):null
  // Leave a clear cone along the camera ray to the foal, even for
  // butterflies passing very close to the lens.
  function clearView(){
   const k=camera.position.z/(camera.position.z-place.z)
   const x=(place.x-camera.position.x)*k,u=(place.y-camera.position.y)*k
   return 1-h*smooth((x-.76)/.23)*smooth((.71-abs(u+.21))/.28)
  }
  const orbitWind=(a,phase,r)=>{
   orbit(a,phase,r)
   place.x*=spread
   place.y+=y+.26*(1-lift)+.083*sin(place.x*3+1.83*t+place.z)
  }
  const f=swarm.geometry.attributes,s=distantFlock.geometry.attributes,g=sparks.geometry.attributes.glint
  swarm.geometry.instanceCount=total;distantFlock.geometry.instanceCount=smallCount
  // Intersect the camera-to-face ray with each butterfly's depth plane.
  // Keep the eight foreground visitors on an arc below the chin.
  head.localToWorld(cheek.set(-.023,-.045,.146))
  const eye=camera.position
  function aroundFace(size,visitor){
   const k=(eye.z-place.z)/(eye.z-cheek.z)
   const dx=place.x-eye.x-k*(cheek.x-eye.x)
   const dy=place.y-eye.y-k*(cheek.y-eye.y)
   const margin=.283*k+1.49*size
   if(visitor){
    const w=1-smooth((abs(dx)-margin)/.31)
    place.y-=w*.07*Math.log1p(exp((dy+margin)/.07))
    return size
   }
   return size*smooth((Math.hypot(dx,dy)-margin)/.105)
  }
  // Keep the original IDs of all landed butterflies. Small escorts flutter
  // just beyond the seams in proportion to the size of the flock on the hill.
  const gust=exp(-max(0,t-wind.value.z)*.77)
  const escorts=Math.floor(smallCount*dress/236)
  for(let i=0;i<total+smallCount;i++){
   const tiny=i>=total,j=tiny?i-total:i,m=motifs[tiny?N+j:j],attr=tiny?s:f
   let a=m.p*tau+drift+.15*sin(t*.71+m.a),phase=m.a+t*m.rate
   orbitWind(a,4*a+m.a+t*2,.047+(tiny?.53:1.02)*m.b**2)
   let size=tiny?.012+.018*m.b:.027+.057*m.b,tilt=.51*sin(m.a+t),roll=.83*cos(a*2+m.a)
   let yaw=.58*sin(t+m.a)
   if(!tiny&&i<9){
    place.set(2.58*sin(a)*spread,y+.72+.96*cos(a*2),1.52+.96*cos(a))
    size=.086+.044*m.b
    if(i===0){place.copy(companion);phase=.28*sin(t*5);size=.092}
   }
   const resting=tiny?j<escorts:i>=9&&i<9+dress
   if(resting){
    let v=m.p
    const band=(j*.4271+.173*m.b)%1
    const angle=-.97+2.42*band**.79+.139*sin(7*v+m.a)-.056*v
    let h0=.97-(.45+.51*dress/102)*v**.77
    // Let the organza sweep over some bodies and leave other wings clear.
    const offset=tiny?.028+.118*m.b**2:.043+.09*m.b+.025*cos(j*2.4)
    site.set(...liftFold(...clothAt(angle,h0,offset)))
    const {x:sx,y:sy,z:sz}=site
    const w=smooth((sx-.11)/1.24)*.46+.22*(1-smooth((sy-.1)/.9))
    site.y+=w*(.077*sin(t*2.77-sx*5+sz*4)+.116*gust)
    site.z+=w*.081*sin(t*2.2-sx*4+sy*5)
    site.x+=w*.088*(sin(t*1.75-sx*2)+gust)
    site.x*=-1;site.add(princess.position)
    const peel=(tiny?.68:.25)*smooth((v-.56)*2.27)*(.56+.44*sin(t*2.37+m.a)+kick)
    site.x-=peel*1.23;site.y+=peel*(.38+.63*sin(m.a));site.z+=peel*.53
    place.lerp(site,smooth((lift*1.98-m.b*.74)))
    size=tiny?.013+.023*m.b:.079+.067*m.b
    roll=.23+.8*sin(m.a);yaw=.8*angle+.36*cos(t+m.a)
    tilt=-.37+.23*cos(5*angle+3*v)+.21*sin(phase*.29)
    if(!tiny)phase=.185+.46*sin(phase*.39)+peel*2
   }
   if(guide&&!resting&&i>8&&j%3===0){
    guide.getPointAt((m.p+t*.51)%1,site)
    site.x+=.17*cos(phase*.31);site.y+=.14*sin(phase*.31);site.z+=.26*cos(m.a)
    place.lerp(site,pull*.94)
   }
   if(place.z>0&&i!==0)size=aroundFace(size,i<9)
   if(!resting&&i!==0)size*=clearView()
   attr.flight.setXYZW(j,...place,phase)
   attr.pose.setXYZW(j,tilt,yaw,roll,size)
  }
  for(const attr of [s,f])attr.flight.needsUpdate=attr.pose.needsUpdate=true
  for(let i=0;i<trailN+petalN;i++){
   const flower=i>=trailN,j=flower?i-trailN:i,m=motifs[i],a=tau*m.p+drift*.86
   let r=flower?.014+.046*m.b**3:.0014+.005*m.b**3
   if(flower&&j<102){
    const u=(m.p+t*.073)%1
    place.set(3.24*sin(m.a+t*.23)*spread,y-1.1+u*4.16,2.58*cos(m.a*3+u))
    r*=1.68*sin(PI*u)
   }else{
    orbitWind(a,5*a+m.a+1.62*t,.03+(flower?.86:.31)*m.b*m.b)
   }
   if(place.z>0)r*=smooth(((place.x-.11)**2+(place.y-y-2.12)**2-.18)*6)
   r*=clearView()
   if(flower&&j>280)r*=clamp(swirls*.25)
   ;(flower?loc:g).setXYZW(j,...place,r)
  }
  loc.needsUpdate=g.needsUpdate=true
 }
}
