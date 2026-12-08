<?php
/**
 * CasaFácil Reviews — Geradores de Schema JSON-LD e Helpers de SEO Técnico
 */

declare(strict_types=1);

/**
 * Formata data SQL para ISO 8601 com fuso horário de Brasília (-03:00).
 */
function formatIsoDate(string $datetime): string
{
    $dt = new DateTimeImmutable($datetime, new DateTimeZone('America/Sao_Paulo'));
    return $dt->format(DateTimeInterface::ATOM);
}

/**
 * Formata data SQL para exibição editorial em português ("Dezembro de 2026").
 */
function formatPtMonthYear(string $datetime): string
{
    $meses = [
        1 => 'Janeiro', 2 => 'Fevereiro', 3 => 'Março', 4 => 'Abril',
        5 => 'Maio', 6 => 'Junho', 7 => 'Julho', 8 => 'Agosto',
        9 => 'Setembro', 10 => 'Outubro', 11 => 'Novembro', 12 => 'Dezembro',
    ];
    $dt = new DateTimeImmutable($datetime, new DateTimeZone('America/Sao_Paulo'));
    $mes = $meses[(int)$dt->format('n')] ?? 'Dezembro';
    return $mes . ' de ' . $dt->format('Y');
}

/**
 * Constrói URL absoluta para imagens locais ou externas.
 */
function resolveImageUrl(string $url): string
{
    if (str_starts_with($url, 'http://') || str_starts_with($url, 'https://')) {
        return $url;
    }
    return baseUrl($url);
}

/**
 * Gera o bloco JSON-LD completo para página de Artigo/Review:
 * Article + BreadcrumbList + ItemList + FAQPage.
 *
 * @param array<string, mixed> $artigo
 * @param array<int, array<string, mixed>> $produtos
 * @return string
 */

/** Gera índice clicável e IDs estáveis para os subtítulos do conteúdo editorial. */
function slugifyText(string $value): string
{
    $ascii = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value) ?: $value;
    return strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', $ascii), '-'));
}

function renderArticleWithToc(string $html): array
{
    $items = [];
    $used = [];
    $content = preg_replace_callback('/<(h2|h3)([^>]*)>(.*?)<\\/\\1>/is', function ($m) use (&$items, &$used) {
        $tag = strtolower($m[1]);
        $attrs = $m[2];
        $inner = $m[3];
        $label = trim(html_entity_decode(strip_tags($inner), ENT_QUOTES | ENT_HTML5, 'UTF-8'));
        if ($label === '') return $m[0];
        if (preg_match('/\\bid=["\\']([^"\\']+)["\\']/i', $attrs, $idMatch)) {
            $id = $idMatch[1];
        } else {
            $base = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $label) ?: $label;
            $id = strtolower(trim(preg_replace('/[^a-z0-9]+/i', '-', $base), '-'));
            if ($id === '') $id = 'secao';
            $candidate = $id; $n = 2;
            while (isset($used[$candidate])) $candidate = $id . '-' . $n++;
            $id = $candidate;
            $attrs .= ' id="' . htmlspecialchars($id, ENT_QUOTES, 'UTF-8') . '"';
        }
        $used[$id] = true;
        $items[] = ['id' => $id, 'label' => $label, 'level' => $tag];
        return '<' . $tag . $attrs . '>' . $inner . '</' . $tag . '>';
    }, $html) ?? $html;
    if (count($items) < 2) {
        $items[] = ['id' => 'conteudo-completo', 'label' => 'Conteúdo completo', 'level' => 'h2'];
        $items[] = ['id' => 'perguntas-frequentes', 'label' => 'Perguntas frequentes', 'level' => 'h2'];
    }
    $links = '';
    foreach ($items as $item) {
        $class = $item['level'] === 'h3' ? ' toc-list__item--sub' : '';
        $links .= '<li class="toc-list__item' . $class . '"><a href="#' . htmlspecialchars($item['id'], ENT_QUOTES, 'UTF-8') . '">' . htmlspecialchars($item['label'], ENT_QUOTES, 'UTF-8') . '</a></li>';
    }
    return [$content, '<nav class="article-toc" aria-label="Índice do artigo"><h2 class="article-toc__title">Neste artigo</h2><ol class="toc-list">' . $links . '</ol></nav>'];
}

