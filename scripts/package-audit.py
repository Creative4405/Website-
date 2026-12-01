"""Package the audited public update without portal files, secrets or dev tooling."""
from pathlib import Path
import hashlib,json,re,subprocess,zipfile

root=Path(__file__).resolve().parent.parent
release=root.parent/'hosting-upload-2026-10-18'
previous=root.parent/'hosting-upload-2026-10-17/fcg-remote-support-update-2026-10-17.zip'
pages=json.loads((root/'src/seo-pages.json').read_text(encoding='utf8'))
with zipfile.ZipFile(previous) as archive: files=set(archive.namelist())
files.update(page['file'] for page in pages.values())
styles=set()
for page in pages.values():styles.update(re.findall(r'assets/performance/styles-[a-f0-9]+\.css',(root/page['file']).read_text(encoding='utf8')))
files={name for name in files if not re.search(r'/styles-[a-f0-9]+\.css$',name)}|styles
knowledge=re.search(r"const KNOWLEDGE_URL='/([^']+)'",(root/'chatbot/widget.mjs').read_text(encoding='utf8'))[1]
files={name for name in files if not re.search(r'/knowledge-[a-f0-9]+\.json$',name)}|{knowledge}
assert all((root/name).is_file() for name in files)
assert not any(name.split('/')[0] in ['portal','fcgportal','auth','src','scripts','docs','public','node_modules'] for name in files)
assert not any('.backup' in name or '.bak' in name or re.search(r'chatbot/config|\.env|\.py$|\.md$',name) for name in files)
for name in files:
 if not name.endswith(('.js','.mjs')):continue
 for ref in re.findall(r"(?:from\s*|import\s*\()\s*['\"]([^'\"]+)['\"]",(root/name).read_text(encoding='utf8')):
  if not ref.startswith(('/','.')):continue
  clean=ref.split('?')[0].split('#')[0]
  dependency=clean.lstrip('/') if clean.startswith('/') else (Path(name).parent/clean).as_posix()
  assert dependency in files,f'Missing runtime dependency: {name} -> {dependency}'

# Values stay only in process memory. Output contains the result, never a value.
private=Path('C:/Users/admin/.codex/private/fcg-quotation-20261016/fcg-assistant.php')
secrets=[]
if private.is_file():
 php='$v=require '+json.dumps(private.as_posix())+';$out=[];$scan=function($a)use(&$scan,&$out){foreach($a as$k=>$x){if(is_array($x))$scan($x);elseif(preg_match("/pass(?:word)?/i",(string)$k)&&is_string($x)&&strlen($x))$out[]=$x;}};$scan($v);echo json_encode($out);'
 result=subprocess.run(['php','-r',php],capture_output=True)
 assert result.returncode==0,'Private leak-check configuration could not be loaded'
 secrets=json.loads(result.stdout)
release.mkdir(exist_ok=True)
target=release/'fcg-audited-public-update-2026-10-18.zip'
manifest=[]
with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED) as archive:
 for name in sorted(files):
  data=(root/name).read_bytes()
  assert not any(secret.encode() in data for secret in secrets),'Secret detected in proposed public update'
  archive.writestr(name,data);manifest.append({'file':name,'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()})
with zipfile.ZipFile(target) as archive:assert archive.testzip() is None
digest=hashlib.sha256(target.read_bytes()).hexdigest()
summary={'zip':str(target),'bytes':target.stat().st_size,'sha256':digest,'files':manifest,'protectedPathsExcluded':True,'privatePasswordLeakCheckPassed':bool(secrets)}
(release/'audit-archive-manifest.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
(release/(target.stem+'.sha256')).write_text(digest+'  '+target.name+'\n',encoding='utf8')
print(json.dumps({k:v for k,v in summary.items() if k!='files'}|{'files':len(files)}))
