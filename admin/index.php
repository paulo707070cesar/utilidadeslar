<?php
/**
 * CasaFácil Reviews — Painel Administrativo Completo (/admin/index.php)
 * CRUD completo (Criar, Listar, Editar, Excluir) de Artigos, Produtos, Autores e Categorias
 */

declare(strict_types=1);

require_once __DIR__ . '/auth.php';

$admin = requireAdminAuth();
$pdo = getPDO();
$tab = (string)($_GET['tab'] ?? 'artigos');
$editId = (int)($_GET['edit'] ?? 0);
$mensagem = '';
$erro = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!verifyCsrfToken((string)($_POST['csrf_token'] ?? ''))) {
        die('Token CSRF inválido.');
    }

    $action = (string)($_POST['action'] ?? '');

    if ($action === 'save_artigo') {
        $id = (int)($_POST['id'] ?? 0);
        $data = [
            'titulo_h1' => trim((string)$_POST['titulo_h1']),
            'slug' => trim((string)$_POST['slug']),
            'meta_title' => trim((string)$_POST['meta_title']),
            'meta_description' => trim((string)$_POST['meta_description']),
            'resumo_snippet' => trim((string)$_POST['resumo_snippet']),
            'conteudo_html' => trim((string)$_POST['conteudo_html']),
            'imagem_destaque_url' => trim((string)$_POST['imagem_destaque_url']),
            'imagem_alt_text' => trim((string)$_POST['imagem_alt_text']),
            'categoria_id' => (int)$_POST['categoria_id'],
            'autor_id' => (int)$_POST['autor_id'],
            'destaque_home' => isset($_POST['destaque_home']) ? 1 : 0,
            'faq_json' => trim((string)$_POST['faq_json']) ?: '[]',
            'status' => in_array($_POST['status'] ?? '', ['rascunho', 'publicado'], true) ? $_POST['status'] : 'publicado',
        ];

        if ($id > 0) {
            $data['id'] = $id;
            $stmt = $pdo->prepare(
                'UPDATE artigos SET titulo_h1=:titulo_h1, slug=:slug, meta_title=:meta_title, meta_description=:meta_description,
                 resumo_snippet=:resumo_snippet, conteudo_html=:conteudo_html, imagem_destaque_url=:imagem_destaque_url,
                 imagem_alt_text=:imagem_alt_text, categoria_id=:categoria_id, autor_id=:autor_id, destaque_home=:destaque_home,
                 faq_json=:faq_json, status=:status, data_atualizacao=NOW() WHERE id=:id'
            );
            $stmt->execute($data);
            $mensagem = 'Artigo atualizado com sucesso.';
        } else {
            $stmt = $pdo->prepare(
                'INSERT INTO artigos (titulo_h1, slug, meta_title, meta_description, resumo_snippet, conteudo_html, imagem_destaque_url,
                 imagem_alt_text, categoria_id, autor_id, destaque_home, faq_json, status)
                 VALUES (:titulo_h1, :slug, :meta_title, :meta_description, :resumo_snippet, :conteudo_html, :imagem_destaque_url,
                 :imagem_alt_text, :categoria_id, :autor_id, :destaque_home, :faq_json, :status)'
            );
            $stmt->execute($data);
            $mensagem = 'Artigo criado com sucesso.';
        }
        $tab = 'artigos';
        $editId = 0;
    } elseif ($action === 'delete_artigo') {
        $stmt = $pdo->prepare('DELETE FROM artigos WHERE id = :id');
        $stmt->execute(['id' => (int)$_POST['id']]);
        $mensagem = 'Artigo excluído com sucesso.';
        $tab = 'artigos';
    } elseif ($action === 'save_produto') {
        $id = (int)($_POST['id'] ?? 0);
        $data = [
            'artigo_id' => (int)$_POST['artigo_id'],
            'posicao_ranking' => (int)$_POST['posicao_ranking'],
            'nome_produto' => trim((string)$_POST['nome_produto']),
            'selo_destaque' => trim((string)$_POST['selo_destaque']),
            'imagem_produto_url' => trim((string)$_POST['imagem_produto_url']),
            'especificacao_principal' => trim((string)$_POST['especificacao_principal']),
            'capacidade_label' => trim((string)($_POST['capacidade_label'] ?? '')),
            'potencia_label' => trim((string)($_POST['potencia_label'] ?? '')),
            'painel_label' => trim((string)($_POST['painel_label'] ?? '')),
            'ruido_label' => trim((string)($_POST['ruido_label'] ?? '')),
            'preco_medio' => (float)($_POST['preco_medio'] ?? 0),
            'pros_lista' => trim((string)$_POST['pros_lista']),
            'contras_lista' => trim((string)$_POST['contras_lista']),
            'nota_avaliacao' => (float)$_POST['nota_avaliacao'],
            'link_afiliado_amazon' => trim((string)$_POST['link_afiliado_amazon']),
            'link_afiliado_mercadolivre' => trim((string)$_POST['link_afiliado_mercadolivre']),
            'link_afiliado_shopee' => trim((string)$_POST['link_afiliado_shopee']),
        ];
        if ($id > 0) {
            $data['id'] = $id;
            $stmt = $pdo->prepare(
                'UPDATE produtos_review SET artigo_id=:artigo_id, posicao_ranking=:posicao_ranking, nome_produto=:nome_produto,
                 selo_destaque=:selo_destaque, imagem_produto_url=:imagem_produto_url, especificacao_principal=:especificacao_principal,
                 capacidade_label=:capacidade_label, potencia_label=:potencia_label, painel_label=:painel_label, ruido_label=:ruido_label,
                 preco_medio=:preco_medio, pros_lista=:pros_lista, contras_lista=:contras_lista, nota_avaliacao=:nota_avaliacao,
                 link_afiliado_amazon=:link_afiliado_amazon, link_afiliado_mercadolivre=:link_afiliado_mercadolivre,
                 link_afiliado_shopee=:link_afiliado_shopee WHERE id=:id'
            );
            $stmt->execute($data);
            $mensagem = 'Produto atualizado com sucesso.';
        } else {
            $stmt = $pdo->prepare(
                'INSERT INTO produtos_review (artigo_id, posicao_ranking, nome_produto, selo_destaque, imagem_produto_url,
                 especificacao_principal, capacidade_label, potencia_label, painel_label, ruido_label, preco_medio,
                 pros_lista, contras_lista, nota_avaliacao, link_afiliado_amazon, link_afiliado_mercadolivre, link_afiliado_shopee)
                 VALUES (:artigo_id, :posicao_ranking, :nome_produto, :selo_destaque, :imagem_produto_url,
                 :especificacao_principal, :capacidade_label, :potencia_label, :painel_label, :ruido_label, :preco_medio,
                 :pros_lista, :contras_lista, :nota_avaliacao, :link_afiliado_amazon, :link_afiliado_mercadolivre, :link_afiliado_shopee)'
            );
            $stmt->execute($data);
            $mensagem = 'Produto adicionado ao ranking.';
        }
        $tab = 'produtos';
        $editId = 0;
    } elseif ($action === 'delete_produto') {
        $stmt = $pdo->prepare('DELETE FROM produtos_review WHERE id = :id');
        $stmt->execute(['id' => (int)$_POST['id']]);
        $mensagem = 'Produto removido.';
        $tab = 'produtos';
    } elseif ($action === 'save_autor') {
        $id = (int)($_POST['id'] ?? 0);
        $data = [
            'nome_completo' => trim((string)$_POST['nome_completo']),
            'slug' => trim((string)$_POST['slug']),
            'cargo' => trim((string)$_POST['cargo']),
            'bio_curta' => trim((string)$_POST['bio_curta']),
            'foto_url' => trim((string)$_POST['foto_url']),
            'linkedin_url' => trim((string)$_POST['linkedin_url']),
        ];
        if ($id > 0) {
            $data['id'] = $id;
            $pdo->prepare('UPDATE autores SET nome_completo=:nome_completo, slug=:slug, cargo=:cargo, bio_curta=:bio_curta, foto_url=:foto_url, linkedin_url=:linkedin_url WHERE id=:id')->execute($data);
            $mensagem = 'Autor atualizado.';
        } else {
            $pdo->prepare('INSERT INTO autores (nome_completo, slug, cargo, bio_curta, foto_url, linkedin_url) VALUES (:nome_completo, :slug, :cargo, :bio_curta, :foto_url, :linkedin_url)')->execute($data);
            $mensagem = 'Autor cadastrado.';
        }
        $tab = 'autores';
        $editId = 0;
    } elseif ($action === 'delete_autor') {
        $id = (int)$_POST['id'];
        $check = $pdo->prepare('SELECT COUNT(*) FROM artigos WHERE autor_id = :id');
        $check->execute(['id' => $id]);
        if ((int)$check->fetchColumn() > 0) {
            $erro = 'Não é possível excluir autor vinculado a artigos existentes.';
        } else {
            $pdo->prepare('DELETE FROM autores WHERE id = :id')->execute(['id' => $id]);
            $mensagem = 'Autor excluído.';
        }
        $tab = 'autores';
    } elseif ($action === 'save_categoria') {
        $id = (int)($_POST['id'] ?? 0);
        $data = [
            'nome' => trim((string)$_POST['nome']),
            'slug' => trim((string)$_POST['slug']),
            'descricao_seo' => trim((string)$_POST['descricao_seo']),
        ];
        if ($id > 0) {
            $data['id'] = $id;
            $pdo->prepare('UPDATE categorias SET nome=:nome, slug=:slug, descricao_seo=:descricao_seo WHERE id=:id')->execute($data);
            $mensagem = 'Categoria atualizada.';
        } else {
            $pdo->prepare('INSERT INTO categorias (nome, slug, descricao_seo) VALUES (:nome, :slug, :descricao_seo)')->execute($data);
            $mensagem = 'Categoria criada.';
        }
        $tab = 'categorias';
        $editId = 0;
    } elseif ($action === 'delete_categoria') {
        $id = (int)$_POST['id'];
        $check = $pdo->prepare('SELECT COUNT(*) FROM artigos WHERE categoria_id = :id');
        $check->execute(['id' => $id]);
        if ((int)$check->fetchColumn() > 0) {
            $erro = 'Não é possível excluir categoria com artigos vinculados.';
        } else {
            $pdo->prepare('DELETE FROM categorias WHERE id = :id')->execute(['id' => $id]);
            $mensagem = 'Categoria excluída.';
        }
        $tab = 'categorias';
    }
}

