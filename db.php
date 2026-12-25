<?php
// ════════════════════════════════════════════════════════════
//  JEEPLIFY BCD — db.php
//  Reusable database connection — include this in any page
//  Usage: require_once 'db.php';  then use $pdo
// ════════════════════════════════════════════════════════════

// Philippine time for PHP (date(), strtotime(), etc.)
date_default_timezone_set('Asia/Manila');

define('DB_HOST', getenv('DB_HOST'));
define('DB_NAME', getenv('DB_NAME'));
define('DB_USER', getenv('DB_USER'));
define('DB_PASS', getenv('DB_PASS'));
define('DB_PORT', getenv('DB_PORT'));
define('DB_SSL_CA', getenv('DB_SSL_CA') ?: '/etc/ssl/certs/ca-certificates.crt');

try {
    $pdo = new PDO(
        'mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4',
        DB_USER,
        DB_PASS,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::MYSQL_ATTR_SSL_CA       => DB_SSL_CA,
        ]
    );
    // Philippine time for MySQL (NOW(), CURDATE(), etc.)
    $pdo->exec("SET time_zone = '+08:00'");
} catch (PDOException $e) {
    // Don't expose DB details to the browser
    error_log('DB connection failed: ' . $e->getMessage());
    http_response_code(500);
    exit(json_encode(['ok' => false, 'message' => 'Database connection failed. Please try again later.']));
}