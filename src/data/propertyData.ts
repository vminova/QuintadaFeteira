export interface PropertyPhoto {
  id: string;
  filename: string;
  url: string;
  title: string;
  category: 'exterior' | 'interior' | 'anexos' | 'envolvente';
  categoryLabel: string;
  videoRecommended: boolean;
}

export interface ArchitectureRender {
  id: string;
  title: string;
  viewpoint: 'Exterior' | 'Aéreo' | 'Interior' | 'Anexos';
  roomLabel: string;
  beforeUrl: string;
  afterUrl: string;
  filename: string;
  notes: string;
}

export interface CostEstimateItem {
  id: string;
  category: 'civil' | 'autossuficiencia' | 'tecnico';
  categoryLabel: string;
  title: string;
  detail: string;
  minCost: number;
  maxCost: number;
}

export interface TimelinePhase {
  phase: string;
  months: string;
  durationWeeks: string;
  title: string;
  tasks: string[];
}

export const PROPERTY_INFO = {
  title: 'Quinta com Moradia T3 e Terreno',
  subtitle: 'EN356, Nº 123 · Feteira · Pussos São Pedro · Alvaiázere',
  address: 'EN356 123, 3250-386 Pussos São Pedro, Alvaiázere',
  coordinates: '39.802180, -8.371668',
  coordinatesDms: '39.80218° N · 8.37167° W',
  googleMapsUrl:
    'https://www.google.com/maps/place/EN356+123/@39.8021713,-8.3716901,81m/data=!3m1!1e3!4m15!1m8!3m7!1s0xd2286098288551d:0x3ae61de43e341301!2sAlvai%C3%A1zere!3b1!8m2!3d39.8237427!4d-8.3807264!16s%2Fg%2F11bc6hj2dw!3m5!1s0xd2285b4d52a1503:0x868f7ceda878923c!8m2!3d39.8021796!4d-8.3716677!16s%2Fg%2F11l5b3gc0v',
  postalCode: '3250-386',
  price: '130 000 €',
  priceNumeric: 130000,
  areaHouse: '108 m²',
  areaLand: '1 600 m²',
  year: '1937',
  rooms: '6 Divisões',
  bedrooms: '3 Quartos',
  bathrooms: '2 Casas de banho',
  condition: 'Para recuperar',
  access: 'EN356 direta · IC3 e A13 nas imediações',
};

