export interface Autor {
  id: number;
  nome_completo: string;
  slug: string;
  cargo: string;
  bio_curta: string;
  foto_url: string;
  linkedin_url: string;
}

export interface Categoria {
  id: number;
  nome: string;
  slug: string;
  descricao_seo: string;
}

export interface FaqItem {
  pergunta: string;
  resposta: string;
}

export interface Artigo {
  id: number;
  titulo_h1: string;
  slug: string;
  meta_title: string;
  meta_description: string;
  resumo_snippet: string;
  conteudo_html: string;
  imagem_destaque_url: string;
  imagem_alt_text: string;
  categoria_id: number;
  autor_id: number;
  data_publicacao: string;
  data_atualizacao: string;
  destaque_home: boolean;
  faq_json: FaqItem[];
  status: 'publicado' | 'rascunho';
}

export interface ProdutoReview {
  id: number;
  artigo_id: number;
  posicao_ranking: number;
  nome_produto: string;
  selo_destaque: string;
  imagem_produto_url: string;
  especificacao_principal: string;
  capacidade_label: string;
  potencia_label: string;
  painel_label: string;
  ruido_label: string;
  preco_medio: number;
  pros_lista: string[];
  contras_lista: string[];
  nota_avaliacao: number;
  link_afiliado_amazon: string;
  link_afiliado_mercadolivre: string;
  link_afiliado_shopee: string;
  tags?: string[];
}

export interface PortalDatabase {
  autores: Autor[];
  categorias: Categoria[];
  artigos: Artigo[];
  produtos_review: ProdutoReview[];
}

export type AppView =
  | { type: 'comparativo' }
  | { type: 'home'; categoriaSlug?: string }
  | { type: 'artigo'; slug: string; anchor?: string }
  | { type: 'institucional'; slug: 'sobre' | 'politica-editorial' | 'privacidade' | 'termos' | 'contato' }
  | { type: 'admin' };
