// The flower corridor. Wherever the wind is drawn over the meadow, closed
// flowers sprout along the ground in rainbow order and stay open afterwards.
const corridorCap=1400
const corridorData={base:new Array(corridorCap*4).fill(0),traits:new Array(corridorCap*4).fill(0),irradiance:new Array(corridorCap*4).fill(0)}
function corridorBloom(){
 const b=new Batch()
 b.add(rings(4,3,(a,t)=>{const r=t===0||t===1?0:.016;return [r*sin(a),t*.96,r*cos(a),0x5d9a2a]}))
 for(const s of [-1,1])b.ball(0x86bb38,.07*s,.42+.08*s,0,.04,.13,.022,0,0,-.62*s,5,3)
 for(let j=0;j<5;j++){
  const a=j*tau/5
  b.add(rings(5,4,(v,t)=>{
   const r=.03+.31*t,u=sin(PI*t)**.5,h=sin(v)*u*(.085+.06*t)
   const lift=.07*t*t+.03*sin(PI*t)
   return [r*sin(a)+h*cos(a),1+lift+cos(v)*u*.014+h*h*3,r*cos(a)-h*sin(a),mix(0xc7848c,0xfffaf6,.25+t)]
  },true))
 }
 b.ball(white,0,1.04,0,.085,.06,.085,0,0,0,6,3)
 return b.geo()
}
const corridorMat=shader(`
 float age=time-traits.z;
 float grow=smoothstep(0.,.75,age),b=smoothstep(.45,1.45,age);
 float w=wave(base.xz),g=gust(base.xz);
 float angle=traits.x,c=cos(angle),s=sin(angle);
 vec3 hue=clamp(abs(fract(traits.y+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.);
 hue=mix(hue,vec3(1.),.16)*vec3(1.42,1.22,1.3);
 float pop=max(exp(-pow((age-1.25)*2.6,2.)),exp(-pow((time-magic-.6-distance(base.xz,magicAt)*.3)*2.2,2.)));
 if(p.y>.96){
  vec3 q=p-vec3(0.,1.,0.);
  float r=length(q.xz);
  if(color.g<.999){
   q.y+=(1.-b)*r*1.15;
   q.xz*=mix(.2,1.,b);
   col*=hue;
  }else{q*=.4+.6*b;col=vec3(1.55,1.02,.16);}
  q*=(.5+.5*b)*(1.+.2*pop);
  q.xz=mat2(c,s,-s,c)*q.xz;n.xz=mat2(c,s,-s,c)*n.xz;
  float pitch=.5+.14*w+.2*sin(angle*5.);
  mat2 bend=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch));
  q.yz=bend*q.yz;n.yz=bend*n.yz;
  p=q+vec3(0.,1.,0.);
 }else p.xz=mat2(c,s,-s,c)*p.xz;
 p.y*=grow;
 p*=base.w*(.2+.8*grow);
 p.x+=p.y*p.y/base.w*(.12*w+.33*g*wind.w);
 p+=base.xyz;
 float shade=irradiance.x*irradiance.y;
 float sun=dot(n,lightDir);
 vec3 light=vec3(.13,.14,.22)+shade*(vec3(1.7,1.42,1.02)*max(0.,sun)+.39*abs(sun)+.3+.14*n.y+g*.5);
 tint=col*light*(.42+.58*smoothstep(.04,.2,p.y-base.y))+hue*pop*.9*step(.96,position.y);
 tint=mix(tint,vec3(.57,.71,.72),.21*smoothstep(.6,5.2,-p.z));
 `,{spring,magic:{value:-99},magicAt:{value:new T.Vector2()}},meadowPrelude+'uniform float magic;uniform vec2 magicAt;')
