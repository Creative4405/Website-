"""Read-only public-site SEO inventory. Never reads portal/auth customer files."""
import argparse, collections, json, re, urllib.parse, xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
EXCLUDE={'portal','fcgportal','auth','src','docs','scripts','chatbot','node_modules','.git','.vscode','public'}
HOSTS={'futurecreativegroup.co.za','www.futurecreativegroup.co.za'}

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True);self.meta={};self.canonicals=[];self.headings=[];self.images=[];self.links=[];self.ids=set();self.schemas=[];self.scripts=[];self.styles=[];self.title='';self.capture=None;self.buffer=[];self.json=False;self.inHead=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='head':self.inHead=True
        if a.get('id'):self.ids.add(a['id'])
        if tag=='title' and self.inHead or re.fullmatch('h[1-6]',tag):self.capture=tag;self.buffer=[]
        if tag=='meta':self.meta[(a.get('name') or a.get('property') or '').lower()]=a.get('content','')
        if tag=='link':
            if a.get('rel')=='canonical':self.canonicals.append(a.get('href',''))
            if a.get('rel')=='stylesheet':self.styles.append(a.get('href',''))
        if tag=='img':self.images.append(a)
        if tag=='a' and a.get('href'):self.links.append(a['href'])
        if tag=='script':
            if a.get('type')=='application/ld+json':self.json=True;self.buffer=[]
            if a.get('src'):self.scripts.append(a['src'])
    def handle_data(self,data):
        if self.capture or self.json:self.buffer.append(data)
    def handle_endtag(self,tag):
        if tag=='head':self.inHead=False
        if tag==self.capture:
            text=' '.join(''.join(self.buffer).split())
            if tag=='title':self.title=text
            else:self.headings.append({'level':int(tag[1]),'text':text})
            self.capture=None;self.buffer=[]
        if tag=='script' and self.json:
            try:self.schemas.append(json.loads(''.join(self.buffer)))
            except ValueError:self.schemas.append({'INVALID_JSON':True})
            self.json=False;self.buffer=[]

def route(rel):
    return '/'+(rel[:-10] if rel.endswith('index.html') else rel)

def inventory():
    pages={};raws={}
    for p in ROOT.rglob('*.html'):
        rel=p.relative_to(ROOT).as_posix()
        if re.fullmatch(r'google[a-z0-9]+\.html',p.name,re.I):continue
        if any(part in EXCLUDE for part in p.relative_to(ROOT).parts[:-1]):continue
        raw=p.read_text(encoding='utf-8');page=Page();page.feed(raw);url=route(rel);pages[url]=(rel,page);raws[url]=raw
    issues=[];inbound=collections.Counter();verification=[]
    for url,(rel,p) in pages.items():
        missing=[k for k in ['description','og:title','og:description','og:image','og:url','twitter:card','twitter:title','twitter:description'] if not p.meta.get(k)]
        if not p.title:missing.append('title')
        if len(p.canonicals)!=1:missing.append('one canonical')
        if missing:issues.append({'page':url,'type':'metadata','missing':missing})
        if sum(h['level']==1 for h in p.headings)!=1:issues.append({'page':url,'type':'H1','count':sum(h['level']==1 for h in p.headings)})
        previous=0
        for h in p.headings:
            if previous and h['level']>previous+1:issues.append({'page':url,'type':'heading_skip','from':previous,'to':h['level'],'text':h['text']})
            previous=h['level']
        for img in p.images:
            if 'alt' not in img:issues.append({'page':url,'type':'image_alt','src':img.get('src')})
            if not img.get('width') or not img.get('height'):issues.append({'page':url,'type':'image_dimensions','src':img.get('src')})
        if not p.schemas:issues.append({'page':url,'type':'no_schema'})
        if any('INVALID_JSON' in obj for obj in p.schemas):issues.append({'page':url,'type':'invalid_schema_json'})
        if p.meta.get('google-site-verification'):verification.append({'page':url,'method':'meta','value':p.meta['google-site-verification']})
        for link in p.links:
            parsed=urllib.parse.urlsplit(urllib.parse.urljoin('https://www.futurecreativegroup.co.za'+url,link.replace('&amp;','&')))
            if parsed.scheme not in ['http','https'] or parsed.hostname not in HOSTS:continue
            dest=urllib.parse.unquote(parsed.path);inbound[dest]+=1;file=ROOT/dest.lstrip('/')
            if dest.endswith('/'):file=next((file/name for name in ['index.html','index.php'] if (file/name).exists()),file/'index.html')
            if not file.exists():issues.append({'page':url,'type':'broken_link','target':link});continue
            if parsed.fragment and dest in pages and parsed.fragment not in pages[dest][1].ids:
                moves=json.loads((ROOT/'src/homepage-content-map.json').read_text())
                if not(dest=='/' and parsed.fragment in moves):issues.append({'page':url,'type':'broken_anchor','target':link})
    duplicates={}
    for key in ['title','description']:
        groups=collections.defaultdict(list)
        for url,(_,p) in pages.items():groups[p.title if key=='title' else p.meta.get('description','')].append(url)
        duplicates[key]={value:urls for value,urls in groups.items() if value and len(urls)>1}
    sitemap=[];sitemap_errors=[]
    try:
        tree=ET.fromstring((ROOT/'sitemap.xml').read_text());sitemap=[x.text for x in tree.findall('.//{*}loc')]
        for loc in sitemap:
            parsed=urllib.parse.urlsplit(loc)
            if parsed.path not in pages:sitemap_errors.append({'url':loc,'reason':'not a public HTML route'})
            elif 'noindex' in pages[parsed.path][1].meta.get('robots',''):sitemap_errors.append({'url':loc,'reason':'noindex'})
            elif pages[parsed.path][1].canonicals!=[loc]:sitemap_errors.append({'url':loc,'reason':'not canonical'})
    except Exception as e:sitemap_errors.append({'reason':type(e).__name__})
    result={'publicHtmlPages':len(pages),'issueCounts':dict(collections.Counter(i['type'] for i in issues)),'issues':issues,'duplicates':duplicates,'sitemapUrls':sitemap,'sitemapErrors':sitemap_errors,'robots':(ROOT/'robots.txt').read_text(),'verificationMarkers':verification,'googleVerificationFiles':[p.name for p in ROOT.glob('google*.html')],'orphanCandidates':[url for url in pages if url!='/' and not inbound[url]],'pages':{url:{'file':rel,'title':p.title,'description':p.meta.get('description',''),'canonical':p.canonicals,'robots':p.meta.get('robots',''),'headings':p.headings,'images':p.images,'schemaTypes':[obj.get('@type') for group in p.schemas for obj in group.get('@graph',[group])],'meta':p.meta,'htmlBytes':len(raws[url].encode()),'scripts':p.scripts,'styles':p.styles} for url,(rel,p) in pages.items()}}
    return result

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--output');args=parser.parse_args();result=inventory()
    if args.output:Path(args.output).write_text(json.dumps(result,indent=2,ensure_ascii=True)+'\n',encoding='utf-8')
    print(json.dumps({key:result[key] for key in ['publicHtmlPages','issueCounts','duplicates','sitemapErrors','verificationMarkers','googleVerificationFiles','orphanCandidates']},indent=2,ensure_ascii=True))
