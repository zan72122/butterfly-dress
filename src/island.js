// The same relief drives the island meshes and the offline horizon scan.
function islandHeight(x,z){
 const r=Math.hypot(x,z)
 return .084-.109*r*r+.036*Math.sin(8*x+3*z)*Math.cos(9*z)
   +.13*Math.exp(-19*((x-.35)**2+(z+.26)**2))+.014*Math.sin(26*z+7*x)*Math.cos(19*x)
   -Math.min(1,Math.max(0,r-.92)**2*12)
}
