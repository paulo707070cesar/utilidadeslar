import { ArrowUpDown, Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AppView, ProdutoReview } from '../types/portal.ts';
import { formatBrl } from '../utils/seoBuilder.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface ComparisonTableViewProps {
  produtos: ProdutoReview[];
  searchQuery: string;
  onNavigate: (view: AppView) => void;
}

type FilterKey = 'todos' | 'familia' | 'compacta' | 'digital' | 'economia';
type SortKey = 'ranking' | 'nota' | 'preco' | 'capacidade' | 'ruido';

function parseNumeric(val: string): number {
  const num = parseFloat(val.replace(',', '.').replace(/[^\d.]/g, ''));
  return Number.isNaN(num) ? 0 : num;
}

function getBadgeStyle(selo: string): string {
  const lower = selo.toLowerCase();
  if (lower.includes('#1') || lower.includes('melhor geral')) {
    return 'bg-[#CCFBF1] text-[#0F766E]';
  }
  if (lower.includes('custo') || lower.includes('5l')) {
    return 'bg-[#EFF6FF] text-[#1E3A5F]';
  }
  return 'bg-[#F1F5F9] text-[#1E293B]';
}

function computeProductTags(p: ProdutoReview): string[] {
  if (p.tags && p.tags.length > 0) return p.tags;
  const tags: string[] = [];
  const cap = parseNumeric(p.capacidade_label);
  tags.push(cap >= 5 ? 'familia' : 'compacta');
  if (p.painel_label.toLowerCase().includes('digital')) tags.push('digital');
  if (p.preco_medio <= 400) tags.push('economia');
  return tags;
}

