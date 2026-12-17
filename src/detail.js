// When even submission of two consecutive frames stalls for hundreds of
// milliseconds, simplify the cross sections. Preserve the full vertex buffers
// for morphs, normals, skinning, contacts and the second shape of the dress.
let economical=false,slowFrames=0
function lighter(g){
 if(!g.index||g.simplified)return
 const spans=g.spans
 if(!spans)return
 g.simplified=true
 const ix=[]
 for(const [offset,n,l,flip,poles] of spans){
  const count=max(3,Math.round(n*(n>=8?.51:.59)))
  const steps=l<5?(l===3&&poles===3?2:l):max(3,Math.round(l*.55))
  for(let k=0;k<steps;k++){
   const u=offset+n*Math.round(k*l/steps),v=offset+n*Math.round((k+1)*l/steps)
   for(let i=0;i<count;i++){
    const a=Math.round(i*n/count),b=Math.round((i+1)*n/count)%n
    if(k||!(poles&1)){
     if(flip)ix.push(u+a,v+a,u+b)
     else ix.push(u+a,u+b,v+a)
    }
    if(k<steps-1||!(poles&2)){
     if(flip)ix.push(u+b,v+a,v+b)
     else ix.push(u+b,v+b,v+a)
    }
   }
  }
 }
 // Some tiny flowers and eyes already have very few faces.
 if(ix.length<g.index.count*.88)g.setIndex(ix)
}
function lightenTree(root){
 root.traverse(m=>{
  if(!m.isMesh)return
  if(m.userData.fuzz)m.visible=false
  if(m.material!==grassMat)lighter(m.geometry)
 })
}
function watchLoad(start){
 if(economical||aerial||orchard)return
 slowFrames=Date.now()-start>760?slowFrames+1:0
 if(slowFrames<2)return
 economical=true
 lightenTree(scene)
 // The meadow retains each tuft and each flower position.
 for(const m of scene.children)if(m.material===grassMat){
  const g=m.geometry
  g.setDrawRange(0,g.index.count/2)
 }
 const medium=butterfly(false,true)
 lighter(medium)
 swarm.geometry.index=medium.index
 Object.assign(swarm.geometry.attributes,medium.attributes)
 sun.shadow.mapSize.set(512,512)
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 resize()
}
