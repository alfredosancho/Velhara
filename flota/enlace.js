/* Enlace con Velhara.
   Dentro de Velhara este juego se abre en un marco. La travesía es de la colonia: Velhara manda con qué naves se sale y guarda la
   partida, y desde aquí se le cuenta cómo va y cómo acaba. Los mensajes: lista, ir (llega), estado, fin y volver.
   Abierto por su cuenta es el juego suelto, con su portada y su propio guardado. */
const VH_=window.parent!==window?window.parent:null,VHo=location.origin==='null'?'*':location.origin;let TR=null;
const manda=(t,o={})=>{if(VH_)VH_.postMessage({de:'flota',t,...o},VHo)};
const PAS={estado:()=>manda('estado',{id:TR.id,sv:JSON.stringify(G),se:G.sector,len:G.len,n:G.fleet.length,sc:Math.round(G.scrap)})};
/* las naves que vuelven conservan nombre, veteranía, piezas y blindaje */
const guN=s=>({h:s.h,f:s.f,n:s.n,xp:Math.round(s.xp||0),sv:JSON.stringify({h:s.h,f:s.f,n:s.n,xp:s.xp,w:s.w,m:s.m,wo:s.wo,mo:s.mo,...(s.pl?{pl:s.pl}:{}),...(s.dep?{dep:s.dep}:{})})});
/* lo guardado puede venir de un archivo de cualquiera: cada pieza se comprueba, y si algo no encaja la nave sale de fábrica */
const piOK=k=>k===null||typeof k==='string'&&/^[a-z0-9]+(~([a-z][1-9])+)?$/.test(k)&&(has(WP,bk(k))||has(MD,bk(k)))&&((k.split('~')[1]||'').match(/../g)||[]).every(m=>{const x=asps(k).find(q=>q[0]==m[0]);return x&&+m[1]<=x[2]});
function deN(q){if(!has(HU,q.h)||esAp(q))return null;let s=null;if(q.sv)try{const j=JSON.parse(q.sv),H=HU[q.h],f=typeof j.f=='string'&&(j.f=='yo'||j.f.startsWith('y_')&&has(CV,j.f.slice(2)))?j.f:'yo';
  if(j.h===q.h&&(!H.cv||f=='y_'+H.cv)&&Array.isArray(j.w)&&j.w.length==H.sl.length&&Array.isArray(j.m)&&j.m.length==H.ss.length&&[...j.w,...j.m].every(piOK)){s=mkShip(j.h,[],undefined,f);
   if(j.w.every((k,i)=>!k||fits(s,'w'+i,k))&&j.m.every((k,i)=>!k||fits(s,'m'+i,k))){s.w=j.w;s.m=j.m;if(Number.isFinite(j.xp))s.xp=cl(j.xp,0,1e6);if(Number.isInteger(j.pl))s.pl=cl(j.pl,0,50);if(Array.isArray(j.wo)&&j.wo.length==s.w.length&&Array.isArray(j.mo)&&j.mo.length==s.m.length){s.wo=j.wo.map(Boolean);s.mo=j.mo.map(Boolean)}if(!s.mo.length||used(s)>reac(s))alloc(s,'eq');s.hp=maxHp(s)}else s=null}}catch(e){s=null}
 if(!s)s=mkShip(q.h,kit[q.h]||[],undefined,HU[q.h].cv?'y_'+HU[q.h].cv:'yo');if(typeof q.n=='string'&&q.n)s.n=q.n.replace(/[<>&"'`\\]/g,'').slice(0,24)||s.n;return s}
function zarpa(tr){const c=!!tr.conv;G={v:9,df:has(DF,tr.df)?tr.df:'n',len:cl(tr.len|0,2,20),sector:0,scrap:160,cm:c?9:6,fleet:[],cargo:['pulso','auto','pd','caza','r1','s1'],map:null,pend:null,st:{k:0,j:0,b:0,lost:0},won:0,vp:NV,tv:tr.id};
 for(const q of tr.naves.slice(0,8)){const s=deN(q);if(s)G.fleet.push(s)}
 if(c){G.full=1;G.pu=1;G.sob=0;for(const h of['cisterna','carguero','colonia'])if(!G.fleet.some(s=>s.h==h))G.fleet.push(mkShip(h,kit[h]));for(const s of G.fleet)s.tr=crN(s);convF(G.fleet);G.rs={f:110,v:100,p:45}}
 G.cm=Math.max(G.cm,usedCm());genMap();
 save();show('map');introDlg(`<p>${NV=='n'?'Las vainas dejan atrás la última luz de casa.':'Los hornos se encienden y la piedra empieza a moverse.'} El Enjambre es la Costra que aprendió a volar, y su nave madre, la Cosechadora, espera ${G.len==2?'en el próximo mapa':`al final de ${G.len} mapas`}.${c?' Con la flota viaja la gente que quiere fundar una colonia: si su nave llega entera al final, tendréis otro mundo.':''}</p>`)}
/* suministros mandados desde la colonia: se cuentan los que ya han llegado */
function sumin(tr){const n=(tr.en|0)-(G.en|0);if(n<1)return;G.en=tr.en|0;G.scrap+=60*n;if(G.full){addR('f',30*n);addR('v',30*n)}save();if(scene=='map')show('map');setTimeout(()=>toast(G.full?`Llegan suministros de casa: combustible, víveres y ${60*n} de chatarra`:`Llegan suministros de casa: +${60*n} de chatarra`,3600),900)}
const cargaN=async(l,t)=>{const e=$('nvc');e.hidden=false;const b=e.querySelector('i');b.style.width='0';e.querySelector('p').textContent=t;await nvLoad(l,k=>{b.style.width=k*100+'%'});e.hidden=true};
const deP=p=>FLOTA_NAVES.l.filter(k=>k[0]==p),todas=()=>nvLoad(FLOTA_NAVES.l.slice());
async function ir(tr){TR=tr;if(Array.isArray(tr.gal)&&tr.gal.length===4&&tr.gal.every(Number.isFinite))CIE.gal=tr.gal;NV=tr.pu==='t'?'t':'n';document.documentElement.classList.add('emb');let j=null;if(tr.sv)try{j=chk(JSON.parse(tr.sv));if(j.tv!==tr.id)j=null}catch(e){j=null}
 const s=j?j.sector:0,fs=[...new Set(SEC[reg(s)].f.map(f=>NFA[f]).concat('e'))];await cargaN([...deP(NV),...fs.flatMap(deP),...FLOTA_NAVES.l.filter(k=>/estacion/.test(k)&&fs.includes(k[0]))],j?'Alcanzando a la flota':'Preparando la flota');
 last=0;requestAnimationFrame(frame);if(j){G=j;sumin(tr);resume()}else{zarpa(tr);sumin(tr)}todas()}
function trFin(st,win,ret){const viva=st.fleet.filter(s=>!esAp(s)),col=!!st.full&&st.fleet.some(s=>s.h=='colonia');scene='title';B=null;$('hud').hidden=true;camp=null;
 manda('fin',{id:TR.id,win:win?1:0,ret:ret?1:0,naves:(win||ret?viva:[]).slice(0,12).map(guN),conv:win&&col?1:0,se:st.sector,len:st.len,sc:Math.round(st.scrap),k:st.st.k,b:st.st.b});G=null;
 $('scr').innerHTML='';dlg(`<h2>${win?'La Cosechadora ha caído':ret?'De vuelta a casa':'Flota destruida'}</h2><p>${win?`Sin nave madre, el Enjambre se apaga estrella a estrella.${col?' La nave colonia ha llegado entera: su gente ya mira por la ventana.':st.full?' La nave colonia se perdió por el camino, así que esta vez no habrá mundo nuevo.':''}`:ret?'La flota da la vuelta con lo que lleva en las bodegas.':'Los restos quedan a la deriva. En casa verán apagarse las luces una a una.'}</p><p class="dim">${st.st.b} combates, ${st.st.k} enemigos destruidos, ${st.st.j} saltos.</p><button class="go" data-a="volver">${win&&col?'Elegir dónde fundar':'Volver a la colonia'}</button>`)}
AC.volver=()=>{if(G)save();manda('volver')};
AC.regr=()=>dlg('<h2>¿Volver ya a casa?</h2><p>La travesía termina aquí. Recuperáis las naves de guerra que siguen enteras y parte de la chatarra, pero la Cosechadora sigue suelta y no habrá colonia nueva.</p><div class="row"><button class="f1" data-a="close">Seguir adelante</button><button class="bad f1" data-a="regrS">Dar la vuelta</button></div>');
AC.regrS=()=>{const g=G;close();trFin(g,0,1)};
/* el menú, dentro de Velhara: guardar y cargar son cosa de la colonia */
function menu(){menu0();const q=s=>$('dlg').querySelector(`[data-a=${s}]`);if(!TR){const p=document.createElement('div');p.innerHTML=`<p class="dim">Vuestras naves</p><div class="seg">${[['n','Naiu'],['t','Torek']].map(([k,l])=>`<button data-a="pue" data-i="${k}" class="${NV==k?'on':''}" style="padding:8px 6px">${l}</button>`).join('')}</div>`;q('cat').before(p);return}
 q('sav').parentNode.remove();const b=q('quit');b.dataset.a='volver';b.textContent='Ir a la colonia';if(!B){const r=document.createElement('button');r.dataset.a='regr';r.textContent='Terminar la travesía';q('gqc').after(r)}}
AC.pue=k=>{nvPu(k);if(G){G.vp=k;save()}close();show(scene)};
const nvPu=k=>{NV=k=='t'?'t':'n';for(const q in SP)if(/^n/.test(q))delete SP[q];try{localStorage.setItem('vf-pueblo',NV)}catch(e){}};
/* arranque */
(async()=>{if(VH_){addEventListener('message',e=>{if(e.source!==VH_||VHo!=='*'&&e.origin!==VHo)return;const m=e.data;if(m&&m.de==='velhara'&&m.t==='ir'&&m.tr&&Array.isArray(m.tr.naves)&&!TR)ir(m.tr)});addEventListener('pagehide',()=>{if(TR&&G)save()});manda('lista');return}
 try{if(localStorage.getItem('vf-pueblo')=='t')NV='t'}catch(e){}const g=saved();if(g&&g.vp)NV=g.vp=='t'?'t':'n';await cargaN(FLOTA_NAVES.l.slice(),'Preparando la flota');boot();requestAnimationFrame(frame)})();
