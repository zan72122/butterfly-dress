const T=THREE,{sin,cos,PI,exp,sqrt,pow,abs,min,max}=Math, tau=2*PI
let seed=1423
function rnd(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
const range=(a,b)=>a+(b-a)*rnd(), choose=a=>a[Math.floor(rnd()*a.length)]
const clamp=x=>min(1,max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),V=(...p)=>new T.Vector3(...p),C=x=>new T.Color(x)
const mix=(a,b,t)=>C(a).lerp(C(b),clamp(t)), white=0xffffff
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'})
document.body.append(renderer.domElement)
renderer.toneMapping=T.ACESFilmicToneMapping
const scene=new T.Scene(), camera=new T.PerspectiveCamera(41,1,.06,180)
const clock={value:0},wind={value:new T.Vector4(0,0,-100,1)},lightDir=V(-.86,.59,-.43).normalize()
const haze=C(0xfff4e6),uniforms={time:clock,wind,lightDir:{value:lightDir},haze:{value:haze}}
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
}
function attr(geo,name,arr,n=3){geo.setAttribute(name,new T.Float32BufferAttribute(arr,n))}
function geometry(p,c,ix){
 const g=new T.BufferGeometry()
 attr(g,'position',p);if(c.length)attr(g,'color',c)
 g.setIndex(ix);g.computeVertexNormals();return g
}
// Rings wrap without a split normal at the seam. Increasing t runs from bottom to top.
function rings(n,l,fn,flip=false){
 let p=[],c=[],ix=[]
 for(let j=0;j<=l;j++)for(let i=0;i<n;i++){
  let [x,y,z,col]=fn(i*tau/n,j/l,i,j)
  p.push(x,y,z);c.push(...C(col).toArray())
  if(j){let a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
   if(flip)ix.push(a,a+n,b,b,a+n,b+n);else ix.push(a,b,a+n,b,b+n,a+n)}
 }
 // Remove collapsed triangles at the two poles, retaining smooth normals.
 let poles=0
 for(let j of [0,l-1]){
  let u=j===0?0:l*n,k=u*3
  if(p.slice(k,k+n*3).every((v,i)=>Math.abs(v-p[k+i%3])<1e-6)){
   poles|=j===0?1:2
   for(let i=0;i<n;i++)ix[(j*n+i)*6+(j===0?0:3)]=-1
  }
 }
 const triangles=[]
 for(let i=0;i<ix.length;i+=3)if(ix[i]!==-1)triangles.push(ix[i],ix[i+1],ix[i+2])
 const g=geometry(p,c,triangles);g.segments=n;g.spans=[[0,n,l,flip,poles]];return g
}
function oval(col,n=16,l=12,style){
 return rings(n,l,(a,t)=>{let r=sin(PI*t),y=-cos(PI*t),x=r*sin(a),z=r*cos(a)
 return style?style(x,y,z,a,t):[x,y,z,col]})
}
function sweep(points,width,col,n=8,steps=20,thin=1){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p))),frames=path.computeFrenetFrames(steps,false)
 return rings(n,steps,(a,t,i,j)=>{
  const r=typeof width==='function'?width(t):width
  const p=path.getPointAt(t).addScaledVector(frames.normals[j],r*sin(a)).addScaledVector(frames.binormals[j],thin*r*cos(a))
  return [...p,typeof col==='function'?col(a,t):col]
 },true)
}
class Batch{
 p=[];c=[];ix=[];fibers=[];spans=[]
 add(g,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
  let a=g.attributes.position.array,c=g.attributes.color.array,k=this.p.length/3
  if(!g.spans)this.spans=null
  else if(this.spans)for(const [o,n,l,f,poles] of g.spans)this.spans.push([k+o,n,l,f,poles])
  let m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).scale(V(sx,sy,sz)).setPosition(x,y,z),v=V()
  for(let i=0;i<a.length;i+=3){v.fromArray(a,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);this.c.push(c[i],c[i+1],c[i+2])}
  if(this.hair)for(let i=0;i<a.length/3;i++){
   let u=(i%g.segments)/g.segments*tau
   this.fibers.push(cos(u),sin(u),i/a.length*3)
  }
  for(let i of g.index.array)this.ix.push(k+i)
  return this
 }
 ball(col,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,n=10,l=7){return this.add(oval(col,n,l),x,y,z,w,h,d,rx,ry,rz)}
 tube(...args){return this.add(sweep(...args))}
 geo(){let g=geometry(this.p,this.c,this.ix);g.spans=this.spans;if(this.hair)attr(g,'fiber',this.fibers);return g}
 put(parent,mat=lit){return mesh(parent,this.geo(),mat)}
}
const lit=new T.MeshStandardMaterial({vertexColors:true,roughness:.56,side:T.FrontSide}),jewel=lit.clone()
lit.envMapIntensity=.28;jewel.envMapIntensity=1.05
jewel.roughness=.17;jewel.metalness=.65
const sun=new T.DirectionalLight(0xffe1b9,7.45);sun.position.copy(lightDir);scene.add(sun)
const fill=new T.DirectionalLight(0xffd8c2,1.21);fill.position.set(-3,4,5);scene.add(fill)
const skyMat=new T.ShaderMaterial({side:T.BackSide,vertexShader:`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec3 dir;
 void main(){
 vec3 v=normalize(dir);
 float h=smoothstep(-.022,.285,v.y);
 vec3 c=mix(vec3(1.38,1.82,2.16),vec3(.034,.33,.86),pow(h,.48));
 c=mix(c,vec3(.28,.43,.14),smoothstep(.0,.3,-v.y));
 float s=distance(v,normalize(vec3(-.32,.252,-1.)));
 c+=vec3(1.,.74,.39)*(.009/(.002+s*s)+12.*exp(-s*76.));
 gl_FragColor=vec4(c,1.);
 }`})
