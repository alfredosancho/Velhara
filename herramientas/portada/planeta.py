"""Pinta el planeta de la portada con los colores del juego y lo deja en assets/portada/.

suelo.webp   color
datos.webp   R altura, G agua, B luces de los poblados
nubes.webp   nubes
ruido.webp   ruido que se repite, para las nubes de cerca y las estrellas
"""
import os
import numpy as np
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/assets/portada/';os.makedirs(D,exist_ok=True)
W,H=3072,1536
rg=np.random.default_rng(23);G=rg.random((64,64,64)).astype('f4')
def n3(x,y,z):
    i,j,k=[np.floor(a).astype('i4') for a in(x,y,z)];u,v,w=x-i,y-j,z-k;u,v,w=[t*t*t*(t*(t*6-15)+10) for t in(u,v,w)];r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):r=r+G[(i+a)&63,(j+b)&63,(k+c)&63]*(u if a else 1-u)*(v if b else 1-v)*(w if c else 1-w)
    return r
def fb(p,f,o,g=.5,s=0):
    r=0;a=1;t=0
    for i in range(o):r=r+n3(p[0]*f+s+i*7.1,p[1]*f+s*1.7+i*3.3,p[2]*f-s+i*5.9)*a;t+=a;a*=g;f*=2.03
    return r/t
def cres(p,f,o,s=0):
    r=0;a=1;t=0
    for i in range(o):r=r+(1-np.abs(n3(p[0]*f+s+i*7.1,p[1]*f+s+i*3.3,p[2]*f-s+i*5.9)*2-1))**2*a;t+=a;a*=.52;f*=2.07
    return r/t
