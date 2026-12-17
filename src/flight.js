// Each wing is a closed, bowed volume. Local +Y follows the thorax.
// The three colour channels carry span, chord and wing index for vein shading.
function butterfly(small=false,medium=false){
 let b=new Batch()
 for(let side of [-1,1]){
  for(let fore of [false,true]){
   b.add(rings(small?4:medium?6:10,small?2:medium?5:8,(a,t)=>{
    let u=sin(PI*t)**.61,edge=sin(a),r=u*edge
    let x=t*(fore?1:.79)+.04
    let y=fore?.065+.647*t+r*(.255+.125*t):-.081-.36*t+.33*r
    return [side*x,y,.092*u*cos(a)+.42*t*t+.241*r*r+.094*t*r,C().setRGB(t,.5+.5*edge,fore?1:.5)]
   },side===1))
  }
  if(!small)b.tube([[side*.024,.231,0],[side*.086,.427,.032],[side*.192,.509,.043]],t=>.012+.023*t**12,0x000000,medium?3:5,medium?3:6)
 }
 b.ball(0x000000,0,-.069,.022,.064,.39,.068,0,0,0,small?4:medium?5:6,small?2:medium?3:5)
 if(!small)b.ball(0x000000,0,.236,.025,.092,.089,.089,0,0,0,medium?5:6,medium?3:4)
 return b.geo()
}
const wingMat=shader(`
 float phase=flight.w;
 float flap=sin(phase);
 if(color.b>.1){
 float k=sign(p.x),t=color.r;
 float a=.22+.71*flap+.24*t*(flap+.25);
 n.xz=mat2(cos(a),k*sin(a),-k*sin(a),cos(a))*n.xz;
 float d=abs(p.x)-.04;
 p.x=k*(.04+cos(a)*d-sin(a)*p.z);
 p.z=sin(a)*d+cos(a)*p.z;
 }
 float c=cos(pose.x),s=sin(pose.x);
 n.yz=mat2(c,s,-s,c)*n.yz;p.yz=mat2(c,s,-s,c)*p.yz;
 c=cos(pose.y);s=sin(pose.y);
 n.xz=mat2(c,s,-s,c)*n.xz;p.xz=mat2(c,s,-s,c)*p.xz;
 c=cos(pose.z);s=sin(pose.z);
 n.xy=mat2(c,s,-s,c)*n.xy;p.xy=mat2(c,s,-s,c)*p.xy;
 p=p*pose.w+flight.xyz;
 vec3 N=normalize(n);
 float facing=abs(dot(N,lightDir));
 float sheen=pow(abs(dot(N,normalize(lightDir+normalize(cameraPosition-p)))),8.);
 float edge=1.-abs(dot(N,normalize(cameraPosition-p)));
 tint=pigment.rgb*(.18+1.11*facing+.18*color.r)+sheen*vec3(.83,.58,.37);
 tint+=vec3(.04,.13,.27)*pow(1.-facing,3.);
 tint+=vec3(.12,.19,.25)*edge*edge;
 if(pose.w<.032)tint*=1.54;
 mark=color;
 `,{},'attribute vec4 flight,pose,pigment;varying vec3 mark;',`
 float t=mark.x, h=mark.y;
 float border=max(abs(2.*h-1.),smoothstep(.45,1.,t));
 float vein=abs(sin((h+.14*t*t+.055*sin(h*7.))*18.));
 float band=pow(max(0.,1.-abs(t-.69)*5.),2.);
 vec3 c=mix(tint*.36,tint*1.22,smoothstep(.02,.58,t));
 float ridges=sin(41.*h-5.*t*t);
 c*=.96+.11*ridges/(1.+fwidth(h)*21.);
 c+=band*(.18*tint.bgr+vec3(.09,.055,.013));
 c=mix(c,vec3(.043,.012,.048),.78*(1.-smoothstep(.01,.143,vein))+.18*(1.-t));
 c=mix(c,vec3(.039,.013,.05),smoothstep(.68,.98,border)*.86);
 float dots=length(vec2((t-.825)*6.,sin(17.*h)));
 c=mix(c,vec3(1.53,1.26,.79),1.-smoothstep(.31,.53,dots));
 if(mark.b<.7){
  float eye=length((vec2(t,h)-vec2(.63,.43))*vec2(1.42,1.));
  c=mix(c,vec3(.061,.018,.043),1.-smoothstep(.094,.122,eye));
  c=mix(c,vec3(.31,1.1,1.55),1.-smoothstep(.038,.065,eye));
 }
 if(mark.b<.1)c=vec3(.058,.019,.027);
 gl_FragColor=vec4(c,1.);`)