const sky=mesh(scene,new T.SphereGeometry(126,48,32),skyMat)
sky.renderOrder=20
const pmrem=new T.PMREMGenerator(renderer)
scene.environment=pmrem.fromScene(scene,.04,.1,160).texture;pmrem.dispose()
scene.add(new T.HemisphereLight(0xabcaff,0xffad8f,.46)) 
const common=`
 uniform float time;
 uniform vec4 wind;
 uniform vec3 lightDir,haze;
 varying vec3 tint;
 float gust(vec2 p){
  float d=length(p-wind.xy)-(time-wind.z)*3.15;
  return exp(-d*d*.44);
 }
 vec3 air(vec3 col,vec3 p){
  float d=distance(cameraPosition,p);
  vec3 fogColor=mix(vec3(.41,.76,1.23),haze*1.35,(1.-smoothstep(-3.,7.,p.y))*.24);
  // Integrate a light band through the valley haze along each view ray.
  vec3 ray=(p-cameraPosition)/d;
  float u=(ray.x+.32)/max(.11,.252-ray.y);
  float beams=exp(-22.*(u-.73)*(u-.73))+.51*exp(-230.*(u-.38)*(u-.38))+.36*exp(-57.*(u+.34)*(u+.34));
  float lit=smoothstep(7.,30.,d);
  vec3 farColor=mix(col,fogColor,1.-exp(-max(0.,d-4.)*(.0076+.002*(1.-smoothstep(0.,4.,p.y)))));
  return farColor+lit*vec3(.155,.119,.072)*beams;
 }
`
function shader(code,more={},pre='',frag='gl_FragColor=vec4(tint,1.);'){
 return new T.ShaderMaterial({uniforms:{...uniforms,...more},vertexColors:true,side:T.DoubleSide,
 vertexShader:common+pre+'\nvoid main(){vec3 p=position; vec3 n=normal; vec3 col=color;\n'+code+'\n gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
 fragmentShader:'varying vec3 tint;void main(){'+frag+'}'})
}
const distant=shader(`vec3 w=(modelMatrix*vec4(p,1.)).xyz;
 tint=air(col*(vec3(.22,.26,.41)+.21*n.y+vec3(2.28,1.9,1.32)*max(0.,dot(n,lightDir))+.31*max(0.,n.z)),w);`)
