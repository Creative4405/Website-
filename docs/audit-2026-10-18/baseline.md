# FCG audit baseline ? 18 October 2026

Repository: existing static HTML/CSS/JavaScript modules, Node build scripts and shared PHP mail endpoint. Local Node 26.7.0 and PHP 8.4.24. No Git repository or commit is available; no branch created. Rollback: before.zip plus before-hashes.json outside public root. Protected portal/auth files hashed only. No staging credentials supplied; isolated localhost PHP and synthetic SMTP sinks available. Live website, mailbox delivery, hosting PHP/Apache and scheduled cleanup verification pending. No source edits before snapshot.

All feature outcomes initially NOT TESTED. Local automated results, findings and final statuses will be recorded in the repository report.

Before runtime changes: all 11 existing suites passed. Six added browser regressions failed: VoIP review renders customer markup as literal text, VoIP one click selects one add-on; keyboard toggling stays consistent, VoIP repeated submit creates only one provider navigation, VoIP return URL never claims verified application or mailbox acceptance, Phone catalogue provider rejection preserves customer details and basket, Quotation missing pricing preserves one mounted form and a retryable transfer. See baseline/results.json and reliability-before/reliability.json. Local performance baseline: performance-before/summary.json. External dependencies: external-link-status.json.
