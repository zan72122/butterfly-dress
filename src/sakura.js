// Distances along a fork define the propagation time, independent of the camera.
function greatCherry(root,env){
 seed=4449
 const trunk=new Batch(),tips=new Batch(),moss=new Batch()
 const wood=shader(`
  vRock=p;
  vec2 light=texture2D(bake,p.xz/14.+.5).rg;
  float occ=mix(.32+.68*light.x,1.,smoothstep(.3,1.9,p.y));
  float l=max(0.,dot(n,vec3(.81,.47,-.31)));
  float rim=pow(1.-abs(dot(n,normalize(cameraPosition-p))),3.);
  float d=.48+.42*sin(p.x*3.+p.z+sin(p.y*5.))*cos(2.*p.y-p.z);
  tint=col*(vec3(.32,.26,.46)*occ+light.y*.13+vec3(2.7,1.72,.9)*l*(.42+d)+.18*max(0.,n.y));
  tint+=vec3(1.,.49,.16)*rim*(l+.07)*(.36+d);
  float s=length(p-vec3(1.055,1.971,.69))-.98*age;
  tint+=vec3(1.06,.36,.09)*exp(-s*s*42.);
 `,env,'uniform sampler2D bake;uniform float age;varying vec3 vRock;')
 wood.fragmentShader=rock.fragmentShader.split('void main()')[0]+`
 void main(){
  vec2 u=vRock.xy+vec2(-.41,.65)*vRock.z;
  u.x-=.16*sin(u.y*1.96)+.08*noise(u*4.);
  float groove=noise(u*vec2(29.,5.))+.55*noise(u*vec2(81.,17.))+.38*noise(u*154.);
  float scar=smoothstep(.77,.91,noise(u*vec2(7.,103.)));
  gl_FragColor=vec4(tint*(.24+.69*groove*groove)+vec3(.16,.09,.042)*scar,1.);
 }`
 wood.side=T.FrontSide
 function limb(points,r,end,n,steps){
  const path=new T.CatmullRomCurve3(points.map(q=>V(...q))),frame=path.computeFrenetFrames(steps,false)
  const phase=rnd()*tau
  const surface=(a,t,i,j)=>{
   const u=a+.57*t+.14*sin(6*t+phase),rib=sin(7*u)+.41*cos(15*u+2*t)+.29*sin(24*u-t)
   let w=(r*(1-t)**1.33+end*t+.15*r*sin(PI*t))*(1+.106*rib)
   const p=path.getPointAt(t).addScaledVector(frame.normals[j],w*sin(a)).addScaledVector(frame.binormals[j],w*cos(a))
   let c=mix(0x331b22,0x986040,.43+.2*rib+.12*sin(38*u+5*t)+.067*sin(t*57-a*9))
   if(p.y<.91)c.lerp(C(0x536112),smooth((.91-p.y)*1.4)*(.46+.43*cos(u*5)))
   return [...p,c]
  }
  ;(r>.12?trunk:tips).add(rings(n,steps,surface,true))
  if(r>.36)for(let i=0;i<11;i++){
   let a=i*2.4
   const line=Array.from({length:steps+1},(_,j)=>surface(a+.11*sin(3*j/steps+a),j/steps,0,j).slice(0,3))
   trunk.tube(line,t=>r*.042*(1-t)**.74*sin(PI*t)**.3,choose([0x563225,0x8c583e,0x412128]),5,steps)
  }
  return path
 }
 limb([[0,-.26,0],[-.14,.58,.02],[-.08,1.46,-.03],[.21,2.57,-.16],[.03,3.47,-.39],[-.43,4.7,-.42],[-.11,5.95,-.7]],1.62,.018,74,50)
 for(let j=0;j<14;j++){
  let a=j*2.4,h=range(1.09,2.36),l=range(2.27,4.48)
  if(sin(a)>.39&&cos(a)>-.11){l=1.61;h=.91}
  const points=Array.from({length:7},(_,i)=>{
   let t=i/6,r=.49+l*t,X=r*sin(a+.116*sin(t*6)),Z=r*cos(a+.116*sin(t*6))
   return [X,orchardHeight(X,Z)+h*(1-t)**4+.084*sin(t*13)-.086*t,Z]
  })
  const root=limb(points,range(.29,.52),.017,18,15)
  for(let k=0;k<31;k++){
   const t=range(.24,.89),p=root.getPointAt(t),w=range(.024,.106)
   moss.ball(choose([0x41611d,0x54761c,0x8f982f]),p.x+.17*sin(k),p.y+.3*(1-t),p.z+.14*cos(k),w,w*.74,w,0,k,0,5,3)
  }
 }
 const flowers=[{base:[],traits:[]},{base:[],traits:[]}]
 function cluster(p,r,d,count){
  for(let j=0;j<count;j++){
   const a=j*2.4,u=sqrt(rnd())*r,off=range(-.62,.66)
   let X=p.x+u*sin(a),Y=p.y+off*r-.36*u,Z=p.z+u*cos(a)
   let near=Y<4.58&&Z<2.85&&X>-.41
   let size=range(.049,.142)*(near?.69:1)
   let f=flowers[near?1:0]
   f.base.push(X,Y,Z,size)
   f.traits.push(range(0,tau),range(-1.3,1.29),min(5.55,d+.24*off+range(-.23,.23)),rnd())
  }
 }
 function sprig(points,d,w,drop){
  const twig=limb(points,w,0,5,6)
  for(let j=0;j<5;j++){
   let t=.23+.19*j
   cluster(twig.getPoint(t),drop?.16:.31,d+t*.71,drop?3:5)
  }
 }
 const limbs=[
  [[-.14,1.1,0],[-.56,2.71,.17],[-1.83,3.91,.48],[-3.71,4.12,.33],[-5.94,3.77,.38]],
  [[.02,1.85,.03],[.67,2.95,.14],[1.86,3.57,.18],[3.52,4.1,.02],[5.97,3.69,-.48]],
  [[-.25,2.28,-.21],[-1.11,3.69,-.72],[-2.07,4.54,-1.5],[-3.64,5.14,-1.65],[-5.23,5.46,-2.3]],
  [[.18,2.19,-.28],[.62,3.54,-.86],[1.84,4.81,-1.33],[3.52,5.44,-1.6],[5.1,5.8,-1.27]],
  [[-.09,2.65,.11],[-.65,3.52,.92],[-2.17,4.78,1.68],[-3.38,5.2,2.1],[-4.6,4.93,2.76]],
  [[0,2.1,-.23],[.81,3.81,.54],[1.61,4.67,1.6],[2.31,5.2,2.77],[4.24,5.24,3.29]],
  [[.14,2.8,-.45],[-.61,4.06,-.55],[-1.21,5.77,-.42],[-2.11,6.43,.12],[-3.14,6.88,.38]],
  [[.08,2.78,-.28],[.45,4.32,-.72],[.99,5.41,-.88],[1.54,6.69,.1],[2.8,7.1,.58]],
  [[-.34,3.51,-.54],[-.21,4.89,-.25],[-.47,5.92,.62],[.01,6.74,1.26],[.08,7.55,1.62]],
  [[-.22,2.12,-.46],[-.24,3.44,-1.19],[-.71,4.19,-2.19],[-1.03,5,-3.05],[-2.68,4.52,-4.06]],
  [[.09,2.04,-.23],[.2,3.68,-1.24],[.91,4.15,-2.18],[2.4,4.46,-2.89],[3.81,4,-3.41]]
 ]
 let arch
 for(const [i,points] of limbs.entries()){
  let stem=limb(points,i<2?.692:.49,.024,22,23)
  if(i===1)arch=stem
  // Finer, weeping continuations break the blunt silhouette of the large forks.
  for(let j=0;j<9;j++){
   const p=stem.getPoint(.71+.29*j/8),s=Math.sign(points[4][0])
   const x=range(.37,1.19)*s,z=range(-.87,.87),y=range(.22,1.21)
   sprig([p.toArray(),[p.x+x*.5,p.y+.22,p.z+z*.51],[p.x+x,p.y-.14,p.z+z],[p.x+1.19*x,p.y-y,p.z+z]],3.92+j*.12,.048,true)
  }
  for(let j=0;j<7;j++){
   let t=.24+.117*j,p=stem.getPoint(t),s=Math.sign(points[4][0]),X=s*range(.53,1.34),Z=(j%2?1:-1)*range(.57,1.41),Y=range(.31,1.41)
   let fork=limb([p.toArray(),[p.x+X*.49,p.y+.47*Y,p.z+.28*Z],[p.x+.79*X,p.y+Y,p.z+.73*Z],[p.x+X,p.y+.96*Y,p.z+Z]],.18-.109*t,.009,8,8)
   for(let k=0;k<4;k++){
    const v=.28+.23*k,q=fork.getPoint(v),a=range(0,tau),x=.8*sin(a)+s*.49,z=.85*cos(a),drop=(k===3&&j>2||i<2&&k===1),y=drop?-range(.63,1.55):range(.12,.86)
    sprig([q.toArray(),[q.x+.56*x,q.y+.23+.16*y,q.z+.42*z],[q.x+.89*x,q.y+.62*y,q.z+.87*z],[q.x+x,q.y+y,q.z+z]],.29+2.56*t+v*1.51+i*.065,.039,drop)
   }
  }
 }
 // The lowest branch crosses above the hand, within the close camera frustum.
 for(let i=0;i<36;i++){
  let t=i/36,{x,y,z}=arch.getPoint(.23+.63*t)
  let r=range(.27,1.07),d=range(-.39,.63)
  sprig([[x,y,z],[x+.13,y+.21,z+d],[x+.44,y+.05,z+d],[x+.63,y+.14-r*.63,z+d]],.76+3.9*t,.038,i%3===0)
 }
 // Twigs rising out of the heart of the fork fill the central hollow.
 for(let j=0;j<18;j++){
  const a=j*2.4,x=sin(a)*1.49,z=cos(a)*1.3,y=5.62+1.89*rnd()
  let p=limb([[-.38,4.58,-.44],[-.3+.61*x,5.32,.18*z],[x,y,z]],.116,.01,7,9)
  for(let k=0;k<3;k++){
   let q=p.getPoint(.56+.22*k)
   sprig([q.toArray(),[q.x+.44*sin(k),q.y+.3,q.z+.39],[q.x+.74*sin(k),q.y+.26,q.z+.72]],3.31+k*.37,.034,false)
  }
 }
 trunk.put(root,wood)
 tips.put(root,wood)
 moss.put(root,wood)
 // At the bridge, one flower is only a few pixels wide. Keep every
 // bud and its timing, and switch the shared shape before the close view.
 const close=group(root),wide=group(root)
 const distantBud=rings(10,2,(a,t,k)=>{
  const r=sin(PI*t)*(k%2?.71:1.12)
  return [r*sin(a),r*cos(a),.64*t-.39,t===1?0xff8358:0xffeff1]
 },true)
 for(let i=0;i<2;i++){
  let b=new Batch()
  if(i){
   for(let k=0;k<5;k++){
    let a=k*tau/5
    b.add(rings(5,3,(u,t)=>{
     let y=t*.99,x=.49*sin(u)*sin(PI*t)**.56
     return [x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),.26*y*y+.17*cos(u)*sin(PI*t),mix(0xff5362,0xfff7eb,t*1.42)]
    }))
   }
   b.ball(gold,0,0,.139,.185,.185,.15,0,0,0,6,3)
  }else b.add(rings(15,2,(a,t,k)=>{
   let r=sin(PI*t)*(k%3?.99:.61)
   return [r*sin(a),r*cos(a),.64*t-.39,t===1?0xff8358:0xffeff1]
  },true))
  const petals=shader(`
   float wave=age-traits.z;
   float open=smoothstep(0.,.83,wave);
   float glow=exp(-6.*(wave-.29)*(wave-.29));
   float a=traits.x,c=cos(a),s=sin(a);
   p.xy=mat2(c,s,-s,c)*p.xy;
   float b=traits.y+.24*sin(time*1.37+a);
   p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;
   float rate=sin(time*1.59+base.x*1.28+base.z);
   p=p*base.w*mix(.29+.1*traits.w,1.,open)+base.xyz;
   p.x+=.071*rate;
   p.y+=.052*sin(time*1.96+base.x*1.7+base.y)*near;
   float l=.72+.4*sin(p.x*1.27-p.z+sin(p.y*3.))+.42*sin(p.y*4.+p.z*2.);
   float sun=max(.0,.47+.32*n.z+.36*n.y+.23*n.x);
   vec3 rose=mix(vec3(.85,.106,.238),vec3(1.73,.987,.871),traits.w);
   tint=mix(vec3(.51,.064,.183),rose,open)*col*(.38+.89*sun)*(.56+.66*l);
   tint+=vec3(3.,1.33,.38)*glow;
  `,env,'attribute vec4 base,traits;uniform float age,near;')
  petals.side=T.FrontSide
  // The low camera sees only a narrow slice of the upper canopy.
  // Bounds include wind displacement and the largest open corolla.
  wide.add(instances(distantBud,flowers[i],petals))
  const batches=new Map(),geo=b.geo(),{base,traits}=flowers[i]
  for(let j=0;j<base.length;j+=4){
   let p=V().fromArray(base,j),key=[Math.floor(p.x/3),Math.floor(p.y/2),Math.floor(p.z/3)].join(',')
   if(!batches.has(key))batches.set(key,{box:new T.Box3(),data:{base:[],traits:[]}})
   const {box,data}=batches.get(key)
   box.expandByPoint(p)
   data.base.push(...base.slice(j,j+4));data.traits.push(...traits.slice(j,j+4))
  }
  for(const {box,data} of batches.values()){
   const m=instances(geo,data,petals)
   m.geometry.boundingSphere=box.expandByScalar(.31).getBoundingSphere(new T.Sphere())
   m.frustumCulled=true
   close.add(m)
  }
 }
 const times=flowers.flatMap(f=>f.traits.filter((v,i)=>i%4===2)).sort((a,b)=>a-b)
 return {times,focus(h){close.visible=h>.47;wide.visible=!close.visible}}
}