wingMat.side=T.FrontSide
wingMat.fragmentShader='varying vec3 mark;'+wingMat.fragmentShader
const palette=[0xff518e,0x13baff,0xffa418,0x9545ff,0xffdf26,0x12eabd,0xff6b23,0xfb57fb]
const N=386,smallN=2100,trailN=1860
let flight=[],pose=[],pigment=[],motifs=[]
for(let i=0;i<N+smallN;i++){
 let color=C(choose(palette))
 pigment.push(color.r,color.g,color.b,1)
 flight.push(0,0,0,0);pose.push(0,0,0,0)
 let z=range(.22,2.01),x=lane(z)+range(-.34,.34)
 motifs.push({p:rnd(),a:rnd()*tau,b:rnd(),rate:range(13,23),size:range(.025,.071),start:i<N?V(x,height(x,z)+.2,z):null})
}
const pack=(a,b)=>({flight:flight.slice(4*a,4*b),pose:pose.slice(4*a,4*b),pigment:pigment.slice(4*a,4*b)})
const swarm=instances(butterfly(),pack(0,N),wingMat)
const distantFlock=instances(butterfly(true),pack(N,N+smallN),wingMat)
// The very same wing poses cast the shadows, including the visitor on the hand.
const shadowWings=wingMat.clone()
shadowWings.fragmentShader=`
 #include <packing>
 void main(){gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}`
swarm.customDepthMaterial=shadowWings
swarm.castShadow=true
const companion=V(),fairyLight=new T.PointLight(0xffb756,.087,1.03,1.55)
scene.add(fairyLight)
const sparks=instances(rings(4,2,(a,t)=>[sin(a)*sin(PI*t),t*2-1,cos(a)*sin(PI*t),white]),
 {glint:new Array(trailN*4).fill(0)},shader(`
 p*=glint.w;p+=glint.xyz;
 tint=vec3(6.3,4.3,1.32)*(1.25+.72*sin(time*5.+glint.x*10.));`,{},'attribute vec4 glint;'))