$artigos = $pdo->query('SELECT a.*, c.nome AS categoria_nome, au.nome_completo AS autor_nome FROM artigos a LEFT JOIN categorias c ON c.id=a.categoria_id LEFT JOIN autores au ON au.id=a.autor_id ORDER BY a.id DESC')->fetchAll();
$produtos = $pdo->query('SELECT p.*, a.titulo_h1 AS artigo_titulo FROM produtos_review p LEFT JOIN artigos a ON a.id=p.artigo_id ORDER BY p.artigo_id ASC, p.posicao_ranking ASC')->fetchAll();
$autores = $pdo->query('SELECT * FROM autores ORDER BY id ASC')->fetchAll();
$categorias = $pdo->query('SELECT * FROM categorias ORDER BY id ASC')->fetchAll();

$editArtigo = ($tab === 'artigos' && $editId > 0) ? current(array_filter($artigos, fn($x) => (int)$x['id'] === $editId)) : null;
$editProduto = ($tab === 'produtos' && $editId > 0) ? current(array_filter($produtos, fn($x) => (int)$x['id'] === $editId)) : null;
$editAutor = ($tab === 'autores' && $editId > 0) ? current(array_filter($autores, fn($x) => (int)$x['id'] === $editId)) : null;
$editCategoria = ($tab === 'categorias' && $editId > 0) ? current(array_filter($categorias, fn($x) => (int)$x['id'] === $editId)) : null;

