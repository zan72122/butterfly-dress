// World-space penumbrae are shared by the soil, the flower crowns and the blades.
const lightMap=new T.DataTexture(Uint8Array.from(atob(LIGHT),x=>x.charCodeAt(0)),384,384,T.RGBAFormat)
lightMap.magFilter=lightMap.minFilter=T.LinearFilter;lightMap.needsUpdate=true
const shadowing=`
 vec2 local=texture2D(bake,(p.xz+6.)/12.).ba;
 float shade=mix(local.x*(.28+local.y),.84+.26*sin(p.x*1.47+p.z*.95),smoothstep(4.,6.,length(p.xz)));
 `
function sunlight(x,z){
 if(abs(x)>5.96||abs(z)>5.96)return [1,.86,0,0]
 let k=4*(Math.round((z+6)*32)*384+Math.round((x+6)*32)),a=lightMap.image.data
 return [a[k+2]/255,.28+a[k+3]/255,0,0]
}
function grid(x0,z0,w,d,n,m,fn,floor=-1.98){
 let p=[],c=[],ix=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const x=x0+i*w/n,z=z0+j*d/m,[y,l]=fn(x,z)
  p.push(x,y,z);c.push(...C(l).toArray())
  if(i*j&&abs(x)<(6-z)*1.13+2){
   let a=j*(n+1)+i
   // The lowest possible lake surface is -1.975. Fully submerged cells
   // never contribute to the opaque pass or to the character shadow map.
   if(max(y,p[3*(a-1)+1],p[3*(a-n-1)+1],p[3*(a-n-2)+1])>=floor)
    ix.push(a,a-n-1,a-1,a-1,a-n-1,a-n-2)
  }
 }
 return geometry(p,c,ix)
}
const landMat=shader(shadowing+`
 vec2 light=texture2D(bake,(p.xz+vec2(24.,38.))/48.).rg;
 float sun=max(0.,dot(n,lightDir));
 vec3 irr=vec3(.25,.38,.61)*light.r*light.r+light.g*vec3(.71,.89,.25)+sun*vec3(2.16,1.89,1.18);
 tint=air(col*irr*shade,p);`,{bake:{value:lightMap}},'uniform sampler2D bake;')
mesh(scene,grid(-23,-35,46,40,176,148,(x,z)=>{
 let y=height(x,z),f=smooth((-z-2)/8)
 return [y,mix(mix(0x245217,0x72962c,.4+.26*sin(3*x+z)+rnd()*.24),mix(0x144740,0xb5c32e,.45+.38*sin(x*1.2)*cos(z)+rnd()*.18),f)]
}),landMat)
// Lake and mountain slopes
const water=shader(`
 float a=sin(33.*p.z+5.*p.x+time*1.65+sin(6.*p.x-time));
 p.y+=.015*a; ripple=p;
 tint=air(col*(.53+.49*sin(p.x*1.3+p.z*.8)+.2*a)+vec3(.02,.13,.18)+vec3(4.,3.5,2.1)*pow(max(0.,a),13.)*exp(-.19*pow(abs(p.x+4.),2.)),p);`,{},'varying vec3 ripple;',`
 float r=sin(ripple.z*59.+1.6*sin(ripple.z*23.+ripple.x*5.+time)+time*2.);
 gl_FragColor=vec4(tint*(.75+.16*r)+vec3(.69,.58,.31)*pow(max(0.,r),13.)*exp(-.17*abs(ripple.x+2.)),1.);`)
water.fragmentShader='varying vec3 ripple;uniform float time;'+water.fragmentShader
mesh(scene,grid(-22,-33,44,30,104,137,(x,z)=>[-1.96,mix(0x188ca8,0x95ffed,rnd()**3)]),water)
function noise2(x,z){
 const i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j)
 function hash(a,b){let n=Math.imul(a,1597334677)^Math.imul(b,3812015801);n=Math.imul(n^n>>>16,2246822519);return (n^n>>>13)/2147483648}
 return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v
}
const rock=shader(`
 vRock=p;float sun=dot(n,lightDir);
 float snow=smoothstep(5.35,7.75,p.y+n.y*3.+color.r*1.4);
 vec3 stone=mix(col,vec3(.94,.96,1.),snow);
 vec3 light=vec3(.16,.25,.48)+vec3(2.4,1.99,1.75)*max(0.,sun);
 tint=air(stone*light,p);
 float valley=1.-smoothstep(.2,6.2,p.y);
 tint=mix(tint,vec3(.49,.82,1.11),valley*.095);
 `,{},'varying vec3 vRock;',`
 vec2 uv=vRock.xy+vRock.z*vec2(-.056,.18);
 // Oblique rock strata, broken snow line and tree cover below it.
 float v=noise(uv*.87)+.47*noise(uv*3.)+.27*noise(uv*9.);
 vec2 seam=vec2(uv.x+.53*uv.y+.68*v,uv.y*.5);
 float scree=noise(seam*4.)+.67*noise(seam*13.)+.42*noise(seam*29.);
 float grove=noise(uv*vec2(5.,11.))+.53*noise(uv*28.);
 float cover=1.-smoothstep(2.7,5.5,vRock.y+v*2.1-grove*1.9);
 vec3 forest=mix(vec3(.037,.122,.13),vec3(.47,.56,.143),smoothstep(.82,1.9,v*.86+grove*.7));
 vec3 face=mix(tint,forest,.52*cover);
 float haze=1.-smoothstep(29.,60.,-vRock.z);
 face*=1.+haze*(.34*(scree-.99)+.48*(v-.88)+.25*cover*(grove-.74));
 gl_FragColor=vec4(mix(tint,face,.45+.55*haze),1.);`)
