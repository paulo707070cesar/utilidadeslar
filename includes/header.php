<?php
/**
 * CasaFácil Reviews — Cabeçalho Semântico, SEO Head Dinâmico e Navbar
 * Variáveis esperadas antes do include:
 *   $seoTitle, $seoDescription, $seoCanonical, $seoOgImage, $seoOgType, $seoJsonLd, $activeNav
 */

declare(strict_types=1);

$seoTitle = $seoTitle ?? SITE_NAME . ' — Guias Independentes de Utilidades do Lar';
$seoDescription = $seoDescription ?? 'Reviews independentes e tabelas comparativas de eletroportáteis, cozinha e organização doméstica.';
$seoCanonical = $seoCanonical ?? baseUrl();
$seoOgImage = $seoOgImage ?? baseUrl('assets/images/og-default.webp');
$seoOgType = $seoOgType ?? 'website';
$activeNav = $activeNav ?? '';

$pdoNav = getPDO();
$navCategorias = $pdoNav->query('SELECT id, nome, slug FROM categorias ORDER BY id ASC LIMIT 4')->fetchAll();
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= e($seoTitle) ?></title>
  <meta name="description" content="<?= e($seoDescription) ?>">
  <link rel="canonical" href="<?= e($seoCanonical) ?>">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">

  <!-- Open Graph (1200x630 para Google Discover e compartilhamento social) -->
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="<?= e(SITE_NAME) ?>">
  <meta property="og:type" content="<?= e($seoOgType) ?>">
  <meta property="og:title" content="<?= e($seoTitle) ?>">
  <meta property="og:description" content="<?= e($seoDescription) ?>">
  <meta property="og:url" content="<?= e($seoCanonical) ?>">
  <meta property="og:image" content="<?= e($seoOgImage) ?>">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">

  <!-- Twitter Cards -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="<?= e($seoTitle) ?>">
  <meta name="twitter:description" content="<?= e($seoDescription) ?>">
  <meta name="twitter:image" content="<?= e($seoOgImage) ?>">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= e(baseUrl('assets/css/style.css')) ?>">

  <?php if (!empty($seoJsonLd)): ?>
  <script type="application/ld+json">
<?= $seoJsonLd ?>
  </script>
  <?php endif; ?>

  <!-- Google Tag Manager -->
  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
  new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
  j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
  'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
  })(window,document,'script','dataLayer','GTM-53LHMWXF');</script>
  <!-- End Google Tag Manager -->

  <!-- Google tag (gtag.js) — Google Analytics 4 -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-53E9Z0VD2N"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-53E9Z0VD2N');
  </script>
</head>
<body>
  <!-- Google Tag Manager (noscript) -->
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-53LHMWXF"
  height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
  <!-- End Google Tag Manager (noscript) -->
  <header class="site-header">
    <div class="container">
      <nav class="navbar" aria-label="Navegação principal">
        <a href="<?= e(baseUrl()) ?>" class="brand-logo">
          <span class="brand-logo__icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 10.5L12 3l9 7.5"></path>
              <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"></path>
              <path d="M9.5 14.5l2 2 3.5-4"></path>
            </svg>
          </span>
          <span>CasaFácil <span class="brand-logo__accent">Reviews</span></span>
        </a>

        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-collapse" aria-label="Abrir menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>

        <div class="nav-collapse" id="nav-collapse">
          <ul class="nav-menu">
            <?php foreach ($navCategorias as $cat): ?>
              <li>
                <a
                  href="<?= e(baseUrl('categoria/' . $cat['slug'])) ?>"
                  class="nav-menu__link <?= $activeNav === $cat['slug'] ? 'nav-menu__link--active' : '' ?>"
                >
                  <?= e($cat['nome']) ?>
                </a>
              </li>
            <?php endforeach; ?>
            <li>
              <a
                href="<?= e(baseUrl('comparativo')) ?>"
                class="nav-menu__link <?= $activeNav === 'comparativo' ? 'nav-menu__link--active' : '' ?>"
              >
                Tabela Comparativa
              </a>
            </li>
          </ul>

          <form class="nav-search" role="search" action="<?= e(baseUrl('comparativo')) ?>" method="get">
            <svg class="nav-search__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <label for="search-compare" class="sr-only">Buscar guias ou modelos</label>
            <input id="search-compare" name="q" class="nav-search__input" type="search" placeholder="Filtrar modelo na tabela...">
          </form>
        </div>
      </nav>
    </div>
  </header>
