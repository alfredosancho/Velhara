/* Velhara: el espacio en tres dimensiones.
   Una sola escena con la galaxia, las estrellas y los planetas a su escala, y una cámara que va de unos a otros sin cortes.
   Unidades: la galaxia mide de -1 a 1 en X y Z, con Y hacia arriba. Un sistema planetario mide SU.
   Aquí solo se pinta. Dónde está cada cosa y qué se toca lo decide velhara.js. Necesita WebGL 2; si no hay, se usa la vista plana.
     cam(...)     coloca la cámara          pr(p)       de la escena a la pantalla: [x, y, píxeles por unidad, distancia]
     suelo(x,y)   de la pantalla al plano   fondo(...)  galaxia y estrellas       orbitas, estrella, planeta: el resto */
window.VelharaEspacio=c=>{
'use strict';
const SU=1/900,TWS=2.15,ARM=.6,o={c,ok:false,SU,fx:1,prepara(){},abre:()=>false},clamp=(v,a,b)=>v<a?a:v>b?b:v;let g=null;
try{g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'high-performance'})}catch(e){}if(!g)return o;
/* ---------- Sombreadores ---------- */
const PRE=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;`,
RU=`
float h3(ivec3 p){uvec3 q=uvec3(p)*uvec3(1597334673u,3812015801u,2798796415u);uint n=(q.x^q.y^q.z)*1597334673u;return float(n>>8)*5.9604645e-8;}
float vn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec3 a=ivec3(i);const ivec2 e=ivec2(0,1);
 return mix(mix(mix(h3(a),h3(a+e.yxx),f.x),mix(h3(a+e.xyx),h3(a+e.yyx),f.x),f.y),mix(mix(h3(a+e.xxy),h3(a+e.yxy),f.x),mix(h3(a+e.xyy),h3(a+e.yyy),f.x),f.y),f.z);}
