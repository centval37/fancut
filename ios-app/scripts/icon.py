from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageChops
import numpy as np,math,sys
S=2048
def vgrad(stops,w=S,h=S):
    y=np.linspace(0,1,h)[:,None];out=np.zeros((h,w,3))
    for i in range(len(stops)-1):
        (p0,c0),(p1,c1)=stops[i],stops[i+1];m=(y>=p0)&(y<=p1);t=np.clip((y-p0)/(p1-p0+1e-9),0,1)
        for k in range(3):out[:,:,k]=np.where(m,c0[k]+(c1[k]-c0[k])*t,out[:,:,k])
    return Image.fromarray(out.astype('uint8'))
def mask_fill(mask,img):
    o=Image.new('RGBA',mask.size,(0,0,0,0));o.paste(img,(0,0),mask);return o
def art(scale=1.0):
    bg=vgrad([(0,(255,255,255)),(.32,(226,236,255)),(.7,(76,120,255)),(1,(26,58,200))]).convert('RGBA')
    # soft light bloom top-left and glossy top edge
    bloom=Image.new('L',(S,S));ImageDraw.Draw(bloom).ellipse([-S*.2,-S*.45,S*.9,S*.35],fill=150);bloom=bloom.filter(ImageFilter.GaussianBlur(S*.08))
    bg=Image.composite(Image.new('RGBA',(S,S),(255,255,255,255)),bg,bloom)
    X=lambda v:v*scale
    f=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf',int(X(900)))
    m=Image.new('L',(S,S));d=ImageDraw.Draw(m);bb=d.textbbox((0,0),'U',font=f);w=bb[2]-bb[0];h=bb[3]-bb[1]
    sh_h=X(640);gap=X(120);tot=h+gap+sh_h;top=S/2-tot/2
    ux=S/2-w/2-bb[0];uy=top-bb[1];d.text((ux,uy),'U',font=f,fill=255)
    # U: deep navy to royal blue, with glossy top highlight and inner bevel
    ug=vgrad([(0,(17,34,92)),(.5,(30,64,175)),(1,(37,99,235))])
    sh=Image.new('RGBA',(S,S),(0,0,0,0));sm=m.filter(ImageFilter.GaussianBlur(X(26)));sh.paste((10,25,80,150),(0,int(X(28))),sm)
    out=bg.copy();out.alpha_composite(sh);out.alpha_composite(mask_fill(m,ug.convert('RGBA')))
    # bevel: light from top-left
    sh1=ImageChops.offset(m,int(X(9)),int(X(12)));edge=ImageChops.subtract(m,sh1).filter(ImageFilter.GaussianBlur(X(3)))
    out.alpha_composite(mask_fill(edge.point(lambda v:min(255,int(v*1.2))),Image.new('RGBA',(S,S),(170,200,255,255))))
    ya=uy+bb[1];gla=np.zeros((S,S),'uint8')
    for yy in range(int(ya),int(ya+h*.55)):gla[yy,:]=int(85*(1-(yy-ya)/(h*.55)))
    gl=ImageChops.multiply(Image.fromarray(gla),m)
    out.alpha_composite(mask_fill(gl,Image.new('RGBA',(S,S),(255,255,255,255))))
    # scissors
    k=X(.92)*0.66;cy=top+h+gap+sh_h/2;L=1500*k;px=S/2+L*0.06;ang=math.radians(14);bl=L*.52;bw=120*k
    def sc(dd,fill,off=0,grow=0):
        for sg in(1,-1):
            a=sg*ang;ca,sa=math.cos(a),math.sin(a);nx,ny=sa,ca;pts=[]
            for t in [i/30 for i in range(31)]:
                x=px+bl*t*ca;y=cy+off-bl*t*sa;wd=bw*(1-t*.9)+grow;pts.append((x-nx*wd,y-ny*wd))
            for t in [i/30 for i in range(30,-1,-1)]:
                x=px+bl*t*ca;y=cy+off-bl*t*sa;wd=bw*(1-t*.9)*.55+grow;pts.append((x+nx*wd,y+ny*wd))
            dd.polygon(pts,fill=fill)
            hy=cy+off+sg*300*k;hx=px-600*k
            dd.line([(px,cy+off),(hx+170*k,hy-sg*40*k)],fill=fill,width=int(140*k+grow*2))
            r=215*k+grow;wd2=int(118*k+grow*2);dd.ellipse([hx-r,hy-r,hx+r,hy+r],outline=fill,width=wd2)
    smk=Image.new('L',(S,S));sc(ImageDraw.Draw(smk),255)
    ring=Image.new('L',(S,S));sc(ImageDraw.Draw(ring),255,0,X(10))
    shd=Image.new('L',(S,S));sc(ImageDraw.Draw(shd),255,X(22),X(4));shd=shd.filter(ImageFilter.GaussianBlur(X(18)))
    out.alpha_composite(mask_fill(shd.point(lambda v:int(v*.55)),Image.new('RGBA',(S,S),(8,20,70,255))))
    out.alpha_composite(mask_fill(ring,Image.new('RGBA',(S,S),(255,255,255,255))))
    gg=vgrad([(0,(110,240,160)),(.5,(52,210,123)),(1,(18,150,80))],S,S)
    # gradient across scissors height
    y0=int(cy-300*k-230*k);y1=int(cy+300*k+230*k);gg=vgrad([(0,(52,210,123)),(max(.01,(y0)/S),(118,240,168)),(min(.99,(y1)/S),(16,140,74)),(1,(16,140,74))])
    out.alpha_composite(mask_fill(smk,gg.convert('RGBA')))
    hl=ImageChops.subtract(smk,ImageChops.offset(smk,0,int(X(7)))).filter(ImageFilter.GaussianBlur(X(2)))
    out.alpha_composite(mask_fill(hl.point(lambda v:int(v*.8)),Image.new('RGBA',(S,S),(220,255,232,255))))
    d=ImageDraw.Draw(out);r=58*k;d.ellipse([px-r,cy-r,px+r,cy+r],fill=(240,244,250));r=30*k;d.ellipse([px-r,cy-r,px+r,cy+r],fill=(110,120,140))
    # edges: white rim on top, deep blue rim at the bottom
    rim=Image.new('RGBA',(S,S),(0,0,0,0));rd=ImageDraw.Draw(rim)
    for i in range(int(X(26))):
        t=i/X(26);rd.line([(0,i),(S,i)],fill=(255,255,255,int(160*(1-t))));rd.line([(0,S-1-i),(S,S-1-i)],fill=(14,34,140,int(170*(1-t))))
    out.alpha_composite(rim)
    return out.convert('RGB')
out=sys.argv[1];full=art()
full.resize((1024,1024),Image.LANCZOS).save(out+'/icon-1024.png',optimize=True)
full.resize((180,180),Image.LANCZOS).save(out+'/apple-touch-icon.png',optimize=True)
def rounded(n):
    im=full.resize((n,n),Image.LANCZOS).convert('RGBA');m=Image.new('L',(n*4,n*4),0)
    ImageDraw.Draw(m).rounded_rectangle([0,0,n*4-1,n*4-1],radius=int(n*4*.22),fill=255);im.putalpha(m.resize((n,n),Image.LANCZOS));return im
rounded(512).save(out+'/icon-512.png',optimize=True);rounded(192).save(out+'/icon-192.png',optimize=True)
art(0.8).resize((512,512),Image.LANCZOS).save(out+'/icon-maskable-512.png',optimize=True)
