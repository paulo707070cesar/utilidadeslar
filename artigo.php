<?php
/**
 * CasaFácil Reviews — Página de Artigo de Review com Tabela, Cards, FAQ e Rich Snippets
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/seo_helpers.php';

$pdo = getPDO();
$slug = trim((string)($_GET['slug'] ?? 'melhor-air-fryer-2026'));

$stmt = $pdo->prepare(
    "SELECT a.*,
            c.nome AS categoria_nome,
            c.slug AS categoria_slug,
            au.nome_completo AS autor_nome,
            au.slug AS autor_slug,
            au.cargo AS autor_cargo,
            au.bio_curta AS autor_bio,
            au.foto_url AS autor_foto,
            au.linkedin_url AS autor_linkedin
     FROM artigos a
     INNER JOIN categorias c ON c.id = a.categoria_id
     INNER JOIN autores au ON au.id = a.autor_id
     WHERE a.slug = :slug AND a.status = 'publicado'
     LIMIT 1"
);
$stmt->execute(['slug' => $slug]);
$artigo = $stmt->fetch();

if (!$artigo) {
    http_response_code(404);
    $seoTitle = 'Artigo não encontrado — ' . SITE_NAME;
    $seoDescription = 'O guia solicitado não foi encontrado.';
    $seoCanonical = baseUrl();
    require __DIR__ . '/includes/header.php';
    echo '<main class="article-main"><div class="container container--article"><h1>Guia não encontrado</h1><p><a href="' . e(baseUrl()) . '">Voltar para a página inicial</a></p></div></main>';
    require __DIR__ . '/includes/footer.php';
    exit;
}

$stmtProd = $pdo->prepare(
    'SELECT * FROM produtos_review WHERE artigo_id = :artigo_id ORDER BY posicao_ranking ASC'
);
$stmtProd->execute(['artigo_id' => $artigo['id']]);
$produtos = $stmtProd->fetchAll();

$faqs = json_decode((string)($artigo['faq_json'] ?? '[]'), true);
if (!is_array($faqs)) {
    $faqs = [];
}

$seoTitle = $artigo['meta_title'] ?: $artigo['titulo_h1'];
$seoDescription = $artigo['meta_description'];
$seoCanonical = baseUrl($artigo['slug']);
$seoOgImage = resolveImageUrl((string)$artigo['imagem_destaque_url']);
$seoOgType = 'article';
[$conteudoComIndice, $indiceHtml] = renderArticleWithToc((string)$artigo['conteudo_html']);
$seoJsonLd = buildArticleJsonLd($artigo, $produtos);
$activeNav = $artigo['categoria_slug'];

require __DIR__ . '/includes/header.php';
?>

  <main class="article-main">
    <div class="container container--article">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="<?= e(baseUrl()) ?>">Início</a>
        <span class="breadcrumb__sep" aria-hidden="true">/</span>
        <a href="<?= e(baseUrl('categoria/' . $artigo['categoria_slug'])) ?>"><?= e($artigo['categoria_nome']) ?></a>
        <span class="breadcrumb__sep" aria-hidden="true">/</span>
        <span aria-current="page"><?= e($artigo['titulo_h1']) ?></span>
      </nav>

      <header class="article-header">
        <div class="article-header__badges">
          <span class="badge-teal"><?= e($artigo['categoria_nome']) ?></span>
          <span class="badge-updated">
            Atualizado em <?= e(formatPtMonthYear((string)$artigo['data_atualizacao'])) ?>
          </span>
        </div>

        <h1 class="article-header__title"><?= e($artigo['titulo_h1']) ?></h1>
        <p class="article-header__lead"><?= e($artigo['meta_description']) ?></p>

        <div class="author-mini">
          <img
            src="<?= e(resolveImageUrl((string)$artigo['autor_foto'])) ?>"
            alt="<?= e($artigo['autor_nome']) ?>"
            width="44"
            height="44"
            decoding="async"
            class="author-mini__avatar"
          >
          <div class="author-mini__info">
            <a class="author-mini__name" href="<?= e(baseUrl('autor/' . $artigo['autor_slug'])) ?>"><?= e($artigo['autor_nome']) ?></a>
            <span class="author-mini__role"><?= e($artigo['autor_cargo']) ?></span>
          </div>
        </div>
      </header>

      <aside class="affiliate-disclosure affiliate-disclosure--top" aria-label="Aviso de afiliado">
        <strong>Aviso de afiliado:</strong> Esta página contém links de afiliados. Podemos receber comissão por compras qualificadas, sem custo adicional para você. Preços e disponibilidade devem ser confirmados diretamente na loja.
      </aside>

      <aside class="featured-snippet" aria-label="Resposta direta">
        <div class="featured-snippet__label">Resumo da seleção editorial</div>
        <div class="featured-snippet__text"><?= $artigo['resumo_snippet'] ?></div>
      </aside>

      <?php if (count($produtos) > 0): ?>
      <?php
        $escolhaPrincipal = $produtos[0];
        $melhorCustoBeneficio = null;
        foreach ($produtos as $produtoCandidato) {
            if (stripos((string)$produtoCandidato['selo_destaque'], 'custo-benef') !== false) {
                $melhorCustoBeneficio = $produtoCandidato;
                break;
            }
        }
        if ($melhorCustoBeneficio === null && isset($produtos[1])) {
            $melhorCustoBeneficio = $produtos[1];
        }
      ?>
      <section class="hero-picks" aria-label="Nossas principais escolhas">
        <h2 class="comparison-section__title">Nossa Escolha</h2>
        <div class="hero-picks__grid">
          <article class="hero-pick hero-pick--primary">
            <span class="hero-pick__eyebrow">Melhor escolha geral</span>
            <h3><?= e($escolhaPrincipal['nome_produto']) ?></h3>
            <p><?= e($escolhaPrincipal['selo_destaque']) ?> · <?= e($escolhaPrincipal['especificacao_principal']) ?></p>
            <a class="btn-cta" href="<?= e(baseUrl('review/' . (int)$escolhaPrincipal['id'] . '-' . slugifyText((string)$escolhaPrincipal['nome_produto']))) ?>">Ver análise</a>
          </article>
          <?php if ($melhorCustoBeneficio): ?>
          <article class="hero-pick">
            <span class="hero-pick__eyebrow">Melhor custo-benefício</span>
            <h3><?= e($melhorCustoBeneficio['nome_produto']) ?></h3>
            <p><?= e($melhorCustoBeneficio['selo_destaque']) ?> · <?= e($melhorCustoBeneficio['especificacao_principal']) ?></p>
            <a class="btn-cta" href="<?= e(baseUrl('review/' . (int)$melhorCustoBeneficio['id'] . '-' . slugifyText((string)$melhorCustoBeneficio['nome_produto']))) ?>">Ver análise</a>
          </article>
          <?php endif; ?>
        </div>
      </section>
      <section id="comparativo-produtos" class="comparison-section" aria-label="Tabela comparativa rápida">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:0.5rem;">
          <h2 class="comparison-section__title">Comparativo Rápido dos Modelos Testados</h2>
          <a href="<?= e(baseUrl('comparativo')) ?>" style="font-size:0.88rem;font-weight:700;">Ver tabela técnica completa →</a>
        </div>
        <p class="comparison-section__hint">Deslize horizontalmente no celular para visualizar todas as colunas.</p>

        <div class="table-scroll">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th>Destaque / indicação</th>
                <th>Ficha rápida</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($produtos as $prod): ?>
                <tr class="<?= (int)$prod['posicao_ranking'] === 1 ? 'compare-table__row--winner' : '' ?>">
                  <td>
                    <div class="compare-table__product">
                      <img
                        src="<?= e(resolveImageUrl((string)$prod['imagem_produto_url'])) ?>"
                        alt="<?= e($prod['nome_produto']) ?>"
                        width="52"
                        height="52"
                        loading="lazy"
                        decoding="async"
                        class="compare-table__thumb"
                      >
                      <a href="<?= e(baseUrl('review/' . (int)$prod['id'] . '-' . slugifyText((string)$prod['nome_produto']))) ?>" class="compare-table__name">
                        <?= e($prod['nome_produto']) ?>
                      </a>
                    </div>
                  </td>
                  <td><span class="compare-table__badge compare-table__badge--top"><?= e($prod['selo_destaque']) ?></span></td>
                  <td><?= e(trim((string)$prod['capacidade_label'] . ' · ' . (string)$prod['potencia_label'], ' ·')) ?></td>
                  <td>
                    <?php if (!empty($prod['link_afiliado_amazon'])): ?>
                      <a href="<?= e($prod['link_afiliado_amazon']) ?>" target="_blank" rel="nofollow sponsored noopener" class="btn-table-cta">
                        Conferir oferta
                      </a>
                    <?php endif; ?>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      </section>

      <section id="analises-individuais" class="products-list" aria-label="Análises individuais">
        <?php foreach ($produtos as $prod):
          $pros = array_filter(array_map('trim', explode("\n", (string)$prod['pros_lista'])));
          $contras = array_filter(array_map('trim', explode("\n", (string)$prod['contras_lista'])));
        ?>
          <article id="produto-<?= (int)$prod['posicao_ranking'] ?>" class="product-card <?= (int)$prod['posicao_ranking'] === 1 ? 'product-card--winner' : '' ?>">
            <div class="product-card__top-bar">
              <span class="rank-badge"><?= e($prod['selo_destaque']) ?></span>
              <div class="score-pill">
                <span class="score-pill__value"><?= e(number_format((float)$prod['nota_avaliacao'], 1, '.', '')) ?></span>
                <span class="score-pill__max">/ 10</span>
              </div>
            </div>

            <div class="product-card__overview">
              <div class="product-card__image-box">
                <img
                  src="<?= e(resolveImageUrl((string)$prod['imagem_produto_url'])) ?>"
                  alt="<?= e($prod['nome_produto']) ?>"
                  width="220"
                  height="190"
                  loading="lazy"
                  decoding="async"
                  class="product-card__image"
                >
              </div>
              <div>
                <h2 class="product-card__title"><a href="<?= e(baseUrl('review/' . (int)$prod['id'] . '-' . slugifyText((string)$prod['nome_produto']))) ?>"><?= (int)$prod['posicao_ranking'] ?>. <?= e($prod['nome_produto']) ?></a></h2>
                <p class="product-card__subtitle"><?= e($prod['especificacao_principal']) ?></p>
                <h3 class="product-specs__heading">Ficha técnica</h3>
                <div class="product-specs" aria-label="Ficha técnica do produto">
                  <?php if (!empty($prod['capacidade_label'])): ?><span class="spec-chip"><?= e($prod['capacidade_label']) ?></span><?php endif; ?>
                  <?php if (!empty($prod['potencia_label'])): ?><span class="spec-chip"><?= e($prod['potencia_label']) ?></span><?php endif; ?>
                  <?php if (!empty($prod['painel_label'])): ?><span class="spec-chip"><?= e($prod['painel_label']) ?></span><?php endif; ?>
                  <?php if (!empty($prod['ruido_label'])): ?><span class="spec-chip"><?= e($prod['ruido_label']) ?></span><?php endif; ?>
                </div>
              </div>
            </div>

            <div class="pros-cons-grid">
              <div class="pros-box">
                <h3 class="pros-box__heading">Pontos Positivos</h3>
                <ul class="pros-cons-list">
                  <?php foreach ($pros as $item): ?>
                    <li><span class="pros-cons-list__icon" aria-hidden="true">✓</span><span><?= e($item) ?></span></li>
                  <?php endforeach; ?>
                </ul>
              </div>
              <div class="cons-box">
                <h3 class="cons-box__heading">Pontos de Atenção</h3>
                <ul class="pros-cons-list">
                  <?php foreach ($contras as $item): ?>
                    <li><span class="pros-cons-list__icon" aria-hidden="true">✕</span><span><?= e($item) ?></span></li>
                  <?php endforeach; ?>
                </ul>
              </div>
            </div>

            <div class="product-ctas">
              <?php if (!empty($prod['link_afiliado_amazon'])): ?>
                <a href="<?= e($prod['link_afiliado_amazon']) ?>" target="_blank" rel="nofollow sponsored noopener" class="btn-cta btn-cta--amazon">
                  Conferir oferta
                </a>
              <?php endif; ?>
              <?php if (!empty($prod['link_afiliado_mercadolivre'])): ?>
                <a href="<?= e($prod['link_afiliado_mercadolivre']) ?>" target="_blank" rel="nofollow sponsored noopener" class="btn-cta btn-cta--ml">
                  Conferir oferta
                </a>
              <?php endif; ?>
              <?php if (!empty($prod['link_afiliado_shopee'])): ?>
                <a href="<?= e($prod['link_afiliado_shopee']) ?>" target="_blank" rel="nofollow sponsored noopener" class="btn-cta btn-cta--ml">
                  Conferir oferta
                </a>
              <?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </section>
      <?php endif; ?>

      <section class="section" style="padding-block: 0 2rem;">
        <div id="conteudo-completo" class="article-content">
          <?= $indiceHtml ?>
          <?= $conteudoComIndice ?>
        </div>
      </section>

      <?php if (count($faqs) > 0): ?>
      <section id="perguntas-frequentes" class="faq-section" aria-label="Perguntas Frequentes">
        <h2 class="faq-section__title">Perguntas Frequentes</h2>
        <div class="faq-list">
          <?php foreach ($faqs as $faq): ?>
            <details class="faq-item">
              <summary class="faq-item__summary"><?= e($faq['pergunta'] ?? '') ?></summary>
              <div class="faq-item__answer"><?= e($faq['resposta'] ?? '') ?></div>
            </details>
          <?php endforeach; ?>
        </div>
      </section>
      <?php endif; ?>

      <div class="article-footer-box">
        <aside class="author-box" aria-label="Sobre o autor">
          <img
            src="<?= e(resolveImageUrl((string)$artigo['autor_foto'])) ?>"
            alt="<?= e($artigo['autor_nome']) ?>"
            width="68"
            height="68"
            loading="lazy"
            decoding="async"
            class="author-box__avatar"
          >
          <div>
            <h3 class="author-box__name"><a href="<?= e(baseUrl('autor/' . $artigo['autor_slug'])) ?>"><?= e($artigo['autor_nome']) ?></a></h3>
            <p style="font-size:0.84rem;font-weight:600;color:var(--secondary-text);margin-bottom:0.35rem;"><?= e($artigo['autor_cargo']) ?></p>
            <p class="author-box__bio"><?= e($artigo['autor_bio']) ?></p>
          </div>
        </aside>

        <div class="affiliate-disclosure">
          <strong>Transparência Editorial:</strong> Esta página pode conter links de afiliados identificados com <code>rel="nofollow sponsored noopener"</code>. Podemos receber comissão por compras qualificadas, sem custo adicional para você. Preços e disponibilidade devem ser conferidos na loja.
        </div>
      </div>
    </div>
  </main>

<?php require __DIR__ . '/includes/footer.php'; ?>
