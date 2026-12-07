-- ============================================================================
-- CasaFácil Reviews — Script SQL Completo (MySQL 8.0+ / MariaDB 10.6+)
-- Compatível com hospedagem Apache/LiteSpeed na Hostinger (utf8mb4_unicode_ci)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `casafacil_reviews`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `casafacil_reviews`;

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
  `preco_medio` DECIMAL(10,2) DEFAULT NULL,
  `pros_lista` TEXT NOT NULL COMMENT 'Um item por linha',
  `contras_lista` TEXT NOT NULL COMMENT 'Um item por linha',
  `nota_avaliacao` DECIMAL(3,1) NOT NULL CHECK (`nota_avaliacao` >= 0.0 AND `nota_avaliacao` <= 10.0),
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
(1, 'Marina Vasconcelos', 'marina-vasconcelos', 'Editora-Chefe de Eletroportáteis e Testes de Consumo', 'Engenheira de Alimentos e jornalista técnica com 9 anos de experiência testando eletrodomésticos em laboratório independente com decibelímetro, termopar e ciclos reais de uso.', '/src/assets/images/author_marina_portrait_1796601171854.jpg', 'https://www.linkedin.com/in/marina-vasconcelos-reviews'),
(2, 'Rafael Alencar', 'rafael-alencar', 'Especialista em Automação Residencial e Limpeza', 'Analista de produtos domésticos focado em robôs aspiradores, ergonomia de cozinha e durabilidade de materiais plásticos e revestimentos antiaderentes.', '/src/assets/images/author_marina_portrait_1796601171854.jpg', 'https://www.linkedin.com/in/rafael-alencar-casa');

INSERT INTO `categorias` (`id`, `nome`, `slug`, `descricao_seo`) VALUES
(1, 'Cozinha', 'cozinha', 'Reviews independentes e comparativos técnicos de air fryers, cafeteiras, panelas elétricas e utensílios de cozinha.'),
(2, 'Limpeza', 'limpeza', 'Testes práticos de robôs aspiradores, aspiradores verticais e lavadoras de alta pressão para uso residencial.'),
(3, 'Organização', 'organizacao', 'Guias de compra de potes herméticos, organizadores de despensa, armários e soluções modulares para casa.'),
(4, 'Eletroportáteis', 'eletroportateis', 'Análises de eficiência energética, ruído e durabilidade dos principais eletroportáteis do mercado brasileiro.');

INSERT INTO `artigos` (`id`, `titulo_h1`, `slug`, `meta_title`, `meta_description`, `resumo_snippet`, `conteudo_html`, `imagem_destaque_url`, `imagem_alt_text`, `categoria_id`, `autor_id`, `data_publicacao`, `data_atualizacao`, `destaque_home`, `faq_json`, `status`) VALUES
(1,
 'Melhores Air Fryers de 2026: 6 Modelos Testados em Laboratório',
 'melhor-air-fryer-2026',
 'Melhores Air Fryers de 2026: 6 Modelos Testados — CasaFácil Reviews',
 'Compare capacidade real, potência, ruído em decibéis, durabilidade do antiaderente e preço das melhores air fryers testadas em 2026.',
 'A <strong>Philips Walita Série 3000 XL (6,2L)</strong> é a melhor air fryer geral de 2026 nos testes do CasaFácil Reviews (nota 9,4/10), combinando aquecimento uniforme RapidAir, baixo ruído (52 dB) e garantia de 2 anos. Para quem busca economia, a <strong>Mondial Grand Family Inox 5,5L</strong> entrega o melhor custo-benefício abaixo de R$ 360.',
 '<p>Para identificar quais fritadeiras sem óleo realmente entregam alimentos crocantes sem ressecar e sem descascar o antiaderente após poucos meses, submetemos 6 dos modelos mais vendidos do Brasil a 60 ciclos padronizados de preparo e lavagem.</p><h2>Como avaliamos cada fritadeira elétrica</h2><p>Em vez de confiar apenas na litragem declarada pelo fabricante, medimos a área útil em camada única com 500 g de batatas palito congeladas, aferimos a variação térmica interna com termopar e registramos o nível sonoro a 50 cm de distância.</p><h3>Qual capacidade escolher para sua casa?</h3><p>Casais e cozinhas compactas são bem atendidos por cestos de 4,0 L (como a Oster Compact Digital). Famílias de 3 a 5 pessoas ganham agilidade com cestos quadrados entre 5,0 L e 6,2 L, evitando empilhar alimentos e comprometendo a circulação de ar quente.</p>',
 '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
 'Air fryer digital preta em bancada de cozinha com cesto de batatas douradas',
 1, 1, '2026-01-15 09:00:00', '2026-12-06 10:30:00', 1,
 '[{"pergunta":"Qual a melhor air fryer custo-benefício de 2026?","resposta":"A Mondial Grand Family Inox 5,5L recebeu nota 8,9 nos nossos testes e oferece cesto quadrado amplo de 1900W na faixa de R$ 349, sendo a campeã em custo-benefício."},{"pergunta":"Air fryer com painel digital estraga mais fácil que a analógica?","resposta":"Os painéis digitais touch modernos possuem boa vedação contra vapor, mas modelos analógicos ainda levam vantagem em regiões com oscilação elétrica frequente ou para quem prefere botões mecânicos simples."},{"pergunta":"Como evitar que o antiaderente do cesto descasque?","resposta":"Evite choques térmicos colocando o cesto quente direto na água fria, nunca utilize o lado abrasivo da esponja e prefira espátulas de silicone ao retirar alimentos."}]',
 'publicado'),
