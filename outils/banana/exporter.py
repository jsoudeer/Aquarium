"""Dessins convertis + zones -> sprites.js : une lettre par pixel, qui dit un rôle et non une couleur.
a-h corps, i-p ventre, q-x nageoires (du clair au contour), 0 encre, 1 blanc, 2 joue, 3 reflet, . vide
Usage : python3 exporter.py ID [ID...]"""
import sys,json,os
import numpy as np
from PIL import Image,ImageDraw
from convertir import rampe,rgb,lab,ICI
out={}
for i in sys.argv[1:]:
    I=json.load(open(f'{ICI}/refs/{i}.json'));Z=json.load(open(f'{ICI}/zones/{i}.json'));im=np.array(Image.open(f'{ICI}/pixels/{i}.png'));H,W=im.shape[:2];c=I['couleurs']
    P=rampe(c['corps'])+rampe(c['ventre'])+rampe(c['nageoires'])+[rgb(0x1a1230),rgb(0xffffff),rgb(0xff8fa8),rgb(0x6f7bff)];L='abcdefghijklmnopqrstuvwx0123';LP=lab(np.array(P))
    def masque(polys):
        m=Image.new('L',(W,H));d=ImageDraw.Draw(m)
        for p in polys:d.polygon([tuple(q)for q in p],fill=1)
        return np.array(m)>0
    pec=masque([Z['pectorale']])if Z.get('pectorale')else np.zeros((H,W),bool);nag=masque(Z['nageoires'])|pec
    ox,oy,ow,oh=Z['oeil'];T=np.full((H,W),'.')
    for y in range(H):
        for x in range(W):
            if not im[y,x,3]:continue
            v=im[y,x,:3].astype(float);k=int(np.linalg.norm(np.array(P)-v,axis=1).argmin())
            if k in(7,15,23):T[y,x]='h';continue  # tout contour suit le corps
            oeil=ox<=x<ox+ow and oy<=y<oy+oh
            ok=range(16,23)if nag[y,x]else[*range(7),*range(8,15)]+([24,25,27]if oeil else[24,26])
            T[y,x]=L[min(ok,key=lambda n:np.linalg.norm(LP[n]-lab(v)))]
    # la pectorale bat : on la détache, et on rebouche dessous avec le corps voisin
    dev=np.where(pec,T,'.');fond=T.copy()
    ys,xs=np.where(~pec&(T!='.')&(T!='h'))
    for y,x in zip(*np.where(pec&(T!='.'))):fond[y,x]=T[ys[n],xs[n]]if(n:=int(((ys-y)**2*3+(xs-x)**2).argmin()))>=0 else'.'
    out[i]={'w':W,'h':H,**{k:Z[k]for k in('d','pos','queue','oeil','bouche')},'nag':[''.join('1'if v else'.'for v in r)for r in nag],'corps':[''.join(r)for r in fond],'pec':[''.join(r)for r in dev]}
with open(f'{ICI}/../../sprites.js','w')as f:
    f.write('// Dessins de près venus de outils/banana (fichier produit par exporter.py, ne pas modifier à la main).\n// Une lettre par pixel : a-h corps, i-p ventre, q-x nageoires, 0 encre, 1 blanc, 2 joue, 3 reflet. Les couleurs viennent du poisson.\nexport const SPRITES='+json.dumps(out,separators=(',',':')).replace('],"','],\n"')+';\n')
