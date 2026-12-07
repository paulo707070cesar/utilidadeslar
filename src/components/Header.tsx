import { Menu, Search, ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';
import type { AppView, Categoria } from '../types/portal.ts';

interface HeaderProps {
  categorias: Categoria[];
  currentView: AppView;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (view: AppView) => void;
}

export function Header({
  categorias,
  currentView,
  searchQuery,
  onSearchChange,
  onNavigate,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  const isCatActive = (slug: string) =>
    (currentView.type === 'home' && currentView.categoriaSlug === slug) ||
    (currentView.type === 'comparativo' && slug === 'cozinha');

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-[#E2E8F0] shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <nav className="flex items-center justify-between gap-4 min-h-[68px] flex-wrap py-2" aria-label="Navegação principal">
          <button
            type="button"
            onClick={() => go({ type: 'home' })}
            className="inline-flex items-center gap-2.5 font-heading font-extrabold text-[1.15rem] text-[#1E3A5F] tracking-[-0.02em] shrink-0 whitespace-nowrap cursor-pointer bg-transparent border-0"
          >
            <span
              className="w-[34px] h-[34px] rounded-[8px] bg-[#1E3A5F] text-white inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 10.5L12 3l9 7.5" />
                <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                <path d="M9.5 14.5l2 2 3.5-4" />
              </svg>
            </span>
            <span>
              CasaFácil <span className="text-[#0D9488]">Reviews</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-[42px] h-[42px] border border-[#E2E8F0] rounded-[8px] bg-white text-[#1E3A5F] cursor-pointer"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div
            className={`${
              mobileOpen ? 'flex' : 'hidden'
            } lg:flex w-full lg:w-auto lg:flex-1 flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pt-3 pb-2 lg:p-0 border-t lg:border-t-0 border-[#E2E8F0] lg:ml-6`}
          >
            <ul className="flex flex-col lg:flex-row lg:items-center gap-1 lg:mx-auto list-none">
              {categorias.slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => go({ type: 'home', categoriaSlug: cat.slug })}
                    className={`w-full lg:w-auto text-left block px-3 py-2 font-heading font-semibold text-[0.9375rem] rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer border-0 ${
                      isCatActive(cat.slug)
                        ? 'text-[#1E3A5F] bg-[#F1F5F9]'
                        : 'text-[#1E293B] bg-transparent hover:text-[#1E3A5F] hover:bg-[#F1F5F9]'
                    }`}
                  >
                    {cat.nome}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => go({ type: 'comparativo' })}
                  className={`w-full lg:w-auto text-left block px-3 py-2 font-heading font-semibold text-[0.9375rem] rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer border-0 ${
                    currentView.type === 'comparativo'
                      ? 'text-[#1E3A5F] bg-[#F1F5F9]'
                      : 'text-[#1E293B] bg-transparent hover:text-[#1E3A5F] hover:bg-[#F1F5F9]'
                  }`}
                >
                  Comparativo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => go({ type: 'admin' })}
                  className={`w-full lg:w-auto text-left inline-flex items-center gap-1.5 px-3 py-2 font-heading font-semibold text-[0.9375rem] rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer border-0 ${
                    currentView.type === 'admin'
                      ? 'text-[#0F766E] bg-[#CCFBF1]'
                      : 'text-[#64748B] bg-transparent hover:text-[#1E3A5F] hover:bg-[#F1F5F9]'
                  }`}
                >
                  <ShieldCheck size={15} />
                  <span>Admin</span>
                </button>
              </li>
            </ul>

            <form
              className="relative flex items-center w-full lg:w-[235px] shrink-0"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (currentView.type !== 'comparativo') {
                  go({ type: 'comparativo' });
                }
              }}
            >
              <Search
                size={16}
                className="absolute left-3 text-[#64748B] pointer-events-none"
                aria-hidden="true"
              />
              <label htmlFor="search-compare" className="sr-only">
                Filtrar modelos na tabela
              </label>
              <input
                id="search-compare"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (currentView.type !== 'comparativo' && currentView.type !== 'home') {
                    onNavigate({ type: 'comparativo' });
                  }
                }}
                placeholder="Filtrar modelo na tabela..."
                className="w-full h-[40px] pl-9 pr-3.5 text-[0.875rem] text-[#1E293B] placeholder-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-full outline-none transition-colors focus:bg-white focus:border-[#0D9488]"
              />
            </form>
          </div>
        </nav>
      </div>
    </header>
  );
}
