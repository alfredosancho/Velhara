'use strict';
/* ---------- Conexión directa entre aparatos ----------
   Sin servidores: dos navegadores de la misma red wifi se presentan enseñándose un código QR cada uno y después se hablan directamente (WebRTC).
   El código lleva solo lo imprescindible: la clave de la conexión, la huella del cifrado y las direcciones dentro de la red.
   No sabe nada del juego: velhara.js usa VelharaRed.anfitrion(), .invitado() y los enlaces que devuelven. */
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
  const reune=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}},t=setTimeout(r,2500);pc.addEventListener('icegatheringstatechange',f)});
  /* ---- mensajes: texto corto tal cual; lo largo, comprimido y en trozos ---- */
  const TR=15000,MAX=3e6,MAXD=14e6,zip=!!window.CompressionStream;
  const pasa=async(b,s,mx)=>{const w=s.writable.getWriter();w.write(b).catch(()=>{});w.close().catch(()=>{});const r=s.readable.getReader(),l=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>mx){r.cancel().catch(()=>{});throw new Error('grande')}l.push(value)}const o=new Uint8Array(n);let i=0;for(const q of l){o.set(q,i);i+=q.length}return o};
  class Enlace{
    constructor(){this.pc=new RTCPeerConnection({iceServers:[]});this.ch=null;this.abierto=false;this.cerrado=false;this.vis=0;this.mensaje=()=>{};this.estado=()=>{};this._s=Promise.resolve();this._r=Promise.resolve();this._b=null;this._n=0;
      this.pc.onconnectionstatechange=()=>{const s=this.pc.connectionState;/* antes de abrirse por primera vez puede salir 'failed' mientras el otro todavía está leyendo el código: se sigue esperando */if(s==='closed'||s==='failed'&&this.vis)this.cierra()}}
    canal(c){this.ch=c;c.binaryType='arraybuffer';c.onopen=()=>{this.abierto=true;this.vis=Date.now();this.estado('abierto')};c.onclose=()=>this.cierra();c.onerror=()=>{};c.onmessage=e=>{this.vis=Date.now();this._r=this._r.then(()=>this._llega(e.data)).catch(()=>{this._b=null})}}
    async _llega(d){let t;if(typeof d==='string'){if(d.length>70000)return;t=d}else{const v=new DataView(d);if(d.byteLength<6)return;const z=v.getUint8(0),k=v.getUint8(1),i=v.getUint16(2),n=v.getUint16(4);if(!n||n*TR>MAX+TR||i>=n)return;if(i===0)this._b={k,n,z,l:[]};const b=this._b;if(!b||b.k!==k||b.n!==n||b.l.length!==i){this._b=null;return}b.l.push(new Uint8Array(d,6));if(i<n-1)return;this._b=null;let m=0;for(const q of b.l)m+=q.length;const o=new Uint8Array(m);m=0;for(const q of b.l){o.set(q,m);m+=q.length}t=new TextDecoder().decode(b.z?await pasa(o,new DecompressionStream('deflate-raw'),MAXD):o)}
      const o=JSON.parse(t);if(o&&typeof o==='object'&&typeof o.k==='string')this.mensaje(o)}
    envia(o){if(!this.abierto)return false;const t=JSON.stringify(o);this._s=this._s.then(async()=>{if(!this.abierto)return;if(t.length<1200){this.ch.send(t);return}let b=new TextEncoder().encode(t);if(zip)b=await pasa(b,new CompressionStream('deflate-raw'),1e8);if(b.length>MAX)return;const k=this._n=(this._n+1)&255,n=Math.ceil(b.length/TR);
      for(let i=0;i<n;i++){while(this.abierto&&this.ch.bufferedAmount>4e5)await new Promise(r=>setTimeout(r,15));if(!this.abierto)return;const p=b.subarray(i*TR,(i+1)*TR),q=new Uint8Array(6+p.length),v=new DataView(q.buffer);v.setUint8(0,zip?1:0);v.setUint8(1,k);v.setUint16(2,i);v.setUint16(4,n);q.set(p,6);this.ch.send(q)}}).catch(()=>{});return true}
    cierra(){if(this.cerrado)return;this.cerrado=true;const a=this.abierto;this.abierto=false;try{this.ch&&this.ch.close()}catch(e){}try{this.pc.close()}catch(e){}this.estado('cerrado',a)}
  }
  /* quien invita: devuelve el enlace y su código; con el código del otro, termina() */
  async function anfitrion(){const e=new Enlace();e.canal(e.pc.createDataChannel('v'));await e.pc.setLocalDescription(await e.pc.createOffer());await reune(e.pc);e.codigo=encoge(e.pc.localDescription.sdp,0);e.termina=t=>e.pc.setRemoteDescription(estira(t,1));return e}
  async function invitado(t){const d=estira(t,0),e=new Enlace();e.pc.ondatachannel=q=>e.canal(q.channel);await e.pc.setRemoteDescription(d);await e.pc.setLocalDescription(await e.pc.createAnswer());await reune(e.pc);e.codigo=encoge(e.pc.localDescription.sdp,1);return e}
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
  return{hay,anfitrion,invitado,dibuja,camara,lee,encoge,estira,Enlace}})();