rock.fragmentShader=`
 varying vec3 vRock;
 float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
 }`+rock.fragmentShader
for(let k=0;k<3;k++){
 let z=-29-13*k
 mesh(scene,grid(-54,z-11,108,23,308,30,(x,d)=>{
  let a=x+24*k,b=d-z+noise2(a*.19,17)*2
  let ridge=2.13*noise2(a*.22,b*.13)+1.18*noise2(a*.42+b*.13,b*.24)+.52*noise2(a*1.52+b*.38,b*.76)+.39*noise2(a*3,b*2)+.22*noise2(a*6.1,b*4.8)
  let y=3.15+k*2.28+.88*cos(a*.48)+ridge-abs(b)*.8-(k===2?4:3.5)*exp(-x*x/93)
  let c=mix(0x184664,0x718191,.24+.16*ridge+.2*k+rnd()*.16)
  return [y,mix(c,0x2a5c35,(2.8-y)*.32)]
 }),rock).renderOrder=3+k
}
seed=42434
const clouds=group(scene),vapor=new Batch()
for(let i=0;i<15;i++){
 let X=range(-48,48),Y=range(7,18),Z=range(-69,-51)
 if(abs(X+20)<8||abs(X)<6||abs(X)<24&&Y<16)Y+=7
 for(let j=0;j<26;j++){
  let u=range(-1,1),r=(.41+1.88*(1-abs(u)))*range(.17,1.3)
  let base=range(-.35,.54),f=range(.87,1.16)
  vapor.add(oval(white,10,7,(x,y,z)=>{
   let w=1+.17*sin(7*x+z)*sin(9*y)+rnd()*.26
   let l=.45+.42*y-.23*x+.08*z+.11*base
   let c=mix(0x98b9e5,0xfff5e0,l).multiplyScalar(f*(.95+1.55*l))
   return [x*w,y*w,z*w,c]
  }),X+u*9,Y+base+r*.65,Z+range(-2,2),r*1.64,r*.63,r)
 }
}
const mist=shader('vRock=p;tint=color;',{},'varying vec3 vRock;')
mist.fragmentShader=rock.fragmentShader.split('void main()')[0]+`
 void main(){
  vec2 uv=vRock.xy+vRock.z*.36;
  float w=noise(uv*1.9)+.63*noise(uv*4.5)+.36*noise(uv*11.);
  gl_FragColor=vec4(tint*(.49+.51*w)+vec3(.12,.17,.24),1.);
 }`