export const ARCHITECTURE_RENDERS: ArchitectureRender[] = [
  {
    id: 'arch-facade',
    title: 'Fachada Principal Reabilitada + Solar',
    viewpoint: 'Exterior',
    roomLabel: 'Alçado EN356 · Moradia + Anexo Garagem',
    beforeUrl: '/clean_photos/01_fachada_principal.jpg',
    afterUrl: '/src/assets/images/arch_facade_solar_1796124388077.jpg',
    filename: '01_fachada_recuperada_solar.jpg',
    notes:
      'Moradia de 2 pisos em alvenaria rebocada (ETICS branco-quente) e anexo de garagem contíguo à direita com portão verde-oliveira; 14 painéis solares coplanares e caleiras pluviais.',
  },
  {
    id: 'arch-aerial',
    title: 'Implantação Aérea Autossuficiente (27 × 59 m · 1 600 m²)',
    viewpoint: 'Aéreo',
    roomLabel: 'Lote 27 × 59 m · Moradia L + Anexos + Horta',
    beforeUrl: '/clean_photos/03_vista_aerea_delimitacao.jpg',
    afterUrl: '/src/assets/images/arch_aerial_selfsuff_v2_1796133109852.jpg',
    filename: '02_vista_aerea_autossuficiente.jpg',
    notes:
      'Interpolação exata sobre a delimitação real (27 × 59 m): painéis solares APENAS na moradia em L e anexo garagem (vizinhos intactos), cisterna 15 000 L, pérgola junto ao Anexo 2, faixas ajardinadas Nascente e 6 canteiros no pomar.',
  },
  {
    id: 'arch-kitchen',
    title: 'Cozinha & Refeições Open Space (Piso 0)',
    viewpoint: 'Interior',
    roomLabel: 'R/C · Fotos Originais 07 & 08',
    beforeUrl: '/clean_photos/07_cozinha_principal.jpg',
    afterUrl: '/src/assets/images/arch_kitchen_fixed_1796133111167.jpg',
    filename: '03_interior_cozinha_open_space.jpg',
    notes:
      'Orientação exata fiel à foto 07 (arco e lareira/indução à esquerda, aparador e mesa de jantar à direita), sem vãos inventados, pavimento microcimento contínuo e reboco liso branco.',
  },
  {
    id: 'arch-entrada',
    title: 'Sala de Entrada & Corredor (Piso 1)',
    viewpoint: 'Interior',
    roomLabel: '1.º Andar · Fotos Originais 04 & 06',
    beforeUrl: '/clean_photos/04_interior_sala_entrada.jpg',
    afterUrl: '/src/assets/images/arch_room_entrada_corredor_1796125640048.jpg',
    filename: '04_interior_sala_entrada_corredor.jpg',
    notes:
      'Substituição do teto quadriculado por teto liso isolado com LED, reboco liso claro, recuperação da porta verde-oliveira e soalho contínuo até ao corredor (foto 06).',
  },
  {
    id: 'arch-living',
    title: 'Sala de Estar Principal · 2 Janelas Peitoril (Piso 1)',
    viewpoint: 'Interior',
    roomLabel: '1.º Andar · Foto Original 05',
    beforeUrl: '/clean_photos/05_sala_de_estar.jpg',
    afterUrl: '/src/assets/images/arch_sala_fixed_1796133111782.jpg',
    filename: '05_interior_sala_estar_2_janelas.jpg',
    notes:
      'Preservação rigorosa das 2 janelas frontais de peitoril (fiel à fachada EN356 da foto 01) com vidro duplo térmico, afagamento do soalho em pinho, LED na sanca e unidade A+++.',
  },
  {
    id: 'arch-antecamara',
    title: 'Closet da Suíte Principal (Piso 1)',
    viewpoint: 'Interior',
    roomLabel: 'Suíte Principal · Ex-Antecâmara (Foto 09)',
    beforeUrl: '/clean_photos/09_antecamara_quarto.jpg',
    afterUrl: '/src/assets/images/arch_room_closet_suite_1796125941952.jpg',
    filename: '06_interior_closet_suite_principal.jpg',
    notes:
      'Transformação integral da antecâmara original num Closet Walk-in em carvalho com iluminação LED, espelho de corpo inteiro e cómoda, com acesso direto à Suíte Principal.',
  },
  {
    id: 'arch-bedroom',
    title: 'Quarto Suíte Principal + Roupeiro (Piso 1)',
    viewpoint: 'Interior',
    roomLabel: 'Suíte Principal · Fotos Originais 10 & 11',
    beforeUrl: '/clean_photos/10_quarto_1.jpg',
    afterUrl: '/src/assets/images/arch_interior_suite_1796122572598.jpg',
    filename: '07_interior_quarto_suite_principal.jpg',
    notes:
      'Quarto Principal em suíte ligado diretamente ao novo Closet (foto 09) e ao WC privativo (foto 13), preservando o roupeiro embutido até ao teto (foto 11), soalho em pinho e climatização A+++.',
  },
  {
    id: 'arch-quarto2',
    title: 'Segundo Quarto · Janela Verde (Piso 1)',
    viewpoint: 'Interior',
    roomLabel: '1.º Andar · Foto Original 12',
    beforeUrl: '/clean_photos/12_quarto_2.jpg',
    afterUrl: '/src/assets/images/arch_room_quarto2_1796125641097.jpg',
    filename: '08_interior_segundo_quarto.jpg',
    notes:
      'Quarto juvenil para família de 4 com janela alta restaurada em verde-oliveira, reboco liso claro sem humidades, teto isolado e soalho natural.',
  },
  {
    id: 'arch-wc',
    title: 'WC Privativo da Suíte Principal',
    viewpoint: 'Interior',
    roomLabel: 'Suíte Principal · Foto Original 13 (Rede Pluvial)',
    beforeUrl: '/clean_photos/13_casa_de_banho.jpg',
    afterUrl: '/src/assets/images/arch_room_wc_1796125642416.jpg',
    filename: '09_interior_wc_suite_principal.jpg',
    notes:
      'Casa de banho integrada na ala da Suíte Principal (acesso via closet/corredor): janela alta original preservada, duche walk-in, sanita pluvial e móvel em carvalho.',
  },
  {
    id: 'arch-garage',
    title: 'Anexo 1 · Garagem Fechada + Wallbox VE',
    viewpoint: 'Anexos',
    roomLabel: 'Anexo Frente EN356 · Foto Original 17',
    beforeUrl: '/clean_photos/17_garagem.jpg',
    afterUrl: '/src/assets/images/arch_annex_garagem_1796125644369.jpg',
    filename: '10_anexo_garagem_fechada.jpg',
    notes:
      'Garagem fechada independente (anexo de ~24 m²): reboco liso nas paredes de blocos (zero blocos à vista), teto isolado LED, pavimento epóxi, portão verde-oliveira e carregador solar VE.',
  },
  {
    id: 'arch-annex-tech',
    title: 'Anexo 2 · Lavandaria & Sala Técnica Solar/Águas',
    viewpoint: 'Anexos',
    roomLabel: 'Anexo Posterior · Fotos Originais 14 & 15',
    beforeUrl: '/clean_photos/14_anexo_arrumos_1.jpg',
    afterUrl: '/src/assets/images/arch_annex_interior_tech_1796125643747.jpg',
    filename: '11_anexo_tecnica_solar_lavandaria.jpg',
    notes:
      'Aproveitamento da volumetria e claraboia originais em reboco liso branco: aloja inversor 6 kW, bateria LFP 15 kWh, bomba calor AQS 270 L, filtração pluvial e lavandaria.',
  },
  {
    id: 'arch-annex',
    title: 'Pátio Exterior, Anexos & Pérgola Sul',
    viewpoint: 'Anexos',
    roomLabel: 'Pátio & Captação · Foto Original 16',
    beforeUrl: '/clean_photos/16_patio_e_anexos.jpg',
    afterUrl: '/src/assets/images/arch_annex_eco_v2_1796133112011.jpg',
    filename: '12_anexos_patio_solar_aguas.jpg',
    notes:
      'Geometria real do anexo preservada (empena branca, portas verde-oliveira à direita, talhas de barro e caminho para o pomar à esquerda) com pérgola em carvalho, pavimento drenante e torneira da cisterna pluvial.',
  },
  {
    id: 'arch-patio-escada',
    title: 'Pátio Lateral, Escada Exterior & Garagem',
    viewpoint: 'Exterior',
    roomLabel: 'Acesso Piso 1 & Anexo 1 · Vídeo Original (33)',
    beforeUrl: '/clean_photos/33_patio_escada_garagem.jpg',
    afterUrl: '/src/assets/images/arch_patio_escada_garagem_1796126573769.jpg',
    filename: '13_exterior_patio_escada_garagem.jpg',
    notes:
      'Reboco térmico branco liso na escada exterior de acesso ao 1.º piso, corrimão metálico, alpendre verde-oliveira e portão seccionado da Garagem Anexo 1 com Wallbox VE.',
  },
  {
    id: 'arch-rc-livre',
    title: 'Divisão Ampla R/C · Estar & Escritório',
    viewpoint: 'Interior',
    roomLabel: 'Rés do Chão · Vídeo Original (31)',
    beforeUrl: '/clean_photos/31_rc_divisao_livre.jpg',
    afterUrl: '/src/assets/images/arch_room_rc_livre_1796126572932.jpg',
    filename: '14_interior_rc_divisao_livre.jpg',
    notes:
      'Recuperação das vigas e teto em madeira do R/C com iluminação LED, microcimento contínuo, reboco liso branco e caixilharia verde para sala polivalente ou quarto térreo.',
  },
  {
    id: 'arch-wc-rc',
    title: 'WC Social do Rés do Chão (2.ª Casa de Banho)',
    viewpoint: 'Interior',
    roomLabel: 'Rés do Chão · Vídeo Original (30)',
    beforeUrl: '/clean_photos/30_wc_res_do_chao.jpg',
    afterUrl: '/src/assets/images/arch_room_wc_rc_1796126571212.jpg',
    filename: '15_interior_wc_res_do_chao.jpg',
    notes:
      'Renovação integral da 2.ª casa de banho (R/C): substituição dos azulejos antigos por cerâmica bege, duche walk-in, móvel carvalho e sanita com autoclismo ligado à cisterna pluvial.',
  },
  {
    id: 'arch-adega',
    title: 'Adega Familiar & Lavandaria (Saída Pomar)',
    viewpoint: 'Anexos',
    roomLabel: 'R/C Posterior · Vídeo Original (32)',
    beforeUrl: '/clean_photos/32_adega_anexo_interior.jpg',
    afterUrl: '/src/assets/images/arch_adega_tecnica_1796126573778.jpg',
    filename: '16_anexo_adega_lavandaria.jpg',
    notes:
      'Aproveitamento do hall de vigas de madeira com garrafeira/despensa em carvalho à esquerda, lavandaria pluvial à direita e porta envidraçada direta ao pomar.',
  },
];

