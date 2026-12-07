<?php
/**
 * CasaFácil Reviews — Páginas Institucionais (Sobre, Política Editorial, Privacidade, Termos, Contato)
 * Servido via rewrite /pagina/{slug} -> /pagina.php?slug={slug}
 */

declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/seo_helpers.php';

$slug = trim((string)($_GET['slug'] ?? 'sobre'));

$paginas = [
    'sobre' => [
        'titulo' => 'Sobre o CasaFácil Reviews',
        'descricao' => 'Conheça nossa equipe técnica, laboratório independente de testes e missão editorial.',
        'blocos' => [
            [
                'h2' => 'Nossa Missão Editorial',
                'p' => 'O CasaFácil Reviews nasceu para ajudar famílias brasileiras a escolher eletroportáteis, utensílios de cozinha e itens de organização com base em medições objetivas, evitando especificações infladas ou publieditoriais disfarçados.',
            ],
            [
                'h2' => 'Metodologia de Laboratório',
                'p' => 'Medimos ruído a 50 cm com decibelímetro calibrado, verificamos estabilidade térmica com termopar e submetemos cestos antiaderentes a ciclos reais de preparo e lavagem.',
            ],
        ],
    ],
    'politica-editorial' => [
        'titulo' => 'Política Editorial e Independência',
        'descricao' => 'Entenda como separamos nossas avaliações técnicas dos links de marketing de afiliados.',
        'blocos' => [
            [
                'h2' => 'Autonomia nas Avaliações',
                'p' => 'Fabricantes e varejistas não têm acesso antecipado às notas nem podem pagar para alterar posições em nossos rankings.',
            ],
            [
                'h2' => 'Transparência de Afiliados',
                'p' => 'Todos os links comerciais utilizam rel="nofollow sponsored noopener". Recebemos uma comissão por vendas qualificadas sem qualquer custo extra para o leitor.',
            ],
        ],
    ],
    'privacidade' => [
        'titulo' => 'Política de Privacidade (LGPD)',
        'descricao' => 'Informações sobre tratamento de dados, cookies essenciais e links externos em conformidade com a LGPD.',
        'blocos' => [
            [
                'h2' => 'Coleta Mínima de Dados',
                'p' => 'Não exigimos cadastro de visitantes para leitura dos guias. Cookies de sessão são utilizados exclusivamente para autenticação administrativa em /admin.',
            ],
            [
                'h2' => 'Sites Parceiros',
                'p' => 'Ao clicar em ofertas da Amazon, Mercado Livre ou Shopee, você é direcionado ao ambiente oficial de cada loja, sujeito às respectivas políticas de privacidade.',
            ],
        ],
    ],
    'termos' => [
        'titulo' => 'Termos de Uso',
        'descricao' => 'Condições de uso do conteúdo editorial e referências de preços exibidas no portal.',
        'blocos' => [
            [
                'h2' => 'Variação de Preços e Estoque',
                'p' => 'Os valores médios informados nas tabelas comparativas refletem levantamentos periódicos no varejo brasileiro e podem sofrer alterações diárias nas lojas parceiras.',
            ],
        ],
    ],
    'contato' => [
        'titulo' => 'Contato e Redação',
        'descricao' => 'Fale com a equipe do CasaFácil Reviews para sugestões de testes ou correções técnicas.',
        'blocos' => [
            [
                'h2' => 'Canal Direto com a Redação',
                'p' => 'Para sugerir novos modelos de eletroportáteis para nossa bancada de testes ou enviar correções editoriais, escreva para redacao@casafacilreviews.com.br.',
            ],
        ],
    ],
];

if (!isset($paginas[$slug])) {
    http_response_code(404);
    $pagina = $paginas['sobre'];
} else {
    $pagina = $paginas[$slug];
}

$seoTitle = $pagina['titulo'] . ' — ' . SITE_NAME;
$seoDescription = $pagina['descricao'];
$seoCanonical = baseUrl('pagina/' . $slug);
$activeNav = '';

require __DIR__ . '/includes/header.php';
?>

  <main class="article-main">
    <div class="container container--article">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="<?= e(baseUrl()) ?>">Início</a>
        <span class="breadcrumb__sep" aria-hidden="true">/</span>
        <span aria-current="page"><?= e($pagina['titulo']) ?></span>
      </nav>

      <article style="background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-lg);padding:2rem;box-shadow:var(--shadow-card);">
        <h1 class="article-header__title"><?= e($pagina['titulo']) ?></h1>
        <p class="article-header__lead"><?= e($pagina['descricao']) ?></p>

        <div style="display:flex;flex-direction:column;gap:1.5rem;">
          <?php foreach ($pagina['blocos'] as $bloco): ?>
            <section>
              <h2 style="font-size:1.2rem;font-weight:800;margin-bottom:0.45rem;"><?= e($bloco['h2']) ?></h2>
              <p style="color:var(--text-main);line-height:1.7;"><?= e($bloco['p']) ?></p>
            </section>
          <?php endforeach; ?>
        </div>
      </article>
    </div>
  </main>

<?php require __DIR__ . '/includes/footer.php'; ?>
