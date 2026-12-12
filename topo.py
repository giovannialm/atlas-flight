from pathlib import Path
import sys,math,zipfile
sys.path.insert(0,'lib')
from PIL import Image
out=Path('runtime/resources/app/topo')
out.mkdir(exist_ok=True)
with zipfile.ZipFile('terrain.zip') as z:
 with z.open('HYP_50M_SR_W.tif') as stream:
  earth=Image.open(stream).convert('RGB')
print(earth.size)
def row(y):
 return earth.height*(.5-math.atan(math.sinh(math.pi*(1-2*y/8192)))/math.pi)
mesh=[((0,y,8192,y+16),(0,row(y),0,row(y+16),earth.width,row(y+16),earth.width,row(y))) for y in range(0,8192,16)]
world=earth.transform((8192,8192),Image.Transform.MESH,mesh,Image.Resampling.BILINEAR)
for z in reversed(range(4)):
 n=2**z
 for x in range(n):
  for y in range(n):
   world.crop((x*1024,y*1024,x*1024+1024,y*1024+1024)).save(out/f'{z}-{x}-{y}.webp',quality=91)
 if z:world=world.resize((512*n,512*n),Image.Resampling.LANCZOS)
print(len(list(out.iterdir())))
