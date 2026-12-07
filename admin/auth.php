<?php
/** CasaFácil Reviews — autenticação e sessão administrativa. */
declare(strict_types=1);
require_once __DIR__ . '/../config/database.php';
if (session_status() === PHP_SESSION_NONE) {
 session_set_cookie_params(['lifetime'=>0,'path'=>'/','httponly'=>true,'samesite'=>'Lax','secure'=>(!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off')]);
 session_start();
}
function generateCsrfToken(): string {
 if (empty($_SESSION['csrf_token'])) $_SESSION['csrf_token']=bin2hex(random_bytes(32));
 return (string)$_SESSION['csrf_token'];
}
function verifyCsrfToken(?string $token): bool {
 return !empty($_SESSION['csrf_token']) && is_string($token) && hash_equals($_SESSION['csrf_token'],$token);
}
function requireAdminAuth(): array {
 if (empty($_SESSION['admin_id'])) { header('Location: login.php'); exit; }
 return ['id'=>(int)$_SESSION['admin_id'],'nome'=>(string)($_SESSION['admin_nome']??'Editor'),'email'=>(string)($_SESSION['admin_email']??'')];
}
