// Friends on the hill. The cream bunny plays tag: touch it and it springs up
// with a twist, then bounds to another hollow, the brown one chasing behind.
// The fawn wishes for flowers around it and wears a wreath once they bloom.
const friendSeed=seed
seed=73021
const friendHome=animalRoots.map(m=>m.position.clone())
const friendSize=animalRoots.map(m=>m.scale.x)
// Five closed petals around a raised centre, facing +z.
const bloomCache=new Map()
function bloomGeo(col){
 if(!bloomCache.has(col)){
  const b=new Batch()
  for(let j=0;j<5;j++){const a=j*tau/5;b.ball(col,.55*sin(a),.55*cos(a),0,.33,.52,.26,0,0,-a,6,3)}
  b.ball(gold,0,0,.24,.3,.3,.26,0,0,0,6,3)
  bloomCache.set(col,b.geo())
 }
 return bloomCache.get(col)
}
const toward=new T.Quaternion(),towardEuler=new T.Euler(),zAxis=V(0,0,1)
function rosette(batch,p,normal,r,col){
 towardEuler.setFromQuaternion(toward.setFromUnitVectors(zAxis,normal.clone().normalize()))
 batch.add(bloomGeo(col),p.x,p.y,p.z,r,r,r,towardEuler.x,towardEuler.y,towardEuler.z)
}
// A circlet of roses and leaves around an axis, as worn on a head or a neck.
function circlet(radius,axis,count,colors,r=radius*.42){
 const b=new Batch(),up=axis.clone().normalize()
 const u=V(1,0,0).cross(up).lengthSq()<.01?V(0,0,1):V(1,0,0)
 u.sub(up.clone().multiplyScalar(u.dot(up))).normalize()
 const w=up.clone().cross(u)
 const ring=a=>u.clone().multiplyScalar(cos(a)*radius).addScaledVector(w,sin(a)*radius)
 b.tube(Array.from({length:count*4+1},(_,i)=>ring(i*tau/(count*4)).toArray()),radius*.11,0x5b8c2a,6,count*8)
 for(let i=0;i<count;i++){
  const a=i*tau/count,p=ring(a),out=p.clone().normalize().multiplyScalar(.55).addScaledVector(up,.7)
  rosette(b,p,out,r,colors[i%colors.length])
  const q=ring(a+tau/count/2),dir=q.clone().normalize()
  b.ball(0x4f8f2c,q.x+dir.x*r*.3,q.y+dir.y*r*.3,q.z+dir.z*r*.3,r*.32,r*.32,r*.75,0,Math.atan2(dir.x,dir.z),0,5,3)
 }
 const m=new T.Mesh(b.geo(),lit)
 m.castShadow=false;m.receiveShadow=true
 return m
}
const crownColors=[0xff7fa6,0xfff1dc,0xffc95a,0xc59bff,0x8fd6ff]
// Hearts rise from a happy friend.
const heartMat=new T.MeshStandardMaterial({color:0xff5c8e,emissive:0xff2a6a,emissiveIntensity:.9,roughness:.25,metalness:.08})
const hearts=Array.from({length:14},()=>{
 const m=mesh(keepsakeRoot,heartGeo,heartMat);m.visible=false;m.renderOrder=28;m.born=-9;return m
})
let heartNext=0
function burstHearts(p,n=5,size=.07){
 for(let i=0;i<n;i++){
  const h=hearts[heartNext++%hearts.length]
  h.born=clock.value+i*.12;h.origin=p.clone();h.size=size*(.8+.4*((i*.618)%1));h.drift=(i-n/2)*.5
 }
}
function updateHearts(t){
 for(const h of hearts){
  const age=t-h.born
  h.visible=age>=0&&age<1.8
  if(!h.visible)continue
  const k=smooth(age*4)*(1-smooth((age-1.2)/.6))
  h.position.copy(h.origin).add(V(h.drift*h.size*1.6*age+h.size*.6*sin(age*5+h.drift),h.size*9*age,0))
  h.scale.setScalar(h.size*k*(1+.12*sin(age*14)))
  h.lookAt(camera.position);h.rotateZ(.25*sin(age*3+h.drift))
 }
}
// The fawn's wish floats above its head as a slowly turning flower.
const wishFlower=new Batch()
for(let i=0;i<6;i++){const a=i*tau/6;wishFlower.ball([0xff6b8b,0xffa74d,0xffe066,0x7fe08a,0x6cb8ff,0xb48cff][i],.5*sin(a),.5*cos(a),0,.3,.46,.22,0,0,-a,6,3)}
wishFlower.ball(gold,0,0,.2,.28,.28,.24,0,0,0,6,3)
const wishMat=lit.clone();wishMat.emissive.setRGB(.35,.3,.28)
const fawnWish=wishFlower.put(keepsakeRoot,wishMat)
fawnWish.renderOrder=27
const fawnWreath=circlet(.122,V(.28,1,0),9,[0xff86b0,0xfff3e2,0xffd36b,0xffa3c7,0xd7b2ff],.044)
fawnWreath.position.set(.252,.84,0)
animalRoots[2].add(fawnWreath)
fawnWreath.visible=false
let wreathAt=-9,fawnHappy=-9
// Hollows in the meadow, all inside the wide view and clear of the dress.
const chaseSpots=[[-1.55,1.3],[-2.45,.5],[-.7,1.62],[-1.95,-.15],[-.25,1.15],[-2.85,1.35],[-1.15,.7],[-.4,-.05]]
const chase={phase:'home',start:0,from:V(),to:V(),spot:-1,lastTag:-99,follower:{from:V(),to:V(),start:0}}
const bunnyPos=[V(),V()],bunnyFace=[0,0],chasing=[false,false]
landmarks.bunny=()=>animalRoots[0].position.clone().add(V(0,.3*friendSize[0],0))
landmarks.bunny2=()=>animalRoots[1].position.clone().add(V(0,.3*friendSize[1],0))
landmarks.fawn=()=>animalRoots[2].position.clone().add(V(.1,.75,0))
function hillFriendTap(point){
 const who=touched(point,['bunny','bunny2','fawn'])
 if(!who)return false
 const t=clock.value
 if(who==='fawn'){
  fawnHappy=t;burstHearts(landmarks.fawn().add(V(0,.25,0)),4,.09);chime('tag')
  return true
 }
 tagBunny(t)
 return true
}
function bunnyAt(i){return chasing[i]?bunnyPos[i]:friendHome[i]}
function tagBunny(t){
 const here=bunnyAt(0).clone()
 play.tags++
 chase.lastTag=t
 burstHearts(here.clone().add(V(0,.42,0)),5,.1)
 chime('tag')
 plantRing(here.x,here.z,.22,7,(play.tags*.21)%1,t+.3)
 // Leave the current hollow for the next one in a fixed round.
 chase.spot=(chase.spot+1)%chaseSpots.length
 const [x,z]=chaseSpots[chase.spot]
 chase.from.copy(here);chase.to.set(x,height(x,z),z)
 chase.phase='run';chase.start=t
 const f=chase.follower
 f.from.copy(bunnyAt(1));f.start=t+.55
 const back=V().subVectors(chase.from,chase.to).setY(0).normalize().multiplyScalar(.42)
 f.to.copy(chase.to).add(back).setY(height(chase.to.x+back.x,chase.to.z+back.z))
 chasing[0]=chasing[1]=true
 if(play.tags>=3&&giveBand(1,here.clone().add(V(0,.3,0)))){play.friends|=3;saveSoon()}
}
// A run is a series of short bounds. Returns the progress 0..1.
function bound(from,to,start,t,out,speed=1.5){
 const dist=from.distanceTo(to),dur=max(.6,dist/speed),u=clamp((t-start)/dur)
 const hops=max(2,Math.round(dist/.34)),k=u*hops,frac=k%1
 out.lerpVectors(from,to,u)
 out.y=height(out.x,out.z)+(u<1?.15*sin(PI*frac):0)
 return u
}
function updateChase(t){
 const hill=view==='wide'||view==='hill'
 if(!hill){fawnWish.visible=false;return}
 const roots=animalRoots
 // Binky: a leap with a half twist straight up, before running.
 if(chase.phase==='run'||chase.phase==='wait'||chase.phase==='return'){
  const leap=t-chase.start
  let u
  if(chase.phase==='return'){
   u=bound(chase.from,friendHome[0],chase.start,t,bunnyPos[0],1.2)
   bound(chase.follower.from,friendHome[1],chase.start+.3,t,bunnyPos[1],1.2)
   if(u>=1&&t-chase.start>2.6){chase.phase='home';chasing[0]=chasing[1]=false}
  }else{
   if(leap<.7){
    bunnyPos[0].copy(chase.from);bunnyPos[0].y+=.36*sin(PI*leap/.7)
   }else u=bound(chase.from,chase.to,chase.start+.7,t,bunnyPos[0])
   const f=chase.follower
   if(t>=f.start)bound(f.from,f.to,f.start+.2,t,bunnyPos[1],1.65)
   else bunnyPos[1].copy(f.from)
   if(chase.phase==='run'&&u>=1)chase.phase='wait'
   if(t-chase.lastTag>16){
    chase.phase='return';chase.start=t
    chase.from.copy(bunnyPos[0]);chase.follower.from.copy(bunnyPos[1])
   }
  }
  for(let i=0;i<2;i++){
   if(!chasing[i])continue
   const r=roots[i],p=bunnyPos[i],s=friendSize[i]
   const moving=r.position.distanceToSquared(p)>1e-6
   const dx=p.x-r.position.x,dz=p.z-r.position.z
   if(moving&&dx*dx+dz*dz>1e-5)bunnyFace[i]=Math.atan2(dx,dz)
   else if(chase.phase==='wait')bunnyFace[i]+=(.25*sin(t*.9+i)-bunnyFace[i])*.08
   r.position.copy(p)
   let spin=0
   if(i===0&&chase.phase!=='return'&&leap<.7)spin=tau*smooth(leap/.7)
   r.rotation.y=bunnyFace[i]+spin
   if(chase.phase==='wait'){
    const beg=max(0,sin(t*2.6+i*1.7))**8
    r.position.y+=.06*s*beg
    r.rotation.x=-.12-.1*beg
   }else r.rotation.x=0
  }
 }
 // The fawn's wish, granted when enough corridor flowers grow around it.
 const fawn=roots[2]
 if(!play.wreath&&nearFawn>=8){
  play.wreath=1;wreathAt=t;play.friends|=4
  burstHearts(landmarks.fawn().add(V(0,.3,0)),6,.1)
  giveBand(2,landmarks.fawn().add(V(0,.25,0)))
  saveSoon()
 }
 fawnWreath.visible=!!play.wreath
 if(play.wreath)fawnWreath.scale.setScalar(smooth((t-wreathAt)*2.2)*(1+.25*exp(-(t-wreathAt)*3)*sin((t-wreathAt)*18)))
 const joy=max(t-wreathAt<2.5?1-(t-wreathAt)/2.5:0,t-fawnHappy<1.2?1-(t-fawnHappy)/1.2:0)
 if(joy>0){fawn.position.y=friendHome[2].y+.16*abs(sin(joy*PI*3))*joy}
 fawnWish.visible=!play.wreath
 if(!play.wreath){
  const p=landmarks.fawn()
  fawnWish.position.set(p.x+.05,p.y+.42+.05*sin(t*2.1),p.z)
  fawnWish.scale.setScalar(.075*(1+.08*sin(t*3.3)))
  fawnWish.lookAt(camera.position);fawnWish.rotateZ(t*.8)
 }
}
// Called before a new scene is built, so it records the original places.
function settleFriends(){
 animalRoots.forEach((m,i)=>m.position.copy(friendHome[i]))
}
seed=friendSeed
