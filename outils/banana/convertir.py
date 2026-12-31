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
def pas(im):
    """Taille et décalage des « pixels » dessinés par Gemini, sur chaque axe : le pas qui aligne le mieux les changements de couleur."""
    R=[]
    for axe in(1,0):
        g=np.abs(np.diff(im,axis=axe)).sum(2);g=np.minimum(g,120).sum(1-axe);g=g-g.mean();n=np.arange(len(g))+1
        L=[(abs((g*np.exp(-2j*np.pi*n/p)).sum()),p)for p in np.arange(5,26,.02)];p=max(L)[1]
        f=np.angle((g*np.exp(-2j*np.pi*n/p)).sum());R.append((p,(-f/(2*np.pi)*p)%p,max(L)[0]/np.median([v for v,_ in L])))
    return R
def convertir(ident,src,dst):
    I=json.load(open(f'{ICI}/refs/{ident}.json'));im=np.array(Image.open(src).convert('RGB')).astype(float)
    bord=np.concatenate([im[0],im[-1],im[:,0],im[:,-1]]);fond=np.median(bord,0)
    # chaque couleur n'est mesurée qu'une fois ; seuil serré, pour ne pas prendre une joue rose pour le fond
    n=im.astype(int);teintes,inv=np.unique(n[...,0]<<16|n[...,1]<<8|n[...,2],return_inverse=True);inv=inv.reshape(n.shape[:2])
    LT=lab(np.stack([teintes>>16&255,teintes>>8&255,teintes&255],-1));plein=(np.linalg.norm(LT-lab(fond),axis=-1)>24)[inv]
    if not plein.any():sys.exit('Rien trouvé : le fond n\'est pas uni ?')
    (px,ox,qx),(py,oy,qy)=pas(im);print(f'pas {px:.2f} x {py:.2f}, netteté {qx:.0f} et {qy:.0f}')
    c=I['couleurs'];pal=np.array(rampe(c['corps'])+rampe(c['ventre'])+rampe(c['nageoires'])+[rgb(0x1a1230),rgb(0xffffff),rgb(0xff8fa8),rgb(0x6f7bff)])
    d=np.linalg.norm(LT[:,None]-lab(pal)[None],axis=-1);idx=d.argmin(-1)[inv];ecart=d.min(-1)[inv]
    W,H=int((im.shape[1]-ox)/px),int((im.shape[0]-oy)/py);out=np.zeros((H,W,4),np.uint8)
    for j in range(H):
        for i in range(W):
            # le coeur de la case seulement : ses bords sont flous
            u0,u1=round(ox+(i+.2)*px),round(ox+(i+.8)*px);v0,v1=round(oy+(j+.2)*py),round(oy+(j+.8)*py);m=plein[v0:v1,u0:u1]
            if m.mean()<.5:continue
            out[j,i,:3]=pal[np.bincount(idx[v0:v1,u0:u1][m]).argmax()].round();out[j,i,3]=255
    ys,xs=np.where(out[:,:,3]>0);out=np.pad(out[ys.min():ys.max()+1,xs.min():xs.max()+1],((2,2),(2,2),(0,0)));H,W=out.shape[:2]
    # pixels orphelins : ils prennent la couleur majoritaire autour d'eux
    ref=out.copy()
    for j in range(1,H-1):
        for i in range(1,W-1):
            v=[tuple(ref[j+b,i+a])for a in(-1,0,1)for b in(-1,0,1)if a or b]
            if tuple(ref[j,i])not in v:out[j,i]=max(set(v),key=v.count)
    # le bord se mélange au fond : on le repeint avec le contour du jeu, ce qui efface tout liseré
    A=np.pad(out[:,:,3]>0,1);bordure=(out[:,:,3]>0)&~(A[:-2,1:-1]&A[2:,1:-1]&A[1:-1,:-2]&A[1:-1,2:]);out[bordure,:3]=rampe(c['corps'])[-1].round()
    Image.fromarray(out).save(dst)
    n=len({tuple(p)for p in out.reshape(-1,4)if p[3]});print(f"{I['nom']} : {W}x{H}, {n} couleurs, {100*(ecart[plein]>25).mean():.0f} % du dessin loin de la palette")
if __name__=='__main__':convertir(*sys.argv[1:4])