export const SELF_SUFFICIENCY_SYSTEMS = [
  {
    id: 'solar',
    title: 'Solar Fotovoltaico + Bateria LFP',
    capacity: '6,4 kWp · 15 kWh Bateria',
    autonomy: '85% – 92% Autonomia Elétrica',
    annualYield: '~9 400 kWh / ano produzidos em Alvaiázere',
    summary:
      '14 painéis monocristalinos N-Type (455 Wp) distribuídos pela moradia e garagem, inversor híbrido de 6 kW com saída de backup e bateria LFP de 15 kWh para autonomia noturna de uma família de 4 pessoas.',
  },
  {
    id: 'aqs',
    title: 'Bomba de Calor AQS & Climatização A+++',
    capacity: 'Depósito 270 L · COP ≥ 3,5',
    autonomy: '~70% Poupança Térmica',
    annualYield: 'Água quente sanitária gratuita nas horas solares',
    summary:
      'Substituição de esquentadores a gás por bomba de calor AQS programada para aquecer durante o pico solar, combinada com multi-split inverter A+++ e recuperador de calor na sala.',
  },
  {
    id: 'rainwater',
    title: 'Recuperação de Águas Pluviais (Rega & Lavagens)',
    capacity: 'Cisterna Enterrada 15 000 L',
    autonomy: '65% – 75% Poupança Água de Rede',
    annualYield: '~105 000 L / ano captáveis em ~140 m² de cobertura',
    summary:
      'Captação integral dos telhados da casa e anexos através de filtro de vórtice e pré-filtro first-flush para cisterna subterrânea, alimentando rega gota-a-gota, lavagens exteriores, autoclismos e máquina de lavar roupa.',
  },
  {
    id: 'horta',
    title: 'Horta Familiar, Pomar & Compostagem',
    capacity: '~1 150 m² Terreno Produtivo',
    autonomy: 'Consumo Próprio de Fruta e Hortícolas',
    annualYield: '6 canteiros elevados + olival e árvores de fruto',
    summary:
      'Organização da zona posterior do lote com rega gota-a-gota automatizada por gravidade/bomba solar, zona de compostagem junto ao antigo estábulo e preservação do pomar adulto.',
  },
];