(2,
 'Melhores Robôs Aspiradores com Mapeamento Laser em 2026',
 'melhores-robos-aspiradores-2026',
 'Melhores Robôs Aspiradores 2026: Testes com LiDAR — CasaFácil Reviews',
 'Testamos autonomia real, desvio de obstáculos, altura para passar sob móveis e ruído dos melhores robôs aspiradores com mapeamento inteligente.',
 'Modelos com navegação <strong>LiDAR a laser</strong> reduzem o tempo de limpeza em até 45% em apartamentos mobiliados, evitando colisões aleatórias e retomando a faxina do ponto exato após recarga.',
 '<p>Testamos 5 robôs aspiradores em pisos laminados, porcelanatos e tapetes de pelo baixo com pelos de animais e farelos finos. A navegação inteligente LiDAR faz toda a diferença na cobertura completa de cômodos sem repetir trajetos.</p>',
 '/src/assets/images/guide_robot_vacuum_1796601171385.jpg',
 'Robô aspirador preto limpando piso de madeira em sala iluminada',
 2, 2, '2026-02-10 11:00:00', '2026-11-28 14:15:00', 1,
 '[{"pergunta":"Robô aspirador substitui a vassoura e o aspirador tradicional?","resposta":"Para manutenção diária de poeira, cabelos e pelos de pets, sim. Para cantos altos, estofados e sujeiras pesadas ocasionais, um aspirador vertical complementar continua útil."}]',
 'publicado'),
(3,
 'Organizadores Herméticos de Despensa: Vidro Borossilicato vs Acrílico',
 'organizadores-hermeticos-despensa',
 'Potes Herméticos para Despensa: Vidro ou Acrílico? — CasaFácil Reviews',
 'Comparamos vedação contra umidade, empilhamento modular, resistência a quedas e custo por litro dos principais kits de potes herméticos.',
 'Potes de <strong>vidro borossilicato com anel de silicone removível</strong> mantêm grãos crocantes por mais tempo e não retêm odores, enquanto kits de <strong>acrílico espesso livre de BPA</strong> são mais leves e seguros para prateleiras altas.',
 '<p>Analisamos 8 linhas de potes organizadores submetendo arroz, aveia e café moído a testes de umidade relativa durante 30 dias para medir a eficiência real das travas herméticas.</p>',
 '/src/assets/images/guide_kitchen_org_1796601171970.jpg',
 'Despensa organizada com potes herméticos transparentes e etiquetas em prateleiras de madeira',
 3, 1, '2026-03-04 08:30:00', '2026-11-20 16:00:00', 1,
 '[{"pergunta":"Pote hermético evita carunchos e umidade no arroz e café?","resposta":"Sim, desde que possua anel de vedação em silicone íntegro e trava firme nas quatro abas ou sistema de vácuo na tampa."}]',
 'publicado');

