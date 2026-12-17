// Created only on first take-off. All coordinates below describe solid geometry.
function highCountry(root){
 const dome=sky.clone()
 dome.material=skyMat.clone()
 dome.material.fragmentShader=`
 varying vec3 dir;
 void main(){
  vec3 v=normalize(dir);
  float h=smoothstep(-.4,.29,v.y);
  vec3 c=mix(vec3(1.27,1.04,1.02),vec3(.021,.243,.79),pow(h,.206));
  float d=distance(v,normalize(vec3(.51,.24,-1.)));
  c+=vec3(1.,.62,.31)*(.014/(.003+d*d)+19.*exp(-d*55.));
  gl_FragColor=vec4(c,1.);
 }`
 root.add(dome)
 const banks=group(root),cloud=new Batch()
 function cumulus(x,y,z,r){
  for(let j=0;j<32;j++){
   let a=j*2.4,u=j===0?0:range(.12,1.23),e=r*(1-.6*u)*range(.23,.93)
   let h=.83*e+range(-.23,.25)*r
   cloud.add(oval(white,j<10?16:10,j<10?10:7,(X,Y,Z)=>{
    let s=1+.12*cos(X*9+Z*4)*sin(8*Y-Z*6)+.057*sin(Y*17+X*14)
    return [X*s,Y*s,Z*s,C().setRGB(clamp((h+Y*e)/r),clamp(X*.5+.5),clamp(Y*.5+.5))]
   }),x+cos(a)*u*r*1.91,y+h,z+sin(a)*u*r,e*1.34,e,e)
  }
 }
 for(let i=0;i<15;i++)cumulus(range(-29,29),range(-10,-6),range(-44,-32),range(1.24,3.1))
 for(let data of [[-26,2,-37,6],[-17,-2,-34,4],[26,3,-36,5],[21,-1,-31,4],[-9,-1.3,-25,2.8],[15,-4,-23,2.9],[-14,-5,-21,3.2],[-11,2,-21,1.58],[11,2.2,-21,1.97],[-8,10,-16,2.1],[10,9,-17,2.13]])cumulus(...data)
 const puff=shader(`
 vRock=p;
 float l=smoothstep(-.1,1.4,col.r*.7+.25*col.g+.39*col.b);
 float rim=pow(1.-max(0.,dot(n,normalize(cameraPosition-p))),3.);
 tint=mix(vec3(.172,.247,.48),vec3(1.65,1.22,.95),l*l*l)
  +vec3(1.1,.76,.49)*rim*l+vec3(.093,.12,.17);`,{},'varying vec3 vRock;')
 puff.fragmentShader=rock.fragmentShader.split('void main()')[0]+`
 void main(){
 vec2 p=vRock.xy+vRock.z*.32;
 float w=noise(p*1.4)+.54*noise(p*4.)+.3*noise(p*12.);
 gl_FragColor=vec4(tint*(.47+.6*w)+vec3(.047,.062,.12),1.);
 }`
 puff.side=T.FrontSide
 cloud.put(banks,puff).renderOrder=8
 // The summer valley seen through a gap between banks.
 const valley=group(root)
 for(let m of scene.children){
  if(m.material===water||m.material===landMat||m.material===rock||m.material===spray||m.material===distant&&m.position.x<0)valley.add(m.clone())
 }
 // Continue the water beneath the exposed ends of the mountain ridges.
 mesh(valley,grid(-42,-69,84,66,84,69,(x,z)=>[-2.04,mix(0x158da4,0x95ffed,rnd()**4)],-Infinity),water)
 valley.add(village.clone())
 const woodland=forest.clone()
 valley.add(woodland)
 valley.position.set(1.2,-5.64,-7);valley.scale.set(.88,.52,.78)
 const baked=new T.DataTexture(Uint8Array.from(atob(ISLE_LIGHT),c=>c.charCodeAt(0)),384,384,T.RGFormat)
 baked.minFilter=baked.magFilter=T.LinearFilter;baked.needsUpdate=true
 const gardenMat=shader(`
 vRock=p;
 vec3 w=(modelMatrix*vec4(p,1.)).xyz;
 vec2 gi=texture2D(bake,p.xz/2.4+.5).rg;
 float sun=max(0.,dot(n,vec3(.69,.66,-.3)));
 float moss=smoothstep(-.28,.08,p.y);
 vec3 irr=(vec3(.25,.36,.58)+.09*n.y)*gi.r*gi.r+gi.g*vec3(.65,.82,.17);
 tint=col*(irr+vec3(2.5,1.94,1.37)*sun+.32*moss)+vec3(.064,.098,.153)*(1.-moss);
 float d=length(cameraPosition-w);
 tint=mix(tint,vec3(.62,.81,1.27),.018+.32*smoothstep(11.,34.,d));`,{bake:{value:baked}},'uniform sampler2D bake;varying vec3 vRock;')
 gardenMat.fragmentShader=rock.fragmentShader.split('void main()')[0]+`
 void main(){
 vec2 p=vRock.xy+vRock.z*vec2(.3,.61);
 float cracks=noise(p*vec2(31.,9.))+.45*noise(p*51.)+.24*noise(p*143.);
 gl_FragColor=vec4(tint*(.67+cracks*.42),1.);
 }`
 gardenMat.side=T.FrontSide
 const farGarden=gardenMat.clone()
 farGarden.uniforms=gardenMat.uniforms
 farGarden.fragmentShader='varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);}'
 const stream=shader(`
 p.x+=.009*sin(p.y*7.+time*2.+p.z*11.)*abs(p.y);
 float k=.69+.22*sin(time*6.+p.x*55.+p.y*27.);
 tint=mix(col*k,vec3(.74,.94,1.41),smoothstep(.1,1.9,-p.y));`)
 stream.transparent=true;stream.opacity=.31;stream.depthWrite=false;stream.side=T.FrontSide
 const petals=[0xf984b2,0xffbad3,0xffe8df,0xffeffe]
 function island(x,y,z,r,type){
  const land=group(root,x,y,z),b=new Batch(),falls=new Batch()
  land.scale.setScalar(r)
  const hero=type===1,detail=hero||type===2
  b.add(rings(74,36,(a,t)=>{
   let q=t*1.02,X=q*sin(a),Z=q*cos(a)
   return [X,islandHeight(X,Z),Z,mix(0x264f26,0xaaca48,.42+.27*cos(9*a+t*13)+rnd()*.31)]
  }))
  // Split vertical buttresses around a tapered core.
  for(let i=0;i<64;i++){
   const a=i*2.4,u=i===0?0:sqrt(rnd())*.91,d=(1.34-.91*u)*range(.46,1.22),w=i===0?.59:range(.087,.274)
   const c=mix(0x282034,0x79655c,rnd())
   b.add(rings(8,9,(v,t)=>{
    let f=w*(.65+t*.57)*sin(PI*t)**.44*(.8+rnd()*.29),k=u*(.55+.45*t)
    return [sin(a)*k+f*sin(v)+.18*(1-t)*sin(x+i),-d*(1-t)-.027,cos(a)*k+f*cos(v),mix(c,0x648628,smooth((t-.68)*3)).multiplyScalar(range(.55,1.33))]
   }))
   if(i%2)continue
   const X=.96*sin(a),Z=.96*cos(a),h=range(.09,.76)
   b.tube([[X,.02,Z],[X*1.03,-.1,Z*1.03],[X,-h,Z]],t=>.009*(1-t),0x3d5824,4,5)
   for(let j=0;j<7;j++)b.ball(0x578531,X+.015*sin(j*3),-j*h/7,Z,.018,.049,.019,0,a,sin(j)*.45,4,2)
  }
  function tree(X,Z,size,pink){
   const Y=islandHeight(X,Z)
   for(let j=-2;j<3;j++){
    const x=X+size*(j*.143+.04),y=Y+size*(.52-.058*abs(j)),z=Z+.14*size*sin(5*j)
    b.tube([[X,Y-.041,Z],[X-.052*size,Y+.18*size,Z],[x,Y+.34*size,z],[x+.06*size,y,z]],t=>size*.041*(1-.94*t),0x543638,6,9)
    for(let i=0;i<(hero?66:14);i++){
     let a=i*2.4,u=sqrt(rnd()),s=size*range(.024,.078)
     b.ball(pink?choose(petals):choose([0x387651,0x558523,0xbbd04e]),x+.19*size*cos(a)*u,y+size*range(-.054,.108)-u*u*.064*size,z+.15*size*sin(a)*u,s,s*.76,s,0,a,0,hero?6:5,hero?4:2)
    }
   }
  }
  tree(hero?.39:-.42,-.3,hero?1.24:.77,true)
  if(!hero)tree(.52,.1,.48,false)
  if(type===2){
   // Ten open bays and a ribbed cupola.
   const stone=0xffe4bb
   for(let i=0;i<10;i++){
    let a=i*tau/10,X=.234*sin(a),Z=.234*cos(a)
    b.add(rings(8,7,(v,t,k,j)=>{
     const w=[0,.034,.032,.021,.019,.031,.034,0][j]
     return [X+w*sin(v),[.1,.1,.16,.17,.58,.59,.62,.62][j],Z+w*cos(v),stone]
    }))
   }
   for(let Y of [.106,.615])b.ball(stone,0,Y,0,.319,.054,.319,0,0,0,23,6)
   b.add(rings(32,12,(v,t)=>{
    let w=.286*cos(1.57*t)*(1+.037*cos(v*16))
    return [w*sin(v),.64+.222*sin(t*1.57),w*cos(v),mix(0x2a657b,0xffbe58,.48+.48*cos(v*16))]
   }))
   b.ball(gold,0,.89,0,.023,.092,.023)
  }
  for(let j=0;j<(detail?301:88);j++){
   let a=range(0,tau),q=range(hero?.55:.31,1),X=q*sin(a),Z=q*cos(a),Y=islandHeight(X,Z)
   let w=range(.021,.095)
   b.ball(choose([0x7ca827,0x3e7930,0x296845]),X,Y,Z,w,w*.91,w,0,0,0,hero?6:5,hero?3:2)
   const c=choose([...petals,0xffb52d,0xa58df9,0x589afd])
   for(let k=0;k<(hero?5:2);k++)b.ball(c,X+.52*w*sin(k*2.4),Y+w*.83,Z+.55*w*cos(k*2.4),w*.31,w*.23,w*.28,0,0,k,hero?5:4,2)
  }
  for(let a of [-.71,.29])for(let i=0;i<6;i++){
   let u=a+i*.013,X=sin(u),Z=cos(u),h=range(.67,1.43)
   falls.tube([[X*.81,.046,Z*.81],[X*1.02,.021,Z*1.02],[X*1.11,-.11,Z*1.11],[X*1.13,-.5,Z*1.13],[X*1.14+.08,-h,Z*1.17]],t=>.011*(1-t*t)*(.85+.28*sin(47*t+i)),choose([0xd3ffff,0x83cff4,0xffffff]),5,23)
  }
  // Distant rock grain is subpixel. Keep its baked irradiance, shade
  // without the extra octave samples used on the foal's island.
  b.put(land,hero?gardenMat:farGarden);falls.put(land,stream)
  land.scale.y*=hero?1.08:.72+.24*cos(x)
  if(!hero)land.scale.x*=1.18+.25*sin(x)
  return land
 }
 const isle=island(0,0,0,1,1),pony=foal(isle)
 island(9.04,1.28,-13,2.06,2)
 island(12.58,2.89,-18,1.54,2)
 island(3.27,-.35,-14,1.14,0)
 island(11.9,-2.31,-11,1.24,0)
 island(-8.1,1.44,-15,1.47,2)
 return (t,h,lift)=>{
  woodland.visible=h>.42
  banks.position.set(.94*sin(t*.085),1.23*(1-lift)+h*2,0)
  isle.position.set(4.12-1.54*h,1.14+3.67*h+.077*sin(t*.87),-7.8+4.43*h)
  isle.scale.setScalar(1.03-.06*h)
  pony(t)
 }
}
function foal(isle,visiting=false){
 const legs=[]
 const root=group(isle,-.28,.064,.03),skull=group(root,-.26,.65,0)
 isle.userData.skull=skull
 root.rotation.y=.36
 let body=new Batch(),head=new Batch(),tail=new Batch()
 const pearl=0xfff3e6,hair=[0xf14b88,0x9951fa,0x3ec9ff,0xffae69]
 // Rounded croup and barrel flow into the raised neck.
 const path=new T.CatmullRomCurve3([[.35,.36,0],[.25,.382,.127],[.12,.36,.143],[-.072,.37,.145],[-.163,.434,.12],[-.174,.552,.094],[-.225,.65,.081],[-.25,.695,0]].map(p=>V(...p)))
 body.add(rings(20,44,(a,t)=>{
  const p=path.getPoint(t),d=path.getTangent(t),k=p.z*sin(a)/Math.hypot(d.x,d.y)
  return [p.x+k*d.y,p.y-k*d.x,p.z*cos(a),mix(0xd7bcec,pearl,.7+.42*sin(a))]
 }))
 for(let s of [-1,1]){
  for(let q of [-1,1]){
   let x=q*.155,z=.075*s,X=x+.043*s
   const leg=visiting?new Batch():body
   leg.tube([[x,.389,z],[x+.033*q,.231,z],[X+.026*q,.147,z],[X,.063,z],[X,.008,z]],t=>.024+.065*(1-smooth(t*2))+.012*cos(t*PI*3)**6,pearl,10,16)
   leg.ball(0xac6c73,X,.025,z,.041,.036,.038)
   if(visiting){
    const pivot=group(root,x,.322,z)
    leg.put(pivot).position.set(-x,-.322,-z)
    legs.push([pivot,q*s,q])
   }
  }
  head.ball(pearl,.015,.1,s*.054,.036,.099,.033,.19*s,0,.19)
  head.ball(0xff9da8,-.004,.12,s*.054,.023,.06,.019,.19*s)
  if(visiting){
   head.ball(0x452136,-.053,.015,s*.092,.031,.036,.024)
   head.ball(0x131322,-.053,.015,s*.104,.025,.032,.022)
   head.ball(white,-.062,.027,s*.124,.009)
   head.tube([[-.088,.032,s*.098],[-.049,.054,s*.105],[-.003,.046,s*.107]],t=>.006*sin(t*PI),0x451d2d,5,9)
  }else head.ball(0x161120,-.056,.013,s*.081,.026,.032,.017)
  head.ball(white,-.066,.026,s*.095,.009)
  head.ball(0xa06367,-.157,-.065,s*.051,.012)
 }
 head.tube([[.075,.03,0],[0,.02,0],[-.083,-.015,0],[-.15,-.078,0],[-.189,-.096,0]],t=>sin(PI*t)**.46*(.136-.073*t+.017*cos(t*7)),(a,t)=>mix(pearl,0xffb39e,t**4),18,19)
 head.tube([[-.073,.065,0],[-.15,.264,0]],t=>.026*(1-t),gold,8,6)
 for(let i=0;i<12;i++){
  const d=.044*sin(i*2.4),c=hair[i%4]
  body.tube([[-.238,.73,d],[-.135,.687,d+.096],[-.076,.547,d+.101],[.09,.478+d,d+.09]],t=>.026*sin(PI*t)**.49,c,6,12)
  tail.tube([[0,0,d],[.114,.066+d,d],[.209,-.172,d],[.335,-.183+d,d],[.412,-.116+d,d]],t=>.027*sin(PI*t)**.54,c,6,16)
 }
 if(visiting){
  for(let i=0;i<24;i++){
   let a=i*tau/24
   floret(body,-.193+.114*sin(a),.522+.044*sin(a),.132*cos(a),.024,i%2?rose:cream)
   let d=.051*sin(7*a)
   body.tube([[-.231,.74,d],[-.12,.716+.023*cos(a),.104+d],[-.034,.542+d*.65,.139+d],[.089,.519+d,.108+d],[.162,.58+d,.12+d]],t=>.013*sin(t*PI)**.68,mix(hair[i%4],0xffe4da,i/26),5,16)
  }
 }
 const coat=lit.clone()
 coat.emissive.setRGB(.18,.144,.17)
 body.put(root,coat);head.put(skull,coat)
 let plume=tail.put(root,coat);plume.position.set(.284,.443,0)
 if(visiting)coat.emissive.setRGB(.048,.032,.049)
 return (t,trot=0)=>{
  for(let [pivot,side,pair] of legs){
   const phase=t*9.82+.32*pair
   pivot.rotation.z=trot*.49*side*sin(phase)
   pivot.position.y=.322+trot*(.068*max(0,side*cos(phase))-.032*sin(phase)**2)
  }
  skull.rotation.z=.03+.135*sin(t*1.75)+trot*.079*sin(t*9.82)
  plume.rotation.y=.49*sin(t*2.05)
 }
}
