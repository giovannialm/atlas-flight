from pathlib import Path
root=Path('runtime')
files=[p.relative_to(root) for p in root.rglob('*') if p.is_file() and p.name!='default_app.asar' and ('locales' not in p.parts or p.name in ['pt-BR.pak','en-US.pak','pt-PT.pak'])]
dirs=sorted(set(f.parent for f in files),key=lambda d:len(d.parts))
with open('payload.nsh','w',encoding='utf-8-sig') as f:
 for d in dirs:
  print('SetOutPath "$INSTDIR'+('\\'+str(d) if d.parts else '')+'"',file=f)
  for p in files:
   if p.parent==d:print('File "runtime\\'+str(p)+'"',file=f)
with open('clean.nsh','w',encoding='utf-8-sig') as f:
 for p in files:print('Delete "$INSTDIR\\'+str(p)+'"',file=f)
 for d in reversed(dirs):
  if d.parts:print('RMDir "$INSTDIR\\'+str(d)+'"',file=f)
print(len(files))
