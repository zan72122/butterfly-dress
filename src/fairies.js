// Garden friends. Once the great cherry is in full bloom the foal gives a band,
// three bee fairies come out of the blossom, and the gathered friends each wish
// for a flower crown. A tap sends a fairy to wake a sleeping bud, or puts a
// crown on a friend. Crowns stay on in every scene.
const fairySeed=seed
seed=91447
// A round bee fairy: one continuous loft from the tail to the crown of the
// head, big glossy eyes, antennae and four wings with a stiff rim.
const fairyProfile=new T.CatmullRomCurve3([[0,-.62],[.17,-.58],[.31,-.45],[.37,-.29],[.35,-.13],[.27,-.02],[.24,.05],[.31,.14],[.38,.28],[.39,.43],[.34,.57],[.21,.68],[0,.72]].map(([r,y])=>V(r,y,0)))
function beeFairy(){
 const g=new T.Group(),b=new Batch(),face=new Batch()
 b.add(rings(30,44,(a,t)=>{
  const {x:r,y}=fairyProfile.getPoint(t),front=cos(a)
  let col
  if(y>.08)col=front>.2&&y<.6&&abs(sin(a))<.85?mix(0xffd9b4,0xffe9cf,(y-.1)*2):mix(0xffc93c,0xffe27a,.5+.5*front)
  else col=sin(y*23+1.2)>.15?0x4a2a1c:mix(0xffc23a,0xffe58a,.5+.5*front)
  return [r*sin(a),y,r*cos(a)*.96,col]
 }))
 for(const s of [-1,1]){
  face.ball(0x1d0f18,.135*s,.42,.31,.085,.1,.05,0,.38*s,0,14,9)
  face.ball(white,.115*s+.02,.47,.355,.028,.03,.015)
  face.ball(white,.15*s-.012,.39,.355,.013,.014,.01)
  face.ball(0xff8a9c,.24*s,.31,.27,.06,.038,.03,0,.65*s,0,8,5)
  face.tube([[.11*s,.66,.1],[.2*s,.84,.08],[.29*s,.96,.14]],t=>.014*(1-.4*t),0x3a2418,6,10)
  face.ball(0xff7fa8,.3*s,.97,.15,.05,.05,.05,0,0,0,8,6)
 }
 face.tube([[-.075,.28,.36],[0,.245,.375],[.075,.28,.36]],t=>.011*sin(PI*t)**.5,0xb0405a,6,10)
 rosette(face,V(-.17,.66,.12),V(-.45,1,.55),.085,0xff8db5)
 const body=b.put(g,lit.clone()),head=face.put(g,lit)
 body.material.roughness=.82
 const membrane=new T.MeshStandardMaterial({color:0xdff4ff,emissive:0x9cc8ff,emissiveIntensity:.42,roughness:.1,metalness:.15,transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide})
 const wings=[]
 for(const s of [-1,1])for(const fore of [1,0]){
  const pivot=group(g,.14*s,fore?.12:.02,-.2)
  const L=fore?.66:.46,W=fore?.25:.18,lift=fore?.16:-.1
  const edge=(a,t)=>[s*t*L,sin(PI*t)**.55*sin(a)*W+lift*t+(fore?.1:-.04)*t*t,-.06*t*t]
  mesh(pivot,rings(10,8,(a,t)=>{const [x,y,z]=edge(a,t);return [x,y,z+.012*sin(PI*t)**.55*cos(a),white]},s>0),membrane).renderOrder=26
  const rim=new Batch()
  rim.tube(Array.from({length:25},(_,k)=>edge(PI/2+k*tau/24,.5-.5*cos(PI*min(k,24-k)/12))),.011,0xfff4d8,5,48)
  rim.tube([[0,0,0],[s*L*.45,lift*.45+.02,-.015],[s*L*.85,lift*.85+(fore?.06:-.02),-.045]],.006,0xfff4d8,4,10)
  rim.put(pivot,lit)
  pivot.rotation.z=fore?.4*s:-.3*s
  wings.push([pivot,s,fore])
 }
 const glowMat=new T.MeshStandardMaterial({color:0xffe28a,emissive:0xffb32a,emissiveIntensity:1.6,roughness:.3})
 const glow=mesh(g,new T.SphereGeometry(.08,12,9),glowMat,0,-.66,.16)
 return {group:g,wings,glow}
}
const fairies=[0,1,2].map(i=>{
 const f=beeFairy()
 keepsakeRoot.add(f.group)
 f.group.visible=false
 return Object.assign(f,{i,task:null,pos:V(),from:V(),start:0})
})
// Six sleeping buds in the foreground of the tree view. Each opens wide when
// a fairy brings it pollen. Positions are in garden units on the main island.
const budSpots=[[-.55,3.05],[.42,3.62],[1.2,4.15],[3.05,4.05],[4.05,3.35],[4.75,2.55]]
const budOpen=new Array(6).fill(Infinity)
function budGeometry(){
 const b=new Batch()
 b.add(rings(6,6,(a,t)=>{const r=t===0||t===1?0:.03*(1-.3*t);return [r*sin(a),t*1.02,r*cos(a),0x4f8d2c]}))
 for(const s of [-1,1])b.add(rings(8,6,(a,t)=>{
  const u=sin(PI*t)**.6,w=u*sin(a)*.09
  return [s*(.04+.32*t),.22+.3*t-.18*t*t+.02*cos(a)*u+w*w*4,w,mix(0x3f7d22,0x8ec63f,t)]
 },s>0))
 for(let j=0;j<6;j++){
  const a=j*tau/6+.2
  b.add(rings(8,6,(v,t)=>{
   const r=.03+.34*t,u=sin(PI*t)**.45,h=sin(v)*u*(.08+.07*t)
   const lift=.13*t*t+.04*sin(PI*t)
   return [r*sin(a)+h*cos(a),1.04+lift+cos(v)*u*.018+h*h*2.6,r*cos(a)-h*sin(a),mix(0xd08a9a,0xfffbf6,.2+.9*t)]
  },true))
 }
 b.ball(white,0,1.07,0,.085,.06,.085,0,0,0,10,6)
 for(let k=0;k<12;k++){const a=k*2.4,r=.045+.02*(k%2);b.ball(white,r*sin(a),1.12+.015*(k%3),r*cos(a),.013,.03,.013,0,0,0,5,3)}
 return b.geo()
}
const budMat=shader(`
 float open=smoothstep(0.,1.6,time-traits.z);
 float angle=traits.x,c=cos(angle),s=sin(angle);
 vec3 hue=clamp(abs(fract(traits.y+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.);
 hue=mix(hue,vec3(1.),.22)*vec3(1.35,1.2,1.3);
 float sway=sin(time*1.3+base.x*2.)*.06;
 if(p.y>1.01){
  vec3 q=p-vec3(0.,1.04,0.);
  float r=length(q.xz);
  if(color.g<.999){
   q.y+=(1.-open)*r*1.45;
   q.xz*=mix(.2,1.,open);
   col*=hue;
  }else{q*=.3+.7*open;col=col.g>.999&&q.y>.04?vec3(1.6,1.3,.5):vec3(1.7,1.05,.12);}
  q*=.62+.38*open;
  p=q+vec3(0.,1.04,0.);
 }
 p.xz=mat2(c,s,-s,c)*p.xz;n.xz=mat2(c,s,-s,c)*n.xz;
 p.x+=p.y*p.y*sway;
 p=p*base.w+base.xyz;
 float l=max(0.,dot(normalize(n),vec3(.72,.65,-.26)));
 float closed=1.-open;
 tint=col*(vec3(.36,.34,.5)+vec3(2.1,1.6,1.)*l+.25*max(0.,n.y))+hue*closed*(.18+.12*sin(time*2.4+base.x*3.));
 tint+=hue*.9*exp(-pow((time-traits.z-1.3)*2.4,2.));
 `,{},'attribute vec4 base,traits;')
