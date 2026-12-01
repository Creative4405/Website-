"""Create immutable public runtime ZIPs against the reviewed Process Timeline base.

This prepares review artifacts only. It does not deploy or include private state.
"""
from pathlib import Path
import hashlib
import json
import posixpath
import re
import subprocess
import zipfile

root = Path(__file__).resolve().parent.parent
release = root.parent / 'hosting-upload-hero-slider-2026-10-23'
base = root.parent / 'hosting-upload-process-timeline-2026-10-22/fcg-process-timeline-candidate-2026-10-22-v1.zip'
sha = lambda data: hashlib.sha256(data).hexdigest()
assert sha(base.read_bytes()) == '479a2de90e263f535db37fc71dc0601c8c9d17f9137b34d91dbb56e6d5a86743'
with zipfile.ZipFile(base) as archive:
    assert archive.testzip() is None
    original = {name: archive.read(name) for name in archive.namelist()}

home = (root / 'index.html').read_bytes().decode('utf8')
style = re.search(r'data-fcg-home-css="([^"]+)"', home)[1]
images = {path.relative_to(root).as_posix() for path in (root / 'assets/hero/20261023').glob('*') if path.is_file()}
assert len(images) == 51
names = set(original) | {style, 'assets/hero-slider.js'} | images
assert not any(
    name.startswith(('/', '\\')) or '..' in name.split('/')
    or name.split('/')[0] in ['src', 'scripts', 'docs', 'portal', 'fcgportal', 'auth', 'node_modules', 'private', 'public']
    or re.search(r'chatbot/config|\.env|\.bak|\.backup|uploads/|receipts|ledger|\.(?:md|py|zip)$', name)
    for name in names
)
data = {name: (root / name).read_bytes() for name in sorted(names)}
assert {'.htaccess', 'chatbot/.htaccess'} <= names
assert re.search(r'<style data-fcg-home-css="[^"]+">([\s\S]*?)</style>', home)[1].encode() == data[style]
assert 'HOMEPAGE_HERO_SLIDER:START' in home and 'HOW_WE_WORK_TIMELINE:START' in home
for name, body in data.items():
    if name.endswith(('.js', '.mjs')):
        for value in re.findall(r"(?:from\s*|import\s*\()\s*['\"]([^'\"]+)['\"]", body.decode('utf8')):
            if not value.startswith(('/', '.')):
                continue
            value = value.split('?')[0].split('#')[0]
            dependency = value.lstrip('/') if value.startswith('/') else posixpath.normpath(posixpath.join(posixpath.dirname(name), value))
            assert dependency in data, (name, dependency)
catalogue = json.loads(data['chatbot/order-catalogue.json'])
for source, digest in catalogue['sources'].items():
    assert sha((root / source).read_bytes()) == digest

# Inspect configured passwords privately, never logging their contents.
private = Path('C:/Users/admin/.codex/private/fcg-quotation-20261016/fcg-assistant.php')
assert private.is_file()
php = '$v=require ' + json.dumps(private.as_posix()) + ';$out=[];$scan=function($a)use(&$scan,&$out){foreach($a as$k=>$x){if(is_array($x))$scan($x);elseif(preg_match("/pass(?:word)?/i",(string)$k)&&is_string($x)&&strlen($x))$out[]=$x;}};$scan($v);echo json_encode($out);'
result = subprocess.run(['php', '-r', php], capture_output=True)
assert result.returncode == 0
secrets = json.loads(result.stdout)
assert secrets
assert all(not any(secret.encode() in body for secret in secrets) for body in data.values()), 'Private value found in proposed public candidate'

changes = {name: body for name, body in data.items() if original.get(name) != body}
assert set(changes) == {'index.html', 'assets/homepage-bundle.css', 'assets/homepage-bundle.optimized.css', 'assets/homepage2.css', 'sitemap.xml', 'assets/hero-slider.js', style} | images, set(changes)
release.mkdir(exist_ok=True)
for kind, content in [('candidate', data), ('update', changes)]:
    target = release / f'fcg-homepage-hero-slider-{kind}-2026-10-23-v1.zip'
    with zipfile.ZipFile(target, 'x', zipfile.ZIP_DEFLATED) as archive:
        for name, body in content.items():
            archive.writestr(name, body)
    with zipfile.ZipFile(target) as archive:
        assert archive.testzip() is None and len(archive.namelist()) == len(set(archive.namelist()))
        assert all(archive.read(name) == body for name, body in content.items())
    manifest = {
        'releaseStatus': 'HOLD: review, explicit approval, fresh hosting backup and applicable release gates required; not deployed',
        'base': {'file': base.name, 'sha256': sha(base.read_bytes()), 'requirement': 'Minimal update requires this exact reviewed Process Timeline base; live site currently differs'},
        'zip': target.name, 'bytes': target.stat().st_size, 'sha256': sha(target.read_bytes()),
        'files': [{'file': name, 'bytes': len(body), 'sha256': sha(body)} for name, body in content.items()],
        'deletions': [], 'protectedPathsExcluded': True, 'privateLeakScan': 'PASS', 'catalogueUnchanged': True,
    }
    (release / f'hero-slider-{kind}-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf8')
    (release / (target.stem + '.sha256')).write_text(manifest['sha256'] + '  ' + target.name + '\n', encoding='utf8')
    print(json.dumps({key: value for key, value in manifest.items() if key != 'files'} | {'files': len(content)}))
