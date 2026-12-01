<?php
// Explicit CLI-only real SMTP acceptance check using synthetic, company-owned data.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once dirname(__DIR__) . '/chatbot/server.php';
$config = fcg_assistant_config();
if (!$config['host'] || !$config['from']) {
    fwrite(STDERR, "NOT CONFIGURED: set the assistant SMTP host and verified company sender. No email was attempted.\n");
    exit(2);
}
if (!in_array('--send', $argv, true)) {
    echo "SMTP settings are present. Use --send to send one clearly labelled synthetic enquiry to sales@futurecreativegroup.co.za.\n";
    exit;
}
$data = fcg_assistant_validate([
    'name'=>'FCG Website QA Test', 'company'=>'Future Creative Group — internal test',
    'email'=>'sales@futurecreativegroup.co.za', 'phone'=>'+27 63 809 5519',
    'service'=>'website', 'requirements'=>'AUTHORISED SYNTHETIC TEST ONLY. No customer enquiry. Please confirm receipt of this assistant integration test.',
    'websiteType'=>'Internal SMTP test', 'features'=>'Verify HTML email and reply-to', 'domain'=>'futurecreativegroup.co.za',
    'budget'=>'Not applicable', 'contact'=>'Email', 'language'=>'en'
]);
try {
    $reference='FCG-ENQ-'.date('Y').'-'.strtoupper(bin2hex(random_bytes(16)));
    fcg_assistant_send($config, $data, $reference);
    echo "SMTP ACCEPTED: reference=" . $reference . "; one synthetic enquiry addressed to sales@futurecreativegroup.co.za. Inbox delivery is not confirmed.\n";
} catch (Throwable $error) {
    fwrite(STDERR, "SMTP NOT CONFIRMED. Check private credentials, sender, TLS and hosting access. Inbox delivery is unknown.\n");
    exit(1);
}
