// Closed shared geometry with packed per-instance placement and variation.
function instances(base,data,mat){
 const g=new T.InstancedBufferGeometry()
 g.spans=base.spans;g.index=base.index;Object.assign(g.attributes,base.attributes)
 for(let [name,values] of Object.entries(data)){
  g.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(values),4))
  g.instanceCount=values.length/4
 }
 let m=mesh(scene,g,mat);m.frustumCulled=false
 // Opaque foreground before distant surfaces avoids shading the hidden valley.
 m.renderOrder=-1
 return m
}
function lane(z){return -1.88+.74*sin(z*2.73-1.53)}
const meadowPrelude=`
 attribute vec4 base,traits,irradiance;
 uniform float spring;
 float lane(float z){return -1.88+.74*sin(z*2.73-1.53);}
 float wave(vec2 v){
 return sin(v.x*3.6+v.y*3.+sin(v.y*3.5+time*.74)*2.-time*2.4)*.48+
 sin(v.x*1.87+sin(v.y*2.+v.x*.6-time*.81)*2.9-time*1.64)*.52;
 }`
const spring={value:10000}
const grassMat=shader(`
 float h=p.y;
 vec2 root=color.xy;
 float orientation=traits.y;
 vec2 offset=mat2(cos(orientation),sin(orientation),-sin(orientation),cos(orientation))*root;
 
 float g=gust(base.xz);
 float w=wave(base.xz),a=traits.y+root.x*48.;
 vec2 blade=base.xz+offset;
 float dist=blade.x-lane(blade.y);
 float river=exp(-dist*dist*1.33)*smoothstep(-1.9,.44,base.z);
 float streak=.5+.5*cos(9.*dist+blade.y*1.37+sin(time*1.98+blade.y*2.5)*1.54);
 float f=mix(.29+.59*w+.57*g*wind.w,-1.83*cos(blade.y*2.73-1.53)+.14*sin(time+blade.y*5.),river);
 p.xz=vec2(cos(a),sin(a))*p.x*traits.x+vec2(-sin(a),cos(a))*p.z*traits.x;
 p.xz+=vec2(f+traits.z*(1.-.68*river),.16*w+.2*sin(a))*base.w*h*h;
 p.z-=river*h*h*base.w*1.29;
 p.y*=base.w*max(.46,1.-.31*f*f-.19*river);
 p.y*=color.z;p.xz+=offset;p+=base.xyz;
 float slope=.61+.24*color.z+.26*sin(a)*position.x+.16*position.z;
 float shade=irradiance.x*irradiance.y;
 vec3 leaf=mix(vec3(.009,.051,.014),vec3(.297,.45,.087),h*traits.w);
 leaf+=vec3(.86,.68,.189)*h*h*(.43+.34*w+.29*sin(a)+g*.46);
 float ripples=.08+streak*streak;
 leaf=mix(leaf,vec3(.48,.72,.098)*(.13+.54*h*h)*ripples,river);
 vec3 sheen=vec3(2.15,1.75,.45)*h*h*h*river*streak*streak*(1.14+.56*g);
 tint=(leaf*slope*shade*(.56+.49*w+.55*g)+vec3(.009,.018,.011)+sheen*shade);
 tint=mix(tint,vec3(.52,.68,.62),.17*smoothstep(.6,5.2,-p.z));
 `,{spring},meadowPrelude)
