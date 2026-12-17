// Tests the generated page's JS, geometry, materials, GLSL and input handlers on
// llvmpipe. No server, browser window or network APIs needed.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import vm from 'node:vm'
const tmp=process.env.MESA_BUILD||fs.mkdtempSync('/tmp/hill-')
if(!process.env.MESA_BUILD)execFileSync('bash',['scripts/mesa.sh',tmp],{stdio:'inherit'})
const native=createRequire(import.meta.url)(tmp+'/mesa.node')
const constants=Object.fromEntries(fs.readFileSync(tmp+'/const.txt','utf8').trim().split('\n').map(x=>{let [key,val]=x.split(' ');return [key,+val]}))
if(!process.env.MESA_BUILD){fs.unlinkSync(tmp+'/mesa.node');fs.unlinkSync(tmp+'/const.txt');fs.rmdirSync(tmp)}
const noop=()=>{},int=new Int32Array(8)
let target=0
function glCall(name,...a){
 a=a.map(v=>v?.handle??v);const id=a[0],s=name[0].toUpperCase()+name.slice(1)
 if(/^create(Buffer|Texture|Framebuffer|Renderbuffer|VertexArray)$/.test(name)){native('Gen'+s.slice(6)+'s',1,int);return {handle:int[0]}}
 if(/^delete(Buffer|Texture|Framebuffer|Renderbuffer|VertexArray)$/.test(name)){native('Delete'+s.slice(6)+'s',1,Int32Array.of(id));return}
 if(name==='clearDepth')return native('ClearDepthf',id)
 if(name==='getContextAttributes')return {alpha:false,depth:true,stencil:false,antialias:false}
 if(name==='getExtension')return ['EXT_color_buffer_float','OES_texture_float_linear'].includes(id)?{}:null
 if(name==='getShaderPrecisionFormat')return {precision:23,rangeMin:127,rangeMax:127}
 if(name==='getParameter'){
  if(id===constants.VERSION)return 'WebGL 2.0'
  if(id===constants.SHADING_LANGUAGE_VERSION)return 'WebGL GLSL ES 3.00'
  native('GetIntegerv',id,int)
  return id===constants.VIEWPORT||id===constants.SCISSOR_BOX?int.slice(0,4):int[0]
 }
 if(name==='getProgramParameter'||name==='getShaderParameter'){native(s.replace('Parameter','iv'),...a,int);return int[0]}
 if(name==='getActiveUniform'||name==='getActiveAttrib'){
  const b=Buffer.alloc(512),t=new Int32Array(1)
  native(s,...a,512,null,int,t,b);return {name:b.toString().split('\0')[0],size:int[0],type:t[0]}
 }
 if(name.endsWith('InfoLog')){const b=Buffer.alloc(32768);native(s,id,b.length,null,b);return b.toString().split('\0')[0]}
 if(name==='bufferData')return native(s,id,a[1].byteLength||a[1],typeof a[1]==='number'?null:a[1],a[2])
 if(name==='bufferSubData')return native(s,id,a[1],a[2].byteLength,a[2])
 if(name==="pixelStorei"&&(!id||id>=0x9240))return
 if(name==='bindFramebuffer'&&!a[1])a[1]=target.handle
 if(name==='drawBuffers')return native(s,id.length,Uint32Array.from(id,v=>v===constants.BACK?constants.COLOR_ATTACHMENT0:v))
 if(/^uniform.*v$/.test(name)){
  const n=+name.match(/\d/)[0],m=a.length===3,b=a.at(-1),v=name.endsWith('iv')?Int32Array.from(b):Float32Array.from(b)
  return m?native(s,id,b.length/n/n,false,v):native(s,id,b.length/n,v)
 }
 return native(s,...a)
}
class WebGL2RenderingContext{}
const gl=new Proxy(Object.assign(new WebGL2RenderingContext(),constants),{get(o,k){
 if(k in o)return o[k]
 if(k===k.toUpperCase())return undefined
 return (...a)=>{let prof=process.env.PROFILE&&now>0&&k.startsWith("draw")&&k!=="drawBuffers",ts=prof?real.now():0;let r=glCall(k,...a);if(prof){native("Finish");console.log(k,a,real.now()-ts)}if(k==='compileShader'){const log=glCall('getShaderInfoLog',a[0]);if(log)console.log('shader',log);if(!glCall('getShaderParameter',a[0],constants.COMPILE_STATUS))throw Error(log)}if(process.env.GLDEBUG){const err=native('GetError');if(err)console.log('glerr',err,k,String(a[0]))}return r}
}})
const listeners={}
const addEventListener=(name,f)=>{(listeners[name]??=[]).push(f)}
const canvas={width:1280,height:720,style:{},getContext:()=>gl,addEventListener,setAttribute:noop,removeEventListener:noop,setPointerCapture:noop}
gl.canvas=canvas
let frame,now=0
Object.assign(globalThis,{window:globalThis,self:globalThis,WebGL2RenderingContext,innerWidth:1280,innerHeight:720,devicePixelRatio:1,
 addEventListener,requestAnimationFrame:f=>{frame=f},cancelAnimationFrame:noop,
 document:{body:{append:noop},createElementNS:()=>canvas,createElement:()=>canvas},errors:0})
const start=performance.now()
function resize(width,height){
 Object.assign(globalThis,{innerWidth:width,innerHeight:height})
 gl.drawingBufferWidth=width;gl.drawingBufferHeight=height
 target=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,target)
 for(let [slot,format] of [[gl.COLOR_ATTACHMENT0,gl.RGBA8],[gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24]]){
 const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r)
 gl.renderbufferStorage(gl.RENDERBUFFER,format,width,height)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,slot,gl.RENDERBUFFER,r)
 }
 gl.viewport(0,0,width,height)
 for(let f of listeners.resize||[])f()
}
resize(1280,720)
const real=performance
function tick(dt){
 now+=dt
 let t=real.now()
 frame?.(now);gl.finish()
 let err=gl.getError();if(err)throw Error('GL error '+err)
 return +(real.now()-t).toFixed(2)
}
export function createPage(){
 return {
 on:noop,
 pointer(name,x,y){
  for(let fn of listeners[name]||[])fn({clientX:x,clientY:y,pointerId:1})
 },
 goto(file){
 globalThis.performance={now:()=>now}
 const code=fs.readFileSync(new URL(file),'utf8').split('<script type="module">')[1].split('</script>')[0]
 vm.runInThisContext(code,{filename:'dist/index.html'})
 console.log('load',real.now()-start)
 },
 waitForFunction(f){if(!f())throw Error('no __dress')},
 evaluate:f=>f(),
 setViewportSize({width,height}){resize(width,height)},
 async waitForTimeout(ms){
 let end=real.now()+ms
 if(ms>=60000){
  let prev=real.now()
  while(real.now()<end){let t=real.now();tick(t-prev);prev=t}
  tick(real.now()-prev)
 }
 else tick(ms)
 },
 screenshot({path}){
 console.log('draw ms',tick(100))
 const data=Buffer.alloc(innerWidth*innerHeight*4)
 gl.readPixels(0,0,innerWidth,innerHeight,gl.RGBA,gl.UNSIGNED_BYTE,data)
 fs.writeFileSync(tmp+'-raw',data);execFileSync('gm',['convert','-size',innerWidth+'x'+innerHeight,'-depth','8','rgba:'+tmp+'-raw','-flip','-quality','95',path],{stdio:'inherit'});fs.unlinkSync(tmp+'-raw')
 },
 tick
 }
}