INSERT INTO `produtos_review` (`artigo_id`, `posicao_ranking`, `nome_produto`, `selo_destaque`, `imagem_produto_url`, `especificacao_principal`, `capacidade_label`, `potencia_label`, `painel_label`, `ruido_label`, `preco_medio`, `pros_lista`, `contras_lista`, `nota_avaliacao`, `link_afiliado_amazon`, `link_afiliado_mercadolivre`, `link_afiliado_shopee`) VALUES
(1, 1, 'Philips Walita Série 3000 XL', '#1 Melhor Geral', 'https://lh3.googleusercontent.com/aida/ALJJyrDN8Jd1DNue9JrvV-ajfPFXMhFHT9xNikubQcIzZNt3biHA_gMLLac7H8w7VH42pb1KHYR7D2jncFXQ2fsOquPm_60H6oGSujt-qARkyCiFIz6r1gSmvCaNKXbdWx7a9gbfyC57sSdbEcPrgsP6wd3yy9mPStzeviSZqi0V2SkG2ZRAv1rEUNBFxmI27ZyKltGKTfdpGKvAhuUa9R-iV1cBdmO5Q6tRTmn-oF1ay7dY5UYiaU25', 'Tecnologia RapidAir · Garantia 2 anos', '6,2 L', '2000 W', 'Digital Touch', '52 dB', 689.00,
 "Circulação de ar RapidAir muito uniforme sem precisar virar o alimento toda hora\nMais silenciosa da categoria nos testes (52 dB a 50 cm)\nAntiaderente intacto após 60 ciclos de uso e lavagem\nGarantia oficial de 2 anos no Brasil",
 "Preço acima da média dos concorrentes nacionais\nOcupa mais profundidade na bancada (31 cm)",
 9.4, 'https://www.amazon.com.br/dp/B0PHILIPS3000XL?tag=casafacil-20', 'https://lista.mercadolivre.com.br/philips-walita-serie-3000-xl', 'https://shopee.com.br/search?keyword=philips+walita+3000+xl'),

(1, 2, 'Mondial Grand Family Inox', '#2 Custo-Benefício', 'https://lh3.googleusercontent.com/aida/ALJJyrAMYiZjIoVXs0rhzOtvxIOg7MnBfqk945mNBAl0P6mKdTOd1x1DHLO75zepQaeEn4WVzfX-4VdqstdcbeI3m_CXfbX5uCxNPikp6ebRQhDNZlUElx2jFyl4ANSq38KQkYeX90Kq75SWom8fsYqWjr6YUUDMHm4VNpbtEXHSCBzkzlrxxq92JOwNZgPwX7zDeMR5hgqF5_IkYIvcPmu20T-672_Gx2B42ZxRIg9rk2oV-We1UrwA', 'Cesto quadrado · Antiaderente Duraflon', '5,5 L', '1900 W', 'Analógico', '58 dB', 349.00,
 "Excelente aproveitamento de espaço com cesto quadrado de 5,5 L\nAquecimento rápido de 1900 W por preço acessível\nFácil reposição de peças e assistência técnica ampla",
 "Timer mecânico tem precisão menor para preparos curtos\nNível de ruído moderado (58 dB)",
 8.9, 'https://www.amazon.com.br/dp/B0MONDIAL55L?tag=casafacil-20', 'https://lista.mercadolivre.com.br/mondial-grand-family-inox', 'https://shopee.com.br/search?keyword=mondial+grand+family+inox'),

(1, 3, 'Oster Compact Digital 4L', '#3 Melhor Compacta', 'https://lh3.googleusercontent.com/aida/ALJJyrDQ6EK1Oe5kv3jStxnxmAPb9SCdw6FhLft4BEpHOTKZQ0dV9g9NiqecnMFK4CZnVdelgYkK41r38YFGtCYkNBWPBbJVh6epcJ2QbUwCHHnJM75Yk3ePYhWIK72ja5CecuAlCHNWK0J351iiQoGe3Xe1e_JsucVchZ0JF4Tf1u1CkXj4yppTeLEat0beX0LOWH2j73zCCNLFs3gRkTrCDT51upsBmmamhuF65A0SqCLXvRIW', '8 predefinições · Corpo estreito', '4,0 L', '1500 W', 'Digital Touch', '54 dB', 379.00,
 "Corpo estreito ideal para apartamentos e bancadas pequenas\nPainel digital responsivo com 8 predefinições úteis\nBom isolamento térmico na carcaça externa",
 "Cesto de 4,0 L comporta até 2 porções por vez\nCabo de energia relativamente curto (85 cm)",
 8.7, 'https://www.amazon.com.br/dp/B0OSTER4LDIG?tag=casafacil-20', 'https://lista.mercadolivre.com.br/oster-compact-digital-4l', 'https://shopee.com.br/search?keyword=oster+compact+digital+4l'),

