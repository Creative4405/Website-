"""Package the cumulative public update; never include the portal or private settings."""
from pathlib import Path
import hashlib,json,re,subprocess,zipfile,shutil
root=Path(__file__).resolve().parent.parent
release=root.parent/'hosting-upload-2026-10-17'
previous=release/'fcg-price-estimator-update-2026-10-17.zip'
pages=json.loads((root/'src/seo-pages.json').read_text(encoding='utf-8'))
files=set(p['file'] for p in pages.values())
with zipfile.ZipFile(previous) as archive: files.update(archive.namelist())
files.discard('chatbot/config.example.php')
styles=set()
for page in pages.values(): styles.update(re.findall(r'(assets/performance/styles-[a-f0-9]+\.css)',(root/page['file']).read_text(encoding='utf-8')))
knowledge=re.search(r"const KNOWLEDGE_URL='/([^']+)'",(root/'chatbot/widget.mjs').read_text(encoding='utf-8'))[1]
for p in (root/'assets').rglob('*'):
 if not p.is_file() or '.bak' in p.name or '.backup' in p.name: continue
 name=p.relative_to(root).as_posix()
 if '/fanvil-products/' in name and p.suffix.lower()=='.png': continue
 files.add(name)
files={name for name in files if not re.search(r'/styles-[a-f0-9]+\.css$',name) or name in styles}
files={name for name in files if not re.search(r'/knowledge-[a-f0-9]+\.json$',name) or name==knowledge}
runtime=['.htaccess','api.php','server.php','quotation-server.php','booking-server.php','estimator-server.php','support-server.php','support-cleanup.php','support.json','quotation.json','booking.json','estimator-pricing.json','quotation.mjs','booking.mjs','estimator.mjs','engine.mjs','widget.mjs','widget.css','launcher.css','loader.js']
files.update('chatbot/'+name for name in runtime)
files.update(p.relative_to(root).as_posix() for p in (root/'chatbot/knowledge').glob('*.json'))
assert all((root/name).is_file() for name in files)
assert not any(name.split('/')[0] in ['portal','fcgportal','auth','src','scripts','docs','node_modules','public'] for name in files)
assert not any('.env' in Path(name).name or 'private/' in name or re.search(r'chatbot/config',name) or '.backup' in name or '.bak' in name for name in files)

# Check runtime script imports against the proposed payload. No missing local dependency.
for name in files:
 if not name.endswith(('.mjs','.js')): continue
 source=(root/name).read_text(encoding='utf-8')
 for ref in re.findall(r"(?:from\s*|import\s*\()\s*['\"]([^'\"]+)['\"]",source):
  if not ref.startswith(('/','.')): continue
  target=ref.split('?')[0].split('#')[0]
  dependency=target.lstrip('/') if target.startswith('/') else (Path(name).parent/target).as_posix()
  assert dependency in files, f'Missing script dependency: {name} -> {dependency}'

# Read private password values solely in memory for a non-disclosing leak check.
private=Path('C:/Users/admin/.codex/private/fcg-quotation-20261016/fcg-assistant.php')
secrets=[]
if private.is_file():
 php='$v=require '+json.dumps(private.as_posix())+';$out=[];$scan=function($a)use(&$scan,&$out){foreach($a as$k=>$x){if(is_array($x))$scan($x);elseif(preg_match("/pass(?:word)?/i",(string)$k)&&is_string($x)&&strlen($x))$out[]=$x;}};$scan($v);echo json_encode($out);'
 result=subprocess.run(['php','-r',php],capture_output=True)
 assert result.returncode==0,'Private configuration check failed'
 secrets=json.loads(result.stdout)

release.mkdir(exist_ok=True)
target=release/'fcg-remote-support-update-2026-10-17.zip'
manifest=[]
with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED) as archive:
 for name in sorted(files):
  data=(root/name).read_bytes()
  assert not any(secret.encode('utf-8') in data for secret in secrets),'Secret detected in proposed public file'
  archive.writestr(name,data)
  manifest.append({'file':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
with zipfile.ZipFile(target) as archive: assert archive.testzip() is None
digest=hashlib.sha256(target.read_bytes()).hexdigest()
(release/(target.stem+'.sha256')).write_text(digest+'  '+target.name+'\n',encoding='utf-8')
(release/'support-archive-manifest.json').write_text(json.dumps({'files':manifest,'zipSha256':digest,'zipBytes':target.stat().st_size,'protectedPathsExcluded':True,'privatePasswordValuesChecked':bool(secrets)},indent=2),encoding='utf-8')
for name in ['support-deployment.md','support-security.md','support-report.md','support-changes.json','support-tests.json']:
 shutil.copyfile(root/'docs'/name,release/name)
print(json.dumps({'zip':str(target),'files':len(files),'bytes':target.stat().st_size,'sha256':digest,'privatePasswordValuesChecked':bool(secrets)}))