// Closed tapered blades. Near blades bend at two triangular cross-sections.
let nearGrass={base:[],traits:[],irradiance:[]},farGrass={base:[],traits:[],irradiance:[]}
for(let i=0;i<4580;i++){
 let z=2.66-7.2*rnd()**1.42,x=range(-1,1)*(5.65-z)*.749
 let y=height(x,z)
 let s=range(.14,.33)*(.9+.18*cos(x*2+z*3))
 if(abs(x-lane(z))<.56&&z>-.38)s*=1.23
 if((x-1.15)**2+z*z<1||abs(x+.49)<.57&&abs(z-.51)<.42)s*=.33
 if(z<-.96&&i%4===0)continue
 const {base,traits,irradiance}=z>1.13?nearGrass:farGrass
 irradiance.push(...sunlight(x,z))
 base.push(x,y-.048,z,s);traits.push(range(.008,.019)*(1+max(0,-z)*.25),range(0,tau),range(-.36,.36),range(.49,1.12))
}
for(let close of [false,true]){
const tuft=new Batch()
for(let j=0;j<6;j++){
 let a=j*2.4,r=.051*Math.sqrt(j)
 let leaf=close?geometry([0,0,0,-1,.26,0,.09,.26,-.68,1,.26,.05,-.56,.71,.16,.13,.71,-.37,.62,.71,.13,0,1,0],[],
 [0,2,1,0,3,2,0,1,3,1,2,4,2,5,4,2,3,5,3,6,5,3,1,6,1,4,6,7,4,5,7,5,6,7,6,4]):
 geometry([0,0,0, -1,.39,0, .36,.45,-.62, 1,.39,.11, 0,1,0],[],[0,2,1,0,3,2,0,1,3,4,1,2,4,2,3,4,3,1])
 attr(leaf,'color',Array(close?8:5).fill([r*cos(a),r*sin(a),.93+.22*cos(a)]).flat())
 tuft.add(leaf)
}
grassMat.side=T.BackSide
instances(tuft.geo(),close?nearGrass:farGrass,grassMat)
}
seed=998700
const flowerMat=shader(`
 float w=wave(base.xz),g=gust(base.xz);
 float b=traits.w>0.?1.:smoothstep(0.,1.,(time-spring)*1.06-distance(base.xz,origin)*.21+base.w*.34);
 float angle=traits.x,c=cos(angle),s=sin(angle);
 if(p.y>.96){
 vec3 q=p-vec3(0.,1.,0.);
 float r=length(q.xz);
 if(color.g<.999){
 q.y+=(1.-b)*r*.97-.16*b*r*r;
 q.xz*=mix(.22,1.,b);
 col*=traits.y<.24?vec3(1.26,.36,.5):traits.y<.44?vec3(1.5,.79,.142):traits.y<.59?vec3(.55,.34,.93):traits.y<.7?vec3(.29,.56,1.03):vec3(1.35,1.25,1.03);
 }else{q*=.42+.58*b;col=vec3(1.45,.58,.025);}
 q*=(.53+.47*b)*traits.z;
 q.xz=mat2(c,s,-s,c)*q.xz;
 n.xz=mat2(c,s,-s,c)*n.xz;
 float pitch=.32+.63*sin(angle*8.)+.16*w,roll=.65*cos(angle*3.);
 mat2 bend=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch));
 mat2 lean=mat2(cos(roll),sin(roll),-sin(roll),cos(roll));
 q.yz=bend*q.yz;n.yz=bend*n.yz;
 q.xy=lean*q.xy;n.xy=lean*n.xy;
 p=q+vec3(0.,1.,0.);
 }else{p.xz=mat2(c,s,-s,c)*p.xz;}
 p*=base.w;
 p.x+=p.y*p.y/base.w*(.13*w+.12*sin(angle)+.37*g*wind.w);
 p+=base.xyz;
 float shade=irradiance.x*irradiance.y;
 float sun=dot(n,lightDir);
 vec3 irradianceRGB=vec3(.128,.137,.22)+shade*(vec3(1.7,1.42,1.02)*max(0.,sun)+.39*abs(sun)+.29+.14*n.y+g*.56);
 tint=col*irradianceRGB*(.39+.61*smoothstep(.09,.32,p.y-base.y));
 tint=mix(tint,vec3(.57,.71,.72),.21*smoothstep(.6,5.2,-p.z));
 `,{spring,origin:{value:new T.Vector2()}},meadowPrelude+'uniform vec2 origin;')
