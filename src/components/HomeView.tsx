import { ArrowRight, Award, FlaskConical, ShieldCheck } from 'lucide-react';
import type { AppView, Artigo, Autor, Categoria } from '../types/portal.ts';
import { formatPtMonthYear } from '../utils/seoBuilder.ts';
import { ResilientImage } from './ResilientImage.tsx';

interface HomeViewProps {
  artigos: Artigo[];
  categorias: Categoria[];
  autores: Autor[];
  activeCategoriaSlug?: string;
  onNavigate: (view: AppView) => void;
}

export function HomeView({
  artigos,
  categorias,
  autores,
  activeCategoriaSlug,
  onNavigate,
}: HomeViewProps) {
  const categoriaAtual = categorias.find((c) => c.slug === activeCategoriaSlug);
  const published = artigos.filter((a) => a.status === 'publicado');
  const filteredArtigos = categoriaAtual
    ? published.filter((a) => a.categoria_id === categoriaAtual.id)
    : published;

  return (
    <main>
      {/* Hero Section Editorial */}
      <section className="bg-white border-b border-[#E2E8F0] py-10 sm:py-12">
        <div className="max-w-[820px] mx-auto px-4 sm:px-6 text-center">
          <p className="font-heading font-bold text-[0.8rem] uppercase tracking-[0.04em] text-[#0F766E] mb-3">
            Testes Independentes · Utilidades do Lar &amp; Eletroportáteis 2026
          </p>

          <h1 className="font-heading font-extrabold text-[clamp(1.75rem,4vw,2.65rem)] leading-[1.18] text-[#1E3A5F] mb-3.5">
            {categoriaAtual
              ? `Melhores Guias de ${categoriaAtual.nome} em 2026`
              : 'Guias Independentes de Utilidades do Lar e Eletroportáteis'}
          </h1>

          <p className="text-[clamp(1rem,1.8vw,1.12rem)] text-[#64748B] max-w-[640px] mx-auto mb-7 leading-relaxed">
            {categoriaAtual
              ? categoriaAtual.descricao_seo
              : 'Avaliamos air fryers, robôs aspiradores e organizadores em bancada real, medindo ruído em decibéis, capacidade útil e durabilidade antes de recomendar.'}
          </p>

          <div className="flex flex-wrap justify-center gap-2.5" role="group" aria-label="Filtrar guias por categoria">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'home' })}
              className={`px-4 py-2 rounded-full font-heading font-semibold text-[0.875rem] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !categoriaAtual
                  ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B] hover:bg-[#1E3A5F] hover:border-[#1E3A5F] hover:text-white'
              }`}
            >
              Todas as Categorias
            </button>
            {categorias.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate({ type: 'home', categoriaSlug: cat.slug })}
                className={`px-4 py-2 rounded-full font-heading font-semibold text-[0.875rem] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoriaAtual?.id === cat.id
                    ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#1E293B] hover:bg-[#1E3A5F] hover:border-[#1E3A5F] hover:text-white'
                }`}
              >
                {cat.nome}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onNavigate({ type: 'comparativo' })}
              className="px-4 py-2 rounded-full font-heading font-semibold text-[0.875rem] bg-[#CCFBF1] border border-[#0D9488]/30 text-[#0F766E] hover:bg-[#0D9488] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tabela Comparativa Air Fryers
            </button>
          </div>
        </div>
      </section>

      {/* Guias de Referência por Categoria */}
      <section className="py-11" id="guias">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="mb-7">
            <h2 className="text-[clamp(1.35rem,2.5vw,1.75rem)] font-extrabold text-[#1E3A5F] mb-1.5">
              Guias de Referência por Categoria
            </h2>
            <p className="text-[0.95rem] text-[#64748B]">
              Comparativos técnicos com tabelas completas, medições de laboratório e links auditados.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArtigos.map((artigo) => {
              const cat = categorias.find((c) => c.id === artigo.categoria_id);
              const autor = autores.find((a) => a.id === artigo.autor_id);

              return (
                <article
                  key={artigo.id}
                  onClick={() => onNavigate({ type: 'artigo', slug: artigo.slug })}
                  className="group flex flex-col bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] overflow-hidden cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_18px_-3px_rgba(30,58,95,0.08)]"
                >
                  <div className="aspect-video overflow-hidden bg-[#F1F5F9]">
                    <ResilientImage
                      src={artigo.imagem_destaque_url}
                      alt={artigo.imagem_alt_text}
                      width={640}
                      height={360}
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>

                  <div className="flex flex-col flex-1 p-5 gap-2.5">
                    <div className="flex items-center gap-2 text-[0.8rem] text-[#64748B] font-medium">
                      <span className="text-[#0F766E] font-bold">{cat?.nome || 'Guia'}</span>
                      <span aria-hidden="true">·</span>
                      <span>Atualizado em {formatPtMonthYear(artigo.data_atualizacao)}</span>
                    </div>

                    <h3 className="text-[1.125rem] font-bold leading-snug text-[#1E3A5F] group-hover:text-[#0D9488] transition-colors">
                      {artigo.titulo_h1}
                    </h3>

                    <p className="text-[0.92rem] text-[#64748B] leading-relaxed flex-1 line-clamp-3">
                      {artigo.resumo_snippet}
                    </p>

                    <div className="flex items-center justify-between pt-3 mt-1 border-t border-[#E2E8F0] font-heading text-[0.85rem] font-bold text-[#1E3A5F]">
                      <span className="text-[#64748B] font-semibold">
                        Por {autor?.nome_completo || 'Redação'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#0F766E]">
                        <span>Ler review</span>
                        <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Transparência Editorial E-E-A-T */}
      <section className="bg-white border-t border-b border-[#E2E8F0] py-12" id="metodologia">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-[680px] mx-auto mb-8">
            <h2 className="text-[clamp(1.35rem,2.5vw,1.75rem)] font-extrabold text-[#1E3A5F] mb-2">
              Transparência Editorial e Metodologia de Testes
            </h2>
            <p className="text-[0.95rem] text-[#64748B]">
              Nossa equipe editorial atua com independência total da área comercial. Nenhuma marca revisa ou aprova nossas notas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] p-6 flex flex-col gap-3">
              <div className="w-[44px] h-[44px] rounded-[8px] bg-[#CCFBF1] text-[#0D9488] inline-flex items-center justify-center">
                <FlaskConical size={22} />
              </div>
              <h3 className="text-[1.05rem] font-bold text-[#1E3A5F]">
                Medição Técnica Padronizada
              </h3>
              <p className="text-[0.92rem] text-[#64748B] leading-relaxed">
                Aferimos ruído a 50 cm com decibelímetro calibrado, estabilidade térmica com termopar e capacidade real em camada única.
              </p>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] p-6 flex flex-col gap-3">
              <div className="w-[44px] h-[44px] rounded-[8px] bg-[#CCFBF1] text-[#0D9488] inline-flex items-center justify-center">
                <Award size={22} />
              </div>
              <h3 className="text-[1.05rem] font-bold text-[#1E3A5F]">
                Ciclos Reais de Durabilidade
              </h3>
              <p className="text-[0.92rem] text-[#64748B] leading-relaxed">
                Testamos antiaderentes, travas e vedações ao longo de dezenas de ciclos de preparo e lavagem para identificar desgastes precoces.
              </p>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[12px] p-6 flex flex-col gap-3">
              <div className="w-[44px] h-[44px] rounded-[8px] bg-[#CCFBF1] text-[#0D9488] inline-flex items-center justify-center">
                <ShieldCheck size={22} />
              </div>
              <h3 className="text-[1.05rem] font-bold text-[#1E3A5F]">
                Separação Editorial e Afiliados
              </h3>
              <p className="text-[0.92rem] text-[#64748B] leading-relaxed">
                Recebemos comissão apenas quando você compra através de nossos links para varejistas confiáveis, sem qualquer acréscimo no valor pago.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