budMat.side=T.FrontSide
const budData={base:[],traits:[]}
budSpots.forEach(([x,z],i)=>{
 budData.base.push(x,orchardHeight(x,z)-.03,z,.62+.06*sin(i*2))
 budData.traits.push(i*1.3,(i/6+.02)%1,Infinity,0)
})
let gardenBuds=null
function plantBuds(root){
 const g=new T.InstancedBufferGeometry(),base=budGeometry()
 g.index=base.index;Object.assign(g.attributes,base.attributes)
 for(const [name,values] of Object.entries(budData))g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values.map(v=>Number.isFinite(v)?v:1e6)),4))
 g.instanceCount=6
 const m=new T.Mesh(g,budMat);m.frustumCulled=false
 root.add(m)
 return m
}
budSpots.forEach(([x,z],i)=>{landmarks['bud'+i]=()=>gardenBuds?V(x,orchardHeight(x,z)+.62,z):null})
fairies.forEach(f=>{landmarks['fairy'+f.i]=()=>f.group.visible?f.pos.clone():null})
// Pollen falls in golden specks from a fairy at work.
const pollenN=72
const pollen=instances(rings(4,2,(a,t)=>[sin(a)*sin(PI*t),t*2-1,cos(a)*sin(PI*t),white]),
 {glint:new Array(pollenN*4).fill(0)},shader(`
 p*=glint.w;p+=glint.xyz;
 tint=vec3(5.,3.6,1.1)*(1.+.5*sin(time*9.+glint.y*20.));`,{},'attribute vec4 glint;'))