const arrivals=new Float32Array(N),landings=new Float32Array(N)
let turns=0,dress=0,total=89,smallCount=483,path=[],lastTap=-20
function invite(){
 let next=min(N,244+turns*42),adorned=min(102,47+turns*14)
 smallCount=min(smallN,1430+turns*203)
 arrivals.fill(clock.value,total,next)
 landings.fill(clock.value,9+dress,9+adorned)
 total=next;dress=adorned
}
// Two curls, with a low crossing over the flowers and a high return above the crown.
const breeze=new T.CatmullRomCurve3([[-2.41,.39,2.31],[-2.95,.74,1.23],[-3.19,1.58,.73],[-2.63,2.17,.53],[-1.72,2.39,.26],[-.88,2.23,.21],[-.24,1.76,.38],[.04,1.16,.44],[.48,.97,.82]].map(p=>V(...p)))
const route=new T.CatmullRomCurve3([[.43,.68,.96],[-.59,1.59,.76],[-1.4,2.26,.48],[-2.59,2.27,.33],[-3.17,1.46,.86],[-2.56,.96,1.24],[-1.69,1.21,.63],[-.67,1.89,-.22],[.14,2.52,.07],[1.39,2.88,.07],[2.66,2.61,-.05],[3.17,2.07,.18],[2.71,1.39,.52],[1.74,.92,.97],[.88,.36,1.42]].map(p=>V(...p)))
// Twelve already collected visitors perch on the outward roll of specific
// petals. Column order is panel, height along panel, wing scale and body roll.
const perches=[
 [0,.46,.169,-.44],[-3,.41,.137,.52],[3,.19,.151,.38],
 [-1,.29,.156,.31],[1,.11,.162,-.34],[2,.64,.143,-.59],
 [-4,.27,.126,-.43],[4,.535,.131,.58],[-2,.68,.129,.47],
 [2,.36,.123,.28],[-2,.136,.135,-.46],[5,.12,.141,-.23]
].map(([panel,height,size,roll],i)=>{
 const arc=PI*.5+.45*cos(i*4)
 // Take the mean slope over the footprint, not one tiny embroidery ridge.
 const point=V(),lo=V(),hi=V()
 const angle=organza(panel,arc,height,point)
 organza(panel,arc,height-.06,lo)
 organza(panel,arc,height+.06,hi)
 const slope=(lo.x-hi.x)*sin(angle)+(lo.z-hi.z)*cos(angle)
 const tilt=-.25-.58*clamp(Math.atan2(slope,hi.y-lo.y))
 return {angle,point,size,roll,tilt}
})
// The front wing rim should remain visible against bright, translucent silk.
// Only the perched indices use the stronger veins and cooler reflected light.
function perchedWings(start){
 const m=wingMat.clone()
 m.uniforms=wingMat.uniforms
 m.vertexShader='varying float resting;\n'+m.vertexShader.replace('mark=color;',`
  mark=color;
  int id=gl_InstanceID-${start};
  resting=id>=0&&id<${perches.length}?1.:0.;
  if(resting>.5){
   int hue=id==3?2:id==8?0:id%3;
   vec3 dye=hue==0?vec3(.009,.31,1.):hue==1?vec3(.57,.045,.94):vec3(1.3,.265,.013);
   tint=dye*(.58+.46*facing+.52*color.r)+vec3(.3,.18,.12)*sheen;
  }`)
 m.fragmentShader='varying float resting;\n'+m.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
  if(resting>.5 && mark.b>.1){
   float rim=smoothstep(.54,.81,border);
   c=mix(c,vec3(.013,.003,.021),max(.92*rim,.58*(1.-smoothstep(.02,.21,vein))));
   c=mix(c,vec3(1.6,1.22,.76),1.-smoothstep(.23,.43,dots));
  }
  gl_FragColor=vec4(c,1.);`)
 return m
}
const hillWings=perchedWings(9)
function landingSite(q,i,m,t){
 // Keep the same points on the garment through the turn towards the tree.
 const large=perches[i],angle=large?large.angle:tau*((i*.754877666%1)-.5)
 if(large)q.copy(large.point)
 else q.set(...clothAt(angle,.08+.84*((i*.369+.092*m.p)%1),.025+.043*m.b))
 // Evaluate deformSilk in local coordinates, before rotation or scaling.
 const {x,y,z}=q,v=smooth((x-.11)/1.24)*.46+.22*(1-smooth((y-.1)/.9))
 const gust=exp(-max(0,t-wind.value.z)*.77)
 q.y+=v*(.077*sin(t*2.77-x*5+z*4)+.116*gust)
 q.z+=v*.081*sin(t*2.2-x*4+y*5)
 q.x+=v*.088*(sin(t*1.75-x*2)+gust)
 return angle
}
function fly(t){
 swarm.material=dress?hillWings:wingMat
 const dt=t-wind.value.z
 fairyLight.position.copy(companion).add(V(-.048,.032,.121))
 fairyLight.intensity=.061+.029*sin(t*4.3)+.16*exp(-dt*1.65)
 const active=turns>0
 let place=V(),line=V(),q=V()
 const update=(a,i,x,y,z,w)=>a.setXYZW(i,x,y,z,w)
 let f=swarm.geometry.attributes,s=sparks.geometry.attributes
 let drag=dt<3.2&&path.length>1?new T.CatmullRomCurve3(path):null
 swarm.geometry.instanceCount=total
 // Keep the busiest part of the arc above the fawn's eyes at both camera distances.
 function liftArc(){
  const x=place.x+.27-.14*place.z,y=place.y-1.025-.15*place.z
  place.y+=.38*exp(-7*x*x-6*y*y)
 }
 function flow(u,i,scatter,phase){
  let r=scatter*(.88+.26*sin(13*u+2*t))
  ;(active?route:breeze).getPointAt(u,place)
  place.x+=sin(phase+u*42)*r*.81+.097*sin(t+10*u)
  place.y+=cos(phase+u*42)*r+.099*sin(t*1.51+19*u)
  place.z+=sin(phase+u*42)*r+.24*cos(t+9*u)
  if(drag){
   let h=(motifs[i%motifs.length].p+dt*.57)%1
   drag.getPointAt(h,line)
   line.x+=cos(phase)*scatter;line.y+=sin(phase)*scatter;line.z+=sin(phase+1.)*scatter
   place.lerp(line,(1-smooth((dt-1.04)/2.1))*(i%4===0?0:.98))
  }
 }
 distantFlock.geometry.instanceCount=smallCount
 for(let i=0;i<total+smallCount;i++){
  let tiny=i>=total,index=tiny?i-total:i
  f=tiny?distantFlock.geometry.attributes:swarm.geometry.attributes
  const m=motifs[tiny?N+index:i],phase=m.a+t*m.rate,u=(m.p+t*(.049+.021*m.b))%1
  flow(u,i,tiny?.031+.448*m.b**3.22:.066+.42*m.b,m.a+t*1.88)
  let size=m.size*(active?1.1:1)*(.35+.65*smooth(min(u,1-u)*9))
  let roll=.75*sin(m.a+t*1.4)-.38,tilt=.52*sin(m.a+1.7*t)
  if(active&&u>.47&&u<.78)size*=.96+.22*m.b
  if(tiny){
   size=(.018+.021*m.b*m.b)*(.26+.74*smooth(min(u,1-u)*12))
   place.z-=.41*m.b
   if(active)size*=smooth((t-spring.value)*1.23)
  }
  if(i<9){
   const a=i*2.4+t*.36
   place.set(-1.17+1.3*sin(a),1.52+.81*cos(a)+.12*sin(4*t+a),.85+.78*cos(a*2))
   size=.084+.026*sin(i*17);roll=.69*cos(a*2)
  }
  if(i===1){
   place.copy(fawnMuzzle).add(V(.123+.079*sin(t*1.8),.071+.066*cos(t*2.4),.086))
   size=.067;roll=.36;tilt=-.21
  }
  if(i===0){place.copy(companion);size=.133;roll=-.38;tilt=-.26}
  if(i>=9&&i<9+dress){
   const n=i-9,large=perches[n],a=landingSite(q,n,m,t)
   q.add(princess.position)
   place.lerp(q,smooth((t-landings[i]-m.b*.46)*.64))
   size=large?large.size:.044+.044*m.b
   roll=large?large.roll:a*.38+.76*sin(m.a)
   tilt=large?large.tilt:-.5+.17*cos(m.a)
   update(f.flight,index,place.x,place.y,place.z,large?.012+.19*sin(t*2+i):.42+.35*sin(t*3+i))
   update(f.pose,index,tilt,-a*(large?.74:1),roll,size)
   continue
  }else if(!tiny&&i>=89&&t-arrivals[i]<2.6){
   let lift=smooth((t-arrivals[i]-m.b*.43)*.83)
   place.lerp(m.start,1-lift);size*=lift
  }
  if(i>=9+dress)liftArc()
  if((i<9&&i>1||i>=9+dress)&&place.z>.06){
   let d=(place.x-1.)**2+(place.y-2.1)**2
   size*=smooth((d-.105)*13)
  }
  update(f.flight,index,place.x,place.y,place.z,i===0?.13+.36*sin(t*5.):phase)
  update(f.pose,index,tilt,i===0?-.29:.61*sin(t*1.26+m.a),roll,size)
 }
 for(let i=0;i<trailN;i++){
  let a=i*1.217,m=motifs[i%N],u=(i*.61803+t*.073)%1,r=.002+.006*m.b**3
  if(i<(active?1360:680)){
   flow(u,i,.041+.32*m.b*m.b,a+t*2.4)
  }else if(i>=1580){
   let z=2.56-((u*3+t*1.14)%3),x=lane(z)+.38*sin(a)
   place.set(x,height(x,z)+.21+.11*cos(a)+.034*sin(t*4.+z),z)
   r*=1.01
  }else{
   place.set(3.57*sin(a),.24+((m.b*4+.25*t) % 2.8),1.7*cos(1.7*a))
   r*=.81
  }
  liftArc()
  if((place.x-1.)**2+(place.y-2.1)**2<.24)r=0
  update(s.glint,i,place.x,place.y,place.z,r*(.85+.51*cos(a+4*t)))
 }
 for(let m of [swarm,distantFlock]){
  const a=m.geometry.attributes
  a.flight.needsUpdate=a.pose.needsUpdate=true
 }
 s.glint.needsUpdate=true
}
