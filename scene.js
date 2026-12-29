// The live background: a liquid chrome object in a moving gradient.
// Shapes: 0 heart, 1 ring of marks, 2 five discs, 3 twelve spheres, 4 knot, 5 five CDs.
// Opening a page floods the screen with chrome, swaps the page behind it, then the flood
// breaks into that page's objects, which follow the matching HTML elements around.
const SCENE = (() => {
  // Two passes: a tiny first one finds where the metal is, so the sharp second one only works there.
  // The second takes up to four samples per pixel (AA) and lets the metal reflect itself (RF).
  const FRAG = `precision highp float;
uniform float K; uniform sampler2D PREP;
uniform vec2 R; uniform float T,M,BEAT,TURN,DRIFT,INTRO; uniform int A,B;
uniform vec3 P[8]; uniform vec3 O; uniform vec4 L; uniform vec2 MO; uniform float E[9]; uniform float UP[8]; uniform int AA,LIM; uniform float RF,BL; uniform vec4 V[12]; uniform vec4 CORE; uniform float W[5]; uniform float FL,PG,KB; uniform int BIG; uniform float SPN,SV,NS; uniform vec3 S[18]; uniform vec3 C[18]; uniform vec3 VC[12]; uniform float TINT;
out vec4 o;
mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 q=p-a,d=b-a;float h=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*h)-mix(ra,rb,h);}
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/length(p/(r*r));}
// A long blade that leaves the heart and sweeps away in one curve.
float blade(vec3 p,float a,float len,float bend,float z){len*=BL;
  p.xy=r2(a)*p.xy;float h=clamp(p.x,0.,len),k=h/len;
  p.y-=bend*h*h+.05*k*sin(T*.5+a*3.);p.z-=z*h*h;
  float w=mix(.15,.002,pow(k,.55));vec3 q=vec3(p.x-h,p.y,p.z*1.9);
  return (length(q)-w)*.42;}
float line(float x,float w){return exp(-x*x/(w*w));}
float heart(vec3 p){
  p.xy=r2(-.16)*p.xy;p/=1.+.05*BEAT;
  float d=ell(p-vec3(-.03,-.02,0.),vec3(.66,.6,.54));
  d=smin(d,length(p-vec3(.13,-.42,.05))-.41,.4);
  d=smin(d,length(p-vec3(.25,-.76,.1))-.17,.42);
  d=smin(d,ell(p-vec3(-.55,.36,.04),vec3(.27,.34,.3)),.12);
  d=smin(d,ell(p-vec3(.5,.38,-.1),vec3(.25,.25,.28)),.12);
  // coronary arteries, raised on the front
  float y=p.y;float c=line(p.x-(-.02+.3*(.3-y)+.05*sin(y*7.)),.035)*smoothstep(-.9,-.6,y);
  c=max(c,line(p.x-.36+.35*(y+.1)*(y+.1)*2.-.04*sin(y*9.),.028)*smoothstep(-.55,-.3,y)*smoothstep(.35,.15,y));
  c=max(c,line(y+.12+.45*p.x+.04*sin(p.x*13.),.028)*smoothstep(.05,-.1,p.x));
  c=max(c,line(y+.42+.5*p.x+.03*sin(p.x*11.),.025)*smoothstep(.18,.05,p.x));
  d-=.036*c*smoothstep(.0,.25,p.z)*smoothstep(.42,.25,y);
  // great vessels
  vec3 q=p-vec3(.2,.92,-.06);float ar=q.y>0.?length(vec2(length(q.xy)-.3,q.z))-.155:length(vec3(abs(q.x)-.3,q.y,q.z))-.155;
  float v=min(ar,cap(p,vec3(-.1,.4,0.),vec3(-.1,.92,-.06),.18,.155));
  v=min(v,cap(p,vec3(.5,.92,-.06),vec3(.55,.25,-.4),.155,.12));
  for(int i=0;i<3;i++){float f=float(i);v=smin(v,cap(p,vec3(-.02+.2*f,1.17-.04*abs(f-1.),-.06),vec3(-.1+.27*f,1.5,-.12),.075,.055),.08);}
  d=smin(d,v,.12);
  d=smin(d,cap(p,vec3(.2,.32,.3),vec3(-.18,.86,.24),.18,.13),.1);
  d=smin(d,cap(p,vec3(-.58,.4,-.06),vec3(-.52,1.2,-.14),.13,.11),.1);
  float t=blade(p-vec3(.45,.3,-.1),-.1,3.6,.13,.05);
  t=min(t,blade(p-vec3(-.5,.3,-.1),-3.0,3.6,-.12,.04));
  t=min(t,blade(p-vec3(.35,-.05,-.1),.5,3.,-.16,.08));
  t=min(t,blade(p-vec3(-.4,-.05,-.1),2.62,2.9,.17,.07));
  return smin(d,t,.2)*.88;}
float ring(vec3 p){
  p.xz=r2(.35*sin(T*.21))*p.xz;p.yz=r2(-.55)*p.yz;
  float r=length(p.xy),a=atan(p.x,p.y);if(a<0.)a+=6.28318;
  int s=0;float g=9.;
  for(int i=0;i<8;i++){if(a>=E[i])s=i;float x=abs(a-E[i]);x=min(x,6.28318-x);g=min(g,x);}
  float on=UP[s];
  vec2 q=abs(vec2(r-1.03-.1*on,p.z))-vec2(.1+.03*on,.2+.12*on);
  float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.05;
  return max(d,.03-g*r)*.72;}
float discs(vec3 p){
  p.xy=r2(.42)*p.xy;p.yz=r2(.42+.1*sin(T*.3))*p.yz;float d=9.;
  for(int i=0;i<5;i++){float f=float(i)-2.;vec3 q=p;q.y-=f*.43;q.xy=r2(.13*sin(T*.5+f*1.1))*q.xy;
    float r=length(q.xz),R0=.98-.09*abs(f);vec2 w=abs(vec2(r-R0*.62,q.y))-vec2(R0*.38,.035+.05*smoothstep(R0,.3,r));
    d=min(d,length(max(w,0.))+min(max(w.x,w.y),0.)-.035);}
  return d*.8;}
float balls(vec3 p){float d=9.;if(CORE.w>.02)d=length(p-CORE.xyz)-CORE.w;
  for(int i=0;i<12;i++)if(V[i].w>.004)d=smin(d,length(p-V[i].xyz)-V[i].w,KB);
  return d*.9;}
// Slices of the big disc: x = pointed at, y = lit, z = filtered out.
vec3 onDisc(vec3 p){vec3 q=p-V[BIG].xyz;q.xz=r2(W[BIG])*q.xz;q.yz=r2(.2)*q.yz;return q;}
float track(vec2 q,out int id){float a=fract((atan(q.y,q.x)-SPN)/6.28318+2.)*NS;id=int(a);if(id>17)id=17;return a-floor(a);}
float cds(vec3 p){float d=9.;
  for(int i=0;i<5;i++){float R0=V[i].w;if(R0<.01)continue;vec3 q=p-V[i].xyz;float far=length(q)-R0*1.12;
    if(far>.3){d=min(d,far);continue;}
    q.xz=r2(W[i])*q.xz;q.yz=r2(.2)*q.yz;float r=length(q.xy),k=r/R0;
    float up=0.;if(i==BIG&&SV>.01&&k>.4){int id;float f=track(q.xy,id);up=S[id].x*SV*.075*smoothstep(0.,.1,f)*smoothstep(1.,.9,f)*smoothstep(.43,.52,k);}
    vec2 w=abs(vec2(r-R0*.6-up*R0*.5,q.z))-vec2(R0*(.39+up*.5),R0*(.012+.075*(1.-k)+.018*smoothstep(.05,.0,abs(k-.42))+up));
    d=min(d,(length(max(w,0.))+min(max(w.x,w.y),0.)-R0*.012)*.72);}
  return d;}
// Two linked rings. Each is a flat band with rounded edges with a half turn in it, so light keeps sliding along.
float band(vec3 p,float ph){float a=atan(p.y,p.x);vec2 q=vec2(length(p.xy)-.76,p.z);q=r2(a*.5+ph)*q;
  vec2 w=abs(q)-vec2(.17,.025);return length(max(w,0.))+min(max(w.x,w.y),0.)-.055;}
float knot(vec3 p){p.xy=r2(.5)*p.xy;p.xz=r2(.3*sin(T*.23))*p.xz;p.yz=r2(.62+T*.11)*p.yz;
  vec3 b=p-vec3(.41,0.,0.);return min(band(p+vec3(.41,0.,0.),T*.32),band(b.xzy,-T*.27))*.8;}
float shape(int k,vec3 p){return k==0?heart(p):k==1?ring(p):k==2?discs(p):k==3?balls(p):k==4?knot(p):cds(p);}
vec3 turn(vec3 p){p.xz=r2(TURN+MO.x*.35*(1.-PG))*p.xz;p.yz=r2(MO.y*.25*(1.-PG))*p.yz;return p;}
// Anodised metal: keep the light and dark of the chrome, swap in a colour, leave the hottest highlights white.
vec3 dye(vec3 c,vec3 k){float lu=dot(c,vec3(.36));k=k*k*(1.35-.35*k);return mix(k*(.13+2.2*lu),vec3(1.),smoothstep(.62,1.1,lu)*.85);}
float map(vec3 p){
  vec3 p0=p;p=turn(p);
  float d=shape(A,p);if(M>.001)d=mix(d,shape(B,p),M);
  float w=M*(1.-M)*4.+(1.-INTRO);
  if(w>.01){d=mix(d,(length(p*vec3(1.,.92+.1*sin(T*.8),1.))-.86)*.8,min(w,1.)*.9);d+=w*.055*sin(p.x*5.+T*2.)*sin(p.y*4.6-T*1.6)*sin(p.z*5.+T);d*=.8;}
  if(FL>.001){float a=FL*FL;float f=length(p0-vec3(0.,0.,-1.4*a))-3.6*FL*mix(.6,1.,FL);
    f+=.075*FL*(sin(p0.x*2.3+T*1.7)*sin(p0.y*2.7-T*1.3)+.6*sin(p0.x*4.1-p0.y*3.3+T*2.1));d=smin(d,f*.85,.32*min(1.,FL*3.));}
  return d;}
vec3 ramp(float s){
  float X[8]=float[8](-.5,-.16,-.06,0.,.11,.26,.5,.85);
  vec3 c=P[0];for(int i=0;i<7;i++)c=mix(c,P[i+1],smoothstep(X[i],X[i+1],s));
  return mix(c,P[0],smoothstep(.8,1.45,s));}
vec3 sky(vec2 u){
  vec2 q=r2(-.62+.2*sin(DRIFT*.9))*u;
  float c=.3*sin(q.x*1.15+T*.13+DRIFT)+.13*sin(q.x*2.6-T*.17+DRIFT*1.7);
  float s=(q.y-c)*.8+.05+.13*sin(q.x*.8+q.y*1.9+T*.1);
  return ramp(s);}
vec3 env(vec3 d){
  float y=d.y*.75+.2*sin(d.x*2.3+T*.16)+.15*sin(d.z*2.9-T*.12);
  float s=abs(fract(y*.62+.16)*2.-1.)*1.75-.62;
  vec3 c=ramp(s)*1.15;
  c+=vec3(1.)*smoothstep(.78,.97,dot(d,normalize(vec3(-.5,.75,.55))))*1.3;
  c+=mix(P[4],vec3(1.),.6)*smoothstep(.07,.0,abs(d.x-.42-.1*d.y))*smoothstep(-.3,.5,d.y)*.9;
  c*=mix(.3,1.,smoothstep(-.12,.1,abs(d.y+.13)));
  return c;}
#ifdef PRE
void main(){
  vec2 u=((floor(gl_FragCoord.xy)+.5)*K*2.-R)/R.y,w=(u-O.xy)/O.z;
  vec3 ro=vec3(0.,0.,5.),rd=normalize(vec3(w,-3.6));float cone=K*2./(R.y*O.z*3.6),t=2.6,near=9.,hit=1.;
  for(int i=0;i<LIM/4;i++){float d=map(ro+rd*t);near=min(near,d);if(d<cone*t*1.05)break;t+=max((d-cone*t)/(1.+cone),.002);if(t>7.6){hit=0.;break;}}
  float q=clamp((t-2.6)/5.,0.,1.)*255.;o=vec4(floor(q)/255.,fract(q),exp(-max(near,0.)*7.),hit);}
#else
// Colour of the metal at p, once the loop in main() has found its normal, its shade and what it reflects.
vec3 metal(vec3 rd,vec3 p,vec3 n,vec3 r,float ao,float self,vec3 there){
  float fr=pow(1.-max(dot(n,-rd),0.),4.);
  r.xz=r2(MO.x*.5)*r.xz;vec3 c=mix(env(r),there*.8,self);c=mix(c*.82,c*1.1+P[4]*.12,fr);c*=mix(.22,1.,ao);
  c=c*c*(3.-2.*min(c,1.))*.55+c*.5;
  if(TINT>.01){vec3 pp=turn(p),tc=vec3(.02);float tw=.02,cw=0.;for(int i=0;i<12;i++)if(V[i].w>.004){float w=exp(-max(length(pp-V[i].xyz)-V[i].w,0.)*16.);tc+=VC[i]*w;tw+=w;}
    if(CORE.w>.02)cw=exp(-max(length(pp-CORE.xyz)-CORE.w,0.)*16.);c=mix(c,dye(c,tc/tw),TINT*(tw/(tw+cw))*.96);}
  if(A==5&&SV>.01){vec3 q=onDisc(p);float R0=V[BIG].w,k=length(q.xy)/R0;
    if(k<1.12&&abs(q.z)<R0*.4){int id;float f=track(q.xy,id),b=smoothstep(.45,.47,k)*SV,wd=.05/k*NS/16.,e=smoothstep(0.,wd,f)*smoothstep(1.,1.-wd,f);vec3 st=S[id];
      float lu=dot(c,vec3(.35));vec3 k0=C[id];
      c=mix(c,dye(c,k0)*.3+k0*k0*.07,b);c=mix(c,k0*(1.02+.4*lu)+.03,b*st.y*.97);c=mix(c,mix(k0,vec3(1.),.45)*(.85+.5*lu),b*min(st.x,1.1)*.92);c*=1.-.86*b*st.z*(1.-min(st.x,1.));c*=mix(1.,.16,b*(1.-e));}}
  return min(c,1.25);}
const vec2 J[4]=vec2[4](vec2(.125,.375),vec2(-.125,-.375),vec2(-.375,.125),vec2(.375,-.125));
vec3 corner(int i){return .5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y;
  vec3 col=sky(u)*mix(1.,.34,PG);
  vec2 g=gl_FragCoord.xy/R.y*150.,id=floor(g);float h=h21(id);
  if(h>.988){vec2 f=fract(g)-.5-(vec2(h21(id+7.),h21(id+3.))-.5)*.6;float b=smoothstep(.17,.0,length(f))*(.55+.45*sin(T*(.4+h21(id+1.))+h*400.));
    col+=mix(vec3(1.),P[5],h21(id+9.))*b*(1.-smoothstep(.05,.45,max(col.r,max(col.g,col.b))));}
  vec4 pre=texelFetch(PREP,ivec2(gl_FragCoord.xy/K),0);float halo=textureLod(PREP,gl_FragCoord.xy/K/vec2(textureSize(PREP,0)),0.).b,met=0.;
  col*=1.-.45*halo;
  if(pre.a>.5){
    // Everything that needs the shape goes through this one loop, one map() a step. Graphics drivers paste map() in
    // at every place it is called, and with six of them Windows took over 20 seconds to prepare this program.
    // job: 0 find the surface, 1 its normal, 2 its shade, 3 follow the reflection, 4 normal there, 5 shade there.
    float t0=(pre.r*255.+pre.g)/255.*5.+2.6,px=2./(R.y*O.z*3.6),cov=0.,m=0.,lo=AA>1?.1:.35,hi=AA>1?.7:1.1;
    vec3 ro=vec3(0.,0.,5.),sum=vec3(0.),one=vec3(0.),rd=vec3(0.),p=ro,q=ro,g=ro,n=ro,r=ro,n2=ro,acc=vec3(0.),at=ro;
    int job=-1,smp=0,k=0;float t=t0,best=9.,bt=t0,cv=0.,ao=1.,s=0.,self=0.,eps=.002;
    for(int i=0;i<LIM;i++){
      if(job<0){rd=normalize(vec3((u+(AA>1?J[smp]*2./R.y:vec2(0.))-O.xy)/O.z,-3.6));t=t0;best=9.;bt=t;cv=0.;self=0.;k=0;job=0;}
      if(job==0)at=ro+rd*t;else if(job==1)at=p+corner(k)*eps;else if(job==2)at=p+g*.22;else if(job==3)at=p+g*.02+r*s;else if(job==4)at=q+corner(k)*.006;else at=q+n2*.2;
      float d=map(at);bool end=false;
      if(job==0){
        if(d/t<best){best=d/t;bt=t;}
        bool on=d<px*t*.3;if(on)cv=1.;else t+=d;k++;
        if(on||t>7.6||k>71){
          // Soft edge: a ray that just misses still shows a little of the metal.
          if(!on&&best<px*hi){t=bt;cv=1.-smoothstep(px*lo,px*hi,best);}
          if(cv>0.){p=ro+rd*t;eps=max(.0016,t*.85*px);acc=vec3(0.);k=0;job=1;}else end=true;}
      }else if(job==1){acc+=corner(k)*d;k++;
        if(k>3){g=normalize(acc);n=g;if(A==5&&FL<.02&&n.z>.8)n=normalize(vec3(n.xy*5.,n.z)); // CDs catch the light in streaks
          r=reflect(rd,n);job=2;}
      }else if(job==2){ao=clamp(d/.17,0.,1.);k=0;s=.03;if(RF>.5&&A!=5&&ao<.999)job=3;else end=true;
      }else if(job==3){bool on=d<.003+.004*s;if(!on)s+=max(d,.01);k++;
        if(s>2.4){ao=mix(ao,1.,.55);end=true;}else if(on||k>25){q=p+g*.02+r*s;acc=vec3(0.);k=0;job=4;}
      }else if(job==4){acc+=corner(k)*d;k++;if(k>3){n2=normalize(acc);job=5;}
      }else{self=1.-smoothstep(1.4,2.4,s);acc=vec3(mix(.35,1.,clamp(d/.16,0.,1.)));ao=mix(ao,1.,.55*(1.-self));end=true;}
      if(end){
        vec3 c=vec3(0.);if(cv>0.)c=metal(rd,p,n,r,ao,self,self>0.?env(reflect(r,n2))*acc.x:vec3(0.))*cv;
        sum+=c;cov+=cv;m+=1.;smp++;job=-1;
        // Smooth areas agree after two samples. Only edges and sharp glints get all four.
        if(smp==1)one=c;else if(smp==2){vec3 e=abs(c-one);if((cov>1.99||cov<.001)&&max(e.r,max(e.g,e.b))<.045)break;}
        if(smp>=AA)break;}}
    m=max(m,1.); met=cov/m;col=col*(1.-met)+sum/m;}
  float dm=mix(smoothstep(L.z,L.w,dot(u,L.xy)),1.,PG);col*=mix(.1,1.,dm)*mix(.3,1.,smoothstep(1.,.74,u.y));
#ifdef PHONE
  float gr=h21(floor(gl_FragCoord.xy/1.7)+.5);
#else
  float gr=h21(gl_FragCoord.xy+.5);
#endif
  // Film grain belongs to the background. The metal stays clean.
  float am=mix(1.,.1,met);col*=1.+.28*am*(gr-.5);col+=(gr-.5)*.022*am;
  o=vec4(pow(max(col,0.),vec3(.96)),1.);}
#endif`;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  // Hot Oil, Gold Edge, Ice Edge: dark side first, then out from the bright edge.
  const HOT = ['#0e0719', '#0e0719', '#ba2654', '#ef2d68', '#ff7a4d', '#f8e94e', '#0fd3a2', '#2456f0'].map(hex),
    GOLD = ['#050201', '#050201', '#681d06', '#e95e14', '#f0e8ce', '#f4b235', '#e95e14', '#681d06'].map(hex),
    ICE = ['#01040b', '#01040b', '#0a3eb7', '#108ef0', '#e4eed2', '#6df0d6', '#108ef0', '#0a3eb7'].map(hex);
  const NIGHT = ['#07040d', '#07040d', '#150c33', '#2f1c78', '#7d6bd6', '#4a35b8', '#241560', '#120a30'].map(hex);
  // One entry per chapter: shape, palette, object place on wide and tall screens, accent colour for text.
  const CH = [
    { k: 0, y: .1, p: HOT, w: [.7, .02, .7], t: [.03, .32, .34], d: [-.42, .22], a: '#f8e94e' },
    { k: 1, y: .35, p: GOLD, w: [-.86, 0, .74], t: [0, .64, .2], d: [.2, .62], a: '#f4b235' },
    { k: 2, y: 1.6, p: ICE, w: [.86, 0, .74], t: [0, .36, .36], d: [-.35, .25], a: '#6df0d6' },
    { k: 3, y: 3, p: NIGHT, w: [-.84, 0, .74], t: [0, .36, .35], d: [-.35, .25], a: '#c9b6ff' },
    { k: 4, y: 4.6, p: GOLD, w: [.84, 0, .64], t: [0, .46, .27], d: [-.2, .35], a: '#f4b235' },
    { k: 0, y: 6.383, p: HOT, w: [.7, .02, .7], t: [.03, .34, .34], d: [-.35, .25], a: '#f8e94e' }];
  const PG = { tracker: { k: 3, p: NIGHT, a: '#c9b6ff' }, clinics: { k: 5, p: ICE, a: '#6df0d6' }, study: { k: 4, p: GOLD, a: '#f4b235', fit: 1.02 }, short: { k: 0, p: HOT, a: '#ff7a9c', fit: 1.2 }, logbook: { k: 2, p: ICE, a: '#6df0d6', fit: .95 } };
  if (matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820) CH[1].t = [0, .69, .165]; // room for the marks list on phones
  const cv = document.getElementById('gl'), // Without a graphics card (hardware acceleration off) the processor would have to draw this, and every click would hang. Better no 3D.
    gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !window.SOFT3D });
  const PHONE = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 820, CELL = 8;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const api = { sel: -1, edges: [0, 1, 2, 3, 4, 5, 5.5, 6, 6.283], grow: new Float32Array(12), paused: false, accents: CH.map(c => c.a), pages: PG, at: 0, busy: false, spots: [], dock: null, scale: [1, 1, 1, 1, 1],
    disc: { big: 0, n: 1, on: -1, off: [], col: [] }, colors: [], tone: null, hex, 
    go(page, swap, done) { swap(); done(); }, kick() {}, spin() {}, load() {}, measure() {} };
  api.info = () => ({ live: false, off: api.off });
  if (!gl) { api.off = 'no graphics card available'; return api; }
  const card = gl.getExtension('WEBGL_debug_renderer_info'), who = card ? gl.getParameter(card.UNMASKED_RENDERER_WEBGL) : '';
  if (!window.SOFT3D && /swiftshader|llvmpipe|basic render/i.test(who)) { api.off = 'drawn by the processor'; return api; }
  // The graphics card needs a moment to prepare these programs on a first visit. Nothing waits for it: the pages work
  // from the start on a plain background, and the metal fades in when it is ready.
  const NAMES = ['R', 'T', 'M', 'BEAT', 'UP', 'TURN', 'DRIFT', 'INTRO', 'A', 'B', 'P', 'O', 'L', 'MO', 'E', 'V', 'CORE', 'W', 'FL', 'PG', 'KB', 'BIG', 'SPN', 'SV', 'NS', 'S', 'C', 'VC', 'TINT', 'K', 'PREP', 'AA', 'RF', 'BL', 'LIM'];
  const later = gl.getExtension('KHR_parallel_shader_compile');
  const make = def => {
    const p = gl.createProgram(), sh = (t, x) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); gl.attachShader(p, h); return h; };
    sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}');
    const h = sh(gl.FRAGMENT_SHADER, '#version 300 es\n' + def + FRAG); gl.linkProgram(p); return { p, h, u: {} };
  };
  let main = null, pre = null, live = false;
  const prepare = () => {
    if (!main) { main = make(PHONE ? '#define PHONE\n' : ''); pre = make('#define PRE\n'); }
    if (later && ![main, pre].every(g => gl.getProgramParameter(g.p, later.COMPLETION_STATUS_KHR))) { if (!gl.isContextLost()) setTimeout(prepare, 60); return; }
    for (const g of [main, pre]) { if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(g.h), gl.getProgramInfoLog(g.p)); return; } for (const n of NAMES) g.u[n] = gl.getUniformLocation(g.p, n); }
    live = true; fresh = true; t0 = performance.now();
  };
  cv.addEventListener('webglcontextlost', () => { live = false; delete cv.dataset.ok; });
  gl.bindVertexArray(gl.createVertexArray());
  const tex = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  // Quality steps, best first: [samples per pixel, self reflections]. A slow machine walks down them, then loses resolution.
  const TIERS = PHONE ? [[2, 0], [1, 0]] : [[4, 1], [4, 0], [2, 0], [1, 0]]; let tier = 0;
  const setTier = t => { tier = t; };
  const f = (1 + Math.sqrt(5)) / 2, ico = [];
  for (const a of [-1, 1]) for (const b of [-f, f]) ico.push([0, a, b], [a, b, 0], [b, 0, a]);
  for (const v of ico) for (const k in v) v[k] *= .98 / 1.902;

  const mix = (a, b, t) => a + (b - a) * t, cl = x => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  let q = 1, pos = 0, mx = 0, my = 0, tx = 0, ty = 0, t0 = performance.now(), last = t0, slow = 0, n = 0, mids = [], page = null, tr = null, born = 0, stuck = 0, pal = null, core = .42, kb = .26, rest = 0, dips = 0, good = 0, fresh = true, trial = 0, was = 0, lock = false;
  const grow = new Float32Array(12), up = new Float32Array(8), vel = new Float32Array(8), secs = [...document.querySelectorAll('.ch')], words = document.querySelectorAll('.br');
  // Free-moving pieces (spheres or CDs): x, y, z, radius, and their speeds.
  const pc = Array.from({ length: 12 }, () => ({ x: 0, y: 0, z: 0, r: 0, vx: 0, vy: 0, vz: 0, vr: 0, w: 0, vw: 0, tw: 0 }));
  const measure = () => { if (!page) mids = secs.map(s => s.offsetTop + s.offsetHeight / 2); size(); };
  const size = () => { const w = innerWidth, h = cv.clientHeight, cap = Math.sqrt((PHONE ? 2.2e6 : 4.2e6) / (w * h)), s = Math.min(devicePixelRatio || 1, PHONE ? 2.6 : 2, cap) * q, W = Math.max(2, w * s | 0), H = Math.max(2, h * s | 0); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; fresh = true; } };
  const target = () => { const y = scrollY + innerHeight / 2; if (y <= mids[0]) return 0; for (let i = 0; i < mids.length - 1; i++) if (y < mids[i + 1]) return i + (y - mids[i]) / (mids[i + 1] - mids[i]); return mids.length - 1; };
  addEventListener('resize', measure); addEventListener('load', measure); api.info = () => ({ live, off: api.off || '', tier, q, slow: Math.round(slow),  size: [cv.width, cv.height] }); document.fonts?.ready.then(measure);
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });

  const IN = 720, OUT = 1250;
  api.measure = measure;
  api.kick = i => { pc[i].vr += .9; pc[i].vz += 2.2; };
  api.spin = i => { pc[i].tw += Math.PI * 2; };
  // CD changer: load(day) swaps the big disc.
  const ds = { spn: 0, v: 0, sv: 0, s: new Float32Array(54) };
  api.load = i => { const o = pc[i], p = pc[api.disc.big]; api.disc.big = i; ds.sv = 0; ds.s.fill(0); o.vz += 5; p.vz -= 4; o.tw += Math.PI * 2; p.tw -= Math.PI * 2; };
  api.go = (to, swap, done) => {
    if (still || !live) { page = to; for (const o of pc) o.w = o.tw = 0; swap(); measure(); pos = target(); done(); return; }
    api.busy = true; tr = { at: performance.now(), from: page, to, swap, done, half: false };
  };
  // Where an HTML element sits, in the scene's own units.
  const spot = el => { const b = el.getBoundingClientRect(), H = cv.clientHeight; return [((b.left + b.width / 2) * 2 - innerWidth) / H, (H - (b.top + b.height / 2) * 2) / H, Math.min(b.width, b.height) / H]; };
  const pull = (o, k, to, stiff, damp, h) => { o['v' + k] += ((to - o[k]) * stiff - o['v' + k] * damp) * h; o[k] += o['v' + k] * h; };

  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || api.paused && !tr && n++ % 3) { last = now; return; }
    // High refresh screens would redraw this 144 times a second for nothing. 60 is plenty, and 30 when a page is at rest.
    if (!fresh && now - last < (page && !tr && rest > 40 ? 28 : 12.4)) return;
    const now0 = now - last, dt = Math.min(100, now0); last = now; fresh = false;
    // Drop resolution on slow machines instead of dropping frames.
    // On phones 30 frames a second is normal (battery saver), so only react below that, and undo it if it did not help.
    const gap = now0 > 95;
    // Many very slow frames in a row, in a window someone is using: lowest quality first, then no 3D at all.
    if (live && !api.fixed && now - t0 > 1500 && document.hasFocus()) { stuck = gap ? stuck + 1 : Math.max(0, stuck - 2);
      if (stuck > 11) { stuck = 0; if (tier < TIERS.length - 1 || q > .6) { tier = TIERS.length - 1; q = .55; dips = 9; size(); } else { live = false; delete cv.dataset.ok; api.off = 'too slow'; } } }
    if (api.fixed) tier = api.fixed - 1; else if (!live || gap) good = now;
    else if (PHONE) { if (now - t0 > 2500 && !api.paused && rest <= 40) { slow = slow * .94 + dt * .06; if (trial) { if (now - trial > 1600) { if (slow > was * .88) { q = Math.min(1, q / .8); lock = true; size(); } trial = 0; } } else if (slow > 42 && tier < TIERS.length - 1) { setTier(tier + 1); slow = 30; }
      else if (slow > 42 && q > .62 && !lock) { was = slow; trial = now; q *= .8; size(); } } }
    else if (now - t0 > 3000 && !api.paused) { slow = slow * .95 + dt * .05; if (slow > (rest > 40 && page ? 46 : 25) && (tier < TIERS.length - 1 || q > .55)) { tier < TIERS.length - 1 ? setTier(tier + 1) : q *= .85; slow = 16; dips++; good = now; size(); } else if (slow > 20 && !(rest > 40 && page)) good = now; else if (dips && dips < 4 && now - good > 6000 && (q < 1 || tier)) { q < 1 ? q = Math.min(1, q / .85) : setTier(tier - 1); good = now; size(); } }
    const e = 1 - Math.pow(.0025, dt / 1000), T = still ? 4 : (now - t0) / 1000 + 4;

    // The flood: in, swap behind it, out.
    let fl = 0, pg = page ? 1 : 0, cen = 0;
    if (tr) {
      const x = now - tr.at;
      if (x < IN && !tr.half) { const k = x / IN; fl = k * k * (2.2 * k - 1.2 * k * k); fl = cl(fl); pg = tr.from ? 1 : fl; cen = ss(0, .9, k); }
      else {
        if (!tr.half) { tr.half = true; tr.at = now - IN; page = tr.to; ds.sv = 0; tr.swap(); measure(); if (!page) pos = target(); born = now; for (const o of pc) Object.assign(o, { x: 0, y: 0, z: .4, r: .12, vx: 0, vy: 0, vz: 0, vr: 0, w: 2.6, vw: 0, tw: 0 }); }
        const k = cl((now - tr.at - IN - 90) / OUT); fl = Math.pow(1 - k, 2.6); if (fl < .004) fl = 0; cen = 1 - ss(.02, .85, k); pg = page ? 1 : 1 - ss(.05, .8, k);
        if (k >= 1) { const d = tr.done; tr = null; api.busy = false; fl = 0; cen = 0; d(); }
      }
    }
    if (!page) pos += (target() - pos) * (still ? 1 : e);
    mx += (tx - mx) * e * .5; my += (ty - my) * e * .5; api.at = page ? -1 : pos;
    const i = Math.min(CH.length - 2, Math.floor(pos)), fr = ss(.22, .78, pos - i), a = CH[i], b = CH[i + 1], tall = innerWidth < 820, at = tall ? 't' : 'w', asp = innerWidth / innerHeight, def = page && PG[page], solo = def && def.fit;
    let O = a[at].map((v, k) => mix(v, b[at][k], fr)); if (!tall) { const z = Math.min(1, asp / 1.78); O[0] *= asp / 1.78; O[2] *= z; }
    const s = tall ? 0 : Math.max(-1, Math.min(1, O[0] / .7));
    if (def) { O = [0, 0, 1]; if (solo && api.dock?.isConnected) { const d = spot(api.dock); O = [d[0], d[1], d[2] / solo]; } }
    // The first and last screens breathe: four seconds in, five out, the heart and the words together.
    if (!page && !still && (pos < .7 || pos > CH.length - 1.7)) {
      const y = (T - 4) % 9, b = y < 4 ? ss(0, 4, y) : 1 - ss(4, 9, y); O[2] *= 1 + .045 * b; words.forEach(w => { w.style.scale = (1 + .03 * b).toFixed(4); });
    }
    O = O.map((v, k) => mix(v, k < 2 ? 0 : 1, cen));
    for (let k = 0; k < 12; k++) grow[k] += (api.grow[k] - grow[k]) * e;

    // Pieces
    const V = new Float32Array(48), Wd = new Float32Array(5);
    if (def && !solo) {
      const steps = Math.max(1, Math.ceil(dt / 7)), h = dt / 1000 / steps;
      api.spots.forEach((el, k) => { const o = pc[k]; if (!el?.isConnected) return; const g = spot(el), late = tr ? now - born - 120 - k * 45 : 1e4;
        const go = still || late > 0, size = def.k === 3 ? g[2] * mix(.48, .9, grow[k]) : g[2] * .94 * api.scale[k], hide = ss(28, 128, (1 - g[1]) / 2 * cv.clientHeight); // shrinks away under the menu
        const X = go ? g[0] / .72 : 0, Y = go ? g[1] / .72 : 0, R = go ? size * hide / .72 : .1;
        if (still) { Object.assign(o, { x: X, y: Y, z: 0, r: R, w: 0 }); return; }
        for (let j = 0; j < steps; j++) { pull(o, 'x', X, 62, 10.5, h); pull(o, 'y', Y, 62, 10.5, h); pull(o, 'z', go ? 0 : .5, 60, 8, h); pull(o, 'r', R, 90, 9.5, h); pull(o, 'w', o.tw, 26, 6.5, h); }
      });
      for (let k = 0; k < 12; k++) { const o = pc[k]; V.set([o.x, o.y + (still || k >= api.spots.length ? 0 : .012 * Math.sin(T * 1.1 + k * 1.7)), o.z, api.spots[k] ? Math.max(0, o.r) : 0], k * 4); if (k < 5) Wd[k] = o.w + (still ? 0 :  (k === api.disc.big ? .16 : .38) * Math.sin(T * .55 + k * 1.2)); }
      if (def.k === 5) {
        const D = api.disc, wrap = x => x - Math.round(x / 6.28318) * 6.28318, on = D.on >= 0 && D.on < D.n;
        if (!tr) ds.sv = Math.min(1, ds.sv + dt / 700);
        // Free spin until a track is picked, then the disc turns to bring that track to the reader.
        if (still) ds.spn = on ? (tall ? -Math.PI / 2 : 0) - (D.on + .5) / D.n * 6.28318 : 0;
        else { const goal = on ? ds.spn + wrap((tall ? -Math.PI / 2 : 0) - (D.on + .5) / D.n * 6.28318 - ds.spn) : 0, hh = dt / 8000;
          for (let j = 0; j < 8; j++) { if (on) ds.v += ((goal - ds.spn) * 60 - ds.v * 10) * hh; else ds.v += (-.35 - ds.v) * 3 * hh; ds.spn += ds.v * hh; } }
        for (let j = 0; j < 18; j++) { ds.s[j * 3] += ((j === D.on ? 1 : 0) - ds.s[j * 3]) * Math.min(1, dt / 110); ds.s[j * 3 + 1] += (.72 - ds.s[j * 3 + 1]) * Math.min(1, dt / 420); ds.s[j * 3 + 2] += ((D.off[j] ? 1 : 0) - ds.s[j * 3 + 2]) * Math.min(1, dt / 200); }
      }
      core = 0;
      // Liquid while the pieces move, solid once they stop.
      let sp = 0; for (let k = 0; k < api.spots.length; k++) sp += Math.hypot(pc[k].vx, pc[k].vy); sp /= api.spots.length || 1;
      kb += (mix(.012, .2, cl(sp / 1.6)) - kb) * Math.min(1, e * 2);
    } else {
      core = .42; kb = .26; const c1 = Math.cos(T * .16), s1 = Math.sin(T * .16), c2 = Math.cos(.4), s2 = Math.sin(.4);
      ico.forEach((v, k) => { const m = 1 + .05 * Math.sin(T * .7 + k), x = v[0] * c2 - v[1] * s2, y = v[0] * s2 + v[1] * c2; V.set([(x * c1 + v[2] * s1) * m, y * m, (-x * s1 + v[2] * c1) * m, mix(.17, .37, grow[k])], k * 4); });
    }
    // The room takes the colour of whichever system is open.
    const tone = def && def.k === 3 && api.tone, mul = (c, m, w = 0) => c.map(v => Math.min(1, v * m + w));
    let mv = Math.abs(tx - mx) + Math.abs(ty - my) > .02 ? 1 : 0; if (def) for (let k = 0; k < 12; k++) mv += Math.abs(pc[k].vx) + Math.abs(pc[k].vy) + Math.abs(pc[k].vr) + Math.abs(pc[k].vw) * .2 + Math.abs(api.grow[k] - grow[k]);
    if (def && def.k === 5) mv += Math.max(0, Math.abs(ds.v) - .5) + (ds.sv < 1 ? 1 : 0); rest = def && mv < .06 ? rest + 1 : 0;
    const want = (tone ? [mul(tone, .035), mul(tone, .035), mul(tone, .3), mul(tone, .8), mul(tone, .75, .3), mul(tone, 1), mul(tone, .62), mul(tone, .25)] : def ? def.p : a.p.map((c, k) => c.map((v, j) => mix(v, b.p[k][j], fr)))).flat();
    pal = pal && !still ? pal.map((v, k) => v + (want[k] - v) * Math.min(1, e * 1.6)) : want;

    const beat = T * 1.05 % 1, bt = Math.exp(-Math.pow((beat - .12) / .055, 2)) + .6 * Math.exp(-Math.pow((beat - .33) / .07, 2));
    const cmd = [], put = (f, n, ...v) => cmd.push([f, n, v]); put('uniform2f', 'R', cv.width, cv.height); put('uniform1f', 'T', T);
    put('uniform1f', 'M', def ? 0 : fr); put('uniform1i', 'A', def ? def.k : a.k); put('uniform1i', 'B', def ? def.k : b.k);
    put('uniform1f', 'BEAT', still ? 0 : bt); put('uniform1f', 'TURN', def && !solo ? 0 : def ? (def.k ? .5 : .32) * Math.sin(T * .2) + pc[0].w : mix(a.y, b.y, fr) + .24 * Math.sin(T * .3)); put('uniform1f', 'DRIFT', (def ? 3 : pos) * .9); put('uniform1f', 'INTRO', still ? 1 : ss(0, 2.2, (now - t0) / 1000));
    if (solo && !still) { const m = Math.max(1, Math.ceil(dt / 7)); for (let j = 0; j < m; j++) pull(pc[0], 'w', pc[0].tw, 14, 5, dt / 1000 / m); }
    put('uniform3fv', 'P', pal); put('uniform3fv', 'O', O); put('uniform2f', 'MO', mx, my);
    tall ? put('uniform4f', 'L', 0, 1, mix(a.d[0], b.d[0], fr), mix(a.d[1], b.d[1], fr)) : put('uniform4f', 'L', s, .18, -.75, .45);
    put('uniform4fv', 'V', V); put('uniform4f', 'CORE', 0, 0, 0, core); put('uniform1fv', 'W', Wd); put('uniform1f', 'FL', fl); put('uniform1f', 'PG', pg); put('uniform1f', 'KB', kb); put('uniform1i', 'BIG', api.disc.big); put('uniform1f', 'SPN', ds.spn % 6.28318); put('uniform1f', 'SV', def && def.k === 5 ? ds.sv : 0); put('uniform1f', 'NS', api.disc.n); put('uniform3fv', 'S', ds.s);
    put('uniform3fv', 'C', Array.from({ length: 18 }, (_, k) => api.disc.col[k] || [.5, .5, .5]).flat()); put('uniform3fv', 'VC', Array.from({ length: 12 }, (_, k) => api.colors[k] || [1, 1, 1]).flat());
    put('uniform1f', 'TINT', (def ? (def.k === 3 ? 1 : 0) : a.k === 3 ? 1 - fr : b.k === 3 ? fr : 0) * (1 - cl(fl * 3))); put('uniform1fv', 'E', api.edges); put('uniform1i', 'AA', TIERS[tier][0]); put('uniform1f', 'RF', TIERS[tier][1]); put('uniform1f', 'BL', def ? .3 : 1); put('uniform1i', 'LIM', 440);
    // Each slice of the ring sits on its own spring: the picked one jumps up and settles, the last one sinks more slowly.
    for (let k = 0; k < 8; k++) {
      const to = k === api.sel ? 1 : 0, stiff = to ? 95 : 42, damp = to ? 10.5 : 10;
      if (still) { up[k] = to; continue; }
      for (let j = 0, h = dt / 8000; j < 8; j++) { vel[k] += ((to - up[k]) * stiff - vel[k] * damp) * h; up[k] += vel[k] * h; }
    }
    put('uniform1fv', 'UP', up);
    if (!live) return;
    const send = g => { gl.useProgram(g.p); for (const [f, n, v] of cmd) if (g.u[n]) gl[f](g.u[n], ...v); };
    {
      const k = CELL, w = Math.ceil(cv.width / k), h = Math.ceil(cv.height / k); put('uniform1f', 'K', k); put('uniform1i', 'PREP', 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      if (tex.w !== w || tex.h !== h) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); tex.w = w; tex.h = h; gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); }
      gl.viewport(0, 0, w, h); send(pre); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.viewport(0, 0, cv.width, cv.height); send(main);
    gl.drawArrays(gl.TRIANGLES, 0, 3); cv.dataset.ok = 1;
  }
  measure(); pos = target(); requestAnimationFrame(frame); setTimeout(prepare, 30);
  return api;
})();
