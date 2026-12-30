/* Portada y llegada al planeta.
   Un solo lienzo WebGL pinta el planeta, las naves y las nubes. En la portada está quieto y girando; al empezar, la cámara baja con la
   nave, atraviesa las nubes y se abre sobre el mapa de verdad, que ya está listo debajo. No sabe nada de las reglas: velhara.js le dice
   dónde aterrizar y él avisa cuando toca suelo. Las imágenes salen de herramientas/portada. La nave es el mismo modelo que el primer edificio
   de cada pueblo: al posarse, su último fotograma cae exactamente encima de la pieza del mapa y no hay cambio que ver. */
window.VelharaInicio=(()=>{'use strict';
const V='?v='+(((document.currentScript||{}).src||'').match(/[?]v=(\d+)/)||[,''])[1],quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const lim=(v,a,b)=>v<a?a:v>b?b:v,mez=(a,b,k)=>a+(b-a)*k,sua=k=>{k=lim(k,0,1);return k*k*(3-2*k)},tr=(t,a,b)=>sua((t-a)/(b-a));
const RUI=`float R1(vec2 p){return texture2D(tR,p).r;}`;
const PLA=`precision highp float;uniform vec2 uS,uC,uF;uniform float uR,uT,uLo,uLa,uN,uZ,uA,uH,uB;uniform vec3 uL;uniform sampler2D tC,tD,tN,tR;${RUI}
float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 cielo(vec2 f){float k=max(uS.x,uS.y);vec2 u=f/k;vec3 c=mix(vec3(.030,.120,.175),vec3(.014,.052,.092),clamp(length(u-vec2(.12,.10))*1.1,0.,1.));
  float a=R1(u*.55+.1),b=texture2D(tR,u*1.3+vec2(.4,a*.18)).b,d=smoothstep(.45,.95,a*.62+b*.5);c+=d*mix(vec3(.02,.12,.14),vec3(.13,.07,.19),texture2D(tR,u*.35+.5).g)*.9;
  for(int i=0;i<2;i++){float s=i==0?22.:46.;vec2 g=f/s*(900./k)*1.4+float(i)*17.,q=floor(g);float h=hs(q+float(i)*31.);if(h>.60){vec2 o=(vec2(hs(q+7.1),hs(q+3.7))-.5)*.7;float m=pow(hs(q+11.3),i==0?3.:2.);float r=length(fract(g)-.5-o)*s;
    float br=.75+.25*sin(uT*(1.+3.*hs(q+5.))+h*40.);c+=mix(vec3(.80,.92,1.),vec3(1.,.87,.70),hs(q+19.))*(smoothstep(1.7+m,.0,r)*(.35+.65*m)+exp(-r*r*.055)*m*.20)*br;}}
  return c;}
vec4 nubes(vec2 f){/* capas que vienen hacia la cámara */if(uN<=0.)return vec4(0.);vec2 p=(f-uF)/max(uS.x,uS.y);vec4 o=vec4(0.);float r=length(p);
  for(int i=0;i<6;i++){float k=fract(uZ+float(i)/6.),e=mix(.16,2.6,k*k);vec2 u=p/e*.62+vec2(float(i)*.37,float(i)*.61);float d=R1(u)*.66+texture2D(tR,u*2.7+.3).b*.34,l=d-(R1(u+vec2(-.012,.014))*.66+.17);
    float a=smoothstep(.74-uN*.66,1.02-uN*.50,d)*smoothstep(0.,.22,k)*(1.-smoothstep(.72,1.,k))*lim(uN*1.6);vec3 c=mix(vec3(.70,.83,.88),vec3(1.),clamp(.62+l*2.6+(d-.5)*.7,0.,1.));o=mix(o,vec4(c,1.),a);}
  float t=smoothstep(.62,1.,uN);o=mix(o,vec4(mix(o.rgb,vec3(.90,.955,.965),.35),1.),t);
  /* al abrirse, primero el centro */o.a*=smoothstep(uH-.42,uH,r+(R1(p*1.4+uZ*.2)-.5)*.34);return o;}
void main(){vec2 f=vec2(gl_FragCoord.x,uS.y-gl_FragCoord.y);vec4 N=nubes(f);vec3 c=vec3(0.);
  if(uA>0.&&N.a<.995){vec2 q=(f-uC)/uR;float r2=dot(q,q),r=sqrt(r2);vec3 L=normalize(uL);c=r<1.?vec3(0.):cielo(f);float px=1.5/uR;
    if(r<1.+px){float z=sqrt(max(0.,1.-r2));vec3 n=vec3(q,z);/* giro: inclinación del eje, latitud y longitud */float ti=.30,ct=cos(ti),st=sin(ti);vec3 m=vec3(n.x*ct+n.y*st,-n.x*st+n.y*ct,n.z);float cl=cos(uLa),sl=sin(uLa);m=vec3(m.x,m.y*cl-m.z*sl,m.y*sl+m.z*cl);
      vec2 u=vec2(atan(m.x,m.z)/6.28318+uLo,acos(clamp(-m.y,-1.,1.))/3.14159);vec4 D=texture2D(tD,u);vec3 A=texture2D(tC,u).rgb;float w=D.g;vec2 e=vec2(1./2048.,1./1024.)*1.2;
      float hx=texture2D(tD,u+vec2(e.x,0.)).r-texture2D(tD,u-vec2(e.x,0.)).r,hy=texture2D(tD,u+vec2(0.,e.y)).r-texture2D(tD,u-vec2(0.,e.y)).r;
      /* de cerca se añade grano para que no se vea borroso */float cer=smoothstep(900.,3200.,uR);if(cer>0.){float g=R1(u*vec2(46.,23.))-.5,g2=texture2D(tR,u*vec2(130.,65.)).b-.5;A*=1.+(g*.5+g2*.45)*cer*(1.-w*.75);hx+=g2*.02*cer;}
      float rel=(1.-w)*4.4;vec3 nn=normalize(n+vec3(-hx*ct+hy*st,-hx*st-hy*ct,0.)*rel*(.35+.65*z));
      float ola=(texture2D(tR,u*vec2(60.,30.)+uT*.004).b-.5)*w;nn=normalize(nn+vec3(ola,ola*.7,0.)*.05);
      float d0=dot(n,L),d=dot(nn,L),dia=smoothstep(-.16,.34,d0),luz=dia*(.34+.78*max(0.,d));
      vec2 nu=u+vec2(uT*.0011,0.);float k=texture2D(tN,nu).r,ks=texture2D(tN,nu+vec2(L.x*ct-L.y*st,(L.x*st+L.y*ct))*vec2(.0055,.010)*(1.2-z*.4)).r;
      k=clamp(k*1.08+(R1(u*vec2(24.,12.)+uT*.0012)-.5)*.35*smoothstep(.05,.5,k),0.,1.);
      if(uB>0.){float q=R1(u*vec2(9.,4.5)+uT*.002)*.66+R1(u*vec2(27.,13.5)+.3)*.22+texture2D(tR,u*vec2(74.,37.)+.2).b*.12;k=clamp(k*(1.+uB*.5)+smoothstep(.70-uB*.42,1.12-uB*.34,q)*.92,0.,1.);}
      vec3 s=A*(vec3(.030,.050,.085)+luz*vec3(.98,.93,.87));vec3 H=normalize(L+vec3(0.,0.,1.));float sp=pow(max(0.,dot(nn,H)),42.);s+=w*sp*dia*vec3(1.,.93,.78)*.62;s*=1.-ks*.46*dia;
      s+=D.b*vec3(1.,.72,.34)*(1.-smoothstep(-.10,.12,d0))*1.5*(1.-k*.8);
      vec3 cn=vec3(.035,.055,.095)+dia*(.42+.72*max(0.,d0))*vec3(1.05,1.01,.97);s=mix(s,cn,k*.93);
      s=mix(s,s*vec3(1.12,.72,.55)+vec3(.05,.012,.0),smoothstep(-.12,.05,d0)*(1.-smoothstep(.05,.30,d0))*.55);
      float at=pow(1.-z,2.6);s=mix(s,vec3(.42,.83,.90)*(.10+1.05*dia),at*.82);
      s=mix(vec3(dot(s,vec3(.3,.59,.11))),s,.98);s=mix(s,vec3(.16,.40,.46)*(.12+dia),.13);c=mix(s,c,smoothstep(1.-px,1.+px,r));}
    if(r>1.-px){float g=(r-1.)*uR/(max(uS.x,uS.y)*.05),dg=dot(normalize(vec3(q,.12)),L);c+=vec3(.30,.80,.90)*(exp(-g*1.6)*.55+exp(-g*.42)*.17)*smoothstep(-.42,.75,dg)*smoothstep(1.-px,1.+px,r);}
    vec2 v=f/uS-.5;c*=1.-dot(v,v)*.34;c=c*(1.+c*.10);c+=(hs(f+uT)-.5)/255.;}
  gl_FragColor=vec4(mix(c*uA,N.rgb,N.a),max(uA,N.a));}`;
const VQ='attribute vec2 a;uniform vec2 uS,uP,uD;uniform float uG;varying vec2 v;void main(){v=a*.5+.5;float c=cos(uG),s=sin(uG);vec2 q=a*uD*.5;q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)+uP;gl_Position=vec4(q.x/uS.x*2.-1.,1.-q.y/uS.y*2.,0.,1.);}';
/* uM 0: nave, mezcla de dos fotogramas (uV y uW: esquina y tamaño de cada uno). 1: sombra. 2: llama. 3: polvo. 4: resplandor. 5: pétalo. 6: luces de la nave */
const FQ=`precision highp float;varying vec2 v;uniform sampler2D tC,tN,tR;uniform float uM,uK,uT,uG,uQ,uF;uniform vec3 uX;uniform vec4 uV,uW;${RUI}
void main(){if(uM<.5){vec4 c=texture2D(tC,uV.xy+v*uV.zw,-.6);if(uF>0.)c=mix(c,texture2D(tN,uW.xy+v*uW.zw,-.6),uF);if(c.a<.004)discard;
    /* roce con el aire: la panza se enciende */float b=smoothstep(.42,.86,v.y)*uQ,l=dot(c.rgb,vec3(.33));vec3 a=c.rgb+c.a*(vec3(1.,.40,.10)*(.28+l*.5)*b);gl_FragColor=vec4(a,c.a)*uK;}
  else if(uM<1.5){float r=length(v-.5)*2.;gl_FragColor=vec4(0.,.02,.05,1.)*smoothstep(1.,uQ,r)*uK;}
  else if(uM<2.5){float y=v.y,x=(v.x-.5)*2.,w=mix(.62,.05,pow(y,.7))*(1.+.10*sin(uT*41.+y*9.));float a=smoothstep(w,0.,abs(x))*pow(1.-y,1.25);float n=smoothstep(w*.42,0.,abs(x))*pow(1.-y,2.2);gl_FragColor=vec4(uX*a+vec3(1.)*n*.9,0.)*uK;}
  else if(uM<3.5){vec2 p=v-.5;float r=length(p)*2.,d=R1(v*.34+uG)*.7+texture2D(tR,v*.9+uG).b*.3,a=smoothstep(1.,.25,r+(.5-d)*1.1)*uK;float l=.74+.5*(d-.5)-(p.x+p.y)*.32;gl_FragColor=vec4(uX*l,1.)*a;}
  else if(uM<4.5){float r=length(v-.5)*2.;gl_FragColor=vec4(uX,0.)*pow(max(0.,1.-r),2.2)*uK;}
  else if(uM<5.5){vec2 p=(v-.5)*2.;float a=smoothstep(1.,.75,length(vec2(p.x,p.y*(1.+.25*p.x))));gl_FragColor=vec4(uX*(.82-p.y*.22),1.)*a*uK;}
  else gl_FragColor=vec4(texture2D(tC,v).rgb,0.)*uK;}`;
let cv,g=null,PP,PQ,U,Q,T={},W=1,H=1,dp=1,mal=false,vivo=false,raf=0,t0=0,listo=null,E=null,naves={},alfa=0,lento=0,ult=0;
const img=u=>new Promise((s,n)=>{const i=new Image();i.onload=()=>s(i);i.onerror=()=>n(new Error(u));i.src=u});
const tex=(f,rep,mip,src)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,f,f,g.UNSIGNED_BYTE,src);const w=rep?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,rep===2?g.REPEAT:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);if(mip)g.generateMipmap(g.TEXTURE_2D);return t};
const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('enlace');const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}return{p,u}};
/* WebGL 1 solo reduce bien imágenes de lado potencia de dos */
const cuad=(i,a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,a,b);return c};
const suave=(i,a,b)=>{g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);const t=tex(g.RGBA,0,1,cuad(i,a,b));g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);return t};
/* tren de aterrizaje: ocho fotogramas en dos filas. Se pide cuando la portada ya se ve */
const tren={};const pideT=p=>{if(!tren[p]&&g){tren[p]='va';img('assets/portada/nave-'+p+'-tren.webp'+V).then(i=>{tren[p]=i},()=>{tren[p]=''})}};
function prepara(){if(listo)return listo;cv=document.getElementById('ini');
  try{g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'high-performance'});if(!g)throw new Error('sin WebGL');const lm=PLA.replace(/lim\(uN\*1\.6\)/,'clamp(uN*1.6,0.,1.)');PP=prog('attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}',lm);PQ=prog(VQ,FQ);
    U=PP.u;Q=PQ.u;g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}
  catch(e){console.warn('Portada fija:',e.message);mal=true;cv.hidden=true;document.body.classList.add('inifija');return listo=Promise.resolve(false)}
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(vivo&&!E){mal=true;cv.hidden=true;document.body.classList.add('inifija')}vivo=false;if(E)fin()});
  const P='assets/portada/';return listo=Promise.all(['suelo','datos','nubes','ruido'].map(n=>img(P+n+'.webp'+V)).concat(['n','n-luz','t','t-luz'].map(n=>img(P+'nave-'+n+'.webp'+V)))).then(l=>{if(!g||g.isContextLost())return false;
    T.C=tex(g.RGB,1,0,l[0]);T.D=tex(g.RGB,1,0,l[1]);T.N=tex(g.RGB,1,0,l[2]);T.R=tex(g.RGB,2,1,l[3]);
    ['n','t'].forEach((n,i)=>{naves[n]=[suave(l[4+i*2],1024,1024),tex(g.RGB,0,1,cuad(l[5+i*2],256,512))]});setTimeout(()=>{pideT('n');pideT('t')},900);return true},e=>{console.warn('Portada fija:',e.message);mal=true;cv.hidden=true;document.body.classList.add('inifija');return false})}
