import json
from collections import Counter
a=[];p={}
for i,n in enumerate(['baixa','alta'],1):
 f=json.load(open('vw_aerovia_'+n+'_v2.json',encoding='utf8'))['features']
 for r in f:
  q=r['properties'];c=r['geometry']['coordinates']
  x,y=q['from_fix_ident'],q['to_fix_ident']
  if not x or not y:continue
  p[x]=c[0][::-1];p[y]=c[-1][::-1]
  a.append([x,y,i,q['text_designator'],{'BOTH':'N','BACKWARD':'B','FORWARD':'F'}[q['direction']],q['lower_limit'],q['upper_limit']])
for f in json.load(open('waypoint_aisweb.json',encoding='utf8'))['features']:
 q=f['properties'];p[q['ident']]=[round(q['latitude'],6),round(q['longitude'],6)]
print(len(a),len(p),Counter(r[2] for r in a),sum(1 for x,y,*_ in a if x==y))
open('runtime/resources/app/ifr.js','w',encoding='utf8').write('const brazil='+json.dumps(dict(points=p,edges=a),separators=(',',':'))+';')
