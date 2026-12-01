"""Reproduce the approved local hero derivatives from verified stock originals.

Ordinary site builds retain these assets; they never download stock photos.
Use --download only to retrieve a missing original into the external QA folder.
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance
import argparse, hashlib, json, urllib.request

parser=argparse.ArgumentParser()
parser.add_argument('--originals-dir',type=Path,required=True)
parser.add_argument('--download',action='store_true')
args=parser.parse_args()
root=Path(__file__).resolve().parent.parent
photos=json.loads((root/'src/hero-imagery.json').read_text(encoding='utf8'))
out=root/'assets/hero/20261023-signature';out.mkdir(parents=True,exist_ok=True)
sha=lambda body:hashlib.sha256(body).hexdigest()
records=[]
for photo in photos:
    original=args.originals_dir/photo['original']
    if not original.is_file() and args.download:
        original.parent.mkdir(parents=True,exist_ok=True)
        request=urllib.request.Request(photo['download'],headers={'User-Agent':'Mozilla/5.0'})
        original.write_bytes(urllib.request.urlopen(request,timeout=60).read())
    assert sha(original.read_bytes())==photo['originalSha256'], 'Original differs: '+photo['id']
    image=ImageOps.exif_transpose(Image.open(original)).convert('RGB')
    if photo.get('sourceCrop'):
        left,top,right,bottom=photo['sourceCrop'];w,h=image.size
        image=image.crop((round(left*w),round(top*h),round(right*w),round(bottom*h)))
    grade=photo.get('grade',{})
    image=ImageEnhance.Color(image).enhance(grade.get('saturation',1))
    image=ImageEnhance.Contrast(image).enhance(grade.get('contrast',1))
    image=ImageEnhance.Brightness(image).enhance(grade.get('brightness',1))
    image=Image.blend(image,Image.new('RGB',image.size,(15,34,52)),grade.get('blueTint',0))
    variants=[]
    for name,width,height in [('desktop-960',960,540),('desktop-1440',1440,810),('desktop-1920',1920,1080),('mobile-480',480,640),('mobile-720',720,960)]:
        derivative=ImageOps.fit(image,(width,height),Image.Resampling.LANCZOS,centering=tuple(photo.get('mobileFocal',photo['focal']) if name.startswith('mobile') else photo['focal']))
        for extension,quality in [('avif',photo.get('quality',{}).get('avif',40)),('webp',photo.get('quality',{}).get('webp',72))]:
            target=out/(photo['id']+'-'+name+'.'+extension)
            derivative.save(target,format=extension.upper(),quality=quality,**({'speed':6}if extension=='avif'else{'method':6}))
            body=target.read_bytes();variants.append({'file':target.relative_to(root).as_posix(),'width':width,'height':height,'format':extension,'bytes':len(body),'sha256':sha(body)})
    records.append({'id':photo['id'],'author':photo['author'],'source':photo['source'],'license':'Unsplash License','licenseUrl':'https://unsplash.com/license','verifiedOn':'2026-10-23','use':'Illustrative technology photography; not FCG premises, installations, customers or portfolio work','processing':'Documented source crops, separate portrait/desktop crops, restrained colour grading and AVIF/WebP encoding; source crops exclude branding where specified','sourceCrop':photo.get('sourceCrop'),'focal':photo['focal'],'mobileFocal':photo.get('mobileFocal',photo['focal']),'grade':photo.get('grade',{}),'variants':variants})
manifest={'version':'20261023-signature1','photos':records}
(out/'credits.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf8')
print(json.dumps({'photos':len(records),'variants':sum(len(p['variants'])for p in records),'totalBytes':sum(v['bytes']for p in records for v in p['variants']),'firstSlideAvif':[{k:v for k,v in variant.items()if k in ['file','bytes']}for variant in records[0]['variants']if variant['format']=='avif']}))
