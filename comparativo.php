<?php
/**
 * CasaFácil Reviews — Tabela Comparativa Completa
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/seo_helpers.php';

$pdo = getPDO();
$stmt = $pdo->query(
    "SELECT p.*, a.slug AS artigo_slug
     FROM produtos_review p
     INNER JOIN artigos a ON a.id = p.artigo_id
     WHERE a.slug = 'melhor-air-fryer-2026'
     ORDER BY p.posicao_ranking ASC"
);
$produtos = $stmt->fetchAll();

$seoTitle = 'Tabela Comparativa Completa: Air Fryers 2026 — ' . SITE_NAME;
$seoDescription = 'Compare lado a lado especificações, ruído, capacidade, potência, nota técnica e preços das principais air fryers testadas em 2026.';
$seoCanonical = baseUrl('comparativo');
$activeNav = 'comparativo';

require __DIR__ . '/includes/header.php';
?>

  <main>
    <section class="compare-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="<?= e(baseUrl()) ?>">Início</a>
          <span class="breadcrumb__sep" aria-hidden="true">/</span>
          <a href="<?= e(baseUrl('melhor-air-fryer-2026')) ?>">Review de Air Fryers</a>
          <span class="breadcrumb__sep" aria-hidden="true">/</span>
          <span aria-current="page">Tabela Comparativa Completa</span>
        </nav>

        <div class="compare-hero__top">
          <div class="article-header__badges">
            <span class="badge-teal">Tabela Técnica · <?= count($produtos) ?> Modelos</span>
            <span class="badge-updated">Atualizado em Dezembro de 2026</span>
          </div>
          <h1 class="compare-hero__title">Tabela Comparativa Completa: Melhores Air Fryers de 2026</h1>
          <p class="compare-hero__subtitle">
            Compare lado a lado capacidade real do cesto, potência medida, nível de ruído, tipo de painel, nota técnica e faixa de preço atualizada nos principais varejistas do Brasil.
          </p>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="compare-filters">
          <div class="compare-filters__pills" role="group" aria-label="Filtrar modelos da tabela">
            <button type="button" class="category-pill category-pill--active" data-filter="todos">Todos (<?= count($produtos) ?>)</button>
            <button type="button" class="category-pill" data-filter="familia">Família (5L+)</button>
            <button type="button" class="category-pill" data-filter="compacta">Compactas (até 4L)</button>
            <button type="button" class="category-pill" data-filter="digital">Painel Digital</button>
            <button type="button" class="category-pill" data-filter="economia">Até R$ 400</button>
          </div>
          <span class="compare-count" id="compare-count">Exibindo <?= count($produtos) ?> de <?= count($produtos) ?> modelos testados</span>
        </div>

        <p class="comparison-section__hint">Deslize horizontalmente no celular para comparar todas as colunas técnicas.</p>

        <div class="table-scroll">
          <table class="compare-table compare-table--full" id="compare-table">
            <thead>
              <tr>
                <th>Modelo</th>
                <th>Selo Editorial</th>
                <th>Capacidade</th>
                <th>Potência</th>
                <th>Painel</th>
                <th>Ruído</th>
                <th>Nota</th>
                <th>Preço Médio</th>
                <th>Onde Comprar</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($produtos as $prod):
                $tags = [];
                $cap = (float)str_replace(',', '.', preg_replace('/[^0-9,]/', '', (string)$prod['capacidade_label']));
                $tags[] = $cap >= 5.0 ? 'familia' : 'compacta';
                if (stripos((string)$prod['painel_label'], 'digital') !== false) {
                    $tags[] = 'digital';
                }
                if ((float)$prod['preco_medio'] <= 400) {
                    $tags[] = 'economia';
                }
              ?>
                <tr class="<?= (int)$prod['posicao_ranking'] === 1 ? 'compare-table__row--winner' : '' ?>" data-tags="<?= e(implode(' ', $tags)) ?>">
                  <td>
                    <div class="compare-table__product">
                      <img
                        class="compare-table__thumb"
                        src="<?= e(resolveImageUrl((string)$prod['imagem_produto_url'])) ?>"
                        alt="<?= e($prod['nome_produto']) ?>"
                        width="52"
                        height="52"
                        loading="lazy"
                        decoding="async"
                      >
                      <div>
                        <a href="<?= e(baseUrl($prod['artigo_slug'] . '#produto-' . (int)$prod['posicao_ranking'])) ?>" class="compare-table__name">
                          <?= e($prod['nome_produto']) ?>
                        </a>
                        <span class="compare-table__sub"><?= e($prod['especificacao_principal']) ?></span>
                      </div>
                    </div>
                  </td>
                  <td><span class="compare-table__badge compare-table__badge--top"><?= e($prod['selo_destaque']) ?></span></td>
                  <td><?= e($prod['capacidade_label']) ?></td>
                  <td><?= e($prod['potencia_label']) ?></td>
                  <td><?= e($prod['painel_label']) ?></td>
                  <td><?= e($prod['ruido_label']) ?></td>
                  <td><span class="score-badge <?= (int)$prod['posicao_ranking'] === 1 ? 'score-badge--top' : '' ?>"><?= e(number_format((float)$prod['nota_avaliacao'], 1, '.', '')) ?></span></td>
                  <td class="price-cell">R$ <?= e(number_format((float)$prod['preco_medio'], 0, ',', '.')) ?></td>
                  <td>
                    <div class="compare-actions">
                      <?php if (!empty($prod['link_afiliado_amazon'])): ?>
                        <a href="<?= e($prod['link_afiliado_amazon']) ?>" target="_blank" rel="nofollow sponsored noopener" class="btn-table-cta">Ver na Amazon</a>
                      <?php endif; ?>
                      <?php if (!empty($prod['link_afiliado_mercadolivre'])): ?>
                        <a href="<?= e($prod['link_afiliado_mercadolivre']) ?>" target="_blank" rel="nofollow sponsored noopener" class="btn-table-secondary">Mercado Livre</a>
                      <?php endif; ?>
                    </div>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <div class="compare-criteria">
          <div class="criteria-card">
            <h2 class="criteria-card__title">1. Capacidade Útil Real</h2>
            <p class="criteria-card__text">Medimos quantos gramas de batata cabem em camada única para assar por igual, sem depender apenas da litragem declarada na caixa.</p>
          </div>
          <div class="criteria-card">
            <h2 class="criteria-card__title">2. Ruído e Isolamento Térmico</h2>
            <p class="criteria-card__text">Registramos o nível sonoro a 50 cm de distância com decibelímetro calibrado e a temperatura externa da carcaça após 20 minutos a 200 °C.</p>
          </div>
          <div class="criteria-card">
            <h2 class="criteria-card__title">3. Resistência do Antiaderente</h2>
            <p class="criteria-card__text">Submetemos cada cesto a 60 ciclos completos de preparo e lavagem para verificar sinais de descascamento ou retenção de gordura.</p>
          </div>
        </div>

        <div class="affiliate-disclosure" style="margin-top: 1.5rem;">
          <strong>Transparência Editorial:</strong> Preços médios levantados em Dezembro de 2026 nos principais varejistas brasileiros e sujeitos a variação diária. Ao comprar pelos links acima (marcados com <code>rel="nofollow sponsored noopener"</code>), você apoia nossos testes sem pagar nada a mais por isso. <a href="<?= e(baseUrl('melhor-air-fryer-2026')) ?>" style="text-decoration: underline;">Voltar ao review completo →</a>
        </div>
      </div>
    </section>
  </main>

<?php require __DIR__ . '/includes/footer.php'; ?>
