#!/usr/bin/env python3
"""Makes the 40 background loops (5 types x 8 palettes) as small VP9 WebM files in docs/media/background.
Run from the repo root:  python3 -I tools/make_backgrounds.py"""
import numpy as np, subprocess, os, math
OUT=os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__),'..')),'docs','media','background')
os.makedirs(OUT, exist_ok=True)
W,H,FR=540,960,60   # 2 s seamless loop at 30 fps
PAL={'ink':('#0B0B0B','#39FF14'),'red':('#E0242B','#FFD60A'),'paper':('#F4EFE3','#E0242B'),
     'yellow':('#FFD60A','#E0242B'),'teal':('#03101A','#2DE2D0'),'blue':('#0B2A6F','#FFD60A'),
     'green':('#0B3B24','#C6FF3D'),'pink':('#FF5FA2','#FFFFFF')}
def hx(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],dtype=np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
cx,cy=W/2,H/2
r=np.sqrt(((xx-cx)/cx)**2+((yy-cy)/cy)**2)/1.414
vig=1-0.45*np.clip(r,0,1)**2
rng0=np.random.default_rng(7)
field=rng0.normal(0,1,(H//24+2,W//24+2)).astype(np.float32)
from math import ceil
def upsample(f):
    import numpy as _n
    im=_n.kron(f,_n.ones((24,24),dtype=_n.float32))[:H,:W]
    return im
fib=upsample(field); fib=(fib-fib.mean())/ (fib.std()+1e-6)
def frame(kind, base, acc, i):
    t=i/FR
    img=np.ones((H,W,3),dtype=np.float32)*base[None,None,:]
    rng=np.random.default_rng(1000+i)
    if kind=='grain':
        img+= rng.normal(0,14,(H,W,1)).astype(np.float32)
        img*=vig[...,None]
    elif kind=='vignette':
        img*= (vig**1.4)[...,None]
    elif kind=='paper':
        img+= (fib*5)[...,None] + rng.normal(0,4,(H,W,1)).astype(np.float32)
        img*= (1-0.12*np.clip(r,0,1)**2)[...,None]
    elif kind=='scan':
        img*= vig[...,None]
        band=((yy/H - t) % 1.0)
        img+= (np.exp(-((band-0.5)/0.04)**2)*26*( (np.ones_like(yy)) ))[...,None]*np.array([1,1,1],dtype=np.float32)*0.5
        img*= np.where((yy.astype(int)%4)==0,0.82,1.0)[...,None]
    elif kind=='orb':
        for k,(ph,rad,amp) in enumerate([(0,260,0.55),(2.1,200,0.4),(4.2,160,0.35)]):
            ox=cx+ 120*math.cos(2*math.pi*t+ph); oy=cy+ 260*math.sin(2*math.pi*t+ph*0.7)
            d=np.sqrt((xx-ox)**2+(yy-oy)**2)/rad
            g=np.exp(-d*d*1.4)*amp
            img+= g[...,None]*(acc-img)
        img*=vig[...,None]
    return np.clip(img,0,255).astype(np.uint8)
kinds=['grain','vignette','paper','scan','orb']
n=0
for k in kinds:
    for name,(base_hex,acc_hex) in PAL.items():
        out=f'{OUT}/background-{k}-{name}.webm'
        base=hx(base_hex); acc=hx(acc_hex)
        p=subprocess.Popen(['/usr/bin/ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-',
            '-c:v','libvpx-vp9','-b:v','0','-crf','44','-deadline','realtime','-cpu-used','8','-pix_fmt','yuv420p','-an',out],stdin=subprocess.PIPE)
        for i in range(FR): p.stdin.write(frame(k,base,acc,i).tobytes())
        p.stdin.close(); p.wait(); n+=1
print('bg files', n, 'ok' if p.returncode==0 else 'fail')
