from pathlib import Path
import shutil,zipfile
base=Path(__file__).resolve().parent
dest=base/'runtime/resources/app'
dest.mkdir(parents=True,exist_ok=True)
for f in base.iterdir():
 if f.is_file() and f.suffix in {'.ico','.html','.js','.json','.db','.cjs','.mjs','.txt','.css'} and f.name!='adc.cjs':
  shutil.copyfile(f,dest/f.name)
with zipfile.ZipFile(base/'assets.zip') as z:z.extractall(dest)
shutil.copyfile(base/'Guia.md',base/'runtime/Guia.md')
