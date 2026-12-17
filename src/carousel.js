// The merry-go-round in the whirlwind. Friends made happy on the hill ride
// cloud cushions that rise and fall on striped poles under a garland canopy.
// Every swirl drawn in the sky turns it; three turns earn the green band.
let carousel=null
const seatCount=4
function buildCarousel(){
 const saved=seed
 seed=81233
 const root=group(keepsakeRoot),seats=[],poles=[]
 const cushion=new Batch()
 for(let j=0;j<11;j++){
  const a=j*2.4,u=j===0?0:range(.35,1),r=range(.13,.21)*(1.25-.4*u)
  cushion.add(oval(white,12,8,(x,y,z)=>{
   const s=1+.08*sin(6*x+4*z)*cos(5*y)
   return [x*s,y*s,z*s,mix(0xffe3ef,0xfffbf4,.45+.5*y)]
  }),.27*u*cos(a),.04*sin(j*1.7)-.03*u,.2*u*sin(a),r*1.35,r*.72,r)
 }
 floret(cushion,0,.05,.27,.06,0xff8db5)
 const cushionGeo=cushion.geo()
 const bouquet=new Batch()
 for(let i=0;i<7;i++){
  const a=i*tau/7,p=V(.08*sin(a),.12+.05*cos(i*2),.08*cos(a))
  rosette(bouquet,p,V(sin(a),1.4,cos(a)),.05,crownColors[i%5])
 }
 const bouquetGeo=bouquet.geo()
 const pole=new Batch()
 pole.add(rings(10,36,(a,t)=>{const r=t===0?0:.019;return [r*sin(a),-.22+2.28*t,r*cos(a),sin(3*a+t*40)>0?0xff8fb4:0xfff3e6]}))
 pole.ball(gold,0,2.06,0,.045,.045,.045)
 const poleGeo=pole.geo()
 const silkPole=lit.clone();silkPole.roughness=.35
 for(let i=0;i<seatCount;i++){
  const p=mesh(root,poleGeo,silkPole);poles.push(p)
  const s=group(root),c=mesh(s,cushionGeo,lit),b=mesh(s,bouquetGeo,lit)
  seats.push({group:s,flowers:b,cushion:c})
 }
 // Garland canopy with scalloped ribbons between the poles.
 const canopy=new Batch()
 canopy.tube(Array.from({length:97},(_,i)=>[2.15*cos(i*tau/96),2.06,2.15*sin(i*tau/96)]),.045,0xfff0dc,8,192)
 for(let i=0;i<24;i++){
  const a=i*tau/24
  rosette(canopy,V(2.15*cos(a),2.1,2.15*sin(a)),V(cos(a),.5,sin(a)),.085,crownColors[i%5])
 }
 for(let i=0;i<16;i++){
  const a=i*tau/16,b=(i+1)*tau/16
  canopy.tube(Array.from({length:13},(_,k)=>{
   const u=k/12,q=a+(b-a)*u
   return [2.2*cos(q),2.02-.28*sin(PI*u),2.2*sin(q)]
  }),t=>.018+.01*sin(PI*t),(v,t)=>mix([0xff9fc2,0x9fd8ff,0xffe08a,0xc9a8ff][i%4],0xffffff,.35*sin(PI*t)),6,24,.4)
 }
 canopy.ball(gold,0,2.32,0,.12,.16,.12)
 const top=canopy.put(root,lit)
 seed=saved
 root.visible=false
 return {root,seats,poles,top,angle:0,speed:0}
}
function carouselSpin(dir){
 play.spins++
 chime('spin',play.spins%5)
 if(carousel)carousel.speed+=1.6*dir
 if(play.spins>=3&&carousel)giveBand(3,carousel.top.localToWorld(V(0,2.3,0)))
 saveSoon()
}
// Friends who ride, by seat: cream bunny, brown bunny, fawn, unicorn.
const riderBits=[1,2,4,16],riderTurn=new Map()
// Friends get back the way they faced before they rode.
function dismount(){
 for(const [animal,turn] of riderTurn)animal.rotation.copy(turn)
 riderTurn.clear()
}
function updateCarousel(t,dt){
 const skyView=above(view)
 if(!skyView){if(carousel)carousel.root.visible=false;dismount();return}
 carousel??=buildCarousel()
 const c=carousel,h=nearSky
 c.root.visible=h<.55
 if(!c.root.visible){dismount();return}
 c.speed*=exp(-dt*.0011)
 c.angle+=dt*.001*(.32+c.speed)
 c.root.position.copy(princess.position).add(V(0,.55-h*2.9,0))
 c.root.rotation.set(.2,c.angle,0)
 c.root.updateMatrixWorld()
 const seatSpot=V(),ahead=V()
 for(let i=0;i<seatCount;i++){
  const a=i*tau/seatCount,bob=.18*sin(t*2.1+i*1.7)
  c.poles[i].position.set(2.15*cos(a),0,2.15*sin(a))
  const seat=c.seats[i]
  seat.group.position.set(2.15*cos(a),bob,2.15*sin(a))
  seat.group.rotation.y=-a
  const bit=riderBits[i],riding=play.friends&bit
  seat.flowers.visible=!riding
  const animal=i<3?animalRoots[i]:unicornRoot
  if(!riding||!animal)continue
  seat.group.localToWorld(seatSpot.set(0,.09,0))
  seat.group.localToWorld(ahead.set(0,.09,-.5))
  if(i<3&&!riderTurn.has(animal))riderTurn.set(animal,animal.rotation.clone())
  animal.visible=true
  animal.position.copy(seatSpot)
  const yaw=Math.atan2(ahead.x-seatSpot.x,ahead.z-seatSpot.z)
  animal.rotation.set(0,i===2?yaw+PI:yaw,0)
  if(i===3)animal.scale.setScalar(.62)
 }
}
