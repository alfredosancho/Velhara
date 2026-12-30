// Todos los cascos: un chasis por nave (común a todos) y un oficio por pueblo o facción
import * as N from './naves.js';
const {THREE,F,RB,TAU,VE,VC,OR,CAL,spl,casco,piel,forro,linea,aro,tob,lente,vainaN,luces,antena,CR,MOR,cascoT,cupT,PI_,COB,VDG,EA,cascoP,pua,HU_,ER,seed,rnd,G,add,ball,ring,lathe,V,tube,m,GLOW}=N;
const S=2,prof=(W,k,b)=>W.map(w=>w*k+b);
/* color liso con brillo */
const liso=(c,b=.5,sh=50)=>new THREE.MeshPhongMaterial({color:c.replace('!',''),specular:new THREE.Color().setScalar(b),shininess:sh,side:2,userData:{glow:0}});
const luz=(c,e)=>()=>m(c,e);
/* ---------- oficios ----------
 casco(g,x,z0,z1,W,i)  cuerpo o costado; i distingue piezas. Devuelve su superficie
 cup: cúpula o depósito; bah: bahía de cazas; ptr: puente; ala; mor: morro; tob: tobera; pie: plataforma suelta */
const O={};
O.n={y:.10,casco(g,x,z0,z1,W,i){const cs=[CR,MOR,['#a4c474','#e3ecc6','#fbf4e6','#e3ecc6','#a4c474'],['#e98fb2','#f7dbe2','#e98fb2']][i%4],mx=Math.max(...W);const f=vainaN(g,x,z0,z1,W,prof(W,.92,.02),cs,Math.max(7,Math.round(mx*22)),.08);luces(g,f,x?[.5]:[.22,.78],.14,.88,Math.max(4,Math.round((z1-z0)*3.2)),.034);return f},
 cup(g,x,y,z,r,i){F.gajo(g,x,y-r*.35,z,r,r*1.05,[['#ffd9e4','#f08aa8','#c4508a'],['#ecdcff','#b98bd8','#7a4fae'],['#eef6cf','#b7d777','#5b8a3f']][i%3],{n:9,punta:0});ball(g,r*.2,x,y+r*.70,z,m(...GLOW.n))},
 bah(g,x,y,z,r){F.roseta(g,x,y-.02,z,8,r*1.35,r*.95,['#e2688c','#ffc6d4'],{sube:.45,cae:.45,nervio:'#fff0f4'});ring(g,r*.55,r*.12,x,y+.05,z,'!#8dbb63');const o=ball(g,r*.46,x,y+.03,z,m('#c9f7ee','#3fb8ac'));o.scale.y=.35},
 ptr(g,x,y,z,r){lente(g,x,y,z,r,r*1.9,'!#8dbb63',m('#c9f7ee','#59e0d0'))},
 ala(g,x,z,a,L,w,i){for(const k of[-1,1])F.hoja(g,k*x,.08,z,k>0?a:Math.PI-a,L,w,['#e2688c',VE,'#a873c8'][i%3],{borde:['#ffd3df',VC,'#ecd3f6'][i%3],nervio:'#f4fbdc',sube:.12,cae:.14,pliega:.12,onda:.02,ancho:.46,br:.2})},
 mor(g,z,w){antena(g,w*.5,z+.32,w*.5+.36,z+.02,.16)},tob(g,x,z,r){tob(g,x,z-.08,r,'#e2688c','#ffc6d4',m('#c8fff0','#5affe0'),1)},
 pie(g,x,z){tube(g,[[x*.45,.06,z+.02],[x*.8,.16,z],[x,.10,z]],.05,'!#8fbf62',12);F.gajo(g,x,.02,z,.16,.2,['#5b8a3f','#a8d264','#e3ecc6'],{n:7,punta:0})},caja(g,x,y,z,w,d,i){const f=vainaN(g,x,z-d/2,z+d/2,[w*.30,w*.46,w*.5,w*.5,w*.46,w*.30],[.2,.32,.36,.36,.32,.2],[['#e3ecc6','#fbf4e6','#e3ecc6'],MOR,CR][i%3],7,.04);tube(g,[[x-w*.5,.12,z],[x,.44,z],[x+w*.5,.12,z]],.035,'!#8fbf62',14)}};
