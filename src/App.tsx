import { useCallback, useEffect, useState } from 'react';
import { AdminPanelView } from './components/AdminPanelView.tsx';
import { ArticleView } from './components/ArticleView.tsx';
import { ComparisonTableView } from './components/ComparisonTableView.tsx';
import { Footer } from './components/Footer.tsx';
import { Header } from './components/Header.tsx';
import { HomeView } from './components/HomeView.tsx';
import { InstitutionalView } from './components/InstitutionalView.tsx';
import { SEED_DATABASE } from './data/seedData.ts';
import type { AppView, PortalDatabase } from './types/portal.ts';
import { applyDocumentSeo, buildArticleJsonLdObject } from './utils/seoBuilder.ts';

function parseViewFromPath(pathname: string, db: PortalDatabase): AppView {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/' || clean === '/comparativo') {
    return { type: 'comparativo' };
  }
  if (clean === '/inicio' || clean === '/home') {
    return { type: 'home' };
  }
  if (clean === '/admin') {
    return { type: 'admin' };
  }
  if (clean.startsWith('/categoria/')) {
    return { type: 'home', categoriaSlug: clean.replace('/categoria/', '') };
  }
  if (clean.startsWith('/pagina/')) {
    const pSlug = clean.replace('/pagina/', '') as
      | 'sobre'
      | 'politica-editorial'
      | 'privacidade'
      | 'termos'
      | 'contato';
    return { type: 'institucional', slug: pSlug };
  }
  const slug = clean.slice(1);
  if (db.artigos.some((a) => a.slug === slug)) {
    return { type: 'artigo', slug };
  }
  return { type: 'comparativo' };
}

function getPathFromView(view: AppView): string {
  switch (view.type) {
    case 'comparativo':
      return '/comparativo';
    case 'home':
      return view.categoriaSlug ? `/categoria/${view.categoriaSlug}` : '/inicio';
    case 'artigo':
      return `/${view.slug}`;
    case 'institucional':
      return `/pagina/${view.slug}`;
    case 'admin':
      return '/admin';
  }
}

export default function App() {
  const [db, setDb] = useState<PortalDatabase>(SEED_DATABASE);
  const [view, setView] = useState<AppView>(() =>
    parseViewFromPath(window.location.pathname, SEED_DATABASE)
  );
  const [searchQuery, setSearchQuery] = useState('');

  const refreshDb = useCallback(async () => {
    try {
      const res = await fetch('/api/portal');
      if (res.ok) {
        const data = (await res.json()) as PortalDatabase;
        setDb(data);
      }
    } catch {
      // Fallback safely to seed data if API temporarily unavailable
    }
  }, []);

  useEffect(() => {
    refreshDb();
  }, [refreshDb]);

  useEffect(() => {
    const onPopState = () => {
      setView(parseViewFromPath(window.location.pathname, db));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [db]);

  const navigate = useCallback((nextView: AppView) => {
    setView(nextView);
    const nextPath = getPathFromView(nextView);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    if (nextView.type !== 'artigo' || !nextView.anchor) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Sync Dynamic SEO <head> & JSON-LD Rich Snippets
  useEffect(() => {
    const origin = window.location.origin;

    if (view.type === 'comparativo') {
      applyDocumentSeo({
        title: 'Tabela Comparativa Completa: Air Fryers 2026 — CasaFácil Reviews',
        description:
          'Compare lado a lado especificações, ruído, capacidade, potência, nota técnica e preços das principais air fryers testadas em 2026.',
        canonicalPath: '/comparativo',
        ogType: 'website',
        ogImage: '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
        jsonLd: null,
      });
    } else if (view.type === 'home') {
      const cat = db.categorias.find((c) => c.slug === view.categoriaSlug);
      applyDocumentSeo({
        title: cat
          ? `${cat.nome}: Reviews e Guias de Compra — CasaFácil Reviews`
          : 'CasaFácil Reviews — Guias Independentes de Utilidades do Lar',
        description:
          cat?.descricao_seo ||
          'Reviews independentes de air fryers, robôs aspiradores, eletroportáteis e organização doméstica com testes práticos.',
        canonicalPath: cat ? `/categoria/${cat.slug}` : '/inicio',
        ogType: 'website',
        ogImage: '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
        jsonLd: null,
      });
    } else if (view.type === 'artigo') {
      const artigo = db.artigos.find((a) => a.slug === view.slug) || db.artigos[0];
      if (artigo) {
        const cat = db.categorias.find((c) => c.id === artigo.categoria_id);
        const autor = db.autores.find((a) => a.id === artigo.autor_id);
        const prods = db.produtos_review.filter((p) => p.artigo_id === artigo.id);
        applyDocumentSeo({
          title: artigo.meta_title || artigo.titulo_h1,
          description: artigo.meta_description,
          canonicalPath: `/${artigo.slug}`,
          ogType: 'article',
          ogImage: artigo.imagem_destaque_url,
          jsonLd: buildArticleJsonLdObject(artigo, cat, autor, prods, origin),
        });
      }
    } else if (view.type === 'admin') {
      applyDocumentSeo({
        title: 'Painel Administrativo — CasaFácil Reviews',
        description: 'Gerenciamento editorial de reviews, produtos e SEO.',
        canonicalPath: '/admin',
        jsonLd: null,
      });
    }
  }, [view, db]);

  const activeArticle =
    view.type === 'artigo'
      ? db.artigos.find((a) => a.slug === view.slug) || db.artigos[0]
      : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#1E293B]">
      <Header
        categorias={db.categorias}
        currentView={view}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={navigate}
      />

      <div className="flex-1">
        {view.type === 'comparativo' && (
          <ComparisonTableView
            produtos={db.produtos_review}
            searchQuery={searchQuery}
            onNavigate={navigate}
          />
        )}

        {view.type === 'home' && (
          <HomeView
            artigos={db.artigos}
            categorias={db.categorias}
            autores={db.autores}
            activeCategoriaSlug={view.categoriaSlug}
            onNavigate={navigate}
          />
        )}

        {view.type === 'artigo' && activeArticle && (
          <ArticleView
            artigo={activeArticle}
            categoria={db.categorias.find((c) => c.id === activeArticle.categoria_id)}
            autor={db.autores.find((a) => a.id === activeArticle.autor_id)}
            produtos={db.produtos_review.filter((p) => p.artigo_id === activeArticle.id)}
            anchor={view.anchor}
            onNavigate={navigate}
          />
        )}

        {view.type === 'institucional' && (
          <InstitutionalView slug={view.slug} onNavigate={navigate} />
        )}

        {view.type === 'admin' && <AdminPanelView db={db} onRefreshDb={refreshDb} />}
      </div>

      <Footer onNavigate={navigate} />
    </div>
  );
}