// HDR scene, quarter-resolution separable bloom and ACES output. Fullscreen pass has no scene content.
const target=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
const hdr=target(),blur=target(),glow=target();hdr.depthBuffer=true
hdr.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
// The low warm sun is the key for the face, skirt folds and cast shadows.
sun.castShadow=true
sun.target.position.set(.68,1.21,0)
sun.position.copy(sun.target.position).addScaledVector(lightDir,6)
scene.add(sun.target)
Object.assign(sun.shadow.camera,{left:-2.16,right:2.16,top:2.16,bottom:-2.16,near:2,far:10})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(768,768)
sun.shadow.bias=-.00027;sun.shadow.normalBias=.006
const passGeo=new T.BufferGeometry();attr(passGeo,'position',[-1,-1,0,3,-1,0,-1,3,0])
function pass(fragmentShader){
 const m=new T.ShaderMaterial({uniforms:{src:{value:hdr.texture},blurred:{value:glow.texture},delta:{value:new T.Vector2()}},vertexShader:`varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position,1.);}`,fragmentShader:'uniform sampler2D src,blurred;uniform vec2 delta;varying vec2 v;\n'+fragmentShader,depthTest:false,depthWrite:false})
 const q=new T.Mesh(passGeo,m);q.frustumCulled=false;return q
}
const diffuse=pass(`void main(){
 vec3 s=vec3(0.);
 for(int i=-3;i<=3;i++){
 float x=float(i);vec3 c=texture2D(src,v+1.45*x*delta).rgb;
 if(delta.y==0.)c*=smoothstep(.98,2.1,max(c.r,max(c.g,c.b)));
 s+=min(c,vec3(9.))*exp(-x*x*.25);
 }gl_FragColor=vec4(s*.286,1.);}`)
const finish=pass(`uniform highp sampler2D depthMap;
 uniform float focus;
 float depth(vec2 p){return .06/(1.-.999666667*texture2D(depthMap,p).r);}
 void main(){
 float z=depth(v);
 float rad=.77+smoothstep(.25,1.1,abs(1.-focus/z))*(z>focus?.28:1.28);
 vec2 stepUV=rad/vec2(textureSize(src,0));
 vec3 c=texture2D(src,v).rgb*1.25;
 
 for(int i=0;i<4;i++){
 float a=float(i)*1.570796+.38;
 vec2 d=vec2(cos(a),sin(a))*stepUV;
 c+=texture2D(src,v+d).rgb;
 }
 c*=1./5.25;
 c+=texture2D(blurred,v).rgb*.35;
 c=mix(vec3(dot(c,vec3(.24,.65,.11))),c,.928);
 c*=vec3(1.047,1.012,1.03);
 c*=1.07-.82*dot(v-.5,v-.5);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`)
finish.material.uniforms.depthMap={value:hdr.depthTexture}
finish.material.uniforms.focus={value:5}
function render(){
 finish.material.uniforms.focus.value=camera.position.z-(inGarden(view)?princess.position.z:.24)
 const draw=(obj,dest)=>{renderer.setRenderTarget(dest);renderer.render(obj,camera)}
 draw(scene,hdr)
 let u=diffuse.material.uniforms
 u.src.value=hdr.texture;u.delta.value.set(1/blur.width,0);draw(diffuse,blur)
 u.src.value=blur.texture;u.delta.value.set(0,1/blur.height);draw(diffuse,glow)
 draw(finish,null)
}
let skyResolution=false
function resize(){
 let d=min(2,devicePixelRatio,Math.max(1,1630/Math.max(innerWidth,innerHeight))),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d)
 renderer.setPixelRatio(d);renderer.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 const aa=economical?.82:skyResolution?1:max(1,min(1.29,1420/max(w,h),2/d))
 hdr.setSize(Math.round(w*aa),Math.round(h*aa));for(let t of [blur,glow])t.setSize(Math.ceil(w/4),Math.ceil(h/4))
}
resize();addEventListener('resize',resize)
