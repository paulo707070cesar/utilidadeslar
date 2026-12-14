-- Migração editorial de integridade e transparência
-- Executar uma única vez no banco de produção, após backup.
-- Não cria dados de teste nem inventa avaliações.

UPDATE autores
SET nome_completo = 'Redação Utilidades do Lar',
    slug = 'redacao-utilidades-do-lar',
    cargo = 'Equipe editorial',
    bio_curta = 'Equipe responsável pela organização de guias de compra e comparativos de utilidades domésticas. As informações são apresentadas como pesquisa editorial e devem ser conferidas nos canais oficiais dos fabricantes e vendedores.',
    foto_url = '',
    linkedin_url = NULL
WHERE id = 1;

UPDATE autores
SET nome_completo = 'Equipe Utilidades do Lar',
    slug = 'equipe-utilidades-do-lar',
    cargo = 'Conteúdo e pesquisa',
    bio_curta = 'Equipe de conteúdo responsável por reunir informações públicas e especificações de produtos para apoiar a comparação de opções. Não declaramos testes laboratoriais ou medições próprias sem documentação publicada.',
    foto_url = '',
    linkedin_url = NULL
WHERE id = 2;

UPDATE categorias SET descricao_seo = 'Guias de compra e comparativos editoriais de air fryers, cafeteiras, panelas elétricas e utensílios de cozinha.' WHERE slug = 'cozinha';
UPDATE categorias SET descricao_seo = 'Guias de compra de robôs aspiradores, aspiradores verticais e lavadoras de alta pressão para uso residencial.' WHERE slug = 'limpeza';
UPDATE categorias SET descricao_seo = 'Guias de compra de potes herméticos, organizadores de despensa, armários e soluções modulares para casa.' WHERE slug = 'organizacao';
UPDATE categorias SET descricao_seo = 'Guias editoriais sobre características, especificações e critérios de escolha de eletroportáteis.' WHERE slug = 'eletroportateis';

UPDATE artigos
SET titulo_h1 = 'Air Fryers em 2026: modelos e critérios para comparar',
    meta_title = 'Air Fryers em 2026: modelos e critérios para comparar — Utilidades do Lar',
    meta_description = 'Compare características e especificações cadastradas de air fryers. Confirme modelo, versão, voltagem, preço e disponibilidade diretamente com fabricantes e lojas.',
    resumo_snippet = 'A escolha de uma air fryer depende da capacidade, potência, espaço disponível e facilidade de limpeza. Este guia organiza modelos e características para comparação. Confirme todas as especificações e a disponibilidade diretamente nos canais oficiais.',
    conteudo_html = '<p>Este guia reúne informações cadastradas sobre modelos de air fryer. As especificações podem variar por versão e voltagem e devem ser confirmadas na página oficial do fabricante.</p><h2>Como comparar as air fryers</h2><p>Observe capacidade, potência, dimensões, tipo de painel, facilidade de limpeza, garantia e assistência técnica. Não apresentamos resultados de testes práticos sem documentação de ensaio.</p><h3>Qual capacidade escolher para sua casa?</h3><p>A capacidade ideal depende do número de pessoas, do tipo de preparo e do espaço disponível. Confira a capacidade útil e as dimensões informadas pelo fabricante antes de escolher.</p>',
    data_atualizacao = CURRENT_TIMESTAMP
WHERE slug = 'melhor-air-fryer-2026';

UPDATE artigos
SET titulo_h1 = 'Robôs Aspiradores com Mapeamento Laser: como escolher em 2026',
    meta_title = 'Robôs Aspiradores com LiDAR: como escolher em 2026 — Utilidades do Lar',
    meta_description = 'Entenda o mapeamento LiDAR e compare autonomia declarada, altura, reservatório, aplicativo, peças e recursos dos robôs aspiradores.',
    resumo_snippet = 'O mapeamento LiDAR usa sensores a laser para ajudar o robô a mapear ambientes. Recursos, autonomia e retomada após recarga variam conforme o modelo e devem ser confirmados na ficha do fabricante.',
    conteudo_html = '<p>Antes de comprar, compare o tipo de navegação, autonomia declarada, altura do aparelho, capacidade do reservatório, compatibilidade com o aplicativo e disponibilidade de peças. Não apresentamos resultados de testes práticos sem registros verificáveis.</p>',
    data_atualizacao = CURRENT_TIMESTAMP
WHERE slug = 'melhores-robos-aspiradores-2026';

UPDATE artigos
SET titulo_h1 = 'Potes Herméticos para Despensa: como comparar vidro e acrílico',
    meta_title = 'Potes Herméticos para Despensa: vidro ou acrílico? — Utilidades do Lar',
    meta_description = 'Veja como comparar materiais, tampas, vedação, dimensões e instruções de limpeza ao escolher potes para organizar a despensa.',
    resumo_snippet = 'Vidro e acrílico têm características diferentes de peso, transparência e manuseio. Confira composição, vedação, instruções de limpeza e informações de segurança fornecidas pelo fabricante.',
    conteudo_html = '<p>Ao comparar potes para despensa, observe o material, o tipo de tampa, a presença de anel de vedação, as dimensões e se o produto pode ser lavado em lava-louças. O desempenho de vedação deve ser confirmado nas informações do fabricante.</p>',
    data_atualizacao = CURRENT_TIMESTAMP
WHERE slug = 'organizadores-hermeticos-despensa';

UPDATE artigos
SET faq_json = JSON_ARRAY(
    JSON_OBJECT('pergunta', 'Como escolher a capacidade de uma air fryer?', 'resposta', 'Considere o número de pessoas, os tipos de preparo e o espaço disponível. Confira capacidade útil e dimensões na ficha oficial do modelo.'),
    JSON_OBJECT('pergunta', 'Air fryer digital é melhor que analógica?', 'resposta', 'Os dois tipos têm formas diferentes de operação. Compare recursos, garantia, facilidade de uso e orientações do fabricante.'),
    JSON_OBJECT('pergunta', 'Como cuidar do revestimento antiaderente?', 'resposta', 'Siga o manual do fabricante para limpeza e utensílios permitidos. Evite abrasivos e procedimentos não recomendados.')
)
WHERE slug = 'melhor-air-fryer-2026';

UPDATE artigos
SET faq_json = JSON_ARRAY(
    JSON_OBJECT('pergunta', 'Robô aspirador com LiDAR é adequado para qualquer casa?', 'resposta', 'A adequação depende do layout, dos obstáculos, do tipo de piso, da altura dos móveis e dos recursos do modelo. Confira os requisitos do fabricante.')
)
WHERE slug = 'melhores-robos-aspiradores-2026';

UPDATE artigos
SET faq_json = JSON_ARRAY(
    JSON_OBJECT('pergunta', 'O que observar ao escolher potes herméticos?', 'resposta', 'Compare material, tampa, vedação, dimensões, instruções de limpeza e informações de segurança do fabricante.')
)
WHERE slug = 'organizadores-hermeticos-despensa';

ALTER TABLE produtos_review
    MODIFY nota_avaliacao DECIMAL(3,1) NULL;

UPDATE produtos_review
SET preco_medio = NULL,
    nota_avaliacao = NULL,
    ruido_label = NULL,
    link_afiliado_amazon = NULL,
    pros_lista = 'Compare as características informadas no cadastro e confirme a ficha técnica do modelo exato no site do fabricante.',
    contras_lista = 'Confirme versão, voltagem, garantia, dimensões e disponibilidade antes de comprar.'
WHERE artigo_id IN (SELECT id FROM artigos WHERE slug = 'melhor-air-fryer-2026');
