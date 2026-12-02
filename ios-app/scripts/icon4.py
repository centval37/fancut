from PIL import Image,ImageDraw,ImageFont,ImageFilter
import math,sys
S=4096;GR=(46,204,113);GRD=(30,150,82)
def bg():
    # same orange, given gentle depth: lighter top-left to slightly deeper bottom-right
    g=Image.new('RGB',(S,S));px=g.load()
    a=(255,112,74);b=(240,74,46)
    import numpy as np
    n=512;yy,xx=np.mgrid[0:n,0:n]/(n-1);t=np.clip((xx*.35+yy*.65),0,1)
    grad=Image.fromarray((t*255).astype('uint8'),'L').resize((S,S),Image.BILINEAR)
    return Image.composite(Image.new('RGB',(S,S),b),Image.new('RGB',(S,S),a),grad)
def art(scale=1.0):
    im=bg();c=S/2
    X=lambda v:v*scale
    f=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf',int(X(1900)))
    lay=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(lay)
    bb=d.textbbox((0,0),'U',font=f);w=bb[2]-bb[0];h=bb[3]-bb[1]
    k=0.92*scale;sh=900*k;gap=X(250);tot=h+gap+sh;top=c-tot/2-X(20)
    ux=c-w/2-bb[0];uy=top-bb[1]
    # soft shadow for the U and the scissors (same elements, subtle depth)
    shl=Image.new('RGBA',(S,S),(0,0,0,0));sd=ImageDraw.Draw(shl)
    sd.text((ux,uy+X(60)),'U',font=f,fill=(120,30,10,90))
    d.text((ux,uy),'U',font=f,fill=(255,255,255,255))
    sy=top+h+gap+sh/2;L=1500*k;px=c+L*0.06;ang=math.radians(14);bl=L*0.52;bw=118*k
    def scissors(dd,col,off=0):
        for sgn in(1,-1):
            a=sgn*ang;ca,sa=math.cos(a),math.sin(a);nx,ny=sa,ca
            pts=[]
            # tapered blade with curved back edge
            for t in [i/24 for i in range(25)]:
                x=px+bl*t*ca;y=sy+off-bl*t*sa;wd=bw*(1-t*.92)
                pts.append((x-nx*wd*(1 if sgn>0 else 1),y-ny*wd))
            for t in [i/24 for i in range(24,-1,-1)]:
                x=px+bl*t*ca;y=sy+off-bl*t*sa;wd=bw*(1-t*.92)*.55
                pts.append((x+nx*wd,y+ny*wd))
            dd.polygon(pts,fill=col)
            hy=sy+off+sgn*300*k;hx=px-600*k
            dd.line([(px,sy+off),(hx+170*k,hy-sgn*40*k)],fill=col,width=int(140*k))
            r=215*k;wd2=int(118*k);dd.ellipse([hx-r,hy-r,hx+r,hy+r],outline=col,width=wd2)
    scissors(sd,(120,30,10,90),X(60))
    shl=shl.filter(ImageFilter.GaussianBlur(X(70)))
    scissors(d,GR+(255,))
    r=62*k;d.ellipse([px-r,sy-r,px+r,sy+r],fill=(255,255,255,255));r=30*k;d.ellipse([px-r,sy-r,px+r,sy+r],fill=GRD+(255,))
    im=im.convert('RGBA');im.alpha_composite(shl);im.alpha_composite(lay)
    return im.convert('RGB')
out=sys.argv[1]
full=art()
full.resize((1024,1024),Image.LANCZOS).save(out+'/icon-1024.png',optimize=True)
full.resize((180,180),Image.LANCZOS).save(out+'/apple-touch-icon.png',optimize=True)
def rounded(n):
    im=full.resize((n,n),Image.LANCZOS).convert('RGBA');m=Image.new('L',(n*4,n*4),0)
    ImageDraw.Draw(m).rounded_rectangle([0,0,n*4-1,n*4-1],radius=int(n*4*.22),fill=255);im.putalpha(m.resize((n,n),Image.LANCZOS));return im
rounded(512).save(out+'/icon-512.png',optimize=True);rounded(192).save(out+'/icon-192.png',optimize=True)
art(0.78).resize((512,512),Image.LANCZOS).save(out+'/icon-maskable-512.png',optimize=True)
