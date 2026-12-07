<?php
/**
 * CasaFácil Reviews — Configuração de Banco de Dados (PDO) e Constantes Globais
 * Pronto para ambiente Hostinger (PHP 8+ / MySQL 8+)
 */

declare(strict_types=1);

define('SITE_NAME', 'CasaFácil Reviews');
define('SITE_URL', getenv('APP_URL') ?: 'https://casafacilreviews.com.br');
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'casafacil_reviews');
define('DB_USER', getenv('DB_USER') ?: 'u123456_casafacil');
define('DB_PASS', getenv('DB_PASS') ?: '');
define('DB_CHARSET', 'utf8mb4');

/**
 * Retorna instância singleton de PDO configurada com prepared statements reais.
 */
function getPDO(): PDO
{
    static $pdo = null;

    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf(
        'mysql:host=%s;dbname=%s;charset=%s',
        DB_HOST,
        DB_NAME,
        DB_CHARSET
    );

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    return $pdo;
}

/**
 * Sanitiza saída HTML prevenindo XSS.
 */
function e(?string $value): string
{
    return htmlspecialchars($value ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Gera URL absoluta limpa sem extensão .php.
 */
function baseUrl(string $path = ''): string
{
    $cleanPath = ltrim($path, '/');
    return rtrim(SITE_URL, '/') . ($cleanPath !== '' ? '/' . $cleanPath : '');
}
