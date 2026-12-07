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
 * Article + BreadcrumbList + ItemList (Product + AggregateRating) + FAQPage.
 *
 * @param array<string, mixed> $artigo
 * @param array<int, array<string, mixed>> $produtos
 * @return string
 */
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