O.t={y:.12,casco(g,x,z0,z1,W,i){const mx=Math.max(...W),L=z1-z0,p=i%2;const f=cascoT(g,x,z0,z1,W,prof(W,.86,.04),p?VDG:PI_,Math.max(5,Math.round(L/(p?.19:.21))),.21,p?.05:.10,p?{ge:F.TEJA,al:1.15,le:.12,gr:.05,br:.2}:{});for(const v of L>2?[.08,.36,.64,.93]:[.10,.90])aro(g,f,v,.03+mx*.035,OR,.03);return f},
 cup(g,x,y,z,r,i){cupT(g,x,y-r*.12,z,r,[COB,VDG,['#f29058','#cb4d30','#8d3222']][i%3])},
 bah(g,x,y,z,r){add(g,new RB(r*1.9,.14,r*2,3,.04),CAL,x,y,z);add(g,new RB(r*1.45,.06,r*1.55,2,.02),'!#2a2530',x,y+.07,z);for(let k=0;k<3;k++)add(g,new RB(r*1.2,.03,r*.14,2,.01),EA(),x,y+.10,z+(k-1)*r*.45);for(const a of[-1,1])for(const b of[-1,1])ball(g,r*.14,x+a*r*.82,y+.09,z+b*r*.86,OR)},
 ptr(g,x,y,z,r){lente(g,x,y,z,r,r*1.7,OR,m('#ffd9a0','#ffa04a'))},
 ala(g,x,z,a,L,w){for(const k of[-1,1]){const s=G();g.add(s);s.position.set(k*(x+Math.cos(a)*L*.5),0,z+Math.sin(a)*L*.5);s.rotation.y=k>0?Math.PI/2-a:-(Math.PI/2-a);const f=cascoT(s,0,-L*.55,L*.5,[w*.28,w*.42,w*.4,w*.3,w*.12],[.15,.2,.2,.16,.08],VDG,Math.max(4,Math.round(L/.18)),.2,.04,{ge:F.TEJA,al:1.15,le:.12,gr:.05,br:.2});aro(s,f,.12,.04,OR,.03)}},
 mor(g,z,w){F.gema(g,0,.08,z+.16,.05+w*.22,.34+w*.3,'#8fe9ff',-1.35);if(w>.35)for(const k of[-1,1])F.gema(g,k*w*.6,.08,z+.2,.07,.26,'#c79af0',-1.25,-k*.3)},tob(g,x,z,r){tob(g,x,z,r,'!#cb6c3c',OR,EA())},
 pie(g,x,z){add(g,new RB(Math.abs(x)*.6,.12,.14,3,.03),CAL,x*.7,.05,z);F.torre(g,.15,.17,.14,x,0,z,['#5b6080','#8287a6','#aeb2ca'],{cor:0});},caja(g,x,y,z,w,d,i){F.tejado(g,w*.92,d*.9,.26,x,.24,z,[COB,VDG,COB][i%3].slice().reverse());add(g,new RB(w*.95,.24,d*.95,3,.04),'!#6a6f90',x,.12,z)}};
O.p={y:.10,casco(g,x,z0,z1,W,i){const mx=Math.max(...W),L=z1-z0,f=cascoP(g,x,z0,z1,W,prof(W,.86,.03),Math.max(4,Math.round(L/.34)),Math.min(.42,.2+mx*.3),.07);for(const v of L>2?[.12,.45,.8]:[.2,.82])aro(g,f,v,.03+mx*.03,HU_,.03);return f},
 cup(g,x,y,z,r,i){const b=ball(g,r,x,y,z,'!#8a4a30');b.scale.y=.6;ring(g,r*1.0,.05,x,y,z,HU_);for(let k=0;k<8;k++)ball(g,.035,x+Math.cos(k*.785)*r*.8,y+r*.36,z+Math.sin(k*.785)*r*.8,'!#d8cdb8');lathe(g,[[r*.3,0],[r*.34,r*.2],[r*.2,r*.24]],x,y+r*.5,z,HU_,20);ball(g,r*.17,x,y+r*.72,z,ER())},
 bah(g,x,y,z,r){add(g,new RB(r*1.8,.12,r*2,3,.03),HU_,x,y,z);for(const k of[-1,1])for(let j=0;j<4;j++)add(g,new RB(r*.26,.05,r*.36,2,.01),j%2?'!#2a2422':'!#e0a43a',x+k*r*.72,y+.06,z+(j-1.5)*r*.46);add(g,new RB(r*.9,.04,r*1.6,2,.02),'!#1c1615',x,y+.05,z);add(g,new RB(r*.7,.03,r*.16,2,.01),ER(),x,y+.075,z+r*.6)},
 ptr(g,x,y,z,r){lente(g,x,y,z,r*1.1,r*1.5,HU_,m('#ffd27a','#ff9a3a'))},
 ala(g,x,z,a,L,w){for(const k of[-1,1]){const s=G();g.add(s);s.position.set(k*(x+Math.cos(a)*L*.5),0,z+Math.sin(a)*L*.5);s.rotation.y=k>0?-Math.PI/2-a:Math.PI/2+a;cascoP(s,0,-L*.55,L*.5,[.03,w*.2,w*.34,w*.42,w*.36],[.03,.10,.16,.2,.16],Math.max(3,Math.round(L/.3)),.3,.04);pua(s,0,.06,-L*.6,.07,.34,-1.57,0)}},
 mor(g,z,w){for(const k of[-1,1])pua(g,k*(.05+w*.4),.12,z-.02,.06+w*.08,.40,-1.57,k*.10)},tob(g,x,z,r){tob(g,x,z,r,HU_,'!#b8653c',ER())},
 pie(g,x,z){tube(g,[[x*.4,.1,z],[x*.9,.12,z]],.06,HU_,6);lathe(g,[[.18,0],[.18,.1],[.13,.14],[0,.14]],x,.04,z,'!#7a5648',24)},caja(g,x,y,z,w,d,i){add(g,new RB(w*.95,.34,d*.92,4,.05),['!#a3492a','!#6d6460','!#c4832f'][i%3],x,.18,z)}};
