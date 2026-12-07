import type { AppView } from '../types/portal.ts';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#1E3A5F] text-[#E2E8F0] py-9 mt-8">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="font-heading font-extrabold text-[1.1rem] text-white mb-1.5">
            CasaFácil Reviews
          </div>
          <p className="text-[0.85rem] text-[#CBD5E1] max-w-[520px] leading-relaxed">
            Jornalismo independente de consumo para utilidades do lar, eletroportáteis e organização doméstica.
            Aviso de afiliados: recebemos comissão por compras qualificadas via links externos sem custo extra para você.
          </p>
        </div>

        <ul className="flex flex-wrap gap-x-5 gap-y-2 list-none">
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'home' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Início
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'artigo', slug: 'melhor-air-fryer-2026' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Review de Air Fryers
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'comparativo' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Tabela Comparativa
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'institucional', slug: 'sobre' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Sobre
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'institucional', slug: 'politica-editorial' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Política Editorial
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'institucional', slug: 'privacidade' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Privacidade
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'institucional', slug: 'termos' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Termos de Uso
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'institucional', slug: 'contato' })}
              className="text-[#E2E8F0] hover:text-white hover:underline text-[0.875rem] font-medium bg-transparent border-0 cursor-pointer"
            >
              Contato
            </button>
          </li>
        </ul>
      </div>
    </footer>
  );
}
