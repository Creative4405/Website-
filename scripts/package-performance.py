"""Create the public DirectAdmin update only after verification; no private application files."""
from pathlib import Path
import hashlib
import json
import re
import shutil
import subprocess
import zipfile

root = Path(__file__).resolve().parent.parent
release = root.parent / 'hosting-upload-2026-10-17'
previous = root.parent / 'hosting-upload-2026-10-16/fcg-seo-update-2026-10-16.zip'
assert previous.is_file()
pages = json.loads((root / 'src/seo-pages.json').read_text(encoding='utf-8'))
files = set(p['file'] for p in pages.values())
with zipfile.ZipFile(previous) as archive:
    files.update(archive.namelist())
styles = set()
for page in pages.values():
    styles.update(re.findall(r'(assets/performance/styles-[a-f0-9]+\.css)', (root / page['file']).read_text(encoding='utf-8')))
knowledge = re.search(r"const KNOWLEDGE_URL='/([^']+)'", (root / 'chatbot/widget.mjs').read_text(encoding='utf-8'))[1]
for p in (root / 'assets').rglob('*'):
    if not p.is_file():
        continue
    name = p.relative_to(root).as_posix()
    if '.bak' in p.name or '.backup' in p.name:
        continue
    # Original phone PNGs are retained on hosting. Ship their real WebP counterparts.
    if '/fanvil-products/' in name and p.suffix.lower() == '.png':
        continue
    if re.search(r'/styles-[a-f0-9]+\.css$', name) and name not in styles:
        continue
    if re.search(r'/knowledge-[a-f0-9]+\.json$', name) and name != knowledge:
        continue
    files.add(name)
files.update(['chatbot/launcher.css', 'logo.png', 'favicon.ico', 'favicon-16x16.png', 'favicon-36x36.png', 'apple-touch-icon.png'])
assert all((root / name).is_file() for name in files)
assert not any(name.split('/')[0] in ['portal', 'fcgportal', 'auth', 'src', 'scripts', 'docs', 'node_modules'] for name in files)
assert not any('.env' in Path(name).name or 'private/' in name or re.search(r'chatbot/config(?!\.example)', name) for name in files)

# Consume the existing private configuration in a subprocess without displaying it.
# Only scan for nonempty password values; never put them in a report or argument.
private = Path('C:/Users/admin/.codex/private/fcg-quotation-20261016/fcg-assistant.php')
secrets = []
if private.is_file():
    php = '$v=require ' + json.dumps(private.as_posix()) + ';$out=[];$scan=function($a)use(&$scan,&$out){foreach($a as$k=>$x){if(is_array($x))$scan($x);elseif(preg_match("/pass(?:word)?/i",(string)$k)&&is_string($x)&&strlen($x))$out[]=$x;}};$scan($v);echo json_encode($out);'
    result = subprocess.run(['php', '-r', php], capture_output=True)
    assert result.returncode == 0, 'Private configuration check failed'
    secrets = json.loads(result.stdout)

release.mkdir(exist_ok=True)
target = release / 'fcg-performance-update-2026-10-17.zip'
manifest = []
with zipfile.ZipFile(target, 'x', zipfile.ZIP_DEFLATED) as archive:
    for name in sorted(files):
        data = (root / name).read_bytes()
        assert not any(secret.encode('utf-8') in data for secret in secrets), 'Secret detected in a proposed public file'
        archive.writestr(name, data)
        manifest.append({'file': name, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
with zipfile.ZipFile(target) as archive:
    assert archive.testzip() is None
digest = hashlib.sha256(target.read_bytes()).hexdigest()
(release / (target.stem + '.sha256')).write_text(digest + '  ' + target.name + '\n', encoding='utf-8')
(release / 'archive-manifest.json').write_text(json.dumps({'files': manifest, 'zipSha256': digest, 'zipBytes': target.stat().st_size, 'privatePasswordValuesChecked': bool(secrets), 'protectedPathsExcluded': True}, indent=2), encoding='utf-8')
for name in ['performance-report.md', 'performance-deployment.md', 'performance-results.json', 'performance-environment.json', 'performance-font-sources.json', 'performance-changes.json']:
    shutil.copyfile(root / 'docs' / name, release / name)
print(json.dumps({'zip': str(target), 'files': len(files), 'bytes': target.stat().st_size, 'sha256': digest, 'privatePasswordValuesChecked': bool(secrets)}))