export function ComparisonTableView({
  produtos,
  searchQuery,
  onNavigate,
}: ComparisonTableViewProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('todos');
  const [sortBy, setSortBy] = useState<SortKey>('ranking');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const airFryers = useMemo(
    () =>
      produtos
        .filter((p) => p.artigo_id === 1)
        .sort((a, b) => a.posicao_ranking - b.posicao_ranking),
    [produtos]
  );

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = airFryers.filter((p) => {
      const tags = computeProductTags(p);
      const matchTag = activeFilter === 'todos' || tags.includes(activeFilter);
      const haystack = `${p.nome_produto} ${p.selo_destaque} ${p.especificacao_principal} ${p.painel_label}`.toLowerCase();
      const matchQuery = !q || haystack.includes(q);
      return matchTag && matchQuery;
    });

    return [...list].sort((a, b) => {
      let diff = 0;
      switch (sortBy) {
        case 'nota':
          diff = a.nota_avaliacao - b.nota_avaliacao;
          break;
        case 'preco':
          diff = a.preco_medio - b.preco_medio;
          break;
        case 'capacidade':
          diff = parseNumeric(a.capacidade_label) - parseNumeric(b.capacidade_label);
          break;
        case 'ruido':
          diff = parseNumeric(a.ruido_label) - parseNumeric(b.ruido_label);
          break;
        default:
          diff = a.posicao_ranking - b.posicao_ranking;
      }
      return sortAsc ? diff : -diff;
    });
  }, [airFryers, activeFilter, searchQuery, sortBy, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortAsc(key === 'preco' || key === 'ruido' || key === 'ranking');
    }
  };

  const filterButtons: { key: FilterKey; label: string }[] = [
    { key: 'todos', label: `Todos (${airFryers.length})` },
    { key: 'familia', label: 'Família (5L+)' },
    { key: 'compacta', label: 'Compactas (até 4L)' },
    { key: 'digital', label: 'Painel Digital' },
    { key: 'economia', label: 'Até R$ 400' },
  ];

  return (
    <main>
      {/* Cabeçalho da Tabela Comparativa */}
      <section className="bg-white border-b border-[#E2E8F0] py-8 sm:py-9">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <nav className="flex items-center flex-wrap gap-1.5 text-[0.85rem] text-[#64748B] mb-5" aria-label="Breadcrumb">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'home' })}
              className="text-[#64748B] hover:text-[#1E3A5F] hover:underline font-medium bg-transparent border-0 cursor-pointer"
            >
              Início
            </button>
            <span className="text-[#94A3B8]" aria-hidden="true">/</span>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'artigo', slug: 'melhor-air-fryer-2026' })}
              className="text-[#64748B] hover:text-[#1E3A5F] hover:underline font-medium bg-transparent border-0 cursor-pointer"
            >
              Review de Air Fryers
            </button>
            <span className="text-[#94A3B8]" aria-hidden="true">/</span>
            <span className="text-[#1E293B] font-medium" aria-current="page">
              Tabela Comparativa Completa
            </span>
          </nav>

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0D9488] text-white font-heading font-bold text-[0.72rem] tracking-[0.02em] uppercase">
                Tabela Técnica · {airFryers.length} Modelos
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] font-heading font-bold text-[0.78rem]">
                <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                Atualizado em Dezembro de 2026
              </span>
            </div>

            <h1 className="font-heading font-extrabold text-[clamp(1.55rem,3.2vw,2.15rem)] leading-[1.22] text-[#1E3A5F]">
              Tabela Comparativa Completa: Melhores Air Fryers de 2026
            </h1>
            <p className="text-[#64748B] text-[0.98rem] max-w-[720px] leading-relaxed">
              Compare lado a lado capacidade real do cesto, potência medida, nível de ruído, tipo de painel, nota técnica e faixa de preço atualizada nos principais varejistas do Brasil.
            </p>
          </div>
        </div>
      </section>

      {/* Filtros e Tabela Completa */}
      <section className="py-10">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar modelos da tabela">
              {filterButtons.map((btn) => {
                const isActive = activeFilter === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setActiveFilter(btn.key)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full font-heading font-semibold text-[0.875rem] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B] hover:bg-[#1E3A5F] hover:border-[#1E3A5F] hover:text-white'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
            <span className="text-[0.85rem] font-semibold text-[#64748B] tabular-nums" id="compare-count">
              Exibindo {filteredAndSorted.length} de {airFryers.length} modelos testados
            </span>
          </div>

          <p className="text-[0.82rem] text-[#64748B] mb-3.5">
            Deslize horizontalmente no celular para comparar todas as colunas técnicas. Clique nos cabeçalhos com ícone para ordenar.
          </p>

          <div className="w-full overflow-x-auto bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
            <table className="w-full min-w-[960px] border-collapse text-left text-[0.9rem]" id="compare-table">
              <thead>
                <tr className="bg-[#F1F5F9] border-b border-[#E2E8F0]">
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    Modelo
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    Selo Editorial
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('capacidade')}
                      className="inline-flex items-center gap-1 font-heading font-bold uppercase text-[0.82rem] text-[#1E3A5F] bg-transparent border-0 cursor-pointer"
                    >
                      <span>Capacidade</span>
                      <ArrowUpDown size={13} className="opacity-60" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    Potência
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    Painel
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('ruido')}
                      className="inline-flex items-center gap-1 font-heading font-bold uppercase text-[0.82rem] text-[#1E3A5F] bg-transparent border-0 cursor-pointer"
                    >
                      <span>Ruído</span>
                      <ArrowUpDown size={13} className="opacity-60" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('nota')}
                      className="inline-flex items-center gap-1 font-heading font-bold uppercase text-[0.82rem] text-[#1E3A5F] bg-transparent border-0 cursor-pointer"
                    >
                      <span>Nota</span>
                      <ArrowUpDown size={13} className="opacity-60" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSort('preco')}
                      className="inline-flex items-center gap-1 font-heading font-bold uppercase text-[0.82rem] text-[#1E3A5F] bg-transparent border-0 cursor-pointer"
                    >
                      <span>Preço Médio</span>
                      <ArrowUpDown size={13} className="opacity-60" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 font-heading font-bold text-[0.82rem] uppercase tracking-[0.03em] text-[#1E3A5F] whitespace-nowrap">
                    Onde Comprar
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSorted.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 px-4 text-center text-[#64748B]">
                      Nenhum modelo encontrado para o filtro atual.{' '}
                      <button
                        type="button"
                        onClick={() => setActiveFilter('todos')}
                        className="text-[#0F766E] font-semibold underline bg-transparent border-0 cursor-pointer"
                      >
                        Exibir todos os modelos
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredAndSorted.map((prod) => {
                    const isWinner = prod.posicao_ranking === 1;
                    return (
                      <tr
                        key={prod.id}
                        className={`border-b border-[#E2E8F0] last:border-b-0 transition-colors ${
                          isWinner
                            ? 'bg-[#F0FDFA] hover:bg-[#CCFBF1]/60'
                            : 'hover:bg-[#FAFCFF]'
                        }`}
                      >
                        <td className="py-3.5 px-4 align-middle">
                          <div className="flex items-center gap-3">
                            <ResilientImage
                              src={prod.imagem_produto_url}
                              alt={prod.nome_produto}
                              width={52}
                              height={52}
                              lazy={false}
                              className="w-[52px] h-[52px] object-contain bg-white border border-[#E2E8F0] rounded-[8px] p-1 shrink-0"
                            />
                            <div>
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigate({
                                    type: 'artigo',
                                    slug: 'melhor-air-fryer-2026',
                                    anchor: `produto-${prod.posicao_ranking}`,
                                  })
                                }
                                className="text-left font-heading font-bold text-[0.94rem] text-[#1E3A5F] hover:text-[#0D9488] bg-transparent border-0 cursor-pointer p-0"
                              >
                                {prod.nome_produto}
                              </button>
                              <span className="block text-[0.78rem] text-[#64748B] font-medium mt-0.5">
                                {prod.especificacao_principal}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-middle">
                          <span
                            className={`inline-block px-2.5 py-1 rounded-full font-heading font-bold text-[0.75rem] whitespace-nowrap ${getBadgeStyle(
                              prod.selo_destaque
                            )}`}
                          >
                            {prod.selo_destaque}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 align-middle tabular-nums whitespace-nowrap">
                          {prod.capacidade_label}
                        </td>
                        <td className="py-3.5 px-4 align-middle tabular-nums whitespace-nowrap">
                          {prod.potencia_label}
                        </td>
                        <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                          {prod.painel_label}
                        </td>
                        <td className="py-3.5 px-4 align-middle tabular-nums whitespace-nowrap">
                          {prod.ruido_label}
                        </td>
                        <td className="py-3.5 px-4 align-middle">
                          <span
                            className={`inline-flex items-center justify-center min-w-[52px] px-2.5 py-1 rounded-[8px] font-heading font-extrabold text-[0.88rem] tabular-nums ${
                              isWinner
                                ? 'bg-[#CCFBF1] text-[#0F766E]'
                                : 'bg-[#EFF6FF] text-[#1E3A5F]'
                            }`}
                          >
                            {prod.nota_avaliacao.toFixed(1)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 align-middle font-heading font-bold text-[#1E3A5F] whitespace-nowrap tabular-nums">
                          {formatBrl(prod.preco_medio)}
                        </td>
                        <td className="py-3.5 px-4 align-middle">
                          <div className="flex flex-col gap-1.5">
                            <a
                              href={prod.link_afiliado_amazon || '#'}
                              target="_blank"
                              rel="nofollow sponsored noopener"
                              className="inline-flex items-center justify-center px-3.5 py-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-heading font-bold text-[0.82rem] rounded-[8px] whitespace-nowrap transition-colors"
                            >
                              Ver na Amazon
                            </a>
                            <a
                              href={prod.link_afiliado_mercadolivre || '#'}
                              target="_blank"
                              rel="nofollow sponsored noopener"
                              className="inline-flex items-center justify-center px-3 py-1.5 bg-[#FEF9C3] hover:bg-[#FEF08A] border border-[#FDE047] text-[#1E3A5F] font-heading font-bold text-[0.78rem] rounded-[8px] whitespace-nowrap transition-colors"
                            >
                              Mercado Livre
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Critérios Técnicos do Comparativo */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <h2 className="text-[0.95rem] font-bold text-[#1E3A5F] mb-1.5">
                1. Capacidade Útil Real
              </h2>
              <p className="text-[0.88rem] text-[#64748B] leading-relaxed">
                Medimos quantos gramas de batata cabem em camada única para assar por igual, sem depender apenas da litragem declarada na caixa.
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <h2 className="text-[0.95rem] font-bold text-[#1E3A5F] mb-1.5">
                2. Ruído e Isolamento Térmico
              </h2>
              <p className="text-[0.88rem] text-[#64748B] leading-relaxed">
                Registramos o nível sonoro a 50 cm de distância com decibelímetro calibrado e a temperatura externa da carcaça após 20 minutos a 200 °C.
              </p>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <h2 className="text-[0.95rem] font-bold text-[#1E3A5F] mb-1.5">
                3. Resistência do Antiaderente
              </h2>
              <p className="text-[0.88rem] text-[#64748B] leading-relaxed">
                Submetemos cada cesto a 60 ciclos completos de preparo e lavagem para verificar sinais de descascamento ou retenção de gordura.
              </p>
            </div>
          </div>

          <div className="bg-[#F1F5F9] border border-[#E2E8F0] rounded-[12px] p-4 sm:p-5 text-[0.84rem] text-[#64748B] leading-relaxed mt-6">
            <strong className="text-[#1E3A5F]">Transparência Editorial:</strong> Preços médios levantados em Dezembro de 2026 nos principais varejistas brasileiros e sujeitos a variação diária. Ao comprar pelos links acima (marcados com{' '}
            <code className="text-[#1E3A5F]">rel=&quot;nofollow sponsored noopener&quot;</code>), você apoia nossos testes sem pagar nada a mais por isso.{' '}
            <button
              type="button"
              onClick={() => onNavigate({ type: 'artigo', slug: 'melhor-air-fryer-2026' })}
              className="text-[#1E3A5F] font-semibold underline bg-transparent border-0 cursor-pointer"
            >
              Voltar ao review completo →
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