(1, 4, 'Electrolux Efficient EAF30', 'Econômica', 'https://lh3.googleusercontent.com/aida/ALJJyrDQ6EK1Oe5kv3jStxnxmAPb9SCdw6FhLft4BEpHOTKZQ0dV9g9NiqecnMFK4CZnVdelgYkK41r38YFGtCYkNBWPBbJVh6epcJ2QbUwCHHnJM75Yk3ePYhWIK72ja5CecuAlCHNWK0J351iiQoGe3Xe1e_JsucVchZ0JF4Tf1u1CkXj4yppTeLEat0beX0LOWH2j73zCCNLFs3gRkTrCDT51upsBmmamhuF65A0SqCLXvRIW', 'Desligamento automático · Boa vedação', '4,0 L', '1400 W', 'Analógico', '55 dB', 329.00,
 "Menor preço entre os modelos aprovados no teste de durabilidade\nÓtima vedação frontal sem vazamento de ar quente\nConsumo elétrico equilibrado",
 "Potência de 1400 W exige 2 a 3 minutos extras em carnes\nSem pré-aquecimento automático",
 8.5, 'https://www.amazon.com.br/dp/B0ELECTROLUX30?tag=casafacil-20', 'https://lista.mercadolivre.com.br/electrolux-efficient-eaf30', 'https://shopee.com.br/search?keyword=electrolux+efficient+eaf30'),

(1, 5, 'Midea Dual Cyclone 5L', 'Boa Opção 5L', 'https://lh3.googleusercontent.com/aida/ALJJyrAMYiZjIoVXs0rhzOtvxIOg7MnBfqk945mNBAl0P6mKdTOd1x1DHLO75zepQaeEn4WVzfX-4VdqstdcbeI3m_CXfbX5uCxNPikp6ebRQhDNZlUElx2jFyl4ANSq38KQkYeX90Kq75SWom8fsYqWjr6YUUDMHm4VNpbtEXHSCBzkzlrxxq92JOwNZgPwX7zDeMR5hgqF5_IkYIvcPmu20T-672_Gx2B42ZxRIg9rk2oV-We1UrwA', 'Bandeja coletora lavável · Trava dupla', '5,0 L', '1700 W', 'Analógico', '57 dB', 359.00,
 "Fluxo duplo de ar entrega bom douramento em pães de queijo\nTrava dupla de segurança firme ao encaixar o cesto\nFácil limpeza da bandeja coletora",
 "Seletor de temperatura com marcações pouco contrastadas\nPeso ligeiramente maior que modelos de 4L",
 8.3, 'https://www.amazon.com.br/dp/B0MIDEA5L?tag=casafacil-20', 'https://lista.mercadolivre.com.br/midea-dual-cyclone-5l', 'https://shopee.com.br/search?keyword=midea+dual+cyclone+5l'),

(1, 6, 'Philco Oven 12L PFR2200P', 'Tipo Forno 12L', 'https://lh3.googleusercontent.com/aida/ALJJyrDN8Jd1DNue9JrvV-ajfPFXMhFHT9xNikubQcIzZNt3biHA_gMLLac7H8w7VH42pb1KHYR7D2jncFXQ2fsOquPm_60H6oGSujt-qARkyCiFIz6r1gSmvCaNKXbdWx7a9gbfyC57sSdbEcPrgsP6wd3yy9mPStzeviSZqi0V2SkG2ZRAv1rEUNBFxmI27ZyKltGKTfdpGKvAhuUa9R-iV1cBdmO5Q6tRTmn-oF1ay7dY5UYiaU25', '2 em 1 (Forno + Fryer) · Porta visor', '12,0 L', '1800 W', 'Digital Touch', '60 dB', 599.00,
 "Capacidade gigante de 12 L com duas prateleiras simultâneas\nPorta transparente com iluminação interna para acompanhar o ponto\nFunção desidratar frutas e assar pizzas pequenas",
 "Mais ruidosa do comparativo (60 dB)\nLimpeza interna das paredes exige mais cuidado que cestos removíveis",
 8.2, 'https://www.amazon.com.br/dp/B0PHILCO12L?tag=casafacil-20', 'https://lista.mercadolivre.com.br/philco-oven-12l-pfr2200p', 'https://shopee.com.br/search?keyword=philco+oven+12l');
