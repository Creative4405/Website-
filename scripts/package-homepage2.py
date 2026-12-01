"""Immutable allowlisted hosting candidates; no deployment or private state."""
from pathlib import Path
import hashlib,json,re,zipfile,subprocess,posixpath
r=Path(__file__).resolve().parent.parent
release=r.parent/'hosting-upload-homepage2-2026-10-22'
base=r.parent/'hosting-upload-managed-services-2026-10-20/fcg-managed-services-candidate-2026-10-20-v3.zip'
sha=lambda b:hashlib.sha256(b).hexdigest()
assert sha(base.read_bytes())=='44d3861ea6186e22adc0777ea728ce732e563a0d5522d97b2514f13f0d6f5335'
with zipfile.ZipFile(base) as z:
 assert z.testzip() is None
 original={n:z.read(n)for n in z.namelist()}
home=(r/'index.html').read_bytes().decode('utf8');style=re.search(r'data-fcg-home-css="([^"]+)"',home)[1]
names=set(original)|{'assets/homepage2.css',style}
assert not any(n.startswith(('/','\\')) or '..'in n.split('/') or n.split('/')[0] in ['src','scripts','docs','portal','fcgportal','auth','node_modules','private','public'] or re.search(r'chatbot/config|\.env|\.bak|\.backup|uploads/|receipts|ledger|\.(?:md|py|zip)$',n) for n in names)
data={n:(r/n).read_bytes()for n in sorted(names)}
assert {'.htaccess','chatbot/.htaccess'}<=names
assert re.search(r'<style data-fcg-home-css="[^"]+">([\s\S]*?)</style>',home)[1].encode()==data[style]
for n,b in data.items():
 if n.endswith(('.js','.mjs')):
  for v in re.findall(r"(?:from\s*|import\s*\()\s*['\"]([^'\"]+)['\"]",b.decode('utf8')):
   if not v.startswith(('/','.')):continue
   v=v.split('?')[0].split('#')[0];dependency=v.lstrip('/')if v.startswith('/')else posixpath.normpath(posixpath.join(posixpath.dirname(n),v));assert dependency in data,(n,dependency)
catalogue=json.loads(data['chatbot/order-catalogue.json'])
for source,digest in catalogue['sources'].items():assert sha((r/source).read_bytes())==digest
private=Path('C:/Users/admin/.codex/private/fcg-quotation-20261016/fcg-assistant.php');assert private.is_file()
php='$v=require '+json.dumps(private.as_posix())+';$out=[];$scan=function($a)use(&$scan,&$out){foreach($a as$k=>$x){if(is_array($x))$scan($x);elseif(preg_match("/pass(?:word)?/i",(string)$k)&&is_string($x)&&strlen($x))$out[]=$x;}};$scan($v);echo json_encode($out);'
result=subprocess.run(['php','-r',php],capture_output=True);assert result.returncode==0
secrets=json.loads(result.stdout);assert secrets
assert all(not any(s.encode()in b for s in secrets)for b in data.values()),'Private value found in proposed public candidate'
changes={n:b for n,b in data.items()if original.get(n)!=b}
assert set(changes)=={'index.html','sitemap.xml','assets/homepage-bundle.css','assets/homepage-bundle.optimized.css','assets/homepage2.css',style},set(changes)
release.mkdir(exist_ok=True)
for kind,content in [('candidate',data),('update',changes)]:
 target=release/f'fcg-premium-homepage-2-{kind}-2026-10-22-v1.zip'
 with zipfile.ZipFile(target,'x',zipfile.ZIP_DEFLATED) as z:
  for n,b in content.items():z.writestr(n,b)
 with zipfile.ZipFile(target) as z:
  assert z.testzip()is None and len(z.namelist())==len(set(z.namelist()))
  assert all(z.read(n)==b for n,b in content.items())
 manifest={'releaseStatus':'HOLD; review, explicit approval, fresh host backup and applicable existing gates required; not deployed','base':{'file':base.name,'sha256':sha(base.read_bytes())},'zip':target.name,'bytes':target.stat().st_size,'sha256':sha(target.read_bytes()),'files':[{'file':n,'bytes':len(b),'sha256':sha(b)}for n,b in content.items()],'deletions':[],'protectedPathsExcluded':True,'privateLeakScan':'PASS','catalogueUnchanged':True}
 (release/f'homepage2-{kind}-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf8')
 (release/(target.stem+'.sha256')).write_text(manifest['sha256']+'  '+target.name+'\n',encoding='utf8')
 print(json.dumps({k:v for k,v in manifest.items()if k!='files'}|{'files':len(content)}))
