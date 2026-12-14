<?php
/**
 * CasaFácil Reviews — Página Inicial (Home) e Hub de Categorias
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/seo_helpers.php';

$pdo = getPDO();
$categoriaSlug = trim((string)($_GET['categoria'] ?? ''));

$categorias = $pdo->query('SELECT * FROM categorias ORDER BY id ASC')->fetchAll();
$categoriaAtual = null;

if ($categoriaSlug !== '') {
    $stmtCat = $pdo->prepare('SELECT * FROM categorias WHERE slug = :slug LIMIT 1');
    $stmtCat->execute(['slug' => $categoriaSlug]);
    $categoriaAtual = $stmtCat->fetch() ?: null;
}

if ($categoriaAtual) {
    $stmtArt = $pdo->prepare(
        "SELECT a.*, c.nome AS categoria_nome, c.slug AS categoria_slug, au.nome_completo AS autor_nome
         FROM artigos a
         INNER JOIN categorias c ON c.id = a.categoria_id
         INNER JOIN autores au ON au.id = a.autor_id
         WHERE a.status = 'publicado' AND c.id = :cat_id
         ORDER BY a.data_atualizacao DESC"
    );
    $stmtArt->execute(['cat_id' => $categoriaAtual['id']]);
    $artigos = $stmtArt->fetchAll();

    $seoTitle = $categoriaAtual['nome'] . ': Reviews e Guias de Compra — ' . SITE_NAME;
    $seoDescription = $categoriaAtual['descricao_seo'];
    $seoCanonical = baseUrl('categoria/' . $categoriaAtual['slug']);
    $activeNav = $categoriaAtual['slug'];
} else {
    $artigos = $pdo->query(
        "SELECT a.*, c.nome AS categoria_nome, c.slug AS categoria_slug, au.nome_completo AS autor_nome
         FROM artigos a
         INNER JOIN categorias c ON c.id = a.categoria_id
         INNER JOIN autores au ON au.id = a.autor_id
         WHERE a.status = 'publicado'
         ORDER BY a.destaque_home DESC, a.data_atualizacao DESC"
    )->fetchAll();

    $seoTitle = SITE_NAME . ' — Guias de Utilidades do Lar e Eletroportáteis';
    $seoDescription = 'Guias de compra e comparativos editoriais de air fryers, robôs aspiradores, eletroportáteis e organização doméstica. Consulte especificações e confirme os dados na página do fabricante.';
    $seoCanonical = baseUrl();
    $activeNav = '';
}

$seoOgType = 'website';
require __DIR__ . '/includes/header.php';
?>

  <main>
    <section class="hero">
      <div class="container">
        <div class="hero__inner">
          <div class="hero__eyebrow">Guias de compra · Utilidades do lar</div>
          <h1 class="hero__title">
            <?= $categoriaAtual
              ? e('Melhores Guias de ' . $categoriaAtual['nome'] . ' em 2026')
              : 'Guias Independentes de Utilidades do Lar e Eletroportáteis' ?>
          </h1>
          <p class="hero__subtitle">
            <?= $categoriaAtual
              ? e($categoriaAtual['descricao_seo'])
              : 'Reunimos informações e especificações de produtos para ajudar você a comparar opções para sua casa. Confira os dados e a disponibilidade diretamente com fabricantes e lojas.' ?>
          </p>

          <div class="category-bar" role="navigation" aria-label="Guias por categoria">
            <a href="<?= e(baseUrl()) ?>" class="category-pill <?= !$categoriaAtual ? 'category-pill--active' : '' ?>">
              Todas as Categorias
            </a>
            <?php foreach ($categorias as $cat): ?>
              <a
                href="<?= e(baseUrl('categoria/' . $cat['slug'])) ?>"
                class="category-pill <?= ($categoriaAtual && (int)$categoriaAtual['id'] === (int)$cat['id']) ? 'category-pill--active' : '' ?>"
              >
                <?= e($cat['nome']) ?>
              </a>
            <?php endforeach; ?>
            <a href="<?= e(baseUrl('comparativo')) ?>" class="category-pill">
              Tabela Comparativa Air Fryers
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="guias">
      <div class="container">
        <div class="section__header">
          <h2 class="section__title">Guias de Referência por Categoria</h2>
          <p class="section__desc">
            Guias de compra com especificações, critérios de escolha e pontos importantes para comparar antes de comprar.
          </p>
        </div>

        <div class="guides-grid">
          <?php foreach ($artigos as $artigo): ?>
            <article class="guide-card">
              <a href="<?= e(baseUrl($artigo['slug'])) ?>" class="guide-card__media">
                <img
                  src="<?= e(resolveImageUrl((string)$artigo['imagem_destaque_url'])) ?>"
                  alt="<?= e($artigo['imagem_alt_text']) ?>"
                  width="640"
                  height="360"
                  loading="lazy"
                  decoding="async"
                  class="guide-card__img"
                >
              </a>
              <div class="guide-card__body">
                <div class="guide-card__meta">
                  <span class="badge-teal"><?= e($artigo['categoria_nome']) ?></span>
                  <span class="guide-card__date">Atualizado em <?= e(formatPtMonthYear((string)$artigo['data_atualizacao'])) ?></span>
                </div>
                <h3 class="guide-card__title">
                  <a href="<?= e(baseUrl($artigo['slug'])) ?>"><?= e($artigo['titulo_h1']) ?></a>
                </h3>
                <p class="guide-card__excerpt"><?= e(strip_tags((string)$artigo['resumo_snippet'])) ?></p>
                <div class="guide-card__footer">
                  <span>Por <?= e($artigo['autor_nome']) ?></span>
                  <a href="<?= e(baseUrl($artigo['slug'])) ?>" class="guide-card__cta">Ler review →</a>
                </div>
              </div>
            </article>
          <?php endforeach; ?>
        </div>
      </div>
    </section>

    <section class="eeat-band" id="metodologia">
      <div class="container">
        <div class="eeat-header">
          <h2 class="eeat-header__title">Como produzimos nossos guias</h2>
          <p class="eeat-header__subtitle">
            Nosso conteúdo organiza informações disponíveis sobre produtos. Não afirmamos realizar testes laboratoriais ou medições próprias sem documentação publicada.
          </p>
        </div>

        <div class="eeat-grid">
          <div class="eeat-card">
            <div class="eeat-card__icon" aria-hidden="true">01</div>
            <h3 class="eeat-card__title">Consulta às especificações</h3>
            <p class="eeat-card__text">
              Consultamos as características informadas pelos fabricantes e recomendamos conferir modelo, versão e voltagem antes da compra.
            </p>
          </div>
          <div class="eeat-card">
            <div class="eeat-card__icon" aria-hidden="true">02</div>
            <h3 class="eeat-card__title">Critérios de escolha</h3>
            <p class="eeat-card__text">
              Explicamos aspectos como capacidade, dimensões, potência, limpeza e assistência técnica que podem influenciar sua decisão.
            </p>
          </div>
          <div class="eeat-card">
            <div class="eeat-card__icon" aria-hidden="true">03</div>
            <h3 class="eeat-card__title">Separação Editorial e Afiliados</h3>
            <p class="eeat-card__text">
              Alguns links podem ser afiliados. Se você comprar por eles, podemos receber comissão, sem custo adicional. A relação comercial não substitui a conferência das informações do produto.
            </p>
          </div>
        </div>
      </div>
    </section>
  </main>

<?php require __DIR__ . '/includes/footer.php'; ?>