float fb(vec3 p,int n){float a=.5,s=0.,t=0.;for(int i=0;i<n;i++){s+=a*vn(p);t+=a;a*=.5;p=p*2.03+17.3;}return s/t;}
float ss(float v,float a,float b){v=clamp((v-a)/(b-a),0.,1.);return v*v*(3.-2.*v);}`,
VT=PRE+`in vec2 a;out vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
/* cuadro en píxeles alrededor de un centro */
VQ=PRE+`in vec2 a;uniform vec2 uS,uX;uniform float uH;out vec2 v;void main(){v=a;vec2 p=uX+a*uH;gl_Position=vec4(p/uS*2.-1.,0.,1.)*vec4(1.,-1.,1.,1.);}`,
FS={
/* ruido repetible: R gas, G grano fino */
ruido:PRE+RU+`in vec2 v;out vec4 f;float tv(vec2 p,float n,float z){vec2 i=floor(p),u=p-i;u=u*u*(3.-2.*u);ivec2 a=ivec2(i),m=ivec2(int(n));ivec2 b=(a+1)%m;a=a%m;int k=int(z);return mix(mix(h3(ivec3(a,k)),h3(ivec3(b.x,a.y,k)),u.x),mix(h3(ivec3(a.x,b.y,k)),h3(ivec3(b,k)),u.x),u.y);}
float tf(vec2 p,float n,float z){float s=0.,a=.5,t=0.;for(int i=0;i<6;i++){s+=a*tv(p*n,n,z+float(i));t+=a;a*=.55;n*=2.;}return s/t;}
void main(){f=vec4(tf(v,6.,3.),tf(v,16.,40.),tf(v,6.,80.),1.);}`,
/* la espiral vista desde arriba. RGB: luz (raíz cuadrada). A: polvo */
espiral:PRE+RU+`in vec2 v;out vec4 f;void main(){vec2 p=(v*2.-1.)*1.1;float r=length(p);if(r>1.09){f=vec4(0.);return;}
 float n1=vn(vec3(p*8.+30.,1.)),pw=vn(vec3(p*17.+3.,12.)),n2=vn(vec3((p+(vec2(pw,vn(vec3(p*17.+63.,13.)))-.5)*.05)*24.+9.,2.))*.5+vn(vec3(p*55.+30.,3.))*.32+vn(vec3(p*120.+30.,4.))*.18,n3=vn(vec3(p*38.+40.,5.))*.7+vn(vec3(p*90.+40.,6.))*.3,
 ph=atan(p.y,p.x)+(n1-.5)*.75-${ARM.toFixed(2)}-${TWS}*log(max(r,.03)/.1),a1=pow(.5+.5*cos(2.*ph),3.),a2=pow(.5+.5*cos(4.*ph+1.3),4.)*.4,ed=1.-ss(r,.62,1.06),core=exp(-r*r/.010)*1.1+exp(-r/.13)*.62;
 float d=(.10+a1*1.15+a2)*ed*(.12+3.2*n2*n2)*exp(-r*.55)*ss(r,.03,.24),du=pow(.5+.5*cos(2.*(ph+.5)),7.)*ss(r,.07,.2)*ed*(.35+n2),hi=ss(n3,.56,.72)*(.25+.75*a1)*ed*ss(r,.14,.26),cc=ss(n1,.35,.7),y=exp(-r*3.2);
 vec3 k=core*vec3(1.,.82,.56)+d*vec3(.40+y*.62-cc*.12,.55+y*.24+cc*.18,1.-y*.36)+hi*vec3(.62,.19,.44);f=vec4(sqrt(clamp(k*.62,0.,1.)),clamp(du,0.,1.));}`,
/* planeta: se pinta una vez sobre su mapa. a: color y altura. b: agua, luz propia, ciudad y nubes */
mapa:PRE+RU+`in vec2 v;layout(location=0)out vec4 f;layout(location=1)out vec4 k;uniform vec3 q[6];uniform vec4 uP;/* mar, casquete, lava, penumbra */uniform vec2 uD;/* semilla, nubes */
void main(){float lo=v.x*6.2831853,la=(v.y-.5)*3.1415927;vec3 d=vec3(cos(la)*cos(lo),sin(la),cos(la)*sin(lo)),s=vec3(uD.x*1.7,uD.x*2.9,uD.x*.7)+40.;
 vec3 w=vec3(vn(d*2.4+s),vn(d*2.4+s+9.),vn(d*2.4+s+21.))-.5;float e=.5+(fb(d*2.1+w*.9+s,7)-.5)*1.32,m=vn(d*3.1+s+60.)*.7+vn(d*9.+s+30.)*.3,fi=fb(d*21.+s,3),rd=1.-abs(vn(d*7.+w*2.+s+70.)*2.-1.),L=abs(v.y-.5)*2.+(fi-.5)*.16+(m-.5)*.10,h=e-uP.x;vec3 c;
 if(h<0.){c=mix(q[0],q[1],ss(-h,.004,.13));c*=.94+fi*.12;}
 else{c=mix(q[2],q[3],ss(m+(fi-.5)*.3,.40,.6));c=mix(c,q[4],ss(h+(rd-.5)*.05,.09,.19));c=mix(c,q[5],ss(h+(rd-.5)*.08,.19,.30));c=mix(c,vec3(1.,.98,.90),.38*(1.-ss(h,.004,.02)));c*=.84+fi*.32;}
 float ic=ss(L,uP.y-.02,uP.y+.05);c=mix(c,vec3(.93,.965,.985)*(.93+fi*.1),ic);
 float al=h<0.?0.:clamp(.12+h*2.1*(.6+.7*rd)+(fi-.5)*.12*ss(h,0.,.1),0.,1.),lv=0.;
 if(h>0.){if(uP.z>.5)lv=(1.-ss(abs(vn(d*5.5+w*2.4+s+70.)-.5),.006,.03))*(1.-ic);if(uP.w>.01)lv=max(lv,ss(fi*.6+m*.4,.53,.60)*.8*(1.-ss(h,.12,.24)));}
 float ci=h>.008&&h<.16?ss(vn(d*46.+s),.60,.72)*ss(m,.42,.5)*(1.-ss(abs(d.y),.7,.8)):0.;
 vec3 cp=d*vec3(2.2,3.4,2.2)+s*.5;float n=fb(cp+(vec3(vn(cp+3.),vn(cp+7.),vn(cp+13.))-.5)*1.7,6);n=ss(n,uD.y,uD.y+.2);
 f=vec4(c,al);k=vec4(h<0.?1.-ic:0.,lv,ci,n*.92);}`,
/* galaxia con volumen: se recorre el disco a lo largo de cada rayo. De lejos es la espiral; desde dentro, la banda del cielo */
cielo:PRE+RU+`in vec2 v;out vec4 f;uniform sampler2D uG,uN;uniform vec3 uC,uF,uR,uU;uniform vec4 uV;/* ancho, alto, centro */uniform vec4 uK;/* focal, exposición, dentro, neblina */
const float H=.16;
void main(){vec2 p=vec2(v.x*uV.x-uV.z,uV.w-(1.-v.y)*uV.y);vec3 d=normalize(uF*uK.x+uR*p.x+uU*p.y),q=d*2.1+4.;
 vec3 qw=q+(vec3(vn(q*1.3+3.),vn(q*1.3+13.),vn(q*1.3+23.))-.5)*1.5;float n=fb(qw*1.25,5),m=vn(q*.8+31.),fi=1.-abs(fb(qw*2.1+7.,4)*2.-1.);vec3 bg=vec3(.008,.026,.050)+(ss(n,.40,.74)*.85+ss(n,.5,.8)*pow(fi,5.)*.9)*mix(vec3(.012,.092,.120),vec3(.105,.050,.125),ss(m,.38,.62))*uK.w;
 float ry=d.y;ry=abs(ry)<.004?(ry<0.?-.004:.004):ry;vec2 dh=d.xz;float qa=max(dot(dh,dh),1e-5),qb=dot(uC.xz,dh)/qa,qc=(dot(uC.xz,uC.xz)-1.19)/qa,qd=qb*qb-qc;bool sal=qd<=0.;qd=sqrt(max(qd,0.));float t0=max(0.,-qb-qd),t1=-qb+qd,y0=clamp(uC.y+ry*t0,-H,H),y1=clamp(uC.y+ry*t1,-H,H);sal=sal||t1<=0.||abs(y1-y0)<1e-7;vec3 c=vec3(0.);float T=1.;
 if(!sal){const float E=2.6;float s0=sign(y0)*pow(abs(y0)/H,1./E),s1=sign(y1)*pow(abs(y1)/H,1./E),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));const int N=32;float ds=(s1-s0)/float(N);
  for(int i=0;i<N;i++){float s=s0+(float(i)+.25+.5*j)*ds,as=abs(s),y=sign(s)*H*pow(as,E),t=(y-uC.y)/ry,dy=H*E*pow(max(as,.012),E-1.)*abs(ds),l=min(dy/abs(ry),.12);if(t<0.)continue;
   vec2 x=uC.xz+d.xz*t;float r2=dot(x,x);if(r2>1.18||t>14.)continue;vec2 z=textureLod(uN,x*2.7,clamp(log2(t*1.2+.1),0.,3.)).rg;vec2 zw=x+(z-.5)*.075;vec2 z2=textureLod(uN,mat2(.8,.6,-.6,.8)*zw*9.,clamp(log2(t*3.+.1),0.,4.)).rb;vec4 G=textureLod(uG,(x+(z-.5)*.035+(z2-.5)*.022)/2.2+.5,clamp(log2(t*.8+.1),0.,2.));
   float h=.0075+.060*exp(-r2/.016),k=.30+2.1*z.r*z.r+2.2*pow(z2.r,3.)-.25;vec3 e=G.rgb*G.rgb*1.61*exp(-abs(y)/h)/(2.*h)*max(.12,k)*mix(1.,smoothstep(.004,.075,t),uK.z);
   float a=(G.a*1.5*(.4+1.4*z2.g)*exp(-abs(y)/.0045)/.009+.9*uK.z*exp(-abs(y)/.012)*smoothstep(.004,.075,t))*l;c+=T*e*l*(1.-exp(-a)*.0);T*=exp(-a);if(T<.02)break;}}
 c*=uK.y;c=1.-exp(-c*1.25);vec3 o=bg*(.35+.65*T)+c;f=vec4(sqrt(clamp(o,0.,1.)),1.);}`,
copia:PRE+`in vec2 v;out vec4 f;uniform sampler2D s;void main(){vec2 e=.85/vec2(textureSize(s,0));vec3 c=(texture(s,v+e*vec2(1.,.4)).rgb+texture(s,v+e*vec2(-.4,1.)).rgb+texture(s,v-e*vec2(1.,.4)).rgb+texture(s,v+e*vec2(.4,-1.)).rgb)*.25;c*=c;float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;f=vec4(c+n/255.,1.);}`,
puntos:PRE+`in vec4 c;out vec4 f;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p),a=exp(-r*3.2)*(1.-smoothstep(.7,1.,r));f=vec4(c.rgb*a*c.a,0.);}`,
/* plano del sistema: órbitas, con la estela de cada planeta, y polvo */
orbitas:PRE+`in vec2 v;out vec4 f;uniform vec4 uO[8];/* radio, ángulo, realce, - */uniform vec3 uL;uniform float uA;uniform sampler2D uN;
void main(){float r=length(v),w=fwidth(r)+1e-6,an=atan(v.y,v.x);vec3 c=vec3(0.);
 for(int i=0;i<8;i++){if(uO[i].x<=0.)break;float d=abs(r-uO[i].x)/w,k=fract((uO[i].y-an)/6.2831853),l=1.-smoothstep(.45,1.5,d);c+=l*mix(vec3(.45,.72,.76),vec3(1.,.80,.30),uO[i].z)*(.17+.62*exp(-k*4.2)+uO[i].z*.15);}
 float n=texture(uN,vec2(r*.9,.3)).r*.6+texture(uN,vec2(an*.31831,r*1.7)).g*.4;c+=uL*exp(-r*2.6)*(.05+.16*n*n)*(1.-smoothstep(1.1,1.35,r));f=vec4(c*uA,0.);}`,
/* estrella: superficie, corona y tipos especiales */
estrella:PRE+`in vec2 v;out vec4 f;uniform sampler2D uN;uniform vec3 uL;uniform vec4 uT;/* tamaño del cuadro en radios, tiempo, tipo, alfa */uniform vec3 uQ;/* radio en píxeles, inclinación, brillo del halo */uniform vec2 uGi;
void main(){vec2 p=v*uT.x;p.y=-p.y;float r=length(p),px=1./max(uQ.x,.5),t=uT.y,an=atan(p.y,p.x);vec3 c=vec3(0.);float a=0.;int k=int(uT.z+.5);vec3 L=uL;float cal=smoothstep(6.,22.,uQ.x);
 float bo=1.-smoothstep(.72,1.,length(v));
 if(k==2){/* nebulosa */vec2 z=vec2(cos(.4)*p.x-sin(.4)*p.y,sin(.4)*p.x+cos(.4)*p.y)*.07;float n=texture(uN,z+vec2(t*.0006,.2)).r,m=texture(uN,z*2.1+vec2(.4,t*.0011)+n*.16).g,d=smoothstep(.36,.86,n*.62+m*.5)*exp(-r*r/(uT.x*uT.x)*6.5);c=L*d*1.1+mix(L,vec3(.45,.8,1.),.75)*smoothstep(.5,.8,m)*exp(-r*r/(uT.x*uT.x)*13.)*.5+vec3(1.,.95,.98)*exp(-r*r*2.5)*.9;f=vec4(c*bo*uT.w,0.);return;}
 if(k==3){/* agujero negro */float si=max(.16,uQ.y);vec2 z=vec2(cos(.28)*p.x+sin(.28)*p.y,-sin(.28)*p.x+cos(.28)*p.y);vec2 q=vec2(z.x,z.y/si);float R=length(q),w=atan(q.y,q.x)-t*1.1/pow(max(R,.6),1.5)*1.6,dn=texture(uN,vec2(w*.31831,R*.35)).g,di=smoothstep(1.45,1.75,R)*(1.-smoothstep(2.3,3.9,R))*(.35+1.1*dn),dop=1.+.55*z.x/max(R,.5);
  float so=1.-smoothstep(1.-px,1.+px,r),fr=z.y<0.?1.:0.,ar=exp(-pow((r-1.22)/.13,2.))*(.55+.6*smoothstep(-.2,1.2,z.y))+exp(-pow((r-1.04)/.035,2.))*1.1;vec3 h=mix(vec3(1.,.42,.12),vec3(1.,.86,.62),smoothstep(3.2,1.5,R));
  c=h*di*dop*1.25*(1.-so*(1.-fr))+vec3(1.,.74,.42)*ar*(1.-so)*(1.-di*fr*.6)+L*exp(-r*1.0)*.18*(1.-so);a=so*(1.-di*fr*.7);f=vec4(c*bo,a)*uT.w;return;}
 float w=texture(uN,vec2(an*.31831,r*.10-t*.012)).g*.6+texture(uN,vec2(an*.63662+.3,r*.06-t*.02)).r*.4,co=exp(-(r-1.)*1.55)*(.26+.85*w*w*cal+.14*(1.-cal))+exp(-(r-1.)*.52)*.115;
 c=L*co*uQ.z+mix(L,vec3(1.),.5)*exp(-max(0.,r-1.)*7.)*.55*uQ.z;
 if(k==1){vec2 z=vec2(cos(t*1.3)*p.x+sin(t*1.3)*p.y,-sin(t*1.3)*p.x+cos(t*1.3)*p.y);float b=exp(-pow(z.x/(.16+abs(z.y)*.11),2.))*exp(-abs(z.y)*.20);c+=L*b*.85*uQ.z;}
 if(r<1.+px){float z=sqrt(max(0.,1.-r*r)),s=1.-smoothstep(1.-px,1.+px,r);vec3 n=vec3(p,z);vec2 u=vec2(atan(n.x,n.z)*.31831+t*.004,asin(clamp(n.y,-1.,1.))*.31831);float gr=texture(uN,u*1.6+vec2(t*.0021,0.)).g*.55+texture(uN,u*4.2-vec2(0.,t*.004)).g*.45,ma=smoothstep(.34,.22,texture(uN,u*.8+.37).r);
  vec3 b=mix(L,vec3(1.,.985,.93),clamp(.30+.62*z+(gr-.5)*1.3*cal,0.,1.))*(.82+.36*z);b*=1.-ma*.35*cal;c=mix(c,b,s);a=s;}
 f=vec4(c*mix(bo,1.,a),a)*uT.w;}`,
/* planeta: esfera por píxel, con relieve, mar, nubes, noche, atmósfera y anillo */
planeta:PRE+`in vec2 v;out vec4 f;uniform sampler2D uM,uB,uN,uE;uniform vec3 uO,uF,uR,uU,uL,uA,uW;uniform vec4 uV;/* centro de la cámara en la pantalla, focal, píxeles por punto */uniform mat3 uI;/* de la escena al planeta */
uniform vec4 uT;/* giro, nubes, ciudades, alfa */uniform vec4 uG;/* anillo, lava, penumbra, tono */uniform vec3 uJ,uQ,uK;uniform vec4 uP;/* captura del mapa: focal/radio, distancia, fuerza, luz pareja */uniform float uY;
const float PI=3.14159265;
vec4 anillo(vec3 p){float r=length(p);if(r<1.42||r>2.42)return vec4(0.);float n=texture(uN,vec2(r*1.9,.37)).g*.6+texture(uN,vec2(r*6.3,.71)).g*.4,a=smoothstep(1.42,1.5,r)*(1.-smoothstep(2.30,2.42,r))*smoothstep(.32,.58,n)*(1.-.85*exp(-pow((r-1.98)/.035,2.)));return vec4(mix(uA,vec3(1.,.96,.9),.35+.4*n)*(.55+.5*n),a*.86);}
void main(){vec2 s=vec2(gl_FragCoord.x,uY-gl_FragCoord.y)/uV.w-uV.xy;vec3 d=normalize(uF*uV.z+uR*s.x-uU*s.y),ro=-uO;float b=dot(ro,d);vec3 q=ro-d*b;float r2=dot(q,q),r=sqrt(r2),px=-b/uV.z/uV.w;
 vec3 c=vec3(0.);float a=0.,dl=dot(q/max(r,1e-4),uL);
 float th=1e9;if(r<1.+px){float z=sqrt(max(0.,1.-r2));th=-b-z;vec3 w=q-d*z,n=normalize(uI*w),L=uI*uL,D=uI*d;float la=asin(clamp(n.y,-1.,1.)),lo=atan(n.z,n.x);vec2 u=vec2(lo/(2.*PI)+uT.x,la/PI+.5),e=vec2(1./1024.,1./512.);float cl=max(.12,sqrt(max(0.,1.-n.y*n.y))),lod=clamp(log2(px*163./max(z,.22))+.15,0.,8.);
  vec4 M=textureLod(uM,u,lod),B=textureLod(uB,u,lod);float el=max(1.,exp2(lod));float hx=textureLod(uM,u+vec2(e.x*el/cl,0.),lod).a-textureLod(uM,u-vec2(e.x*el/cl,0.),lod).a,hy=textureLod(uM,u+vec2(0.,e.y*el),lod).a-textureLod(uM,u-vec2(0.,e.y*el),lod).a;
  vec3 E=normalize(vec3(-n.z,0.,n.x)+1e-5),Nn=normalize(vec3(0.,1.,0.)-n*n.y+1e-5);vec3 nb=normalize(n-(E*hx+Nn*hy)*(3.1/el)*(1.-B.a*.6));
  float ln=dot(n,L),lb=dot(nb,L),dia=smoothstep(-.16,.36,ln),luz=dia*(.30+.86*clamp(lb*.85+.22,0.,1.));
  vec2 uc=vec2(u.x+uT.y,u.y);float nu=textureLod(uB,uc,lod).a,so=textureLod(uB,uc+vec2(dot(L,E)*.006/cl,dot(L,Nn)*.010),lod+.6).a;
  vec3 A=M.rgb;c=A*(.055+luz*(1.-so*.42));c*=1.+vec3(.10,.02,-.06)*(1.-smoothstep(.0,.55,ln))*dia;
  vec3 hh=normalize(L-D);float sp=pow(max(0.,dot(nb,hh)),70.)*.9+pow(max(0.,dot(n,hh)),12.)*.16;c+=B.r*sp*dia*vec3(1.,.95,.84)*(1.-nu);
  float no=1.-smoothstep(-.12,.22,ln);c+=B.g*(uG.y>.5?vec3(1.,.36,.10)*(.55+.6*no):vec3(.36,.92,.86)*(.18+.75*no));c+=B.b*no*uT.z*vec3(1.,.77,.40)*1.25*(1.-nu*.6);
  c=mix(c,vec3(1.,.995,.985)*(.05+dia*(.62+.42*clamp(ln+.25,0.,1.))),nu*.86);
  if(uG.x>.5){float k=-n.y/(abs(L.y)<.02?.02:L.y);if(k>0.){vec4 g=anillo(n+L*k);c*=1.-g.a*.62;}}
  float ri=pow(1.-z,2.6);c=mix(c,uA*(.10+dia*1.05),ri*.72);c+=uA*pow(1.-z,6.)*dia*.35;
  if(uP.z>.001){float kz=dot(w,uJ);vec2 k=uP.x*vec2(dot(w,uQ),-dot(w,uK))/(uP.y-kz);float m=uP.z*smoothstep(1./uP.y-.0,1./uP.y+.10,kz);vec3 K=texture(uE,k*.5+.5).rgb;c=mix(c,K*mix(.08+dia*1.1,1.,uP.w),m);}
  a=1.-smoothstep(1.-px,1.+px,r);c*=a;}
 float h=max(0.,r-1.),ha=exp(-h*15.)*.62+exp(-h*5.)*.13;c+=uA*ha*(.10+.95*smoothstep(-.45,.75,dl))*(1.-a)*step(1.-px,r)*(1.-smoothstep(1.32,1.5,r));
 if(uG.x>.5){vec3 R=uI*ro,D=uI*d;float t=-R.y/D.y;if(t>0.){vec3 p=R+D*t;vec4 g=anillo(p);if(g.a>.0){vec3 L=uI*uL;float bb=dot(p,L);vec3 cc=p-L*bb;float som=bb<0.?smoothstep(.96,1.06,length(cc)):1.;vec3 col=g.rgb*(.10+.95*som);if(t<th||a<1.){float k=g.a*(t<th?1.:1.-a);c=c*(1.-k)+col*k;a=a*(1.-k)+k;}}}}
 f=vec4(max(c,0.),a)*uT.w;}`},
