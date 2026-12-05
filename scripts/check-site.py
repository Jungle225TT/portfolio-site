from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json
ROOT=Path(__file__).resolve().parents[1]
class Doc(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.refs=[];self.images=[]
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  for k in ['href','src','data-lightbox']:
   if k in a:self.refs.append(a[k])
  if t=='img':self.images.append(a)
docs={};errors=[];checked=0
for f in ROOT.rglob('*.html'):
 p=Doc();p.feed(f.read_text());docs[f.resolve()]=p
for f,p in docs.items():
 if len(p.ids)!=len(set(p.ids)):errors.append(f'{f.name}: duplicate IDs')
 for im in p.images:
  if not im.get('alt'):errors.append(f'{f.name}: missing alt')
 for ref in p.refs:
  u=urlsplit(ref)
  if u.scheme or u.netloc:continue
  target=(f.parent/unquote(u.path)).resolve() if u.path else f
  checked+=1
  if not target.is_file():errors.append(f'{f.name}: missing {ref}')
  elif u.fragment and target in docs and u.fragment not in docs[target].ids:errors.append(f'{f.name}: missing anchor {ref}')
content=json.loads((ROOT/'assets/content.json').read_text())
assert len(content['projects'])==4
assert len({p['art'] for p in content['projects']})==4
assert content['projects'][0]['time']=='2026.03 — 2026.06'
for p in content['projects']:
 assert (ROOT/'assets/art'/p['art']).is_file()
 assert (ROOT/'pages'/f"{p['id']}.html").is_file()
assert '成都创新金融研究院' in (ROOT/'experience.html').read_text()
result={'pages':len(docs),'local_references_checked':checked,'projects':4,'errors':errors}
print(json.dumps(result,ensure_ascii=False,indent=2))
if errors:raise SystemExit(1)
