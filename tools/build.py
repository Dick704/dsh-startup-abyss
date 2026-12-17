"""Rebuild offline. Python 3.9+ standard library. No parent directories or downloads."""
import base64, hashlib, json, re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
scene = root/'scene'
assets = root/'assets'
out = root/'lib'
(out/'assets').mkdir(parents=True, exist_ok=True)
def text(path):
    return path.read_text(encoding='utf-8')
def write(path, s):
    path.write_bytes(s.encode('utf-8'))
def data(path, mime):
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
def shader(path):
    return text(scene/path).replace('/* ARENA */', text(scene/'arena.glsl'))
def sha(b):
    return hashlib.sha256(b).hexdigest()
def build():
    pictures = dict(plate='Gate01-Approved-Plate',body='Subject-Light-Mattes',
                    stage='Arena-Light-Mattes',grainMap='Fog-Volume-Slices',disc='chest')
    order='three.core.min three.module.min util planes aperture afterimage voice bridge landing art machine pelagic aurora studio'
    mark=text(assets/'deepseek-mark.svg').split('<path d="',1)[1].split('"')[0]
    if not re.fullmatch(r'[MmAaCcHhLlQqSsTtVvZz0-9., +Ee-]+',mark):
        raise ValueError('Expected only path commands in mark')
    pkg=dict(project=shader('src/project.glsl'),particles=shader('src/particles.glsl'),
        pictures={k:data(assets/(n+'.png'),'image/png') for k,n in pictures.items()},
        angles=json.loads(text(assets/'mechanical-motion.json'))['angles'],mark=mark,
        sfx={k:data(assets/'audio'/(k+'.wav'),'audio/wav') for k in 'hit core memory voice enter fast loop'.split()},
        world=shader('tail/world.glsl'),
        modules={n+'.js':text(scene/'tail'/(n+'.js')) for n in order.split()},
        license=text(scene/'tail/THREE-LICENSE.txt'))
    app='\n'.join(text(scene/'src'/(n+'.js')) for n in
        'layout engine design hud timeline audio controls input daily boot'.split())
    blob=json.dumps(pkg,ensure_ascii=False,separators=(',',':')).replace('</',r'<\/')
    html=text(scene/'src/page.html').replace('@@GUEST@@',text(root/'src/guest.js')).replace('@@DATA@@',blob).replace('@@APP@@',app)
    if html.count('/*__ABYSS_OPTIONS__*/null') != 1: raise ValueError('Missing frame options')
    write(out/'assets/abyss.html',html)
    js=text(root/'src/host.js').replace('__GUEST_DIGEST__',sha(html.encode())).replace('__SIGNET__',mark)
    write(out/'splash.js',js)
    for file in ['assets/abyss.html','splash.js']:
        print(sha((out/file).read_bytes()),file)
if __name__=='__main__':
    build()
