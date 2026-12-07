import { Check, Code2, Copy, FileText, FolderTree, Lock, LogOut, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Artigo, Autor, Categoria, PortalDatabase, ProdutoReview } from '../types/portal.ts';
import { buildArticleJsonLdObject } from '../utils/seoBuilder.ts';

interface AdminPanelViewProps {
  db: PortalDatabase;
  onRefreshDb: () => Promise<void>;
}

interface PhpFileEntry {
  path: string;
  content: string;
}

type AdminTab = 'artigos' | 'produtos' | 'autores' | 'categorias' | 'seo-php';

export function AdminPanelView({ db, onRefreshDb }: AdminPanelViewProps) {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('admin@casafacilreviews.com.br');
  const [senha, setSenha] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('artigos');
  const [feedback, setFeedback] = useState('');

  // Form states
  const [editingArtigoId, setEditingArtigoId] = useState<number | null>(null);
  const [artForm, setArtForm] = useState({
    titulo_h1: '',
    slug: '',
    meta_title: '',
    meta_description: '',
    resumo_snippet: '',
    conteudo_html: '',
    imagem_destaque_url: '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
    imagem_alt_text: '',
    categoria_id: 1,
    autor_id: 1,
    destaque_home: true,
    faq_json_text: '[{"pergunta":"","resposta":""}]',
    status: 'publicado' as 'publicado' | 'rascunho',
  });

  const [editingProdId, setEditingProdId] = useState<number | null>(null);
  const [prodForm, setProdForm] = useState({
    artigo_id: 1,
    posicao_ranking: 1,
    nome_produto: '',
    selo_destaque: '',
    imagem_produto_url: '',
    especificacao_principal: '',
    capacidade_label: '5,5 L',
    potencia_label: '1900 W',
    painel_label: 'Digital Touch',
    ruido_label: '54 dB',
    preco_medio: 399,
    pros_text: '',
    contras_text: '',
    nota_avaliacao: 9.0,
    link_afiliado_amazon: '',
    link_afiliado_mercadolivre: '',
    link_afiliado_shopee: '',
  });

  const [editingAutorId, setEditingAutorId] = useState<number | null>(null);
  const [autorForm, setAutorForm] = useState({
    nome_completo: '',
    slug: '',
    cargo: '',
    bio_curta: '',
    foto_url: '/src/assets/images/author_marina_portrait_1796601171854.jpg',
    linkedin_url: '',
  });

  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [catForm, setCatForm] = useState({
    nome: '',
    slug: '',
    descricao_seo: '',
  });

  // SEO & PHP Files Inspector
  const [phpFiles, setPhpFiles] = useState<PhpFileEntry[]>([]);
  const [selectedPhpPath, setSelectedPhpPath] = useState('database.sql');
  const [sitemapPreview, setSitemapPreview] = useState('');
  const [robotsPreview, setRobotsPreview] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data: { authenticated: boolean; user?: { nome: string } }) => {
        setAuthenticated(data.authenticated);
        if (data.user) setUserName(data.user.nome);
        setAuthChecked(true);
      })
      .catch(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (authenticated && activeTab === 'seo-php') {
      fetch('/api/php-files')
        .then((r) => (r.ok ? r.json() : []))
        .then((files: PhpFileEntry[]) => setPhpFiles(files))
        .catch(() => {});

      fetch('/sitemap.xml')
        .then((r) => (r.ok ? r.text() : ''))
        .then((xml) => setSitemapPreview(xml))
        .catch(() => {});

      fetch('/robots.txt')
        .then((r) => (r.ok ? r.text() : ''))
        .then((txt) => setRobotsPreview(txt))
        .catch(() => {});
    }
  }, [authenticated, activeTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha }),
    });
    const data = (await res.json()) as { authenticated?: boolean; error?: string; user?: { nome: string } };
    if (!res.ok || !data.authenticated) {
      setAuthError(data.error || 'Falha ao autenticar.');
      return;
    }
    setAuthenticated(true);
    setUserName(data.user?.nome || 'Editor');
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setSenha('');
  };

  const showNotice = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleSaveArtigo = async (e: React.FormEvent) => {
    e.preventDefault();
    let parsedFaq = [];
    try {
      parsedFaq = JSON.parse(artForm.faq_json_text);
    } catch {
      showNotice('Erro: FAQ JSON inválido.');
      return;
    }

    const payload = {
      ...artForm,
      faq_json: parsedFaq,
    };

    const url = editingArtigoId ? `/api/admin/artigos/${editingArtigoId}` : '/api/admin/artigos';
    const method = editingArtigoId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      await onRefreshDb();
      setEditingArtigoId(null);
      setArtForm({
        titulo_h1: '',
        slug: '',
        meta_title: '',
        meta_description: '',
        resumo_snippet: '',
        conteudo_html: '',
        imagem_destaque_url: '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
        imagem_alt_text: '',
        categoria_id: db.categorias[0]?.id || 1,
        autor_id: db.autores[0]?.id || 1,
        destaque_home: true,
        faq_json_text: '[{"pergunta":"","resposta":""}]',
        status: 'publicado',
      });
      showNotice(editingArtigoId ? 'Artigo atualizado com sucesso.' : 'Artigo publicado com sucesso.');
    }
  };

  const startEditArtigo = (a: Artigo) => {
    setEditingArtigoId(a.id);
    setArtForm({
      titulo_h1: a.titulo_h1,
      slug: a.slug,
      meta_title: a.meta_title,
      meta_description: a.meta_description,
      resumo_snippet: a.resumo_snippet,
      conteudo_html: a.conteudo_html,
      imagem_destaque_url: a.imagem_destaque_url,
      imagem_alt_text: a.imagem_alt_text,
      categoria_id: a.categoria_id,
      autor_id: a.autor_id,
      destaque_home: a.destaque_home,
      faq_json_text: JSON.stringify(a.faq_json, null, 2),
      status: a.status,
    });
  };

  const handleDeleteArtigo = async (id: number) => {
    const res = await fetch(`/api/admin/artigos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshDb();
      showNotice('Artigo excluído.');
    }
  };

  const handleSaveProduto = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingProdId ? `/api/admin/produtos/${editingProdId}` : '/api/admin/produtos';
    const method = editingProdId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...prodForm,
        pros_lista: prodForm.pros_text.split('\n').map((s) => s.trim()).filter(Boolean),
        contras_lista: prodForm.contras_text.split('\n').map((s) => s.trim()).filter(Boolean),
      }),
    });
    if (res.ok) {
      await onRefreshDb();
      setEditingProdId(null);
      setProdForm({ ...prodForm, nome_produto: '', selo_destaque: '', especificacao_principal: '', pros_text: '', contras_text: '', link_afiliado_amazon: '', link_afiliado_mercadolivre: '', link_afiliado_shopee: '' });
      showNotice(editingProdId ? 'Produto atualizado com sucesso.' : 'Produto adicionado ao ranking.');
    }
  };

  const startEditProduto = (p: ProdutoReview) => {
    setEditingProdId(p.id);
    setProdForm({
      artigo_id: p.artigo_id,
      posicao_ranking: p.posicao_ranking,
      nome_produto: p.nome_produto,
      selo_destaque: p.selo_destaque,
      imagem_produto_url: p.imagem_produto_url,
      especificacao_principal: p.especificacao_principal,
      capacidade_label: p.capacidade_label,
      potencia_label: p.potencia_label,
      painel_label: p.painel_label,
      ruido_label: p.ruido_label,
      preco_medio: p.preco_medio,
      pros_text: p.pros_lista.join('\n'),
      contras_text: p.contras_lista.join('\n'),
      nota_avaliacao: p.nota_avaliacao,
      link_afiliado_amazon: p.link_afiliado_amazon,
      link_afiliado_mercadolivre: p.link_afiliado_mercadolivre,
      link_afiliado_shopee: p.link_afiliado_shopee,
    });
  };

  const handleDeleteProduto = async (id: number) => {
    const res = await fetch(`/api/admin/produtos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshDb();
      showNotice('Produto removido do ranking.');
    }
  };

  const handleSaveAutor = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingAutorId ? `/api/admin/autores/${editingAutorId}` : '/api/admin/autores';
    const method = editingAutorId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(autorForm),
    });
    if (res.ok) {
      await onRefreshDb();
      setEditingAutorId(null);
      setAutorForm({ ...autorForm, nome_completo: '', slug: '', cargo: '', bio_curta: '', linkedin_url: '' });
      showNotice(editingAutorId ? 'Autor atualizado com sucesso.' : 'Autor cadastrado com sucesso.');
    }
  };

  const startEditAutor = (au: Autor) => {
    setEditingAutorId(au.id);
    setAutorForm({
      nome_completo: au.nome_completo,
      slug: au.slug,
      cargo: au.cargo,
      bio_curta: au.bio_curta,
      foto_url: au.foto_url,
      linkedin_url: au.linkedin_url,
    });
  };

  const handleDeleteAutor = async (id: number) => {
    const res = await fetch(`/api/admin/autores/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshDb();
      showNotice('Autor excluído.');
    } else {
      const data = (await res.json()) as { error?: string };
      showNotice(data.error || 'Erro ao excluir autor.');
    }
  };

  const handleSaveCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingCatId ? `/api/admin/categorias/${editingCatId}` : '/api/admin/categorias';
    const method = editingCatId ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(catForm),
    });
    if (res.ok) {
      await onRefreshDb();
      setEditingCatId(null);
      setCatForm({ nome: '', slug: '', descricao_seo: '' });
      showNotice(editingCatId ? 'Categoria atualizada com sucesso.' : 'Categoria criada com sucesso.');
    }
  };

  const startEditCategoria = (c: Categoria) => {
    setEditingCatId(c.id);
    setCatForm({
      nome: c.nome,
      slug: c.slug,
      descricao_seo: c.descricao_seo,
    });
  };

  const handleDeleteCategoria = async (id: number) => {
    const res = await fetch(`/api/admin/categorias/${id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefreshDb();
      showNotice('Categoria excluída.');
    } else {
      const data = (await res.json()) as { error?: string };
      showNotice(data.error || 'Erro ao excluir categoria.');
    }
  };

  if (!authChecked) {
    return (
      <main className="py-16 text-center text-[#64748B]">
        Verificando sessão administrativa...
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="py-14 px-4">
        <div className="max-w-[420px] mx-auto bg-white border border-[#E2E8F0] rounded-[16px] p-8 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="w-11 h-11 rounded-[10px] bg-[#EFF6FF] text-[#1E3A5F] inline-flex items-center justify-center mb-4">
            <Lock size={20} />
          </div>
          <h1 className="text-[1.4rem] font-extrabold text-[#1E3A5F] mb-1">
            Painel Editorial CasaFácil
          </h1>
          <p className="text-[0.88rem] text-[#64748B] mb-5">
            Autenticação protegida por sessão para gerenciar reviews, rankings, autores e SEO técnico.
          </p>

          {authError && (
            <div className="bg-[#FEE2E2] text-[#991B1B] px-3.5 py-2.5 rounded-[8px] text-[0.85rem] font-semibold mb-4">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div>
              <label htmlFor="admin-email" className="block text-[0.82rem] font-bold text-[#1E3A5F] mb-1">
                E-mail do Editor
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-[8px] text-[0.92rem]"
              />
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-[0.82rem] font-bold text-[#1E3A5F] mb-1">
                Senha
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite a senha editorial"
                className="w-full px-3.5 py-2.5 border border-[#E2E8F0] rounded-[8px] text-[0.92rem]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-[10px] bg-[#F97316] hover:bg-[#EA580C] text-white font-heading font-bold text-[0.95rem] border-0 cursor-pointer transition-colors"
            >
              Entrar no Painel
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-[#E2E8F0] text-[0.78rem] text-[#64748B]">
            Acesso de demonstração: <code className="text-[#1E3A5F] font-semibold">casafacil2026</code>
          </div>
        </div>
      </main>
    );
  }

  const firstArticle = db.artigos[0];
  const sampleJsonLd = firstArticle
    ? JSON.stringify(
        buildArticleJsonLdObject(
          firstArticle,
          db.categorias.find((c) => c.id === firstArticle.categoria_id),
          db.autores.find((a) => a.id === firstArticle.autor_id),
          db.produtos_review.filter((p) => p.artigo_id === firstArticle.id),
          window.location.origin
        ),
        null,
        2
      )
    : '{}';

  const activePhpFile = phpFiles.find((f) => f.path === selectedPhpPath) || phpFiles[0];

  return (
    <main className="py-8">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white border border-[#E2E8F0] rounded-[12px] p-5 mb-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div>
            <h1 className="text-[1.35rem] font-extrabold text-[#1E3A5F]">
              Painel Administrativo &amp; SEO Técnico
            </h1>
            <p className="text-[0.86rem] text-[#64748B]">
              Conectado como <strong className="text-[#1E3A5F]">{userName}</strong> · Alterações atualizam o portal e o sitemap.xml em tempo real.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#FEE2E2] hover:text-[#991B1B] text-[#1E293B] font-heading font-bold text-[0.85rem] cursor-pointer transition-colors"
          >
            <LogOut size={16} />
            <span>Encerrar Sessão</span>
          </button>
        </div>

        {feedback && (
          <div className="bg-[#DCFCE7] text-[#166534] px-4 py-3 rounded-[10px] font-heading font-bold text-[0.9rem] mb-5">
            {feedback}
          </div>
        )}

        {/* Abas do Admin */}
        <div className="flex flex-wrap gap-2 mb-6" role="tablist">
          {(
            [
              { id: 'artigos', label: `Artigos (${db.artigos.length})` },
              { id: 'produtos', label: `Produtos Ranking (${db.produtos_review.length})` },
              { id: 'autores', label: `Autores E-E-A-T (${db.autores.length})` },
              { id: 'categorias', label: `Categorias (${db.categorias.length})` },
              { id: 'seo-php', label: 'SEO Técnico & Código PHP (Hostinger)' },
            ] as { id: AdminTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-4 py-2 rounded-full font-heading font-semibold text-[0.86rem] border cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#1E293B] hover:bg-[#F1F5F9]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ARTIGOS */}
        {activeTab === 'artigos' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] overflow-hidden shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] font-heading font-bold text-[#1E3A5F]">
                Artigos Cadastrados
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {db.artigos.map((a) => (
                  <div key={a.id} className="p-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-heading font-bold text-[0.95rem] text-[#1E3A5F]">
                        {a.titulo_h1}
                      </div>
                      <div className="text-[0.8rem] text-[#64748B] mt-0.5">
                        <code>/{a.slug}</code> · {a.status}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditArtigo(a)}
                        className="px-3 py-1.5 rounded-[6px] bg-[#EFF6FF] text-[#1E3A5F] font-heading font-bold text-[0.78rem] border-0 cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArtigo(a.id)}
                        className="p-1.5 rounded-[6px] bg-[#FEE2E2] text-[#991B1B] border-0 cursor-pointer"
                        aria-label="Excluir artigo"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveArtigo}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[1.1rem] font-extrabold text-[#1E3A5F]">
                  {editingArtigoId ? 'Editar Artigo' : 'Novo Artigo'}
                </h2>
                {editingArtigoId && (
                  <button
                    type="button"
                    onClick={() => setEditingArtigoId(null)}
                    className="text-[0.8rem] text-[#64748B] underline bg-transparent border-0 cursor-pointer"
                  >
                    Cancelar edição
                  </button>
                )}
              </div>

              <input
                required
                placeholder="Título H1"
                value={artForm.titulo_h1}
                onChange={(e) => setArtForm({ ...artForm, titulo_h1: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Slug amigável (ex: melhor-aspirador-2026)"
                value={artForm.slug}
                onChange={(e) => setArtForm({ ...artForm, slug: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Meta Title (SEO)"
                value={artForm.meta_title}
                onChange={(e) => setArtForm({ ...artForm, meta_title: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Meta Description (SEO)"
                value={artForm.meta_description}
                onChange={(e) => setArtForm({ ...artForm, meta_description: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <textarea
                required
                rows={3}
                placeholder="Resumo direto (Posição Zero / Featured Snippet)"
                value={artForm.resumo_snippet}
                onChange={(e) => setArtForm({ ...artForm, resumo_snippet: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <textarea
                required
                rows={4}
                placeholder="Conteúdo HTML (<p>...</p>)"
                value={artForm.conteudo_html}
                onChange={(e) => setArtForm({ ...artForm, conteudo_html: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem] font-mono text-[0.82rem]"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={artForm.categoria_id}
                  onChange={(e) => setArtForm({ ...artForm, categoria_id: Number(e.target.value) })}
                  className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
                >
                  {db.categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
                <select
                  value={artForm.autor_id}
                  onChange={(e) => setArtForm({ ...artForm, autor_id: Number(e.target.value) })}
                  className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
                >
                  {db.autores.map((au) => (
                    <option key={au.id} value={au.id}>
                      {au.nome_completo}
                    </option>
                  ))}
                </select>
              </div>
              <input
                placeholder="URL da imagem destaque"
                value={artForm.imagem_destaque_url}
                onChange={(e) => setArtForm({ ...artForm, imagem_destaque_url: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                placeholder="Texto Alt da imagem"
                value={artForm.imagem_alt_text}
                onChange={(e) => setArtForm({ ...artForm, imagem_alt_text: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <textarea
                rows={3}
                placeholder='FAQ JSON: [{"pergunta":"...","resposta":"..."}]'
                value={artForm.faq_json_text}
                onChange={(e) => setArtForm({ ...artForm, faq_json_text: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] font-mono text-[0.8rem]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-[10px] bg-[#F97316] hover:bg-[#EA580C] text-white font-heading font-bold text-[0.92rem] border-0 cursor-pointer"
              >
                <Plus size={16} />
                <span>{editingArtigoId ? 'Atualizar Artigo' : 'Publicar Artigo'}</span>
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: PRODUTOS DO RANKING */}
        {activeTab === 'produtos' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] overflow-hidden shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] font-heading font-bold text-[#1E3A5F]">
                Produtos Avaliados ({db.produtos_review.length})
              </div>
              <div className="divide-y divide-[#E2E8F0]">
                {db.produtos_review.map((p: ProdutoReview) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-heading font-bold text-[0.94rem] text-[#1E3A5F]">
                        #{p.posicao_ranking} {p.nome_produto}
                      </div>
                      <div className="text-[0.8rem] text-[#64748B]">
                        {p.selo_destaque} · Nota {p.nota_avaliacao.toFixed(1)} · R$ {p.preco_medio}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditProduto(p)}
                        className="px-3 py-1.5 rounded-[6px] bg-[#EFF6FF] text-[#1E3A5F] font-heading font-bold text-[0.78rem] border-0 cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduto(p.id)}
                        className="p-1.5 rounded-[6px] bg-[#FEE2E2] text-[#991B1B] border-0 cursor-pointer"
                        aria-label="Excluir produto"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSaveProduto}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[1.1rem] font-extrabold text-[#1E3A5F]">
                  {editingProdId ? 'Editar Produto' : 'Adicionar Produto ao Ranking'}
                </h2>
                {editingProdId && (
                  <button
                    type="button"
                    onClick={() => setEditingProdId(null)}
                    className="text-[0.8rem] text-[#64748B] underline bg-transparent border-0 cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
              <select
                value={prodForm.artigo_id}
                onChange={(e) => setProdForm({ ...prodForm, artigo_id: Number(e.target.value) })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              >
                {db.artigos.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.titulo_h1}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={1}
                  placeholder="Posição"
                  value={prodForm.posicao_ranking}
                  onChange={(e) => setProdForm({ ...prodForm, posicao_ranking: Number(e.target.value) })}
                  className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
                />
                <input
                  type="number"
                  step="0.1"
                  min={0}
                  max={10}
                  placeholder="Nota (0 a 10)"
                  value={prodForm.nota_avaliacao}
                  onChange={(e) => setProdForm({ ...prodForm, nota_avaliacao: Number(e.target.value) })}
                  className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
                />
              </div>
              <input
                required
                placeholder="Nome do produto"
                value={prodForm.nome_produto}
                onChange={(e) => setProdForm({ ...prodForm, nome_produto: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Selo destaque (ex: Melhor Custo-Benefício)"
                value={prodForm.selo_destaque}
                onChange={(e) => setProdForm({ ...prodForm, selo_destaque: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Especificação principal"
                value={prodForm.especificacao_principal}
                onChange={(e) => setProdForm({ ...prodForm, especificacao_principal: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                placeholder="URL da imagem do produto"
                value={prodForm.imagem_produto_url}
                onChange={(e) => setProdForm({ ...prodForm, imagem_produto_url: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  placeholder="Capacidade"
                  value={prodForm.capacidade_label}
                  onChange={(e) => setProdForm({ ...prodForm, capacidade_label: e.target.value })}
                  className="px-2.5 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.85rem]"
                />
                <input
                  placeholder="Potência"
                  value={prodForm.potencia_label}
                  onChange={(e) => setProdForm({ ...prodForm, potencia_label: e.target.value })}
                  className="px-2.5 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.85rem]"
                />
                <input
                  type="number"
                  placeholder="Preço R$"
                  value={prodForm.preco_medio}
                  onChange={(e) => setProdForm({ ...prodForm, preco_medio: Number(e.target.value) })}
                  className="px-2.5 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.85rem]"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Prós (1 por linha)"
                value={prodForm.pros_text}
                onChange={(e) => setProdForm({ ...prodForm, pros_text: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.88rem]"
              />
              <textarea
                rows={2}
                placeholder="Contras (1 por linha)"
                value={prodForm.contras_text}
                onChange={(e) => setProdForm({ ...prodForm, contras_text: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.88rem]"
              />
              <input
                placeholder="Link Afiliado Amazon"
                value={prodForm.link_afiliado_amazon}
                onChange={(e) => setProdForm({ ...prodForm, link_afiliado_amazon: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.88rem]"
              />
              <input
                placeholder="Link Afiliado Mercado Livre"
                value={prodForm.link_afiliado_mercadolivre}
                onChange={(e) => setProdForm({ ...prodForm, link_afiliado_mercadolivre: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.88rem]"
              />
              <button
                type="submit"
                className="py-2.5 px-4 rounded-[10px] bg-[#F97316] hover:bg-[#EA580C] text-white font-heading font-bold text-[0.92rem] border-0 cursor-pointer"
              >
                {editingProdId ? 'Atualizar Produto' : 'Salvar Produto no Ranking'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: AUTORES */}
        {activeTab === 'autores' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] divide-y divide-[#E2E8F0] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              {db.autores.map((au: Autor) => (
                <div key={au.id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-heading font-bold text-[#1E3A5F]">{au.nome_completo}</div>
                    <div className="text-[0.82rem] text-[#0F766E] font-semibold">{au.cargo}</div>
                    <p className="text-[0.86rem] text-[#64748B] mt-1">{au.bio_curta}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditAutor(au)}
                      className="px-3 py-1.5 rounded-[6px] bg-[#EFF6FF] text-[#1E3A5F] font-heading font-bold text-[0.78rem] border-0 cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAutor(au.id)}
                      className="p-1.5 rounded-[6px] bg-[#FEE2E2] text-[#991B1B] border-0 cursor-pointer"
                      aria-label="Excluir autor"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSaveAutor}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col gap-3 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[1.1rem] font-extrabold text-[#1E3A5F]">
                  {editingAutorId ? 'Editar Autor' : 'Cadastrar Autor E-E-A-T'}
                </h2>
                {editingAutorId && (
                  <button
                    type="button"
                    onClick={() => setEditingAutorId(null)}
                    className="text-[0.8rem] text-[#64748B] underline bg-transparent border-0 cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
              <input
                required
                placeholder="Nome completo"
                value={autorForm.nome_completo}
                onChange={(e) => setAutorForm({ ...autorForm, nome_completo: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Slug"
                value={autorForm.slug}
                onChange={(e) => setAutorForm({ ...autorForm, slug: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Cargo técnico"
                value={autorForm.cargo}
                onChange={(e) => setAutorForm({ ...autorForm, cargo: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <textarea
                required
                rows={3}
                placeholder="Biografia curta"
                value={autorForm.bio_curta}
                onChange={(e) => setAutorForm({ ...autorForm, bio_curta: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                placeholder="URL do LinkedIn"
                value={autorForm.linkedin_url}
                onChange={(e) => setAutorForm({ ...autorForm, linkedin_url: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <button
                type="submit"
                className="py-2.5 px-4 rounded-[10px] bg-[#1E3A5F] text-white font-heading font-bold text-[0.92rem] border-0 cursor-pointer"
              >
                {editingAutorId ? 'Atualizar Autor' : 'Salvar Autor'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 4: CATEGORIAS */}
        {activeTab === 'categorias' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#E2E8F0] rounded-[12px] divide-y divide-[#E2E8F0] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              {db.categorias.map((c: Categoria) => (
                <div key={c.id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-heading font-bold text-[#1E3A5F]">
                      {c.nome} <code className="text-[0.8rem] text-[#64748B]">/{c.slug}</code>
                    </div>
                    <p className="text-[0.86rem] text-[#64748B] mt-1">{c.descricao_seo}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditCategoria(c)}
                      className="px-3 py-1.5 rounded-[6px] bg-[#EFF6FF] text-[#1E3A5F] font-heading font-bold text-[0.78rem] border-0 cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategoria(c.id)}
                      className="p-1.5 rounded-[6px] bg-[#FEE2E2] text-[#991B1B] border-0 cursor-pointer"
                      aria-label="Excluir categoria"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSaveCategoria}
              className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 flex flex-col gap-3 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[1.1rem] font-extrabold text-[#1E3A5F]">
                  {editingCatId ? 'Editar Categoria' : 'Nova Categoria'}
                </h2>
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => setEditingCatId(null)}
                    className="text-[0.8rem] text-[#64748B] underline bg-transparent border-0 cursor-pointer"
                  >
                    Cancelar
                  </button>
                )}
              </div>
              <input
                required
                placeholder="Nome"
                value={catForm.nome}
                onChange={(e) => setCatForm({ ...catForm, nome: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <input
                required
                placeholder="Slug"
                value={catForm.slug}
                onChange={(e) => setCatForm({ ...catForm, slug: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <textarea
                required
                rows={3}
                placeholder="Descrição SEO"
                value={catForm.descricao_seo}
                onChange={(e) => setCatForm({ ...catForm, descricao_seo: e.target.value })}
                className="px-3 py-2 border border-[#E2E8F0] rounded-[8px] text-[0.9rem]"
              />
              <button
                type="submit"
                className="py-2.5 px-4 rounded-[10px] bg-[#1E3A5F] text-white font-heading font-bold text-[0.92rem] border-0 cursor-pointer"
              >
                {editingCatId ? 'Atualizar Categoria' : 'Salvar Categoria'}
              </button>
            </form>
          </div>
        )}

        {/* TAB 5: SEO TÉCNICO & ARQUIVOS PHP HOSTINGER */}
        {activeTab === 'seo-php' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="flex items-center gap-2 font-heading font-bold text-[#1E3A5F] mb-3">
                  <Code2 size={18} className="text-[#0D9488]" />
                  <span>Schema JSON-LD Gerado (Article + ItemList + FAQPage)</span>
                </div>
                <pre className="bg-[#0F172A] text-[#E2E8F0] p-4 rounded-[10px] text-[0.76rem] overflow-auto max-h-[300px] font-mono">
                  {sampleJsonLd}
                </pre>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-[12px] p-5 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2 font-heading font-bold text-[#1E3A5F]">
                    <FileText size={18} className="text-[#0D9488]" />
                    <span>Sitemap XML &amp; Robots.txt</span>
                  </div>
                  <div className="flex gap-3">
                    <a
                      href="/sitemap.xml"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[0.8rem] font-semibold text-[#0F766E] underline"
                    >
                      /sitemap.xml
                    </a>
                    <a
                      href="/robots.txt"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[0.8rem] font-semibold text-[#0F766E] underline"
                    >
                      /robots.txt
                    </a>
                  </div>
                </div>
                <pre className="bg-[#0F172A] text-[#E2E8F0] p-4 rounded-[10px] text-[0.76rem] overflow-auto max-h-[210px] font-mono mb-3">
                  {sitemapPreview || 'Carregando /sitemap.xml...'}
                </pre>
                <pre className="bg-[#0F172A] text-[#CBD5E1] p-3 rounded-[10px] text-[0.74rem] overflow-auto max-h-[100px] font-mono">
                  {robotsPreview || 'Carregando /robots.txt...'}
                </pre>
              </div>
            </div>

            <div className="bg-white border border-[#E2E8F0] rounded-[12px] overflow-hidden shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)]">
              <div className="p-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-heading font-bold text-[#1E3A5F]">
                  <FolderTree size={18} className="text-[#0D9488]" />
                  <span>Arquitetura PHP 8+ (PDO) / MySQL / Apache para Deploy Hostinger</span>
                </div>
                {activePhpFile && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(activePhpFile.content);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#1E3A5F] text-white font-heading font-bold text-[0.8rem] border-0 cursor-pointer"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? 'Copiado!' : `Copiar ${activePhpFile.path}`}</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[260px_1fr]">
                <div className="border-b md:border-b-0 md:border-r border-[#E2E8F0] bg-[#F8FAFC] p-3 flex flex-col gap-1 max-h-[460px] overflow-y-auto">
                  {phpFiles.map((f) => (
                    <button
                      key={f.path}
                      type="button"
                      onClick={() => setSelectedPhpPath(f.path)}
                      className={`text-left px-3 py-2 rounded-[8px] font-mono text-[0.8rem] border-0 cursor-pointer transition-colors ${
                        activePhpFile?.path === f.path
                          ? 'bg-[#1E3A5F] text-white font-semibold'
                          : 'bg-transparent text-[#1E293B] hover:bg-[#E2E8F0]/60'
                      }`}
                    >
                      /{f.path}
                    </button>
                  ))}
                </div>

                <div className="p-4 bg-[#0F172A] overflow-auto max-h-[460px]">
                  <pre className="text-[#E2E8F0] font-mono text-[0.78rem] leading-relaxed">
                    {activePhpFile?.content || 'Carregando arquivos PHP...'}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