function buildArticleJsonLd(array $artigo, array $produtos): string
{
    $canonicalUrl = baseUrl($artigo['slug']);
    $imageUrl = resolveImageUrl((string)$artigo['imagem_destaque_url']);
    $graph = [];

    // 1. Schema Article / Review com autor real (Person)
    $graph[] = [
        '@type' => 'Article',
        '@id' => $canonicalUrl . '#article',
        'mainEntityOfPage' => [
            '@type' => 'WebPage',
            '@id' => $canonicalUrl,
        ],
        'headline' => $artigo['titulo_h1'],
        'description' => $artigo['meta_description'],
        'image' => [
            '@type' => 'ImageObject',
            'url' => $imageUrl,
            'width' => 1200,
            'height' => 630,
        ],
        'datePublished' => formatIsoDate((string)$artigo['data_publicacao']),
        'dateModified' => formatIsoDate((string)$artigo['data_atualizacao']),
        'author' => [
            '@type' => 'Person',
            'name' => $artigo['autor_nome'],
            'jobTitle' => $artigo['autor_cargo'],
            'url' => $artigo['autor_linkedin'] ?: baseUrl('autor/' . $artigo['autor_slug']),
        ],
        'publisher' => [
            '@type' => 'Organization',
            'name' => SITE_NAME,
            'url' => baseUrl(),
            'logo' => [
                '@type' => 'ImageObject',
                'url' => baseUrl('assets/images/logo-casafacil.png'),
            ],
        ],
    ];

    // 2. Schema BreadcrumbList
    $graph[] = [
        '@type' => 'BreadcrumbList',
        'itemListElement' => [
            [
                '@type' => 'ListItem',
                'position' => 1,
                'name' => 'Início',
                'item' => baseUrl(),
            ],
            [
                '@type' => 'ListItem',
                'position' => 2,
                'name' => $artigo['categoria_nome'],
                'item' => baseUrl('categoria/' . $artigo['categoria_slug']),
            ],
            [
                '@type' => 'ListItem',
                'position' => 3,
                'name' => $artigo['titulo_h1'],
                'item' => $canonicalUrl,
            ],
        ],
    ];

    // 3. Schema ItemList / Product com AggregateRating
    if (count($produtos) > 0) {
        $items = [];
        foreach ($produtos as $prod) {
            $ratingValue = number_format((float)$prod['nota_avaliacao'], 1, '.', '');
            $items[] = [
                '@type' => 'ListItem',
                'position' => (int)$prod['posicao_ranking'],
                'item' => [
                    '@type' => 'Product',
                    'name' => $prod['nome_produto'],
                    'image' => resolveImageUrl((string)$prod['imagem_produto_url']),
                    'description' => $prod['especificacao_principal'],
                    'review' => [
                        '@type' => 'Review',
                        'reviewRating' => [
                            '@type' => 'Rating',
                            'ratingValue' => $ratingValue,
                            'bestRating' => '10',
                            'worstRating' => '0',
                        ],
                        'author' => [
                            '@type' => 'Person',
                            'name' => $artigo['autor_nome'],
                        ],
                    ],
                    'aggregateRating' => [
                        '@type' => 'AggregateRating',
                        'ratingValue' => $ratingValue,
                        'bestRating' => '10',
                        'worstRating' => '0',
                        'ratingCount' => 12,
                    ],
                ],
            ];
        }

        $graph[] = [
            '@type' => 'ItemList',
            'name' => $artigo['titulo_h1'],
            'itemListOrder' => 'https://schema.org/ItemListOrderAscending',
            'numberOfItems' => count($produtos),
            'itemListElement' => $items,
        ];
    }

    // 4. Schema FAQPage a partir da coluna faq_json
    if (!empty($artigo['faq_json'])) {
        $faqs = json_decode((string)$artigo['faq_json'], true);
        if (is_array($faqs) && count($faqs) > 0) {
            $faqEntities = [];
            foreach ($faqs as $faq) {
                if (!empty($faq['pergunta']) && !empty($faq['resposta'])) {
                    $faqEntities[] = [
                        '@type' => 'Question',
                        'name' => $faq['pergunta'],
                        'acceptedAnswer' => [
                            '@type' => 'Answer',
                            'text' => $faq['resposta'],
                        ],
                    ];
                }
            }
            if (count($faqEntities) > 0) {
                $graph[] = [
                    '@type' => 'FAQPage',
                    'mainEntity' => $faqEntities,
                ];
            }
        }
    }

    $payload = [
        '@context' => 'https://schema.org',
        '@graph' => $graph,
    ];

    return json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) ?: '{}';
}
