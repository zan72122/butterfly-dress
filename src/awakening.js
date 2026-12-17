const inGarden=name=>name==='garden'||name==='tree'
let orchard
function wakingGarden(){
 const saved=seed
 seed=38912
 const root=new T.Group(),near={value:0},age={value:-10}
 const texture=new T.DataTexture(Uint8Array.from(atob(CHERRY_LIGHT),x=>x.charCodeAt(0)),384,384,T.RGFormat)
 texture.minFilter=texture.magFilter=T.LinearFilter;texture.needsUpdate=true
 const env={near,age,bake:{value:texture},hoof:{value:V()},fawnSite:{value:V()}}
 const drift=paradise(root,env),{times,focus}=greatCherry(root,env)
 const pony=group(root),nod=foal(pony,true)
 const model=butterfly(false,true)
 if(economical)lighter(model)
 const wings=instances(model,pack(0,N),wingMat),visitors=perchedWings(0)
 const sites=Array.from({length:60},()=>new T.Vector4())
 const shadeGarden=()=>shadeLandings(false,sites)
 root.add(wings)
 const flakes=instances(rings(6,4,(a,t)=>{
  const w=sin(PI*t)**.62
  return [sin(a)*w*(.49+.31*t),t*2-1,cos(a)*w*.19+.47*t*t,mix(0xf873a2,0xffeddf,t*1.19)]
 }),{snow:new Array(4*1680).fill(0)},shader(`
  float a=sin(snow.x+time)+time*1.73+snow.y*2.;
  p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
  float b=2.*a+snow.z;
  p.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xy;
  p=p*snow.w+snow.xyz;
  tint=col*(1.37+.51*sin(b))+.19*abs(n.x);
 `,{},'attribute vec4 snow;'))
 root.add(flakes)
 // Generate tangents and the depth pass along the hanging curls as well.
 const gardenHair=group(head)
 coiffure(gardenHair,false,true)
 gardenHair.children.forEach((m,i)=>{
  const base=hillHair.children[i]
  m.castShadow=base.castShadow;m.receiveShadow=base.receiveShadow;m.renderOrder=base.renderOrder
  if(economical)lighter(m.geometry)
 })
 const sunsetCoat=lit.clone(),deer=[]
 sunsetCoat.onBeforeCompile=sh=>{
  sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   outgoingLight+=vec3(1.72,.78,.32)*edge*max(0.,normal.y+.47*normal.x);
   #include <opaque_fragment>`)
 }
 animalRoots[2].traverse(m=>{if(m.material===lit)deer.push(m)})
 const animals=[pony,...animalRoots],home=animalRoots.map(m=>[m.position.clone(),m.scale.clone()])
 const sunHome=sun.position.clone(),aim=sun.target.position.clone(),fillHome=fill.position.clone()
 const shared=[princess,...animalRoots,sparks,keepsakeRoot]
 const hidden=scene.children.filter(o=>o.visible&&!shared.includes(o)&&!o.isLight&&o!==sun.target)
 let opening=Infinity,approach=-100,arrived=0,bursts=0,last=-100,heading=1,guide=null
 let history=0,petals=0,gathered=0,elapsed=0
 const pathToTree=new T.CatmullRomCurve3([[-5.83,1.54,10.1],[-3.6,1.76,8.6],[-.43,1.44,5.87],[1.84,.83,3.57],[1.77,.49,1.71],[1.94,.097,.59]].map(p=>V(...p)))
 const pathToPond=new T.CatmullRomCurve3([[-6.54,-.19,10.87],[-6.1,-.14,9.37],[-4.87,.2,6.5],[-3.19,.09,3.58],[-1,.16,2.88],[2.6,.12,2.63],[3.62,-.015,1.74]].map(p=>V(...p)))
 function toggle(on,name){
  for(let m of deer)m.material=on?sunsetCoat:lit
  gardenHair.visible=on;hillHair.visible=!on
  for(let o of hidden)o.visible=!on
  if(on){
   scene.add(root)
   skyResolution=true
   near.value=name==='tree'?1:0
   history=state().bloomed/flowers.length
   fill.position.set(2.49,3.24,4.42)
   lining.onBeforeRender=shadeGarden
   shadowPixels.fill(0);contacts.needsUpdate=true
  }else{
   scene.remove(root)
   skyResolution=false
   lining.onBeforeRender=shadeLandings
   princess.position.set(px,py,0);princess.scale.setScalar(1);princess.rotation.y=0
   animalRoots.forEach((m,i)=>{m.visible=true;m.position.copy(home[i][0]);m.scale.copy(home[i][1])})
   sun.target.position.copy(aim);sun.position.copy(sunHome);fill.position.copy(fillHome)
   sparks.geometry.instanceCount=trailN
  }
  resize()
 }
 function enter(name,fly){
  if(fly){approach=elapsed;arrived=elapsed+3.2}
  else{near.value=name==='tree'?1:0;approach=-100;arrived=elapsed}
 }
 function input(points,len,dir){
  let [,y]=points.at(-1)
  if(len>.2&&y-points[0][1]>.19&&y-points[0][1]>abs(points.at(-1)[0]-points[0][0])){
   goScene(view==='tree'?'garden':'sky')
   return
  }
  if(view==='garden'){
   view='tree';enter(view,true)
  }
  if(!Number.isFinite(opening))opening=max(elapsed+.25,arrived)
  else if(elapsed>=arrived){
   bursts=min(6,bursts+1)
   last=elapsed;heading=dir
   guide=len>.045?new T.CatmullRomCurve3(points.map(([x,y])=>{
    const d=V(2*x-1,1-2*y,.5).unproject(camera).sub(camera.position)
    return d.multiplyScalar((2.13-camera.position.z)/d.z).add(camera.position)
   })):null
  }
 }
 function gather(t,k){
  gathered=0
  for(const [i,m] of animals.entries()){
   const move=smooth((age.value+.66-i*.54)/4.87)
   if(move===1)gathered++
   const a=t*(i?6.4:4.91)+i*1.6
   const hop=sin(move*PI)*abs(sin(a))*.29
   pathToPond.getPointAt(move,m.position)
   if(i){
    const narrow=clamp((1.21-camera.aspect)*2.6)
    const x=[0,.62-.21*narrow,1.19-.36*narrow,-1.61][i],z=[0,.37,.18-.54*narrow,-.38][i]
    m.position.x+=x+(i===3?-3.13:0)*move
    m.position.z+=z
    if(move>.87)m.position.y=orchardHeight(m.position.x,m.position.z)-.022
    m.position.y+=hop+.19*k*abs(sin(a))+(i===3?-.028:.061*max(0,sin(t*3+i*2)))
    m.rotation.y+=move*(i===3?0:-1.58)
    m.scale.setScalar([0,.96,.79,1.02][i])
    if(i===3)env.fawnSite.value.copy(m.position)
   }else{
    nod(t,sin(move*PI))
    m.scale.setScalar(1.61-.35*move)
    m.rotation.y=PI-.81-(PI-.81)*smooth((move-.79)*4.78)+.08*sin(t*1.36)
    m.position.y-=.064*m.scale.y
    m.position.y+=.037*sin(move*PI)*abs(sin(a))+.026*k*sin(t*5)
    env.hoof.value.copy(m.position)
    env.hoof.value.x-=.28*m.scale.x*cos(m.rotation.y+.36)
    env.hoof.value.z+=.28*m.scale.z*sin(m.rotation.y+.36)
   }
  }
 }
 const place=V(),q=V(),face=V()
 // Exclude a cone in front of the face, even when the petals cross near the lens.
 function hidesFace(p,pad){
  const eye=camera.position
  if(p.z<face.z-.21)return false
  const r=(eye.z-p.z)/(eye.z-face.z)
  return Math.hypot(p.x-eye.x-r*(face.x-eye.x),p.y-eye.y-r*(face.y-eye.y))<.36*r+pad
 }
 function dance(t,h,k){
  head.getWorldPosition(face)
  const f=wings.geometry.attributes,g=sparks.geometry.attributes.glint,s=flakes.geometry.attributes.snow
  const level=smooth(age.value/5.64),power=history+.18*swirls+.12*bursts,dt=elapsed-last
  // Helices around the actual 3D input curve. Outer members peel away first.
  function curl(m,u,spread){
   if(!guide||dt>3.24)return
   const d=max(0,dt-.37*m.b),v=(u+.29*d+.12*m.b)%1
   guide.getPointAt(v,q)
   const a=heading*(v*14.-d*4.9)+m.a*.48
   const radius=spread*(.1+.55*m.b*m.b+.21*sin(v*PI))*(.57+.87*d)
   q.x+=.36*radius*sin(a);q.y+=radius*cos(a);q.z+=radius*sin(a)
   place.lerp(q,smooth(d*5)*(1-smooth((d-.75+m.b*.51)/2.13)))
  }
  const count=wings.geometry.instanceCount=60+dress+Math.floor(level*power*84)
  const follow=min(dress,sites.length)
  wings.material=follow?visitors:wingMat
  for(let i=0;i<count;i++){
   let m=motifs[i],a=m.p*tau+t*.67,phase=t*m.rate+m.a,r=.045+.048*m.b
   if(i<follow){
    const large=perches[i],angle=landingSite(place,i,m,t)
    r=large?large.size:.05+.059*m.b
    sites[i].set(...place,r)
    princess.localToWorld(place)
    phase=large?.012+.19*sin(t*2+i):.42+.39*sin(t*3+i)
    f.flight.setXYZW(i,...place,phase)
    const roll=large?large.roll:.76*sin(m.a)
    const tilt=large?large.tilt:-.5+.17*cos(m.a)
    f.pose.setXYZW(i,tilt,-angle*(large?.74:1)-princess.rotation.y,roll,r*princess.scale.x)
    continue
   }else{
    const u=(m.p+.093*t)%1
    place.set(2.13+2.33*cos(a),.19+1.48*u+.33*m.b,1.15+1.43*sin(a)+m.b)
    place.lerp(q.set(-5.83+1.82*sin(a),2.54+1.24*cos(a*2),10.49+cos(a)),1-h)
    if(i%3===0)curl(m,u,.82)
    r*=sin(PI*u)*(.74+.46*k+.28*cos(m.a))
   }
   if(hidesFace(place,.105))r=0
   f.flight.setXYZW(i,...place,phase)
   f.pose.setXYZW(i,-.31,.67*sin(a),.73*sin(m.a+t),r)
  }
  f.flight.needsUpdate=f.pose.needsUpdate=true
  const sparkN=sparks.geometry.instanceCount=624+swirls*114
  for(let i=0;i<sparkN;i++){
   const m=motifs[i],u=(m.p+t*.199)%1,a=u*5.9+t*1.21+m.b,r=.19*m.b*m.b
   let y=1.93+1.54*sin(1.91*u),x=1.04+u*u*4.23,z=1.02+.19*sin(a)
   if(i%3===0){
    const b=u*tau*(1.08+.18*swirls)+t
    x=sin(b)*(1.18+u*1.26);z=cos(b)*(1.18+u*1.26);y=.74+u*4.28
   }
   place.set(x+r*sin(a*6),y+.113*sin(a*2)+r*cos(m.a),z+r*cos(a))
   if(i%2)curl(m,u,.41)
   if(hidesFace(place,.04))place.y+=.81
   g.setXYZW(i,...place,(.004+.014*m.b**4)*sin(PI*u)*(.84+.6*sin(m.a+t*4.8)+k))
  }
  g.needsUpdate=true
  petals=flakes.geometry.instanceCount=65+Math.floor(level*(694+power*209)+215*k)
  for(let i=0;i<petals;i++){
   let m=motifs[i],u=(m.p+t*(.09+.07*m.b))%1,a=m.a+t*.68,r=.021+.052*m.b**3
   place.set(1+6.6*sin(m.a*7)+.76*cos(a)+k*heading,7.14-7.51*u+.27*cos(a*3),1.3+3.75*cos(m.a)+.63*sin(a))
   if(i%7===0){place.z+=9.2*(1-h);place.x-=4.5*(1-h)}
   if(i%4===1){
    let b=t*(1.32+.18*swirls)+m.a+u*3.14+1.6*k*heading
    place.set(1.32+3.16*cos(b),.24+u*3.76+.32*sin(b*2),.47+1.86*sin(b))
   }
   if(i%3===1)curl(m,u,1.)
   if(hidesFace(place,.086))r=0
   s.setXYZW(i,...place,r*sin(PI*u)**.53)
  }
  s.needsUpdate=true
 }
 function update(t,dt){
  elapsed+=dt*.001
  const h=near.value=view==='tree'?smooth((elapsed-approach)/3.2):0
  const k=exp(-(elapsed-last)*1.26)
  age.value=max(-10,elapsed-opening)
  drift(t);focus(h)
  const narrow=max(0,1.61/camera.aspect-1),portrait=clamp((1.25-camera.aspect)*1.9)
  camera.fov=33+2*h+portrait*4
  camera.position.set(-3.04+(5.33+.13*portrait)*h,2.85-1.04*h,22.46-13.66*h+narrow*(7.4-5.02*h))
  camera.rotation.x=-.079+.103*h+.013*portrait*h
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  renderer.toneMappingExposure=.908+.099*h
  pathToTree.getPointAt(h,princess.position)
  princess.position.y+=(.111*sin(t*1.65)+.54*sin(h*PI))*(1-h)
  princess.rotation.y=-PI+(PI-.212)*h
  princess.scale.setScalar(.81+.19*h)
  sun.target.position.copy(princess.position).y+=1.31
  sun.position.copy(sun.target.position).add(V(4.84,3.4,-2.49))
  animatePrincess(t,k)
  upper.rotation.set(-.052,-.039,.025*sin(t*1.3))
  head.rotation.set(-.21-.076*h+.031*sin(t*1.26),-.86+.072*sin(.88*t),.09,'YXZ')
  companion.set(-.812,.551,.348)
  bendElbow(0,.46*(1-h)-.205*h+.018*sin(1.9*t)+.055*k)
  upper.localToWorld(companion)
  fairyLight.position.copy(companion).add(V(.02,.055,.1))
  fairyLight.intensity=.173+.082*sin(t*3.8)+.46*k
  gather(t,k)
  dance(t,h,k)
 }
 seed=saved
 return {toggle,update,input,enter,root,pony,status:()=>({
  blossoms:times.filter(d=>d+.83<=age.value).length,fullBloom:age.value>=times.at(-1)+.83,
  gathered,petals,bursts
 })}
}
