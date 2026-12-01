import { readFile, writeFile, mkdir, rename, chmod, lstat, realpath, unlink, open } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

// Local staff tooling only. Never include this script or its private store in a public release.
const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const clone = value => structuredClone(value);
const hash = value => createHash('sha256').update(value, 'utf8').digest('hex');
const stable = value => JSON.stringify(value === null || typeof value !== 'object' ? value : Array.isArray(value) ? value.map(v => JSON.parse(stable(v))) : Object.fromEntries(Object.keys(value).sort().map(k => [k, JSON.parse(stable(value[k]))])));
const fail = message => { throw new Error(message); };
const modes = ['full', 'first', 'company', 'anonymous'];
export const reviewStates = Object.freeze(['submitted', 'pending_verification', 'verified', 'approved', 'rejected', 'withdrawn']);
const transitions = { submitted: ['pending_verification', 'rejected', 'withdrawn'], pending_verification: ['verified', 'rejected', 'withdrawn'], verified: ['approved', 'pending_verification', 'rejected', 'withdrawn'], approved: ['pending_verification', 'withdrawn'], rejected: ['pending_verification', 'withdrawn'], withdrawn: ['pending_verification'] };
const evidenceTypes = ['customer_relationship', 'project_reference', 'authorised_business_record', 'email_confirmation', 'customer_confirmation'];
const rejectionCodes = ['spam', 'abuse', 'privacy', 'fraud', 'duplicate'];
const within = (candidate, parent) => { if (process.platform === 'win32') { candidate = candidate.toLowerCase(); parent = parent.toLowerCase(); } return candidate === parent || candidate.startsWith(parent + path.sep); };
function text(value, label, min = 0, max = 3000) {
  if (typeof value !== 'string' || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) fail(`Invalid ${label}.`);
  const result = value.trim();
  if ([...result].length < min || [...result].length > max) fail(`Invalid ${label} length.`);
  return result;
}
function date(value, label = 'timestamp') {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?(?:Z|[+-]\d{2}:\d{2})$/.test(value) || !Number.isFinite(Date.parse(value))) fail(`Invalid ${label}.`);
  return new Date(value).toISOString();
}
function actor(value) { return text(value, 'staff operator label', 2, 120); }
function metadata(input, { now = new Date().toISOString(), operator } = {}) {
  return { at: date(input?.at || now), operator: actor(operator || input?.operator), evidence: text(input?.evidence, 'private evidence description', 10, 2000) };
}
function display(value, company) {
  if (!value || !modes.includes(value.mode) || typeof value.showCompany !== 'boolean' || typeof value.logoRequested !== 'boolean') fail('Invalid public display preferences.');
  if (value.mode === 'anonymous' && (value.showCompany || value.logoRequested)) fail('Anonymous feedback cannot expose a company or logo.');
  if ((value.mode === 'company' || value.showCompany || value.logoRequested) && !company) fail('Company publication requires a supplied company.');
  if (value.mode === 'company' && !value.showCompany) fail('Company display requires company publication permission.');
  return { mode: value.mode, showCompany: value.showCompany, logoRequested: value.logoRequested };
}
export function validateReviewSubmission(input, serviceIds = ['website', 'it', 'security', 'networking', 'hosting', 'voip', 'digital', 'other']) {
  if (!input || input.version !== 1) fail('Unsupported review submission version.');
  const output = { version: 1, name: text(input.name, 'private customer name', 2, 100), company: text(input.company || '', 'company', 0, 120), email: text(input.email, 'private customer email', 3, 254), phone: text(input.phone || '', 'private phone', 0, 30), service: input.service, projectReference: text(input.projectReference || '', 'private project reference', 0, 100), review: text(input.review, 'review', 20, 3000) };
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(output.email) || !serviceIds.includes(output.service)) fail('Invalid customer email or review service.');
  if (output.phone && (!/^\+?[\d ().-]+$/.test(output.phone) || output.phone.replace(/\D/g, '').length < 7 || output.phone.replace(/\D/g, '').length > 15)) fail('Invalid private phone.');
  if (/(?:https?:\/\/|www\.|\b[^\s@]+@[^\s@]+\.[^\s@]+)/iu.test(output.review)) fail('Remove links and contact addresses from the public review text.');
  if (input.rating !== undefined && input.rating !== null && input.rating !== '') { if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) fail('Invalid reviewer-provided rating.'); output.rating = input.rating; }
  if (input.serviceDate) { if (!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(input.serviceDate)) fail('Invalid approximate service month.'); output.serviceDate = input.serviceDate; }
  if (input.recommend) { if (!['yes', 'no', 'prefer_not_say'].includes(input.recommend)) fail('Invalid recommendation preference.'); output.recommend = input.recommend; }
  if (input.contactConsent !== true || typeof input.publicationConsent !== 'boolean' || typeof input.acknowledgement !== 'boolean') fail('Explicit contact consent and publication preference are required.');
  output.contactConsent = true; output.publicationConsent = input.publicationConsent; output.acknowledgement = input.acknowledgement;
  output.display = display(input.display, output.company);
  return output;
}
function checkTextApproval(record) {
  const p = record.publication;
  if (!p?.consent?.granted || !p.textApproval || p.textApproval.sha256 !== hash(p.text) || !p.consent.fields || p.consent.textHash !== hash(p.text) || stable(p.consent.display) !== stable(p.display)) fail('Exact review text and selected public details require recorded customer publication consent.');
  metadata(p.consent); metadata(p.textApproval);
  if (p.display.mode !== 'anonymous' && p.display.mode !== 'company' && p.consent.fields.name !== true) fail('Name publication is not authorised.');
  if ((p.display.showCompany || p.display.mode === 'company') && p.consent.fields.company !== true) fail('Company publication is not authorised.');
  if (p.display.mode === 'anonymous' && (p.consent.fields.name || p.consent.fields.company || p.consent.fields.logo || p.logo || p.projectSlug)) fail('Anonymous publication cannot identify the customer.');
  if (p.projectSlug && p.consent.projectSlug !== p.projectSlug) fail('Public project connection requires explicit customer consent.');
  if (p.logo && p.consent.fields.logo !== true) fail('A requested logo is not separate logo publication permission.');
}
function checkVerification(record) {
  const verification = record.verification;
  if (!verification || !Array.isArray(verification.evidence) || !verification.evidence.length) fail('Verification evidence is required.');
  date(verification.at); actor(verification.operator);
  for (const item of verification.evidence) { if (!evidenceTypes.includes(item.type)) fail('Unsupported verification evidence type.'); metadata(item); }
}
function history(record, next, operator, at, details = {}) {
  record.history.push({ state: next, at, operator, ...details }); record.state = next;
}
export function createReviewRecord(input, options) {
  const submission = validateReviewSubmission(input), operator = actor(options?.operator), submittedAt = date(options?.submittedAt), sourceEvidence = text(options?.sourceEvidence, 'private queue source evidence', 10, 2000);
  const reference = text(options?.reference, 'private review reference', 5, 100);
  const record = { version: 1, id: randomBytes(16).toString('hex'), publicId: 'fcg-rv-' + randomBytes(16).toString('hex'), reference, submittedAt, sourceEvidence, state: 'submitted', submission, verification: null, approval: null, publication: { text: submission.review, display: clone(submission.display), consent: null, textApproval: null, logo: null, projectSlug: null, publishedAt: null }, history: [{ state: 'submitted', at: new Date().toISOString(), operator, reason: 'Explicit staff import from the private email moderation queue.' }] };
  if (submission.publicationConsent) record.publication = consentedPublication(record, { granted: true, text: submission.review, display: submission.display, evidence: sourceEvidence, at: submittedAt, operator });
  return record;
}
function consentedPublication(record, input, options = {}) {
  if (typeof input?.granted !== 'boolean') fail('Consent must explicitly be granted or refused.');
  const proof = metadata(input, options), p = clone(record.publication);
  p.publishedAt = null;
  if (!input.granted) { p.consent = { ...proof, granted: false }; p.textApproval = null; p.logo = null; p.projectSlug = null; return p; }
  p.text = text(input.text ?? p.text, 'customer-approved exact text', 20, 3000);
  if (/(?:https?:\/\/|www\.|\b[^\s@]+@[^\s@]+\.[^\s@]+)/iu.test(p.text)) fail('Remove links and contact addresses from public review text.');
  p.display = display(input.display ?? p.display, record.submission.company);
  p.projectSlug = input.projectSlug || null;
  if (p.projectSlug && !/^[a-z0-9-]+$/.test(p.projectSlug)) fail('Invalid public project connection.');
  p.logo = input.logo ? clone(input.logo) : null;
  const name = p.display.mode === 'full' || p.display.mode === 'first', company = p.display.mode !== 'anonymous' && (p.display.mode === 'company' || p.display.showCompany);
  if (p.display.mode === 'anonymous' && (p.logo || p.projectSlug)) fail('Anonymous feedback cannot expose a logo or project connection.');
  if (p.logo) { if (!company || input.logoAuthorised !== true) fail('A logo requires separate customer authorisation and company-publication consent.'); metadata(p.logo, options); }
  p.consent = { ...proof, granted: true, textHash: hash(p.text), display: clone(p.display), fields: { name, company, logo: !!p.logo }, projectSlug: p.projectSlug };
  p.textApproval = { ...proof, sha256: hash(p.text) };
  return p;
}
export function recordReviewConsent(input, consent, options = {}) {
  const record = clone(input), operator = actor(options.operator || consent.operator), at = date(options.now || consent.at || new Date().toISOString());
  record.publication = consentedPublication(record, consent, { operator, now: at }); record.approval = null;
  const next = record.state === 'approved' ? 'verified' : record.state === 'submitted' ? 'pending_verification' : record.state;
  history(record, next, operator, at, { reason: 'Recorded separate customer text and public-detail authorisation; staff approval must be repeated.' });
  return record;
}
export function transitionReview(input, next, options = {}) {
  const record = clone(input), operator = actor(options.operator), at = date(options.now || new Date().toISOString());
  if (!transitions[record.state]?.includes(next)) fail(`Review transition ${record.state} -> ${next} is not allowed.`);
  const details = {};
  if (next === 'verified') {
    if (!Array.isArray(options.evidence) || !options.evidence.length) fail('Customer verification requires documented evidence.');
    record.verification = { at, operator, evidence: options.evidence.map(item => { if (!evidenceTypes.includes(item.type)) fail('Unsupported verification evidence type.'); return { type: item.type, ...metadata(item, { operator, now: at }) }; }) }; checkVerification(record);
  }
  if (next === 'approved') { checkVerification(record); checkTextApproval(record); record.approval = { at, operator, evidence: text(options.reason, 'staff publication approval record', 10, 2000) }; }
  if (next === 'rejected') { if (!rejectionCodes.includes(options.reasonCode)) fail('Reject only for documented spam, abuse, privacy, fraud or duplication; negative ratings alone are not a rejection reason.'); details.reasonCode = options.reasonCode; details.reason = text(options.reason, 'moderation rule and evidence', 10, 2000); }
  if (next === 'pending_verification') { record.verification = null; record.approval = null; }
  if (next === 'withdrawn') { record.approval = null; record.verification = null; record.publication.consent = { granted: false, at, operator, evidence: text(options.reason, 'withdrawal request or reason', 10, 2000) }; record.publication.logo = null; }
  record.publication.publishedAt = null;
  history(record, next, operator, at, details);
  return record;
}
export function projectReview(record, { services, projectSlugs = [], verifiedLogo = null } = {}) {
  if (record.state !== 'approved' || !record.publication?.publishedAt) return null;
  if (!/^[a-f0-9]{32}$/.test(record.id) || !/^fcg-rv-[a-f0-9]{32}$/.test(record.publicId)) fail('Invalid private/public review identity.');
  const submission = validateReviewSubmission(record.submission), p = record.publication;
  checkVerification(record); checkTextApproval(record); metadata(record.approval); date(p.publishedAt);
  const textValue = text(p.text, 'public review text', 20, 3000), selected = display(p.display, submission.company);
  const service = services?.find(item => item.id === submission.service); if (!service) fail('Public review service is unavailable.');
  const displayName = selected.mode === 'full' ? submission.name : selected.mode === 'first' ? submission.name.split(/\s+/u)[0] : selected.mode === 'company' ? submission.company : 'Anonymous client';
  const result = { publicId: record.publicId, text: textValue, displayName, service: service.id, serviceLabel: service.label, source: 'Submitted directly to Future Creative Group', reviewDate: date(record.submittedAt).slice(0, 10), verified: true, approvedAt: date(record.approval.at) };
  if (selected.mode !== 'anonymous' && selected.showCompany && selected.mode !== 'company') result.company = submission.company;
  if (own(submission, 'rating')) result.rating = submission.rating;
  if (p.projectSlug) { if (!projectSlugs.includes(p.projectSlug)) fail('Project connection is not a documented client project.'); result.projectSlug = p.projectSlug; }
  if (p.logo) { if (!verifiedLogo || verifiedLogo.src !== p.logo.src) fail('Logo asset authorisation and content hash must be verified.'); result.logo = { src: verifiedLogo.src, alt: verifiedLogo.alt }; }
  return result;
}

