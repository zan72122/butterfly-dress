// In garden units. The same fluted hillside is sampled by the C++ horizon scan.
function orchardHeight(x,z){
 const r=Math.hypot(x,z),a=Math.atan2(x,z)
 const root=Math.exp(-r*r*.36)*(.53+.14*Math.cos(9*a-r))
 const brook=.38*Math.exp(-((x-3.77)**2+(z+1.44)**2)*.51)
 return .09+root-.29*(r/6)**6-brook+.049*Math.sin(3*x+z)*Math.cos(4*z-x)+.032*Math.sin(7*z+x)*Math.sin(9*x)
}
