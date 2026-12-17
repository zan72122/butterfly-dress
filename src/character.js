// A warm, broad transition at grazing incidence approximates light through skin.
const complexion=lit.clone()
complexion.roughness=.49
complexion.onBeforeCompile=sh=>{
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
  float ndl=dot(normal,normalize(mat3(viewMatrix)*vec3(-.86,.59,-.43)));
  float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
  float scatter=exp(-19.*(ndl+.09)*(ndl+.09));
  outgoingLight*=vec3(1.02,.96,.99);
  outgoingLight+=diffuseColor.rgb*vec3(.073,.088,.109);
  outgoingLight+=diffuseColor.rgb*(vec3(.29,.117,.063)*scatter
       +vec3(1.64,.61,.32)*pow(rim,3.)*smoothstep(-.51,.34,ndl));
  #include <opaque_fragment>`)
}
const gold=0xffbf43,cream=0xffebbc,rose=0xff5a89,skin=0xffb589,ink=0x41192c
function floret(batch,x,y,z,r,col=0xfff5e5){
 for(let j=0;j<5;j++){
 let a=j*tau/5
 batch.ball(col,x+r*.55*sin(a),y+r*.55*cos(a),z,r*.31,r*.52,r*.28,0,0,-a,5,2)
 }
 batch.ball(gold,x,y,z+r*.28,r*.31,r*.31,r*.31,0,0,0,5,3)
}
function deformSilk(source,hair){
  return 'uniform float time;uniform vec4 wind;\n'+source.replace('#include <begin_vertex>',`#include <begin_vertex>
  float gust=exp(-max(0.,time-wind.z)*.77);
  float v=${hair?'smoothstep(.19,1.39,position.x)':'smoothstep(.11,1.35,position.x)*.46+.22*(1.-smoothstep(.1,1.,position.y))'};
  transformed.y+=v*(.077*sin(time*2.77-position.x*5.+position.z*4.)+.116*gust);
  transformed.z+=v*.081*sin(time*2.2-position.x*4.+position.y*5.);
  transformed.x+=v*.088*(sin(time*1.75-position.x*2.)+gust);`)
}
function silkDepth(hair){
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 depth.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms)
  sh.vertexShader=deformSilk(sh.vertexShader,hair)
 }
 depth.customProgramCacheKey=()=>hair?'locksDepth':'silkDepth'
 return depth
}
// Local contact occlusion on the skirt only. Read the current flight buffer
// after fly(), never change the positions or the landing schedule.
const shadowPixels=new Uint8Array(256*128*4)
const contacts=new T.DataTexture(shadowPixels,256,128)
contacts.minFilter=contacts.magFilter=T.LinearFilter
function shadeLandings(airborne=false,gardenSites=null){
 const aloft=airborne===true
 shadowPixels.fill(0)
 const {flight,pose}=swarm.geometry.attributes
 for(let i=9;i<9+(gardenSites?min(60,dress):dress);i++){
  const site=gardenSites?.[i-9]
  const weight=aloft||site?1:smooth((clock.value-landings[i]-motifs[i].b*.46)*.64)
  if(weight<.94)continue
  const x=64*((site?site.x:aloft?princess.position.x-flight.getX(i):flight.getX(i)-px)+1.5)+.83
  const y=64*((site?site.y:flight.getY(i)-princess.position.y)+.2)-.97
  const z=clamp(((site?site.z:flight.getZ(i))+.4)/1.6)*255
  const r=site?site.w*86:pose.getW(i)*(aloft?75:82)
  for(let j=max(0,Math.floor(y-r));j<=min(127,y+r);j++){
   for(let k=max(0,Math.floor(x-r));k<=min(255,x+r);k++){
    let d=clamp(1-((k-x)**2+1.44*(j-y)**2)/(r*r))
    // Broader shadow under the bowed wings, deepest at the thorax.
    let ix=(j*256+k)*4,occlusion=255*d*(aloft?d:.64+.36*d)*smooth((weight-.94)/.06)
    if(occlusion>shadowPixels[ix]){
     shadowPixels[ix]=occlusion
     shadowPixels[ix+1]=z
    }
   }
  }
 }
 contacts.needsUpdate=true
}

