// Integrate visible sky and diffuse first bounce along the terrain horizon.
#include <cmath>
#include <cstdio>
#include <algorithm>
#include <chrono>
using namespace std;
constexpr int N=384;
float h[N][N];
int main(int argc,char**argv){
 const bool island=argc>1;
 const bool garden=island&&argv[1][0]=='g';
 const double scale=garden?N/14.:island?N/2.4:8;
 if(fread(h,4,N*N,stdin)!=N*N)return 1;
 auto t=chrono::steady_clock::now(); double occ=0,maxOcc=0;int shaded=0;
 for(int y=0;y<N;y++)for(int x=0;x<N;x++){
  double ao=0,gi=0;
  for(int i=0;i<24;i++){
   double a=i*6.283185307/24,dx=cos(a),dy=sin(a),s=0,b=0;
   for(double r=1.5;r<88;r*=1.33){
    int u=round(x+r*dx),v=round(y+r*dy);
    if(min(u,v)<1||max(u,v)>=N-1)break;
    double slope=(h[v][u]-h[y][x])*scale/r;
    if(slope>s){
     s=slope;
     double nx=.5*scale*(h[v][u-1]-h[v][u+1]),nz=.5*scale*(h[v-1][u]-h[v+1][u]);
     b=max(0.,(.79-.51*nx-.33*nz)/sqrt(1+nx*nx+nz*nz));
    }
   }
   double weight=s*s/(1+s*s)/24;
   ao+=weight;gi+=weight*b;
  }
  putchar(round(255*(1-ao))); putchar(round(255*gi));
  occ+=ao;maxOcc=max(maxOcc,ao);
  if(island)continue;
  // Higher spatial frequency near the camera. B and A cover a 12 x 12 patch.
  double X=x/32.-6,Z=y/32.-6;
  auto ellipse=[&](double x0,double z0,double w,double d){
   double u=(X-x0)*w,v=(Z-z0)*d;
   return exp(-u*u-v*v);
  };
  double cover=ellipse(1.31,.24,1.1,1.72)+.94*ellipse(2.18,.57,1.12,2.16)+.69*ellipse(-.58,-.44,2.15,4.6)
    +ellipse(-.09,.55,3.5,5.)+ellipse(-.91,.42,4.,6.);
  double vis=max(.14,exp(-2.65*cover));
  // Three scales of broken canopy light on the meadow and a sunlit wind lane.
  double lane=X+1.88-.74*sin(Z*2.73-1.53);
  double field=.89*sin(X*1.4+Z*.7+cos(Z*2.))+.76*sin(Z*2.4+sin(X*1.8))
    +.51*sin(7*X+2*Z+sin(6*Z))*cos(3*Z-X)+.27*cos(25*X+13*Z+2*sin(9*X))
    +.69*exp(-lane*lane*1.57);
  field=clamp(field,-1.95,2.);
  putchar(round(255*vis));putchar(round(255*(.5+.25*field)));
  shaded+=vis<.5;
 }
 if(!island)fprintf(stderr,"Contact texels below half light: %d/%d\n",shaded,N*N);
 fprintf(stderr,"%s AO+GI %.1f ms, mean occlusion %.4f, max %.4f\n",garden?"Cherry":island?"Island":"Terrain",chrono::duration<double,milli>(chrono::steady_clock::now()-t).count(),occ/N/N,maxOcc);
}
