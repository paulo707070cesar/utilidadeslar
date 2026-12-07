<?php
/**
 * CasaFácil Reviews — Login do Painel Administrativo (/admin/login.php)
 */

declare(strict_types=1);

require_once __DIR__ . '/auth.php';

$pdo = getPDO();
ensureDefaultAdminExists($pdo);

if (!empty($_SESSION['admin_id'])) {
    header('Location: index.php');
    exit;
}

$erro = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = trim((string)($_POST['email'] ?? ''));
    $senha = (string)($_POST['senha'] ?? '');
    $csrf = (string)($_POST['csrf_token'] ?? '');

    if (!verifyCsrfToken($csrf)) {
        $erro = 'Sessão expirada. Atualize a página e tente novamente.';
    } else {
        $stmt = $pdo->prepare('SELECT id, nome, email, senha_hash FROM usuarios_admin WHERE email = :email LIMIT 1');
        $stmt->execute(['email' => $email]);
        $user = $stmt->fetch();

        if ($user && password_verify($senha, (string)$user['senha_hash'])) {
            session_regenerate_id(true);
            $_SESSION['admin_id'] = (int)$user['id'];
            $_SESSION['admin_nome'] = (string)$user['nome'];
            $_SESSION['admin_email'] = (string)$user['email'];
            header('Location: index.php');
            exit;
        }
        $erro = 'E-mail ou senha inválidos.';
    }
}

$csrfToken = generateCsrfToken();
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Login Administrativo — <?= e(SITE_NAME) ?></title>
  <link rel="stylesheet" href="<?= e(baseUrl('assets/css/style.css')) ?>">
</head>
<body style="display:flex;align-items:center;justify-content:center;min-height:100vh;padding:1.5rem;">
  <main style="width:100%;max-width:420px;background:#fff;border:1px solid var(--border-subtle);border-radius:16px;padding:2rem;box-shadow:var(--shadow-card);">
    <h1 style="font-size:1.4rem;font-weight:800;margin-bottom:0.35rem;">Painel Editorial</h1>
    <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:1.5rem;">Acesse para gerenciar artigos, produtos, autores e categorias.</p>

    <?php if ($erro !== ''): ?>
      <div style="background:var(--cons-bg);color:var(--cons-text);padding:0.75rem 1rem;border-radius:8px;font-size:0.88rem;font-weight:600;margin-bottom:1rem;">
        <?= e($erro) ?>
      </div>
    <?php endif; ?>

    <form method="post" action="login.php" style="display:flex;flex-direction:column;gap:1rem;">
      <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
      <div>
        <label for="email" style="display:block;font-size:0.85rem;font-weight:700;margin-bottom:0.35rem;">E-mail</label>
        <input id="email" name="email" type="email" required value="admin@casafacilreviews.com.br" style="width:100%;padding:0.65rem 0.85rem;border:1px solid var(--border-subtle);border-radius:8px;">
      </div>
      <div>
        <label for="senha" style="display:block;font-size:0.85rem;font-weight:700;margin-bottom:0.35rem;">Senha</label>
        <input id="senha" name="senha" type="password" required style="width:100%;padding:0.65rem 0.85rem;border:1px solid var(--border-subtle);border-radius:8px;">
      </div>
      <button type="submit" class="btn-cta btn-cta--amazon" style="border:none;">Entrar no Painel</button>
    </form>
  </main>
</body>
</html>