flowerMat.side=T.FrontSide
const flowers=[]
let already=0
for(let type=0;type<2;type++){
 function blossom(far){
 let b=new Batch()
 b.add(rings(4,3,(a,t)=>[.014*sin(a)*(t===0||t===1?0:1),t*.959,.014*cos(a)*(t===0||t===1?0:1),0x629229]))
 for(let s of [-1,1])b.ball(0x91bb35,.108*s,.49+.1*s,0,.052,.205,.036,0,0,-.71*s,4,far?2:3)
 let count=type?6:10
 for(let j=0;j<count;j++){
  let a=j*tau/count
  b.add(rings(far?4:5,far?2:4,(v,t)=>{
   let u=sin(PI*t)**.38,r=.024+(type?.174:.265)*t,h=sin(v)*u*(type?.122:.068)
   let lift=type?.221*t**1.38+.021*(j%2)*t:.037*t+.041*sin(PI*t)
   lift+=h*h*(type?3.8:6)+.028*t*sin(j*2.4)
   return [r*sin(a)+h*cos(a),1+lift+cos(v)*u*.037,r*cos(a)-h*sin(a),mix(0xb75d51,0xfff8f6,t*1.18)]
  },true))
 }
 b.ball(white,0,1.057,0,.081,.071,.081,0,0,0,far?5:6,far?2:3)
 return b.geo()
 }
 const near={base:[],traits:[],irradiance:[]},far={base:[],traits:[],irradiance:[]}
 for(let i=0;i<(type?1040:820);i++){
  let z=2.78-8*rnd()**1.29,x=range(-1,1)*(5-z)*.753,y=height(x,z)
  if(y< -2.1||(x-1.18)**2+z*z<.84||(x+.37)**2+(z-.53)**2<.34)continue
  let band=sin(z*2.64+sin(x*2))*cos(x*2-z)+.48*sin(4*x+z)
  if(band<-.48&&rnd()<.87)continue
  if(z>-.92&&abs(x-lane(z))<.78&&rnd()>.047)continue
  let t=range(.19,.475),open=rnd()<.34
  if(z>.6&&z<1.95&&x<.06&&x> -1.15)t*=.47
  if(abs(x)<.39&&z>.62&&z<1.56)t*=.58
  if(open)already++
  flowers.push([x,z,open,t])
  const {base,traits,irradiance}=(z<.01||t<.265)?far:near
  irradiance.push(...sunlight(x,z))
  base.push(x,y-.028,z,t)
  traits.push(rnd()*tau,type?(rnd()*.69+.08*band):choose([.86,.94,.35,.12,.65]),range(.32,.73),open?1:-1)
 }
 instances(blossom(false),near,flowerMat)
 instances(blossom(true),far,flowerMat)
}

// Vertical racemes among the radial wildflowers.
function lupines(){
 const spike=new Batch(),data={base:[],traits:[],irradiance:[]}
 spike.add(rings(4,3,(a,t)=>[.012*sin(a),t,.012*cos(a),0x639922]))
 for(let i=0;i<22;i++){
  let u=i/22,a=i*2.4,r=.044-.024*u
  let c=mix(0x4324a3,0xf1bcff,.84*u+.15*sin(a))
  spike.ball(c,r*sin(a),.45+.53*u,r*cos(a),r*.91,r*.84,r*1.07,-.54,a,0,5,2)
  if(i%2===0)spike.ball(0xffe2eb,r*1.59*sin(a),.46+.53*u,r*1.59*cos(a),r*.62,r*.59,r*.62,0,0,0,4,2)
 }
 for(let i=0;i<192;i++){
  let x=range(-4.3,4.3),z=range(-3.9,2.07)
  if(z>-.95&&x<1.98&&x> -2.78||abs(x)>(5.62-z)*.74)continue
  data.base.push(x,height(x,z)-.042,z,range(.31,.62))
  data.traits.push(rnd()*tau,.6+.64*rnd(),0,0)
  data.irradiance.push(...sunlight(x,z))
 }
 instances(spike.geo(),data,shader(`
 float w=wave(base.xz),g=gust(base.xz);
 float bend=.17*w+.25*g*wind.w+.13*sin(traits.x);
 p.x+=p.y*p.y*bend;
 p=p*base.w+base.xyz;
 tint=col*vec3(traits.y,1.,1.)*(.19+irradiance.x*irradiance.y*(.72+.62*max(dot(n,lightDir),0.)+.57*g));
 `,{},meadowPrelude))
}
lupines()
