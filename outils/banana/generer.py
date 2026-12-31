"""Demande un poisson à Gemini. La clé n'est jamais ici : elle est ajoutée par le réseau de la session.
Usage : python3 generer.py MODELE ID [ID...]      une image par poisson et par lancement, trois au maximum
        python3 generer.py --modeles              liste gratuite des modèles d'image"""
import sys,json,os,base64,subprocess
ICI=os.path.dirname(os.path.abspath(__file__));API='https://generativelanguage.googleapis.com/v1beta/';MAX=3
CONSIGNE="""Redraw this exact character as polished, high-detail pixel art for a cozy children's aquarium game.
Keep: same species, same pose, strict side profile facing right (front view only if the reference is front view), same proportions, same main colours, same big friendly eyes, same single small closed mouth.
Improve: cleaner silhouette, readable volume, light from the upper right, material texture that follows the body, well-shaped fins or limbs.
Style: crisp square pixels on one regular grid of about {w} by {h} pixels, limited palette, dark tinted outline one pixel wide, no blur, no anti-aliasing, no gradient.
One single character, centred, fully visible, opaque. No accessory, no bubbles, no shadow, no text, no scenery. Background: perfectly flat {fond}, and never use that colour in the character."""
NOTES={'0':'A round goldfish.','8':'A small smooth orca.','4':'A jellyfish; suggest translucency with light tones only, keep every pixel opaque.','12':'An octopus with clearly separated tentacles.'}
def appel(chemin,corps=None):
    r=subprocess.run(['curl','-sS','-m','180',API+chemin]+(['-H','content-type: application/json','-d','@-']if corps else[]),input=json.dumps(corps)if corps else None,capture_output=True,text=True)
    if r.returncode:sys.exit(r.stderr)
    j=json.loads(r.stdout)
    if'error'in j:sys.exit(f"Erreur {j['error'].get('code')} : {j['error'].get('message')}")
    return j
if sys.argv[1]=='--modeles':
    for m in appel('models?pageSize=1000')['models']:
        if'image'in m['name']:print(m['name'],'|',m.get('displayName'),'|',m.get('supportedGenerationMethods'))
    sys.exit()
os.makedirs(f'{ICI}/brut',exist_ok=True)
for i in sys.argv[2:]:
    I=json.load(open(f'{ICI}/refs/{i}.json'));n=next((n for n in range(1,MAX+1)if not os.path.exists(f'{ICI}/brut/{i}_{n}.png')),None)
    if not n:print(i,': trois essais déjà faits, on s\'arrête');continue
    t=CONSIGNE.format(w=I['grille'][0],h=I['grille'][1],fond=I['fond'])+' '+NOTES.get(i,'')
    j=appel(f'models/{sys.argv[1]}:generateContent',{'contents':[{'parts':[{'text':t},{'inlineData':{'mimeType':'image/png','data':base64.b64encode(open(f'{ICI}/refs/{i}.png','rb').read()).decode()}}]}],'generationConfig':{'responseModalities':['IMAGE'],'imageConfig':{'aspectRatio':'1:1'}}})
    im=[p['inlineData']for c in j.get('candidates',[])for p in c.get('content',{}).get('parts',[])if'inlineData'in p and not p.get('thought')]
    if not im:print(i,': pas d\'image',json.dumps(j)[:400]);continue
    from io import BytesIO
    from PIL import Image
    Image.open(BytesIO(base64.b64decode(im[-1]['data']))).save(f'{ICI}/brut/{i}_{n}.png');print(I['nom'],'essai',n,j.get('usageMetadata'))