$csrfToken = generateCsrfToken();
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="robots" content="noindex, nofollow">
  <title>Painel Administrativo — <?= e(SITE_NAME) ?></title>
  <link rel="stylesheet" href="<?= e(baseUrl('assets/css/style.css')) ?>">
</head>
<body>
  <header class="site-header">
    <div class="container">
      <nav class="navbar">
        <span class="brand-logo">CasaFácil <span class="brand-logo__accent">Admin</span></span>
        <div style="display:flex;align-items:center;gap:1rem;">
          <span style="font-size:0.85rem;color:var(--text-secondary);">Olá, <?= e($admin['nome']) ?></span>
          <a href="<?= e(baseUrl()) ?>" target="_blank" class="btn-table-secondary">Ver Portal</a>
          <a href="logout.php" class="btn-table-cta">Sair</a>
        </div>
      </nav>
    </div>
  </header>

  <main class="section">
    <div class="container">
      <?php if ($mensagem !== ''): ?>
        <div style="background:var(--pros-bg);color:var(--pros-text);padding:0.85rem 1.25rem;border-radius:10px;font-weight:700;margin-bottom:1.25rem;">
          <?= e($mensagem) ?>
        </div>
      <?php endif; ?>
      <?php if ($erro !== ''): ?>
        <div style="background:var(--cons-bg);color:var(--cons-text);padding:0.85rem 1.25rem;border-radius:10px;font-weight:700;margin-bottom:1.25rem;">
          <?= e($erro) ?>
        </div>
      <?php endif; ?>

      <div class="category-bar" style="justify-content:flex-start;margin-bottom:1.75rem;">
        <a href="?tab=artigos" class="category-pill <?= $tab === 'artigos' ? 'category-pill--active' : '' ?>">Artigos (<?= count($artigos) ?>)</a>
        <a href="?tab=produtos" class="category-pill <?= $tab === 'produtos' ? 'category-pill--active' : '' ?>">Produtos Ranking (<?= count($produtos) ?>)</a>
        <a href="?tab=autores" class="category-pill <?= $tab === 'autores' ? 'category-pill--active' : '' ?>">Autores E-E-A-T (<?= count($autores) ?>)</a>
        <a href="?tab=categorias" class="category-pill <?= $tab === 'categorias' ? 'category-pill--active' : '' ?>">Categorias (<?= count($categorias) ?>)</a>
      </div>

      <?php if ($tab === 'artigos'): ?>
        <div class="table-scroll" style="margin-bottom:2rem;">
          <table class="compare-table">
            <thead><tr><th>ID</th><th>Título H1</th><th>Slug</th><th>Categoria</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
              <?php foreach ($artigos as $a): ?>
              <tr>
                <td>#<?= (int)$a['id'] ?></td>
                <td><strong><?= e($a['titulo_h1']) ?></strong></td>
                <td><code>/<?= e($a['slug']) ?></code></td>
                <td><?= e($a['categoria_nome']) ?></td>
                <td><?= e($a['status']) ?></td>
                <td style="display:flex;gap:0.5rem;">
                  <a href="?tab=artigos&edit=<?= (int)$a['id'] ?>" class="btn-table-secondary">Editar</a>
                  <form method="post" style="display:inline;">
                    <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
                    <input type="hidden" name="action" value="delete_artigo">
                    <input type="hidden" name="id" value="<?= (int)$a['id'] ?>">
                    <button type="submit" class="btn-table-secondary" onclick="return confirm('Excluir este artigo?')">Excluir</button>
                  </form>
                </td>
              </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <form method="post" style="background:#fff;padding:1.5rem;border:1px solid var(--border-subtle);border-radius:12px;display:grid;gap:1rem;">
          <h2><?= $editArtigo ? 'Editar Artigo #' . (int)$editArtigo['id'] : 'Novo Artigo' ?></h2>
          <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
          <input type="hidden" name="action" value="save_artigo">
          <input type="hidden" name="id" value="<?= (int)($editArtigo['id'] ?? 0) ?>">
          <input name="titulo_h1" value="<?= e($editArtigo['titulo_h1'] ?? '') ?>" placeholder="Título H1" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="slug" value="<?= e($editArtigo['slug'] ?? '') ?>" placeholder="slug-amigavel" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="meta_title" value="<?= e($editArtigo['meta_title'] ?? '') ?>" placeholder="Meta Title (SEO)" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="meta_description" value="<?= e($editArtigo['meta_description'] ?? '') ?>" placeholder="Meta Description (SEO)" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <textarea name="resumo_snippet" placeholder="Resumo direto para Posição Zero" rows="3" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;"><?= e($editArtigo['resumo_snippet'] ?? '') ?></textarea>
          <textarea name="conteudo_html" placeholder="Conteúdo HTML" rows="5" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;"><?= e($editArtigo['conteudo_html'] ?? '') ?></textarea>
          <input name="imagem_destaque_url" value="<?= e($editArtigo['imagem_destaque_url'] ?? '') ?>" placeholder="URL da imagem destaque (.webp)" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="imagem_alt_text" value="<?= e($editArtigo['imagem_alt_text'] ?? '') ?>" placeholder="Texto Alt da imagem" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <select name="categoria_id" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <?php foreach ($categorias as $c): ?>
              <option value="<?= (int)$c['id'] ?>" <?= ((int)($editArtigo['categoria_id'] ?? 0) === (int)$c['id']) ? 'selected' : '' ?>><?= e($c['nome']) ?></option>
            <?php endforeach; ?>
          </select>
          <select name="autor_id" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <?php foreach ($autores as $au): ?>
              <option value="<?= (int)$au['id'] ?>" <?= ((int)($editArtigo['autor_id'] ?? 0) === (int)$au['id']) ? 'selected' : '' ?>><?= e($au['nome_completo']) ?></option>
            <?php endforeach; ?>
          </select>
          <textarea name="faq_json" placeholder='[{"pergunta":"...","resposta":"..."}]' rows="3" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;"><?= e($editArtigo['faq_json'] ?? '[]') ?></textarea>
          <label><input type="checkbox" name="destaque_home" value="1" <?= (!$editArtigo || !empty($editArtigo['destaque_home'])) ? 'checked' : '' ?>> Destacar na Home</label>
          <select name="status" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <option value="publicado" <?= (($editArtigo['status'] ?? 'publicado') === 'publicado') ? 'selected' : '' ?>>Publicado</option>
            <option value="rascunho" <?= (($editArtigo['status'] ?? '') === 'rascunho') ? 'selected' : '' ?>>Rascunho</option>
          </select>
          <div style="display:flex;gap:0.75rem;">
            <button type="submit" class="btn-cta btn-cta--amazon" style="border:none;"><?= $editArtigo ? 'Atualizar Artigo' : 'Salvar Artigo' ?></button>
            <?php if ($editArtigo): ?><a href="?tab=artigos" class="btn-table-secondary">Cancelar</a><?php endif; ?>
          </div>
        </form>

      <?php elseif ($tab === 'produtos'): ?>
        <div class="table-scroll" style="margin-bottom:2rem;">
          <table class="compare-table">
            <thead><tr><th>Rank</th><th>Produto</th><th>Selo</th><th>Nota</th><th>Artigo</th><th>Ações</th></tr></thead>
            <tbody>
              <?php foreach ($produtos as $p): ?>
              <tr>
                <td>#<?= (int)$p['posicao_ranking'] ?></td>
                <td><strong><?= e($p['nome_produto']) ?></strong></td>
                <td><?= e($p['selo_destaque']) ?></td>
                <td><?= e((string)$p['nota_avaliacao']) ?></td>
                <td><?= e($p['artigo_titulo']) ?></td>
                <td style="display:flex;gap:0.5rem;">
                  <a href="?tab=produtos&edit=<?= (int)$p['id'] ?>" class="btn-table-secondary">Editar</a>
                  <form method="post" style="display:inline;">
                    <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
                    <input type="hidden" name="action" value="delete_produto">
                    <input type="hidden" name="id" value="<?= (int)$p['id'] ?>">
                    <button type="submit" class="btn-table-secondary" onclick="return confirm('Excluir produto?')">Excluir</button>
                  </form>
                </td>
              </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>

        <form method="post" style="background:#fff;padding:1.5rem;border:1px solid var(--border-subtle);border-radius:12px;display:grid;gap:1rem;">
          <h2><?= $editProduto ? 'Editar Produto #' . (int)$editProduto['id'] : 'Adicionar Produto ao Ranking' ?></h2>
          <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
          <input type="hidden" name="action" value="save_produto">
          <input type="hidden" name="id" value="<?= (int)($editProduto['id'] ?? 0) ?>">
          <select name="artigo_id" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <?php foreach ($artigos as $a): ?>
              <option value="<?= (int)$a['id'] ?>" <?= ((int)($editProduto['artigo_id'] ?? 0) === (int)$a['id']) ? 'selected' : '' ?>><?= e($a['titulo_h1']) ?></option>
            <?php endforeach; ?>
          </select>
          <input name="posicao_ranking" type="number" min="1" value="<?= (int)($editProduto['posicao_ranking'] ?? 1) ?>" placeholder="Posição" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="nome_produto" value="<?= e($editProduto['nome_produto'] ?? '') ?>" placeholder="Nome do Produto" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="selo_destaque" value="<?= e($editProduto['selo_destaque'] ?? '') ?>" placeholder="Selo (ex: Melhor Custo-Benefício)" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="imagem_produto_url" value="<?= e($editProduto['imagem_produto_url'] ?? '') ?>" placeholder="URL da imagem" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="especificacao_principal" value="<?= e($editProduto['especificacao_principal'] ?? '') ?>" placeholder="Especificação principal" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:0.75rem;">
            <input name="capacidade_label" value="<?= e($editProduto['capacidade_label'] ?? '') ?>" placeholder="Capacidade (ex: 5,5 L)" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <input name="potencia_label" value="<?= e($editProduto['potencia_label'] ?? '') ?>" placeholder="Potência (ex: 1900 W)" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <input name="painel_label" value="<?= e($editProduto['painel_label'] ?? '') ?>" placeholder="Painel" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <input name="ruido_label" value="<?= e($editProduto['ruido_label'] ?? '') ?>" placeholder="Ruído (ex: 54 dB)" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
            <input name="preco_medio" type="number" step="0.01" value="<?= e((string)($editProduto['preco_medio'] ?? '399')) ?>" placeholder="Preço médio" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          </div>
          <textarea name="pros_lista" placeholder="Prós (1 por linha)" rows="3" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;"><?= e($editProduto['pros_lista'] ?? '') ?></textarea>
          <textarea name="contras_lista" placeholder="Contras (1 por linha)" rows="2" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;"><?= e($editProduto['contras_lista'] ?? '') ?></textarea>
          <input name="nota_avaliacao" type="number" step="0.1" min="0" max="10" value="<?= e((string)($editProduto['nota_avaliacao'] ?? '9.0')) ?>" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="link_afiliado_amazon" value="<?= e($editProduto['link_afiliado_amazon'] ?? '') ?>" placeholder="Link afiliado Amazon" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="link_afiliado_mercadolivre" value="<?= e($editProduto['link_afiliado_mercadolivre'] ?? '') ?>" placeholder="Link afiliado Mercado Livre" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="link_afiliado_shopee" value="<?= e($editProduto['link_afiliado_shopee'] ?? '') ?>" placeholder="Link afiliado Shopee" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <div style="display:flex;gap:0.75rem;">
            <button type="submit" class="btn-cta btn-cta--amazon" style="border:none;"><?= $editProduto ? 'Atualizar Produto' : 'Salvar Produto' ?></button>
            <?php if ($editProduto): ?><a href="?tab=produtos" class="btn-table-secondary">Cancelar</a><?php endif; ?>
          </div>
        </form>

      <?php elseif ($tab === 'autores'): ?>
        <div class="table-scroll" style="margin-bottom:2rem;">
          <table class="compare-table">
            <thead><tr><th>Nome</th><th>Cargo</th><th>Slug</th><th>Ações</th></tr></thead>
            <tbody>
              <?php foreach ($autores as $au): ?>
                <tr>
                  <td><strong><?= e($au['nome_completo']) ?></strong></td>
                  <td><?= e($au['cargo']) ?></td>
                  <td><code><?= e($au['slug']) ?></code></td>
                  <td style="display:flex;gap:0.5rem;">
                    <a href="?tab=autores&edit=<?= (int)$au['id'] ?>" class="btn-table-secondary">Editar</a>
                    <form method="post" style="display:inline;">
                      <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
                      <input type="hidden" name="action" value="delete_autor">
                      <input type="hidden" name="id" value="<?= (int)$au['id'] ?>">
                      <button type="submit" class="btn-table-secondary" onclick="return confirm('Excluir autor?')">Excluir</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
        <form method="post" style="background:#fff;padding:1.5rem;border:1px solid var(--border-subtle);border-radius:12px;display:grid;gap:1rem;">
          <h2><?= $editAutor ? 'Editar Autor' : 'Novo Autor (E-E-A-T)' ?></h2>
          <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
          <input type="hidden" name="action" value="save_autor">
          <input type="hidden" name="id" value="<?= (int)($editAutor['id'] ?? 0) ?>">
          <input name="nome_completo" value="<?= e($editAutor['nome_completo'] ?? '') ?>" placeholder="Nome completo" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="slug" value="<?= e($editAutor['slug'] ?? '') ?>" placeholder="slug-do-autor" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="cargo" value="<?= e($editAutor['cargo'] ?? '') ?>" placeholder="Cargo técnico" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <textarea name="bio_curta" placeholder="Biografia curta" rows="3" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;"><?= e($editAutor['bio_curta'] ?? '') ?></textarea>
          <input name="foto_url" value="<?= e($editAutor['foto_url'] ?? '') ?>" placeholder="URL da foto" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="linkedin_url" value="<?= e($editAutor['linkedin_url'] ?? '') ?>" placeholder="URL LinkedIn" style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <div style="display:flex;gap:0.75rem;">
            <button type="submit" class="btn-cta btn-cta--amazon" style="border:none;"><?= $editAutor ? 'Atualizar Autor' : 'Salvar Autor' ?></button>
            <?php if ($editAutor): ?><a href="?tab=autores" class="btn-table-secondary">Cancelar</a><?php endif; ?>
          </div>
        </form>

      <?php elseif ($tab === 'categorias'): ?>
        <div class="table-scroll" style="margin-bottom:2rem;">
          <table class="compare-table">
            <thead><tr><th>Nome</th><th>Slug</th><th>Descrição SEO</th><th>Ações</th></tr></thead>
            <tbody>
              <?php foreach ($categorias as $c): ?>
                <tr>
                  <td><strong><?= e($c['nome']) ?></strong></td>
                  <td><code><?= e($c['slug']) ?></code></td>
                  <td><?= e($c['descricao_seo']) ?></td>
                  <td style="display:flex;gap:0.5rem;">
                    <a href="?tab=categorias&edit=<?= (int)$c['id'] ?>" class="btn-table-secondary">Editar</a>
                    <form method="post" style="display:inline;">
                      <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
                      <input type="hidden" name="action" value="delete_categoria">
                      <input type="hidden" name="id" value="<?= (int)$c['id'] ?>">
                      <button type="submit" class="btn-table-secondary" onclick="return confirm('Excluir categoria?')">Excluir</button>
                    </form>
                  </td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
        <form method="post" style="background:#fff;padding:1.5rem;border:1px solid var(--border-subtle);border-radius:12px;display:grid;gap:1rem;">
          <h2><?= $editCategoria ? 'Editar Categoria' : 'Nova Categoria' ?></h2>
          <input type="hidden" name="csrf_token" value="<?= e($csrfToken) ?>">
          <input type="hidden" name="action" value="save_categoria">
          <input type="hidden" name="id" value="<?= (int)($editCategoria['id'] ?? 0) ?>">
          <input name="nome" value="<?= e($editCategoria['nome'] ?? '') ?>" placeholder="Nome da categoria" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="slug" value="<?= e($editCategoria['slug'] ?? '') ?>" placeholder="slug-categoria" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <input name="descricao_seo" value="<?= e($editCategoria['descricao_seo'] ?? '') ?>" placeholder="Descrição SEO" required style="padding:0.6rem;border:1px solid var(--border-subtle);border-radius:8px;">
          <div style="display:flex;gap:0.75rem;">
            <button type="submit" class="btn-cta btn-cta--amazon" style="border:none;"><?= $editCategoria ? 'Atualizar Categoria' : 'Salvar Categoria' ?></button>
            <?php if ($editCategoria): ?><a href="?tab=categorias" class="btn-table-secondary">Cancelar</a><?php endif; ?>
          </div>
        </form>
      <?php endif; ?>
    </div>
  </main>
</body>
</html>
