<?php
declare(strict_types=1);
// Defense in depth when the host has not applied chatbot/.htaccess.
if (PHP_SAPI !== 'cli' && realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(403);
    header('Cache-Control: no-store');
    exit;
}

// No portal bootstrap, customer records or portal configuration are loaded here.
function fcg_assistant_config(): array {
    $config = [
        'host' => getenv('FCG_ASSISTANT_SMTP_HOST') ?: '',
        'port' => (int)(getenv('FCG_ASSISTANT_SMTP_PORT') ?: 587),
        'username' => getenv('FCG_ASSISTANT_SMTP_USER') ?: '',
        'password' => getenv('FCG_ASSISTANT_SMTP_PASSWORD') ?: '',
        'encryption' => getenv('FCG_ASSISTANT_SMTP_ENCRYPTION') ?: 'tls',
        'from' => getenv('FCG_ASSISTANT_FROM') ?: '',
        'booking_acknowledgement' => getenv('FCG_BOOKING_ACKNOWLEDGEMENT') !== '0',
        'order_acknowledgement' => getenv('FCG_ORDER_ACKNOWLEDGEMENT') !== '0',
        'reviews_recipient' => getenv('FCG_REVIEWS_RECIPIENT') ?: '',
        'review_acknowledgement' => getenv('FCG_REVIEW_ACKNOWLEDGEMENT') !== '0',
        'support_recipient' => getenv('FCG_SUPPORT_RECIPIENT') ?: 'support@futurecreativegroup.co.za',
        'support_acknowledgement' => getenv('FCG_SUPPORT_ACKNOWLEDGEMENT') !== '0',
        'support_upload_max_bytes' => 2097152,
        'support_upload_total_bytes' => 6291456,
        'support_upload_max_files' => 3,
        'support_upload_retention_minutes' => 30,
        'autoload' => dirname(__DIR__) . '/fcgportal/vendor/autoload.php',
        'storage' => sys_get_temp_dir() . '/fcg-assistant-' . substr(hash('sha256', __DIR__), 0, 16),
    ];
    // A PHP file outside the public document root may return the settings above.
    $path = getenv('FCG_ASSISTANT_CONFIG');
    // File Manager setup: domains/example.com/private beside public_html.
    // An explicitly configured environment path always takes precedence.
    if (!$path) {
        $candidate = dirname(__DIR__, 2) . '/private/fcg-assistant.php';
        if (is_file($candidate)) $path = $candidate;
    }
    if ($path) {
        $resolved = realpath($path);
        $public = realpath(dirname(__DIR__));
        if (!$resolved || strpos(str_replace('\\', '/', $resolved), str_replace('\\', '/', $public) . '/') === 0) {
            throw new RuntimeException('Configuration must be outside the public website.');
        }
        // A private file may use its own $config variable; isolate that scope.
        $private = (static function (string $file) { return require $file; })($resolved);
        if (!is_array($private)) throw new RuntimeException('Invalid configuration.');
        $config = array_replace($config, array_intersect_key($private, $config));
    }
    return $config;
}

// A single locked, bounded state file contains hashes/counters only, never enquiry text.
function fcg_assistant_state(array $config, callable $operation) {
    $dir = $config['storage'];
    if (!is_dir($dir) && !mkdir($dir, 0700, true) && !is_dir($dir)) throw new RuntimeException('Storage unavailable.');
    $resolved = str_replace('\\', '/', realpath($dir));
    $root = str_replace('\\', '/', realpath(dirname(__DIR__)));
    if ($resolved === $root || strpos($resolved, $root . '/') === 0) throw new RuntimeException('Storage must be private.');
    $file = fopen($dir . '/state.json', 'c+');
    if (!$file || !flock($file, LOCK_EX)) throw new RuntimeException('Storage unavailable.');
    try {
        $raw = stream_get_contents($file);
        $state = $raw === '' ? ['secret' => bin2hex(random_bytes(32)), 'entries' => []] : json_decode($raw, true, 512, JSON_THROW_ON_ERROR);
        foreach ($state['entries'] as $key => $entry) if ($entry['expires'] < time()) unset($state['entries'][$key]);
        $result = $operation($state);
        $encoded = json_encode($state, JSON_THROW_ON_ERROR);
        rewind($file);
        if (!ftruncate($file, 0) || fwrite($file, $encoded) !== strlen($encoded) || !fflush($file)) throw new RuntimeException('Storage write failed.');
        return $result;
    } finally { flock($file, LOCK_UN); fclose($file); }
}

function fcg_assistant_rate(array $config, string $bucket, int $limit): bool {
    return fcg_assistant_state($config, function (&$state) use ($bucket, $limit) {
        // Do not trust X-Forwarded-For from visitors.
        $key = 'rate:' . hash_hmac('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . $bucket, $state['secret']);
        $entry = $state['entries'][$key] ?? ['count' => 0, 'expires' => time() + 3600];
        if (count($state['entries']) > 10000 || $entry['count'] >= $limit) return false;
        $entry['count']++;
        $state['entries'][$key] = $entry;
        return true;
    });
}

require_once __DIR__ . '/quotation-server.php';
require_once __DIR__ . '/booking-server.php';
require_once __DIR__ . '/support-server.php';