/* estrellas sueltas. p.w=1: tan lejos que no se mueven */
VP=PRE+`in vec4 p;in vec4 k;uniform vec3 uC,uF,uR,uU;uniform vec4 uV;uniform vec4 uK;/* focal, puntos por píxel, brillo lejanas, brillo cercanas */out vec4 c;
void main(){vec3 r=p.w>.5?p.xyz:p.xyz-uC;float z=dot(r,uF);if(z<=1e-5){gl_Position=vec4(9.);gl_PointSize=1.;c=vec4(0.);return;}vec2 s=vec2(dot(r,uR),-dot(r,uU))*uK.x/z+uV.zw;float d=length(r),m=p.w>.5?1.:clamp(pow(1.6/d,.40),.7,2.3),q=k.a*m*2.7;float b=min(1.,q/2.2);q=max(q,2.2);
 gl_Position=vec4(s/uV.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);gl_PointSize=min(q,9.)*uK.y;c=vec4(k.rgb,(p.w>.5?uK.z:uK.w*smoothstep(.0008,.004,d))*b);}`,
VO=PRE+`in vec2 a;uniform vec3 uS,uF,uR,uU;uniform vec4 uV;uniform vec2 uK;/* focal, medio lado */out vec2 v;void main(){v=a*1.36;vec3 r=uS+vec3(a.x,0.,a.y)*1.36*uK.y;float z=dot(r,uF);vec2 s=vec2(dot(r,uR),-dot(r,uU))*uK.x+uV.zw*z;gl_Position=vec4(s/uV.xy*vec2(2.,-2.)+vec2(-1.,1.)*z,0.,z);}`;
/* ---------- Programas y datos ---------- */
const sh=(t,x)=>{const h=g.createShader(t);g.shaderSource(h,x);g.compileShader(h);return h},P={};
const prog=(n,vs,fs)=>{const p=g.createProgram();p.v=sh(g.VERTEX_SHADER,vs);p.f=sh(g.FRAGMENT_SHADER,fs);g.attachShader(p,p.v);g.attachShader(p,p.f);g.bindAttribLocation(p,0,n==='puntos'?'p':'a');g.bindAttribLocation(p,1,'k');g.linkProgram(p);P[n]=p;p.u={}};
const lista=n=>{const p=P[n];if(!p.ok){if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(n+': '+(g.getShaderInfoLog(p.f)||g.getShaderInfoLog(p.v)||g.getProgramInfoLog(p)));p.ok=1}g.useProgram(p);return p};
const U=(p,n)=>p.u[n]??(p.u[n]=g.getUniformLocation(p,n));
const tex=(w,h,mip,rep,f=g.RGBA8)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,mip?Math.floor(Math.log2(Math.max(w,h)))+1:1,f,w,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,rep?g.REPEAT:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,rep===2?g.REPEAT:g.CLAMP_TO_EDGE);t.w=w;t.h=h;return t};
const en=(n,t)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t)};
let VA=null,VB=null,NP=0,fb=null,tN=null,tG=null,cie=null,cK='',mapas=new Map(),cap=null,ini=0;
const tri=()=>{g.bindVertexArray(VA);g.drawArrays(g.TRIANGLES,0,3)},cua=()=>{g.bindVertexArray(VA);g.drawArrays(g.TRIANGLE_STRIP,3,4)};
const hacia=(ts)=>{g.bindFramebuffer(g.FRAMEBUFFER,fb);ts.forEach((t,i)=>g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,t,0));if(ts.length<2)g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.TEXTURE_2D,null,0);g.drawBuffers(ts.length>1?[g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]:[g.COLOR_ATTACHMENT0]);g.viewport(0,0,ts[0].w,ts[0].h)};
const hor=(n,t)=>{hacia([t]);lista(n);tri();g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,t);g.generateMipmap(g.TEXTURE_2D)};
function puntos(){let r=5150;const R=()=>(r=(r*16807)%2147483647)/2147483647,G=()=>R()+R()+R()-1.5,C=[[.70,.80,1],[1,1,1],[1,.86,.62],[.60,.90,.95],[1,.64,.78],[.76,.84,1]],p=[],k=[],N=o.fx?15000:6000;
 for(let i=0;i<N;i++){const c=R()<.16,q=c?.2*R()**.8:.08+.96*R()**.8,a=c?R()*6.283:ARM+(i%2)*Math.PI+TWS*Math.log(q/.1)+G()*(R()<.34?2.2:.55),h=c?.055*Math.exp(-q*q/.012)+.012:.010;p.push(Math.cos(a)*q,G()*h,Math.sin(a)*q,0);const w=C[c?(R()<.5?2:1):Math.floor(R()*6)],b=c?.34+R()**8*.9:.40+R()**6*1.8;k.push(...w,b)}
 for(let i=0;i<2600;i++){const y=R()*2-1,a=R()*6.283,q=Math.sqrt(1-y*y);p.push(Math.cos(a)*q,y,Math.sin(a)*q,1);const w=C[Math.floor(R()*6)];k.push(...w,.36+R()**7*1.7)}
 NP=p.length/4;VB=g.createVertexArray();g.bindVertexArray(VB);[p,k].forEach((d,i)=>{g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,0,0)})}
