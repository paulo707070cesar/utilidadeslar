<?php
/**
 * CasaFácil Reviews — Sitemap XML Dinâmico com Suporte a Google Imagens
 * Servido via rewrite /sitemap.xml -> /sitemap.php
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/seo_helpers.php';

header('Content-Type: application/xml; charset=UTF-8');

$pdo = getPDO();

$artigos = $pdo->query(
    "SELECT slug, titulo_h1, imagem_destaque_url, imagem_alt_text, data_atualizacao
     FROM artigos
     WHERE status = 'publicado'
     ORDER BY data_atualizacao DESC"
)->fetchAll();

$categorias = $pdo->query('SELECT slug FROM categorias ORDER BY id ASC')->fetchAll();
$autores = $pdo->query("SELECT slug FROM autores WHERE id IN (SELECT DISTINCT autor_id FROM artigos WHERE status = 'publicado') ORDER BY nome_completo ASC")->fetchAll();
$produtos = $pdo->query("SELECT p.id, p.nome_produto FROM produtos_review p INNER JOIN artigos a ON a.id=p.artigo_id WHERE a.status='publicado' ORDER BY p.id ASC")->fetchAll();

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc><?= e(baseUrl()) ?></loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc><?= e(baseUrl('comparativo')) ?></loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
<?php foreach ($categorias as $cat): ?>
  <url>
    <loc><?= e(baseUrl('categoria/' . $cat['slug'])) ?></loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
<?php endforeach; ?>
<?php foreach ($autores as $autor): ?>
  <url><loc><?= e(baseUrl('autor/' . $autor['slug'])) ?></loc><changefreq>monthly</changefreq><priority>0.5</priority></url>
<?php endforeach; ?>
<?php foreach ($produtos as $produto): ?>
  <url><loc><?= e(baseUrl('review/' . (int)$produto['id'] . '-' . slugifyText((string)$produto['nome_produto']))) ?></loc><changefreq>monthly</changefreq><priority>0.7</priority></url>
<?php endforeach; ?>
<?php foreach ($artigos as $artigo): ?>
  <url>
    <loc><?= e(baseUrl($artigo['slug'])) ?></loc>
    <lastmod><?= e(formatIsoDate((string)$artigo['data_atualizacao'])) ?></lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.9</priority>
    <image:image>
      <image:loc><?= e(resolveImageUrl((string)$artigo['imagem_destaque_url'])) ?></image:loc>
      <image:title><?= e($artigo['imagem_alt_text'] ?: $artigo['titulo_h1']) ?></image:title>
    </image:image>
  </url>
<?php endforeach; ?>
</urlset>
