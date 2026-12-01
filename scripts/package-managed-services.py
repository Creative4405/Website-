"""Build the immutable public managed-services candidate from the verified header-polish v3 release. Never deploy."""
from pathlib import Path
import hashlib, json, re, subprocess, zipfile, posixpath

root = Path(__file__).resolve().parent.parent
release = root.parent / 'hosting-upload-managed-services-2026-10-20'
previous = root.parent / 'hosting-upload-header-polish-2026-10-20/fcg-header-polish-candidate-2026-10-20-v3.zip'
pages = json.loads((root / 'src/seo-pages.json').read_text(encoding='utf8'))
with zipfile.ZipFile(previous) as archive:
    assert archive.testzip() is None
    assert hashlib.sha256(previous.read_bytes()).hexdigest() == 'ff0a39c44c2f12ef5256c038cd78665e03d8172214a8ccc60c02ee85cf71946a'
    files = set(archive.namelist())
files.update(p['file'] for p in pages.values())
files.update(['assets/fcg-logo-light.svg','assets/managed-services.css','assets/managed-services.mjs','assets/managed-fields.mjs','chatbot/managed.mjs'])
styles = set()
for p in pages.values():
    styles.update(re.findall(r'assets/performance/styles-[a-f0-9]+\.css', (root / p['file']).read_text(encoding='utf8')))
files = {name for name in files if not re.search(r'/styles-[a-f0-9]+\.css$', name)} | styles
knowledge = re.search(r"const KNOWLEDGE_URL='/([^']+)'", (root / 'chatbot/widget.mjs').read_text(encoding='utf8'))[1]
files = {name for name in files if not re.search(r'/knowledge-[a-f0-9]+\.json$', name)} | {knowledge}
assert all((root / name).is_file() for name in files)
assert all(not name.startswith(('/', '\\')) and '..' not in name.split('/') for name in files)
assert not any(name.split('/')[0] in ['portal', 'fcgportal', 'auth', 'src', 'scripts', 'docs', 'public', 'node_modules'] for name in files)
assert not any('.backup' in name or '.bak' in name or re.search(r'chatbot/config|\.env|\.py$|\.md$|receipts|ledger|uploads/', name) for name in files)
assert {'.htaccess', 'chatbot/.htaccess'} <= files
for name in files:
    if not name.endswith(('.js', '.mjs')):
        continue
    for ref in re.findall(r"(?:from\s*|import\s*\()\s*['\"]([^'\"]+)['\"]", (root / name).read_text(encoding='utf8')):
        if not ref.startswith(('/', '.')):
            continue
        clean = ref.split('?')[0].split('#')[0]
        dependency = clean.lstrip('/') if clean.startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(name), clean))
        assert dependency in files, f'Missing runtime dependency: {name} -> {dependency}'
catalogue = json.loads((root / 'chatbot/order-catalogue.json').read_text(encoding='utf8'))
for source, digest in catalogue['sources'].items():
    assert hashlib.sha256((root / source).read_bytes()).hexdigest() == digest
private = Path('C:/Users/admin/.codex/private/fcg-quotation-20261016/fcg-assistant.php')
assert private.is_file(), 'Private leak-check configuration unavailable'
php = '$v=require ' + json.dumps(private.as_posix()) + ';$out=[];$scan=function($a)use(&$scan,&$out){foreach($a as$k=>$x){if(is_array($x))$scan($x);elseif(preg_match("/pass(?:word)?/i",(string)$k)&&is_string($x)&&strlen($x))$out[]=$x;}};$scan($v);echo json_encode($out);'
result = subprocess.run(['php', '-r', php], capture_output=True)
assert result.returncode == 0
secrets = json.loads(result.stdout)
assert secrets
manifest = []
for name in sorted(files):
    data = (root / name).read_bytes()
    assert not any(secret.encode() in data for secret in secrets), 'Secret detected in proposed public candidate'
    manifest.append({'file': name, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
release.mkdir(exist_ok=True)
target = release / 'fcg-managed-services-candidate-2026-10-20-v3.zip'
with zipfile.ZipFile(target, 'x', zipfile.ZIP_DEFLATED) as archive:
    for row in manifest:
        archive.writestr(row['file'], (root / row['file']).read_bytes())
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
    assert len(archive.namelist()) == len(set(archive.namelist()))
    for row in manifest:
        assert hashlib.sha256(archive.read(row['file'])).hexdigest() == row['sha256']
digest = hashlib.sha256(target.read_bytes()).hexdigest()
summary = {'releaseStatus': 'HOLD; not deployed; full local candidate includes prior navigation/reviews/footer/Client Experiences/premium-header/flagship-header work; verify current host baseline, fresh backup and applicable existing release gates before deployment', 'zip': str(target), 'bytes': target.stat().st_size, 'sha256': digest, 'files': manifest, 'protectedPathsExcluded': True, 'privatePasswordLeakCheckPassed': True, 'catalogueRevision': catalogue['revision']}
(release / 'managed-services-manifest.json').write_text(json.dumps(summary, indent=2), encoding='utf8')
(release / (target.stem + '.sha256')).write_text(digest + '  ' + target.name + '\n', encoding='utf8')
print(json.dumps({k: v for k, v in summary.items() if k != 'files'} | {'files': len(files)}))

with zipfile.ZipFile(previous) as old:
    old_names=set(old.namelist())
    changes=[row for row in manifest if row['file'] not in old_names or old.read(row['file'])!=(root/row['file']).read_bytes()]
patch=release/'fcg-managed-services-update-2026-10-20-v3.zip'
with zipfile.ZipFile(patch,'x',zipfile.ZIP_DEFLATED) as z:
    for row in changes:z.writestr(row['file'],(root/row['file']).read_bytes())
with zipfile.ZipFile(patch) as z:assert z.testzip() is None
patch_hash=hashlib.sha256(patch.read_bytes()).hexdigest()
(release/'managed-services-update-manifest.json').write_text(json.dumps({'releaseStatus':'HOLD; explicit approval, current host comparison and fresh backup required','base':str(previous),'zip':str(patch),'sha256':patch_hash,'bytes':patch.stat().st_size,'files':changes,'deletions':[]},indent=2),encoding='utf8')
(release/(patch.stem+'.sha256')).write_text(patch_hash+'  '+patch.name+'\n',encoding='utf8')
print(json.dumps({'patch':str(patch),'files':len(changes),'sha256':patch_hash,'bytes':patch.stat().st_size}))
