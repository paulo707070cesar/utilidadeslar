import { ArrowLeft } from 'lucide-react';
import type { AppView } from '../types/portal.ts';

interface InstitutionalViewProps {
  slug: 'sobre' | 'politica-editorial' | 'privacidade' | 'termos' | 'contato';
  onNavigate: (view: AppView) => void;
}

const PAGES: Record<
  InstitutionalViewProps['slug'],
  { title: string; lead: string; sections: { heading: string; body: string }[] }
> = {
  sobre: {
    title: 'Sobre o CasaFácil Reviews',
    lead: 'Jornalismo técnico e independente voltado para utilidades domésticas, eletroportáteis e organização residencial no Brasil.',
    sections: [
      {
        heading: 'Nossa Missão',
        body: 'Ajudar famílias brasileiras a comprar eletroportáteis e utensílios domésticos sem cair em especificações infladas ou anúncios patrocinados disfarçados de análise.',
      },
      {
        heading: 'Laboratório de Testes',
        body: 'Nossa equipe avalia capacidade útil real, emissão sonora em decibéis a 50 cm, consumo elétrico e durabilidade de revestimentos antiaderentes após dezenas de ciclos de lavagem.',
      },
    ],
  },
  'politica-editorial': {
    title: 'Política Editorial e Transparência',
    lead: 'Como garantimos independência absoluta entre nossa redação técnica e as parcerias de afiliados.',
    sections: [
      {
        heading: 'Independência nas Notas',
        body: 'Nenhuma fabricante ou loja parceira tem acesso às notas antes da publicação, nem pode pagar para alterar sua posição nos rankings do portal.',
      },
      {
        heading: 'Monetização via Afiliados',
        body: 'Links externos marcados com rel="nofollow sponsored noopener" direcionam para varejistas como Amazon, Mercado Livre e Shopee. Recebemos uma pequena comissão apenas quando há compra qualificada, sem acréscimo ao consumidor.',
      },
    ],
  },
  privacidade: {
    title: 'Política de Privacidade (LGPD)',
    lead: 'Tratamento transparente de dados conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
    sections: [
      {
        heading: 'Coleta Mínima de Dados',
        body: 'Visitantes do portal editorial não precisam criar cadastro. Cookies estritamente necessários são utilizados apenas para autenticação de editores no painel administrativo.',
      },
      {
        heading: 'Links de Terceiros',
        body: 'Ao clicar em ofertas de Amazon, Mercado Livre ou Shopee, você passa a interagir diretamente com os ambientes e políticas de privacidade dos respectivos varejistas.',
      },
    ],
  },
  termos: {
    title: 'Termos de Uso',
    lead: 'Condições para consulta de guias, comparativos técnicos e referências de preço.',
    sections: [
      {
        heading: 'Preços e Disponibilidade',
        body: 'Os preços médios exibidos em nossas tabelas comparativas refletem levantamentos periódicos no varejo nacional e podem variar diariamente conforme estoque e promoções.',
      },
    ],
  },
  contato: {
    title: 'Contato e Redação',
    lead: 'Canal direto para leitores, sugestões de novos testes e correções técnicas.',
    sections: [
      {
        heading: 'Redação Técnica',
        body: 'Para sugerir produtos para nosso próximo comparativo de laboratório ou reportar atualizações de modelos no mercado brasileiro, escreva para redacao@casafacilreviews.com.br.',
      },
    ],
  },
};

export function InstitutionalView({ slug, onNavigate }: InstitutionalViewProps) {
  const page = PAGES[slug];

  return (
    <main className="py-10">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate({ type: 'home' })}
          className="inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-[#64748B] hover:text-[#1E3A5F] mb-6 bg-transparent border-0 cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Voltar para a página inicial</span>
        </button>

        <article className="bg-white border border-[#E2E8F0] rounded-[16px] p-6 sm:p-10 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <h1 className="text-[1.75rem] sm:text-[2.15rem] font-extrabold text-[#1E3A5F] mb-3">
            {page.title}
          </h1>
          <p className="text-[1.02rem] text-[#64748B] mb-8 pb-6 border-b border-[#E2E8F0]">
            {page.lead}
          </p>

          <div className="space-y-6">
            {page.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-[1.15rem] font-bold text-[#1E3A5F] mb-2">{sec.heading}</h2>
                <p className="text-[0.97rem] text-[#1E293B] leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>
        </article>
      </div>
    </main>
  );
}
