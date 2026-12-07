import { Check, ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import type { AppView, Artigo, Autor, Categoria, ProdutoReview } from '../types/portal.ts';
import { formatBrl, formatPtMonthYear } from '../utils/seoBuilder.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ArticleViewProps {
  artigo: Artigo;
  categoria?: Categoria;
  autor?: Autor;
  produtos: ProdutoReview[];
  anchor?: string;
  onNavigate: (view: AppView) => void;
}

export function ArticleView({
  artigo,
  categoria,
  autor,
  produtos,
  anchor,
  onNavigate,
}: ArticleViewProps) {
  const sortedProdutos = [...produtos].sort((a, b) => a.posicao_ranking - b.posicao_ranking);

  useEffect(() => {
    if (anchor) {
      const el = document.getElementById(anchor);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [artigo.slug, anchor]);

  return (
    <main className="py-7 sm:py-10">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6">
        {/* Breadcrumb */}
        <nav className="flex items-center flex-wrap gap-1.5 text-[0.85rem] text-[#64748B] mb-5" aria-label="Breadcrumb">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'home' })}
            className="text-[#64748B] hover:text-[#1E3A5F] hover:underline font-medium bg-transparent border-0 cursor-pointer"
          >
            Início
          </button>
          <span className="text-[#94A3B8]" aria-hidden="true">/</span>
          {categoria && (
            <>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'home', categoriaSlug: categoria.slug })}
                className="text-[#64748B] hover:text-[#1E3A5F] hover:underline font-medium bg-transparent border-0 cursor-pointer"
              >
                {categoria.nome}
              </button>
              <span className="text-[#94A3B8]" aria-hidden="true">/</span>
            </>
          )}
          <span className="text-[#1E293B] font-medium" aria-current="page">
            {artigo.titulo_h1}
          </span>
        </nav>

        {/* Cabeçalho do Artigo */}
        <header className="mb-7">
          <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
            {categoria && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#0D9488] text-white font-heading font-bold text-[0.72rem] uppercase tracking-[0.02em]">
                {categoria.nome}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] font-heading font-bold text-[0.78rem]">
              <Check size={14} strokeWidth={2.5} aria-hidden="true" />
              Atualizado em {formatPtMonthYear(artigo.data_atualizacao)}
            </span>
          </div>

          <h1 className="font-heading font-extrabold text-[clamp(1.65rem,3.6vw,2.35rem)] leading-[1.2] text-[#1E3A5F] mb-3.5">
            {artigo.titulo_h1}
          </h1>
          <p className="text-[1.05rem] text-[#64748B] leading-relaxed mb-5">
            {artigo.meta_description}
          </p>

          {autor && (
            <div className="flex items-center gap-3.5 pt-4 border-t border-[#E2E8F0]">
              <ResilientImage
                src={autor.foto_url}
                alt={autor.nome_completo}
                width={44}
                height={44}
                lazy={false}
                className="w-[44px] h-[44px] rounded-full object-cover border-2 border-[#E2E8F0] shrink-0"
              />
              <div className="flex flex-col">
                <span className="font-heading font-bold text-[0.92rem] text-[#1E3A5F]">
                  {autor.nome_completo}
                </span>
                <span className="text-[0.82rem] text-[#64748B]">{autor.cargo}</span>
              </div>
            </div>
          )}
        </header>

        {/* Box de Resposta Direta (Featured Snippet) */}
        <aside
          className="bg-[#F1F5F9] border border-[#E2E8F0] rounded-[12px] p-5 mb-8"
          aria-label="Resposta direta para posição zero"
        >
          <div className="font-heading font-extrabold text-[0.78rem] uppercase tracking-[0.04em] text-[#0F766E] mb-1.5">
            Resposta Direta do Teste
          </div>
          <p className="text-[0.98rem] text-[#1E293B] leading-relaxed font-medium">
            {artigo.resumo_snippet}
          </p>
        </aside>

        {/* Tabela Comparativa Responsiva no Topo */}
        {sortedProdutos.length > 0 && (
          <section className="mb-10" aria-label="Tabela comparativa rápida">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
              <h2 className="text-[1.35rem] font-extrabold text-[#1E3A5F]">
                Comparativo Rápido dos Modelos
              </h2>
              {artigo.slug === 'melhor-air-fryer-2026' && (
                <button
                  type="button"
                  onClick={() => onNavigate({ type: 'comparativo' })}
                  className="text-[0.88rem] font-heading font-bold text-[#0F766E] hover:underline bg-transparent border-0 cursor-pointer"
                >
                  Abrir tabela técnica completa →
                </button>
              )}
            </div>
            <p className="text-[0.82rem] text-[#64748B] mb-3.5">
              Deslize horizontalmente no celular para conferir todas as colunas.
            </p>

            <div className="w-full overflow-x-auto bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <table className="w-full min-w-[640px] border-collapse text-left text-[0.9rem]">
                <thead>
                  <tr className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
                    <th className="py-3.5 px-4 font-heading font-bold text-[0.8rem] uppercase tracking-[0.03em] text-[#1E3A5F]">
                      Posição
                    </th>
                    <th className="py-3.5 px-4 font-heading font-bold text-[0.8rem] uppercase tracking-[0.03em] text-[#1E3A5F]">
                      Produto
                    </th>
                    <th className="py-3.5 px-4 font-heading font-bold text-[0.8rem] uppercase tracking-[0.03em] text-[#1E3A5F]">
                      Destaque
                    </th>
                    <th className="py-3.5 px-4 font-heading font-bold text-[0.8rem] uppercase tracking-[0.03em] text-[#1E3A5F]">
                      Nota
                    </th>
                    <th className="py-3.5 px-4 font-heading font-bold text-[0.8rem] uppercase tracking-[0.03em] text-[#1E3A5F]">
                      Preço Médio
                    </th>
                    <th className="py-3.5 px-4 font-heading font-bold text-[0.8rem] uppercase tracking-[0.03em] text-[#1E3A5F]">
                      Onde Comprar
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProdutos.map((prod) => (
                    <tr
                      key={prod.id}
                      className={`border-b border-[#E2E8F0] last:border-b-0 ${
                        prod.posicao_ranking === 1 ? 'bg-[#F0FDFA]' : 'hover:bg-[#FAFCFF]'
                      }`}
                    >
                      <td className="py-3.5 px-4 font-heading font-extrabold text-[#1E3A5F] tabular-nums">
                        #{prod.posicao_ranking}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <ResilientImage
                            src={prod.imagem_produto_url}
                            alt={prod.nome_produto}
                            width={52}
                            height={52}
                            className="w-[52px] h-[52px] object-contain bg-white border border-[#E2E8F0] rounded-[8px] p-1 shrink-0"
                          />
                          <a
                            href={`#produto-${prod.posicao_ranking}`}
                            className="font-heading font-bold text-[0.94rem] text-[#1E3A5F] hover:text-[#0D9488]"
                          >
                            {prod.nome_produto}
                          </a>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] font-heading font-bold text-[0.75rem] whitespace-nowrap">
                          {prod.selo_destaque}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center justify-center min-w-[48px] px-2 py-1 rounded-[8px] bg-[#EFF6FF] text-[#1E3A5F] font-heading font-extrabold text-[0.88rem] tabular-nums">
                          {prod.nota_avaliacao.toFixed(1)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-heading font-bold text-[#1E3A5F] tabular-nums whitespace-nowrap">
                        {formatBrl(prod.preco_medio)}
                      </td>
                      <td className="py-3.5 px-4">
                        <a
                          href={prod.link_afiliado_amazon || '#'}
                          target="_blank"
                          rel="nofollow sponsored noopener"
                          className="inline-flex items-center justify-center px-3.5 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-heading font-bold text-[0.82rem] rounded-[8px] whitespace-nowrap transition-colors"
                        >
                          Ver Preço
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Cards Detalhados de Produto */}
        {sortedProdutos.length > 0 && (
          <section className="flex flex-col gap-8 mb-11" aria-label="Análises detalhadas por produto">
            {sortedProdutos.map((prod) => {
              const isWinner = prod.posicao_ranking === 1;
              return (
                <article
                  key={prod.id}
                  id={`produto-${prod.posicao_ranking}`}
                  className={`bg-white rounded-[16px] p-6 sm:p-8 border ${
                    isWinner
                      ? 'border-[#0D9488] shadow-[0_8px_20px_-4px_rgba(13,148,136,0.12)]'
                      : 'border-[#E2E8F0] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <span
                      className={`inline-flex items-center px-3.5 py-1.5 rounded-full font-heading font-extrabold text-[0.82rem] text-white ${
                        isWinner ? 'bg-[#0D9488]' : 'bg-[#1E3A5F]'
                      }`}
                    >
                      {prod.selo_destaque}
                    </span>
                    <div className="inline-flex items-baseline gap-1 px-3.5 py-1.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] font-heading">
                      <span className="text-[1.25rem] font-extrabold text-[#1E3A5F] tabular-nums">
                        {prod.nota_avaliacao.toFixed(1)}
                      </span>
                      <span className="text-[0.82rem] font-semibold text-[#64748B]">/ 10</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 items-center mb-6">
                    <div className="flex items-center justify-center bg-white border border-[#E2E8F0] rounded-[12px] p-5 min-h-[210px]">
                      <ResilientImage
                        src={prod.imagem_produto_url}
                        alt={prod.nome_produto}
                        width={200}
                        height={180}
                        className="max-h-[185px] w-auto object-contain"
                      />
                    </div>
                    <div>
                      <h2 className="text-[1.35rem] font-extrabold text-[#1E3A5F] mb-1">
                        {prod.posicao_ranking}. {prod.nome_produto}
                      </h2>
                      <p className="text-[0.9rem] font-semibold text-[#0F766E] mb-3">
                        {prod.especificacao_principal}
                      </p>
                      <div className="flex flex-wrap gap-2 text-[0.82rem] text-[#64748B] font-medium">
                        <span>{prod.capacidade_label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{prod.potencia_label}</span>
                        <span aria-hidden="true">·</span>
                        <span>{prod.painel_label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{prod.ruido_label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-heading font-bold text-[#1E3A5F] tabular-nums">
                          Média {formatBrl(prod.preco_medio)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                    <div className="bg-[#DCFCE7] text-[#166534] rounded-[12px] p-4">
                      <h3 className="font-heading font-extrabold text-[0.85rem] uppercase tracking-[0.03em] text-[#166534] mb-2.5">
                        Pontos Positivos
                      </h3>
                      <ul className="flex flex-col gap-2 text-[0.9rem] font-medium list-none">
                        {prod.pros_lista.map((pro, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-extrabold shrink-0">+</span>
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-[#FEE2E2] text-[#991B1B] rounded-[12px] p-4">
                      <h3 className="font-heading font-extrabold text-[0.85rem] uppercase tracking-[0.03em] text-[#991B1B] mb-2.5">
                        Pontos de Atenção
                      </h3>
                      <ul className="flex flex-col gap-2 text-[0.9rem] font-medium list-none">
                        {prod.contras_lista.map((con, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="font-extrabold shrink-0">−</span>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {prod.link_afiliado_amazon && (
                      <a
                        href={prod.link_afiliado_amazon}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-[12px] bg-[#F97316] hover:bg-[#EA580C] text-white font-heading font-bold text-[0.95rem] shadow-[0_4px_10px_rgba(0,0,0,0.08)] transition-all"
                      >
                        <span>Ver menor preço na Amazon</span>
                        <ExternalLink size={16} />
                      </a>
                    )}
                    {prod.link_afiliado_mercadolivre && (
                      <a
                        href={prod.link_afiliado_mercadolivre}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-[12px] bg-[#FEF9C3] hover:bg-[#FEF08A] border border-[#FDE047] text-[#1E3A5F] font-heading font-bold text-[0.95rem] shadow-[0_2px_6px_rgba(0,0,0,0.04)] transition-all"
                      >
                        <span>Conferir no Mercado Livre</span>
                        <ExternalLink size={16} />
                      </a>
                    )}
                    {prod.link_afiliado_shopee && (
                      <a
                        href={prod.link_afiliado_shopee}
                        target="_blank"
                        rel="nofollow sponsored noopener"
                        className="inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-[12px] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-[#1E3A5F] font-heading font-bold text-[0.92rem] transition-all"
                      >
                        <span>Shopee</span>
                        <ExternalLink size={15} />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Conteúdo Editorial em HTML */}
        <section className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-8 mb-10 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div
            className="space-y-4 text-[#1E293B] text-[0.98rem] leading-relaxed [&_h2]:text-[1.35rem] [&_h2]:font-extrabold [&_h2]:text-[#1E3A5F] [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:text-[1.15rem] [&_h3]:font-bold [&_h3]:text-[#1E3A5F] [&_h3]:mt-5 [&_h3]:mb-2"
            dangerouslySetInnerHTML={{ __html: artigo.conteudo_html }}
          />
        </section>

        {/* Accordion de FAQ */}
        {artigo.faq_json && artigo.faq_json.length > 0 && (
          <section className="mb-10" aria-label="Perguntas Frequentes">
            <h2 className="text-[1.4rem] font-extrabold text-[#1E3A5F] mb-4">
              Perguntas Frequentes
            </h2>
            <div className="flex flex-col gap-3">
              {artigo.faq_json.map((faq, index) => (
                <details
                  key={index}
                  className="group bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] overflow-hidden"
                >
                  <summary className="flex items-center justify-between gap-4 py-4 px-5 font-heading font-bold text-[0.98rem] text-[#1E3A5F] cursor-pointer list-none group-open:border-b group-open:border-[#E2E8F0] group-open:bg-[#FAFCFF]">
                    <span>{faq.pergunta}</span>
                    <span className="text-[1.3rem] font-bold text-[#0D9488] leading-none shrink-0 group-open:hidden">
                      +
                    </span>
                    <span className="text-[1.3rem] font-bold text-[#0D9488] leading-none shrink-0 hidden group-open:inline">
                      −
                    </span>
                  </summary>
                  <div className="py-4 px-5 text-[0.94rem] text-[#1E293B] leading-relaxed">
                    {faq.resposta}
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Box do Autor (E-E-A-T) e Aviso de Afiliado */}
        <div className="flex flex-col gap-5">
          {autor && (
            <aside className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <ResilientImage
                src={autor.foto_url}
                alt={autor.nome_completo}
                width={68}
                height={68}
                className="w-[68px] h-[68px] rounded-full object-cover border-2 border-[#E2E8F0] shrink-0"
              />
              <div>
                <h3 className="font-heading font-extrabold text-[1.05rem] text-[#1E3A5F] mb-0.5">
                  {autor.nome_completo}
                </h3>
                <p className="text-[0.82rem] font-semibold text-[#0F766E] mb-1.5">
                  {autor.cargo}
                </p>
                <p className="text-[0.9rem] text-[#64748B] leading-relaxed">{autor.bio_curta}</p>
              </div>
            </aside>
          )}

          <div className="bg-[#F1F5F9] border border-[#E2E8F0] rounded-[12px] p-4 sm:p-5 text-[0.84rem] text-[#64748B] leading-relaxed">
            <strong className="text-[#1E3A5F]">Transparência Editorial:</strong> Todos os links externos de compra neste review utilizam marcação{' '}
            <code className="text-[#1E3A5F]">rel=&quot;nofollow sponsored noopener&quot;</code>. Ao comprar por eles, você financia novos testes independentes sem custo adicional.
          </div>
        </div>
      </div>
    </main>
  );
}
