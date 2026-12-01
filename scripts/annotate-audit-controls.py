"""Attach already-recorded external destination findings to a browser inventory.

No network request or website mutation. Arguments: controls.json, external-link-status.json,
fcgcloud-readonly.json. The original interaction status is retained for auditability.
"""
import json,sys,collections
from pathlib import Path
from urllib.parse import urlsplit

controls_path,external_path,cloud_path=map(Path,sys.argv[1:4])
report=json.loads(controls_path.read_text(encoding='utf8'))
external={row['url']:row for row in json.loads(external_path.read_text(encoding='utf8'))}
suspended={row['url'] for row in json.loads(cloud_path.read_text(encoding='utf8')) if row.get('suspensionNoticePresent')}
count=0
for control in report['controls']:
 href=control.get('href');finding=external.get(href,{})
 if href in suspended:
  reason='Verified HTTP 200 is a hosting suspension notice, not the intended FCG Cloud service. Evidence: fcgcloud-readonly.json.'
 elif finding.get('status') in [404,410] or finding.get('status',0)>=500:
  reason=f"Verified external destination returned HTTP {finding['status']}. Evidence: external-link-status.json."
 else:continue
 control.setdefault('interactionStatus',control['status']);control['status']='FAIL';control['evidence']=reason;count+=1
report['externalAnnotation']={'knownFailedDestinationInstances':count,'networkRequestsMade':0,'evidenceFiles':[external_path.name,cloud_path.name]}
controls_path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'instancesAnnotated':count,'statuses':dict(collections.Counter(c['status'] for c in report['controls']))}))
