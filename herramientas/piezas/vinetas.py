"""Las dos imágenes de la pantalla «¿Quién llega al planeta?», compuestas con las piezas ya hechas."""
import os,math,random
from PIL import Image,ImageDraw,ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
W,H=1080,660
def escena(pu,cielo,suelo,piezas,sale):
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);hz=int(H*.30)
    for y in range(H):
        a,b,t=(cielo[0],cielo[1],y/hz) if y<hz else (suelo[0],suelo[1],(y-hz)/(H-hz));d.line([(0,y),(W,y)],fill=tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3)))
    random.seed(4)
    for _ in range(90):
        x,y=random.random()*W,random.random()*hz*.8;d.ellipse([x,y,x+2,y+2],fill=(255,255,255))
    man=Image.new('RGBA',(W,H),(0,0,0,0));m=ImageDraw.Draw(man)
    for _ in range(70):
        x,y=random.random()*W,hz+random.random()*(H-hz);r=30+random.random()*90;c=suelo[2] if random.random()<.5 else suelo[1];m.ellipse([x-r,y-r*.3,x+r,y+r*.3],fill=(*c,60))
    im.paste(man.filter(ImageFilter.GaussianBlur(14)),(0,0),man.filter(ImageFilter.GaussianBlur(14)))
    for n,x,y,s in sorted(piezas,key=lambda q:q[2]):
        f=f'out-{pu}/{n}.png'
        p=Image.open(f if os.path.exists(f) else f'out/{n}.png').convert('RGBA');bb=p.getbbox();p=p.crop(bb);p=p.resize((int(p.width*s),int(p.height*s)),Image.LANCZOS);im.paste(p,(int(x-p.width/2),int(y-p.height)),p)
    im.save(f'../../assets/{sale}.jpg',quality=84,optimize=True)
escena('n',((11,46,62),(86,150,150)),((122,170,86),(92,142,74),(160,196,104)),[('coral0',70,250,1),('coral3',180,232,.9),('coral1',985,250,1),('coral4',880,235,.9),('coral2',1040,330,1),('arbol',245,420,.86),('nave',545,560,1.0),('hogar1',820,410,.95),('hogar2',985,520,1.0),('hogar0',800,600,1.0),('madre',130,615,.9),('esporas',330,625,.8),('mata0',420,640,1),('coral5',1040,640,1)],'naiu')
escena('t',((20,20,38),(150,98,88)),((158,132,104),(112,92,84),(182,156,122)),[('pico2a',110,300,.8),('pico2b',985,290,.85),('pico1a',330,240,.8),('roca1',700,235,1),('magma',255,455,.9),('nave',555,590,1.0),('hogar2',835,415,1.0),('hogar1',990,540,1.0),('hogar0',800,620,1.0),('rail',120,625,.95),('cuna',330,640,.8),('roca0',1040,640,1)],'torek')
