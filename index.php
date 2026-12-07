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
    $seoDescription = 'Reviews independentes de air fryers, robôs aspiradores, eletroportáteis e organização doméstica com testes práticos de laboratório.';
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
          <div class="hero__eyebrow">Testes Independentes · Consumo Doméstico 2026</div>
          <h1 class="hero__title">
            <?= $categoriaAtual
              ? e('Melhores Guias de ' . $categoriaAtual['nome'] . ' em 2026')
              : 'Guias Independentes de Utilidades do Lar e Eletroportáteis' ?>
          </h1>
          <p class="hero__subtitle">
            <?= $categoriaAtual
              ? e($categoriaAtual['descricao_seo'])
              : 'Avaliamos air fryers, aspiradores e itens de organização em bancada real, medindo ruído, consumo, capacidade útil e durabilidade antes de recomendar.' ?>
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
            Comparativos completos com tabelas técnicas, medições de laboratório e prós e contras verificados.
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
          <h2 class="eeat-header__title">Transparência Editorial e Metodologia de Testes</h2>
          <p class="eeat-header__subtitle">
            Nossa redação atua de forma independente do time comercial. Nenhuma marca aprova ou revisa nossas notas antes da publicação.
          </p>
        </div>

        <div class="eeat-grid">
          <div class="eeat-card">
            <div class="eeat-card__icon" aria-hidden="true">01</div>
            <h3 class="eeat-card__title">Medição Técnica Padronizada</h3>
            <p class="eeat-card__text">
              Cada eletroportátil passa por testes com decibelímetro a 50 cm, termopar de precisão e cálculo de capacidade útil real em alimentos.
            </p>
          </div>
          <div class="eeat-card">
            <div class="eeat-card__icon" aria-hidden="true">02</div>
            <h3 class="eeat-card__title">Ciclos Reais de Durabilidade</h3>
            <p class="eeat-card__text">
              Avaliamos antiaderentes, travas, cabos e vedação após dezenas de ciclos de uso e lavagem, identificando falhas ocultas no longo prazo.
            </p>
          </div>
          <div class="eeat-card">
            <div class="eeat-card__icon" aria-hidden="true">03</div>
            <h3 class="eeat-card__title">Separação Editorial e Afiliados</h3>
            <p class="eeat-card__text">
              Recebemos comissão apenas quando você opta por comprar pelos nossos links de varejistas confiáveis, sem custo adicional no preço final.
            </p>
          </div>
        </div>
      </div>
    </section>
  </main>

<?php require __DIR__ . '/includes/footer.php'; ?>