export const COST_ESTIMATE_ITEMS: CostEstimateItem[] = [
  {
    id: 'roof',
    category: 'civil',
    categoryLabel: 'Obra Civil',
    title: 'Cobertura Nova, Isolamento & Algerozes Pluviais',
    detail: 'Estrutura revista, subtelha impermeável, XPS 80 mm, telha lusa e caleiras de captação (casa + anexos).',
    minCost: 14000,
    maxCost: 17000,
  },
  {
    id: 'facades',
    category: 'civil',
    categoryLabel: 'Obra Civil',
    title: 'Fachadas em Alvenaria Rebocada & Isolamento Térmico',
    detail: 'Reparação de rebocos existentes, sistema ETICS / reboco de cal mineral e pintura respirável (zero pedra).',
    minCost: 13500,
    maxCost: 17500,
  },
  {
    id: 'windows',
    category: 'civil',
    categoryLabel: 'Obra Civil',
    title: 'Caixilharia Térmica & Portadas Verde-Oliveira',
    detail: 'Janelas de corte térmico com vidro duplo baixo-emissivo, portas exteriores e portão de garagem.',
    minCost: 9500,
    maxCost: 12000,
  },
  {
    id: 'interiors',
    category: 'civil',
    categoryLabel: 'Obra Civil',
    title: 'Open Space R/C, Pavimentos, Tetos & Soalho Piso 1',
    detail: 'Abertura interior, isolamento de tetos em lã mineral, microcimento/cerâmica Piso 0 e afagamento soalho.',
    minCost: 16000,
    maxCost: 21000,
  },
  {
    id: 'kitchen-wc',
    category: 'civil',
    categoryLabel: 'Obra Civil',
    title: 'Cozinha Equipada (Indução), 2 WCs & Closet / Carpintarias',
    detail: 'Mobiliário em carvalho, eletrodomésticos A+++, 2 WCs (Suíte + R/C), closet walk-in da suíte e roupeiros.',
    minCost: 13500,
    maxCost: 17000,
  },
  {
    id: 'plumbing-elec',
    category: 'civil',
    categoryLabel: 'Obra Civil',
    title: 'Redes Elétricas & Canalização Dupla (Rede + Pluvial)',
    detail: 'Quadro preparado para solar/VE, esgotos e tubagem independente de água pluvial para WCs e lavandaria.',
    minCost: 8500,
    maxCost: 11000,
  },
  {
    id: 'annex-patio',
    category: 'civil',
    categoryLabel: 'Obra Civil',
    title: 'Anexos Rebocados, Garagem, Pátio & Pérgola',
    detail: 'Conversão do anexo em lavandaria técnica/estúdio, recuperação da garagem, pátio pavimentado e pérgola.',
    minCost: 11000,
    maxCost: 14500,
  },
  {
    id: 'solar-pack',
    category: 'autossuficiencia',
    categoryLabel: 'Autossuficiência',
    title: 'Sistema Solar 6,4 kWp + Inversor Híbrido + Bateria 15 kWh',
    detail: '14 módulos 455 Wp, bateria LFP de alta durabilidade, backup de emergência e certificação DGEG.',
    minCost: 11500,
    maxCost: 14000,
  },
  {
    id: 'aqs-hvac',
    category: 'autossuficiencia',
    categoryLabel: 'Autossuficiência',
    title: 'Bomba de Calor AQS 270 L + Climatização Inverter A+++',
    detail: 'Produção de águas quentes para 4 pessoas via solar e unidades de climatização de baixo consumo.',
    minCost: 5200,
    maxCost: 6800,
  },
  {
    id: 'rainwater-pack',
    category: 'autossuficiencia',
    categoryLabel: 'Autossuficiência',
    title: 'Cisterna Enterrada 15 000 L, Filtração & Hidropressor',
    detail: 'Escavação, tanque subterrâneo, filtro de vórtice, bomba silenciosa, comutador automático e tomadas exteriores.',
    minCost: 4800,
    maxCost: 6500,
  },
  {
    id: 'garden-irrigation',
    category: 'autossuficiencia',
    categoryLabel: 'Autossuficiência',
    title: 'Rega Gota-a-Gota, 6 Canteiros de Horta & Compostagem',
    detail: 'Rede de rega setorial para horta e pomar, canteiros em madeira tratada e área técnica de compostagem.',
    minCost: 1500,
    maxCost: 2200,
  },
  {
    id: 'engineering',
    category: 'tecnico',
    categoryLabel: 'Projetos & Margem',
    title: 'Projetos Técnicos, Comunicação Prévia & Imprevistos',
    detail: 'Arquitetura, especialidades térmicas/hidráulicas, direção de obra e reserva de contingência (~10%).',
    minCost: 11000,
    maxCost: 14500,
  },
];