scene.remove(pollen);keepsakeRoot.add(pollen);pollen.renderOrder=31
// Crowns: foal, cream bunny, brown bunny, fawn.
const crownSpecs=[
 {radius:.07,axis:V(-.36,1,0),anchor:()=>orchard?.pony?.userData.skull,at:[-.075,.1,0],r:.03},
 {radius:.148,axis:V(0,1,.3),anchor:()=>animalRoots[0],at:[0,.535,.05],r:.046},
 {radius:.148,axis:V(0,1,.3),anchor:()=>animalRoots[1],at:[0,.535,.05],r:.046},
 {radius:.075,axis:V(-.3,1,0),anchor:()=>animalRoots[2].userData.skull,at:[-.012,.12,0],r:.031}
]
const crowns=crownSpecs.map((c,i)=>{
 const m=circlet(c.radius,c.axis,7,crownColors.slice(i).concat(crownColors.slice(0,i)),c.r)
 const wish=new T.Mesh(m.geometry,wishMat)
 keepsakeRoot.add(wish);wish.visible=false;wish.renderOrder=27
 return {mesh:m,wish,spec:c,flying:-1,attached:false}
})
const crownLandmarks=['foal','bunny','bunny2','fawn']
landmarks.foal=()=>orchard?.pony?.userData.skull?.localToWorld(V(-.02,.05,0))??null
function attachCrown(c){
 const anchor=c.spec.anchor()
 if(!anchor)return false
 anchor.add(c.mesh)
 c.mesh.position.set(...c.spec.at);c.mesh.rotation.set(0,0,0);c.mesh.scale.setScalar(1)
 c.attached=true
 return true
}
const crownFrom=V(),crownTo=V(),crownScale=V(),crownQuat=new T.Quaternion()
let foalGaveAt=-9
function gardenTap(point){
 if(view!=='tree'||!orchard)return false
 const s=orchard.status(),t=clock.value
 if(!s.fullBloom)return false
 // Whichever wish, fairy or bud is nearest the finger answers.
 const wishes=s.gathered===4?crownLandmarks.filter((n,i)=>!(play.crowns>>i&1)):[]
 const target=touched(point,[...wishes,...fairies.map(f=>'fairy'+f.i),...budSpots.map((_,i)=>'bud'+i)],.12)
 if(!target)return false
 if(wishes.includes(target)){
  const i=crownLandmarks.indexOf(target),c=crowns[i]
  play.crowns|=1<<i
  c.flying=t
  keepsakeRoot.add(c.mesh)
  chime('crown')
  saveSoon()
  return true
 }
 const closed=budSpots.map((_,i)=>i).filter(i=>budOpen[i]===Infinity&&!fairies.some(f=>f.task?.bud===i))
 let bud=target.startsWith('bud')?+target.slice(3):closed[0]
 if(bud===undefined||budOpen[bud]!==Infinity||fairies.some(f=>f.task?.bud===bud))bud=closed[0]
 const fairy=fairies.find(f=>!f.task)
 if(bud===undefined||!fairy){
  const f=fairies[Math.floor(t*7)%3];burstHearts(f.pos.clone().add(V(0,.2,0)),3,.07);chime('fairy')
  return true
 }
 fairy.task={bud,start:t};fairy.from.copy(fairy.pos)
 chime('fairy')
 return true
}
function openBud(i,t){
 budOpen[i]=t
 play.budMask|=1<<i
 const traits=gardenBuds?.geometry.attributes.traits
 if(traits){traits.setZ(i,t);traits.needsUpdate=true}
 play.buds++
 chime('bud')
 const [x,z]=budSpots[i]
 burstHearts(V(x,orchardHeight(x,z)+.95,z),4,.09)
 if(play.buds>=3)giveBand(5,V(x,orchardHeight(x,z)+.9,z))
 saveSoon()
}
// Loops in front of the canopy, clear of the face.
const fairyHome=[[.35,1.55,2.75],[3.55,2.2,2.6],[2.6,2.95,1.6]]
function fairyLoop(i,t,out){
 const [x,y,z]=fairyHome[i],w=.9+.17*i,a=t*w+i*2.1
 return out.set(x+.55*sin(a),y+.22*sin(2*a+i),z+.35*cos(a))
}
function updateGarden(t){
 const garden=inGarden(view)&&orchard
 if(garden&&!gardenBuds){
  gardenBuds=plantBuds(orchard.root)
  budOpen.forEach((v,i)=>{if(play.budMask>>i&1)budOpen[i]=-100})
  const tr=gardenBuds.geometry.attributes.traits
  budOpen.forEach((v,i)=>tr.setZ(i,Number.isFinite(v)?v:1e6));tr.needsUpdate=true
 }
 const s=garden?orchard.status():null
 // The foal's gift when the great cherry first reaches full bloom.
 if(s?.fullBloom&&!(play.pieces>>4&1)&&s.gathered===4){
  foalGaveAt=t;play.friends|=8
  giveBand(4,orchard.pony.userData.skull.localToWorld(V(0,.15,0)))
 }
 const active=!!(s?.fullBloom&&view==='tree')
 const hillHelpers=(view==='wide'||view==='hill')&&play.buds>=3
 let speck=0
 const glint=pollen.geometry.attributes.glint,q=V()
 for(const f of fairies){
  const show=active||(hillHelpers&&f.i<2)
  f.group.visible=show
  if(!show)continue
  f.group.scale.setScalar(active?.36:.17)
  if(active){
   if(f.task){
    const [x,z]=budSpots[f.task.bud],over=V(x,orchardHeight(x,z)+.62*1.55+.2,z)
    const age=t-f.task.start
    if(age>=1.9&&budOpen[f.task.bud]===Infinity)openBud(f.task.bud,t)
    if(age<1.3){
     const u=smooth(age/1.3)
     f.pos.lerpVectors(f.from,over,u);f.pos.y+=.6*sin(PI*u)
    }else if(age<2.8){
     f.pos.copy(over).add(V(.08*sin(age*7),.05*sin(age*11),.06*cos(age*7)))
     for(let k=0;k<24&&speck<pollenN;k++,speck++){
      const u=((age*1.4+k*.37)%1),a=k*2.4+age*3
      glint.setXYZW(speck,f.pos.x+.1*sin(a)*u,f.pos.y-.12-u*.5,f.pos.z+.1*cos(a)*u,.018*(1-u)*(.6+.4*sin(k)))
     }
    }else if(age<4.1){
     fairyLoop(f.i,t,q)
     f.pos.lerpVectors(over,q,smooth((age-2.8)/1.3))
    }else f.task=null
   }else fairyLoop(f.i,t,f.pos)
  }else{
   // On the hill two fairies visit the newest flowers of the corridor.
   const n=min(play.planted,corridorCap),k=(play.planted-1-((f.i*5+Math.floor(t*.4))%max(1,min(n,24)))+corridorCap*9)%corridorCap
   const rec=corridorRing[k]
   const [x,z]=rec?rec:[-1.2-f.i,.9]
   q.set(x,height(x,z)+.42+.08*sin(t*3+f.i),z)
   f.pos.lerp(q,.08)
   f.pos.y+=.03*sin(t*5+f.i)
  }
  f.group.position.copy(f.pos)
  f.group.lookAt(camera.position.x,f.pos.y,camera.position.z)
  f.group.rotateY(.5*sin(t*1.3+f.i));f.group.rotateX(.22+.06*sin(t*2+f.i))
  for(const [pivot,side,fore] of f.wings)pivot.rotation.y=side*(.25+.55*sin(t*38+fore*1.3+f.i))
  f.glow.material.emissiveIntensity=1.2+.6*sin(t*4+f.i)
 }
 pollen.visible=speck>0
 pollen.geometry.instanceCount=speck;glint.needsUpdate=true
 // Crown wishes and flights.
 for(const [i,c] of crowns.entries()){
  const anchor=c.spec.anchor()
  const crowned=play.crowns>>i&1
  if(crowned&&!c.attached&&c.flying<0&&anchor)attachCrown(c)
  if(c.flying>=0){
   if(!anchor){c.flying=-1;continue}
   const u=clamp((t-c.flying)/1.1)
   anchor.updateWorldMatrix(true,false)
   crownTo.set(...c.spec.at);anchor.localToWorld(crownTo)
   crownFrom.copy(companion)
   c.mesh.position.lerpVectors(crownFrom,crownTo,smooth(u));c.mesh.position.y+=.6*sin(PI*u)
   anchor.matrixWorld.decompose(V(),crownQuat,crownScale)
   c.mesh.quaternion.copy(crownQuat);c.mesh.rotateY(tau*(1-smooth(u)))
   c.mesh.scale.copy(crownScale).multiplyScalar(.4+.6*u)
   if(u>=1){
    c.flying=-1;attachCrown(c)
    burstHearts(crownTo.clone().add(V(0,.12,0)),4,.08)
    const all=play.crowns===15
    if(all)giveBand(6,crownTo.clone().add(V(0,.2,0)))
   }
  }
  const wishing=garden&&view==='tree'&&s?.gathered===4&&s.fullBloom&&!crowned&&anchor
  c.wish.visible=!!wishing
  if(wishing){
   anchor.updateWorldMatrix(true,false)
   anchor.localToWorld(q.set(...c.spec.at))
   c.wish.position.copy(q).add(V(0,.32+.04*sin(t*2.2+i),0))
   c.wish.scale.setScalar(1.8*(1+.08*sin(t*3+i)))
   c.wish.rotation.set(.35,t*1.1+i,0)
  }
 }
}
seed=fairySeed