/* compila sin esperar: el navegador lo hace por detrás. Con abre() se termina lo que falte */
o.prepara=()=>{if(ini)return;ini=1;for(const n of['ruido','espiral','mapa','cielo','copia'])prog(n,VT,FS[n]);prog('puntos',VP,FS.puntos);prog('orbitas',VO,FS.orbitas);prog('estrella',VQ,FS.estrella);prog('planeta',VQ,FS.planeta)};
o.abre=()=>{if(o.ok||o.mal)return o.ok;try{o.prepara();fb=g.createFramebuffer();VA=g.createVertexArray();g.bindVertexArray(VA);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3,-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 g.disable(g.BLEND);tN=tex(512,512,1,2);hor('ruido',tN);tG=tex(1024,1024,1,0);hor('espiral',tG);puntos();for(const n in P)lista(n);cap=tex(2,2,0,0);if(g.getError())throw new Error('gl');o.ok=true}catch(e){o.mal=1;console.warn('Sin espacio en 3D:',e.message)}return o.ok};
c.addEventListener('webglcontextlost',e=>{e.preventDefault();o.ok=false;o.mal=1});
/* ---------- Cámara ---------- */
let W=1,H=1,q=1,C=[0,0,1],F=[0,0,-1],R=[1,0,0],V=[0,1,0],f=900,cx=0,cy=0,D=1,T=[0,0,0];
o.mide=(w,h,d)=>{W=w;H=h;q=d;const a=Math.round(w*d),b=Math.round(h*d);if(c.width!==a||c.height!==b){c.width=a;c.height=b;cK=''}};
o.cam=(t,d,az,el,x,y,fo)=>{const ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(az),ca=Math.cos(az);T=t;D=d;f=fo;cx=x;cy=y;F=[-ce*sa,-se,-ce*ca];R=[ca,0,-sa];V=[-se*sa,ce,-se*ca];C=[t[0]-F[0]*d,t[1]-F[1]*d,t[2]-F[2]*d];o.C=C;o.F=F;o.R=R;o.V=V;o.D=D;o.f=f};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],men=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],nor=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
o.pr=p=>{const r=men(p,C),z=dot(r,F),k=f/Math.max(z,D*1e-4);return[cx+dot(r,R)*k,cy-dot(r,V)*k,z>D*1e-3?k:0,z]};
/* punto del plano y=h bajo un punto de la pantalla */
o.suelo=(x,y,h=0)=>{const a=x-cx,b=cy-y,d=[F[0]*f+R[0]*a+V[0]*b,F[1]*f+R[1]*a+V[1]*b,F[2]*f+R[2]*a+V[2]*b],k=(h-C[1])/Math.min(d[1],-f*.05);return[C[0]+d[0]*k,C[2]+d[2]*k]};
/* ---------- Pintar ---------- */
const m3=(p,n,v)=>g.uniform3f(U(p,n),v[0],v[1],v[2]),m4=(p,n,...v)=>g.uniform4f(U(p,n),...v);
/* den: 0 fuera de la galaxia, 1 dentro de un sistema */
o.fondo=(den,op={})=>{const e=(o.fx?.5:.34)*(Math.max(W,H)>1000?.8:1),a=Math.max(2,Math.round(W*e)),b=Math.max(2,Math.round(H*e)),K=[C,F,cx,cy,f,den,a].join();
 g.disable(g.BLEND);if(cK!==K){cK=K;if(!cie||cie.w!==a||cie.h!==b){if(cie)g.deleteTexture(cie);cie=tex(a,b,0,0)}hacia([cie]);const p=lista('cielo');en(0,tG);en(1,tN);g.uniform1i(U(p,'uG'),0);g.uniform1i(U(p,'uN'),1);m3(p,'uC',C);m3(p,'uF',F);m3(p,'uR',R);m3(p,'uU',V);m4(p,'uV',W,H,cx,cy);m4(p,'uK',f,op.ex??(1.35-den*1.24),den,op.ne??(1-.35*(1-den)));tri();g.bindFramebuffer(g.FRAMEBUFFER,null)}
 g.viewport(0,0,c.width,c.height);{const p=lista('copia');en(0,cie);g.uniform1i(U(p,'s'),0);tri()}
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);const p=lista('puntos');m3(p,'uC',C);m3(p,'uF',F);m3(p,'uR',R);m3(p,'uU',V);m4(p,'uV',W,H,cx,cy);m4(p,'uK',f,q,.45+den*.6,op.pu??.7);g.bindVertexArray(VB);g.drawArrays(g.POINTS,0,NP)};
/* l: [[radio, ángulo, realce]] en unidades del sistema. s: centro */
o.orbitas=(s,l,col,a)=>{if(a<=.003)return;const p=lista('orbitas'),d=new Float32Array(32);l.slice(0,8).forEach((x,i)=>d.set([x[0],x[1],x[2]||0,0],i*4));g.uniform4fv(U(p,'uO'),d);m3(p,'uS',men(s,C));m3(p,'uF',F);m3(p,'uR',R);m3(p,'uU',V);m4(p,'uV',W,H,cx,cy);g.uniform2f(U(p,'uK'),f,SU);m3(p,'uL',col);g.uniform1f(U(p,'uA'),a);en(0,tN);g.uniform1i(U(p,'uN'),0);cua()};
/* x, y, r: píxeles. ti: 0 normal, 1 púlsar, 2 nebulosa, 3 agujero negro */
o.estrella=(x,y,r,col,ti,t,a,hal=1)=>{const k=ti===2?7:ti===1?11:ti===3?5.5:7,h=Math.max(r*k,3);if(x<-h||y<-h||x>W+h||y>H+h||a<=.003)return;const p=lista('estrella');g.uniform2f(U(p,'uS'),W,H);g.uniform2f(U(p,'uX'),x,y);g.uniform1f(U(p,'uH'),h);m3(p,'uL',col);m4(p,'uT',h/r,t,ti,a);g.uniform3f(U(p,'uQ'),r*q,Math.abs(F[1]),hal);en(0,tN);g.uniform1i(U(p,'uN'),0);cua()};
/* mapa de un planeta: se hornea la primera vez */
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
o.hay=(id,P)=>{const m=mapas.get(id);return!!m&&m.k===P.ball.join()+P.sea};
o.hornea=(id,P,b)=>{const k=P.ball.join()+P.sea;let m=mapas.get(id);if(m&&m.k===k)return m;if(m)o.olvida(id);const w=o.fx?1024:512;m={k,a:tex(w,w/2,1,1),b:tex(w,w/2,1,1)};g.disable(g.BLEND);hacia([m.a,m.b]);const p=lista('mapa');g.uniform3fv(U(p,'q'),new Float32Array(P.ball.flatMap(hx)));m4(p,'uP',P.sea,P.cap,P.lava?1:0,P.dark||0);g.uniform2f(U(p,'uD'),id%97+3,b===1||b===4?.58:b===5?.55:.525);tri();g.bindFramebuffer(g.FRAMEBUFFER,null);for(const t of[m.a,m.b]){g.bindTexture(g.TEXTURE_2D,t);g.generateMipmap(g.TEXTURE_2D)}g.enable(g.BLEND);mapas.set(id,m);return m};
o.olvida=id=>{const m=mapas.get(id);if(m){g.deleteTexture(m.a);g.deleteTexture(m.b);mapas.delete(id)}};o.mapas=()=>[...mapas.keys()];
/* foto del mapa de la colonia, que se pega sobre la esfera al alejarse y al volver */
o.foto=cv=>{if(cap)g.deleteTexture(cap);cap=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,cap);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v)};
/* s: centro, r: radio, luz: dirección hacia la estrella. op: gi giro, nu nubes, ci ciudades, a alfa, in inclinación del eje, k captura {f,d,b:[dir,der,arr],a,l} */
o.planeta=(id,P,s,r,luz,op)=>{const m=mapas.get(id);if(!m||op.a<=.003)return;const rel=men(s,C),z=dot(rel,F);if(z<r*1.02)return;const X=o.pr(s),d=Math.hypot(...rel),R0=f*r/Math.sqrt(Math.max(1e-30,d*d-r*r)),h=R0*(P.rg?2.6:1.55)+3;if(X[0]<-h||X[1]<-h||X[0]>W+h||X[1]>H+h)return;
 const p=lista('planeta'),A=op.in??.38,ca=Math.cos(A),sa=Math.sin(A),yw=op.ya??.5,cy_=Math.cos(yw),sy=Math.sin(yw),up=[sa*cy_,ca,sa*sy],ex=nor([up[1],-up[0],0]),ez=[ex[1]*up[2]-ex[2]*up[1],ex[2]*up[0]-ex[0]*up[2],ex[0]*up[1]-ex[1]*up[0]];
 g.uniform2f(U(p,'uS'),W,H);g.uniform2f(U(p,'uX'),X[0],X[1]);g.uniform1f(U(p,'uH'),h);g.uniform1f(U(p,'uY'),c.height);m3(p,'uO',rel.map(v=>v/r));m3(p,'uF',F);m3(p,'uR',R);m3(p,'uU',V);m3(p,'uL',nor(luz));m3(p,'uA',P.at);m4(p,'uV',cx,cy,f,q);
 g.uniformMatrix3fv(U(p,'uI'),false,[ex[0],up[0],ez[0],ex[1],up[1],ez[1],ex[2],up[2],ez[2]]);m4(p,'uT',op.gi||0,op.nu||0,op.ci||0,op.a);m4(p,'uG',P.rg?1:0,P.lava?1:0,P.dark||0,1);
 const k=op.k;if(k){m3(p,'uJ',k.b[0]);m3(p,'uQ',k.b[1]);m3(p,'uK',k.b[2]);m4(p,'uP',k.f,k.d,k.a,k.l)}else m4(p,'uP',1,9,0,0);
 en(0,m.a);en(1,m.b);en(2,tN);en(3,cap);['uM','uB','uN','uE'].forEach((n,i)=>g.uniform1i(U(p,n),i));cua()};
return o};
