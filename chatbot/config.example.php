<?php
// COPY OUTSIDE the public website and point FCG_ASSISTANT_CONFIG at that file.
// Alternatively set FCG_ASSISTANT_SMTP_* environment variables (see docs).
return [
    'host' => 'YOUR_SMTP_HOST',
    'port' => 587,
    'username' => 'YOUR_SMTP_USERNAME',
    'password' => 'YOUR_SMTP_PASSWORD',
    'encryption' => 'tls', // tls (STARTTLS, 587) or ssl (implicit TLS, 465)
    'from' => 'YOUR_VERIFIED_SENDER@futurecreativegroup.co.za',
    // Optional: set false to disable booking acknowledgements to customers.
    'booking_acknowledgement' => true,
    // Existing published Technical Support contact; blank falls back to sales.
    'support_recipient' => 'support@futurecreativegroup.co.za',
    'support_acknowledgement' => true,
    'support_upload_max_bytes' => 2097152,
    'support_upload_total_bytes' => 6291456,
    'support_upload_max_files' => 3,
    'support_upload_retention_minutes' => 30,
];
