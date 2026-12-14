"""Rebuild the committed archive index; requires PyMuPDF. No network requests."""
import json,hashlib,pathlib,fitz
root=pathlib.Path(__file__).resolve().parents[1]; docs={}
for path in sorted((root/'public/service-data').glob('*.json')):
 service=json.loads(path.read_text())
 for a in service.get('attachments',[]):
  p=a.get('path') or ''
  if not p.startswith('/evidence/') or not p.endswith('.pdf'):continue
  docid=pathlib.Path(p).stem
  if docid not in docs:docs[docid]={'id':docid,'title':a['title'],'path':p,'url':a.get('source_url') or '', 'authority':a.get('authority') or '', 'publication':a.get('publication_date') or '', 'status':'archive_review_pending','services':[]}
  docs[docid]['services'].append({'slug':service['slug'],'name':service['name_bn']})
passport=root/'public/evidence/passport-form.pdf'
if passport.exists():docs['passport-form']={'id':'passport-form','title':'DIP e-Passport application form','path':'/evidence/passport-form.pdf','url':'https://www.epassport.gov.bd/api/v1/registrations/download-offline-form','authority':'Department of Immigration and Passports','publication':'','status':'selected_fields_observed','services':[]}
# Attach supplemental archives only to matching services in the submitted catalogue.
catalogue=json.loads((root/'public/demo-data.json').read_text())['services']
for d in docs.values():
 d['services']=[{'slug':s['slug'],'name':s['name_bn']} for s in catalogue if d['url'] and d['url'] in {s.get('official_url'),*[source.get('url') for source in s.get('sources',[])]}]
# Dated card guides: these originals are scanned or have unreliable font encoding.
# Keep visual pages and fingerprints; never pass garbled extraction off as searchable text.
for card in json.loads((root/'src/lib/card-archive-sources.json').read_text()):
 docs[card['id']]={**card,'status':'selected_pages_checked_independent_review_pending'}
for d in docs.values():
 p=root/('public'+d['path']);d['sha256']=hashlib.sha256(p.read_bytes()).hexdigest();pdf=fitz.open(p);pages=[]
 for i,page in enumerate(pdf):
  lines=[x.strip() for x in page.get_text().splitlines() if x.strip()];text='' if d['id'].startswith('cards-') else '\n'.join(lines)[:40000];pages.append({'page':i+1,'text':text,'searchable':len(text)>50})
 d['pages']=len(pages);d['textPages']=sum(p['searchable'] for p in pages)
 (root/'public/proof-data'/f"{d['id']}.json").write_text(json.dumps({'id':d['id'],'sha256':d['sha256'],'pages':pages},ensure_ascii=False))
(root/'src/lib/proof-manifest.json').write_text(json.dumps(list(docs.values()),ensure_ascii=False,indent=2))
print(f'Indexed {len(docs)} archived PDFs and {sum(d["pages"] for d in docs.values())} pages; scanned pages stay labelled.')
