# Uygulama simgeleri: oyundaki Popeye çizimiyle (cizim/popeye.js) aynı koordinatlar, şeffaf zemin.
# Çalıştır: python3 tools/ikon_uret.py  -> android-res/mipmap-*, assets/icons/*
import math, os
from PIL import Image, ImageDraw, ImageFilter

INK=(28,21,18,255); SKIN=(247,200,154,255); SHIRT=(31,42,74,255); CAP=(251,251,244,255); PIPE=(200,138,67,255)
SS=4

def quad(p0,p1,p2,n=10):
    return [((1-t)**2*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
def blob(pts):
    n=len(pts); mid=lambda a,b:((a[0]+b[0])/2,(a[1]+b[1])/2); out=[]
    cur=mid(pts[-1],pts[0])
    for i in range(n):
        m=mid(pts[i],pts[(i+1)%n]); out+=quad(cur,pts[i],m); cur=m
    return out
def ellp(cx,cy,rx,ry,rot=0,n=48):
    return [(cx+rx*math.cos(a)*math.cos(rot)-ry*math.sin(a)*math.sin(rot), cy+rx*math.cos(a)*math.sin(rot)+ry*math.sin(a)*math.cos(rot)) for a in [i/n*2*math.pi for i in range(n)]]

def render(size, bg=None):
    S=size*SS; im=Image.new('RGBA',(S,S),(0,0,0,0) if bg is None else bg); d=ImageDraw.Draw(im)
    sc=S*0.6; ox=S*0.43; oy=S*0.47
    T=lambda pts:[(ox+x*sc,oy+y*sc) for x,y in pts]
    lw=max(2,int(sc*0.04))
    def shape(pts,fill): d.polygon(T(pts),fill=fill,outline=INK,width=lw)
    def line(x1,y1,x2,y2,col,w): d.line(T([(x1,y1),(x2,y2)]),fill=col,width=max(1,int(sc*w)),joint='curve')
    # hale
    glow=Image.new('RGBA',(S,S),(0,0,0,0)); gd=ImageDraw.Draw(glow)
    gd.ellipse([ox-0.8*sc,oy-0.8*sc,ox+0.8*sc,oy+0.8*sc],fill=(157,255,106,120)); glow=glow.filter(ImageFilter.GaussianBlur(sc*0.12)); im.alpha_composite(glow); d=ImageDraw.Draw(im)
    shape(ellp(-0.06,0.5,0.44,0.24),SHIRT)
    shape([(-0.32,0.34),(-0.02,0.34),(-0.16,0.56)],(255,255,255,255))
    shape(ellp(0.42,0.42,0.26,0.2,-0.3),SKIN)
    # çapa
    a=lambda x,y:(0.42+x*0.13,0.42+y*0.13)
    for p,q in [((0,-0.7),(0,0.6)),((-0.35,-0.35),(0.35,-0.35))]: line(*a(*p),*a(*q),(31,59,138,255),0.024)
    pts=quad((-0.55,0.15),(-0.45,0.7),(0,0.6))+quad((0,0.6),(0.45,0.7),(0.55,0.15)); d.line(T([a(*p) for p in pts]),fill=(31,59,138,255),width=int(sc*0.024))
    shape(ellp(0.66,0.28,0.12,0.12),SKIN)
    shape(blob([(-0.36,-0.1),(-0.3,-0.42),(0.02,-0.5),(0.26,-0.36),(0.36,-0.16),(0.52,-0.02),(0.56,0.26),(0.3,0.42),(-0.04,0.3),(-0.3,0.18)]),SKIN)
    shape(ellp(-0.2,-0.02,0.07,0.1),SKIN)
    # şapka (döndürülmüş)
    r=-0.12; rot=lambda pts:[(-0.02+x*math.cos(r)-y*math.sin(r),-0.4+x*math.sin(r)+y*math.cos(r)) for x,y in pts]
    shape(rot(blob([(-0.32,0.04),(-0.26,-0.18),(0.04,-0.24),(0.3,-0.16),(0.34,0.04),(0.02,0.1)])),CAP)
    shape(rot([(-0.36,0.0),(0.38,0.0),(0.34,0.1),(-0.32,0.1)]),(231,231,224,255))
    line(0.06,-0.24,0.24,-0.2,INK,0.048); line(0.12,-0.14,0.24,-0.13,INK,0.052)
    d.ellipse([ox+0.255*sc,oy-0.185*sc,ox+0.325*sc,oy-0.115*sc],fill=INK)
    shape(ellp(0.38,-0.08,0.07,0.06),(240,192,146,255))
    shape(blob([(0.14,0.1),(0.4,0.06),(0.44,0.2),(0.2,0.23)]),(122,31,22,255))
    line(0.42,0.09,0.64,0.0,INK,0.104); line(0.42,0.09,0.64,0.0,PIPE,0.056)
    shape([(0.6,-0.16),(0.72,-0.16),(0.71,0.02),(0.61,0.02)],(214,160,99,255))
    return im.resize((size,size),Image.LANCZOS)

kok=os.path.join(os.path.dirname(__file__),'..')
dens={'mdpi':(48,108),'hdpi':(72,162),'xhdpi':(96,216),'xxhdpi':(144,324),'xxxhdpi':(192,432)}
for k,(s,fg) in dens.items():
    p=os.path.join(kok,'android-res',f'mipmap-{k}'); os.makedirs(p,exist_ok=True)
    ic=render(s); ic.save(os.path.join(p,'ic_launcher.png')); ic.save(os.path.join(p,'ic_launcher_round.png'))
    # uyarlanabilir simge ön katmanı: güvenli bölge için %66
    f=Image.new('RGBA',(fg,fg),(0,0,0,0)); inner=render(int(fg*0.66)); f.alpha_composite(inner,((fg-inner.width)//2,(fg-inner.height)//2)); f.save(os.path.join(p,'ic_launcher_foreground.png'))
os.makedirs(os.path.join(kok,'android-res','values'),exist_ok=True)
open(os.path.join(kok,'android-res','values','ic_launcher_background.xml'),'w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#00000000</color>\n</resources>\n')
ic=os.path.join(kok,'assets','icons'); os.makedirs(ic,exist_ok=True)
render(512).save(os.path.join(ic,'icon-512.png')); render(192).save(os.path.join(ic,'icon-192.png')); render(64).save(os.path.join(ic,'favicon.png'))
print('ok')