export const TIMELINE_PHASES: TimelinePhase[] = [
  {
    phase: 'Fase 1',
    months: 'Meses 1 – 2',
    durationWeeks: '6 a 8 semanas',
    title: 'Levantamento, Projetos & Licenciamento',
    tasks: [
      'Levantamento rigoroso da moradia (108 m²) e anexos existentes',
      'Projeto de arquitetura, estabilidade, redes duplas de água e térmica',
      'Comunicação prévia / enquadramento na Câmara Municipal de Alvaiázere e adjudicação',
    ],
  },
  {
    phase: 'Fase 2',
    months: 'Meses 3 – 4',
    durationWeeks: '8 semanas',
    title: 'Cisterna Subterrânea, Cobertura & Alvenarias',
    tasks: [
      'Escavação e enterramento da cisterna de 15 000 L junto ao pátio sul',
      'Nova cobertura com isolamento térmico e caleiras de captação pluvial',
      'Abertura do open space no R/C e reparação/isolamento das fachadas rebocadas',
    ],
  },
  {
    phase: 'Fase 3',
    months: 'Meses 5 – 6',
    durationWeeks: '8 semanas',
    title: 'Redes Técnicas, Solar & Caixilharias',
    tasks: [
      'Passagem de redes elétricas e tubagem separada de águas pluviais para lavagens/WCs',
      'Instalação de caixilharia verde-oliveira, bomba de calor AQS e climatização A+++',
      'Montagem dos 14 painéis solares (6,4 kWp), inversor híbrido e bateria LFP de 15 kWh',
    ],
  },
  {
    phase: 'Fase 4',
    months: 'Meses 7 – 8',
    durationWeeks: '6 a 8 semanas',
    title: 'Acabamentos, Pérgola, Horta & Comissionamento',
    tasks: [
      'Pavimentos, cozinha de indução, casas de banho, carpintarias e pinturas de cal',
      'Montagem da pérgola em madeira, canteiros elevados e rega gota-a-gota no pomar',
      'Testes finais de autonomia solar/hídrica e entrega chave-na-mão à família',
    ],
  },
];

