// A single connected world. Both cameras travel through this same geometry.
function paradise(root,env){
 const {near,bake}=env
 const dome=sky.clone()
 dome.material=skyMat.clone()
 dome.material.uniforms={near}
 dome.material.fragmentShader=`
 varying vec3 dir;
 uniform float near;
 void main(){
  vec3 v=normalize(dir);
  float h=smoothstep(-.1,.34,v.y);
  vec3 warm=mix(vec3(1.39,.58,.285),vec3(.116,.127,.352),pow(h,.5));
  vec3 cool=mix(vec3(1.3,1.25,1.31),vec3(.08,.43,1.22),pow(h,.36));
  vec3 c=mix(warm,cool,near);
  vec3 sun=normalize(mix(vec3(.445,.026,-1.),vec3(.304,.287,-1.),near));
  float d=length(v-sun);
  c+=vec3(1.,.42,.123)*(.009/(.0011+d*d)+18.*exp(-d*73.));
  gl_FragColor=vec4(c,1.);
 }`
 root.add(dome)
 const fog=`
 uniform float near;
 vec3 mist(vec3 p,vec3 c){
  float d=length(cameraPosition-p);
  vec3 sky=mix(vec3(.63,.283,.33),vec3(.41,.64,.93),near);
  float sun=length(normalize(p-cameraPosition)-normalize(vec3(.43,.075+.19*near,-1.)));
  return mix(c,sky+vec3(.52,.225,.115)*exp(-sun*5.),1.-exp(-max(0.,d-13.+near*6.)*.024));
 }`
 function solid(v,pre='',frag){
  let m=shader(v,env,fog+pre)
  if(frag)m.fragmentShader=rock.fragmentShader.split('void main()')[0]+'\nuniform float time;'+frag
  m.side=T.FrontSide
  return m
 }
 const atmosphere=group(root),clouds=new Batch()
 for(let i=0;i<67;i++){
  let x=range(-45,45),z=range(-60,-15),y=range(-12,-6)
  if(i<14){x=-22+i*3.4;y=range(-9,-6);z=range(-13,0)}
  if(i>53){y=range(7,19);z=range(-54,-39)}
  let radius=range(1.1,3.5)
  for(let j=0;j<17;j++){
   let u=range(-1,1),r=(1-.63*abs(u))*range(.32,1.34)*radius
   let h=r*(i>53?.23:1),s=.5+.24*r/radius
   clouds.add(oval(white,8,5,(X,Y,Z)=>{
    let w=1+.11*cos(Y*8+Z*3)*sin(7*X+Z)
    return [X*w,Y*w,Z*w,C().setRGB(clamp(s+.36*Y+.1*X),.5+.5*Y,.5+.5*X)]
   }),x+u*radius*2.51,y+h*.4+range(-.6,.6),z+range(-2,2),r*1.56,h,r)
  }
 }
 // Low banks envelop the falling water at the foot of the garden.
 const previousSeed=seed
 for(let i=0;i<62;i++){
  const x=range(-12,12),r=range(.59,2.33)
  clouds.add(oval(white,9,6,(X,Y,Z)=>{
   const w=1+.09*cos(6*X+Y)*sin(7*Z+Y)
   return [X*w,Y*w,Z*w,C().setRGB(.57+.37*Y,.5+.5*Y,.5+.5*X)]
  }),x,range(-8.69,-6.66),range(5.5,9.6),1.45*r,r,r)
 }
 seed=previousSeed
 clouds.put(atmosphere,solid(`
  vRock=p;
  float s=col.r*col.r;
  vec3 l=mix(vec3(.161,.093,.214),vec3(.22,.36,.66),near);
  tint=mix(l,vec3(1.48,.72,.41)+near*vec3(0.,.26,.64),s*s);
  tint+=vec3(.47,.214,.07)*smoothstep(.14,.56,p.x/length(p-cameraPosition))*(1.-near);
 `,'varying vec3 vRock;',`
 void main(){
  vec2 uv=vRock.xy+.4*vRock.z;
  float w=noise(uv*1.4)+.5*noise(uv*4.)+.28*noise(uv*11.);
  gl_FragColor=vec4(tint*(.54+.52*w)+.04,1.);
 }`)).renderOrder=10
 const stone=solid(`
  vec3 w=(modelMatrix*vec4(p,1.)).xyz;vRock=w;
  float a=max(0.,dot(n,vec3(.78,.53,-.31)));
  tint=mist(w,col*(vec3(.31,.31,.54)+n.y*.17+vec3(2.65,1.73,.91)*a)*(.38+.62*smoothstep(-1.3,.1,w.y)));
 `,'varying vec3 vRock;',`
 void main(){
  vec2 u=vRock.xy+vec2(.48,.17)*vRock.z;
  float k=noise(u*vec2(6.,2.))+.57*noise(u*vec2(24.,15.))+.29*noise(u*68.);
  float crack=noise(vec2(u.x*11.+.63*k,u.y*1.73));
  float weather=mix(.44+.78*crack,1.,smoothstep(-1.3,-.19,vRock.y));
  gl_FragColor=vec4(tint*(.51+.55*k)*weather,1.);
 }`)
 const fall=solid(`
  vec3 w=(modelMatrix*vec4(p,1.)).xyz;
  float t=time*2.5+p.y*1.44;
  p.x+=.067*sin(t+p.x*13.)*max(0.,-p.y);vRock=w;
  float gleam=pow(.5+.5*sin(t*5.+25.*p.x+14.*p.z),4.);
  tint=mist(w,col*(vec3(.32,.51,.79)+gleam*vec3(1.36,.93,.58))+.16*n.y);
  tint=mix(tint,vec3(.81,.55,.62),smoothstep(1.,7.,-w.y));
 `,'varying vec3 vRock;',`
 void main(){
  vec2 q=vec2(vRock.x+.37*vRock.z,vRock.y+time*2.7);
  float streak=noise(q*vec2(63.,4.))+.53*noise(q*vec2(118.,11.));
  gl_FragColor=vec4(tint*(.21+streak*streak*1.02),1.);
 }`)
 const shadows=`
 uniform vec3 hoof,fawnSite;
 float shadeFeet(vec2 p){
  vec2 x=(p-hoof.xz)*vec2(2.,3.8);
  vec2 y=(p-fawnSite.xz)*vec2(2.1,4.35);
  return (1.-.89*exp(-dot(x,x)))*(1.-.92*exp(-dot(y,y)));
 }`
 const grounds=solid(`
  vRock=p;
  vec2 light=texture2D(bake,p.xz/14.+.5).rg;
  float a=max(0.,dot(n,vec3(.72,.65,-.26)));
  float spots=.57+.34*sin(p.z*3.+sin(p.x*4.))*cos(p.x*2.+p.z);
  float shade=light.x*light.x*(.23+spots*1.24);
  vec2 foot=(p.xz-vec2(1.91,.64))*vec2(1.,2.);

  float contact=(1.-.84*exp(-dot(foot,foot)))*shadeFeet(p.xz);
  tint=col*(vec3(.24,.31,.46)*light.x+light.y*vec3(.68,.57,.22)+vec3(2.36,1.61,.64)*a*shade)*contact;
 `,shadows+'uniform sampler2D bake;varying vec3 vRock;',`
 void main(){
  vec2 u=vRock.xz;
  float k=noise(u*13.)+.64*noise(u*43.)+.45*noise(u*129.);
  gl_FragColor=vec4(tint*(.24+.75*k),1.);
 }`)
 const pale=0xd4aa85,pink=[0xff86aa,0xffc6ca,0xffebe3,0xf46592],greens=[0x497b26,0x748422,0x45551a,0x23543c]
 const far=group(root),gate=group(root)
 function isle(parent,x,y,z,r,kind){
  const main=kind==='main',front=kind==='front'
  let land=group(parent,x,y,z),b=new Batch(),f=new Batch()
  land.scale.setScalar(r)
  b.add(rings(48,13,(a,t)=>{
   let d=sin(t*PI)**.38*(.45+.47*t)*(.99+.092*sin(9*a)+.057*cos(27*a))
   return [sin(a)*d,-1.06*(1-t)**2+(main?-.064:.023),cos(a)*d,mix(0x423347,0x648125,smooth((t-.65)*5))]
  }))
  if(main)mesh(land,rings(120,55,(a,t)=>{
   let X=6*t*sin(a),Z=6*t*cos(a)
   return [X,orchardHeight(X,Z),Z,mix(0x384221,0xb6ac40,.26+.26*cos(4*X+Z)+.34*rnd())]
  },true),grounds).scale.setScalar(1/r)
  for(let j=0;j<(main?110:46);j++){
   let a=j*2.4,q=range(.72,1),w=range(.068,.158),depth=range(.27,1.42)*(1.68-q)
   let c=mix(0x28223e,0x917466,rnd())
   b.add(rings(7,7,(u,t)=>{
    let d=w*(.84+.35*t)*sin(PI*t)**.45*range(.74,1.19),v=q*(.64+.42*t)
    return [v*sin(a)+d*sin(u),-depth*(1-t)-.048,v*cos(a)+d*cos(u),mix(c,0x637523,smooth((t-.72)*4)).multiplyScalar(range(.54,1.38))]
   }))
   let X=q*sin(a),Z=q*cos(a),Y=main?orchardHeight(X*r,Z*r)/r:-.01
   b.ball(choose(greens),X,Y-.039,Z,w*.7,w*.49,w*.62,0,a,0,6,3)
   if(j%2)continue
   let h=range(.13,.58)
   b.tube([[X,Y,Z],[X*1.12,-.073,Z*1.12],[X*1.09,-h,Z*1.09]],t=>.009*(1-t),0x345125,4,6)
   for(let k=0;k<8;k++)b.ball(k<3?choose(pink):choose(greens),X*1.1+.012*sin(k*3),-.046-k*h/9,Z*1.1,.013,.024,.015,0,k,.5*sin(k),4,2)
  }
  if(main||front){
   for(let i=0;i<352;i++){
    let a=i*2.4,X=sin(a),Z=cos(a),w=range(.027,.093)
    b.ball(choose(greens),X,-.066,Z,w,w*.81,w,0,a,0,6,4)
    for(let j=0;j<5;j++){
     const q=range(.93,1.084)
     b.ball(j%2?choose(pink):choose(greens),X*q,-.034+w*.42*sin(j*7),Z*q,w*.29,w*.21,w*.31,0,a,j,6,3)
    }
   }
  }
  if(!main){
   for(let j=0;j<84;j++){
    let a=j*2.4,q=sqrt(rnd()),X=q*sin(a),Z=q*cos(a),w=range(.032,.097)
    b.ball(choose(greens),X,0,Z,w,w*.78,w,0,0,j,5,3)
    b.ball(choose(pink),X,w*.72,Z,w*.5,w*.36,w*.49,0,0,j,6,3)
   }
  }
  if(kind==='palace'){
   let castle=scene.children.find(m=>m.material===distant&&m.position.x===-10.1).clone()
   castle.scale.setScalar(.206);castle.position.set(0,.047,0);castle.material=stone;land.add(castle)
  }
  if(kind==='temple'){
   for(let i=0;i<9;i++){
    let a=i*tau/9,X=.28*sin(a),Z=.28*cos(a)
    b.tube([[X,0,Z],[X,.61,Z]],t=>.024+.016*cos(t*PI)**12,pale,7,8)
   }
   for(let h of [.08,.61])b.ball(pale,0,h,0,.368,.057,.368,0,0,0,19,5)
   b.add(rings(30,9,(a,t)=>{
    let r=.314*cos(t*PI*.5)*(1+.045*sin(a*15))
    return [r*sin(a),.65+.24*sin(t*1.57),r*cos(a),mix(0x317290,gold,.43+.49*sin(a*15))]
   }))
   b.ball(gold,0,.913,0,.025,.1,.025)
  }
  for(let a of (main?[.06,.51,-.94]:[.33,-.5]))for(let j=0;j<(main?16:6);j++){
   let u=a+j*.007,X=sin(u),Z=cos(u),h=range(.76,1.61)
   f.tube([[X*.79,-.006,Z*.79],[X*.97,.009,Z*.97],[X*1.091,-.04,Z*1.091],[X*1.127,-.31,Z*1.127],[X*1.16+.061,-h,Z*1.15]],
   t=>(.003+.004*cos(j*7)**2)*(.9+.24*sin(t*57+j))*(1-t**3),choose([0xaeebff,white,0xffd5c7]),5,23)
  }
  if(main||front){
   const saved=seed
   for(let j=0;j<43;j++){
    let a=range(-1.42,1.42),x=sin(a),z=cos(a),h=range(.17,.69)
    b.tube([[x,-.055,z],[x*1.09,-.117,z*1.09],[x*1.06,-h,z*1.06]],t=>.004*(1-t),0x40591f,4,5)
    for(let k=0;k<13;k++){
     const w=.013*(1-.58*k/13),v=1.067+.018*sin(3*k)
     b.ball(k<3?choose(pink):choose(greens),x*v,-.076-(h-.076)*k/13,z*v,w,w*1.9,w,0,a,.86*cos(k*3),4,2)
    }
   }
   seed=saved
  }
  const isleMesh=b.put(land,stone),rills=f.put(land,fall)
  if(!main&&!front&&economical){
   lighter(isleMesh.geometry)
   lighter(rills.geometry)
  }
 }
 isle(root,0,0,0,6,'main')
 isle(gate,-8,-.29,12.2,3.82,'front')
 for(let q of [[-15,2,-7,2.53,'temple'],[-11,.16,-9,1.34],[-18,1.46,-21,4,'palace'],[12,-.38,-1,3,'temple'],[9.2,1.49,-16,3.08,'palace'],[5.08,1.68,-10,1.11,'temple'],[14.9,6.05,-23,1.87],[21,1.49,-25,3,'palace'],[-4.19,.44,-19,1.52]])isle(far,...q)
 function bridge(parent,start,end,w){
  const b=new Batch(),p=V(...start),d=V(...end).sub(p),side=V(d.z,0,-d.x).normalize()
  function at(t,h,k){return p.clone().addScaledVector(d,t).addScaledVector(side,k*w).add(V(0,h+.38*sin(PI*t),0)).toArray()}
  for(let j=-4;j<=4;j++)b.tube([0,.25,.5,.75,1].map(t=>at(t,-.13,j*.25)),w*.16,pale,7,19)
  for(let s of [-1,1]){
   let rail=(t,h)=>at(t,h,s)
   b.tube([0,.25,.5,.75,1].map(t=>rail(t,.39)),.072,pale,7,22)
   b.tube(Array.from({length:21},(_,i)=>rail(i/20,-.37-1.57*(1-sin(PI*i/20)**.54))),.185,pale,9,28)
   for(let j=0;j<=16;j++){
    let u=j/16
    b.tube([rail(u,-.34),rail(u,.42)],.049,pale,6,4)
    for(let k=0;k<9;k++){
     let p=rail(u+range(-.04,.04),range(.08,.47)),r=range(.036,.12)
     b.ball(k%3?choose(pink):choose(greens),...p,r,r*.82,r,0,j,0,7,4)
    }
    if(j%3===1){
     let p=rail(u,.35)
     for(let k=0;k<17;k++){
      p[1]-=.053;p[0]+=.061*side.x*s*(1.-k*.091);p[2]+=.061*side.z*s*(1.-k*.091)
      b.ball(choose(greens),...p,.043,.09,.041,0,k,.85*sin(k),5,3)
      if(k%3)floret(b,...p,.052,choose(pink))
     }
    }
    if(!(j%4)){
     b.ball(pale,...rail(u,.31),.081,.32,.081)
     b.ball(C(gold).multiplyScalar(5),...rail(u,.695),.081,.115,.081)
     b.ball(0x9d5f32,...rail(u,.815),.116,.086,.116)
    }
   }
  }
  b.put(parent,stone)
 }
 bridge(gate,[-6.24,-.22,9.68],[-3.4,.018,3.56],.73)
 bridge(far,[4.86,-.25,-1.65],[10.17,-.34,-.88],.51)
 bridge(far,[5.42,1.51,-11],[8.56,1.23,-14],.26)
 const pond=solid(`
  float w=sin(p.z*28.+p.x*9.+time*2.+sin(8.*p.x-time));
  p.y+=.011*w;
  tint=vec3(.047,.46,.5)*(.74+.44*w)+vec3(3.7,2.1,.92)*pow(max(0.,w),12.);
 `)
 mesh(root,oval(white,76,32),pond,3.76,-.117,-1.51).scale.set(1.84,.092,1.99)
 const bed=new Batch()
 for(let i=0;i<136;i++){
  let a=i*2.4,X=3.76+1.61*sin(a),Z=-1.51+1.55*cos(a),r=range(.047,.224)
  bed.ball(choose([0x878653,0x514742,0x5b692a]),X,orchardHeight(X,Z),Z,r,r*.75,r*.89,0,a,0,7,4)
 }
 bed.put(root,stone)
 // Reuse the actual meadow's stem, paired leaves, cupped petals and pollen centre.
 function shadePlants(mat){
  const m=mat.clone()
  m.uniforms={...mat.uniforms,...env}
  m.vertexShader=shadows+m.vertexShader.replace(' gl_Position=', ' tint*=mix(shadeFeet(base.xz),1.,.27); gl_Position=')
  return m
 }
 const wild=shadePlants(flowerMat)
 let flower=scene.children.filter(o=>o.material===flowerMat)
 for(let type=0;type<2;type++){
  let data={base:[],traits:[],irradiance:[]}
  for(let i=0;i<1070;i++){
   let front=i>800,x=front?range(-10.6,-4.45):range(-4.95,5.4),z=front?range(9.5,14.7):range(-2.4,5.7)
   if(front?Math.hypot(x+8,z-12.2)>3.56:Math.hypot(x,z)>5.96||Math.hypot(x-3.76,z+1.5)<1.56)continue
   let gap=min(Math.hypot(x-1.6,z-.9)-1,Math.hypot(x-3.38,z-1.56)-.56)
   const y=front?-.2:orchardHeight(x,z)
   let size=range(.135,.42)*(front?1.15:.34+.72*smooth(gap*1.66+.29))
   data.base.push(x,y-.047,z,size)
   data.traits.push(range(0,tau),choose([.23,.11,.65,.89]),range(.45,.86),1)
   data.irradiance.push(.73,range(.44,1.18),0,0)
  }
  root.add(instances(flower[1+2*type].geometry,data,wild))
 }
 const grass=scene.children.find(o=>o.material===grassMat)
 let lawn={base:[],traits:[],irradiance:[]}
 for(let i=0;i<2140;i++){
  const front=i>1390
  const x=front?range(-10,-4.48):range(-3.7,5.6),z=front?range(9.31,14.5):range(-.28,5.66)
  if(front?Math.hypot(x+8,z-12.2)>3.69:Math.hypot(x,z)>5.97)continue
  let y=front?-.22:orchardHeight(x,z)-.026
  let h=range(.088,.246)*(front?1.15:1)
  lawn.base.push(x,y,z,h)
  lawn.traits.push(.014,rnd()*tau,range(-.29,.22),range(.41,.83))
  lawn.irradiance.push(.67,.52+.64*abs(sin(2*x+z)),0,0)
 }
 root.add(instances(grass.geometry,lawn,shadePlants(grassMat)))
 // Blossoms on the tree at the entrance frame the crossing.
 const branch=new Batch()
 for(let i=0;i<11;i++){
  let x=-8.36+.26*i,y=4.36+.41*sin(4*i)+.28*sin(7*i),z=15.4+.39*cos(i)
  branch.tube([[-10,5.23,15.2],[x-1.51,y+.45,z],[x-.46,y+.2,z],[x,y,z]],t=>.071*(1-t),0x542626,6,9)
  for(let j=0;j<36;j++){
   let t=range(-.28,1.23),s=range(.041,.137)
   floret(branch,x-t,y+t*.25+range(-.18,.19),z+range(-.19,.18),s,choose(pink))
  }
 }
 branch.put(gate,stone)
 return t=>{
  gate.visible=near.value<.67
  atmosphere.position.x=sin(.051*t)*1.95
 }
}
