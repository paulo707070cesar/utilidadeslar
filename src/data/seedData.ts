import type { PortalDatabase } from '../types/portal.ts';

export const PRODUCT_IMG_PHILIPS =
  'https://lh3.googleusercontent.com/aida/ALJJyrDN8Jd1DNue9JrvV-ajfPFXMhFHT9xNikubQcIzZNt3biHA_gMLLac7H8w7VH42pb1KHYR7D2jncFXQ2fsOquPm_60H6oGSujt-qARkyCiFIz6r1gSmvCaNKXbdWx7a9gbfyC57sSdbEcPrgsP6wd3yy9mPStzeviSZqi0V2SkG2ZRAv1rEUNBFxmI27ZyKltGKTfdpGKvAhuUa9R-iV1cBdmO5Q6tRTmn-oF1ay7dY5UYiaU25';

export const PRODUCT_IMG_MONDIAL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAMYiZjIoVXs0rhzOtvxIOg7MnBfqk945mNBAl0P6mKdTOd1x1DHLO75zepQaeEn4WVzfX-4VdqstdcbeI3m_CXfbX5uCxNPikp6ebRQhDNZlUElx2jFyl4ANSq38KQkYeX90Kq75SWom8fsYqWjr6YUUDMHm4VNpbtEXHSCBzkzlrxxq92JOwNZgPwX7zDeMR5hgqF5_IkYIvcPmu20T-672_Gx2B42ZxRIg9rk2oV-We1UrwA';

export const PRODUCT_IMG_OSTER =
  'https://lh3.googleusercontent.com/aida/ALJJyrDQ6EK1Oe5kv3jStxnxmAPb9SCdw6FhLft4BEpHOTKZQ0dV9g9NiqecnMFK4CZnVdelgYkK41r38YFGtCYkNBWPBbJVh6epcJ2QbUwCHHnJM75Yk3ePYhWIK72ja5CecuAlCHNWK0J351iiQoGe3Xe1e_JsucVchZ0JF4Tf1u1CkXj4yppTeLEat0beX0LOWH2j73zCCNLFs3gRkTrCDT51upsBmmamhuF65A0SqCLXvRIW';

