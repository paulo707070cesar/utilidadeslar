<?php
/** Perfil público do autor e lista de artigos publicados. */
declare(strict_types=1);
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/seo_helpers.php';

$pdo = getPDO();
$slug = trim((string)($_GET['slug'] ?? ''));
$stmt = $pdo->prepare('SELECT id, nome_completo, slug, cargo, bio_curta, foto_url, linkedin_url FROM autores WHERE slug = :slug LIMIT 1');
$stmt->execute(['slug' => $slug]);
$autor = $stmt->fetch();

if (!$autor) {
    http_response_code(404);
    $seoTitle = 'Autor não encontrado — ' . SITE_NAME;
    $seoDescription = 'O perfil solicitado não foi encontrado.';
    $seoCanonical = baseUrl();
    require __DIR__ . '/includes/header.php';
    echo '<main class="article-main"><div class="container container--article"><h1>Autor não encontrado</h1><p><a href="' . e(baseUrl()) . '">Voltar ao início</a></p></div></main>';
    require __DIR__ . '/includes/footer.php';
    exit;
}

$stmt = $pdo->prepare("SELECT a.titulo_h1, a.slug, a.meta_description, a.data_atualizacao, c.nome AS categoria_nome FROM artigos a INNER JOIN categorias c ON c.id = a.categoria_id WHERE a.autor_id = :autor_id AND a.status = 'publicado' ORDER BY a.data_atualizacao DESC");
$stmt->execute(['autor_id' => $autor['id']]);
$artigos = $stmt->fetchAll();

$seoTitle = $autor['nome_completo'] . ' — Autor | ' . SITE_NAME;
$seoDescription = $autor['bio_curta'];
$seoCanonical = baseUrl('autor/' . $autor['slug']);
$seoJsonLd = json_encode([
    '@context' => 'https://schema.org',
    '@type' => 'ProfilePage',
    'mainEntity' => [
        '@type' => 'Person',
        'name' => $autor['nome_completo'],
        'jobTitle' => $autor['cargo'],
        'description' => $autor['bio_curta'],
        'url' => $seoCanonical,
        'image' => resolveImageUrl((string)$autor['foto_url'])
    ]
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
require __DIR__ . '/includes/header.php';
?>
<main class="article-main">
  <div class="container container--article">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="<?= e(baseUrl()) ?>">Início</a><span>/</span><span aria-current="page"><?= e($autor['nome_completo']) ?></span></nav>
    <section class="author-profile">
      <img src="<?= e(resolveImageUrl((string)$autor['foto_url'])) ?>" alt="<?= e($autor['nome_completo']) ?>" width="140" height="140" loading="lazy">
      <div><h1><?= e($autor['nome_completo']) ?></h1><p class="author-profile__role"><?= e($autor['cargo']) ?></p><p><?= e($autor['bio_curta']) ?></p>
      <?php if (!empty($autor['linkedin_url'])): ?><p><a href="<?= e($autor['linkedin_url']) ?>" rel="me noopener" target="_blank">Perfil profissional</a></p><?php endif; ?></div>
    </section>
    <section class="section"><h2 class="section__title">Artigos publicados por <?= e($autor['nome_completo']) ?></h2>
      <?php if (!$artigos): ?><p>Este autor ainda não possui artigos publicados.</p><?php else: ?>
      <div class="author-articles"><?php foreach ($artigos as $artigo): ?>
        <article class="guide-card"><div class="guide-card__body"><span class="badge-teal"><?= e($artigo['categoria_nome']) ?></span><h3 class="guide-card__title"><a href="<?= e(baseUrl($artigo['slug'])) ?>"><?= e($artigo['titulo_h1']) ?></a></h3><p><?= e($artigo['meta_description']) ?></p><small>Atualizado em <?= e(formatPtMonthYear((string)$artigo['data_atualizacao'])) ?></small></div></article>
      <?php endforeach; ?></div><?php endif; ?>
    </section>
  </div>
</main>
<?php require __DIR__ . '/includes/footer.php'; ?>