/* sindicato ohm: loza clara, bobinas y luz magenta */
const LZ=()=>liso('#cfc3b4',.4,60),MG=luz('#ffc4f0','#ff52c8'),VI='!#5a3a72',LA='!#c9a24e';
O.o={y:.10,casco(g,x,z0,z1,W,i){const f=casco(x,z0,z1,W,prof(W,.80,.03),.07),L=z1-z0,mx=Math.max(...W);F.malla(g,56,70,f,(u,v)=>F.tramo(i%2?['#8d79a6','#b9a8c9','#8d79a6']:['#c4a9ba','#ddd0c2','#e2d6c8','#c0aecb'],v),F.pinta(0,.55,1));const n=Math.max(3,Math.round(L/.34));for(let k=1;k<n;k++){const v=k/n;if(i%2)for(let q=-1;q<2;q++)aro(g,f,v+q*.018,.018+mx*.012,LA,.02);else{aro(g,f,v,.014,'!#8b7a93',.004)}}linea(g,f,i%2?.5:.26,.10,.92,.022,MG(),.01);if(!(i%2))linea(g,f,.74,.10,.92,.022,MG(),.01);return f},
 cup(g,x,y,z,r){ring(g,r,.07,x,y,z,LA);ring(g,r*.82,.05,x,y+.07,z,VI);const b=ball(g,r*.74,x,y,z,m('#ffd6f4','#d43fa8'));b.scale.y=.7;for(let k=0;k<6;k++){const a=k*1.047;tube(g,[[x+Math.cos(a)*r*.95,y+.05,z+Math.sin(a)*r*.95],[x+Math.cos(a)*r*.6,y+r*.5,z+Math.sin(a)*r*.6],[x,y+r*.62,z]],.028,'!#e6dccd',10)}},
 bah(g,x,y,z,r){for(let k=0;k<3;k++)ring(g,r*(.95-.2*k),.045,x,y+.03+k*.03,z,k%2?VI:LA);const b=ball(g,r*.5,x,y+.02,z,m('#e9c8ff','#8a4ad8'));b.scale.y=.3},
 ptr(g,x,y,z,r){lente(g,x,y,z,r,r*2.1,VI,MG())},
 ala(g,x,z,a,L,w){for(const k of[-1,1]){const p=[];for(let i=0;i<=12;i++){const t=i/12;p.push([k*(x+Math.cos(a+t*1.1-.4)*L*t),.12,z+Math.sin(a+t*1.1-.4)*L*t])}tube(g,p,.07,'!#e6dccd',30);const q=p[12];ball(g,.15,q[0],.14,q[2],MG());ring(g,.19,.04,q[0],.14,q[2],LA)}},
 mor(g,z,w){const b=ball(g,.07+w*.12,0,.10,z,MG());b.scale.z=1.8;for(let k=0;k<3;k++){const o=ring(g,.08+w*.25+k*.05,.022,0,.08,z+.16+k*.11,LA);o.rotation.x=0}},tob(g,x,z,r){tob(g,x,z,r,VI,LA,MG())},
 pie(g,x,z){tube(g,[[x*.4,.1,z],[x*.9,.12,z]],.05,'!#e6dccd',6);lathe(g,[[.17,0],[.19,.06],[.15,.14],[0,.14]],x,.04,z,LZ(),28);ring(g,.17,.025,x,.12,z,LA)},caja(g,x,y,z,w,d){add(g,new RB(w,.3,d,5,.1),LZ(),x,.16,z)}};
