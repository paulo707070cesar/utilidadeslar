import type { Artigo, Autor, Categoria, ProdutoReview } from '../types/portal.ts';

export function formatPtMonthYear(isoDate: string): string {
  const meses = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'Dezembro de 2026';
  return `${meses[d.getMonth()] || 'Dezembro'} de ${d.getFullYear()}`;
}

export function formatBrl(value: number): string {
  return `R$ ${Math.round(value).toLocaleString('pt-BR')}`;
}

export function buildArticleJsonLdObject(
  artigo: Artigo,
  categoria: Categoria | undefined,
  autor: Autor | undefined,
  produtos: ProdutoReview[],
  origin: string
): Record<string, unknown> {
  const canonical = `${origin}/${artigo.slug}`;
  const imgUrl = artigo.imagem_destaque_url.startsWith('http')
    ? artigo.imagem_destaque_url
    : `${origin}${artigo.imagem_destaque_url}`;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Article',
      '@id': `${canonical}#article`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
      headline: artigo.titulo_h1,
      description: artigo.meta_description,
      image: {
        '@type': 'ImageObject',
        url: imgUrl,
        width: 1200,
        height: 630,
      },
      datePublished: artigo.data_publicacao,
      dateModified: artigo.data_atualizacao,
      author: {
        '@type': 'Person',
        name: autor?.nome_completo || 'Equipe Editorial CasaFácil',
        jobTitle: autor?.cargo || 'Especialista de Produto',
        url: autor?.linkedin_url || `${origin}/autor/${autor?.slug || ''}`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'CasaFácil Reviews',
        url: origin,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: origin },
        {
          '@type': 'ListItem',
          position: 2,
          name: categoria?.nome || 'Guias',
          item: `${origin}/categoria/${categoria?.slug || 'cozinha'}`,
        },
        { '@type': 'ListItem', position: 3, name: artigo.titulo_h1, item: canonical },
      ],
    },
  ];

  if (produtos.length > 0) {
    graph.push({
      '@type': 'ItemList',
      name: artigo.titulo_h1,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      numberOfItems: produtos.length,
      itemListElement: produtos.map((prod) => ({
        '@type': 'ListItem',
        position: prod.posicao_ranking,
        item: {
          '@type': 'Product',
          name: prod.nome_produto,
          image: prod.imagem_produto_url.startsWith('http')
            ? prod.imagem_produto_url
            : `${origin}${prod.imagem_produto_url}`,
          description: prod.especificacao_principal,
          review: {
            '@type': 'Review',
            reviewRating: {
              '@type': 'Rating',
              ratingValue: prod.nota_avaliacao.toFixed(1),
              bestRating: '10',
              worstRating: '0',
            },
            author: {
              '@type': 'Person',
              name: autor?.nome_completo || 'Marina Vasconcelos',
            },
          },
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: prod.nota_avaliacao.toFixed(1),
            bestRating: '10',
            worstRating: '0',
            ratingCount: 12,
          },
        },
      })),
    });
  }

  if (artigo.faq_json && artigo.faq_json.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: artigo.faq_json.map((f) => ({
        '@type': 'Question',
        name: f.pergunta,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.resposta,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

export function applyDocumentSeo(params: {
  title: string;
  description: string;
  canonicalPath: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  jsonLd?: Record<string, unknown> | null;
}) {
  const origin = window.location.origin;
  document.title = params.title;

  const setMeta = (selector: string, attr: string, content: string) => {
    let el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      if (selector.includes('property=')) {
        const prop = selector.match(/property="([^"]+)"/)?.[1];
        if (prop) el.setAttribute('property', prop);
      } else {
        const name = selector.match(/name="([^"]+)"/)?.[1];
        if (name) el.setAttribute('name', name);
      }
      document.head.appendChild(el);
    }
    el.setAttribute(attr, content);
  };

  setMeta('meta[name="description"]', 'content', params.description);
  setMeta('meta[property="og:title"]', 'content', params.title);
  setMeta('meta[property="og:description"]', 'content', params.description);
  setMeta('meta[property="og:type"]', 'content', params.ogType || 'website');
  if (params.ogImage) {
    const absImg = params.ogImage.startsWith('http') ? params.ogImage : `${origin}${params.ogImage}`;
    setMeta('meta[property="og:image"]', 'content', absImg);
  }

  let canonicalEl = document.querySelector('link[rel="canonical"]');
  if (!canonicalEl) {
    canonicalEl = document.createElement('link');
    canonicalEl.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalEl);
  }
  canonicalEl.setAttribute('href', `${origin}${params.canonicalPath}`);

  const scriptId = 'casafacil-jsonld';
  const existing = document.getElementById(scriptId);
  if (params.jsonLd) {
    const script = existing || document.createElement('script');
    script.id = scriptId;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(params.jsonLd);
    if (!existing) document.head.appendChild(script);
  } else if (existing) {
    existing.remove();
  }
}
