# FCG deployment status ? 19 October 2026

**The approved v2 online-ordering release is LIVE. Full production-readiness sign-off remains BLOCKED.**

Open [Order Online](https://www.futurecreativegroup.co.za/order-online/). The [post-deployment audit](FCG_POST_DEPLOYMENT_AUDIT_2026-10-19.md) contains the current PASS, FAIL, BLOCKED and NOT TESTED decisions and evidence.

| Check | Status |
|---|---|
| Current-production backup CRC/hash | PASS |
| Approved v2 deployment / 171 static-file hashes | PASS |
| Live order primary and acknowledgement in sales inbox | PASS |
| Fresh quotation/assistant, booking and both estimator primary messages in sales inbox | PASS |
| 96 public route/width smoke cases | PASS |
| All 24 helper guard requests | PASS |
| Private storage / successful scheduled cleanup | PASS |
| Cloudflare Full (strict), uncached API, public ZIP removed and cache purged | PASS |
| Mobile Lighthouse, three runs | PASS: scores 96/96/97; median LCP 2.342 s |
| FCG Cloud suspension and four old broken destinations | FAIL |
| Provider restoration / exact web-PHP and static-cache policy evidence | BLOCKED |
| Fresh support email after deployment | NOT TESTED: five-send allowance respected; upload/review/removal passed and earlier actual delivery was confirmed |
| iPhone Safari checklist | PASS ? user-confirmed; model/iOS unspecified |
| Android / physical session cleanup / actual rollback rehearsal | NOT TESTED |

Release SHA-256: `b67ec41bb71ccdbc7631df045007f188d66317288c93095c80ee80453b0651b4`.

Verified production-backup SHA-256: `b74e5c43c04148369f220b6859e2cc6f5c84c1f615abf6ff30ad0287b9930d1c`.

Original audit/readiness reports and release ZIPs remain unchanged. This status supersedes the earlier upload blocker and pre-deployment HOLD checkpoint.