mist.side=T.FrontSide;rock.side=T.FrontSide;landMat.side=T.FrontSide;water.side=T.FrontSide
// Smaller lobes soften cloud edges without a sky texture.
const cloudSeed=seed
for(let i=0;i<220;i++){
 const j=Math.floor(rnd()*vapor.p.length/3)*3,r=range(.13,.69)
 vapor.ball(mix(0xb9d4f7,0xfff4ed,rnd()).multiplyScalar(1.53),vapor.p[j],vapor.p[j+1],vapor.p[j+2],r*1.47,r*.64,r,0,0,0,7,5)
}
seed=cloudSeed
vapor.put(clouds,mist).renderOrder=9
distant.side=T.FrontSide
const woods=new Batch(),hamlet=new Batch()
for(let i=0;i<8700;i++){
 let x=range(-20,20),z=range(-30,-3.6),y=height(x,z)
 if(y< -1.96||abs(x)<4&&z> -9||noise2(.89*x,.62*z)<-.36)continue
 let s=range(.066,.42),c=choose([0x14334a,0x214832,0x508438,0x145252])
 let dapple=.5+.55*noise2(x*.6,z*.46)+.29*rnd()
 if(i%9){
 woods.add(rings(5,3,(a,t)=>[sin(a)*[0,.234,.123,0][3*t],t,cos(a)*[0,.234,.123,0][3*t],mix(c,0xcbe565,.58*t**3).multiplyScalar(dapple*(.48+t))]),x,y-.078,z,s,s,s)
 }else woods.ball(choose([0xf497bb,0xffd9db,0xb7d650]),x,y+.16*s,z,s*.43,s*.42,s*.4,0,0,0,5,3)
 if(i%9===0&&z<-12&&x< -3&&x> -15){
  const roof=choose([0x3c498e,0xa94324,0x755374])
  if(y<-.75||x> -6.85&&z> -14.7||x< -8.75&&x> -11.35&&z< -15&&z> -19)continue
  hamlet.add(rings(4,5,(a,t,i,j)=>{
   let r=[0,1,1,1.24,1.24,0][j]*.16
   return [r*sin(a),[-.24,-.24,.19,.19,.21,.39][j],r*cos(a),j<3?0xffefd6:roof]
  }),x,y,z,.63,.68+.14*sin(i),.9,0,.62+.61*sin(i))
 }
}
// Small stands of mixed deciduous trees with denser shaded undergrowth.
const grove=new Batch()
let savedSeed=seed
for(let i=0;i<4170;i++){
 const x=range(-14,14),z=range(-20,-7),y=height(x,z)
 if(y< -1.91||noise2(x*1.75,z*.7)<-.42||abs(x+10)<1.4&&abs(z+17)<1.3)continue
 const r=range(.058,.147),c=mix(0x10383b,0x66912a,.49+.36*sin(x*1.8)+.26*cos(z*1.7))
 grove.add(rings(5,3,(a,t)=>[r*sin(a)*sin(PI*t),2.5*r*t,r*cos(a)*sin(PI*t),mix(c,0xd8dc76,t*t*.46).multiplyScalar(.32+t*.89)]),x,y-.047,z)
}
seed=savedSeed
grove.put(scene,distant)
const forest=woods.put(scene,distant),village=hamlet.put(scene,distant)
function castle(){
 const b=new Batch()
 function tower(x,z,r,h,roof,n=12){
 const tint=choose([0xffebcf,0xffe2b9,0xfff8e1])
 const rows=[[0,-2],[1,-2],[1,h-.42],[1.17,h-.32],[1.17,h-.23],[1,h-.22],[1,h],[1.27,h],[.86,h+.16],[.4,h+roof*.55],[0,h+roof]]
 b.add(rings(n,rows.length-1,(a,t,i,j)=>[sin(a)*rows[j][0]*r,rows[j][1],cos(a)*rows[j][0]*r,j>=7?mix(0x303d86,0x358dd1,sin(a*3)*.5+.5):tint]),x,0,z)
 for(let j=-1;j<=2;j++){
 let a=j*1.04
 for(let k=0;k<(r>.5?4:2);k++)b.ball(0x433558,x+sin(a)*r,h-.68-k*.48,z+cos(a)*r,r*.13,.18,r*.075,0,a,0,6,5)
 }
 b.ball(0xffc35a,x,h+roof,z,.073,.17,.073)
 if(r>.46){
 b.tube([[x,h+roof,z],[x,h+roof+.64,z]],.024,0xb36545,5,2)
 b.tube([[x,h+roof+.51,z],[x+.35,h+roof+.47,z],[x+.8,h+roof+.55,z]],t=>.145*(1-t*t),0xfa4272,6,6,.32)
 }
 }
 tower(0,0,.93,2.9,1.45,8);tower(.04,-.25,.51,4.05,1.81)
 for(let i of [-1,1]){
 tower(i*.94,-.4,.41,3.15+i*.34,1.32);tower(i*1.42,.13,.39,2.34-i*.17,1.22)
 tower(i*.67,.73,.3,2.47,.9);tower(i*1.96,.55,.29,1.26,1.05)
 }
 tower(.04,1,.58,1.55,.71,8)
 b.ball(0x443659,0,.44,1.52,.24,.56,.12)
 let castleRoot=b.put(scene,distant);castleRoot.position.set(-10.1,1.61,-17);castleRoot.scale.setScalar(.58)
}
castle()
// Cascades on the shelf between the castle and the lake
const falls=new Batch()
for(let i=0;i<16;i++){
 const x=-6.32+i*.136,z=-12.79+.067*cos(3*x),y=height(x,z-.48)
 const stone=mix(0x122739,0x627578,rnd())
 for(let k=0;k<4;k++){
  let r=.163+.07*cos(6*i+k*9)
  falls.ball(stone.clone().multiplyScalar(.57+.28*cos(i+k*8)),x+.047*cos(k*7+i),y-.36-.58*k,z+.11*sin(i*k),r,.49+.06*sin(i),r*1.71,.11,.14*i,.26*cos(i+k*2),6,5)
 }
 if(i%5<2)for(let j=0;j<5;j++){
  let u=x+.026*j,h=y-.041-.056*(1+sin(i*5+j)),d=.82+.19*sin(i*2+j)
  let stream=mix(0x4182ad,0xe5faff,.48+.46*sin(j*7+i))
  falls.tube([[u,h,z],[u,h-.09,z+.24*d],[u-.03,h-.33,z+.59*d],[u-.04,h-.82,z+.68*d],[u+.053*sin(j),h-1,z+.82*d],[u+.096*sin(j),-2.01,z+1.05*d]],t=>(.012+.009*cos(19*t+i+j)+.015*t*t)*d,(a,t)=>stream.clone().multiplyScalar(.82+.26*cos(t*42+i*7)+.17*cos(a)),5,24)
  for(let k=0;k<11;k++){
   let r=range(.009,.048),x=u+range(-.11,.11)
   falls.ball(0xbee6f6,x,h-1+range(-.28,.09),z+.84*d+range(0,.13),r,r*1.27,r,0,0,0,4,2)
  }
 }
}
const spray=shader(`
 float white=step(.48,col.b);
 if(white>.5)p.x+=.015*sin(time*4.3+p.y*11.+p.z*7.);
 float streak=.46+.48*max(0.,dot(n,lightDir))+.24*sin(p.y*15.+p.x*17.+time*6.3);
 tint=air(mix(col*(.57+max(0.,dot(n,lightDir))),col*streak,white),p);`)