corridorMat.side=T.FrontSide
const corridorSeed=seed
seed=60317
const corridorMesh=instances(corridorBloom(),corridorData,corridorMat)
seed=corridorSeed
corridorMesh.geometry.instanceCount=0
corridorMesh.renderOrder=-1
const corridorRing=[]
let corridorPen=null,corridorStrokes=0,nearFawn=0
function meadowSpot(x,z){
 if(z>2.75||z<-3.4||abs(x)>(5.65-z)*.749)return false
 if((x-1.25)**2+(1.2*z)**2<1)return false
 if((x+.64)**2+(z+.53)**2<.1)return false
 return height(x,z)>-1.8
}
// Plant one flower. Birth is the time its bud starts to rise.
function plant(x,z,hue,size,birth){
 const i=play.planted%corridorCap,y=height(x,z)
 const {base,traits,irradiance}=corridorMesh.geometry.attributes
 base.setXYZW(i,x,y-.02,z,size)
 traits.setXYZW(i,(x*7.13+z*3.1)%tau,hue,birth,0)
 irradiance.setXYZW(i,...sunlight(x,z))
 base.needsUpdate=traits.needsUpdate=irradiance.needsUpdate=true
 corridorRing[i]=[+x.toFixed(3),+z.toFixed(3),+hue.toFixed(3),+size.toFixed(3)]
 play.planted++
 corridorMesh.geometry.instanceCount=min(play.planted,corridorCap)
 if((x+.64)**2+(z+.53)**2<.5)nearFawn++
 return i
}
function corridorRecord(){
 const n=min(play.planted,corridorCap),start=play.planted-n,out=[]
 for(let j=start;j<play.planted;j++)out.push(...corridorRing[j%corridorCap])
 return out
}
// March the view ray down to the relief, then bisect.
const groundRay=V()
function groundAt([x,y],out=V()){
 groundRay.set(2*x-1,1-2*y,.5).unproject(camera).sub(camera.position).normalize()
 const o=camera.position
 let prev=.2
 for(let d=.35;d<24;d+=.15){
  if(o.y+groundRay.y*d<=height(o.x+groundRay.x*d,o.z+groundRay.z*d)){
   let lo=prev,hi=d
   for(let i=0;i<9;i++){
    const m=(lo+hi)/2
    if(o.y+groundRay.y*m<=height(o.x+groundRay.x*m,o.z+groundRay.z*m))hi=m;else lo=m
   }
   return out.copy(o).addScaledVector(groundRay,hi)
  }
  prev=d
 }
 return null
}
const penPoint=V(),penSide=V()
function penTo(point,delay){
 const g=groundAt(point,penPoint)
 const pen=corridorPen
 if(!g||!meadowSpot(g.x,g.z)){pen.ground=null;return}
 if(!pen.ground){pen.ground=g.clone();return}
 let d=g.distanceTo(pen.ground)
 while(d>=.08){
  const u=.08/d
  pen.ground.lerp(g,u)
  penSide.set(g.z-pen.ground.z,0,pen.ground.x-g.x).normalize()
  pen.run+=.08
  const hue=(pen.run*.42+corridorStrokes*.137)%1
  const big=play.buds>=3?1.3:1
  for(const side of [-1,0,1]){
   const k=play.planted,off=side*(.07+.06*((k*.618)%1))
   const x=pen.ground.x+penSide.x*off+.02*sin(k*3.7),z=pen.ground.z+penSide.z*off+.02*cos(k*2.3)
   if(!meadowSpot(x,z))continue
   plant(x,z,(hue+.03*side+1)%1,(.2+.09*((k*.381)%1))*big*(side?1:1.15),clock.value+pen.count*delay)
   pen.count++
   pen.last=V(x,height(x,z),z)
  }
  chime('plant',Math.floor(hue*8))
  d=g.distanceTo(pen.ground)
 }
}
// Called from trace() on the meadow. A stroke given all at once sprouts in a chain.
function corridorTrace(points,release){
 let fresh=false
 if(!corridorPen){corridorPen={ground:null,run:0,count:0,last:null,screen:points[0]};fresh=true}
 const pen=corridorPen
 const targets=fresh?points:[points.at(-1)]
 for(const target of targets){
  const [x0,y0]=pen.screen,steps=Math.ceil(Math.hypot(target[0]-x0,target[1]-y0)/.008)
  for(let s=1;s<=steps;s++)penTo([x0+(target[0]-x0)*s/steps,y0+(target[1]-y0)*s/steps],fresh?.018:0)
  if(!steps&&fresh)penTo(target,0)
  pen.screen=target
 }
 if(release){
  if(pen.count)corridorStrokes++
  if(pen.count>=8&&pen.last)giveBand(0,pen.last)
  if(pen.count)saveSoon()
  corridorPen=null
 }
}
// A small round of flowers, e.g. where a friend was caught.
function plantRing(x,z,r,count,hueStart,birth){
 for(let i=0;i<count;i++){
  const a=i*tau/count,X=x+r*sin(a),Z=z+r*cos(a)
  if(meadowSpot(X,Z))plant(X,Z,(hueStart+i/count)%1,.22+.04*sin(i*2),birth+i*.05)
 }
}
