"""Encode existing phone photographs as WebP; originals and project showcases stay intact."""
import hashlib,json,re
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parent.parent
result={'dimensions':{},'replacements':{},'originalPhoneBytes':0,'optimizedPhoneBytes':0}
for p in (ROOT/'assets/fanvil-products').rglob('*.png'):
    target=p.with_suffix('.webp')
    with Image.open(p) as image:
        image.convert('RGBA' if 'A' in image.getbands() else 'RGB').save(target,'WEBP',quality=90,method=6)
    old='/'+p.relative_to(ROOT).as_posix();new='/'+target.relative_to(ROOT).as_posix()
    result['replacements'][old]=new;result['originalPhoneBytes']+=p.stat().st_size;result['optimizedPhoneBytes']+=target.stat().st_size
for folder in ['assets','']:
    paths=(ROOT/folder).rglob('*') if folder else [ROOT/'logo.png']
    for p in paths:
        if not p.is_file() or p.suffix.lower() not in ['.webp','.png','.jpg','.jpeg','.avif']:continue
        try:
            with Image.open(p) as image:result['dimensions']['/'+p.relative_to(ROOT).as_posix()]=list(image.size)
        except (OSError,ValueError):pass
(ROOT/'src/seo-images.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps({k:result[k] for k in ['originalPhoneBytes','optimizedPhoneBytes']}))