async function noSymlinks(target) {
  let current = path.resolve(target);
  while (true) { try { if ((await lstat(current)).isSymbolicLink()) fail('Private moderation paths cannot contain symbolic links.'); } catch (error) { if (error.code !== 'ENOENT') throw error; } const parent = path.dirname(current); if (parent === current) break; current = parent; }
}
async function privateDirectory(store, root = repository, create = false) {
  if (!store || !path.isAbsolute(store)) fail('Set FCG_REVIEWS_PRIVATE_STORE or --store to an absolute private directory outside the repository/public root.');
  const absolute = path.resolve(store), publicRoot = await realpath(root);
  if (within(absolute, publicRoot) || within(publicRoot, absolute) || within(absolute, repository) || within(repository, absolute) || absolute === path.parse(absolute).root) fail('Use a dedicated private moderation directory outside the repository and public root.');
  await noSymlinks(absolute);
  if (create) await mkdir(absolute, { recursive: true, mode: 0o700 });
  const resolved = await realpath(absolute); if (within(resolved, publicRoot) || within(publicRoot, resolved) || within(resolved, repository) || within(repository, resolved)) fail('Resolved private store is unsafe.');
  if (!(await lstat(resolved)).isDirectory()) fail('Private moderation store is not a directory.');
  return resolved;
}
async function restrict(target, directory = false) {
  if (process.platform !== 'win32') { await chmod(target, directory ? 0o700 : 0o600); return; }
  // Windows does not enforce POSIX mode bits: protect the DACL, granting only this user and SYSTEM.
  const script = `$ErrorActionPreference='Stop'; $p=$env:FCG_REVIEW_ACL_PATH; $sid=[System.Security.Principal.WindowsIdentity]::GetCurrent().User; $system=New-Object System.Security.Principal.SecurityIdentifier('S-1-5-18'); $isDir=$env:FCG_REVIEW_ACL_DIRECTORY -eq '1'; if($isDir){$acl=New-Object System.Security.AccessControl.DirectorySecurity; $inherit=[System.Security.AccessControl.InheritanceFlags]'ContainerInherit,ObjectInherit'}else{$acl=New-Object System.Security.AccessControl.FileSecurity; $inherit=[System.Security.AccessControl.InheritanceFlags]::None}; $acl.SetAccessRuleProtection($true,$false); $acl.SetOwner($sid); foreach($who in @($sid,$system)){$rule=New-Object System.Security.AccessControl.FileSystemAccessRule($who,[System.Security.AccessControl.FileSystemRights]::FullControl,$inherit,[System.Security.AccessControl.PropagationFlags]::None,[System.Security.AccessControl.AccessControlType]::Allow); $acl.AddAccessRule($rule)}; Set-Acl -LiteralPath $p -AclObject $acl`;
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { env: { ...process.env, FCG_REVIEW_ACL_PATH: target, FCG_REVIEW_ACL_DIRECTORY: directory ? '1' : '0' }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
}
async function checkPrivate(target, directory = false) {
  const stat = await lstat(target); if (stat.isSymbolicLink() || (directory ? !stat.isDirectory() : !stat.isFile() || stat.nlink > 1)) fail('Unexpected private moderation path type.');
  if (process.platform !== 'win32') { if ((stat.mode & 0o777) !== (directory ? 0o700 : 0o600)) fail('Private moderation permissions must be 0700 directories and 0600 files.'); return; }
  const script = `$ErrorActionPreference='Stop'; $acl=Get-Acl -LiteralPath $env:FCG_REVIEW_ACL_PATH; $sid=[System.Security.Principal.WindowsIdentity]::GetCurrent().User.Value; if($env:FCG_REVIEW_ACL_DIRECTORY -eq '1' -and !$acl.AreAccessRulesProtected){throw 'Private directory ACL inheritance is enabled'}; foreach($rule in $acl.GetAccessRules($true,$true,[System.Security.Principal.SecurityIdentifier])){if($rule.AccessControlType -eq 'Allow' -and $rule.IdentityReference.Value -notin @($sid,'S-1-5-18')){throw 'Unexpected private ACL principal'}}`;
  execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { env: { ...process.env, FCG_REVIEW_ACL_PATH: target, FCG_REVIEW_ACL_DIRECTORY: directory ? '1' : '0' }, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
}
async function atomicJson(file, value, privateFile = false) {
  const temp = file + '.' + randomBytes(12).toString('hex') + '.tmp';
  try { await writeFile(temp, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', mode: privateFile ? 0o600 : 0o644 }); if (privateFile) await restrict(temp); await rename(temp, file); if (privateFile) await checkPrivate(file); } catch (error) { await unlink(temp).catch(() => {}); throw error; }
}
export async function readPrivateStore({ root = repository, store = process.env.FCG_REVIEWS_PRIVATE_STORE } = {}) {
  const dir = await privateDirectory(store, root), file = path.join(dir, 'reviews.json');
  await checkPrivate(dir, true); await noSymlinks(file); await checkPrivate(file);
  const data = JSON.parse(await readFile(file, 'utf8'));
  if (data.version !== 1 || !Array.isArray(data.records) || !Array.isArray(data.audit)) fail('Invalid private moderation authority.');
  const ids = new Set(), publicIds = new Set();
  for (const record of data.records) { if (!reviewStates.includes(record.state) || ids.has(record.id) || publicIds.has(record.publicId) || !Array.isArray(record.history) || record.history.at(-1)?.state !== record.state) fail('Invalid or duplicated private moderation record.'); ids.add(record.id); publicIds.add(record.publicId); }
  return { dir, file, data };
}
// Serialize the complete read/validate/change/write transaction, including public-source regeneration.
// Outstanding locks fail closed. Never guess whether another staff process or interrupted publication is safe to replace.
export async function withReviewStoreLock({ root = repository, store = process.env.FCG_REVIEWS_PRIVATE_STORE, create = false } = {}, action) {
  const dir = await privateDirectory(store, root, create);
  if (create) { try { await checkPrivate(dir, true); } catch { await restrict(dir, true); } }
  await checkPrivate(dir, true);
  const file = path.join(dir, '.moderation.lock'); await noSymlinks(file);
  let handle;
  try { handle = await open(file, 'wx', 0o600); } catch (error) { if (error.code === 'EEXIST') fail('Private moderation store is locked. Do not remove or steal an outstanding lock without checking the staff process and interrupted transaction.'); throw error; }
  const token = randomBytes(32).toString('hex');
  try {
    await restrict(file); await handle.writeFile(JSON.stringify({ version: 1, token, pid: process.pid, startedAt: new Date().toISOString() }) + '\n'); await handle.sync();
    return await action({ dir });
  } finally {
    await handle.close();
    // Remove only our own known lock. Unexpected replacement/corruption is left in place for staff investigation.
    let lock; try { lock = JSON.parse(await readFile(file, 'utf8')); } catch { fail('Moderation lock changed unexpectedly; manual investigation is required.'); }
    if (lock.token !== token) fail('Moderation lock owner changed unexpectedly; manual investigation is required.');
    await unlink(file);
  }
}
async function publicationContext(root) {
  const [schema, projectData] = await Promise.all([readFile(path.join(root, 'chatbot/review.json'), 'utf8').then(JSON.parse), readFile(path.join(root, 'src/projects.json'), 'utf8').then(JSON.parse)]);
  return { services: schema.services, projectSlugs: projectData.projects.filter(p => p.id !== 'fcg-cloud').map(p => p.slug) };
}
export async function projectApprovedReviews(records, { root = repository } = {}) {
  const context = await publicationContext(root), output = [];
  for (const record of records) {
    let verifiedLogo = null;
    if (record.state === 'approved' && record.publication?.publishedAt && record.publication.logo) {
      const logo = record.publication.logo;
      if (!/^\/assets\/client-review-logos\/[a-z0-9][a-z0-9-]*\.(?:png|jpe?g|webp)$/.test(logo.src) || !/^[a-f0-9]{64}$/.test(logo.sha256)) fail('Invalid approved logo asset.');
      metadata(logo); const asset = path.join(root, logo.src.slice(1)); await noSymlinks(asset);
      if (createHash('sha256').update(await readFile(asset)).digest('hex') !== logo.sha256) fail('Approved logo asset has changed.');
      verifiedLogo = { src: logo.src, alt: text(logo.alt, 'approved logo alt text', 3, 200) };
    }
    const result = projectReview(record, { ...context, verifiedLogo }); if (result) output.push(result);
  }
  return output.sort((a, b) => b.approvedAt.localeCompare(a.approvedAt) || a.publicId.localeCompare(b.publicId));
}
export async function loadPublicReviews({ root = repository, store = process.env.FCG_REVIEWS_PRIVATE_STORE } = {}) {
  const source = JSON.parse(await readFile(path.join(root, 'src/client-reviews-public.json'), 'utf8'));
  if (source.version !== 1 || !Array.isArray(source.reviews) || Object.keys(source).some(key => !['version', 'reviews'].includes(key))) fail('Invalid public review projection source.');
  if (!source.reviews.length && !store) return [];
  if (!store) fail('Nonempty public reviews require explicit private moderation authority via FCG_REVIEWS_PRIVATE_STORE.');
  const { data } = await readPrivateStore({ root, store }), expected = await projectApprovedReviews(data.records, { root });
  if (stable(expected) !== stable(source.reviews)) fail('Public review projection is stale or unauthorised. Run the authorised staff publish command, then rebuild.');
  return clone(expected);
}
export function validateGoogleReviewUrl(value) {
  let url; try { url = new URL(value); } catch { fail('Invalid verified Google review URL.'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.port) fail('Google review URL must use unmodified HTTPS.');
  const validShort = url.hostname === 'g.page' && /^\/r\/[A-Za-z0-9_-]+\/review\/?$/.test(url.pathname) && !url.search;
  const validPlace = url.hostname === 'search.google.com' && url.pathname === '/local/writereview' && [...url.searchParams.keys()].length === 1 && /^[A-Za-z0-9_-]{5,}$/.test(url.searchParams.get('placeid') || '');
  if (!validShort && !validPlace) fail('Use the exact official Google write-review URL; search queries are not review destinations.');
  return value;
}
export async function loadReviewSettings({ root = repository, store = process.env.FCG_REVIEWS_PRIVATE_STORE } = {}) {
  const source = JSON.parse(await readFile(path.join(root, 'src/client-reviews-settings.json'), 'utf8'));
  if (source.version !== 1 || typeof source.googleReview?.verified !== 'boolean' || typeof source.googleReview.url !== 'string' || typeof source.retentionPolicy?.approved !== 'boolean') fail('Invalid review feature settings.');
  let googleReview = { url: '', verified: false };
  if (source.googleReview.url || source.googleReview.verified) {
    if (!source.googleReview.verified || !store) fail('Configured Google review URL requires explicit private verification authority.');
    validateGoogleReviewUrl(source.googleReview.url); const { data } = await readPrivateStore({ root, store });
    if (data.googleReview?.url !== source.googleReview.url) fail('Google review URL does not match the private verification record.');
    metadata(data.googleReview); googleReview = { url: data.googleReview.url, verified: true };
  }
  if (source.retentionPolicy.approved && (!Number.isInteger(source.retentionPolicy.days) || source.retentionPolicy.days < 1 || !source.retentionPolicy.approvedAt || !source.retentionPolicy.evidence)) fail('Retention policy requires a recorded company approval.');
  return { version: 1, googleReview, retentionPolicy: { approved: source.retentionPolicy.approved, days: source.retentionPolicy.approved ? source.retentionPolicy.days : null } };
}
async function publishUnlocked({ root = repository, store = process.env.FCG_REVIEWS_PRIVATE_STORE, operator, now = new Date().toISOString() } = {}) {
  const authority = await readPrivateStore({ root, store }); operator = actor(operator); now = date(now);
  for (const record of authority.data.records) if (record.state === 'approved' && !record.publication.publishedAt) { checkVerification(record); checkTextApproval(record); record.publication.publishedAt = now; }
  const reviews = await projectApprovedReviews(authority.data.records, { root }); authority.data.audit.push({ action: 'publish_projection', at: now, operator, count: reviews.length });
  // Authority first: an interrupted publication makes the next build fail closed instead of silently using stale content.
  await atomicJson(authority.file, authority.data, true); await atomicJson(path.join(root, 'src/client-reviews-public.json'), { version: 1, reviews });
  return reviews;
}
export async function publishReviews(options = {}) {
  return withReviewStoreLock(options, () => publishUnlocked(options));
}
async function privateInput(file, root, storeDir) {
  if (!file || !path.isAbsolute(file)) fail('Use an absolute private JSON input path.'); await noSymlinks(file);
  const resolved = await realpath(file); if (within(resolved, await realpath(root)) || within(resolved, repository)) fail('Customer input/evidence JSON cannot be stored inside the repository.');
  if (!within(resolved, storeDir)) fail('Place sensitive JSON input within the protected private moderation directory.');
  await checkPrivate(resolved); return JSON.parse(await readFile(resolved, 'utf8'));
}
export async function runCli(argv = process.argv.slice(2), defaults = {}) {
  const [command, ...args] = argv, options = {};
  for (let i = 0; i < args.length; i += 2) { if (!/^--[a-z-]+$/.test(args[i]) || !args[i + 1] || args[i + 1].startsWith('--')) fail('Use command --option value arguments; never put customer data in shell arguments.'); options[args[i].slice(2)] = args[i + 1]; }
  if (command === 'help' || !command) return 'Local-only moderation: init | import | transition | consent | withdraw | publish | verify-google. Required: --store ABSOLUTE_PRIVATE_DIR --operator STAFF_LABEL. Import/consent/transition evidence: --input PRIVATE_JSON. Select a private id with --id ID; transition uses --state STATE. Never deploy this tool or store.';
  const root = path.resolve(defaults.root || options.root || repository), store = options.store || process.env.FCG_REVIEWS_PRIVATE_STORE, operator = actor(options.operator);
  return withReviewStoreLock({ root, store, create: command === 'init' }, async ({ dir }) => {
  if (command === 'init') { const file = path.join(dir, 'reviews.json'); try { await lstat(file); } catch (error) { if (error.code !== 'ENOENT') throw error; await atomicJson(file, { version: 1, records: [], googleReview: null, audit: [] }, true); } await readPrivateStore({ root, store }); return 'Initialised protected private moderation authority; no reviews published.'; }
  const authority = await readPrivateStore({ root, store });
  if (command === 'publish') return `Prepared ${(await publishUnlocked({ root, store, operator })).length} approved public review(s). Rebuild and separately approve deployment.`;
  const input = options.input ? await privateInput(options.input, root, authority.dir) : {};
  if (command === 'import') {
    if (authority.data.records.some(record => record.reference === input.reference)) fail('This private review reference was already imported.');
    const record = createReviewRecord(input.submission, { ...input, operator }); authority.data.records.push(record);
    authority.data.audit.push({ action: 'import', id: record.id, at: new Date().toISOString(), operator }); await atomicJson(authority.file, authority.data, true);
    return `Imported private record ${record.id} in submitted state. Nothing is published.`;
  }
  if (command === 'verify-google') {
    const url = validateGoogleReviewUrl(input.url), proof = metadata(input, { operator }); authority.data.googleReview = { url, ...proof }; authority.data.audit.push({ action: 'verify_google', at: proof.at, operator });
    await atomicJson(authority.file, authority.data, true);
    const settingsFile = path.join(root, 'src/client-reviews-settings.json'), settings = JSON.parse(await readFile(settingsFile, 'utf8')); settings.googleReview = { url, verified: true }; await atomicJson(settingsFile, settings); return 'Recorded exact verified Google review destination; rebuild before separately approved deployment.';
  }
  const index = authority.data.records.findIndex(record => record.id === options.id); if (index === -1) fail('Select an existing private review id.');
  if (command === 'transition' || command === 'withdraw') authority.data.records[index] = transitionReview(authority.data.records[index], command === 'withdraw' ? 'withdrawn' : options.state, { ...input, operator });
  else if (command === 'consent') authority.data.records[index] = recordReviewConsent(authority.data.records[index], input, { operator });
  else fail('Unknown moderation command.');
  authority.data.audit.push({ action: command, id: options.id, at: new Date().toISOString(), operator }); await atomicJson(authority.file, authority.data, true);
  return 'Private moderation record updated. Published output may now be stale: explicitly publish, rebuild and obtain deployment approval.';
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) runCli().then(message => console.log(message)).catch(() => { console.error('Review moderation failed. Check private paths/permissions, required evidence, consent and state transitions; no approval or successful publication is implied.'); process.exitCode = 1; });