const mide=()=>{const w=innerWidth,h=innerHeight,q=Math.min(devicePixelRatio||1,lento>1?1:1.75,Math.sqrt((lento?1.1e6:2.6e6)/(w*h)));W=w;H=h;const a=Math.round(w*q),b=Math.round(h*q);dp=a/w;if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}};
/* composición de la portada: en vertical el planeta asoma grande por abajo a la derecha; en horizontal, a la derecha. n: [x, y, eslora, rumbo] */
const comp=()=>W>H*1.05?{x:W*.70,y:H*.60,r:Math.min(H*.66,W*.36),n:[[W*.545,H*.40,H*.50,.50],[W*.855,H*.66,H*.36,.50]]}:{x:W*.60,y:H*.60,r:Math.max(W*.66,H*.30),n:[[W*.34,H*.345,Math.min(W*.70,H*.34),.46],[W*.77,H*.565,Math.min(W*.50,H*.25),.46]]};
const usa=(t,n,u)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(u,n)};
function planeta(s){g.useProgram(PP.p);g.uniform2f(U.uS,cv.width,cv.height);g.uniform2f(U.uC,s.x*dp,s.y*dp);g.uniform2f(U.uF,(s.fx??W/2)*dp,(s.fy??H/2)*dp);g.uniform1f(U.uR,s.r*dp);g.uniform1f(U.uT,s.t%3600);g.uniform1f(U.uLo,s.lo);g.uniform1f(U.uLa,s.la);g.uniform1f(U.uN,s.nub||0);g.uniform1f(U.uZ,s.nz||0);g.uniform1f(U.uA,s.a);g.uniform1f(U.uH,s.hue??-1);g.uniform1f(U.uB,s.esp||0);g.uniform3f(U.uL,-.60,-.52,.62);usa(T.C,0,U.tC);usa(T.D,1,U.tD);usa(T.N,2,U.tN);usa(T.R,3,U.tR);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
const quad=(m,x,y,w,h,a,k,q=0,c)=>{g.uniform1f(Q.uM,m);g.uniform2f(Q.uP,x*dp,y*dp);g.uniform2f(Q.uD,w*dp,h*dp);g.uniform1f(Q.uG,a);g.uniform1f(Q.uK,k);g.uniform1f(Q.uQ,q);if(c)g.uniform3f(Q.uX,...c);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
const LLA={n:[.36,.95,.80],t:[1,.55,.20]};
/* medidas del modelo, en casillas: ancho y alto de la imagen y dónde queda en ella el punto del suelo. CEN: de ahí al centro del casco. ESL: eslora */
const AN=4.6,AL=6.8,SX=2.3,SY=4.7,CEN=1.95,ESL=5.3,TOB={n:[[0,-.45,.62]],t:[[-1.3,-.42,.50],[1.3,-.42,.50],[0,-.45,.55]]};
const conQ=t=>{g.useProgram(PQ.p);g.uniform2f(Q.uS,cv.width,cv.height);g.uniform1f(Q.uT,t%3600);usa(T.R,3,Q.tR)};
/* x, y: centro del casco. z: píxeles por casilla. a: rumbo, 0 hacia arriba. o: k opacidad, f fuerza del motor, q roce, v tren de 0 a 1, l luces */
function nave(n,x,y,z,a,o={}){const N=naves[n];if(!N)return;const k=o.k??1,c=Math.cos(a),s=Math.sin(a),en=(X,Y)=>[x+(X*c-Y*s)*z,y+(X*s+Y*c)*z],f=(o.f??1)*(.90+.10*Math.sin(o.t*37+x));
  if(f>.02)for(const[X,Y,w]of TOB[n]){const L=(1.2+1.9*f)*w*2.0,q=en(X,Y+CEN+L/2-.30),e=en(X,Y+CEN+.05);quad(2,q[0],q[1],w*z*1.5,L*z,a,k*Math.min(1,f*1.6),0,LLA[n]);quad(4,e[0],e[1],w*z*4.2,w*z*4.2,0,k*.50*Math.min(1,f),0,LLA[n])}
  const d=en(AN/2-SX,AL/2-SY+CEN),v=lim(o.v||0,0,1)*8,i=Math.min(7,Math.floor(v)),hay=v>0&&typeof tren[n]==='object';
  if(hay&&!N[2])N[2]=suave(tren[n],2048,2048);const m=j=>[(j%4)/4,(j>>2)/2,.25,.5];
  if(hay&&i>0){usa(N[2],0,Q.tC);usa(N[2],1,Q.tN);g.uniform4f(Q.uV,...m(i-1))}else{usa(N[0],0,Q.tC);usa(hay?N[2]:N[0],1,Q.tN);g.uniform4f(Q.uV,0,0,1,1)}g.uniform4f(Q.uW,...(hay?m(i):[0,0,1,1]));g.uniform1f(Q.uF,hay?v-i:0);
  quad(0,d[0],d[1],AN*z,AL*z,a,k,o.q||0);const l=(o.l??1)*(.42+.16*Math.sin(o.t*1.7+(n==='n'?0:2)))*(n==='t'?.42:1);if(l>.01){usa(N[1],0,Q.tC);quad(6,d[0],d[1],AN*z,AL*z,a,k*l)}}
const flotar=(t,i)=>[Math.sin(t*.42+i*2.1)*.012+Math.sin(t*.23+i)*.008,Math.sin(t*.35+i*1.3+1)*.013];
const LO0=.985,LA0=-.30;let est=null;
function portada(t){const c=comp();est={x:c.x,y:c.y,r:c.r,t,lo:LO0+t*.0042,la:LA0,a:1};planeta(est);conQ(t);
  [['t',c.n[1],3],['n',c.n[0],0]].forEach(([p,q,i])=>{const b=quieto?[0,0]:flotar(t,i),m=Math.min(W,H);nave(p,q[0]+b[0]*m,q[1]+b[1]*m,q[2]/ESL,q[3]+b[0]*1.5,{t})})}
/* ---------- la bajada ----------
   E.p pueblo ('' sin nave), E.ok el mapa está listo, E.des() da en cada fotograma el sitio del suelo {x, y, e} y E.suelo() se llama al tocar */
const AIR=3.1;
/* nubes que pasan por delante de la nave: suben porque ella baja */
function jirones(q,k,m){if(k<=0)return;for(let i=0;i<9;i++){const u=(q*(.55+.07*(i%4))+i*.273)%1,s=m*(.55+.12*(i%3)),a=Math.sin(u*Math.PI);quad(3,W/2+Math.sin(i*2.7)*W*.46,H*(1.15-u*1.3),s*1.5,s,i*.9,k*a*.42,0,[1.02,1.06,1.08])}}
function bajada(t,dt){E.t+=dt;const c=comp(),q=E.t,n=E.p,cx=W/2,cy=H*.45,m=Math.min(W,H),Z0=Math.min(H*.40,W*.86)/ESL;
  if(E.f===0){/* hacia el planeta. Las nubes de la cámara no salen hasta que el planeta tapa todo el cielo: antes solo se espesan las suyas */
    const k=tr(q,0,AIR),R=c.r*Math.exp(Math.log(15)*k*k*(1.6-.6*k)),gx=mez(c.x,cx,tr(q,0,1.5)),gy=mez(c.y,cy+R*.10,tr(q,0,1.6)),le=Math.hypot(Math.max(gx,W-gx),Math.max(gy,H-gy))/R;
    if(le<.96&&!E.nu)E.nu=q;const nu=E.nu?tr(q,E.nu,AIR-.05):0,esp=sua((1.02-le)/.72);
    planeta({x:gx,y:gy,r:R,t,lo:E.lo+q*.0042,la:LA0,a:1,nub:nu,esp,nz:E.nz+=dt*(.18+.5*nu),fx:cx,fy:cy});conQ(t);
    if(n){const i=n==='n'?0:1,o=c.n[i],w=c.n[1-i],u=tr(q,0,1.9),z=mez(o[2]/ESL,Z0,u),sh=q>1.6&&q<AIR?Math.sin(q*47)*1.5*tr(q,1.6,2.2):0,ido=tr(q,0,1.2);if(ido<1){const O=n==='n'?'t':'n',d=ido*ido*m*1.7;nave(O,w[0]+Math.sin(w[3]+.4)*d,w[1]-Math.cos(w[3]+.4)*d,w[2]/ESL,w[3]+ido*.4,{t,k:1-tr(q,.7,1.2),f:1+ido*.6})}
      nave(n,mez(o[0],cx,u)+sh,mez(o[1],cy,u)+sh*.6,z,mez(o[3],0,u),{t,f:1+u*.35,q:tr(q,1.5,2.2)*(1-tr(q,2.7,AIR+.3))})}
    if(n)jirones(q,E.nu?tr(q,E.nu+.25,AIR-.3):0,m);
    const ya=E.ok&&(!n||typeof tren[n]==='object'||tren[n]===''||q>AIR+5);if(n)pideT(n);
    if(q>=AIR&&(ya||q>AIR+12)){E.f=1;E.t=0;E.abre()}return}
  /* se abren las nubes sobre el mapa */
  const d=E.des(),h=mez(-.35,1.35,tr(q,.05,1.55)),nu=1-tr(q,.7,1.9)*.9;g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);if(q<1.9)planeta({x:0,y:0,r:1,t,lo:0,la:0,a:0,nub:nu,nz:E.nz+=dt*.5,hue:h,fx:d.x,fy:d.y-(n?d.e*CEN:0)});conQ(t);
  if(!n){if(q>1.9)fin();return}
  /* TC: toca suelo. TS: el mapa enseña su pieza, debajo de este mismo fotograma. Los naiu se posan; los torek caen a plomo y frenan al final */
  const T_=n==='t',TC=T_?3.2:3.5,TS=TC+.34,k=lim(q/TC,0,1),b=1-Math.pow(1-k,T_?1.9:2.5),z=mez(Z0,d.e,sua(lim(q/(TC-.45),0,1))),G_=d.y-CEN*z,hh=Math.max(0,1-b),alt=hh*(T_?7.5:6.2),en=tr(q,0,1.5);
  const bot=q>TC?-.075*Math.sin(lim((q-TC)/.34,0,1)*Math.PI)*(T_?1.4:1):0,X=mez(cx,d.x,tr(q,0,2.0)),Y=mez(cy,G_-alt*.8*z,en)-bot*z,v=tr(q,TC-1.25,TC);
  const N=26,e=d.e*4,pol=(i,r,s,K,col)=>quad(3,d.x+Math.cos(i*2.4)*r,d.y+Math.sin(i*2.4)*r*.72,s,s,i*1.7,K,0,col),A=E.col||[.93,.85,.68];
  /* la sombra espera en el suelo y se junta con la nave al llegar */
  if(q<TS+.3){const f=tr(q,.8,1.7)*(1-tr(q,TS,TS+.3)),w=1+alt*.10,x=d.x+(.62*alt+.55)*z*en,y=d.y-(.52*alt+.45)*z*en;quad(1,x,y,3.9*z*w,2.5*z*w,-.62,f*(.50-hh*.22),.55-hh*.5);quad(1,d.x+.62*alt*z,d.y-.52*alt*z,3.3*z*w,2.7*z*w,0,f*(.42-hh*.2),.6-hh*.5)}
  if(v>0&&q<TC)for(let i=0;i<N;i++){const u=(q*1.7+i*.137)%1;pol(i,e*(.24+u*.70),e*(.20+u*.46),v*(1-u)*Math.min(1,u*6)*.55,A)}
  if(q>=TS&&!E.toco){E.toco=1;E.suelo()}
  const sw=1-tr(q,TS+.05,TS+.45);if(sw>0)nave(n,X,Y,z,Math.sin(q*2.1)*.035*hh,{t,k:sw,f:q<TC?mez(1.25,.75,b):.75*(1-tr(q,TC,TC+.2)),v:tr(q,TC-2.1,TC-.65),l:sw*(1-tr(q,TC,TS))});
  if(q<1.3)jirones(q+AIR,1-tr(q,.5,1.3),m);
  if(q>=TC){const u=(q-TC)/1.6;if(u>=1){fin();return}
    for(let i=0;i<N+14;i++){const j=(i*37%19)/19,r=e*(.20+(1-Math.pow(1-u,2.4))*(.70+j*.75));pol(i,r,e*(.42+u*.70)*(.7+j*.5),Math.min(1,u*9)*Math.pow(1-u,1.5)*.95,i%3?A:[A[0]*.93,A[1]*.92,A[2]*.92])}
    if(n==='n'&&u<.95)for(let i=0;i<16;i++){const j=(i*53%17)/17,U=u/.95,r=e*(.32+(1-Math.pow(1-U,2.2))*(.45+j*.7)),s=e*(.030+.026*j)*(1-U*.5);quad(5,d.x+Math.cos(i*1.7+U*.6)*r,d.y+Math.sin(i*1.7+U*.6)*r*.7-Math.sin(Math.min(1,U*1.4)*3.14)*e*(.18+j*.3),s*1.9,s,i+U*7,Math.min(1,(1-U)*2.4),0,i%3?[1,.62,.74]:[.96,.86,.90])}}}
function fin(){if(!E)return;const e=E;E=null;if(!e.toco)e.suelo();apaga();e.fin()}
function ciclo(ts){if(!vivo)return;raf=requestAnimationFrame(ciclo);if(document.hidden)return;const dt=Math.min(.05,(ts-ult)/1000||0);if(ult&&!E){const r=ts-ult;ciclo.m=(ciclo.m||16)*.94+Math.min(200,r)*.06;ciclo.n=(ciclo.n||0)+1;if(ciclo.n>50&&ciclo.m>34&&lento<2){lento++;ciclo.n=0;ciclo.m=16}}ult=ts;t0+=dt;mide();g.viewport(0,0,cv.width,cv.height);
  try{E?bajada(t0,dt):portada(t0)}catch(e){console.error(e);if(E)fin();else apaga();return}
  if(alfa<1){alfa=Math.min(1,alfa+dt*1.8);cv.style.opacity=sua(alfa)}if(quieto&&!E&&alfa>=1){vivo=false}}
function enciende(){if(vivo||mal)return;vivo=true;ult=0;cv.hidden=false;raf=requestAnimationFrame(ciclo)}
function apaga(){vivo=false;cancelAnimationFrame(raf);if(cv)cv.hidden=true}
return{
  /* portada: devuelve si hay escena viva */
  muestra(){return prepara().then(ok=>{if(ok&&!E)enciende();return ok})},
  oculta(){if(!E)apaga()},
  get bajando(){return!!E},
  /* nublado: las nubes lo cubren todo */
  get nublado(){return!!E&&(E.f===1||E.t>=AIR-.1)},
  /* tapa: todavía no se ve nada del mapa */
  get tapa(){return!!E&&E.f===0},
  /* o: p pueblo o '', des, suelo, fin, abre, col. Devuelve una función para avisar de que el mapa ya está */
  baja(o){if(mal||!g||g.isContextLost()||quieto||!naves.n)return null;E={t:0,f:0,nz:0,ok:0,toco:0,abre(){},...o,lo:est?est.lo:LO0};alfa=1;cv.style.opacity=1;if(!vivo)enciende();cv.hidden=false;return()=>{if(E)E.ok=1}},
  salta(){if(!E)return;if(E.f===0){if(E.ok){E.f=1;E.t=E.p?1.9:1.2;E.abre()}else E.t=Math.max(E.t,AIR)}else fin()},
  foto(t=8){t0=t;mide();g.viewport(0,0,cv.width,cv.height);portada(t)}
}})();