function silk(hair=false,contact=false,attached=false,airSurface){
 const m=lit.clone()
 m.roughness=hair?.64:.47
 m.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,uniforms)
  if(!attached)sh.vertexShader=deformSilk(sh.vertexShader,hair)
  if(contact)sh.uniforms.contacts={value:contacts}
  const header=(contact?'varying vec3 skirtPos;':'')+'varying vec3 cloth;\n'+(hair?'varying vec4 tangentHair;\n':'')
  sh.vertexShader=header+(hair?'attribute vec3 fiber;attribute vec4 strand;\n':'')+sh.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ncloth='+(hair?'vec3(fiber.xy,fiber.z*smoothstep(.25,1.23,length(position)));tangentHair=vec4(normalMatrix*strand.xyz,strand.w);':'position;'))
  if(contact)sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','skirtPos=transformed;\n#include <project_vertex>')
  const shadow=contact?`
   vec2 samplePos=(skirtPos.xy+vec2(1.5,.2))/vec2(4.,2.);
   vec2 occlusion=texture2D(contacts,samplePos).rg;
   float gap=occlusion.y*1.6-.4-skirtPos.z;
   outgoingLight*=1.-${airSurface?'.84':'.91'}*occlusion.x*(1.-smoothstep(.055,.18,abs(gap)));
  `:''
  const surface=hair?`
   vec3 E=normalize(vViewPosition),L=normalize(directionalLights[0].direction);
   vec3 T=normalize(tangentHair.xyz);
   float edge=1.-abs(dot(normal,E));
   float arc=atan(cloth.y,cloth.x);
   float path=arc*13.+1.7*sin(arc*3.+cloth.z*7.);
   float streak=(.26*sin(path)+.14*sin(path*2.))*exp(-.19*fwidth(path));
   float h=dot(T,normalize(L+E));
   float gloss=exp(-24.*(h-.13)*(h-.13))+.32*exp(-11.*(h+.27)*(h+.27));
   float fine=tangentHair.w;
   float tip=smoothstep(.23,1.,cloth.z);
   float sun=smoothstep(-.42,.81,dot(normal,L));
   float scatter=(.031+.57*tip*tip)*(.086+.62*fine+.24*edge)*(.53+sun+.28*gloss);
   outgoingLight*=.49+streak;
   outgoingLight+=diffuseColor.rgb*(.065+.12*gloss);
   outgoingLight+=vec3(1.8,.83,.223)*scatter*(.83+streak);
   outgoingLight+=vec3(1.,.61,.241)*(.036+.64*sun+.09*edge)*gloss*(.81+streak);
  `:`
   float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
   #ifndef OPAQUE
    diffuseColor.a*=.65+.82*grazing*grazing;
    outgoingLight+=vec3(.084,.044,.039)*(.51+grazing);
   #endif
   float angle=atan(cloth.x,cloth.z);
   float thread=sin(angle*284.+cloth.y*7.)*sin(cloth.y*366.);
   vec3 H=normalize(vec3(-.83,.32,.41));
   float fold=pow(max(0.,dot(H,normal)),9.);
   float hem=smoothstep(.01,.31,cloth.y);
   outgoingLight*=(.76+.056*thread)*(.48+.52*hem);
   outgoingLight+=vec3(.142,.164,.312)*diffuseColor.rgb*(1.-fold);
   outgoingLight+=vec3(1.,.64,.35)*grazing*grazing*(.067+.85*max(0.,-normal.x));
   float sunlit=pow(max(0.,dot(normal,normalize(vec3(-.83,.48,-.23)))),3.);
   outgoingLight+=vec3(.74,.44,.17)*sunlit;
   outgoingLight+=vec3(.54,.67,.99)*fold*.22;
   float glint=exp(-13.*dot(cloth-vec3(.09,.94,.41),cloth-vec3(.09,.94,.41)));
   outgoingLight+=glint*vec3(.13,.054,.02)*(.55+.45*sin(time*3.1));
  `
  sh.fragmentShader=header+(contact?'uniform sampler2D contacts;':'')+'uniform float time;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',(airSurface||surface)+shadow+'\n#include <opaque_fragment>')
 }
 m.customProgramCacheKey=()=>(airSurface?'sky':'')+(hair?'locks':contact?'skirt':attached?'sleeve':'silk')
 return m
}
const fabric=silk(false,true),hairMat=silk(true)
fabric.side=T.FrontSide
const px=1.04,py=height(px,0)-.015
const princess=group(scene,px,py,0),upper=group(princess,0,1.24,0)
const head=group(upper,-.055,.924,.04)
head.scale.set(.674,.756,.694)
const skirt=new Batch()
const panels=[0xb66de4,0x429ddd,0xff9963,0xac68d4,0xff749d,0xffbc83,0xe44e83,0x9471ed,0x46c2f7,0x8641db,0x49bbeb,0xef729a]
function drape(a,t){
 let u=1-t,s=sin(a),c=cos(a),r=.197+.86*pow(u,.78)
 const turn=12*a+1.65*u+1.04*sin(4*a+4*u)+.53*sin(7*a-5*u)
 let f=1+(.084*cos(turn)+.037*sin(2*turn+u*3)+.024*cos(39*a-6*u)+.016*cos(57*a+u*8))*u**.56
 let trail=max(0,s)**2*u*u
 return [r*s*f+.86*trail+.085*u*u,1.252-1.22*u+.055*cos(12*a+.65)*u**3+.36*trail*trail,c*r*.77*f-.23*trail]
}
// The lining, organza, embroidery and landing sites share this surface.
function seam(a,t,lift=.008){let p=drape(a,t);p[0]+=sin(a)*lift;p[2]+=cos(a)*lift;return p}
function pleat(a,t){
 const u=1-t
 return 25*a+3.7*u+1.9*sin(4*a+5*u)+.83*sin(9*a-9*u)
}
function clothAt(a,t,offset=0){
 const u=1-t,p=pleat(a,t),pool=smooth((.29-t)/.29)
 const gather=.022*sin(p)+.009*sin(2*p+5*u)+.019*cos(15*a-6*t+2*sin(8*t))
 const lift=offset+(.34+.66*u)*gather+pool*(.123+.063*sin(7*a)+.071*cos(11*a-2))
 let [x,y,z]=seam(a,t,lift)
 y+=.032*sin(7*a+7*t)*sin(PI*t)+.018*sin(p)*pool
 if(pool){
  const ground=height(px+x,z)-py
  y+=pool*(ground+.044+.026*sin(p+t*10)+.02*cos(17*a)+.26*max(0,sin(a))**6-.032-.055*cos(12*a+.65)-.36*max(0,sin(a))**4)
 }
 return [x,y,z]
}
skirt.add(rings(264,44,(a,t)=>{
 let j=(a+.104*sin(4*a+5*t)+.23*(1-t)+tau)*24/tau,h=Math.floor(j)
 const p=pleat(a,t),light=.5+.5*cos(12*a+2-3*t+sin(4*a+4-4*t))
 let col=mix(panels[h%12],panels[(h+1)%12],smooth(j-h))
 col.lerp(C(0xffc6ac),.085+.075*sin(8*t+2*a)).multiplyScalar(.24+.26*light+.12*t+.118*sin(p))
 return [...clothAt(a,t),col]
}))
// Scalloped silk thread sewn through the cloth. Some of the underside is buried.
for(let j=0;j<12;j++){
 let a=(j+.5)*tau/12
 for(let q=0;q<2;q++){
  let pts=[]
  for(let k=0;k<=30;k++){
   let u=k/30,b=a+u*tau/12,t=.023+q*.029+.089*(2*u-1)**2+.017*sin(9*b+u)
   let p=clothAt(b,t,.005);pts.push(p)
   if(q&&k%3===0)skirt.ball(0xffdec5,...p,k%15?.005:.01,undefined,undefined,0,0,0,5,3)
  }
  skirt.tube(pts,q?.0026:.004,q?0xf3b585:0xffdaca,5,33)
 }
}
for(let i=0;i<375;i++){
 let a=range(-1.46,1.62),t=rnd()**1.4,r=range(.003,.011)
 skirt.ball(choose([cream,white,gold]),...clothAt(a,t,.009),r,1.2*r,r,0,0,0,5,2)
}
// Sew each petal along the curved cloth, with a shallow raised centre.
function stitchedFlower(batch,a,t,r,color){
 const width=.21+.86*(1-t)**.78
 for(let k=0;k<5;k++){
  const theta=k*tau/5+.45
  batch.add(rings(5,4,(b,v)=>{
   const w=.34*sin(PI*v),x=r*(v*sin(theta)+w*cos(theta)*sin(b))
   const y=r*(v*cos(theta)-w*sin(theta)*sin(b))
   return [...clothAt(a+x/width,t+y*.78,.006+w*r*cos(b)),mix(color,cream,v*.48)]
  }))
 }
 batch.ball(gold,...clothAt(a,t,.007),r*.22,undefined,undefined,0,0,0,5,3)
}
for(let i=0;i<92;i++){
 let a=range(-1.4,1.3),t=range(.15,.96)
 const r=range(.012,.038),shade=choose([cream,0xea6999,0xb386ef])
 stitchedFlower(skirt,a,t,r,shade)
}
const embroidery=new Batch()
for(let j=-4;j<=4;j++){
 const center=j*.36+.079*cos(4*j)
 const point=(t,off=0,e=.007)=>clothAt(center+.146*sin(t*7.+j*2.4)+off,t,e)
 let pts=Array.from({length:55},(_,k)=>point(.062+.903*k/54))
 embroidery.tube(pts,.0033,0xffc393,5,64)
 for(let k=0;k<12;k++){
  const t=.098+k*.073,d=k%2===0?1:-1
  let leaf=[point(t,0),point(t+.019,d*.035,.015),point(t+.036,d*.061,.011)]
  embroidery.tube(leaf,u=>.012*sin(PI*u),k%3?cream:gold,6,6,.56)
  if(k%3===0)stitchedFlower(embroidery,center+.146*sin((t+.036)*7+j*2.4)+d*.063,t+.036,.029,k%2?0xffb7cd:0xbdf4fc)
  embroidery.ball(0xffead4,...point(t+.047,0,.011),.007,undefined,undefined,0,0,0,6,4)
 }
}
const lining=skirt.put(princess,fabric)
lining.customDepthMaterial=silkDepth(false)
lining.onBeforeRender=shadeLandings
const brocade=silk()
brocade.metalness=.39;brocade.roughness=.32;brocade.envMapIntensity=.84
embroidery.put(princess,brocade)
// Transparent, closed, twisting streamers attached at the waist
const voile=silk();voile.transparent=true;voile.opacity=.395;voile.depthWrite=false
voile.side=T.FrontSide
for(let k=0;k<3;k++){
 let b=new Batch()
 let curve=(t,u,v)=>[.13+2.08*t+.053*k,
  1.22-.28*t-.41*sin(3.28*t)+t*.274*sin(t*8+k)+u*.229+v*.021,
  .15-.16*k+.32*sin(t*6+k)*t+.23*u+.042*v]
 b.add(rings(16,52,(a,t)=>{
  let f=sin(PI*t)**.61*(1+.45*sin(t*15.))
  return [...curve(t,f*cos(a),f*sin(a)),mix(k===1?0x92e7ff:0xffa7ba,0xfff8e8,cos(a)**6)]
 }))
 b.put(princess,voile)
}
// Folded organza panels: the closed cross-section rolls back into the lining.
// Adjacent folds vary in fullness, direction of twist and where they end.
const gauze=silk(false,true);gauze.transparent=true;gauze.depthWrite=false;gauze.opacity=.293
const shades=[0xed667f,0x4bbded,0xffad56,0x9d5cde,0xff779e,0x408bea,0xffac80]
function organza(j,a,t,site){
 const hem=j%3===0?.16+.34*sin(j*2)**2:.015+.11*cos(2*j)**4
 const v=hem+(1-hem)*t,radius=sin(t*PI)**.41
 const turn=.136*sin(5*v+j*2.5)+.14*cos(3*v+j)+.15*(1-v)
 const u=j*.266+turn+(.158+.059*cos(4*j))*radius*cos(a)
 const curl=.5+.5*sin(pleat(u,v)+j+v*3)
 const lift=.008+radius*(.054+.032*cos(9*v+j)+.043*sin(a)+.061*curl*curl)
 const [x,y,z]=clothAt(u,v,lift)
 const h=y+.091*radius*cos(a)**2*(1-t)
 if(site){
  site.set(x+.012*sin(u),h+.008,z+.012*cos(u))
  return u
 }
 const tint=mix(shades[(j+6)%7],0xffd497,.032+.73*cos(a)**16+.062*curl)
 return [x,h,z,tint.multiplyScalar(.54+.51*curl)]
}
for(let j=-6;j<=6;j++){
 mesh(princess,rings(26,39,(a,t)=>organza(j,a,t),true),gauze)
}
// Long diagonal swags are gathered into the waist and curl over the hem.
for(let j=0;j<8;j++){
 const side=j%2?1:-1,start=side*(.07+.21*Math.floor(j/2))
 const train=rings(24,43,(a,t)=>{
  const u=1-t,f=sin(PI*t)**.39
  const sweep=start+side*(.49+.33*sin(j*2))*u*u+.114*sin(6*t+j)
  const angle=sweep+.117*f*cos(a)
  const rise=f*(.104+.057*sin(a)+.037*cos(3*a+t*7+j))
  const [x,y,z]=clothAt(angle,t,rise)
  const shade=mix(shades[(j+2)%7],0xfff1e8,.63*cos(a)**8)
  return [x,y+.086*f*cos(a)*side,z,shade]
 },true)
 mesh(princess,train,gauze)
}
const bodice=new Batch(),trim=new Batch(),corset=new Batch()
corset.add(rings(96,21,(a,t)=>{
 let r=.2+.069*t-.048*sin(t*PI)+.007*sin(21*a+2*t)+.003*sin(38*a-t)
 return [sin(a)*r,.45*t,cos(a)*r*.79,mix(0xcb7994,0xffd9bf,.4+.21*cos(12*a)+.24*t+.14*sin(a*21+2*t))]
}))
bodice.add(rings(42,18,(a,t)=>{
 let r=.086+.167*(1-smooth((t-.164)*3.9))
 return [r*sin(a)-.034*t,.39+.376*t,r*cos(a)*(.72+.24*t)+.024*t,mix(skin,0xda8369,.36*t*t)]
}))
for(let i=0;i<24;i++){
 let a=i*tau/24
 trim.ball(cream,.269*sin(a),.465-.076*(1-abs(sin(a)))**2,.215*cos(a),.013)
 trim.ball(gold,.203*sin(a),.016,.161*cos(a),.017)
}
for(let s of [-1,1]){
 trim.tube([[0,.019,.175],[s*.111,.21,.13],[s*.177,.436,.16]],.005,gold)
 trim.tube([[0,.018,.175],[s*.068,.21,.153],[s*.112,.436,.191]],.003,cream)
}
floret(trim,0,.01,.185,.1)
trim.ball(0x13cee7,0,.015,.222,.044,.054,.035)
trim.ball(0x53dbff,0,.384,.229,.028,.044,.021)
for(let j=0;j<16;j++){
 let a=-1.11+j*.148
 for(let i=0;i<7;i++){
  let t=.12+i*.122,r=.209+.069*t-.048*sin(t*PI)
  trim.ball((j+i)%3?cream:rose,r*sin(a),.45*t,.79*r*cos(a),.007,.012,.007,0,a,.44*sin(j),5,3)
 }
}
const hillBodice=[corset.put(upper,lit),bodice.put(upper,complexion),trim.put(upper,jewel)]
const sleeveSilk=silk(false,false,true)
sleeveSilk.transparent=true;sleeveSilk.depthWrite=false;sleeveSilk.opacity=.51
const arms=[]
let bendElbow
for(let s of [-1,1]){
 let b=new Batch(),l=s<0
 let arm=l?[[-.23,.43,0],[-.332,.29,.07],[-.447,.227,.141],[-.578,.334,.2],[-.68,.451,.285],[-.759,.503,.32]]:
 [[.227,.438,0],[.32,.314,.018],[.422,.159,.074],[.571,.07,.109],[.69,-.019,.13],[.757,-.04,.17]]
 // Sections follow the deltoid, the pointed elbow, forearm flexors and wrist.
 const profile=t=>.036+.039*(1-smooth(t/.46))+.013*exp(-(((t-.43)/.095)**2))
    +.019*exp(-(((t-.61)/.17)**2))+.004*exp(-(((t-.93)/.036)**2))
 b.tube(arm,profile,(a,t)=>mix(0xffba94,0xda7564,.36*exp(-(((t-.44)/.09)**2))+.16*sin(a)**2),14,26)
 let [x,y,z]=arm.at(-1)
 b.ball(skin,x+s*.026,y+.006,z,.084,.034,.059,.24,-.14,l?-.19:-.35,18,11)
 for(let q=0;q<12;q++){
  let a=q*tau/12
  b.ball(q%3?gold:cream,x-.037*s+.017*sin(a),y-.04*s*.55-.03+.04*sin(a),z+.047*cos(a),.011)
 }
 for(let i=0;i<4;i++){
  const d=(i-1.5)*.026,len=[.077,.101,.112,.097][i],curl=[.054,.041,.026,.012][i]
  const finger=(u,h)=>[x+s*(.065+u*len),y+(l?.016:-.009)+d*.31+(l?1:-1)*h,z+d*(1+.52*u)]
  b.tube([finger(0,0),finger(.43,.01+curl*.08),finger(.78,.023+curl*.51),finger(1,.027+curl)],
    t=>(.0145-.0035*t+.002*exp(-(((t-.46)/.092)**2))+.0015*exp(-(((t-.8)/.059)**2)))*sqrt(1-t**13),
    (a,t)=>mix(skin,0xfc8271,.51*t*t+.18*sin(PI*t*2)**4),9,16)
 }
 b.tube([[x+s*.023,y+.008,z+.029],[x+s*.051,y+.026,z+.066],[x+s*.101,y+(l?.054:-.011),z+.079]],
  t=>.024*(1-.4*t)*sqrt(1-t**9),skin,10,12)
 if(l){
  // Rotate the forearm about the elbow. Blend the joint vertices across the bend.
  const arm=b.put(upper,complexion),geo=arm.geometry
  const rest=geo.attributes.position.clone(),norm=geo.attributes.normal.clone()
  const weight=Array.from({length:rest.count},(_,i)=>i>=14*27?1:smooth((i/14-8)/6))
  const pivot=V(-.447,.227,.141),M=new T.Matrix4(),v=V(),w=V()
  bendElbow=(amount,flex)=>{
   M.makeRotationFromEuler(new T.Euler(.06*amount,1.87*amount,.963*amount+flex,'YXZ'))
   for(const [attr,src] of [[geo.attributes.position,rest],[geo.attributes.normal,norm]]){
    const points=src===rest
    for(let i=0;i<src.count;i++){
     v.fromBufferAttribute(src,i);w.copy(v)
     if(points)w.sub(pivot)
     w.applyMatrix4(M)
     if(points)w.add(pivot)
     v.lerp(w,weight[i])
     attr.setXYZ(i,v.x,v.y,v.z)
    }
    attr.needsUpdate=true
   }
   companion.sub(pivot).applyMatrix4(M).add(pivot)
  }
  b=new Batch()
 }
 // The upper arm remains opaque inside a flared, translucent gathered sleeve.
 const pivot=group(upper,.23*s,.43,0)
 b.put(pivot,complexion).position.set(-.23*s,-.43,0)
 const chiffon=new Batch(),edging=new Batch()
 function sleeve(a,t){
  const u=1-t,wave=9*a+1.27*t+.46*sin(4*a+2*t)
  const f=.086+.097*u*u+(.013+.019*u)*cos(wave)+.011*sin(15*a+2*t)*u
  return [s*.137*u+f*sin(a),.028-.258*u+(.024*cos(wave)+.031*s*sin(a))*u,
    .018+.042*u+f*cos(a)]
 }
 chiffon.add(rings(90,21,(a,t)=>{
  const col=mix(0xd786ab,0xffeddb,.48+.23*cos(9*a+1.27*t)+.21*t)
  return [...sleeve(a,t),col]
 }))
 const around=t=>Array.from({length:81},(_,i)=>sleeve(i*tau/80,t))
 chiffon.tube(around(0),.0038,0xffe1dc,5,96)
 chiffon.put(pivot,sleeveSilk)
 edging.tube(around(.83),.005,0xf8cb9e,6,84)
 for(let i=0;i<24;i++)edging.ball(i%4?cream:rose,...sleeve(i*tau/24,.83),i%4?.008:.014)
 floret(edging,...sleeve(0,.83),.038)
 edging.put(pivot,jewel)
 arms.push(pivot)
}
// Soft bounce from the dress into the jaw and the shaded side of the smile.
const portraitSkin=lit.clone()
portraitSkin.roughness=.61
portraitSkin.onBeforeCompile=sh=>{
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 L=normalize(directionalLights[0].direction);
  float ndl=dot(normal,L),rim=1.-abs(dot(normal,normalize(vViewPosition)));
  float diffuseWrap=smoothstep(-.86,.32,ndl);
  vec3 local=diffuseColor.rgb;
  outgoingLight*=vec3(.85,.84,.84);
  outgoingLight+=local*(vec3(.125,.105,.095)+vec3(.21,.104,.064)*diffuseWrap);
  outgoingLight+=local*vec3(1.18,.68,.39)*rim*rim*smoothstep(-.47,.61,ndl);
  #include <opaque_fragment>`)
}
// Blend rest and expression normals as well as positions, including at the lid rim.
function expression(parent,from,to,mat){
 mesh(parent,from,mat)
 const channels=['position','normal'].map(key=>{
  const out=from.attributes[key],a=out.array.slice(),b=to.attributes[key].array
  return weight=>{
   for(let i=0;i<a.length;i++)out.array[i]=a[i]+weight*(b[i]-a[i])
   out.needsUpdate=true
  }
 })
 return weight=>{for(let blend of channels)blend(weight)}
}
const bell=x=>exp(-x*x)
function portrait(parent,sky,skinMat,eyeMat){
 const eyes=[]
 // Horizontal sections from chin to crown: height, half breadth, front and back depth.
 const skullRows=[
  [-.354,0,.205,.205],[-.346,.061,.251,.134],[-.32,.119,.281,.039],
  [-.278,.178,.297,-.093],[-.223,.226,.303,-.204],[-.16,.264,.314,-.28],
  [-.096,.291,.321,-.321],[-.041,.305,.324,-.34],[.021,.307,.33,-.351],
  [.087,.31,.339,-.348],[.17,.301,.328,-.32],[.245,.271,.289,-.268],
  [.323,.203,.215,-.196],[.382,.106,.12,-.11],[.403,0,.01,.01]]
 if(sky)skullRows.splice(0,7,
  [-.354,0,.184,.184],[-.346,.087,.24,.115],[-.32,.155,.28,.022],
  [-.278,.214,.299,-.086],[-.223,.25,.312,-.19],[-.16,.282,.322,-.275],
  [-.096,.302,.324,-.321])
 const section=new T.CatmullRomCurve3(skullRows.map(([y,w,f,b])=>V(w,f,b)),false,'catmullrom')
 function profileAt(y){
  let j=0
  while(j<skullRows.length-2&&skullRows[j+1][0]<y)j++
  return section.getPoint((j+clamp((y-skullRows[j][0])/(skullRows[j+1][0]-skullRows[j][0])))/(skullRows.length-1))
 }
 function relief(x,y){
  const u=abs(x)
  const g=(cx,cy,w,h)=>bell((u-cx)/w)*bell((y-cy)/h)
  return (sky?.042:.048)*g(0,-.068,.042,.121)+(sky?.04:.045)*g(0,-.118,.043,.034)
   +.025*g(.039,-.131,.02,.019)-.009*g(.032,-.142,.012,.008)
   -.022*g(.122,-.033,.078,.045)+.014*g(.131,.033,.09,.034)
  +(sky?.042:.024)*g(.157,-.116,.11,.083)+.009*g(.132,-.074,.064,.019)
   +.014*g(0,-.193,.085,.046)-.004*g(.094,-.177,.026,.031)
   -.009*g(0,-.245,.057,.013)+.012*g(0,-.291,.079,.038)
 }
 function faceDepth(x,y){
  const {x:w,y:f,z:b}=profileAt(y),k=sqrt(max(0,1-(x/w)**2))
  return (f+b+(f-b)*k)*.5+k*relief(x,y)
 }
 const face=rings(144,98,(a,t)=>{
  const y=-.354+.757*t,{x:w,y:f,z:b}=profileAt(y),k=cos(a),x=w*sin(a),u=abs(x)
  const g=(cx,cy,r,h)=>max(0,k)*bell((u-cx)/r)*bell((y-cy)/h)
  const cheek=g(.182,-.111,.117,.077)
  let c=mix(0xffc59e,0xf46b65,.59*cheek+.34*g(0,-.128,.062,.034)+.26*g(0,-.21,.107,.041))
  c.lerp(C(0xaa5141),.51*g(.122,-.022,.083,.054)+.17*g(.061,-.115,.021,.044)
    +.18*g(.095,-.18,.023,.026)+.27*g(.166,.14,.127,.073))
  c.multiplyScalar(1-.42*smooth((y-.092)*7)-.18*smooth((-y-.274)*10)
   -.31*g(0,-.15,.048,.014)-.67*g(.031,-.14,.011,.007)-.18*g(0,-.238,.063,.019)
   -.15*g(.127,-.084,.068,.012)-.15*g(.24,-.19,.08,.09))
  if(sky)c.lerp(C(0xffcea5),.31*smooth((-y-.12)*5)+.16*cheek)
  else c.lerp(C(0xd75b58),.24*cheek+.18*g(.209,-.185,.112,.071))
    .lerp(C(0xffd7ac),.24*g(.078,-.28,.12,.047)+.32*g(0,-.085,.026,.073))
    .multiplyScalar(1-.23*smooth((-y-.293)*17)-.16*g(.224,-.03,.062,.092)
     -.19*g(.133,-.072,.062,.013)-.24*g(0,-.236,.076,.016))
  const z=(f+b+(f-b)*k)*.5+max(0,k)*relief(x,y)
  // Ease the underside of the jaw into the throat behind the chin.
  const underside=sky?0:.052*smooth((.222-z)/.15)*smooth((-.235-y)/.1)
  return [x,y-underside,z,c]
 })
 const lifted=face.clone(),verts=lifted.attributes.position
 for(let i=0;i<verts.count;i++){
  let x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i)
  let cheek=bell((abs(x)-.148)/.075)*bell((y+.116)/.055)*smooth((z-.06)*5)
  const lift=(sky?.023:.014)*cheek
  verts.setXYZ(i,x,y+lift,z+lift)
 }
 lifted.computeVertexNormals()
 const cheer=expression(parent,face,lifted,skinMat)
 const details=new Batch()
 for(let s of [-1,1]){
  // The aperture follows the eye socket. The upper lid rolls down over the globe.
  const aperture=(u,open,top)=>sky?
   -.04+.004*u+(1-u*u)*(-.006+(top?.064:-.007)*open):
   -.036+.009*u+(1-u*u)*(-.015+(top?.082:-.009)*open)
  const point=(u,y,d)=>{let x=s*(.122+(sky?.077:.081)*u);return [x,y,faceDepth(x,y)+d]}
  function lids(open){
   const b=new Batch()
   for(let top of [false,true]){
    const line=(dy,d)=>Array.from({length:15},(_,j)=>{
     const u=j/7-1,k=1-u*u
     return point(u,aperture(u,open,top)+dy*k,.003+d*k)
    })
    b.tube(line(top?.011:-.007,.012),t=>(top?.011:.008)*sin(PI*t)**.55,top?0xc47c5c:0xf6af8c,9,22)
    b.tube(line(0,.022),t=>(top?(sky?.0055:.006):.0026)*sin(PI*t)**.48,top?0x3c1c28:0xc8775b,7,24)
    if(top){
     b.tube(line(.027,.006),t=>.0027*sin(PI*t),0xb56c53,6,17)
     for(let i=0;i<8;i++){
      const u=.14+i*.108,y=aperture(u,open,true),d=.003+.022*(1-u*u)
      b.tube([point(u,y,d),point(u+.072,y+.003*open,d+.009),point(u+.16,y+.012*open-.003,d+.014)],
       t=>.0023*(1-t),0x5d3022,5,5)
     }
    }
   }
   return b.geo()
  }
  const blink=expression(parent,lids(0),lids(1),skinMat)
  const eye=group(parent)
  const iris=open=>oval(white,44,22,(x,y,z)=>{
   const u=x,low=aperture(u,open,false),high=aperture(u,open,true)
   let h=(low+high)*.5+y*.5*(high-low)/sqrt(max(.001,1-u*u))
   if(sky){
    // The iris, limbal ring and corneal highlight follow the curved globe.
    const dx=u*.077+.012*s,dy=h+.013,r=Math.hypot(dx,dy)
    const iris=mix(0x261727,0xb67133,.4-.52*y+.12*cos(15*Math.atan2(dy,dx)))
    const c=mix(0xffeee0,0xb96b52,.26+.33*y)
    c.lerp(C(0x321b25),smooth((.041-r)*260))
    c.lerp(iris,smooth((.036-r)*270))
    c.lerp(C(0x160e18),smooth((.027-r)*300))
    c.multiplyScalar(.76-.38*y)
    c.lerp(C(white).multiplyScalar(2.9),bell((dx+.012*s)/.007)*bell((dy-.01)/.007))
    return [...point(u,h,.004+.018*(1-u*u)+.009*z),c]
   }
   const c=mix(0xfff5e8,0xd59980,.31+.38*y).multiplyScalar(.91-.27*y)
   return [...point(u,h,.004+.019*(1-u*u)+.010*z),c]
  })
  const reveal=expression(eye,iris(1),iris(.025),eyeMat)
  eyes.push(open=>{
   blink(open)
   eye.visible=open>.065
   reveal(1-open)
  })
  let brow=Array.from({length:11},(_,i)=>{
   const t=i/10,x=s*(.057+.151*t),y=(sky?.071:.072)+.019*sin(PI*t)-.008*t
   return [x,y,faceDepth(x,y)+.004]
  })
  details.tube(brow,t=>.009*(1-.47*t)*sin(t*PI)**.4,0x995635,8,22)
  details.ball(0xef996e,.308*s,-.065,.014,.048,.081,.049)
  details.ball(0xbc6550,.349*s,-.061,.033,.01,.052,.028)
  details.ball(gold,.33*s,-.13,.06,.023);details.ball(0x76e5ff,.338*s,-.171,.06,.021,.037,.021)
 }
 function mouth(amount){
  const b=new Batch()
  const line=(level,d)=>Array.from({length:21},(_,j)=>{
   const u=j/10-1,k=1-u*u,x=u*(sky?.084+.021*amount:.08+.015*amount)
   const y=sky?-.205+(.011+.028*amount)*u*u+level*k*(.32+.68*amount):
    -.203+(.013+.012*amount)*u*u+level*k*(.64+.36*amount)
   return [x,y,faceDepth(x,y)+.002+k*d]
  })
  const bead=(level,d,r,color,thin)=>b.tube(line(level,d),t=>r*sin(PI*t)**.65,color,10,28,thin)
  if(sky){
   bead(0,.002,.011+.019*amount,0x601920,.9)
   bead(.009,.024,.004+.004*amount,0xffe6ca,.86)
   bead(.024,.02,.009,0xa64542,1)
   bead(-.027,.021,.011,0xe36a62,1)
   return b.geo()
  }
  bead(0,.009,.013+.006*amount,0x581e2b,.91)
  bead(.008,.018,.001+.004*amount,0xffdabc,.76)
  bead(.019,.016,.009,0xa63845,1)
  bead(-.022,.016,.012,0xe36b66,1)
  return b.geo()
 }
 const smile=expression(parent,mouth(0),mouth(1),skinMat)
 details.put(parent)
 return (joy,opening)=>{
  cheer(joy);smile(joy)
  for(const eye of eyes)eye(opening)
 }
}
// Shade the iris on the moving eye surface in head coordinates. The eyelids
// can close across it without compressing the pupil into a dark stripe.
const sight={value:new T.Vector2()},cornea=lit.clone()
cornea.onBeforeCompile=sh=>{
 sh.uniforms.sight=sight
 sh.vertexShader='varying vec2 eyePoint;\n'+sh.vertexShader.replace('#include <begin_vertex>',
  '#include <begin_vertex>\neyePoint=position.xy;')
 sh.fragmentShader='varying vec2 eyePoint;uniform vec2 sight;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
  vec2 d=eyePoint-vec2(sign(eyePoint.x)*.12,0.)-sight;
  float r=length(d);
  vec3 iris=mix(vec3(.028,.009,.019),vec3(.48,.186,.032),
      clamp(.29-14.*d.y+.09*cos(17.*atan(d.y,d.x)),0.,1.));
  iris=mix(iris,vec3(.021,.008,.017),smoothstep(.034,.041,r));
  iris=mix(vec3(.009,.003,.009),iris,smoothstep(.022,.028,r));
  outgoingLight=mix(iris,.12*outgoingLight+.32*diffuseColor.rgb*vec3(1.,.84,.76),smoothstep(.041,.045,r));
  outgoingLight+=vec3(2.1,1.74,1.5)*(1.-smoothstep(.002,.01,length(d-vec2(.014,.01))));
  #include <opaque_fragment>`)
}
const hillFace=group(head),hillExpression=portrait(hillFace,false,portraitSkin,cornea)
// Root colour, sun-bleached ends and a highlight along the fibre tangent.
const crown=new Batch()
function comb(batch,g,fineness){
 const p=g.attributes.position,n=g.segments
 const centers=[]
 for(let j=0;j<p.count;j+=n){
  const v=V()
  for(let i=0;i<n;i++)v.add(V().fromBufferAttribute(p,j+i))
  centers.push(v.divideScalar(n))
 }
 for(let j=0;j<centers.length;j++){
  const v=centers[min(j+1,centers.length-1)].clone().sub(centers[max(0,j-1)]).normalize()
  for(let i=0;i<n;i++)batch.strands.push(v.x,v.y,v.z,fineness)
 }
 batch.add(g)
}
const chestnut=(a,t,light)=>mix(0x552818,0xe4a257,.32+.29*t+.17*light+.073*cos(a*3+2*t)+.062*sin(7*a+t))
const flyaway=silk(true)
flyaway.transparent=true;flyaway.opacity=.68;flyaway.depthWrite=false
function coiffure(parent,sky,garden=false){
 const locks=new Batch(),wisps=new Batch()
 for(const b of [locks,wisps]){b.hair=true;b.strands=[]}
 comb(locks,rings(92,24,(a,t)=>{
  const p=(1-t)*(1.87-.82*cos(a)+.072*sin(5*a)+.082*sin(a)**2),w=sin(p)
  return [.367*sin(a)*w,.432*cos(p)+.012,.36*cos(a)*w-.016,chestnut(a+.81*t,.09,.16)]
 }),0)
 function lock(points,r,shade,steps){
  const fine=r<.008
  comb(fine?wisps:locks,sweep(points,t=>sky?
    r*(.87+.13*sin(11*t+shade))*(1-t**2.6)**.97:
    r*(.81+.19*cos(15*t+shade))*(1-t**2.53)**1.06,
   (a,t)=>chestnut(a,t,shade),fine?4:r<.023?6:9,steps,.74),clamp(1-18*r))
 }
 // Independent guides leave the nape at different depths. A daughter strand
 // can move to either side of its guide before it rejoins or leaves the curl.
 if(sky)windLocks(lock)
 else{
  // Wide spirals emerge at staggered heights on the back of the crown.
  // Smaller curls wind around each centreline and escape near the ends.
  for(let j=0;j<14;j++){
   const f=j/13,side=sin(j*2.41),phase=j*2.17
   const reach=garden?.69+.48*(1-f)+.24*side:1.77-.63*f+.19*side
   const drop=garden?.81+.78*f+.13*cos(phase):.37+1.02*f+.17*cos(phase)
   const root=.286*side,depth=-.34+.125*side*side
   const width=.069+.022*sin(phase*4)
   for(let i=0;i<9;i++){
    const r=width*exp(-.44*i),phi=range(0,tau),loosen=i/8
    const spread=width*(i?.83+loosen:0),length=1+loosen*range(-.18,.27)
    const pts=[[root*.3,.412,-.116],[root*.86,.284,depth*.82],[root,.086,depth]]
    for(let k=0;k<=14;k++){
     const v=k/14,t=v*length,b=phase+t*(garden?18+3*side:12+3*side)
     const w=(.073+.089*v)*(.77+.23*sin(5*v+phase))
     const orbit=phi+t*(9+side*4),d=spread*(.54+.99*v)
     pts.push([root*(1-v)+reach*t+w*cos(b)+d*sin(orbit),
      -.108-drop*t+w*sin(b)+d*cos(orbit),
      depth-(garden?.47:.09)*t+.093*cos(b+.8)+d*sin(orbit+1.1)])
    }
    lock(pts,r,.02+.46*cos(phase)+range(-.32,.26),i<4?42:25)
   }
  }
 }
 // Irregular off-centre part, swept temples and shorter down around the hairline.
 for(let s of [-1,1]){
  for(let i=0;i<(sky?17:24);i++){
   const f=i/(sky?16:23),u=range(-.033,.033)
   lock([[-.054+.044*sin(i*7),.171+.233*f,.302-.24*f],
     [s*.132,.182+.225*f+u,.299-.21*f+u*.57],
     [s*.253,.116+.219*f+u,.246-.18*f+u*.52],
     [s*(.338+.014*f),.061+.136*f+u,.138-.18*f],
     [s*.331,.112*f-.026,-.105],
     ...(sky?[[s*.321,-.127+.31*f,-.174],[.4+.11*f,-.26+.53*f,-.2],
       [.72+.45*f,-.43+.9*f+.09*cos(16*f),-.25-.24*f]]:
      [[s*.274,-.161-.073*sin(9*f),-.212],[s*.206+.22,-.35-.32*f,-.31],[.43+.32*f,-.54-.37*f,garden?-.56:-.275-.1*cos(14*f)]])],
    sky?range(.008,.021):range(.009,.029),range(-.44,.72),26)
  }
  for(let i=0;i<19;i++){
   const d=range(-.028,.035),f=i/19
   lock([[-.038,.24,.29],[s*.145,.203+d,.305],[s*.24,.091+f*.068,.241],
    [s*.295,.027+d,.19],[s*.332,-.065+.113*f,.12],[s*.329,-.127+.208*f,.043]],
    range(.002,.011),range(0,1.1),17)
  }
  for(let i=0;i<15;i++){
   const y=range(.12,.216),w=range(-.019,.019)
   lock([[-.045,.24,.265],[-.019,.185+w,.314],[s*.068,y,.327+w],
     [s*.162,y-.016,.29],[s*.228,.11+w,.237]],range(.003,.009),range(-.25,1),15)
  }
  for(let i=0;i<9;i++){
   if(!sky&&s<0)break
   const d=range(-.016,.016),v=range(-.041,.041)
   lock([[s*.197,.207,.268],[s*.268,.131,.255],[s*.317+d,.051,.23],
    [s*(.309+d),-.091,.187+v],[s*.357,-.205+v,.175],[s*.406,-.314,.201+v],
    [s*.352,-.445+v,.196],[s*.374+.105,-.562+v,.111]],
    .014*exp(-.29*i),range(.05,1),24)
  }
 }
 for(const b of [locks,wisps]){
  const geo=b.geo()
  attr(geo,'strand',b.strands,4)
  const m=mesh(parent,geo,b===locks?hairMat:flyaway)
  if(b===locks)m.customDepthMaterial=silkDepth(true)
 }
}
const hillHair=group(head),hairSeed=seed
coiffure(hillHair,false)
// Keep the shared sequence at the same offset as the original 20 temple wisps.
seed=hairSeed
for(let i=0;i<60;i++)rnd()
for(let j=-12;j<=12;j++){
 let a=j*PI/14,x=.379*sin(a),y=.193+.062*cos(a),z=.34*cos(a)
 crown.ball(gold,x,y,z,.019)
 if(j%2===0)floret(crown,x,y,z,.039,choose([white,rose,cream]))
}
for(let j=-2;j<=2;j++){
 let a=j*.24,x=.321*sin(a),z=.348*cos(a),h=.417-.043*abs(j)
 crown.tube([[x-.064,.26,z],[x-.042,h-.073,z-.045],[x,h,z-.09],[x+.049,h-.073,z-.045],[x+.067,.265,z]],.007,gold,8,14)
 crown.ball(gold,x,h,z-.088,.023)
 crown.ball(j===0?0x1cc8eb:rose,x,h-.066,z-.034,.021,.038,.021)
}
crown.put(head,jewel)
const animalRoots=[]
function bunny(x,z,size,color){
 let root=group(scene,x,height(x,z),z),b=new Batch(),ears=[],paws=[],gaze=[],nose=group(root,0,.397,.26)
 animalRoots.push(root)
 root.scale.setScalar(size);root.rotation.y=.71
 // One continuous profile from the haunch to the cheeks, with a tapered muzzle.
 const profile=new T.CatmullRomCurve3([[0,.005,-.097],[.134,.059,-.111],[.17,.146,-.096],[.153,.238,-.06],[.122,.295,.013],[.164,.366,.068],[.176,.436,.065],[.135,.532,.053],[0,.593,.048]].map(p=>V(...p)))
 const coat=(a,t)=>{
  let {x:r,y,z}=profile.getPoint(t),front=max(0,cos(a))
  z+=cos(a)*r*(1.17-.32*smooth((y-.24)/.12))+.043*front**5*exp(-(((y-.39)/.072)**2))
  const stripe=exp(-(((y-.484)/.103)**2+((abs(sin(a))-.66)/.39)**2))
  let c=mix(color,0xfff9e6,front*.83*(1-smooth((y-.31)/.15)))
  c.lerp(C(0x95522d),.74*stripe+.32*(1-front)*smooth(y/.19))
  c.lerp(C(0xff8671),.32*exp(-(((y-.394)/.031)**2+((abs(sin(a))-.68)/.22)**2))*front)
  c.multiplyScalar(.54+.46*smooth(y/.24)-.22*exp(-(((y-.307)/.044)**2)))
  return [r*sin(a),y,z,c]
 }
 b.add(rings(56,42,coat))
 // Short tapered guard hairs project from the continuous pelt.
 let fur=new Batch(),peltSeed=seed
 for(let j=0;j<3100;j++){
  let a=range(-PI,PI),t=range(.1,.99)
  if(t>.54&&abs(a)<.8)continue
  let [x,y,z,col]=coat(a,t),r=range(.002,.0046),h=range(.007,.016)
  let dy=t>.83?.49:-.75
  col.multiplyScalar(range(.64,1.06))
  fur.add(rings(3,2,(u,v)=>{
   let k=sin(PI*v)*r,d=(v-.16)*h
   return [x+k*cos(u)+sin(a)*d*.69,y+dy*d,z+k*sin(u)+cos(a)*d*.61,col]
  }))
 }
 seed=peltSeed
 let coatMesh=fur.put(root,lit.clone());coatMesh.material.roughness=.96
 // Smooth the normals along the pelt rather than lighting the hairs as tiny cones.
 let normals=coatMesh.geometry.attributes.normal,positions=coatMesh.geometry.attributes.position
 for(let i=0;i<normals.count;i++){
  let y=positions.getY(i),head=y>.31
  let n=V(positions.getX(i),y-(head?.433:.15),positions.getZ(i)-(head?.056:-.071)).normalize()
  normals.setXYZ(i,n.x,n.y,n.z)
 }
 coatMesh.material.side=T.FrontSide
 coatMesh.userData.fuzz=true
 for(let s of [-1,1]){
  const eye=group(root,.096*s,.444,.201),iris=new Batch()
  gaze.push(eye)
  eye.rotation.y=.61*s
  iris.ball(0xe9b682,0,.004,-.009,.039,.04,.017)
  iris.ball(0x53261a,0,0,0,.031,.034,.022)
  iris.ball(0x1f101a,-.001,.004,.009,.026,.028,.018)
  iris.ball(white,-.008,.016,.026,.008)
  iris.ball(cream,.011,-.007,.027,.0038)
  iris.tube([[-.031,0,.006],[0,.033,.006],[.032,.006,.006]],t=>.004*sin(t*PI),0x56251c,6,9)
  iris.put(eye)
  b.tube([[s*.03,.402,.241],[s*.074,.41,.218],[s*.108,.418,.191]],t=>.013*sin(t*PI),cream,6,10)
  const fore=group(root,.083*s,.203,.049)
  const paw=new Batch()
  paw.tube([[0,0,0],[s*.014,-.081,.043],[s*.009,-.151,.082],[s*.009,-.16,.133]],t=>.044*(1-.26*t)*(1-t**8),0xffedd8,9,13)
  for(let i=-1;i<=1;i++)paw.ball(0xffefde,s*.009+.019*i,-.164,.123,.016,.024,.024)
  paw.put(fore);paws.push(fore)
  b.ball(color,s*.124,.128,-.106,.092,.123,.141,-.42)
  b.ball(0xffdfbf,s*.14,.043,-.032,.069,.043,.147)
  b.ball(0xffebd9,s*.041,.39,.216,.046,.042,.039)
  for(let i=-1;i<=1;i++){
   let f=new Batch()
   f.tube([[s*.036,0,-.006],[s*.087,.009*i,.018],[s*.162,.036*i-.006,.01]],t=>.0027*(1-t),0xffefde,4,7)
   f.put(nose)
  }
  const e=group(root,.069*s,.532,.045);ears.push(e)
  const ear=new Batch()
  ear.ball(color,0,.108,0,.047,.149,.042)
  ear.ball(0xff9695,0,.12,.022,.032,.114,.025)
  ear.put(e)
 }
 new Batch().ball(0xb55251,0,0,0,.021,.016,.016).put(nose)
 for(let sign of [-1,1])b.tube([[0,.392,.259],[sign*.009,.38,.256],[sign*.021,.382,.255]],t=>.0032*(1-t*t),0x8d4b42,5,6)
 b.ball(white,0,.174,-.283,.075)
 b.put(root)
 return t=>{
  let a=max(0,sin(t*2.24+x*11)-.75)*4*max(0,cos(t*1.2+z))
  root.position.y=height(x,z)+size*.21*a
  for(let eye of gaze)eye.scale.y=.11+.89*smooth(abs((t+z*4)%3.76-1.28)*9)
  nose.position.y=.399+.004*sin(t*14)
  paws.forEach((p,i)=>p.rotation.x=-.58*a-.24*max(0,sin(t*2.85+i+x*2)))
  root.rotation.y=.74+.26*sin(t*1.51+z);root.rotation.x=-.125+.113*cos(t*2+x)
  ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(.35+.16*cos(t*3+i+x)+.33*a))
 }
}
const rabbits=[bunny(-.15,.48,.89,0xffdfb7),bunny(-.955,.36,.84,0xd78e48)]
// A continuous loft follows the spine up to the throat. Each section is
// perpendicular to the centreline so the chest blends into the raised neck.
function fawn(x,z){
 const root=group(scene,x,height(x,z),z),body=new Batch(),face=new Batch()
 animalRoots.push(root)
 const legs=[]
 const tan=0xc77032,ivory=0xffe4bb,umber=0x46202a
 function loft(batch,rows,n,steps,shade){
  const at=(...cols)=>new T.CatmullRomCurve3(rows.map(p=>V(...cols.map(i=>p[i]))))
  const path=at(0,1,4),section=at(2,3,4)
  batch.add(rings(n,steps,(a,t)=>{
   const p=path.getPoint(t),w=section.getPoint(t),h=w.y*sin(a)
   const X=p.x-h*sin(p.z),Y=p.y+h*cos(p.z),Z=w.x*cos(a)
   return [X,Y,Z,shade(X,Y,Z,t,a)]
  },true))
 }
 loft(body,[[-.52,.57,0,0,.02],[-.45,.57,.148,.159,0],[-.29,.59,.184,.194,0],[-.05,.588,.155,.164,0],[.113,.597,.167,.201,.13],[.205,.668,.14,.146,.87],[.244,.817,.099,.112,1.31],[.294,.966,.085,.09,1.25],[.325,1.048,0,0,1.14]],56,71,(x,y,z,t,a)=>{
  let c=mix(tan,0x773414,.46*max(0,sin(a))+.24*cos(x*15)**2)
  c.lerp(C(ivory),smooth((-sin(a)-.62)*3.5)*.94)
  if(t<.61&&sin(a)>.013){
   let row=Math.round(a*3.25),u=x*10+row*.54
   let dist=(u-Math.round(u))**2+(.53*(a*3.25-row)+.054*sin(x*21))**2
   c.lerp(C(0xfff1cf),smooth((.074-dist)*19))
  }
  return c
 })
 for(let s of [-1,1]){
  const d=s*.071
  for(let back of [true,false]){
   let a=back?-.341:.128,b=a+s*.052,k=back?b-.091:b+.022
   const leg=new Batch()
   leg.tube([[a,.61,d],[a,.433,d],[k,.268,d],[b,.083,d],[b+.02,.028,d]],
    t=>.023+.068*(1-smooth(t/.45))+.014*exp(-(((t-.61)/.075)**2)),
    (v,t)=>mix(tan,ivory,smooth(t/.5)*(.21+.32*cos(v)+.21*t)),12,22)
   leg.ball(umber,b+.036,.023,d,.051,.036,.032)
   const pivot=group(root,a,.55,d)
   leg.put(pivot).position.set(-a,-.55,-d)
   legs.push(pivot)
  }
 }
 body.ball(ivory,-.497,.617,0,.063,.129,.062,0,0,.74)
 body.put(root)
 const skull=group(root,.299,.99,0),ears=[]
 loft(face,[[-.107,.018,0,0,0],[-.071,.033,.096,.114,0],[.016,.031,.133,.148,-.06],[.105,.019,.114,.12,-.15],[.188,-.013,.067,.066,-.27],[.259,-.033,.061,.049,-.23],[.285,-.042,0,0,-.21]],38,31,
  (x,y,z,t,a)=>mix(tan,ivory,.81*smooth((-sin(a)-.38)*2.6)+.34*smooth((x-.139)*12)))
 face.ball(0x2d1620,.266,-.02,0,.035,.029,.053)
 for(let s of [-1,1]){
  face.tube([[.273,-.059,0],[.253,-.057,.049*s],[.208,-.055,.061*s]],t=>.004*(1-t*t),umber,6,7)
  face.ball(0x733822,.091,.042,.108*s,.052,.044,.021,0,.48*s)
  face.ball(0x180f20,.097,.04,.12*s,.039,.032,.023,0,.48*s)
  face.ball(white,.111,.052,.14*s,.009)
  face.tube([[.036,.07,.119*s],[.082,.094,.099*s],[.151,.066,.074*s]],t=>.016*sin(t*PI),ivory,8,11)
  let ear=group(skull,-.006,.116,.066*s);ears.push(ear)
  const e=new Batch()
  e.add(rings(18,18,(a,t)=>{
   const r=sin(t*PI)**.81
   return [r*(.042*sin(a)-.026*sin(a)**4),.227*t,.071*r*cos(a),mix(tan,0xffb291,smooth((sin(a)-.16)*2)) ]
  }))
  e.put(ear)
 }
 face.put(skull)
 root.userData.skull=skull
 root.rotation.y=-.39
 return t=>{
  const step=smooth((sin(t*1.7)-.53)*2.2)
  legs[3].rotation.z=.38*step
  legs[0].rotation.z=-.13*step
  root.rotation.z=.026*sin(t*2.11)
  skull.rotation.set(.07*cos(t*2.2),-.28+.19*cos(t*1.3),.09+.17*sin(t*1.63)+.16*zoom)
  skull.localToWorld(fawnMuzzle.set(.281,-.012,0))
  ears.forEach((e,i)=>e.rotation.set((i?1:-1)*(.64+.12*sin(3*t+i)),(i?-.72:.72),.35+.18*cos(t*2+i)))
 }
}
const fawnMuzzle=V()
const watchFawn=fawn(-.64,-.53)
scene.traverse(m=>{
 if(!m.isMesh||!m.material.isMeshStandardMaterial)return
 if(!m.material.transparent)m.renderOrder=-2
 m.castShadow=!m.userData.fuzz&&!m.material.transparent&&m.material!==brocade
 m.receiveShadow=true
})
function animatePrincess(t,strength,skyExpression){
 const gaze=.5+.5*sin(t*.97-.75),bow=zoom*.9+.1*gaze
 head.rotation.set(.08+.122*gaze-.033*bow+.12*strength,-.85+.117*sin(t*.77)+.48*bow,.068+.05*sin(t*1.43)+.078*bow,'YXZ')
 upper.rotation.set(.045+.328*bow+.067*strength,-.18*bow,.046*sin(t*1.63)+strength*.105+.181*bow)
 upper.position.y=1.24+.012*sin(t*2.31)
 const joy=clamp(.26+.34*gaze+.45*strength+.1*sin(t*1.76)+.29*bow)
 arms[0].rotation.set(.01,.04,.034*sin(t*1.92))
 arms[1].rotation.set(-.07-.29*bow,-.18-.84*bow,.13*sin(t*2.08)+.43*strength-.35*bow)
 const blink=smooth(abs(t%4.78-3.21)*7)
 if(skyExpression){
  const smile=clamp(.67+.21*sin(t*1.95)+.14*cos(t*.85)+.42*strength)
  skyExpression(smile,(1-.09*smile)*blink)
 }
 else{
  const up=inGarden(view)
  sight.value.set(up?-.013:-.01,up?-.012+.005*gaze:-.04-.007*bow)
  hillExpression(joy,(up?.94-.04*joy:.8-.09*bow-.07*joy)*blink)
 }
 companion.set(-.812,.551,.348)
 bendElbow(bow,.236*sin(t*1.92)-.44*strength)
 upper.localToWorld(companion)
 companion.x+=.039*bow;companion.y+=.128+.036*sin(t*2.12)+.085*strength;companion.z+=.099
 for(let hop of rabbits)hop(t)
 watchFawn(t)
}
