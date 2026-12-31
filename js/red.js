'use strict';
/* ---------- Conexión directa entre aparatos ----------
   sala(): quien crea la partida reparte un código de seis letras y los demás entran con él. Los navegadores se presentan a través de
   servidores públicos de mensajes (CASAS) y después se hablan directamente (WebRTC). Si la red no les deja, los mensajes siguen pasando por allí.
   Todo lo que pasa por esos servidores va cifrado con una clave que sale del código; ellos no lo ven ni saben de qué juego es.
   anfitrion() e invitado(): lo mismo sin internet, enseñándose un código QR cada uno.
   No sabe nada del juego: velhara.js usa estas funciones y los enlaces que devuelven. */
window.VelharaRed=(()=>{
  const V=1,b64=b=>{let s='';for(const c of b)s+=String.fromCharCode(c);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  const hay=()=>!!(window.RTCPeerConnection&&window.isSecureContext!==false);
  /* de la descripción completa a unos 100 bytes */
  function encoge(sdp,tipo){
    const g=r=>{const m=sdp.match(r);if(!m)throw new Error('sdp');return m[1]},u=g(/a=ice-ufrag:(\S+)/),p=g(/a=ice-pwd:(\S+)/),h=g(/a=fingerprint:sha-256 (\S+)/i).split(':').map(x=>parseInt(x,16)),o=[V,tipo,u.length,...[...u].map(c=>c.charCodeAt(0)),p.length,...[...p].map(c=>c.charCodeAt(0)),...h],c=[];
    for(const m of sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)){const a=m[1],port=+m[2];if(port<10)continue;let b=null,k=0;
      if(/^\d+\.\d+\.\d+\.\d+$/.test(a)){if(!/^(127|169\.254)\./.test(a)){k=0;b=a.split('.').map(Number)}}
      else if(/^[0-9a-f-]{36}\.local$/i.test(a)){k=1;b=a.slice(0,36).replace(/-/g,'').match(/../g).map(x=>parseInt(x,16))}
      else if(a.includes(':')&&!/^(::1|fe80)/i.test(a)){const[l,r]=a.split('::'),L=l?l.split(':'):[],R=r?r.split(':'):[],f=r===undefined?L:[...L,...Array(8-L.length-R.length).fill('0'),...R];if(f.length===8&&f.every(x=>/^[0-9a-f]{1,4}$/i.test(x))){k=2;b=f.flatMap(x=>{const n=parseInt(x,16);return[n>>8,n&255]})}}
      if(b)c.push([k,...b,port>>8,port&255])}
    c.sort((a,b)=>a[0]-b[0]);const l=c.slice(0,4);if(!l.length)throw new Error('sin-red');o.push(l.length);for(const q of l)o.push(...q);return b64(Uint8Array.from(o))}
  /* y al revés. Cada campo se comprueba: un código ajeno no puede colar nada más en la descripción */
  function estira(t,tipo){
    let b;try{b=un64(t)}catch(e){throw new Error('codigo')}let i=0;const n=k=>{if(i+k>b.length)throw new Error('codigo');const s=b.slice(i,i+k);i+=k;return s},tx=()=>{const s=String.fromCharCode(...n(n(1)[0]));if(!/^[A-Za-z0-9+/=-]{4,64}$/.test(s))throw new Error('codigo');return s};
    if(n(1)[0]!==V)throw new Error('version');if(n(1)[0]!==tipo)throw new Error(tipo?'es-invitacion':'es-respuesta');const u=tx(),p=tx(),h=[...n(32)].map(x=>x.toString(16).padStart(2,'0').toUpperCase()).join(':'),c=[];
    for(let k=n(1)[0];k>0;k--){const q=n(1)[0];let a;if(q===0)a=[...n(4)].join('.');else if(q===1){const x=[...n(16)].map(z=>z.toString(16).padStart(2,'0')).join('');a=`${x.slice(0,8)}-${x.slice(8,12)}-${x.slice(12,16)}-${x.slice(16,20)}-${x.slice(20)}.local`}else if(q===2){const x=n(16);a=Array.from({length:8},(_,j)=>(x[j*2]<<8|x[j*2+1]).toString(16)).join(':')}else throw new Error('codigo');const z=n(2);c.push(`a=candidate:${c.length+1} 1 udp ${2122260223-c.length*256} ${a} ${z[0]<<8|z[1]} typ host generation 0`)}
    if(i!==b.length||!c.length)throw new Error('codigo');return{type:tipo?'answer':'offer',sdp:['v=0','o=- 4611731400430051336 2 IN IP4 127.0.0.1','s=-','t=0 0','a=group:BUNDLE 0','m=application 9 UDP/DTLS/SCTP webrtc-datachannel','c=IN IP4 0.0.0.0',...c,`a=ice-ufrag:${u}`,`a=ice-pwd:${p}`,`a=fingerprint:sha-256 ${h}`,`a=setup:${tipo?'active':'actpass'}`,'a=mid:0','a=sctp-port:5000','a=max-message-size:262144',''].join('\r\n')}}
  const reune=(pc,ms=2500)=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}},t=setTimeout(r,ms);pc.addEventListener('icegatheringstatechange',f)});
  /* ---- mensajes: texto corto tal cual; lo largo, comprimido y en trozos ---- */
  const TR=15000,MAX=3e6,MAXD=14e6,zip=!!window.CompressionStream;
  const pasa=async(b,s,mx)=>{const w=s.writable.getWriter();w.write(b).catch(()=>{});w.close().catch(()=>{});const r=s.readable.getReader(),l=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>mx){r.cancel().catch(()=>{});throw new Error('grande')}l.push(value)}const o=new Uint8Array(n);let i=0;for(const q of l){o.set(q,i);i+=q.length}return o};
  class Enlace{
    constructor(ice){/* ice: null si va por el servidor de mensajes */this.pc=ice===null?null:new RTCPeerConnection({iceServers:ice||[]});this.ch=null;this.sala=()=>{};this.abierto=false;this.cerrado=false;this.vis=0;this.mensaje=()=>{};this.estado=()=>{};this._s=Promise.resolve();this._r=Promise.resolve();this._b=null;this._n=0;
      if(this.pc)this.pc.onconnectionstatechange=()=>{const s=this.pc.connectionState;/* antes de abrirse por primera vez puede salir 'failed' mientras el otro todavía está leyendo el código: se sigue esperando */if(s==='closed'||s==='failed'&&this.vis)this.cierra()}}
    canal(c){this.ch=c;c.binaryType='arraybuffer';c.onopen=()=>{this.abierto=true;this.vis=Date.now();this.estado('abierto');this.sala('abierto')};c.onclose=()=>this.cierra();c.onerror=()=>{};c.onmessage=e=>{this.vis=Date.now();this._r=this._r.then(()=>this._llega(e.data)).catch(()=>{this._b=null})}}
    async _llega(d){let t;if(typeof d==='string'){if(d.length>70000)return;t=d}else{const v=new DataView(d);if(d.byteLength<6)return;const z=v.getUint8(0),k=v.getUint8(1),i=v.getUint16(2),n=v.getUint16(4);if(!n||n*TR>MAX+TR||i>=n)return;if(i===0)this._b={k,n,z,l:[]};const b=this._b;if(!b||b.k!==k||b.n!==n||b.l.length!==i){this._b=null;return}b.l.push(new Uint8Array(d,6));if(i<n-1)return;this._b=null;let m=0;for(const q of b.l)m+=q.length;const o=new Uint8Array(m);m=0;for(const q of b.l){o.set(q,m);m+=q.length}t=new TextDecoder().decode(b.z?await pasa(o,new DecompressionStream('deflate-raw'),MAXD):o)}
      const o=JSON.parse(t);if(o&&typeof o==='object'&&typeof o.k==='string')this.mensaje(o)}
    envia(o){if(!this.abierto)return false;const t=JSON.stringify(o);this._s=this._s.then(async()=>{if(!this.abierto)return;if(t.length<1200){this.ch.send(t);return}let b=new TextEncoder().encode(t);if(zip)b=await pasa(b,new CompressionStream('deflate-raw'),1e8);if(b.length>MAX)return;const k=this._n=(this._n+1)&255,n=Math.ceil(b.length/TR);
      for(let i=0;i<n;i++){while(this.abierto&&this.ch.bufferedAmount>4e5)await new Promise(r=>setTimeout(r,15));if(!this.abierto)return;const p=b.subarray(i*TR,(i+1)*TR),q=new Uint8Array(6+p.length),v=new DataView(q.buffer);v.setUint8(0,zip?1:0);v.setUint8(1,k);v.setUint16(2,i);v.setUint16(4,n);q.set(p,6);this.ch.send(q)}}).catch(()=>{});return true}
    cierra(){if(this.cerrado)return;this.cerrado=true;const a=this.abierto;this.abierto=false;try{this.ch&&this.ch.close()}catch(e){}try{this.pc&&this.pc.close()}catch(e){}this.estado('cerrado',a);this.sala('cerrado')}
  }
  /* quien invita: devuelve el enlace y su código; con el código del otro, termina() */
  async function anfitrion(){const e=new Enlace();e.canal(e.pc.createDataChannel('v'));await e.pc.setLocalDescription(await e.pc.createOffer());await reune(e.pc);e.codigo=encoge(e.pc.localDescription.sdp,0);e.termina=t=>e.pc.setRemoteDescription(estira(t,1));return e}
  async function invitado(t){const d=estira(t,0),e=new Enlace();e.pc.ondatachannel=q=>e.canal(q.channel);await e.pc.setRemoteDescription(d);await e.pc.setLocalDescription(await e.pc.createAnswer());await reune(e.pc);e.codigo=encoge(e.pc.localDescription.sdp,1);return e}
  /* ---- sala: un solo código ---- */
  const CASAS=[['wss://public.cloud.shiftr.io','public','public'],['wss://broker.emqx.io:8084/mqtt'],['wss://broker.hivemq.com:8884/mqtt'],['wss://test.mosquitto.org:8081/mqtt']],ICE=[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}];
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',alea=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>ABC[b&31]).join(''),limpia=t=>String(t??'').toUpperCase().replace(/[^A-Z0-9]/g,''),valido=t=>t.length===6&&[...t].every(c=>ABC.includes(c));
  const te=new TextEncoder(),td=new TextDecoder(),junta=(...l)=>{const o=new Uint8Array(l.reduce((a,b)=>a+b.length,0));let i=0;for(const b of l){o.set(b,i);i+=b.length}return o};
  /* cliente mínimo de MQTT 3.1.1 sobre WebSocket: conectar, suscribirse, publicar y latido. Se vuelve a conectar solo */
  class Casa{
    constructor([u,us,cl],tema,llega,cambia){Object.assign(this,{u,us,cl,tema,llega,cambia,ok:false,fin:false,n:0});this.abre()}
    static s(t){const b=te.encode(t);return junta([b.length>>8,b.length&255],b)}
    static p(h,...l){const b=junta(...l),v=[];let n=b.length;do{v.push(n&127|(n>127?128:0));n>>=7}while(n);return junta([h,...v],b)}
    abre(){if(this.fin)return;clearTimeout(this.re);let w;try{w=this.w=new WebSocket(this.u,'mqtt')}catch(e){this.cae();return}w.binaryType='arraybuffer';let q=new Uint8Array(0);const{s,p}=Casa,ti=setTimeout(()=>w.close(),9000);
      w.onopen=()=>w.send(p(16,s('MQTT'),[4,this.us?194:2,0,60],s('v'+alea(14)),...(this.us?[s(this.us),s(this.cl)]:[])));
      w.onmessage=e=>{if(this.w!==w)return;this.v=Date.now();q=junta(q,new Uint8Array(e.data));for(;;){let n=0,k=1,m=0;for(;;k++){if(k>=q.length)return;n|=(q[k]&127)<<m;m+=7;if(!(q[k]&128)){k++;break}if(m>21){w.close();return}}if(q.length<k+n)return;const t=q[0]>>4,b=q.subarray(k,k+n);q=q.slice(k+n);
          if(t===2){if(b[1]){w.close();return}w.send(p(130,[0,1],s(this.tema),[0]))}else if(t===9){clearTimeout(ti);if(b[2]>2){w.close();return}this.ok=true;this.n=0;this.la=setInterval(()=>{if(Date.now()-this.v>50000){w.close();return}try{w.send(new Uint8Array([192,0]))}catch(x){}},20000);this.cambia()}
          else if(t===3){const l=b[0]<<8|b[1];this.llega(b.slice(2+l),this)}}};
      w.onclose=w.onerror=()=>{if(this.w!==w)return;clearTimeout(ti);this.w=null;try{w.close()}catch(e){}this.cae()}}
    cae(){clearInterval(this.la);const o=this.ok;this.ok=false;if(this.fin)return;clearTimeout(this.re);this.re=setTimeout(()=>this.abre(),Math.min(30000,1500*2**this.n++));if(o)this.cambia()}
    /* al volver de segundo plano la conexión puede estar muerta sin saberlo */
    otra(){const w=this.w;this.w=null;try{w&&w.close()}catch(e){}this.n=0;clearInterval(this.la);this.ok=false;this.abre()}
    pub(t,b){if(!this.ok||this.w.bufferedAmount>2e6)return false;try{this.w.send(Casa.p(48,Casa.s(t),b));return true}catch(e){return false}}
    cierra(){this.fin=true;clearTimeout(this.re);clearInterval(this.la);const w=this.w;this.w=null;try{w&&w.close()}catch(e){}this.ok=false}
  }
  /* Mensajes de presentación. g: invitado. i: intento, nuevo cada vez que busca.
       q  quiero entrar (cada 2 s)     o  oferta de conexión     a  respuesta
       r  directo no se puede, por aquí     R  de acuerdo     y después los datos del enlace tal cual */
  async function sala({codigo,anf,yo,enlace,aviso}){
    const c=codigo||alea(6);if(!valido(c))throw new Error('codigo');if(!crypto.subtle)throw new Error('sin-sala');
    const k0=await crypto.subtle.importKey('raw',te.encode(c),'PBKDF2',false,['deriveBits']),h=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:te.encode('velhara-sala-1'),iterations:120000},k0,384)),T='vlh/'+[...h.slice(0,10)].map(x=>x.toString(16).padStart(2,'0')).join(''),K=await crypto.subtle.importKey('raw',h.slice(16),'AES-GCM',false,['encrypt','decrypt']);
    const S={codigo:c,anf:!!anf,fin:false,red:false},vistos=new Set(),tema=S.anf?T+'/h':T+'/'+yo,G=new Map(),t0=Date.now();let cola=Promise.resolve(),sal=Promise.resolve(),B=null,ult='';
    const di=s=>{if(s!==ult&&!S.fin){ult=s;aviso(s)}};
    const abre=async(b,ca)=>{if(S.fin||b.length<30)return;const iv=b.slice(0,12),id=iv.join();if(vistos.has(id))return;vistos.add(id);if(vistos.size>800)vistos.delete(vistos.values().next().value);let d;try{d=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv},K,b.slice(12)))}catch(e){return}
      const g=td.decode(d.subarray(2,2+d[1])),x=d.slice(2+d[1]);if(!/^[a-z0-9]{8,12}$/.test(g))return;if(d[0]===0){let m;try{m=JSON.parse(td.decode(x))}catch(e){return}if(m&&typeof m==='object')await (S.anf?deInv:deAnf)(g,m,ca)}else{const l=S.anf?G.get(g)?.re:B&&B.re;if(l&&l.ch&&!l.cerrado){l.casa=ca;l.ch.onmessage({data:d[0]===1?td.decode(x):x.buffer})}}};
    const casas=(S.casas=api.casas.map(q=>new Casa(q,tema,(b,ca)=>{cola=cola.then(()=>abre(b,ca)).catch(()=>{})},()=>{S.red=casas.some(q=>q.ok);if(S.anf)di(S.red?'lista':'red');else if(S.red&&!B)tic()})));
    /* se manda en orden; las presentaciones por todos los servidores y los datos solo por el que los dos comparten */
    const manda=(g,t,x,ca)=>{sal=sal.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),b=junta(iv,new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},K,junta([t,g.length],te.encode(g),x)))),a=S.anf?T+'/'+g:T+'/h';if(ca&&ca.ok&&ca.pub(a,b))return;for(const q of casas)q.pub(a,b)}).catch(()=>{})},dice=(g,m)=>manda(g,0,te.encode(JSON.stringify(m)));
    const rele=(g,ca)=>{const l=new Enlace(null);l.casa=ca;l.canal({bufferedAmount:0,close(){},send(d){manda(g,typeof d==='string'?1:2,typeof d==='string'?te.encode(d):new Uint8Array(d),l.casa)}});l.rele=true;return l};
    const sdp=x=>typeof x==='string'&&x.length<12000&&x.startsWith('v=0');
    /* --- lo que hace quien invita --- */
    async function deInv(g,m,ca){let q=G.get(g);if(m.k==='q'){if(q&&q.i===m.i){if(q.of&&!q.re&&!q.li)dice(g,{k:'o',i:q.i,s:q.of});return}if(G.size>40)G.delete(G.keys().next().value);q={i:m.i};G.set(g,q);
        try{const l=q.l=new Enlace(ICE);enlace(l);l.canal(l.pc.createDataChannel('v'));await l.pc.setLocalDescription(await l.pc.createOffer());await reune(l.pc,1500);q.of=l.pc.localDescription.sdp;dice(g,{k:'o',i:q.i,s:q.of})}catch(e){q.of=''}return}
      if(!q||q.i!==m.i)return;if(m.k==='a'&&!q.li&&!q.re&&sdp(m.s)){q.li=1;try{await q.l.pc.setRemoteDescription({type:'answer',sdp:m.s})}catch(e){q.li=0}}
      else if(m.k==='r'&&!(q.l&&q.l.abierto)){const nu=!q.re;if(nu){if(q.l){q.l.estado=()=>{};q.l.cierra()}q.re=rele(g,ca);enlace(q.re)}dice(g,{k:'R',i:q.i});if(nu)q.re.ch.onopen()}}
    /* --- lo que hace el invitado --- */
    const suelta=()=>{const b=B;B=null;if(!b)return;for(const l of[b.l,b.re])if(l){l.sala=()=>{};if(!l.abierto)l.estado=()=>{};l.cierra()}};
    const sigue=l=>{l.sala=s=>{if(s==='abierto'){di('dentro')}else if(B&&(B.l===l&&!B.re||B.re===l)){B=null;S.des=Date.now();di('busca')}}};
    async function deAnf(g,m,ca){if(!B||m.i!==B.i)return;if(m.k==='o'&&!B.l&&!B.re&&sdp(m.s)){const b=B;b.oi=Date.now();di('conecta');try{const l=b.l=new Enlace(ICE);enlace(l);sigue(l);l.pc.ondatachannel=q=>l.canal(q.channel);await l.pc.setRemoteDescription({type:'offer',sdp:m.s});await l.pc.setLocalDescription(await l.pc.createAnswer());await reune(l.pc,1500);if(B!==b)return;b.an=l.pc.localDescription.sdp;dice(yo,{k:'a',i:b.i,s:b.an});b.ta=Date.now()}catch(e){b.ta=1}}
      else if(m.k==='R'&&!B.re&&!(B.l&&B.l.abierto)){const l=B.l;B.re=rele(yo,ca);if(l){l.estado=()=>{};l.sala=()=>{};l.cierra()}enlace(B.re);sigue(B.re);B.re.ch.onopen()}}
    function tic(){if(S.fin||S.anf)return;const t=Date.now();if(!S.red){if(t-t0>9000)di('red');return}if(B&&(B.l&&B.l.abierto||B.re))return;if(!B){B={i:alea(8),t};if(ult!=='nadie')di('busca')}
      if(!B.l){if(t-(B.tq||0)>1900){B.tq=t;dice(yo,{k:'q',i:B.i})}if(t-B.t>11000)di('nadie');return}
      /* ya hay oferta: se repite la respuesta por si se perdió y, si en unos segundos no se abre, se pide pasar por el servidor */
      if(B.ta&&t-B.ta>(api.prisa||7000)){if(t-(B.tr||0)>1700){B.tr=t;dice(yo,{k:'r',i:B.i})}if(t-B.ta>25000)suelta()}else if(B.an&&t-B.ta>2500&&!B.a2){B.a2=1;dice(yo,{k:'a',i:B.i,s:B.an})}else if(!B.ta&&t-B.oi>12000)suelta()}
    const rl=setInterval(tic,500);let oc=0;const vuelve=()=>{if(document.hidden){oc=Date.now();return}if(oc&&Date.now()-oc>5000)for(const q of casas)q.otra();oc=0};document.addEventListener('visibilitychange',vuelve);
    S.cierra=()=>{if(S.fin)return;S.fin=true;clearInterval(rl);document.removeEventListener('visibilitychange',vuelve);suelta();for(const q of G.values())for(const l of[q.l,q.re])if(l&&!l.abierto){l.estado=()=>{};l.cierra()}setTimeout(()=>casas.forEach(q=>q.cierra()),300)};
    di(S.anf?'abre':'busca');return S}
  /* ---- QR ---- */
  const lib={};const carga=f=>lib[f]=lib[f]||new Promise((ok,ko)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>{delete lib[f];ko(new Error('carga'))};document.head.append(s)});
  async function dibuja(cv,t){await carga('js/qr/qrcode.js');const q=qrcode(0,'L');q.addData(t);q.make();const n=q.getModuleCount(),m=4,k=Math.max(4,Math.floor(900/(n+m*2)));cv.width=cv.height=(n+m*2)*k;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))x.fillRect((j+m)*k,(i+m)*k,k,k)}
  const camara=cara=>navigator.mediaDevices?.getUserMedia?navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:cara||'environment',width:{ideal:1280},height:{ideal:960}}}):Promise.reject(new Error('sin-camara'));
  /* mira el vídeo unas ocho veces por segundo hasta que visto() acepta lo leído */
  async function lee(video,visto){let vivo=true,det=null;const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
    try{if(window.BarcodeDetector&&(await BarcodeDetector.getSupportedFormats()).includes('qr_code'))det=new BarcodeDetector({formats:['qr_code']})}catch(e){}
    if(!det)await carga('js/qr/jsqr.js');
    const f=async()=>{if(!vivo)return;try{const w=video.videoWidth,h=video.videoHeight;if(w&&video.readyState>1){let t='';if(det){const r=await det.detect(video).catch(()=>{det=null;return null});if(r===null)await carga('js/qr/jsqr.js');else if(r[0])t=r[0].rawValue}
      else{const s=Math.min(1,800/Math.max(w,h));c.width=w*s|0;c.height=h*s|0;x.drawImage(video,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),r=jsQR(d.data,c.width,c.height,{inversionAttempts:'dontInvert'});if(r)t=r.data}
      if(vivo&&t&&visto(t))vivo=false}}catch(e){}if(vivo)setTimeout(f,120)};f();return()=>{vivo=false}}
  const api={hay,sala,limpia,valido,casas:CASAS,prisa:0,anfitrion,invitado,dibuja,camara,lee,encoge,estira,Enlace};return api})();
