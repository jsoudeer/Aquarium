"""Image de Gemini -> pixel art sur la grille et la palette du jeu. Gratuit, relançable à volonté.
Usage : python3 convertir.py ID image.png sortie.png"""
import sys,json,os
import numpy as np
from PIL import Image
ICI=os.path.dirname(os.path.abspath(__file__))
rgb=lambda n:np.array([n>>16&255,n>>8&255,n&255],float)
mix=lambda a,b,t:a+(b-a)*t
def rampe(n):  # la même que ramp() dans art.js, avec les demi-tons
    m=rgb(n);h,l,d,x=mix(m,rgb(0xfffbe0),.62),mix(m,rgb(0xfff2b8),.3),mix(m,rgb(0x3b1f6b),.3),mix(m,rgb(0x1d1038),.68)
    return[h,mix(h,l,.5),l,mix(l,m,.5),m,mix(m,d,.5),d,x]
def lab(c):
    c=np.asarray(c,float)/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)
    c=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/np.array([.9505,1,1.089])
    f=np.where(c>.008856,np.cbrt(c),7.787*c+16/116)
    return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def convertir(ident,src,dst):
    I=json.load(open(f'{ICI}/refs/{ident}.json'));im=np.array(Image.open(src).convert('RGB')).astype(float)
    bord=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]]);fond=np.median(bord,0)
    plein=np.linalg.norm(lab(im)-lab(fond),axis=-1)>38
    ys,xs=np.where(plein)
    if not len(xs):sys.exit('Rien trouvé : le fond n\'est pas uni ?')
    # bords robustes : quelques points isolés ne doivent pas changer le cadrage
    x0,x1=np.percentile(xs,[.05,99.95]);y0,y1=np.percentile(ys,[.05,99.95])
    a0,b0,a1,b1=I['cadre'];W,H=I['grille'];k=min((a1-a0+1)/(x1-x0+1),(b1-b0+1)/(y1-y0+1))
    ox=(a0+a1+1)/2-(x0+x1+1)/2*k;oy=(b0+b1+1)/2-(y0+y1+1)/2*k
    c=I['couleurs'];pal=np.array(rampe(c['corps'])+rampe(c['ventre'])+rampe(c['nageoires'])+[rgb(0x1a1230),rgb(0xffffff),rgb(0xff8fa8)])
    d=np.linalg.norm(lab(im)[:,:,None]-lab(pal)[None,None],axis=-1);idx=d.argmin(-1);ecart=d.min(-1)
    out=np.zeros((H,W,4),np.uint8)
    for j in range(H):
        for i in range(W):
            u0,u1=int((i-ox)/k),max(int((i-ox)/k)+1,int((i+1-ox)/k));v0,v1=int((j-oy)/k),max(int((j-oy)/k)+1,int((j+1-oy)/k))
            if u0<0 or v0<0 or u1>im.shape[1] or v1>im.shape[0]:continue
            m=plein[v0:v1,u0:u1]
            if m.mean()<.5:continue
            out[j,i,:3]=pal[np.bincount(idx[v0:v1,u0:u1][m]).argmax()].round();out[j,i,3]=255  # couleur dominante, jamais une moyenne
    # pixels orphelins : ils prennent la couleur majoritaire autour d'eux
    ref=out.copy()
    for j in range(1,H-1):
        for i in range(1,W-1):
            v=[tuple(ref[j+b,i+a])for a in(-1,0,1)for b in(-1,0,1)if a or b]
            if tuple(ref[j,i])not in v:out[j,i]=max(set(v),key=v.count)
    # le bord se mélange au fond : on le repeint avec le contour du jeu, ce qui efface tout liseré
    A=np.pad(out[:,:,3]>0,1);bordure=(out[:,:,3]>0)&~(A[:-2,1:-1]&A[2:,1:-1]&A[1:-1,:-2]&A[1:-1,2:]);out[bordure,:3]=rampe(c['corps'])[-1].round()
    Image.fromarray(out).save(dst);Image.fromarray(out).resize((W*6,H*6),0).save(dst.replace('.png','_x6.png'))
    n=len({tuple(p)for p in out.reshape(-1,4)if p[3]});print(f"{I['nom']} : {W}x{H}, {n} couleurs, {100*(ecart[plein]>25).mean():.0f} % du dessin loin de la palette")
if __name__=='__main__':convertir(*sys.argv[1:4])