export const SEED_DATABASE: PortalDatabase = {
  autores: [
    {
      id: 1,
      nome_completo: 'Marina Vasconcelos',
      slug: 'marina-vasconcelos',
      cargo: 'Editora-Chefe de Eletroportáteis e Testes de Consumo',
      bio_curta:
        'Engenheira de Alimentos e jornalista técnica com 9 anos de experiência testando eletrodomésticos em laboratório independente com decibelímetro, termopar e ciclos reais de uso.',
      foto_url: '/src/assets/images/author_marina_portrait_1796601171854.jpg',
      linkedin_url: 'https://www.linkedin.com/in/marina-vasconcelos-reviews',
    },
    {
      id: 2,
      nome_completo: 'Rafael Alencar',
      slug: 'rafael-alencar',
      cargo: 'Especialista em Automação Residencial e Limpeza',
      bio_curta:
        'Analista de utilidades domésticas focado em robôs aspiradores com mapeamento LiDAR, ergonomia de cozinha e durabilidade de revestimentos antiaderentes.',
      foto_url: '/src/assets/images/author_marina_portrait_1796601171854.jpg',
      linkedin_url: 'https://www.linkedin.com/in/rafael-alencar-casa',
    },
  ],
  categorias: [
    {
      id: 1,
      nome: 'Cozinha',
      slug: 'cozinha',
      descricao_seo:
        'Reviews independentes e comparativos técnicos de air fryers, cafeteiras, panelas elétricas e utensílios de cozinha.',
    },
    {
      id: 2,
      nome: 'Limpeza',
      slug: 'limpeza',
      descricao_seo:
        'Testes práticos de robôs aspiradores, aspiradores verticais sem fio e soluções eficientes para limpeza diária.',
    },
    {
      id: 3,
      nome: 'Organização',
      slug: 'organizacao',
      descricao_seo:
        'Guias de compra de potes herméticos, organizadores de despensa, armários e sistemas modulares para casa.',
    },
    {
      id: 4,
      nome: 'Eletroportáteis',
      slug: 'eletroportateis',
      descricao_seo:
        'Análises de consumo energético, nível de ruído em decibéis e custo-benefício dos principais eletroportáteis do Brasil.',
    },
  ],
  artigos: [
    {
      id: 1,
      titulo_h1: 'Melhores Air Fryers de 2026: 6 Modelos Testados em Laboratório',
      slug: 'melhor-air-fryer-2026',
      meta_title: 'Melhores Air Fryers de 2026: 6 Modelos Testados — CasaFácil Reviews',
      meta_description:
        'Compare capacidade real do cesto, potência medida, ruído em decibéis, resistência do antiaderente e faixa de preço das melhores air fryers de 2026.',
      resumo_snippet:
        'A Philips Walita Série 3000 XL (6,2L) é a melhor air fryer geral de 2026 nos testes do CasaFácil Reviews (nota 9.4/10), unindo circulação de ar uniforme RapidAir, menor ruído da categoria (52 dB) e garantia de 2 anos. Para quem prioriza economia, a Mondial Grand Family Inox 5,5L entrega o melhor custo-benefício abaixo de R$ 360.',
      conteudo_html:
        '<p>Para descobrir quais fritadeiras sem óleo realmente entregam alimentos crocantes sem ressecar e sem descascar o revestimento antiaderente após poucos meses, submetemos 6 dos modelos mais vendidos do Brasil a 60 ciclos padronizados de preparo e lavagem.</p><h3>Como avaliamos cada modelo</h3><p>Em vez de confiar apenas na litragem declarada na caixa, medimos quantos gramas de batata cabem em camada única para assar por igual, registramos o ruído a 50 cm com decibelímetro calibrado e verificamos a temperatura externa da carcaça após 20 minutos a 200 °C.</p><h3>Qual capacidade escolher?</h3><p>Apartamentos individuais e casais são bem atendidos por cestos compactos de 4,0 L (como a Oster Compact Digital). Famílias de 3 a 5 pessoas ganham agilidade com cestos quadrados entre 5,0 L e 6,2 L, evitando empilhar alimentos e prejudicar a crocância.</p>',
      imagem_destaque_url: '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
      imagem_alt_text: 'Air fryer digital preta em bancada de cozinha com cesto de batatas douradas',
      categoria_id: 1,
      autor_id: 1,
      data_publicacao: '2026-01-15T09:00:00-03:00',
      data_atualizacao: '2026-12-06T10:30:00-03:00',
      destaque_home: true,
      faq_json: [
        {
          pergunta: 'Qual a melhor air fryer custo-benefício de 2026?',
          resposta:
            'A Mondial Grand Family Inox 5,5L recebeu nota 8,9 nos nossos testes e oferece cesto quadrado amplo de 1900 W na faixa de R$ 349, sendo a campeã em custo-benefício.',
        },
        {
          pergunta: 'Air fryer com painel digital estraga mais fácil que a analógica?',
          resposta:
            'Os painéis digitais touch atuais contam com vedação eficiente contra vapor, mas modelos analógicos continuam mais simples de reparar e lidam melhor com oscilações elétricas.',
        },
        {
          pergunta: 'Como evitar que o antiaderente do cesto descasque?',
          resposta:
            'Evite choque térmico colocando o cesto quente direto na água fria, nunca utilize o lado verde da esponja e prefira pinças ou espátulas de silicone.',
        },
      ],
      status: 'publicado',
    },
    {
      id: 2,
      titulo_h1: 'Melhores Robôs Aspiradores com Mapeamento Laser em 2026',
      slug: 'melhores-robos-aspiradores-2026',
      meta_title: 'Melhores Robôs Aspiradores 2026: Testes com LiDAR — CasaFácil Reviews',
      meta_description:
        'Testamos autonomia real, desvio de obstáculos, altura para passar sob móveis e ruído dos melhores robôs aspiradores com mapeamento inteligente.',
      resumo_snippet:
        'Robôs com navegação LiDAR a laser reduzem o tempo de limpeza em até 45% em apartamentos mobiliados, evitando batidas aleatórias nos móveis e retomando a faxina do ponto exato após recarga automática.',
      conteudo_html:
        '<p>Avaliamos a sucção real em porcelanato, piso vinílico e tapetes de pelo baixo com pelos de cachorro, café moído e poeira fina. Modelos com torre LiDAR traçam rotas paralelas eficientes e permitem criar zonas proibidas no aplicativo.</p><h3>Altura livre e desníveis</h3><p>Antes de comprar, meça o vão inferior do sofá e da cama: aparelhos com torre laser costumam ter entre 9,3 cm e 10 cm de altura total.</p>',
      imagem_destaque_url: '/src/assets/images/guide_robot_vacuum_1796601171385.jpg',
      imagem_alt_text: 'Robô aspirador preto limpando piso de madeira em sala iluminada',
      categoria_id: 2,
      autor_id: 2,
      data_publicacao: '2026-02-10T11:00:00-03:00',
      data_atualizacao: '2026-11-28T14:15:00-03:00',
      destaque_home: true,
      faq_json: [
        {
          pergunta: 'Robô aspirador substitui o aspirador vertical?',
          resposta:
            'Para manutenção diária de pisos e pelos de pets, sim. Para estofados, cantos altos e limpeza pesada ocasional, um aspirador vertical ainda é complementar.',
        },
      ],
      status: 'publicado',
    },
    {
      id: 3,
      titulo_h1: 'Organizadores Herméticos de Despensa: Vidro Borossilicato vs Acrílico',
      slug: 'organizadores-hermeticos-despensa',
      meta_title: 'Potes Herméticos para Despensa: Vidro ou Acrílico? — CasaFácil Reviews',
      meta_description:
        'Comparamos vedação contra umidade, empilhamento modular, resistência a quedas e custo por litro dos principais kits de potes herméticos.',
      resumo_snippet:
        'Potes de vidro borossilicato com anel de silicone removível preservam grãos e café sem reter odores, enquanto kits em acrílico espesso livre de BPA são mais leves e seguros para prateleiras elevadas.',
      conteudo_html:
        '<p>Submetemos 8 linhas de potes organizadores a testes de umidade relativa por 30 dias com biscoitos, aveia e café em grão para verificar a estanqueidade real das tampas.</p><h3>Dica de padronização modular</h3><p>Escolha coleções com alturas múltiplas entre si (500 ml, 1,0 L e 2,0 L) para aproveitar toda a altura útil da prateleira sem espaços mortos.</p>',
      imagem_destaque_url: '/src/assets/images/guide_kitchen_org_1796601171970.jpg',
      imagem_alt_text: 'Despensa organizada com potes herméticos transparentes e etiquetas em prateleiras de madeira',
      categoria_id: 3,
      autor_id: 1,
      data_publicacao: '2026-03-04T08:30:00-03:00',
      data_atualizacao: '2026-11-20T16:00:00-03:00',
      destaque_home: true,
      faq_json: [
        {
          pergunta: 'Pote hermético realmente evita umidade e carunchos?',
          resposta:
            'Sim, desde que possua anel de silicone íntegro e trava firme nas quatro abas ou vedação por pressão na tampa.',
        },
      ],
      status: 'publicado',
    },
    {
      id: 4,
      titulo_h1: 'Cafeteiras Expresso Compactas 2026: Guia de Pressão e Vaporização',
      slug: 'cafeteiras-expresso-compactas-2026',
      meta_title: 'Melhores Cafeteiras Expresso Compactas 2026 — CasaFácil Reviews',
      meta_description:
        'Testamos estabilidade térmica, cremosidade da extração a 15 bar e facilidade de limpeza das melhores cafeteiras expresso domésticas.',
      resumo_snippet:
        'Modelos com caldeira termobloco atingem a temperatura ideal em menos de 40 segundos e garantem extração mais estável do que caldeiras simples de alumínio.',
      conteudo_html:
        '<p>Avaliamos 4 cafeteiras de entrada e intermediárias analisando temperatura na xícara, pressão constante e potência do bico vaporizador para microespuma de leite.</p>',
      imagem_destaque_url: '/src/assets/images/guide_airfryer_kitchen_1796601171414.jpg',
      imagem_alt_text: 'Bancada de cozinha moderna com eletroportáteis preparados para teste',
      categoria_id: 4,
      autor_id: 1,
      data_publicacao: '2026-04-12T10:00:00-03:00',
      data_atualizacao: '2026-11-15T12:00:00-03:00',
      destaque_home: false,
      faq_json: [
        {
          pergunta: '15 bar ou 20 bar faz diferença na prática?',
          resposta:
            'A extração do expresso ocorre idealmente a 9 bar no bolo de café; o número da bomba (15 ou 20 bar) indica capacidade máxima nominal, sendo a estabilidade térmica mais determinante.',
        },
      ],
      status: 'publicado',
    },
  ],
  produtos_review: [
    {
      id: 1,
      artigo_id: 1,
      posicao_ranking: 1,
      nome_produto: 'Philips Walita Série 3000 XL',
      selo_destaque: '#1 Melhor Geral',
      imagem_produto_url: PRODUCT_IMG_PHILIPS,
      especificacao_principal: 'Tecnologia RapidAir · Garantia 2 anos',
      capacidade_label: '6,2 L',
      potencia_label: '2000 W',
      painel_label: 'Digital Touch',
      ruido_label: '52 dB',
      preco_medio: 689,
      pros_lista: [
        'Circulação de ar RapidAir muito uniforme sem precisar virar toda hora',
        'Mais silenciosa da categoria nos testes (52 dB a 50 cm)',
        'Antiaderente intacto após 60 ciclos de preparo e lavagem',
        'Garantia oficial de 2 anos no Brasil',
      ],
      contras_lista: [
        'Preço acima da média dos concorrentes nacionais',
        'Ocupa mais profundidade na bancada (31 cm)',
      ],
      nota_avaliacao: 9.4,
      link_afiliado_amazon: 'https://www.amazon.com.br/dp/B0PHILIPS3000XL?tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/philips-walita-serie-3000-xl',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=philips+walita+3000+xl',
      tags: ['familia', 'digital'],
    },
    {
      id: 2,
      artigo_id: 1,
      posicao_ranking: 2,
      nome_produto: 'Mondial Grand Family Inox',
      selo_destaque: '#2 Custo-Benefício',
      imagem_produto_url: PRODUCT_IMG_MONDIAL,
      especificacao_principal: 'Cesto quadrado · Antiaderente Duraflon',
      capacidade_label: '5,5 L',
      potencia_label: '1900 W',
      painel_label: 'Analógico',
      ruido_label: '58 dB',
      preco_medio: 349,
      pros_lista: [
        'Excelente aproveitamento de espaço com cesto quadrado de 5,5 L',
        'Aquecimento rápido de 1900 W com ótimo custo-benefício',
        'Assistência técnica ampla e reposição fácil no Brasil',
      ],
      contras_lista: [
        'Timer analógico menos preciso para preparos curtos',
        'Nível de ruído moderado (58 dB)',
      ],
      nota_avaliacao: 8.9,
      link_afiliado_amazon: 'https://www.amazon.com.br/dp/B0MONDIAL55L?tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/mondial-grand-family-inox',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=mondial+grand+family+inox',
      tags: ['familia', 'economia'],
    },
    {
      id: 3,
      artigo_id: 1,
      posicao_ranking: 3,
      nome_produto: 'Oster Compact Digital 4L',
      selo_destaque: '#3 Melhor Compacta',
      imagem_produto_url: PRODUCT_IMG_OSTER,
      especificacao_principal: '8 predefinições · Corpo estreito',
      capacidade_label: '4,0 L',
      potencia_label: '1500 W',
      painel_label: 'Digital Touch',
      ruido_label: '54 dB',
      preco_medio: 379,
      pros_lista: [
        'Corpo estreito ideal para apartamentos e bancadas pequenas',
        'Painel digital responsivo com 8 predefinições práticas',
        'Bom isolamento térmico na carcaça externa',
      ],
      contras_lista: [
        'Cesto de 4,0 L ideal para até 2 porções por ciclo',
        'Cabo de energia relativamente curto (85 cm)',
      ],
      nota_avaliacao: 8.7,
      link_afiliado_amazon: 'https://www.amazon.com.br/dp/B0OSTER4LDIG?tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/oster-compact-digital-4l',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=oster+compact+digital+4l',
      tags: ['compacta', 'digital', 'economia'],
    },
    {
      id: 4,
      artigo_id: 1,
      posicao_ranking: 4,
      nome_produto: 'Electrolux Efficient EAF30',
      selo_destaque: 'Econômica',
      imagem_produto_url: PRODUCT_IMG_OSTER,
      especificacao_principal: 'Desligamento automático · Boa vedação',
      capacidade_label: '4,0 L',
      potencia_label: '1400 W',
      painel_label: 'Analógico',
      ruido_label: '55 dB',
      preco_medio: 329,
      pros_lista: [
        'Menor preço médio entre os modelos aprovados no teste',
        'Ótima vedação frontal sem vazamento de ar quente',
        'Consumo elétrico equilibrado para uso diário',
      ],
      contras_lista: [
        'Potência de 1400 W exige 2 a 3 minutos extras em cortes altos',
        'Sem função de pré-aquecimento automático',
      ],
      nota_avaliacao: 8.5,
      link_afiliado_amazon: 'https://www.amazon.com.br/dp/B0ELECTROLUX30?tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/electrolux-efficient-eaf30',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=electrolux+efficient+eaf30',
      tags: ['compacta', 'economia'],
    },
    {
      id: 5,
      artigo_id: 1,
      posicao_ranking: 5,
      nome_produto: 'Midea Dual Cyclone 5L',
      selo_destaque: 'Boa Opção 5L',
      imagem_produto_url: PRODUCT_IMG_MONDIAL,
      especificacao_principal: 'Bandeja coletora lavável · Trava dupla',
      capacidade_label: '5,0 L',
      potencia_label: '1700 W',
      painel_label: 'Analógico',
      ruido_label: '57 dB',
      preco_medio: 359,
      pros_lista: [
        'Fluxo duplo de ar entrega bom douramento em pães de queijo',
        'Trava dupla de segurança firme ao encaixar o cesto',
        'Fácil limpeza da bandeja coletora removível',
      ],
      contras_lista: [
        'Seletor de temperatura com serigrafia discreta',
        'Peso ligeiramente maior que modelos de 4 L',
      ],
      nota_avaliacao: 8.3,
      link_afiliado_amazon: 'https://www.amazon.com.br/dp/B0MIDEA5L?tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/midea-dual-cyclone-5l',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=midea+dual+cyclone+5l',
      tags: ['familia', 'economia'],
    },
    {
      id: 6,
      artigo_id: 1,
      posicao_ranking: 6,
      nome_produto: 'Philco Oven 12L PFR2200P',
      selo_destaque: 'Tipo Forno 12L',
      imagem_produto_url: PRODUCT_IMG_PHILIPS,
      especificacao_principal: '2 em 1 (Forno + Fryer) · Porta visor',
      capacidade_label: '12,0 L',
      potencia_label: '1800 W',
      painel_label: 'Digital Touch',
      ruido_label: '60 dB',
      preco_medio: 599,
      pros_lista: [
        'Capacidade de 12 L com duas prateleiras simultâneas',
        'Porta transparente com luz interna para acompanhar o ponto',
        'Função desidratar frutas e assar pizzas individuais',
      ],
      contras_lista: [
        'Mais ruidosa do comparativo (60 dB)',
        'Limpeza das paredes internas exige mais atenção que cestos avulsos',
      ],
      nota_avaliacao: 8.2,
      link_afiliado_amazon: 'https://www.amazon.com.br/dp/B0PHILCO12L?tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/philco-oven-12l-pfr2200p',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=philco+oven+12l',
      tags: ['familia', 'digital'],
    },
    {
      id: 7,
      artigo_id: 2,
      posicao_ranking: 1,
      nome_produto: 'Xiaomi Robot Vacuum S20+',
      selo_destaque: '#1 Mapeamento LiDAR',
      imagem_produto_url: '/src/assets/images/guide_robot_vacuum_1796601171385.jpg',
      especificacao_principal: '6000 Pa · Mop giratório duplo',
      capacidade_label: '450 ml',
      potencia_label: '55 W',
      painel_label: 'App + LiDAR',
      ruido_label: '62 dB',
      preco_medio: 2290,
      pros_lista: [
        'Mapeamento a laser preciso em múltiplos andares',
        'Mops giratórios com elevação automática em tapetes',
      ],
      contras_lista: [
        'Não possui base autoesvaziante inclusa',
        'Altura de 9,7 cm exige sofás com pés altos',
      ],
      nota_avaliacao: 9.2,
      link_afiliado_amazon: 'https://www.amazon.com.br/s?k=xiaomi+robot+vacuum+s20+plus&tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/xiaomi-robot-vacuum-s20',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=xiaomi+robot+vacuum+s20',
    },
    {
      id: 8,
      artigo_id: 3,
      posicao_ranking: 1,
      nome_produto: 'Kit Hermético Borossilicato Bamboo 10 Peças',
      selo_destaque: '#1 Melhor Vedação',
      imagem_produto_url: '/src/assets/images/guide_kitchen_org_1796601171970.jpg',
      especificacao_principal: 'Vidro borossilicato · Anel silicone removível',
      capacidade_label: '500 ml a 2,2 L',
      potencia_label: '—',
      painel_label: 'Vedação Silicone',
      ruido_label: '—',
      preco_medio: 289,
      pros_lista: [
        'Vidro espesso não mancha e não retém odor de café ou temperos',
        'Empilhamento modular estável nas prateleiras',
      ],
      contras_lista: [
        'Mais pesado que opções em acrílico',
        'Tampas de bambu não devem ir à lava-louças',
      ],
      nota_avaliacao: 9.3,
      link_afiliado_amazon: 'https://www.amazon.com.br/s?k=potes+hermeticos+vidro+bambu&tag=casafacil-20',
      link_afiliado_mercadolivre: 'https://lista.mercadolivre.com.br/potes-hermeticos-vidro-bambu',
      link_afiliado_shopee: 'https://shopee.com.br/search?keyword=potes+hermeticos+vidro',
    },
  ],
};