def sm(v,a,b):v=np.clip((v-a)/(b-a),0,1);return v*v*(3-2*v)
la=(np.arange(H)+.5)/H*np.pi;lo=(np.arange(W)+.5)/W*2*np.pi;lo,la=np.meshgrid(lo,la);P=np.stack([np.sin(la)*np.cos(lo),np.cos(la),np.sin(la)*np.sin(lo)]).astype('f4')
w=np.stack([fb(P,2.1,4,s=11),fb(P,2.1,4,s=27),fb(P,2.1,4,s=43)])-.5;Q=P+w*.62
c=fb(Q,1.55,7,.54,s=3);lat=np.abs(P[1]);mar=.505;t=c-mar                      # >0 tierra
mt=cres(P+w*.25,4.2,6,s=5);cad=sm(fb(Q,2.3,4,s=61),.50,.66)*sm(t,.02,.07);mon=cad*sm(mt,.42,.80)
hum=fb(Q,2.7,5,s=81);fin=fb(P,26,4,s=9);gr=fb(P,70,3,s=19)
C=lambda *a:np.array(a,'f4')[:,None,None]
mix=lambda a,b,k:a*(1-k)+b*k
hondo,medio,bajo,orla=C(9,60,84),C(18,104,122),C(44,160,164),C(128,216,198)
A=mix(hondo,medio,sm(t,-.17,-.055));A=mix(A,bajo,sm(t,-.06,-.015));A=mix(A,orla,sm(t,-.018,-.001))
A=A*(1+(fin-.5)*.10)
S=mix(C(214,160,84),C(232,186,104),sm(hum,.35,.6));S=mix(S,C(150,186,74),sm(hum+(fin-.5)*.16,.50,.545));S=mix(S,C(112,158,62),sm(hum+(gr-.5)*.2,.57,.66));S=S*(1+(fin-.5)*.34+(gr-.5)*.16)
bos=sm(fb(Q,5.2,5,s=99)+(gr-.5)*.22,.525,.555)*(1-sm(mon,.05,.3))*sm(t,.008,.02);cor=mix(C(150,36,52),C(226,78,62),sm(gr,.36,.66));cor=mix(cor,C(236,120,70),sm(fb(P,40,2,s=7),.6,.7)*.6);S=mix(S,cor,bos*.96)
ro=mix(C(108,92,150),C(160,146,190),sm(mt,.5,.85))*(1+(fin-.5)*.4);S=mix(S,ro,sm(mon,.05,.28));S=mix(S,C(246,248,252),sm(mon+(fin-.5)*.25,.60,.78))
S=mix(S,C(244,222,170),(1-sm(t,.004,.013))*.95)
cos=sm(fb(Q,1.9,4,s=140),.63,.67)*(1-bos);S=mix(S,C(118,108,124)*(1+(fin-.5)*.5),cos*.85)                    # la Costra
agua=1-sm(t,-.002,.002);A=mix(S,A,agua)
hie=sm(lat+(fb(P,6,4,s=33)-.5)*.22,.86,.90);A=mix(A,C(236,246,250)*(1+(fin-.5)*.10),hie);agua=agua*(1-hie)
alt=np.clip(np.where(t>0,.30+np.minimum(t,.12)*1.2+mon*.46+bos*(.045+.05*gr)+(fin-.5)*.05,.30+np.maximum(t,-.2)*.25),0,1);alt=np.where(hie>.5,.36+(fin-.5)*.05,alt)
ciu=(sm(fb(P,9,3,s=171),.60,.68)*(1-sm(mon,.05,.2))*sm(t,.006,.02)*(1-sm(t,.07,.12))*(1-hie));pt=rg.random((H//3,W//3));pt=np.kron((pt>.90)*rg.random(pt.shape)**.6,np.ones((3,3)));luz=np.asarray(Image.fromarray((np.clip(ciu*pt,0,1)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1.3))).astype('f4')/255*2.6
Image.fromarray(np.clip(A,0,255).astype('u1').transpose(1,2,0)).resize((2048,1024),Image.LANCZOS).save(D+'suelo.webp','WEBP',quality=88,method=6)
Image.fromarray((np.clip(np.stack([alt,agua,luz]),0,1)*255).astype('u1').transpose(1,2,0)).resize((2048,1024),Image.LANCZOS).save(D+'datos.webp','WEBP',quality=88,method=6)
# nubes: bandas arrastradas por el viento y algún remolino
v=np.stack([fb(P,1.7,4,s=211),fb(P,1.7,4,s=223),fb(P,1.7,4,s=237)])-.5;R=P.copy();R[1]=R[1]*1.9;R=R+v*1.25;nb=fb(R,2.5,8,.56,s=300)*.75+fb(R,9,4,.55,s=320)*.25;nb=sm(nb,.485,.66)*(.35+.65*sm(fb(P,1.9,3,s=350),.36,.56))
Image.fromarray((nb*255).astype('u1')).resize((1024,512),Image.LANCZOS).convert('RGB').save(D+'nubes.webp','WEBP',quality=84,method=6)
# ruido repetible 512
def rep(n,o,g=.55,s=1):
    r=np.random.default_rng(s);T=0;a=1;t=0;y,x=np.mgrid[0:n,0:n]/n
    for q in range(o):
        m=4*2**q;g_=r.random((m,m));X,Y=x*m,y*m;i,j=X.astype(int),Y.astype(int);u,v=X-i,Y-j;u,v=[k*k*k*(k*(k*6-15)+10) for k in(u,v)];f=lambda a_,b_:g_[(j+b_)%m,(i+a_)%m];T=T+a*((f(0,0)*(1-u)+f(1,0)*u)*(1-v)+(f(0,1)*(1-u)+f(1,1)*u)*v);t+=a;a*=g
    T/=t;return (T-T.min())/(T.max()-T.min())
Image.fromarray((np.stack([rep(512,7,.55,1),rep(512,5,.5,2),rep(512,7,.62,3)],-1)*255).astype('u1')).save(D+'ruido.webp','WEBP',quality=90,method=6)
for f in sorted(os.listdir(D)):print(f,os.path.getsize(D+f)//1024,'KB')
