import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { SEED_DATABASE } from './src/data/seedData.ts';
import type { Artigo, Autor, Categoria, PortalDatabase, ProdutoReview } from './src/types/portal.ts';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'portal-db.json');

const ADMIN_EMAIL = 'admin@casafacilreviews.com.br';
const ADMIN_PASS_PLAIN = process.env.ADMIN_DEFAULT_PASS || 'casafacil2026';
const ADMIN_SALT = crypto.randomBytes(16).toString('hex');
const ADMIN_HASH = crypto.scryptSync(ADMIN_PASS_PLAIN, ADMIN_SALT, 64).toString('hex');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'cf_admin_session';

const activeSessions = new Map<string, { email: string; nome: string; expiresAt: number }>();

function ensureDbFile(): PortalDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATABASE, null, 2), 'utf-8');
    return structuredClone(SEED_DATABASE);
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as PortalDatabase;
  } catch {
    fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATABASE, null, 2), 'utf-8');
    return structuredClone(SEED_DATABASE);
  }
}

function readDb(): PortalDatabase {
  return ensureDbFile();
}

function writeDb(db: PortalDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie || '';
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      result[k] = v;
    }
  }
  return result;
}

function signToken(id: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(id).digest('hex');
  return `${id}.${sig}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token || !token.includes('.')) return null;
  const [id, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(id).digest('hex');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  return id;
}

function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const cookies = parseCookies(req);
  const sessionId = verifyToken(cookies[COOKIE_NAME]);
  const session = sessionId ? activeSessions.get(sessionId) : undefined;
  if (!session || session.expiresAt < Date.now()) {
    res.status(401).json({ error: 'Não autorizado. Faça login no painel administrativo.' });
    return;
  }
  next();
}

function escapeXml(str: string): string {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function getBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL;
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function startServer() {
  ensureDbFile();

  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // ========================================================================
  // SEO Routes: /sitemap.xml & /robots.txt
  // ========================================================================
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const db = readDb();
    const baseUrl = getBaseUrl(req);
    const published = db.artigos.filter((a) => a.status === 'publicado');

    const urlsXml = [
      `  <url>\n    <loc>${escapeXml(baseUrl)}/</loc>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`,
      `  <url>\n    <loc>${escapeXml(baseUrl)}/comparativo</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n  </url>`,
      ...db.categorias.map(
        (c) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/categoria/${c.slug}`)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
      ),
      ...published.map((a) => {
        const imgLoc = a.imagem_destaque_url.startsWith('http')
          ? a.imagem_destaque_url
          : `${baseUrl}${a.imagem_destaque_url}`;
        return [
          '  <url>',
          `    <loc>${escapeXml(`${baseUrl}/${a.slug}`)}</loc>`,
          `    <lastmod>${escapeXml(a.data_atualizacao)}</lastmod>`,
          '    <changefreq>monthly</changefreq>',
          '    <priority>0.9</priority>',
          '    <image:image>',
          `      <image:loc>${escapeXml(imgLoc)}</image:loc>`,
          `      <image:title>${escapeXml(a.imagem_alt_text || a.titulo_h1)}</image:title>`,
          '    </image:image>',
          '  </url>',
        ].join('\n');
      }),
    ].join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlsXml}\n</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=UTF-8');
    res.send(xml);
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.setHeader('Content-Type', 'text/plain; charset=UTF-8');
    res.send(
      `User-agent: *\nAllow: /\nAllow: /assets/images/\n\nDisallow: /admin/\nDisallow: /config/\nDisallow: /includes/\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    );
  });

  // ========================================================================
  // Public API
  // ========================================================================
  app.get('/api/portal', (_req: Request, res: Response) => {
    res.json(readDb());
  });

  // ========================================================================
  // Admin Auth API
  // ========================================================================
  app.get('/api/auth/me', (req: Request, res: Response) => {
    const cookies = parseCookies(req);
    const sessionId = verifyToken(cookies[COOKIE_NAME]);
    const session = sessionId ? activeSessions.get(sessionId) : undefined;
    if (!session || session.expiresAt < Date.now()) {
      res.json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, user: { email: session.email, nome: session.nome } });
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, senha } = req.body as { email?: string; senha?: string };
    const cleanEmail = (email || '').trim().toLowerCase();
    const candidateHash = crypto.scryptSync(senha || '', ADMIN_SALT, 64).toString('hex');
    const validPass = crypto.timingSafeEqual(Buffer.from(candidateHash), Buffer.from(ADMIN_HASH));

    if (cleanEmail !== ADMIN_EMAIL || !validPass) {
      res.status(401).json({ error: 'E-mail ou senha inválidos.' });
      return;
    }

    const sessionId = crypto.randomBytes(24).toString('hex');
    activeSessions.set(sessionId, {
      email: ADMIN_EMAIL,
      nome: 'Marina Vasconcelos',
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${encodeURIComponent(signToken(sessionId))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`
    );
    res.json({ authenticated: true, user: { email: ADMIN_EMAIL, nome: 'Marina Vasconcelos' } });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    const cookies = parseCookies(req);
    const sessionId = verifyToken(cookies[COOKIE_NAME]);
    if (sessionId) activeSessions.delete(sessionId);
    res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    res.json({ ok: true });
  });

  // ========================================================================
  // Protected Admin CRUD API
  // ========================================================================
  app.post('/api/admin/artigos', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const payload = req.body as Partial<Artigo>;
    const now = new Date().toISOString();
    const nextId = db.artigos.reduce((max, a) => Math.max(max, a.id), 0) + 1;
    const novo: Artigo = {
      id: nextId,
      titulo_h1: (payload.titulo_h1 || '').trim(),
      slug: (payload.slug || `artigo-${nextId}`).trim(),
      meta_title: (payload.meta_title || payload.titulo_h1 || '').trim(),
      meta_description: (payload.meta_description || '').trim(),
      resumo_snippet: (payload.resumo_snippet || '').trim(),
      conteudo_html: (payload.conteudo_html || '<p></p>').trim(),
      imagem_destaque_url: (payload.imagem_destaque_url || '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg').trim(),
      imagem_alt_text: (payload.imagem_alt_text || payload.titulo_h1 || '').trim(),
      categoria_id: Number(payload.categoria_id || 1),
      autor_id: Number(payload.autor_id || 1),
      data_publicacao: now,
      data_atualizacao: now,
      destaque_home: Boolean(payload.destaque_home),
      faq_json: Array.isArray(payload.faq_json) ? payload.faq_json : [],
      status: payload.status === 'rascunho' ? 'rascunho' : 'publicado',
    };
    db.artigos.push(novo);
    writeDb(db);
    res.status(201).json(novo);
  });

  app.put('/api/admin/artigos/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    const idx = db.artigos.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Artigo não encontrado' });
      return;
    }
    const payload = req.body as Partial<Artigo>;
    db.artigos[idx] = {
      ...db.artigos[idx],
      ...payload,
      id,
      data_atualizacao: new Date().toISOString(),
    };
    writeDb(db);
    res.json(db.artigos[idx]);
  });

  app.delete('/api/admin/artigos/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    db.artigos = db.artigos.filter((a) => a.id !== id);
    db.produtos_review = db.produtos_review.filter((p) => p.artigo_id !== id);
    writeDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/produtos', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const payload = req.body as Partial<ProdutoReview>;
    const nextId = db.produtos_review.reduce((max, p) => Math.max(max, p.id), 0) + 1;
    const novo: ProdutoReview = {
      id: nextId,
      artigo_id: Number(payload.artigo_id || 1),
      posicao_ranking: Number(payload.posicao_ranking || 1),
      nome_produto: (payload.nome_produto || '').trim(),
      selo_destaque: (payload.selo_destaque || 'Recomendado').trim(),
      imagem_produto_url: (payload.imagem_produto_url || '').trim(),
      especificacao_principal: (payload.especificacao_principal || '').trim(),
      capacidade_label: (payload.capacidade_label || '5,0 L').trim(),
      potencia_label: (payload.potencia_label || '1800 W').trim(),
      painel_label: (payload.painel_label || 'Digital Touch').trim(),
      ruido_label: (payload.ruido_label || '55 dB').trim(),
      preco_medio: Number(payload.preco_medio || 399),
      pros_lista: Array.isArray(payload.pros_lista) ? payload.pros_lista : [],
      contras_lista: Array.isArray(payload.contras_lista) ? payload.contras_lista : [],
      nota_avaliacao: Math.min(10, Math.max(0, Number(payload.nota_avaliacao || 8.5))),
      link_afiliado_amazon: (payload.link_afiliado_amazon || '').trim(),
      link_afiliado_mercadolivre: (payload.link_afiliado_mercadolivre || '').trim(),
      link_afiliado_shopee: (payload.link_afiliado_shopee || '').trim(),
      tags: Array.isArray(payload.tags) ? payload.tags : ['familia'],
    };
    db.produtos_review.push(novo);
    writeDb(db);
    res.status(201).json(novo);
  });

  app.put('/api/admin/produtos/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    const idx = db.produtos_review.findIndex((p) => p.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Produto não encontrado' });
      return;
    }
    db.produtos_review[idx] = { ...db.produtos_review[idx], ...(req.body as Partial<ProdutoReview>), id };
    writeDb(db);
    res.json(db.produtos_review[idx]);
  });

  app.delete('/api/admin/produtos/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    db.produtos_review = db.produtos_review.filter((p) => p.id !== id);
    writeDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/autores', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const payload = req.body as Partial<Autor>;
    const nextId = db.autores.reduce((max, a) => Math.max(max, a.id), 0) + 1;
    const novo: Autor = {
      id: nextId,
      nome_completo: (payload.nome_completo || '').trim(),
      slug: (payload.slug || `autor-${nextId}`).trim(),
      cargo: (payload.cargo || '').trim(),
      bio_curta: (payload.bio_curta || '').trim(),
      foto_url: (payload.foto_url || '/src/assets/images/author_marina_portrait_1796601171854.jpg').trim(),
      linkedin_url: (payload.linkedin_url || '').trim(),
    };
    db.autores.push(novo);
    writeDb(db);
    res.status(201).json(novo);
  });

  app.put('/api/admin/autores/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    const idx = db.autores.findIndex((a) => a.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Autor não encontrado' });
      return;
    }
    db.autores[idx] = { ...db.autores[idx], ...(req.body as Partial<Autor>), id };
    writeDb(db);
    res.json(db.autores[idx]);
  });

  app.delete('/api/admin/autores/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    if (db.artigos.some((a) => a.autor_id === id)) {
      res.status(400).json({ error: 'Não é possível excluir autor vinculado a artigos publicados.' });
      return;
    }
    db.autores = db.autores.filter((a) => a.id !== id);
    writeDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/categorias', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const payload = req.body as Partial<Categoria>;
    const nextId = db.categorias.reduce((max, c) => Math.max(max, c.id), 0) + 1;
    const novo: Categoria = {
      id: nextId,
      nome: (payload.nome || '').trim(),
      slug: (payload.slug || `categoria-${nextId}`).trim(),
      descricao_seo: (payload.descricao_seo || '').trim(),
    };
    db.categorias.push(novo);
    writeDb(db);
    res.status(201).json(novo);
  });

  app.put('/api/admin/categorias/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    const idx = db.categorias.findIndex((c) => c.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Categoria não encontrada' });
      return;
    }
    db.categorias[idx] = { ...db.categorias[idx], ...(req.body as Partial<Categoria>), id };
    writeDb(db);
    res.json(db.categorias[idx]);
  });

  app.delete('/api/admin/categorias/:id', requireAuth, (req: Request, res: Response) => {
    const db = readDb();
    const id = Number(req.params.id);
    if (db.artigos.some((a) => a.categoria_id === id)) {
      res.status(400).json({ error: 'Não é possível excluir categoria com artigos vinculados.' });
      return;
    }
    db.categorias = db.categorias.filter((c) => c.id !== id);
    writeDb(db);
    res.json({ ok: true });
  });

  // ========================================================================
  // Hostinger PHP/MySQL Architecture Files Inspector API
  // ========================================================================
  app.get('/api/php-files', requireAuth, (_req: Request, res: Response) => {
    const files = [
      'database.sql',
      '.htaccess',
      'robots.txt',
      'sitemap.php',
      'config/database.php',
      'includes/seo_helpers.php',
      'includes/header.php',
      'includes/footer.php',
      'index.php',
      'artigo.php',
      'comparativo.php',
      'pagina.php',
      'admin/auth.php',
      'admin/login.php',
      'admin/logout.php',
      'admin/index.php',
      'assets/css/style.css',
      'assets/js/main.js',
    ];
    const output = files
      .filter((relPath) => fs.existsSync(path.join(ROOT_DIR, relPath)))
      .map((relPath) => ({
        path: relPath,
        content: fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf-8'),
      }));
    res.json(output);
  });

  // ========================================================================
  // Vite Middleware (Dev) or Static Dist (Prod)
  // ========================================================================
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CasaFácil Reviews server running at http://localhost:${PORT}`);
  });
}

startServer();