export const CLEAN_DESCRIPTION_PARAGRAPHS = [
  'Venha viver numa das zonas mais belas do centro de Portugal. Alvaiázere é uma pequena vila onde a matriz é a natureza e a tranquilidade, rodeada de paisagens de cortar a respiração. Locais como as Fragas de São Simão, Foz de Alge, Casal de São Simão ou a Praia das Rocas ficam a apenas alguns minutos.',
  'Na localidade de Feteira, em Pussos São Pedro (Alvaiázere), esta pequena quinta é composta por uma moradia de dois andares, complexo de anexos e um terreno com cerca de 1.600 m².',
  'Datada de 1937, a moradia conta com cerca de 108 m² de área (excluindo anexos) e um enorme potencial de reabilitação, podendo ser remodelada com facilidade.',
  'No rés do chão encontra uma cozinha com sala em open space, uma casa de banho e ainda uma divisão livre e ampla para aproveitar como mais lhe convier. No primeiro andar dispõe de 3 quartos, casa de banho, duas salas e arrecadação.',
  'O exterior inclui um complexo de anexos composto por garagem, arrecadação, antigo estábulo para animais de médio porte e galinheiro, além de excelentes acessos à IC3 e à autoestrada A13.',
];

export const PROPERTY_COMPOSITION = [
  '3 Quartos',
  '3 Salas',
  '1 Cozinha (open space no R/C)',
  '2 Casas de banho',
  '1 Arrecadação',
  '1 Garagem e vários anexos',
  'Terreno rústico com ~1 600 m²',
];

export const FACEBOOK_POST_TEMPLATE = `🏡 Moradia T3 com Terreno e Anexos — Feteira, Alvaiázere | 130 000 €

Procura tranquilidade no centro de Portugal com potencial para recuperar ao seu gosto?
Esta pequena quinta de 1937 fica na Feteira (Pussos São Pedro, Alvaiázere), a poucos minutos das Fragas de São Simão, Casal de São Simão, Foz de Alge e Praia das Rocas.

✅ 108 m² de moradia (2 pisos) + complexo de anexos
✅ Terreno com cerca de 1 600 m²
✅ Rés do chão: cozinha + sala em open space, casa de banho e divisão ampla
✅ 1.º andar: 3 quartos, 2 salas, casa de banho e arrecadação
✅ Exterior: garagem, arrecadação, antigos estábulos e terreno com árvores de fruto
✅ Ótimos acessos junto à IC3 e A13

📩 Envie mensagem privada para mais informações ou marcação de visita.`;

