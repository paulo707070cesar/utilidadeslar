<?php
/** CasaFácil Reviews — configuração segura para PHP/MySQL na Hostinger. */
declare(strict_types=1);
$localFile = __DIR__ . '/database.local.php';
$local = is_file($localFile) ? require $localFile : [];
if (!is_array($local)) $local = [];
define('SITE_NAME', 'CasaFácil Reviews');
define('SITE_URL', getenv('APP_URL') ?: ($local['APP_URL'] ?? 'https://casafacilreviews.com.br'));
define('DB_HOST', getenv('DB_HOST') ?: ($local['DB_HOST'] ?? 'localhost'));
define('DB_NAME', getenv('DB_NAME') ?: ($local['DB_NAME'] ?? ''));
define('DB_USER', getenv('DB_USER') ?: ($local['DB_USER'] ?? ''));
define('DB_PASS', getenv('DB_PASS') ?: ($local['DB_PASS'] ?? ''));
define('DB_CHARSET', 'utf8mb4');
function getPDO(): PDO {
 static $pdo = null;
 if ($pdo instanceof PDO) return $pdo;
 if (DB_NAME === '' || DB_USER === '') throw new RuntimeException('Banco não configurado. Crie config/database.local.php com os dados MySQL da hospedagem.');
 $dsn = sprintf('mysql:host=%s;dbname=%s;charset=%s', DB_HOST, DB_NAME, DB_CHARSET);
 $pdo = new PDO($dsn, DB_USER, DB_PASS, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES=>false]);
 return $pdo;
}
function e(?string $value): string { return htmlspecialchars($value ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function baseUrl(string $path = ''): string { $p=ltrim($path,'/'); return rtrim(SITE_URL,'/') . ($p!==''?'/'.$p:''); }