/* enjambre: caparazón, espinas y ojos */
const QT=['#4a2a3c','#7d4254','#a85c5c','#6a3a4c'],QT2=['#5a2a1c','#9a4e26','#cf8436','#7a3f22'],OJ=luz('#ffe2a0','#ff9a2a'),NG='!#1f1218';
O.e={y:.10,casco(g,x,z0,z1,W,i){const f=casco(x,z0,z1,W,prof(W,.95,.03),.08),L=z1-z0,mx=Math.max(...W);F.malla(g,40,50,(u,v)=>{const q=f(u,v);return[x+(q[0]-x)*.93,q[1]*.93,q[2]]},()=>F.col('#170d13'),F.pinta(1,.05,1));forro(g,f,Math.max(5,Math.round(L/.24)),.20+mx*.30,i%2?QT2:QT,F.ESC,1,{al:1.9,gr:.055+mx*.04,le:.22,br:.5,o_an:.58,v0:.0,v1:1});return f},
 cup(g,x,y,z,r,i){const b=ball(g,r,x,y,z,'!#6b3318');b.scale.y=.6;const o=ball(g,r*.74,x,y+r*.22,z,OJ());o.scale.y=.5;for(let k=0;k<7;k++){const a=k*.898;const q=add(g,new THREE.ConeGeometry(r*.13,r*.7,10),NG,x+Math.cos(a)*r*1.12,y+.06,z+Math.sin(a)*r*1.12);q.rotation.set(0,-a,-1.25)}},
 bah(g,x,y,z,r){for(let k=0;k<7;k++){const a=k*1.047,q=k?r*.62:0,X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;ring(g,r*.30,r*.10,X,y+.03,Z,'!#8a7a3a');const o=ball(g,r*.25,X,y,Z,m('#ffb060','#a8480f'));o.scale.y=.3}},
 ptr(g,x,y,z,r){for(const k of[-1,1]){const o=ball(g,r*.72,x+k*r*1.05,y,z,OJ());o.scale.y=.7;ring(g,r*.76,.03,x+k*r*1.05,y,z,NG);ball(g,r*.22,x+k*r*1.05,y+r*.48,z-r*.1,'!#1a0c06')}},
 ala(g,x,z,a,L,w,i){for(const k of[-1,1]){const p=[],n=[];for(let j=0;j<=10;j++){const t=j/10;p.push([k*(x+Math.cos(a)*L*t),.14+.12*Math.sin(t*3),z+Math.sin(a)*L*t-Math.sin(t*3.14)*.10*L])}tube(g,p,.09*(.5+w),'!#8f4a24',24);F.hoja(g,k*x,.07,z,k>0?a:Math.PI-a,L*1.05,w,'#6a3444',{borde:'#24121a',nervio:'#e08a3a',sube:.12,cae:.12,pliega:.15,onda:.10,ancho:.5,br:.45});const q=p[10],o=add(g,new THREE.ConeGeometry(.07,.36,12),NG,q[0]+k*Math.cos(a)*.14,.14,q[2]+Math.sin(a)*.14);o.rotation.set(0,k>0?-a:Math.PI+a,-1.57)}},
 mor(g,z,w){for(const k of[-1,1])tube(g,[[k*(.06+w*.5),.1,z+.26],[k*(.22+w*.6),.14,z-.02],[k*(.10+w*.2),.12,z-.24]],.055+w*.04,'!#c27a34',20)},tob(g,x,z,r){const s=G();g.add(s);for(let k=0;k<7;k++){const a=k*.898;tube(s,[[x+Math.cos(a)*r*.5,.12+Math.sin(a)*r*.5,z-.2],[x+Math.cos(a)*r*1.1,.12+Math.sin(a)*r*1.0,z],[x+Math.cos(a)*r*.8,.12+Math.sin(a)*r*.7,z+r*.9]],r*.22,k%2?'!#6b3318':'!#8f4a24',10)}const b=ball(s,r*.6,x,.12,z+.02,OJ());b.scale.z=.6},
 pie(g,x,z){tube(g,[[x*.4,.08,z+.05],[x*.75,.2,z],[x,.1,z]],.07,'!#7a4048',10);const b=ball(g,.18,x,.08,z,'!#6b3318');b.scale.y=.6},caja(g,x,y,z,w,d){const b=ball(g,w*.5,x,.12,z,'!#7a4048');b.scale.z=d/w}};
/* coro de cristal: agujas talladas con luz dentro */
const K1=['#d9f6ff','#8fd0ec','#5f9fd0','#bfe9f8'],K2=['#e6dcff','#a99be8','#7a6fc8','#d5cbff'],LC=luz('#e8fdff','#7fe6ff'),PLT='!#a9b8c8';
const talla=(g,f,cs,nu,nv)=>{const P=[],K=[];const t=(...q)=>{const c=F.mix(cs[Math.floor(rnd()*cs.length)],'#ffffff',rnd()*.18);for(const a of q){P.push(...a);K.push(c.r,c.g,c.b)}};for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=f(i/nu,j/nv),b=f((i+1)/nu,j/nv),c=f(i/nu,(j+1)/nv),d=f((i+1)/nu,(j+1)/nv);if((i+j)%2){t(a,c,b);t(b,c,d)}else{t(a,c,d);t(a,d,b)}}const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(P,3));e.setAttribute('color',new THREE.Float32BufferAttribute(K,3));e.computeVertexNormals();const mt=new THREE.MeshPhongMaterial({vertexColors:true,side:2,specular:new THREE.Color().setScalar(.9),shininess:70});mt.userData={glow:0};return add(g,e,mt)};
const aguja=(g,x0,z0,x1,z1,w,h,c)=>{const L=Math.hypot(x1-x0,z1-z0),s=G();g.add(s);s.position.set(x0,.05,z0);s.rotation.y=-Math.atan2(z1-z0,x1-x0)-Math.PI/2;talla(s,casco(0,0,-L,[w*.5,w*.9,w,w*.92,w*.66,.004],[h*.5,h*.9,h,h*.9,h*.6,.004],0,.9),c||K1,6,5);};
O.c={y:.10,casco(g,x,z0,z1,W,i){const f=casco(x,z0,z1,W,prof(W,.95,.03),.06,.92),L=z1-z0;talla(g,f,i%2?K2:K1,i%2?6:8,Math.max(5,Math.round(L/.36)));for(const v of L>2?[.3,.62,.94]:[.5])aro(g,f,v,.03,PLT,.02);return f},
 cup(g,x,y,z,r,i){ring(g,r,.05,x,y,z,PLT);const e=new THREE.IcosahedronGeometry(r*.8,1),o=add(g,e,m('#e4fbff','#58c4ec'),x,y+.03,z);o.scale.y=.75;for(let k=0;k<6;k++){const a=k*1.047+.3;F.gema(g,x+Math.cos(a)*r*.98,y-.02,z+Math.sin(a)*r*.98,r*.17,r*.55,k%2?'#8fe9ff':'#c79af0',Math.sin(a)*.6,-Math.cos(a)*.6)}},
 bah(g,x,y,z,r){ring(g,r*.9,.06,x,y+.03,z,PLT);const b=ball(g,r*.72,x,y+.01,z,m('#d8d0ff','#6a5ad8'));b.scale.y=.2;for(let k=0;k<6;k++){const a=k*1.047;F.gema(g,x+Math.cos(a)*r*.9,y+.03,z+Math.sin(a)*r*.9,r*.13,r*.4,'#8fe9ff')}},
 ptr(g,x,y,z,r){const s=add(g,new THREE.OctahedronGeometry(1,0),LC(),x,y,z);s.scale.set(r,r*.7,r*2)},
 ala(g,x,z,a,L,w,i){for(const k of[-1,1]){aguja(g,k*x,z,k*(x+Math.cos(a)*L),z+Math.sin(a)*L,w*.30,.2,i%2?K2:K1);aguja(g,k*x,z+.1,k*(x+Math.cos(a+.35)*L*.62),z+.1+Math.sin(a+.35)*L*.62,w*.2,.16,K2)}},
 mor(g,z,w){},tob(g,x,z,r){tob(g,x,z,r,PLT,'!#9fb6d8',LC())},
 pie(g,x,z){aguja(g,x*.3,z,x*1.15,z,.13,.14,K2);lathe(g,[[.17,0],[.18,.08],[.13,.13],[0,.13]],x,.04,z,PLT,8)},caja(g,x,y,z,w,d){aguja(g,x,z+d*.5,x,z-d*.5,w*.5,.3)}};
