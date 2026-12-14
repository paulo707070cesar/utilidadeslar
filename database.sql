-- CasaFácil Reviews — importação para banco já criado no hPanel/phpMyAdmin.
-- Selecione o banco de destino antes de importar este arquivo.

-- ----------------------------------------------------------------------------
-- 1. Tabela: autores (Fortalece E-E-A-T com especialistas reais)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `autores` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nome_completo` VARCHAR(120) NOT NULL,
  `slug` VARCHAR(140) NOT NULL,
  `cargo` VARCHAR(150) NOT NULL,
  `bio_curta` TEXT NOT NULL,
  `foto_url` VARCHAR(500) NOT NULL,
  `linkedin_url` VARCHAR(500) DEFAULT NULL,
  `criado_em` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_autores_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. Tabela: categorias (Arquitetura de Silos / Hub de Links Internos)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categorias` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(100) NOT NULL,
  `slug` VARCHAR(120) NOT NULL,
  `descricao_seo` VARCHAR(320) NOT NULL,
  `criado_em` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_categorias_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. Tabela: artigos (Reviews, Guias de Compra, Snippets e FAQs)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `artigos` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `titulo_h1` VARCHAR(220) NOT NULL,
  `slug` VARCHAR(180) NOT NULL,
  `meta_title` VARCHAR(160) NOT NULL,
  `meta_description` VARCHAR(320) NOT NULL,
  `resumo_snippet` TEXT NOT NULL COMMENT 'Resposta direta para posição zero / Featured Snippet',
  `conteudo_html` LONGTEXT NOT NULL,
  `imagem_destaque_url` VARCHAR(500) NOT NULL,
  `imagem_alt_text` VARCHAR(220) NOT NULL,
  `categoria_id` INT UNSIGNED NOT NULL,
  `autor_id` INT UNSIGNED NOT NULL,
  `data_publicacao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `data_atualizacao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `destaque_home` TINYINT(1) NOT NULL DEFAULT 0,
  `faq_json` JSON DEFAULT NULL COMMENT 'Array JSON [{"pergunta":"...","resposta":"..."}] para Schema FAQPage',
  `status` ENUM('rascunho', 'publicado') NOT NULL DEFAULT 'publicado',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_artigos_slug` (`slug`),
  KEY `idx_artigos_categoria` (`categoria_id`),
  KEY `idx_artigos_autor` (`autor_id`),
  KEY `idx_artigos_status_home` (`status`, `destaque_home`),
  CONSTRAINT `fk_artigos_categoria`
    FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_artigos_autor`
    FOREIGN KEY (`autor_id`) REFERENCES `autores` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. Tabela: produtos_review (Produtos avaliados e rankeados em cada artigo)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `produtos_review` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `artigo_id` INT UNSIGNED NOT NULL,
  `posicao_ranking` TINYINT UNSIGNED NOT NULL,
  `nome_produto` VARCHAR(180) NOT NULL,
  `selo_destaque` VARCHAR(80) NOT NULL COMMENT 'Ex: #1 Melhor Geral, Melhor Custo-Benefício',
  `imagem_produto_url` VARCHAR(500) NOT NULL,
  `especificacao_principal` VARCHAR(255) NOT NULL,
  `capacidade_label` VARCHAR(40) DEFAULT NULL,
  `potencia_label` VARCHAR(40) DEFAULT NULL,
  `painel_label` VARCHAR(60) DEFAULT NULL,
  `ruido_label` VARCHAR(40) DEFAULT NULL,
  `preco_medio` DECIMAL(10,2) DEFAULT NULL COMMENT 'Não exibir como preço atual; manter NULL sem integração de atualização',
  `pros_lista` TEXT NOT NULL COMMENT 'Um item por linha',
  `contras_lista` TEXT NOT NULL COMMENT 'Um item por linha',
  `nota_avaliacao` DECIMAL(3,1) DEFAULT NULL COMMENT 'Campo legado; não publicar sem metodologia e evidências documentadas',
  `link_afiliado_amazon` VARCHAR(600) DEFAULT NULL,
  `link_afiliado_mercadolivre` VARCHAR(600) DEFAULT NULL,
  `link_afiliado_shopee` VARCHAR(600) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_produtos_artigo_rank` (`artigo_id`, `posicao_ranking`),
  CONSTRAINT `fk_produtos_artigo`
    FOREIGN KEY (`artigo_id`) REFERENCES `artigos` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. Tabela: usuarios_admin (Autenticação segura do painel /admin)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `usuarios_admin` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(180) NOT NULL,
  `nome` VARCHAR(120) NOT NULL,
  `senha_hash` VARCHAR(255) NOT NULL COMMENT 'Gerado via password_hash(..., PASSWORD_DEFAULT)',
  `criado_em` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Dados Iniciais de Demonstração (Seed)
-- ============================================================================

INSERT INTO `autores` (`id`, `nome_completo`, `slug`, `cargo`, `bio_curta`, `foto_url`, `linkedin_url`) VALUES
(1, 'Redação Utilidades do Lar', 'redacao-utilidades-do-lar', 'Equipe editorial', 'Equipe responsável pela organização de guias de compra e comparativos de utilidades domésticas. As informações são apresentadas como pesquisa editorial e devem ser conferidas nos canais oficiais dos fabricantes e vendedores.', '', NULL),
(2, 'Equipe Utilidades do Lar', 'equipe-utilidades-do-lar', 'Conteúdo e pesquisa', 'Equipe de conteúdo responsável por reunir informações públicas e especificações de produtos para apoiar a comparação de opções. Não declaramos testes laboratoriais ou medições próprias sem documentação publicada.', '', NULL);

INSERT INTO `categorias` (`id`, `nome`, `slug`, `descricao_seo`) VALUES
(1, 'Cozinha', 'cozinha', 'Guias de compra e comparativos editoriais de air fryers, cafeteiras, panelas elétricas e utensílios de cozinha.'),
(2, 'Limpeza', 'limpeza', 'Guias de compra de robôs aspiradores, aspiradores verticais e lavadoras de alta pressão para uso residencial.'),
(3, 'Organização', 'organizacao', 'Guias de compra de potes herméticos, organizadores de despensa, armários e soluções modulares para casa.'),
(4, 'Eletroportáteis', 'eletroportateis', 'Guias editoriais sobre características, especificações e critérios de escolha de eletroportáteis.');

INSERT INTO `artigos` (`id`, `titulo_h1`, `slug`, `meta_title`, `meta_description`, `resumo_snippet`, `conteudo_html`, `imagem_destaque_url`, `imagem_alt_text`, `categoria_id`, `autor_id`, `data_publicacao`, `data_atualizacao`, `destaque_home`, `faq_json`, `status`) VALUES
(1,
 'Air Fryers em 2026: modelos e critérios para comparar',
 'melhor-air-fryer-2026',
 'Melhores Air Fryers de 2026: comparação de modelos — Utilidades do Lar',
 'Compare capacidade, potência, recursos e especificações de air fryers. Consulte preço e disponibilidade diretamente nas lojas.',
 'A escolha de uma air fryer depende da capacidade, potência, espaço disponível e facilidade de limpeza. Neste guia, organizamos modelos e especificações para ajudar na comparação. Confira preços e disponibilidade diretamente nas lojas parceiras.',
 '<p>Este guia reúne informações cadastradas sobre modelos de air fryer disponíveis no mercado brasileiro. As especificações devem ser conferidas também na página oficial de cada fabricante, pois podem variar por versão e voltagem.</p><h2>Como comparar as air fryers</h2><p>Observe a capacidade do cesto, a potência, as dimensões, o tipo de painel, a facilidade de limpeza e a disponibilidade de assistência técnica. Não atribuímos resultados de testes práticos sem documentação de ensaio.</p><h3>Qual capacidade escolher para sua casa?</h3><p>A capacidade ideal depende do número de pessoas, do tipo de preparo e do espaço disponível. Confira a capacidade útil e as dimensões informadas pelo fabricante antes de escolher.</p>',
 '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
 'Air fryer digital preta em bancada de cozinha com cesto de batatas douradas',
 1, 1, '2026-01-15 09:00:00', '2026-12-06 10:30:00', 1,
 '[{"pergunta":"Qual a melhor air fryer custo-benefício de 2026?","resposta":"Compare capacidade, potência, recursos e preço atualizado diretamente na loja. A melhor opção depende do tamanho da família e da frequência de uso."},{"pergunta":"Air fryer com painel digital estraga mais fácil que a analógica?","resposta":"Painéis digitais e analógicos têm formas diferentes de operação. Compare os recursos, a garantia e as orientações de uso de cada fabricante."},{"pergunta":"Como evitar que o antiaderente do cesto descasque?","resposta":"Evite choques térmicos colocando o cesto quente direto na água fria, nunca utilize o lado abrasivo da esponja e prefira espátulas de silicone ao retirar alimentos."}]',
 'publicado'),
(2,
 'Robôs Aspiradores com Mapeamento Laser: como escolher em 2026',
 'melhores-robos-aspiradores-2026',
 'Robôs Aspiradores com LiDAR: como escolher em 2026 — Utilidades do Lar',
 'Entenda como funciona o mapeamento LiDAR e quais características comparar ao escolher um robô aspirador para sua casa.',
 'O mapeamento <strong>LiDAR</strong> usa sensores a laser para ajudar o robô a mapear ambientes. Recursos, autonomia e retomada após recarga variam conforme o modelo e devem ser confirmados na ficha do fabricante.',
 '<p>Antes de comprar, compare o tipo de navegação, autonomia declarada, altura do aparelho, capacidade do reservatório, compatibilidade com o aplicativo e disponibilidade de peças. Não apresentamos resultados de testes práticos sem registros verificáveis.</p>',
 '/src/assets/images/guide_robot_vacuum_1796601171385.jpg',
 'Robô aspirador preto limpando piso de madeira em sala iluminada',
 2, 2, '2026-02-10 11:00:00', '2026-11-28 14:15:00', 1,
 '[{"pergunta":"Robô aspirador substitui a vassoura e o aspirador tradicional?","resposta":"Para manutenção diária de poeira, cabelos e pelos de pets, sim. Para cantos altos, estofados e sujeiras pesadas ocasionais, um aspirador vertical complementar continua útil."}]',
 'publicado'),
(3,
 'Potes Herméticos para Despensa: como comparar vidro e acrílico',
 'organizadores-hermeticos-despensa',
 'Potes Herméticos para Despensa: como comparar vidro e acrílico — Utilidades do Lar',
 'Veja quais características observar na escolha de potes herméticos de vidro ou acrílico para organizar a despensa.',
 'O vidro e o acrílico têm características diferentes de peso, transparência e manuseio. Confira a composição, a vedação, as instruções de limpeza e as informações de segurança fornecidas pelo fabricante.',
 '<p>Ao comparar potes para despensa, observe o material, o tipo de tampa, a presença de anel de vedação, as dimensões e se o produto pode ser lavado em lava-louças. O desempenho de vedação deve ser confirmado nas informações do fabricante.</p>',
 '/src/assets/images/guide_kitchen_org_1796601171970.jpg',
 'Despensa organizada com potes herméticos transparentes e etiquetas em prateleiras de madeira',
 3, 1, '2026-03-04 08:30:00', '2026-11-20 16:00:00', 1,
 '[{"pergunta":"Pote hermético evita carunchos e umidade no arroz e café?","resposta":"A vedação depende do projeto e do estado da tampa e do anel de vedação. Confira as orientações do fabricante e mantenha o conjunto limpo e íntegro."}]',
 'publicado');

INSERT INTO `produtos_review` (`artigo_id`, `posicao_ranking`, `nome_produto`, `selo_destaque`, `imagem_produto_url`, `especificacao_principal`, `capacidade_label`, `potencia_label`, `painel_label`, `ruido_label`, `preco_medio`, `pros_lista`, `contras_lista`, `nota_avaliacao`, `link_afiliado_amazon`, `link_afiliado_mercadolivre`, `link_afiliado_shopee`) VALUES
(1, 1, 'Philips Walita Série 3000 XL', 'Modelo em destaque', 'https://lh3.googleusercontent.com/aida/ALJJyrDN8Jd1DNue9JrvV-ajfPFXMhFHT9xNikubQcIzZNt3biHA_gMLLac7H8w7VH42pb1KHYR7D2jncFXQ2fsOquPm_60H6oGSujt-qARkyCiFIz6r1gSmvCaNKXbdWx7a9gbfyC57sSdbEcPrgsP6wd3yy9mPStzeviSZqi0V2SkG2ZRAv1rEUNBFxmI27ZyKltGKTfdpGKvAhuUa9R-iV1cBdmO5Q6tRTmn-oF1ay7dY5UYiaU25', 'Tecnologia RapidAir · Garantia 2 anos', '6,2 L', '2000 W', 'Digital Touch', NULL, NULL,
 "Compare as características informadas no cadastro e confirme a ficha técnica do modelo exato no site do fabricante.",
 "Confirme versão, voltagem, garantia, dimensões e disponibilidade antes de comprar.",
 NULL, NULL, 'https://lista.mercadolivre.com.br/philips-walita-serie-3000-xl', 'https://shopee.com.br/search?keyword=philips+walita+3000+xl'),

(1, 2, 'Mondial Grand Family Inox', 'Alternativa para comparar', 'https://lh3.googleusercontent.com/aida/ALJJyrAMYiZjIoVXs0rhzOtvxIOg7MnBfqk945mNBAl0P6mKdTOd1x1DHLO75zepQaeEn4WVzfX-4VdqstdcbeI3m_CXfbX5uCxNPikp6ebRQhDNZlUElx2jFyl4ANSq38KQkYeX90Kq75SWom8fsYqWjr6YUUDMHm4VNpbtEXHSCBzkzlrxxq92JOwNZgPwX7zDeMR5hgqF5_IkYIvcPmu20T-672_Gx2B42ZxRIg9rk2oV-We1UrwA', 'Cesto quadrado · Antiaderente Duraflon', '5,5 L', '1900 W', 'Analógico', NULL, NULL,
 "Compare as características informadas no cadastro e confirme a ficha técnica do modelo exato no site do fabricante.",
 "Confirme versão, voltagem, garantia, dimensões e disponibilidade antes de comprar.",
 NULL, NULL, 'https://lista.mercadolivre.com.br/mondial-grand-family-inox', 'https://shopee.com.br/search?keyword=mondial+grand+family+inox'),

(1, 3, 'Oster Compact Digital 4L', 'Opção compacta', 'https://lh3.googleusercontent.com/aida/ALJJyrDQ6EK1Oe5kv3jStxnxmAPb9SCdw6FhLft4BEpHOTKZQ0dV9g9NiqecnMFK4CZnVdelgYkK41r38YFGtCYkNBWPBbJVh6epcJ2QbUwCHHnJM75Yk3ePYhWIK72ja5CecuAlCHNWK0J351iiQoGe3Xe1e_JsucVchZ0JF4Tf1u1CkXj4yppTeLEat0beX0LOWH2j73zCCNLFs3gRkTrCDT51upsBmmamhuF65A0SqCLXvRIW', '8 predefinições · Corpo estreito', '4,0 L', '1500 W', 'Digital Touch', NULL, NULL,
 "Compare as características informadas no cadastro e confirme a ficha técnica do modelo exato no site do fabricante.",
 "Confirme versão, voltagem, garantia, dimensões e disponibilidade antes de comprar.",
 NULL, NULL, 'https://lista.mercadolivre.com.br/oster-compact-digital-4l', 'https://shopee.com.br/search?keyword=oster+compact+digital+4l'),

(1, 4, 'Electrolux Efficient EAF30', 'Opção para comparar', 'https://lh3.googleusercontent.com/aida/ALJJyrDQ6EK1Oe5kv3jStxnxmAPb9SCdw6FhLft4BEpHOTKZQ0dV9g9NiqecnMFK4CZnVdelgYkK41r38YFGtCYkNBWPBbJVh6epcJ2QbUwCHHnJM75Yk3ePYhWIK72ja5CecuAlCHNWK0J351iiQoGe3Xe1e_JsucVchZ0JF4Tf1u1CkXj4yppTeLEat0beX0LOWH2j73zCCNLFs3gRkTrCDT51upsBmmamhuF65A0SqCLXvRIW', 'Desligamento automático · Boa vedação', '4,0 L', '1400 W', 'Analógico', NULL, NULL,
 "Compare as características informadas no cadastro e confirme a ficha técnica do modelo exato no site do fabricante.",
 "Confirme versão, voltagem, garantia, dimensões e disponibilidade antes de comprar.",
 NULL, NULL, 'https://lista.mercadolivre.com.br/electrolux-efficient-eaf30', 'https://shopee.com.br/search?keyword=electrolux+efficient+eaf30'),

(1, 5, 'Midea Dual Cyclone 5L', 'Opção de 5 L', 'https://lh3.googleusercontent.com/aida/ALJJyrAMYiZjIoVXs0rhzOtvxIOg7MnBfqk945mNBAl0P6mKdTOd1x1DHLO75zepQaeEn4WVzfX-4VdqstdcbeI3m_CXfbX5uCxNPikp6ebRQhDNZlUElx2jFyl4ANSq38KQkYeX90Kq75SWom8fsYqWjr6YUUDMHm4VNpbtEXHSCBzkzlrxxq92JOwNZgPwX7zDeMR5hgqF5_IkYIvcPmu20T-672_Gx2B42ZxRIg9rk2oV-We1UrwA', 'Bandeja coletora lavável · Trava dupla', '5,0 L', '1700 W', 'Analógico', NULL, NULL,
 "Compare as características informadas no cadastro e confirme a ficha técnica do modelo exato no site do fabricante.",
 "Confirme versão, voltagem, garantia, dimensões e disponibilidade antes de comprar.",
 NULL, NULL, 'https://lista.mercadolivre.com.br/midea-dual-cyclone-5l', 'https://shopee.com.br/search?keyword=midea+dual+cyclone+5l'),

(1, 6, 'Philco Oven 12L PFR2200P', 'Modelo tipo forno', 'https://lh3.googleusercontent.com/aida/ALJJyrDN8Jd1DNue9JrvV-ajfPFXMhFHT9xNikubQcIzZNt3biHA_gMLLac7H8w7VH42pb1KHYR7D2jncFXQ2fsOquPm_60H6oGSujt-qARkyCiFIz6r1gSmvCaNKXbdWx7a9gbfyC57sSdbEcPrgsP6wd3yy9mPStzeviSZqi0V2SkG2ZRAv1rEUNBFxmI27ZyKltGKTfdpGKvAhuUa9R-iV1cBdmO5Q6tRTmn-oF1ay7dY5UYiaU25', '2 em 1 (Forno + Fryer) · Porta visor', '12,0 L', '1800 W', 'Digital Touch', NULL, NULL,
 "Compare as características informadas no cadastro e confirme a ficha técnica do modelo exato no site do fabricante.",
 "Confirme versão, voltagem, garantia, dimensões e disponibilidade antes de comprar.",
 NULL, NULL, 'https://lista.mercadolivre.com.br/philco-oven-12l-pfr2200p', 'https://shopee.com.br/search?keyword=philco+oven+12l');
