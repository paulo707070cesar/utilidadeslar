<?php
/**
 * CasaFácil Reviews — Autenticação e Sessão Segura do Painel Administrativo
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 86400,
        'path' => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure' => (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'),
    ]);
    session_start();
}

function generateCsrfToken(): string
{
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return (string)$_SESSION['csrf_token'];
}

function verifyCsrfToken(?string $token): bool
{
    return !empty($_SESSION['csrf_token']) && is_string($token) && hash_equals($_SESSION['csrf_token'], $token);
}

function requireAdminAuth(): array
{
    if (empty($_SESSION['admin_id'])) {
        header('Location: login.php');
        exit;
    }
    return [
        'id' => (int)$_SESSION['admin_id'],
        'nome' => (string)($_SESSION['admin_nome'] ?? 'Editor'),
        'email' => (string)($_SESSION['admin_email'] ?? ''),
    ];
}

function ensureDefaultAdminExists(PDO $pdo): void
{
    $count = (int)$pdo->query('SELECT COUNT(*) FROM usuarios_admin')->fetchColumn();
    if ($count === 0) {
        $defaultPass = getenv('ADMIN_DEFAULT_PASS') ?: 'casafacil2026';
        $hash = password_hash($defaultPass, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare('INSERT INTO usuarios_admin (email, nome, senha_hash) VALUES (:email, :nome, :hash)');
        $stmt->execute([
            'email' => 'admin@casafacilreviews.com.br',
            'nome' => 'Marina Vasconcelos',
            'hash' => $hash,
        ]);
    }
}