/* clanes de la forja: hierro negro, latón y hornos */
const FE=['#6a635b','#8f867a','#55504b','#a3773a','#9c9386','#756d64'],LT_='!#d99a2e',HO=luz('#ffd58a','#ff7a1a'),HI='!#2b2826';
O.f={y:.12,casco(g,x,z0,z1,W,i){const f=casco(x,z0,z1,W.map(w=>w),prof(W,.70,.10),.05,.42),L=z1-z0,mx=Math.max(...W);piel(g,(u,v)=>{const q=f(u,v);return[x+(q[0]-x)*.96,q[1]*.95,q[2]]},['#2b2826','#2b2826'],0,.05);forro(g,f,Math.max(3,Math.round(L/.36)),.30+mx*.12,FE,N.CHG,0,{al:.96,gr:.06,le:0,br:.5,mix:.9,o_an:.96});for(const v of L>2?[.10,.5,.9]:[.12,.88])aro(g,f,v,.045,LT_,.03);const n=Math.round(L/.3);for(const u of[.10,.90])for(let k=0;k<n;k++){const q=f(u,(k+.5)/n);ball(g,.032,q[0],q[1]+.05,q[2],LT_)}return f},
 cup(g,x,y,z,r,i){lathe(g,[[r,0],[r*1.02,.10],[r*.9,.18],[r*.86,.26],[r*.55,.30],[r*.5,.22]],x,y-.08,z,'!#6b645c',36);ring(g,r*.96,.04,x,y+.02,z,LT_);const b=ball(g,r*.5,x,y+.06,z,HO());b.scale.y=.4;for(let k=0;k<4;k++)add(g,new RB(r*1.1,.04,.05,2,.01),HI,x,y+.20,z).rotation.y=k*.785},
 bah(g,x,y,z,r){add(g,new RB(r*1.95,.16,r*2,3,.04),'!#6b645c',x,y,z);add(g,new RB(r*1.5,.05,r*1.55,2,.02),HI,x,y+.08,z);for(let k=0;k<4;k++)add(g,new RB(r*1.4,.03,r*.10,2,.01),k%2?HO():LT_,x,y+.11,z+(k-1.5)*r*.38)},
 ptr(g,x,y,z,r){add(g,new RB(r*2.6,.2,r*2.4,4,.05),'!#6b645c',x,y-.02,z);add(g,new RB(r*2.1,.08,r*.6,3,.03),HO(),x,y+.08,z-r*.7);add(g,new RB(r*1.4,.1,r*.9,3,.03),LT_,x,y+.10,z+r*.4)},
 ala(g,x,z,a,L,w){for(const k of[-1,1]){const o=add(g,new RB(L,.2,w*.7,4,.05),'!#5a554f',k*(x+Math.cos(a)*L*.5),.06,z+Math.sin(a)*L*.5);o.rotation.y=k>0?-a:a;const q=add(g,new RB(L*.8,.06,w*.12,2,.02),LT_,k*(x+Math.cos(a)*L*.5),.19,z+Math.sin(a)*L*.5);q.rotation.y=k>0?-a:a}},
 mor(g,z,w){add(g,new RB(w*2.3+.2,.24,.24,4,.06),'!#787169',0,.10,z+.06);add(g,new RB(w*1.8,.06,.10,2,.02),HO(),0,.24,z+.06);for(const k of[-1,1])ball(g,.05,k*(w*1.0),.24,z+.06,LT_)},tob(g,x,z,r){tob(g,x,z,r*1.05,'!#4a4642',LT_,HO())},
 pie(g,x,z){add(g,new RB(Math.abs(x)*.7,.14,.16,3,.03),'!#4a4642',x*.7,.05,z);lathe(g,[[.19,0],[.19,.1],[.14,.15],[0,.15]],x,.04,z,'!#787169',8)},caja(g,x,y,z,w,d){add(g,new RB(w,.34,d,4,.05),'!#655f58',x,.18,z)}};
