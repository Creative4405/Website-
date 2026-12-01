"""Assemble comparable Lighthouse samples; usage: python scripts/report-performance.py AUDIT_FOLDER."""
from pathlib import Path
import json
import re
import statistics
import sys

folder = Path(sys.argv[1])
root = Path(__file__).resolve().parent.parent
samples = {}
for stage in ['before', 'after']:
    rows = json.loads((folder / stage / 'summary.json').read_text(encoding='utf-8'))
    assert len(rows) == 20, f'{stage}: expected the complete default 20-run matrix'
    for row in rows:
        raw = json.loads((folder / stage / f"{row['page']}-{row['mode']}-{row['run']}.json").read_text(encoding='utf-8'))
        audits = raw['audits']
        # Use the complete main-thread categories, not the filtered bootup table.
        row['jsExecutionMs'] = sum(i['duration'] for i in audits['mainthread-work-breakdown']['details']['items'] if i['group'] in ['scriptEvaluation', 'scriptParseCompile'])
        row['serverResponseMs'] = audits['server-response-time']['numericValue']
        row['ttfbMs'] = audits['metrics']['details']['items'][0]['timeToFirstByte']
    samples[stage] = rows

fields = ['score', 'lcpMs', 'fcpMs', 'tbtMs', 'cls', 'speedIndexMs', 'ttfbMs', 'serverResponseMs', 'transferBytes', 'requests', 'jsExecutionMs', 'mainThreadMs']
pages = {}
for before in samples['before']:
    key = before['page'] + '-' + before['mode']
    if key in pages:
        continue
    record = {'route': before['route'], 'mode': before['mode']}
    for stage in ['before', 'after']:
        group = [r for r in samples[stage] if r['page'] == before['page'] and r['mode'] == before['mode']]
        record[stage] = {field: statistics.median(r[field] for r in group) for field in fields}
        record[stage]['runs'] = len(group)
        record[stage]['scoreRange'] = [min(r['score'] for r in group), max(r['score'] for r in group)]
        record[stage]['tbtRangeMs'] = [min(r['tbtMs'] for r in group), max(r['tbtMs'] for r in group)]
    a = next(r for r in samples['after'] if r['page'] == before['page'] and r['mode'] == before['mode'])
    for setting in ['formFactor', 'throttlingMethod', 'throttling', 'screenEmulation', 'emulatedUserAgent']:
        assert a['settings'].get(setting) == before['settings'].get(setting), f'{key}: different {setting}'
    pages[key] = record

report = {'date': '2026-10-17', 'measurementType': 'Local synthetic Lighthouse; not field Core Web Vitals', 'aggregation': 'Independent medians; three samples per homepage profile, one per other route/profile. All samples retained.', 'comparableSettingsVerified': True, 'fieldINP': None, 'rawArtifactsFolder': str(folder), 'pages': pages, 'samples': samples}
(root / 'docs/performance-results.json').write_text(json.dumps(report, indent=2) + '\n', encoding='utf-8')

def pair(a, b, field, form):
    return form(a[field]) + ' → ' + form(b[field])

tables = []
names = {'home': 'Homepage', 'service': 'IT support service', 'packages': 'Packages', 'projects': 'Projects index', 'project': 'FCG Cloud project', 'contact': 'Contact', 'booking': 'Consultation booking', 'catalogue': 'Phone catalogue'}
for mode in ['mobile', 'desktop']:
    tables.extend([f'### {mode.title()}', '', '| Page | Score | LCP (s) | TBT (ms) | CLS | Transferred (KB) | Requests |', '|---|---:|---:|---:|---:|---:|---:|'])
    for name, label in names.items():
        r = pages[name + '-' + mode]; a, b = r['before'], r['after']
        cells = [label, pair(a,b,'score',lambda x:str(round(x))), pair(a,b,'lcpMs',lambda x:f'{x/1000:.2f}'), pair(a,b,'tbtMs',lambda x:str(round(x))), pair(a,b,'cls',lambda x:f'{x:.4f}'), pair(a,b,'transferBytes',lambda x:f'{x/1000:.1f}'), pair(a,b,'requests',lambda x:str(round(x)))]
        tables.append('| ' + ' | '.join(cells) + ' |')
    tables.append('')
a, b = pages['home-mobile']['before'], pages['home-mobile']['after']
tables.extend([f"Homepage mobile medians: LCP improved {(1-b['lcpMs']/a['lcpMs'])*100:.1f}%, TBT fell {(1-b['tbtMs']/a['tbtMs'])*100:.1f}%, and initial transferred bytes fell {(1-b['transferBytes']/a['transferBytes'])*100:.1f}%. Score range: {a['scoreRange']} before and {b['scoreRange']} after; TBT range: {list(map(round,a['tbtRangeMs']))} ms before and {list(map(round,b['tbtRangeMs']))} ms after. The outlier remains visible in these results.", ''])
p = root / 'docs/performance-report.md'; text = p.read_text(encoding='utf-8')
text = re.sub(r'<!-- PERFORMANCE_TABLES:START -->[\s\S]*?<!-- PERFORMANCE_TABLES:END -->', '<!-- PERFORMANCE_TABLES:START -->\n' + '\n'.join(tables) + '\n<!-- PERFORMANCE_TABLES:END -->', text)
p.write_text(text, encoding='utf-8')
print('Report generated from all 40 raw Lighthouse reports; comparable profile settings verified.')
