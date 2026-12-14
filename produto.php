<?php
/** Review individual gerado a partir do cadastro de produtos do artigo pilar. */
declare(strict_types=1);
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/includes/seo_helpers.php';
$pdo = getPDO();
$id = (int)($_GET['id'] ?? 0);
$stmt = $pdo->prepare("SELECT p.*, a.titulo_h1 AS artigo_titulo, a.slug AS artigo_slug, a.meta_description AS artigo_description, a.data_atualizacao, c.nome AS categoria_nome, au.nome_completo AS autor_nome, au.slug AS autor_slug, au.cargo AS autor_cargo, au.bio_curta AS autor_bio, au.foto_url AS autor_foto FROM produtos_review p INNER JOIN artigos a ON a.id=p.artigo_id INNER JOIN categorias c ON c.id=a.categoria_id INNER JOIN autores au ON au.id=a.autor_id WHERE p.id=:id AND a.status='publicado' LIMIT 1");
$stmt->execute(['id'=>$id]);
$produto=$stmt->fetch();
if (!$produto) {
    http_response_code(404);
    $seoTitle='Review não encontrado — ' . SITE_NAME;
    $seoDescription='A análise solicitada não foi encontrada.';
    $seoCanonical=baseUrl();
    require __DIR__ . '/includes/header.php';
    echo '<main class="article-main"><div class="container container--article"><h1>Review não encontrado</h1><p><a href="'.e(baseUrl()).'">Voltar ao início</a></p></div></main>';
    require __DIR__ . '/includes/footer.php';
    exit;
}
$pros=array_filter(array_map('trim',explode("\n",(string)$produto['pros_lista'])));
$contras=array_filter(array_map('trim',explode("\n",(string)$produto['contras_lista'])));
$seoTitle='Review ' . $produto['nome_produto'] . ' — ' . SITE_NAME;
$seoDescription='Análise de ' . $produto['nome_produto'] . ': ficha técnica, pontos positivos, pontos de atenção e onde conferir a oferta.';
$seoCanonical=baseUrl('review/' . $id . '-' . slugifyText((string)$produto['nome_produto']));
$seoOgImage=resolveImageUrl((string)$produto['imagem_produto_url']);
$seoOgType='article';
$seoJsonLd=json_encode(['@context'=>'https://schema.org','@type'=>'Review','name'=>'Review ' . $produto['nome_produto'],'itemReviewed'=>['@type'=>'Product','name'=>$produto['nome_produto'],'image'=>$seoOgImage,'description'=>$produto['especificacao_principal']],'author'=>['@type'=>'Organization','name'=>$produto['autor_nome'],'url'=>baseUrl('autor/'.$produto['autor_slug'])]],JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);
require __DIR__ . '/includes/header.php';
?>
<main class="article-main"><div class="container container--article">
<nav class="breadcrumb" aria-label="Breadcrumb"><a href="<?= e(baseUrl()) ?>">Início</a><span>/</span><a href="<?= e(baseUrl($produto['artigo_slug'])) ?>"><?= e($produto['artigo_titulo']) ?></a><span>/</span><span aria-current="page"><?= e($produto['nome_produto']) ?></span></nav>
<aside class="affiliate-disclosure affiliate-disclosure--top"><strong>Aviso de afiliado:</strong> os links podem direcionar a buscas em lojas. Podemos receber comissão quando houver link de afiliado identificado, sem custo adicional para você. Confirme preço, disponibilidade, versão e especificações diretamente no fabricante ou vendedor.</aside>\n<header class="article-header"><div class="article-header__badges"><span class="badge-teal"><?= e($produto['categoria_nome']) ?></span><span class="badge-updated">Análise editorial</span></div><h1 class="article-header__title">Review: <?= e($produto['nome_produto']) ?></h1><p class="article-header__lead"><?= e($produto['especificacao_principal']) ?></p><p>Parte do guia <a href="<?= e(baseUrl($produto['artigo_slug'])) ?>"><?= e($produto['artigo_titulo']) ?></a>.</p><p>Esta página organiza especificações e informações cadastradas do modelo. Não representa teste prático independente, salvo quando procedimentos e resultados estiverem descritos e documentados.</p></header>
<section class="product-card"><div class="product-card__overview"><div class="product-card__image-box"><img class="product-card__image" src="<?= e(resolveImageUrl((string)$produto['imagem_produto_url'])) ?>" alt="<?= e($produto['nome_produto']) ?>" width="220" height="190"></div><div><span class="rank-badge"><?= e($produto['selo_destaque']) ?></span><h2 class="product-specs__heading">Ficha técnica</h2><ul><?php foreach(['Capacidade'=>'capacidade_label','Potência'=>'potencia_label','Painel'=>'painel_label'] as $label=>$field): if(!empty($produto[$field])): ?><li><?= e($label) ?>: <?= e($produto[$field]) ?></li><?php endif; endforeach; ?></ul></div></div>
<div class="pros-cons-grid"><div class="pros-box"><h2 class="pros-box__heading">Prós</h2><ul class="pros-cons-list"><?php foreach($pros as $item): ?><li><span aria-hidden="true">✓</span><?= e($item) ?></li><?php endforeach; ?></ul></div><div class="cons-box"><h2 class="cons-box__heading">Contras e pontos de atenção</h2><ul class="pros-cons-list"><?php foreach($contras as $item): ?><li><span aria-hidden="true">✕</span><?= e($item) ?></li><?php endforeach; ?></ul></div></div>
<div class="product-ctas"><?php foreach(['link_afiliado_amazon'=>'Amazon','link_afiliado_mercadolivre'=>'Mercado Livre','link_afiliado_shopee'=>'Shopee'] as $field=>$store): if(!empty($produto[$field])): ?><a class="btn-cta btn-cta--ml" href="<?= e($produto[$field]) ?>" target="_blank" rel="nofollow noopener">Pesquisar na <?= e($store) ?></a><?php endif; endforeach; ?></div>
</section>
<aside class="author-box"><?php if (!empty($produto['autor_foto'])): ?><img src="<?= e(resolveImageUrl((string)$produto['autor_foto'])) ?>" alt="<?= e($produto['autor_nome']) ?>" width="68" height="68"><?php endif; ?><div><h2 class="author-box__name"><a href="<?= e(baseUrl('autor/'.$produto['autor_slug'])) ?>"><?= e($produto['autor_nome']) ?></a></h2><p><?= e($produto['autor_cargo']) ?></p><p class="author-box__bio"><?= e($produto['autor_bio']) ?></p></div></aside>
<p class="affiliate-disclosure">Os links comerciais são identificados como afiliados. Preços e disponibilidade devem ser conferidos diretamente na loja parceira.</p>
</div></main>
<?php require __DIR__ . '/includes/footer.php'; ?>
