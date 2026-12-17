function height(x,z){
 const sq=x=>x*x, hill=(a,b,w,d)=>Math.exp(-sq((x-a)/w)-sq((z-b)/d))
 const k=Math.max(0,Math.min(1,(-z-1)/9))
 return .055*Math.sin(1.5*x+z*.72)+.07*Math.sin(1.2*z-x*.4)+.22*Math.cos(x*1.4+1.7)*Math.min(1,Math.abs(z)*.4)
 +.52*hill(4,-1,1.9,3)+.44*hill(-4,-1,2,3)-k*k*(3-2*k)*3.3
 +1.69*hill(-5.37,-14.18,1.97,2.26)/(1+Math.exp((z+12.77)*12))
 +4.93*hill(-10.5,-17,6.3,6.3)+4.45*hill(11,-12,6.4,6)+2.1*hill(-5,-8,4,2.8)+1.8*hill(1,-24,9,4)+k*.19*(Math.cos(2*x+z)+Math.sin(x+z*1.4))
}
