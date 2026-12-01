"""Create the immutable public navigation candidate. Never deploy."""
from pathlib import Path
import hashlib,json,re,subprocess,zipfile,posixpath

root=Path(__file__).resolve().parent.parent
release=root.parent/'hosting-upload-navigation-2026-10-19'
previous=root.parent/'hosting-upload-customer-reviews-2026-10-19/fcg-customer-reviews-candidate-2026-10-19-v2.zip'
pages=json.loads((root/'src/seo-pages.json').read_text(encoding='utf8'))
with zipfile.ZipFile(previous) as archive:
 assert archive.testzip() is None
 assert hashlib.sha256(previous.read_bytes()).hexdigest()=='45c2c0fe19288196ec1b75ebfcd2c8a844999605841a035efce3d3dbfcf6965c'
 files=set(archive.namelist())
files.update(p['file'] for p in pages.values())
# Include only logos already present in the validated public HTML projection.
files.update(re.findall(r'assets/client-review-logos/[a-z0-9][a-z0-9-]*\.(?:png|jpe?g|webp)',(root/'client-reviews/index.html').read_text(encoding='utf8')))
files.update(['assets/order-online.css','assets/order-online.mjs','assets/order-handover.mjs','chatbot/order.mjs','chatbot/order-catalogue.json','chatbot/order-server.php','chatbot/order-cleanup.php','assets/client-reviews.css','assets/client-reviews.mjs','chatbot/review.json','chatbot/review-server.php','chatbot/review-cleanup.php'])
styles=set()
for p in pages.values():styles.update(re.findall(r'assets/performance/styles-[a-f0-9]+\.css',(root/p['file']).read_text(encoding='utf8')))
files={name for name in files if not re.search(r'/styles-[a-f0-9]+\.css$',name)}|styles
knowledge=re.search(r"const KNOWLEDGE_URL='/([^']+)'",(root/'chatbot/widget.mjs').read_text(encoding='utf8'))[1]
files={name for name in files if not re.search(r'/knowledge-[a-f0-9]+\.json$',name)}|{knowledge}
assert all((root/name).is_file() for name in files)
assert all(not name.startswith(('/', '\\')) and '..' not in name.split('/') for name in files)
assert not any(name.split('/')[0] in ['portal','fcgportal','auth','src','scripts','docs','public','node_modules'] for name in files)
assert not any('.backup' in name or '.bak' in name or re.search(r'chatbot/config|\.env|\.py$|\.md$|receipts|ledger|uploads/',name) for name in files)
assert {'.htaccess','chatbot/.htaccess'}<=files
for name in files:
 if not name.endswith(('.js','.mjs')):continue
 for ref in re.findall(r"(?:from\s*|import\s*\()\s*['\"]([^'\"]+)['\"]",(root/name).read_text(encoding='utf8')):
  if not ref.startswith(('/','.')):continue
  clean=ref.split('?')[0].split('#')[0]
  dependency=clean.lstrip('/') if clean.startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(name),clean))
  assert dependency in files,f'Missing runtime dependency: {name} -> {dependency}'
c=json.loads((root/'chatbot/order-catalogue.json').read_text(encoding='utf8'))
for source,digest in c['sources'].items():assert hashlib.sha256((root/source).read_bytes()).hexdigest()==digest
private=Path('C:/Users/admin/.codex/private/fcg-quotation-20261016/fcg-assistant.php')
assert private.is_file(),'Private leak-check configuration unavailable'
php='$v=require '+json.dumps(private.as_posix())+';$out=[];$scan=function($a)use(&$scan,&$out){foreach($a as$k=>$x){if(is_array($x))$scan($x);elseif(preg_match("/pass(?:word)?/i",(string)$k)&&is_string($x)&&strlen($x))$out[]=$x;}};$scan($v);echo json_encode($out);'
result=subprocess.run(['php','-r',php],capture_output=True);assert result.returncode==0
secrets=json.loads(result.stdout);assert secrets
release.mkdir(exist_ok=True);target=release/'fcg-navigation-candidate-2026-10-19.zip';manifest=[]
# Inspect everything before creating the output; a failed validation leaves no partial archive.
for name in sorted(files):
 data=(root/name).read_bytes();assert not any(s.encode() in data for s in secrets),'Secret detected in proposed public candidate'
 manifest.append({'file':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED) as archive:
 for row in manifest:archive.writestr(row['file'],(root/row['file']).read_bytes())
with zipfile.ZipFile(target) as archive:
 assert archive.testzip() is None
 assert len(archive.namelist())==len(set(archive.namelist()))
 for row in manifest:assert hashlib.sha256(archive.read(row['file'])).hexdigest()==row['sha256']
digest=hashlib.sha256(target.read_bytes()).hexdigest()
summary={'releaseStatus':'HOLD; not deployed; includes prior held reviews candidate; explicit approval, current host backup and existing release gates required','zip':str(target),'bytes':target.stat().st_size,'sha256':digest,'files':manifest,'protectedPathsExcluded':True,'privatePasswordLeakCheckPassed':True,'catalogueRevision':c['revision']}
(release/'navigation-manifest.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
(release/(target.stem+'.sha256')).write_text(digest+'  '+target.name+'\n',encoding='utf8')
print(json.dumps({k:v for k,v in summary.items() if k!='files'}|{'files':len(files)}))