export const PROPERTY_PHOTOS: PropertyPhoto[] = [
  {
    id: '01',
    filename: '01_fachada_principal.jpg',
    url: '/clean_photos/01_fachada_principal.jpg',
    title: 'Fachada Principal e Garagem',
    category: 'exterior',
    categoryLabel: 'Exterior',
    videoRecommended: true,
  },
  {
    id: '02',
    filename: '02_fachada_e_muro.jpg',
    url: '/clean_photos/02_fachada_e_muro.jpg',
    title: 'Fachada Lateral e Muro da Estrada',
    category: 'exterior',
    categoryLabel: 'Exterior',
    videoRecommended: true,
  },
  {
    id: '03',
    filename: '03_vista_aerea_delimitacao.jpg',
    url: '/clean_photos/03_vista_aerea_delimitacao.jpg',
    title: 'Vista Aérea com Delimitação do Terreno',
    category: 'exterior',
    categoryLabel: 'Exterior',
    videoRecommended: true,
  },
  {
    id: '04',
    filename: '04_interior_sala_entrada.jpg',
    url: '/clean_photos/04_interior_sala_entrada.jpg',
    title: 'Sala de Entrada (1.º Piso)',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: true,
  },
  {
    id: '05',
    filename: '05_sala_de_estar.jpg',
    url: '/clean_photos/05_sala_de_estar.jpg',
    title: 'Sala de Estar e Jantar',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: true,
  },
  {
    id: '06',
    filename: '06_corredor_interior.jpg',
    url: '/clean_photos/06_corredor_interior.jpg',
    title: 'Hall de Distribuição Interior',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: false,
  },
  {
    id: '07',
    filename: '07_cozinha_principal.jpg',
    url: '/clean_photos/07_cozinha_principal.jpg',
    title: 'Cozinha e Zona de Refeições',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: true,
  },
  {
    id: '08',
    filename: '08_cozinha_zona_preparo.jpg',
    url: '/clean_photos/08_cozinha_zona_preparo.jpg',
    title: 'Cozinha (Vista Alternativa)',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: false,
  },
  {
    id: '09',
    filename: '09_antecamara_quarto.jpg',
    url: '/clean_photos/09_antecamara_quarto.jpg',
    title: 'Sala de Ligação / Antecâmara',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: false,
  },
  {
    id: '10',
    filename: '10_quarto_1.jpg',
    url: '/clean_photos/10_quarto_1.jpg',
    title: 'Quarto Principal',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: true,
  },
  {
    id: '11',
    filename: '11_quarto_1_roupeiro.jpg',
    url: '/clean_photos/11_quarto_1_roupeiro.jpg',
    title: 'Quarto Principal com Roupeiro',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: false,
  },
  {
    id: '12',
    filename: '12_quarto_2.jpg',
    url: '/clean_photos/12_quarto_2.jpg',
    title: 'Segundo Quarto com Luz Natural',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: true,
  },
  {
    id: '13',
    filename: '13_casa_de_banho.jpg',
    url: '/clean_photos/13_casa_de_banho.jpg',
    title: 'Casa de Banho',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: false,
  },
  {
    id: '14',
    filename: '14_anexo_arrumos_1.jpg',
    url: '/clean_photos/14_anexo_arrumos_1.jpg',
    title: 'Anexo Interior / Arrumos',
    category: 'anexos',
    categoryLabel: 'Anexos',
    videoRecommended: true,
  },
  {
    id: '15',
    filename: '15_anexo_arrumos_2.jpg',
    url: '/clean_photos/15_anexo_arrumos_2.jpg',
    title: 'Anexo Coberto / Antigo Estábulo',
    category: 'anexos',
    categoryLabel: 'Anexos',
    videoRecommended: false,
  },
  {
    id: '16',
    filename: '16_patio_e_anexos.jpg',
    url: '/clean_photos/16_patio_e_anexos.jpg',
    title: 'Pátio Exterior dos Anexos',
    category: 'anexos',
    categoryLabel: 'Anexos',
    videoRecommended: true,
  },
  {
    id: '17',
    filename: '17_garagem.jpg',
    url: '/clean_photos/17_garagem.jpg',
    title: 'Garagem Fechada',
    category: 'anexos',
    categoryLabel: 'Anexos',
    videoRecommended: false,
  },
  {
    id: '18',
    filename: '18_terreno_e_pomar.jpg',
    url: '/clean_photos/18_terreno_e_pomar.jpg',
    title: 'Terreno Rústico com Árvores de Fruto',
    category: 'exterior',
    categoryLabel: 'Exterior',
    videoRecommended: true,
  },
  {
    id: '19',
    filename: '19_terreno_horta.jpg',
    url: '/clean_photos/19_terreno_horta.jpg',
    title: 'Zona de Cultivo e Pomar',
    category: 'exterior',
    categoryLabel: 'Exterior',
    videoRecommended: false,
  },
  {
    id: '20',
    filename: '20_terreno_vista_ampla.jpg',
    url: '/clean_photos/20_terreno_vista_ampla.jpg',
    title: 'Vista Ampla do Terreno (1 600 m²)',
    category: 'exterior',
    categoryLabel: 'Exterior',
    videoRecommended: true,
  },
  {
    id: '21',
    filename: '21_vista_aerea_aldea.jpg',
    url: '/clean_photos/21_vista_aerea_aldea.jpg',
    title: 'Vista Aérea da Localidade',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: true,
  },
  {
    id: '22',
    filename: '22_vista_panoramica_serra.jpg',
    url: '/clean_photos/22_vista_panoramica_serra.jpg',
    title: 'Panorâmica sobre o Vale e Serra',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: true,
  },
  {
    id: '23',
    filename: '23_fragas_sao_simao_ribeira.jpg',
    url: '/clean_photos/23_fragas_sao_simao_ribeira.jpg',
    title: 'Fragas de São Simão',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: true,
  },
  {
    id: '24',
    filename: '24_fragas_sao_simao_miradouro.jpg',
    url: '/clean_photos/24_fragas_sao_simao_miradouro.jpg',
    title: 'Miradouro e Passadiços de São Simão',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: true,
  },
  {
    id: '25',
    filename: '25_praia_fluvial_fragas.jpg',
    url: '/clean_photos/25_praia_fluvial_fragas.jpg',
    title: 'Praia Fluvial nas Proximidades',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: false,
  },
  {
    id: '26',
    filename: '26_ponte_sobre_ribeira.jpg',
    url: '/clean_photos/26_ponte_sobre_ribeira.jpg',
    title: 'Ribeira e Ponte Pedonal',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: false,
  },
  {
    id: '27',
    filename: '27_casal_de_sao_simao.jpg',
    url: '/clean_photos/27_casal_de_sao_simao.jpg',
    title: 'Aldeia de Xisto — Casal de São Simão',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: true,
  },
  {
    id: '28',
    filename: '28_praia_das_rocas.jpg',
    url: '/clean_photos/28_praia_das_rocas.jpg',
    title: 'Praia das Rocas (a minutos)',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: false,
  },
  {
    id: '29',
    filename: '29_foz_de_alge_envolvente.jpg',
    url: '/clean_photos/29_foz_de_alge_envolvente.jpg',
    title: 'Paisagem Ribeirinha (Envolvente)',
    category: 'envolvente',
    categoryLabel: 'Envolvente',
    videoRecommended: false,
  },
  {
    id: '30',
    filename: '30_wc_res_do_chao.jpg',
    url: '/clean_photos/30_wc_res_do_chao.jpg',
    title: 'WC do Rés do Chão (Estado Original)',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: true,
  },
  {
    id: '31',
    filename: '31_rc_divisao_livre.jpg',
    url: '/clean_photos/31_rc_divisao_livre.jpg',
    title: 'Divisão Ampla R/C c/ Vigas (Original)',
    category: 'interior',
    categoryLabel: 'Interior',
    videoRecommended: true,
  },
  {
    id: '32',
    filename: '32_adega_anexo_interior.jpg',
    url: '/clean_photos/32_adega_anexo_interior.jpg',
    title: 'Antiga Adega / Hall c/ Saída ao Pomar',
    category: 'anexos',
    categoryLabel: 'Anexos',
    videoRecommended: true,
  },
  {
    id: '33',
    filename: '33_patio_escada_garagem.jpg',
    url: '/clean_photos/33_patio_escada_garagem.jpg',
    title: 'Pátio Lateral, Escada Exterior & Garagem',
    category: 'exterior',
    categoryLabel: 'Exterior',
    videoRecommended: true,
  },
];