spray.side=T.FrontSide
falls.put(scene,spray)
// A flowering bough, modelled down to the sprigs.
function cherry(){
 let b=new Batch()
 function branch(x,y,z,dx,dy,dz,r,k){
 let X=x+dx,Y=y+dy,Z=z+dz
 b.tube([[x,y,z],[x+.42*dx,y+.6*dy,z+.42*dz],[X,Y,Z]],t=>r*(1-.43*t),(a,t)=>mix(0x361f28,0x85503c,.47+.36*cos(5*a+t)),11,7)
 if(k){
 for(let i=-1;i<=1;i++)branch(X,Y,Z,dx*.44+i*.49+range(-.32,.22),dy*.48+range(-.29,.33),dz*.4+range(-.5,.5),r*.57,k-1)
 }else{
 for(let j=0;j<16;j++){
 let a=range(0,tau),s=rnd()*.36,u=range(.023,.067)
 let x=X+cos(a)*s,y=Y+range(-.15,.16),z=Z+sin(a)*s
 let col=choose([0xff81a8,0xffaec4,0xffdacc,0xfff3f5])
 if(x>5.93||y>4.57)continue
 if(j%3===0){
  for(let h=0;h<5;h++)b.ball(col,x+.54*u*sin(h*1.257),y+.54*u*cos(h*1.257),z,u*.44,u*.55,u*.29,0,0,-h*1.257,5,2)
  b.ball(0xffbf53,x,y,z,u*.31,u*.31,u*.31,0,0,0,5,3)
 }else b.ball(col,x,y,z,u*.61,u*.49,u*.45,0,0,0,5,3)
 }
 }
 }
 branch(5.13,.28,-1.76,-.67,1.73,.03,.21,4)
 // Flowering spurs grow along branches, including the inner fork.
 for(let i=0;i<37;i++){
  let v=i/36,X=1.74+3.26*v,Y=3.21+.18*sin(v*4)+.19*sin(v*19),Z=-1.72+.47*cos(v*7)
  let tip=[X+.17*cos(i*7),Y-.16+range(-.19,.15),Z+.11]
  b.tube([[X+.46,Y+.16,Z],[X+.12,Y-.01,Z],tip],t=>.021*(1-.71*t),0x56352e,5,5)
  let c=mix(0xe56188,0xffb9ba,rnd())
  for(let j=0;j<21;j++){
   let a=j*2.4,r=.36*sqrt(rnd()),x=tip[0]+r*cos(a),y=tip[1]+.67*r*sin(a),z=tip[2]+range(-.24,.23)
   let col=mix(c,0xfff0e7,rnd()*.76).multiplyScalar(.69+.42*sin(a)+.46*rnd())
   if(j%2===0||z>Z-.078){
    const r=range(.038,.083)
    for(let k=0;k<5;k++){
     let u=a+k*tau/5
     b.ball(mix(col,0xffe5d4,rnd()*.51),x+.51*r*sin(u),y+.5*r*cos(u),z+.19*r*cos(2*u),
      r*.42,r*.56,r*.31,.41*sin(a),.33*cos(u),-u,5,2)
    }
    b.ball(0xffb451,x,y,z+.32*r,r*.22,r*.21,r*.21,0,0,0,4,2)
   }else b.ball(col,x,y,z,.021,.027,.021,0,0,a,5,3)
  }
 }
 return b.put(scene,distant)
}
const cherryTree=cherry()