/* ---------- chasis ---------- (medias esloras; proa en −1) */
const C={
corbeta:{b:[-.98,.88,[.04,.10,.15,.19,.21,.22,.2,.13]],al:[[.12,.22,.62,.62,.42,0],[.10,.02,.25,.34,.2,1]],p:-.36,cu:[[0,.42,.12]],e:[[.10,.88,.085]]},
fragata:{b:[-.98,.92,[.04,.13,.20,.23,.24,.24,.22,.15]],c:[[.33,-.12,.9,[.06,.13,.16,.17,.16,.11],1]],p:-.42,cu:[[0,.29,.13]],e:[[0,.92,.1],[.33,.9,.08]]},
destructor:{b:[-.96,.94,[.16,.28,.30,.20,.16,.18,.26,.28,.26,.16]],c:[[.35,-.96,-.16,[.06,.13,.15,.14,.07],1],[.30,.06,.92,[.06,.13,.15,.14,.09],2]],p:-.62,cu:[[0,.16,.13],[0,.58,.12]],e:[[0,.94,.1],[.29,.92,.08]]},
escolta:{b:[-.98,.90,[.05,.14,.19,.18,.17,.18,.18,.13]],c:[[.34,-.32,.92,[.07,.17,.21,.21,.20,.13],1]],p:-.20,cu:[[0,.29,.10]],e:[[.31,.93,.1]],al:[[.20,-.10,.42,.46,.30,1]]},
portanaves:{b:[-.96,.93,[.22,.34,.37,.37,.37,.37,.35,.26]],c:[[.45,-.84,.0,[.06,.12,.13,.13,.12,.07],1],[.45,-.02,.88,[.06,.12,.13,.13,.12,.07],2]],p:-.40,cu:[[0,.02,.11],[0,.52,.16]],e:[[.10,.95,.075],[.32,.9,.07]],pista:[-.3,.4]},
crucero:{b:[-1.0,.95,[.05,.16,.23,.26,.26,.27,.27,.25,.16]],c:[[.44,-.34,.82,[.06,.14,.17,.17,.16,.10],1]],p:-.23,cu:[[0,.36,.13],[0,.62,.09]],e:[[.12,.96,.085],[.44,.83,.075]],al:[[.10,-.62,.32,.42,.26,1]]},
asalto:{b:[-1.0,.95,[.09,.2,.25,.26,.26,.26,.25,.16]],c:[[.44,-.50,.16,[.06,.14,.16,.16,.15,.08],1],[.44,.10,.90,[.06,.14,.17,.17,.16,.09],2]],p:-.30,cu:[[0,.38,.13]],e:[[.1,.96,.075],[.42,.91,.08]]},
acorazado:{b:[-1.0,.95,[.05,.17,.27,.31,.32,.32,.33,.31,.2]],c:[[.43,-.46,.14,[.05,.12,.15,.15,.13,.06],1],[.43,.08,.90,[.06,.14,.17,.17,.16,.09],2]],p:-.49,cu:[[0,.14,.12],[-.23,-.05,.07],[.23,-.05,.07],[0,.72,.1]],e:[[.10,.96,.075],[.32,.93,.07]]},
nodriza:{b:[-1.0,.96,[.14,.28,.33,.34,.34,.34,.33,.24]],c:[[.45,-.74,-.24,[.05,.12,.14,.12,.05],1],[.45,-.26,.32,[.05,.13,.15,.13,.05],2],[.45,.30,.93,[.05,.13,.15,.14,.08],1]],p:-.33,cu:[[0,.18,.13],[0,.52,.10]],e:[[.10,.97,.07],[.33,.93,.065]],pista:[-.24,.12]},
titan:{b:[-1.0,.97,[.12,.24,.30,.31,.32,.32,.31,.20]],c:[[.44,-.62,-.12,[.05,.13,.15,.13,.05],1],[.44,-.14,.40,[.05,.14,.17,.14,.05],2],[.44,.38,.94,[.05,.14,.16,.15,.08],1]],p:-.26,cu:[[0,.40,.12],[-.21,.11,.07],[.21,.11,.07]],e:[[.10,.98,.07],[.34,.94,.07]]},
soberano:{b:[-1.0,.97,[.10,.21,.29,.32,.33,.34,.33,.22]],c:[[.42,-.86,-.36,[.04,.10,.13,.12,.05],1],[.45,-.38,.12,[.05,.13,.16,.14,.05],2],[.45,.10,.56,[.05,.14,.17,.14,.05],1],[.44,.54,.95,[.05,.14,.16,.15,.08],2]],p:-.42,cu:[[0,.36,.12],[-.22,.10,.075],[.22,.10,.075],[0,-.14,.08],[0,.72,.08]],e:[[.10,.98,.065],[.34,.95,.065]]},
cisterna:{b:[-.98,.94,[.05,.13,.15,.14,.14,.14,.15,.10]],dep:[[.29,-.40,.21],[.29,.07,.21],[.29,.54,.21]],p:-.76,cu:[],e:[[.28,.86,.075]],nac:1},
carguero:{b:[-.98,.94,[.05,.13,.15,.13,.13,.13,.14,.10]],cj:[[.32,-.45,.34,.40],[.32,-.02,.34,.38],[.32,.42,.34,.40]],p:-.78,cu:[],e:[[.2,.94,.09]],nac:1},
taller:{b:[-.12,.95,[.18,.36,.42,.43,.42,.38,.22]],c:[[.34,-.98,.30,[.04,.10,.12,.12,.11,.09],1]],p:.28,cu:[[0,.55,.18]],e:[[.24,.94,.085]],grua:1},
rapaz:{b:[-.94,.92,[.05,.12,.18,.22,.23,.23,.21,.13]],c:[[.30,-.52,.40,[.04,.10,.12,.12,.08],1]],al:[[.20,.52,-.75,.95,.52,0],[.2,.62,.25,.5,.34,0]],p:-.14,cu:[[0,.27,.11]],e:[[.10,.93,.085],[.3,.8,.07]]},
dinamo:{b:[-1.0,.95,[.04,.12,.19,.23,.24,.24,.22,.14]],anillo:[0,.12,.72],dep:[[.60,-.30,.13],[.60,.50,.13]],c:[[.44,.02,.90,[.05,.1,.12,.12,.07],1]],p:-.55,cu:[[0,.15,.17],[0,.58,.09]],e:[[.10,.95,.08],[.44,.90,.06]]},
ninfa:{b:[-.92,.96,[.14,.27,.25,.20,.26,.27,.22,.24,.18,.05]],al:[[.16,-.16,-.25,.56,.4,0],[.18,.24,.12,.66,.44,0],[.16,.62,.45,.52,.36,0]],p:-.62,cu:[[0,.23,.13],[0,.55,.09]],e:[[.12,.9,.08]]},
prisma:{b:[-.86,.94,[.02,.09,.14,.17,.18,.18,.14,.08]],al:[[.10,.30,-1.12,1.25,.5,0],[.16,.40,-.35,.86,.42,1],[.14,.62,.3,.5,.3,0]],p:-.22,cu:[[0,.22,.11]],e:[[.10,.93,.08]]},
coloso:{b:[-.96,.96,[.38,.42,.34,.30,.30,.30,.30,.30]],c:[[.45,-.58,-.02,[.12,.17,.17,.17,.12],1],[.45,.02,.50,[.12,.17,.17,.17,.12],2],[.45,.52,.95,[.12,.17,.17,.17,.12],1]],p:-.2,cu:[[0,.35,.14],[0,.65,.09]],e:[[.14,.97,.09],[.42,.95,.08]]}
};
const FK={n:'n',t:'t',p:'p',o:'o',e:'e',c:'c',f:'f'},RY=new THREE.Raycaster();
const esc=l=>l.map(v=>v*S);
export function arma(fk,h,slots){const o=O[fk],c=C[h];return g=>{seed(h.length*7+h.charCodeAt(1)+fk.charCodeAt(0));
  const techo=(x,z)=>{g.updateMatrixWorld(true);RY.set(V(x*S,5,z*S),V(0,-1,0));const q=RY.intersectObject(g,true)[0];return q?q.point.y:null};
  if(h==='estacion'){const R=1.55;for(let k=0;k<4;k++){const s=G();g.add(s);s.rotation.y=k*Math.PI/2;o.casco(s,0,-1.98,-.4,[.14,.22,.24,.24,.22],k);o.mor(s,-2.0,.14)}
    for(let k=0;k<12;k++){const s=G();g.add(s);s.rotation.y=(k+.5)*TAU/12;s.position.set(0,0,0);const q=G();s.add(q);q.position.set(R,0,0);o.casco(q,0,-.44,.44,[.14,.22,.24,.22,.14],1+k%2)}
    for(let k=0;k<4;k++){const a=(k+.5)*Math.PI/2;o.cup(g,Math.cos(a)*1.02,.20,Math.sin(a)*1.02,.42,k)}const d=o.casco(g,0,-.85,.85,[.3,.66,.82,.82,.66,.3],0);o.cup(g,0,techo(0,0)||.5,0,.42,0);slots.forEach(([x,z])=>{if(techo(x,z)==null)o.pie(g,x*S,z*S)});return}
  if(h==='cosechadora'){for(const[x,z,a,L,w]of[[.5,-.5,-.55,1.35,1.0],[.6,.0,.05,1.35,1.0],[.5,.6,.5,1.45,1.0],[.3,1.2,.95,1.0,.7]])o.ala(g,x,z,a,L,w,0);for(const k of[-1,1]){o.casco(g,k*.78,-1.25,.25,[.12,.32,.42,.36,.12],1);o.casco(g,k*.74,.15,1.55,[.12,.34,.42,.34,.12],1)}o.casco(g,0,-1.75,1.92,[.16,.42,.55,.58,.5,.46,.52,.44,.2],0);o.cup(g,0,techo(0,-.1),-.25,.46,0);for(const[x,z,r]of[[.78,-.5,.2],[.74,.85,.2],[0,.85,.24]])for(const k of x?[-1,1]:[1])o.cup(g,k*x,techo(k*x,z),z*S/2,r,1);o.ptr(g,0,techo(0,-.72)+.02,-1.44,.13);for(let i=0;i<2;i++)for(const k of[-1,1])tube(g,[[k*(.22+i*.3),.2,-1.55+i*.3],[k*(.55+i*.25),.3,-1.95+i*.25],[k*(.30+i*.2),.22,-2.3+i*.35]],.09-.02*i,'!#c27a34',24);for(const x of[-.4,0,.4])o.tob(g,x,1.86,.2);slots.forEach(([x,z,,t])=>{if(techo(x,z)==null)o.pie(g,x*S,z*S);else if(t==='h')o.bah(g,x*S,techo(x,z)+.01,z*S,.17)});return}
  (c.al||[]).forEach(([x,z,a,L,w,i])=>o.ala(g,x*S,z*S,a,L*S*.98,w*S,i));
  if(c.anillo){const[x,z,r]=c.anillo;ring(g,r*S,.12,x,.05,z*S,fk==='o'?'!#e6dccd':'!#8a8f98');ring(g,r*S*.90,.045,x,.10,z*S,m('#ffc4f0','#ff52c8'));ring(g,r*S*1.05,.04,x,.12,z*S,LA);for(const a of[.62,2.52,3.76,5.66])tube(g,[[Math.cos(a)*.3,.1,z*S+Math.sin(a)*.3],[Math.cos(a)*r*S,.08,z*S+Math.sin(a)*r*S]],.07,'!#9c8fa9',6)}
  for(const[x,z0,z1,W,i]of c.c||[])for(const k of[-1,1]){for(const q of z1-z0>.6?[.22,.5,.8]:[.3,.72]){const z=(z0+(z1-z0)*q)*S;fk==='c'?aguja(g,k*.04,z+.06,k*x*S,z,.12,.16,K2):tube(g,[[0,.22,z],[k*x*S*.6,.26,z],[k*x*S,.22,z]],fk==='f'||fk==='p'?.11:.085,{n:'!#7fae52',t:OR,p:HU_,o:LA,e:'!#8f4a24',f:'!#4a4642'}[fk],14)}o.casco(g,k*(x-.012)*S,z0*S,z1*S,esc(W.map(w=>w*1.14)),i)}
  if(c.nac)for(const k of[-1,1])o.casco(g,k*.28*S,.70*S,.90*S+.02,esc([.05,.09,.1,.08]),1);
  for(const[x,z,r]of c.dep||[])for(const k of[-1,1]){tube(g,[[0,.12,z*S],[k*x*S,.12,z*S]],.08,fk==='n'?'!#8fbf62':fk==='t'?CAL:'!#6b645c',6);o.cup(g,k*x*S,.16,z*S,r*S*.92,z<0?0:z<.3?1:2)}
  for(const[x,z,w,d]of c.cj||[])for(const k of[-1,1])o.caja(g,k*x*S,0,z*S,w*S,d*S,z<-.2?0:z<.2?1:2);
  if(c.grua)for(const z of[-.72,-.34]){tube(g,[[-.34*S,.2,z*S],[0,.34,z*S],[.34*S,.2,z*S]],.07,fk==='n'?'!#8fbf62':fk==='t'?OR:'!#6b645c',20);o.cup(g,0,.24,z*S,.15,1)}
  const[z0,z1,W]=c.b;o.casco(g,0,z0*S,z1*S,esc(W.map(w=>w*1.05)),0);if(h!=='taller')o.mor(g,z0*S,W[0]*S);
  if(c.pista){const[a,b]=c.pista,y=techo(0,a)+.02;}
  for(const[x,z,r]of c.cu)o.cup(g,x*S,(techo(x,z)||.3)-r*S*.10,z*S,r*S,Math.abs(Math.round(z*7)));
  o.ptr(g,0,(techo(0,c.p)||.3)+.0,c.p*S,.085+W[2]*.18);
  for(const[x,z,r]of c.e)for(const k of x?[-1,1]:[1])o.tob(g,k*x*S,z*S,r*S);
  slots.forEach(([x,z,,t])=>{const y=techo(x,z);if(y==null)o.pie(g,x*S,z*S);else if(t==='h')o.bah(g,x*S,y+.005,z*S,.155)})}}
export {C};
