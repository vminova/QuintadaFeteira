export interface MqlItem {
  code: string;
  chapter: string;
  description: string;
  unit: string;
  quantity: number;
  notes: string;
}

export interface ChecklistItem {
  id: string;
  group: 'camara' | 'tecnicos' | 'empreiteiros';
  groupLabel: string;
  title: string;
  detail: string;
  mandatoryFor: string;
}

export const ARCH_MEMORIA_SECTIONS = [
  {
    heading: '1. Identificação da Operação Urbanística e Levantamento Fotográfico Validado',
    body: [
      'Designação: Projeto de Reabilitação, Eficiência Energética e Autossuficiência Hídrica de Moradia Unifamiliar T3 e Complexo de Anexos (incluindo Garagem Fechada como Anexo).',
      'Localização: Estrada Nacional 356 (EN356), N.º 123, Lugar de Feteira, Freguesia de Pussos São Pedro, 3250-386 Alvaiázere.',
      'Coordenadas Geográficas (WGS84): 39.802180° N, -8.371668° W.',
      'Volumetria e Implantação Interpoladas (Ortofotomapa Google 39.802180, -8.371668 + Fotos 01–03 & 33): O lote possui frente de ~27,00 m sobre a EN356 e profundidade de ~59,00 m para Norte (~1 593 m² reais / 1 600 m² registados). A moradia de 1937 (108,00 m² úteis em 2 pisos = 54,00 m²/piso) implanta-se no gaveto Poente/EN356 com corpo frontal de ~9,60 × 4,25 m (3 portas R/C e 3 janelas Piso 1) e corpo traseiro em "L" de ~4,20 × 5,20 m (~9,45 m de profundidade total), servido por escada exterior lateral a Nascente.',
      'Complexo de Anexos (~65,00 m²) & Frente Nascente (~12,60 m): (a) Anexo 1 — Garagem Fechada (~24,00 m², 4,80 × 5,00 m) contígua a Nascente da moradia, com portão à EN356 e porta ao pátio; (b) Faixa Nascente com muro e portão metálico para o jardim/relvado (~12,60 m até à extrema Nascente, Foto 02); (c) Anexo 2 Posterior (~41,00 m², ~4,80 × 8,50 m) em alinhamento atrás da asa traseira, integrando antiga adega de vigas com saída ao pomar, divisão técnica sob claraboia e arrumos.',
      'Sistema Construtivo Existente: Paredes exteriores e interiores em alvenaria/blocos rebocados (sem construção em pedra), cobertura em telha cerâmica lusa na moradia e garagem, vigamento de madeira aparente no R/C e soalho em madeira no 1.º piso.',
    ],
  },
  {
    heading: '2. Enquadramento Legal e Procedimento na CM Alvaiázere (Simplex Urbanístico)',
    body: [
      'A presente intervenção enquadra-se no Regime Jurídico da Urbanização e da Edificação (RJUE — Decreto-Lei n.º 555/99, com as alterações do Decreto-Lei n.º 10/2024 — Simplex Urbanístico) e Portaria n.º 71-A/2024:',
      '• Obras Isentas de Controlo Prévio (Artigo 6.º do RJUE): Remodelações interiores sem alteração estrutural portante (cozinha open space R/C, divisão ampla com vigas de madeira, 2 casas de banho, Suíte Principal com Closet Walk-in, quartos e adega), rebocos/ETICS exteriores mantendo alinhamentos e cor clara, beneficiação da Garagem Fechada (Anexo 1) e instalação de painéis solares coplanares (6,4 kWp) e cisterna enterrada (15 000 L).',
      '• Comunicação Prévia / Licenciamento (se aplicável): Necessário na CM Alvaiázere apenas caso se alterem dimensões de vãos na fachada frontal (EN356), cércea da cobertura ou alteração de uso dos anexos posteriores para zona habitacional/estúdio (recomenda-se manter o anexo técnico/lavandaria como apoio à habitação).',
      '• Estatuto Anterior a 1951: Edifício principal datado de 1937, dispensado de licença de utilização original mediante certidão matricial comprovativa.',
    ],
  },
  {
    heading: '3. Programa Funcional Validado — Todas as Divisões (Família de 4 Pessoas)',
    body: [
      'Distribuição validada divisão a divisão a partir das fotografias e do vídeo completo do imóvel:',
      '• Piso 0 (Rés do Chão da Moradia — 54,00 m² + Escada Exterior Lateral): Cozinha e zona de refeições em open space mantendo o arco estrutural à esquerda e mesa/aparador à direita (fotos 07/08, ~24,50 m²), Divisão Ampla polivalente com teto em vigas de madeira restaurado para sala/escritório (foto 31, ~16,00 m²), WC Social completo com base de duche e rede pluvial (foto 30, ~5,00 m²) e hall/circulação à escada interior (~8,50 m²).',
      '• Piso 1 (1.º Andar da Moradia — 54,00 m², acesso por escada exterior lateral foto 33 e interior): Sala de Entrada/Distribuição com 2 portas verdes frontais (fotos 04 e 06, ~6,50 m²), Sala de Estar luminosa com as 2 janelas de peitoril para a EN356 e soalho em pinho (foto 05, ~13,50 m²), Ala da Suíte Principal composta por Quarto de Casal com roupeiro embutido (fotos 10/11, ~12,50 m²), Closet Walk-in dedicado na ex-antecâmara (foto 09, ~6,50 m²) e WC Privativo da Suíte (foto 13, ~5,00 m²), além do Quarto 2 ligado diretamente à Sala de Entrada (foto 12, ~10,00 m²).',
      '• Anexo 1 — Garagem Fechada (24,00 m² — fotos 17 e 33): Espaço autónomo contíguo à moradia junto ao pátio lateral (4,80 × 5,00 m), rebocado interior e exteriormente, pavimento epóxi, portão isolado verde-oliveira e Wallbox solar 7,4 kW.',
      '• Anexo 2 — Adega Familiar, Sala Técnica & Lavandaria (41,00 m² — fotos 14, 15, 16 e 32): Galeria de vigas em madeira convertida em Adega/Despensa e Lavandaria com porta envidraçada direta ao pomar (foto 32), conjugada com a sala técnica sob claraboia para alojar inversor solar 6 kW, bateria LFP 15 kWh, bomba calor AQS 270 L e filtração pluvial.',
    ],
  },
  {
    heading: '4. Solução Construtiva, Materialidade e Acabamentos (Zero Pedra)',
    body: [
      'Respeitando a natureza original da construção em alvenaria rebocada (excluindo totalmente alvenarias ou revestimentos em pedra aparente), adotam-se soluções de elevada durabilidade e desempenho higrotérmico:',
      '• Fachadas: Limpeza, picagem pontual de rebocos degradados, aplicação de sistema de isolamento térmico pelo exterior (ETICS 60 mm em EPS/lã mineral ou reboco térmico de cal) com acabamento mineral areado fino e pintura de cal/silicato em branco-quente.',
      '• Cobertura: Substituição integral de ripado e telha, incorporação de subtelha impermeável respirável, isolamento térmico em XPS (80 mm) entre/sobre vigamento e revestimento final em telha cerâmica lusa tradicional, com algerozes e tubos de queda lacados encaminhados para o sistema de recuperação de águas pluviais.',
      '• Vãos Exteriores: Caixilharia em alumínio ou PVC com corte térmico, vidro duplo baixo-emissivo (Ug ≤ 1,1 W/m²K) e portadas/portão em tom verde-oliveira tradicional.',
      '• Pavimentos e Interiores: Piso 0 com betonilha regularizada, isolamento térmico e pavimento cerâmico contínuo ou microcimento em tom natural; Piso 1 com recuperação integral, afagamento e envernizamento mate do soalho em pinho; tetos falsos em gesso cartonado com lã mineral (60 mm).',
    ],
  },
  {
    heading: '5. Regulamento Geral das Edificações Urbanas (RGEU), Térmica e Acessibilidades',
    body: [
      '• Desempenho Energético (SCE / DL n.º 101-D/2020): A combinação de ETICS nas fachadas, XPS 80 mm na cobertura, vidro duplo térmico, bomba de calor AQS e 6,4 kWp fotovoltaicos eleva o edifício de classe energética pré-existente estimada E/F para classe A / A+.',
      '• Acessibilidades (DL n.º 163/2006): Por se tratar de reabilitação de edifício de 1937, prevê-se no Piso 0 o acesso nivelado a partir do logradouro posterior para a zona de estar/cozinha, escritório convertível em quarto térreo e WC social dimensionado com área de rotação livre.',
      '• Segurança Contra Incêndios em Edifícios (SCIE — 1.ª Categoria de Risco, Utilização-Tipo I Habitacional): Detetor autónomo de fumo na zona de cozinha/circulação, extintor portátil 6 kg ABC na garagem/zona técnica e corte geral de emergência na instalação fotovoltaica devidamente sinalizado.',
    ],
  },
];

export const SPECIALTIES_MEMORIA_SECTIONS = [
  {
    heading: 'A. Especialidade Elétrica, UPAC Solar (6,4 kWp), Bateria 15 kWh & VE (DES. 05)',
    body: [
      '• Dimensionamento para Família de 4 Pessoas: Consumo anual estimado de 5 800 a 6 400 kWh/ano (habitação 100% elétrica, sem gás, com cozinha de indução 7,2 kW, bomba de calor AQS 270 L e climatização A+++).',
      '• Campo Fotovoltaico (2 Strings MPPT): 14 módulos monocristalinos N-Type de 455 Wp (6,37 kWp total) distribuídos exclusivamente nas coberturas Sul/Poente próprias: 10 módulos na moradia em L (String 1) + 4 módulos na Garagem Anexo 1 (String 2).',
      '• Central Técnica (Anexo 2) & QGBT: Ligação em cabo solar DC 6 mm² com seccionador e descarregadores Tipo I+II ao Inversor Híbrido 6,0 kW e Banco LFP 15,0 kWh; saída Backup + Quadro Geral (QGBT) na entrada do R/C com circuitos diferenciados (Iluminação LED 10 A, Tomadas 16 A, Indução 32 A, AQS 16 A, AVAC 20 A e Wallbox VE 32 A/7,4 kW na Garagem Anexo 1) + Rede ITED fibra.',
      '• Produção e Autonomia: Radiação média em Alvaiázere garante ~9 400 kWh/ano produzidos (85%–92% de autossuficiência elétrica anual).',
    ],
  },
  {
    heading: 'B. Especialidade Térmica (REH / ETICS), AVAC A+++ & Estabilidade Estrutural (DES. 07)',
    body: [
      '• Estabilidade & Estruturas: Mantença integral das paredes resistentes em alvenaria rebocada (espessura 0,30 m), reforço pontual do vão interior Open Space no R/C com lintel metálico HEA 160 / betão armado, revisão e tratamento fungicida dos barrotes de madeira dos pavimentos (fotos 31/32) e novo vigamento/cinta de coroamento na cobertura.',
      '• Envolvente Térmica (REH): Reboco ETICS 60 mm EPS/lã mineral nas fachadas (U ≤ 0,34 W/m²K), XPS 80 mm sob telha lusa (U ≤ 0,27 W/m²K), XPS 40 mm sob laje do R/C e vãos verde-oliveira com vidro duplo 4/16/4 árgon (Ug ≤ 1,1 W/m²K), garantindo classe energética final A+.',
      '• AQS & Climatização: Bomba de calor AQS 270 L (COP ≥ 3,5, contacto SG Ready solar), sistema multi-split Inverter A+++ com unidade exterior discreta no pátio posterior e 4 unidades interiores (Sala Estar, Open Space, Suíte Principal e Quarto 2), mais recuperador de calor na chaminé existente da cozinha.',
    ],
  },
  {
    heading: 'C. Especialidade Hidráulica: Rede Fria/Quente & Recuperação Pluvial 15 000 L (DES. 06)',
    body: [
      '• Bacia de Captação: Caleiras e tubos de queda em chapa lacada cobrindo ~140 m² reais próprios (Moradia ~68 m² + Garagem ~27 m² + Anexo 2 ~45 m²), captando ~106 400 L/ano com precipitação média de ~950 mm/ano em Alvaiázere.',
      '• Cisterna & Tratamento: Cisterna enterrada de 15 000 L junto ao pátio posterior / horta com pré-filtro first-flush, filtro de vórtice inox (≤ 0,5 mm) e ladrão sifonado para drenagem.',
      '• Rede Dupla & Segurança Sanitária (EN 1717 / ETA ANQIP 0701): Grupo hidropressor na Sala Técnica do Anexo 2 com desconexão física AA/AB alimentando: (1) torneira exterior do pátio (foto 16) e lavagens de garagem, (2) rede setorial de rega gota-a-gota na horta de 6 canteiros e pomar, e (3) circuito roxo/azul identificado de "Água Não Potável" para os 2 autoclismos (WC R/C + WC Suíte) e máquina de lavar roupa.',
    ],
  },
  {
    heading: 'D. Especialidade Saneamento, Águas Residuais & Economia Circular (DES. 06)',
    body: [
      '• Águas Residuais Domésticas: Rede gravítica separativa em PVC Ø90/Ø110 mm recolhendo os ramais do WC R/C, Cozinha (caixa retentora de gorduras), WC da Suíte Piso 1 (coluna de queda isolada) e Lavandaria do Anexo 2 até caixas de visita ventiladas e ramal domiciliário da EN356 (ou sistema compacto homologado conforme ligação camarária).',
      '• Compostagem & Biomassa: Aproveitamento do extremo Norte do terreno com zona de compostagem junto à horta biológica de 6 canteiros elevados e pomar adulto.',
    ],
  },
];

export const MQL_ITEMS: MqlItem[] = [
  // Cap 01
  {
    code: '01.01',
    chapter: '01 · Estaleiro, Demolições & Trabalhos Preparatórios',
    description: 'Montagem de estaleiro, vedações provisórias na frente EN356, sinalização de segurança e ligações provisórias de água e energia.',
    unit: 'vg',
    quantity: 1,
    notes: 'Incluir andaimes homologados na fachada frontal e posterior',
  },
  {
    code: '01.02',
    chapter: '01 · Estaleiro, Demolições & Trabalhos Preparatórios',
    description: 'Desmontagem integral de cobertura existente (telha e ripado degradado), remoção de caixilharias antigas e limpeza geral.',
    unit: 'm²',
    quantity: 145,
    notes: 'Inclui moradia e anexos com transporte de entulhos a vazadouro autorizado',
  },
  {
    code: '01.03',
    chapter: '01 · Estaleiro, Demolições & Trabalhos Preparatórios',
    description: 'Abertura controlada de vãos interiores no R/C (open space cozinha/sala) com fornecimento e colocação de lintel metálico/betão armado.',
    unit: 'vg',
    quantity: 1,
    notes: 'Execução escorada conforme indicação de estabilidade',
  },
  // Cap 02
  {
    code: '02.01',
    chapter: '02 · Cobertura, Isolamento Térmico & Captação Pluvial',
    description: 'Fornecimento e assentamento de nova estrutura secundária/madreamento tratado, placa de subtelha impermeável e isolamento térmico XPS 80 mm.',
    unit: 'm²',
    quantity: 145,
    notes: 'Moradia (70 m²) + Garagem (29 m²) + Anexos (46 m²)',
  },
  {
    code: '02.02',
    chapter: '02 · Cobertura, Isolamento Térmico & Captação Pluvial',
    description: 'Fornecimento e assentamento de telha cerâmica lusa de qualidade superior, incluindo cumeeiras e remates com argamassa/fita ventilada.',
    unit: 'm²',
    quantity: 145,
    notes: 'Telha limpa adequada à captação de água pluvial',
  },
  {
    code: '02.03',
    chapter: '02 · Cobertura, Isolamento Térmico & Captação Pluvial',
    description: 'Algerozes e tubos de queda em chapa lacada verde-oliveira/cinza com rede anti-folhas, ligados ao coletor da cisterna.',
    unit: 'ml',
    quantity: 58,
    notes: 'Inclui acessórios de fixação e descidas até ao filtro pluvial',
  },
  // Cap 03
  {
    code: '03.01',
    chapter: '03 · Fachadas em Alvenaria Rebocada & ETICS (Zero Pedra)',
    description: 'Lavagem de alta pressão, picagem e regularização de rebocos soltos em alvenaria existente (sem pedra aparente).',
    unit: 'm²',
    quantity: 215,
    notes: 'Alçados da moradia, garagem e anexos',
  },
  {
    code: '03.02',
    chapter: '03 · Fachadas em Alvenaria Rebocada & ETICS (Zero Pedra)',
    description: 'Aplicação de sistema ETICS (capoto 60 mm EPS / lã mineral nos panos húmidos) com rede de fibra de vidro, barramento e reboco mineral fino branco-quente.',
    unit: 'm²',
    quantity: 215,
    notes: 'Acabamento liso/areado fino respirável + pintura de silicato',
  },
  {
    code: '03.03',
    chapter: '03 · Fachadas em Alvenaria Rebocada & ETICS (Zero Pedra)',
    description: 'Reparação e pintura de paredes interiores com estuque projetado/gesso ou argamassa de cal respirável (2 demãos tinta ecológica branca).',
    unit: 'm²',
    quantity: 310,
    notes: 'Inclui Piso 0, Piso 1 e anexo',
  },
  // Cap 04
  {
    code: '04.01',
    chapter: '04 · Caixilharias Térmicas, Portas & Portões',
    description: 'Janelas oscilo-batentes em alumínio/PVC com corte térmico lacado verde-oliveira e vidro duplo baixo-emissivo (4/16/4 árgon).',
    unit: 'm²',
    quantity: 19.5,
    notes: 'Vãos da moradia e envidraçados amplos do anexo ao pátio',
  },
  {
    code: '04.02',
    chapter: '04 · Caixilharias Térmicas, Portas & Portões',
    description: 'Portas exteriores térmicas de entrada em acabamento verde-oliveira (3 un.) e portão de garagem seccionado/batente automatizado (1 un.).',
    unit: 'un',
    quantity: 4,
    notes: 'Inclui ferragens em inox escovado e fechadura de segurança',
  },
  // Cap 05
  {
    code: '05.01',
    chapter: '05 · Pavimentos, Tetos Falsos & Isolamentos',
    description: 'Execução de camada de regularização com isolamento XPS 40 mm e pavimento cerâmico/microcimento bege-natural no Piso 0 e anexo.',
    unit: 'm²',
    quantity: 82,
    notes: 'Inclui rodapé embutido ou cerâmico à cor',
  },
  {
    code: '05.02',
    chapter: '05 · Pavimentos, Tetos Falsos & Isolamentos',
    description: 'Recuperação integral do soalho em madeira de pinho no 1.º andar: substituição de réguas danificadas, afagamento e 3 demãos de verniz aquoso mate.',
    unit: 'm²',
    quantity: 54,
    notes: 'Inclui revisão acústica entre pisos',
  },
  {
    code: '05.03',
    chapter: '05 · Pavimentos, Tetos Falsos & Isolamentos',
    description: 'Tetos falsos em placa de gesso cartonado (hidrófugo nos WCs) com isolamento térmico/acústico em lã mineral 60 mm.',
    unit: 'm²',
    quantity: 112,
    notes: 'Inclui alçapões de inspeção e sancas para iluminação LED',
  },
  // Cap 06
  {
    code: '06.01',
    chapter: '06 · Cozinha, Casas de Banho & Carpintarias',
    description: 'Fornecimento e montagem de cozinha em melamina/folha de carvalho e frentes verde-salva, tampo compacto, lava-louça e eletrodomésticos A+++ (indução, forno, exaustor, MLL).',
    unit: 'vg',
    quantity: 1,
    notes: '100% elétrica para aproveitamento do sistema solar',
  },
  {
    code: '06.02',
    chapter: '06 · Cozinha, Casas de Banho & Carpintarias',
    description: 'Remodelação completa de 2 casas de banho (Piso 0 e Piso 1): impermeabilização, revestimento cerâmico, bases de duche, resguardos, sanitas dupla descarga e móveis lavatório.',
    unit: 'un',
    quantity: 2,
    notes: 'Torneiras com redutores de caudal (≤ 5 L/min)',
  },
  {
    code: '06.03',
    chapter: '06 · Cozinha, Casas de Banho & Carpintarias',
    description: 'Portas interiores lacadas/carvalho (8 un.), mobiliário completo de Closet Walk-in em carvalho na Suíte Principal (ex-antecâmara) e roupeiros embutidos nos restantes quartos.',
    unit: 'vg',
    quantity: 1,
    notes: 'Inclui iluminação LED integrada no closet e corrimão da escada',
  },
  // Cap 07
  {
    code: '07.01',
    chapter: '07 · Redes Elétricas, ITED & Canalização Dupla (Rede + Pluvial)',
    description: 'Instalação elétrica completa nova (quadro preparado para solar, bateria e Wallbox 7,4 kW na garagem), aparelhagem, LED e rede ITED/fibra.',
    unit: 'vg',
    quantity: 1,
    notes: 'Inclui certificação elétrica regulamentar',
  },
  {
    code: '07.02',
    chapter: '07 · Redes Elétricas, ITED & Canalização Dupla (Rede + Pluvial)',
    description: 'Rede predial de águas quentes e frias em PPR/multicamada + rede dupla separada de água pluvial para 2 autoclismos, máquina de roupa e 2 torneiras exteriores.',
    unit: 'vg',
    quantity: 1,
    notes: 'Tubagem pluvial etiquetada conforme ETA ANQIP 0701',
  },
  {
    code: '07.03',
    chapter: '07 · Redes Elétricas, ITED & Canalização Dupla (Rede + Pluvial)',
    description: 'Rede de drenagem de águas residuais domésticas e águas pluviais com caixas de visita e ligação ao coletor público/tratamento local.',
    unit: 'vg',
    quantity: 1,
    notes: 'Separação total de esgotos e pluviais',
  },
  // Cap 08
  {
    code: '08.01',
    chapter: '08 · Sistema Solar Fotovoltaico, Bateria LFP & Bomba de Calor AQS',
    description: 'Sistema solar fotovoltaico 6,4 kWp (14 × 455 Wp N-Type All-Black), estrutura coplanar em telha lusa, inversor híbrido 6 kW c/ backup e bateria LFP 15 kWh.',
    unit: 'vg',
    quantity: 1,
    notes: 'Inclui quadro proteções DC/AC, monitorização Wi-Fi e registo DGEG',
  },
  {
    code: '08.02',
    chapter: '08 · Sistema Solar Fotovoltaico, Bateria LFP & Bomba de Calor AQS',
    description: 'Bomba de calor AQS 270 L (COP ≥ 3,5) c/ programação solar + sistema de ar condicionado multi-split A+++ (4 unidades interiores) + recuperador de calor na sala.',
    unit: 'vg',
    quantity: 1,
    notes: 'Dimensionado para família de 4 pessoas',
  },
  // Cap 09
  {
    code: '09.01',
    chapter: '09 · Recuperação de Águas Pluviais, Cisterna 15 000 L & Rega',
    description: 'Escavação mecânica, leito de areia/betão, fornecimento e enterramento de cisterna de 15 000 L com filtro de vórtice, first-flush, ladrão e tampa visitável.',
    unit: 'un',
    quantity: 1,
    notes: 'Localizada junto ao anexo sul com fácil manutenção',
  },
  {
    code: '09.02',
    chapter: '09 · Recuperação de Águas Pluviais, Cisterna 15 000 L & Rega',
    description: 'Central de bombagem silenciosa (hidropressor + depósito membrana), quadro de comutação automática com desconexão física EN 1717 e filtro duplo sedimentos/carvão.',
    unit: 'vg',
    quantity: 1,
    notes: 'Para lavagens exteriores, máquina de roupa, WCs e rega',
  },
  {
    code: '09.03',
    chapter: '09 · Recuperação de Águas Pluviais, Cisterna 15 000 L & Rega',
    description: 'Rede de rega automática gota-a-gota por eletroválvulas (horta + pomar), 6 canteiros elevados em madeira tratada (2,4 m × 1,0 m) e área de compostagem.',
    unit: 'vg',
    quantity: 1,
    notes: 'Autossuficiência hortícola familiar',
  },
  // Cap 10
  {
    code: '10.01',
    chapter: '10 · Pátio Exterior, Pérgola em Madeira & Garagem',
    description: 'Pavimentação do pátio social exterior em lajetas cerâmicas antiderrapantes/microcimento exterior (~55 m²) e execução de pérgola em madeira laminada tratada (~22 m²).',
    unit: 'vg',
    quantity: 1,
    notes: 'Área de refeições exterior para 4+ pessoas junta ao anexo',
  },
];

export const LICENSING_CHECKLIST: ChecklistItem[] = [
  {
    id: 'chk-caderneta',
    group: 'camara',
    groupLabel: '1. Documentos do Proprietário (Finanças & Conservatória)',
    title: 'Caderneta Predial Urbana e Rústica atualizadas',
    detail: 'Obtidas gratuitamente no Portal das Finanças (comprova artigos matriciais, áreas e ano de inscrição 1937).',
    mandatoryFor: 'CM Alvaiázere + Arquitecto',
  },
  {
    id: 'chk-certidao',
    group: 'camara',
    groupLabel: '1. Documentos do Proprietário (Finanças & Conservatória)',
    title: 'Certidão Permanente do Registo Predial',
    detail: 'Comprova a titularidade e a descrição exata do prédio urbano e terreno de 1 600 m².',
    mandatoryFor: 'CM Alvaiázere + Banco (se crédito)',
  },
  {
    id: 'chk-pre1951',
    group: 'camara',
    groupLabel: '1. Documentos do Proprietário (Finanças & Conservatória)',
    title: 'Comprovativo de Edifício Anterior a 1951',
    detail: 'Certidão matricial com data de 1937 (dispensa licença de utilização inicial para obras de reabilitação).',
    mandatoryFor: 'CM Alvaiázere (RJUE)',
  },
  {
    id: 'chk-topografia',
    group: 'tecnicos',
    groupLabel: '2. Levantamento & Peças Técnicas Assinadas',
    title: 'Levantamento Topográfico Georreferenciado (ETRS89)',
    detail: 'Planta rigorosa do terreno de 1 600 m², cotas altimétricas, implantação da casa/anexos e eixo da EN356.',
    mandatoryFor: 'Arquitetura + Comunicação Prévia',
  },
  {
    id: 'chk-arq-termos',
    group: 'tecnicos',
    groupLabel: '2. Levantamento & Peças Técnicas Assinadas',
    title: 'Projeto de Arquitetura & Termo de Responsabilidade',
    detail: 'Adaptação das peças desenhadas e memória descritiva deste dossiê por Arquiteto inscrito na Ordem dos Arquitectos.',
    mandatoryFor: 'Submissão CM Alvaiázere (se alterar vãos/cércea)',
  },
  {
    id: 'chk-especialidades',
    group: 'tecnicos',
    groupLabel: '2. Levantamento & Peças Técnicas Assinadas',
    title: 'Projetos de Especialidades + Pré-Certificado Energético (SCE)',
    detail: 'Estabilidade, Águas/Pluviais, Esgotos, Eletricidade/ITED, Térmica (REH) e Segurança Contra Incêndios (SCIE).',
    mandatoryFor: 'Obra & Incentivos Fundo Ambiental',
  },
  {
    id: 'chk-mql-3quotes',
    group: 'empreiteiros',
    groupLabel: '3. Pedidos de Orçamento a Empreiteiros & Instaladores',
    title: 'Enviar Mapa de Quantidades (CSV) + Plantas a 3 Empreiteiros',
    detail: 'Usar exatamente o mesmo Mapa de Quantidades para comparar preços artigo a artigo sem surpresas.',
    mandatoryFor: 'Comparação justa de propostas',
  },
  {
    id: 'chk-instalador-solar',
    group: 'empreiteiros',
    groupLabel: '3. Pedidos de Orçamento a Empreiteiros & Instaladores',
    title: 'Orçamento Certificado de Solar (6,4 kWp + 15 kWh) & Bomba AQS',
    detail: 'Solicitar a instalador certificado DGEG (exige fatura com IVA 6% e termos para candidatura a apoios).',
    mandatoryFor: 'Ligação UPAC + Benefício IVA 6%',
  },
];

export const CONTRACTOR_RFQ_EMAIL = `Assunto: Pedido de Orçamento — Reabilitação Moradia T3 + Solar + Cisterna Pluvial (Feteira, Alvaiázere)

Exmos. Senhores,

Venho por este meio solicitar proposta orçamental detalhada, artigo a artigo, de acordo com o Mapa de Quantidades (CSV) e as Peças Desenhadas/Memória Descritiva em anexo, para a reabilitação integral de uma moradia unifamiliar T3 na EN356, N.º 123, Feteira (Pussos São Pedro, 3250-386 Alvaiázere).

Resumo da Obra:
• Moradia em L de 2 pisos (108 m² brutos) + Anexo 1 Garagem Fechada (24 m²) + Anexo 2 Técnica/Lavandaria (41 m²) em alvenaria rebocada (NÃO tem obra em pedra);
• Substituição de cobertura com isolamento XPS 80 mm e algerozes para captação pluvial (~140 m²);
• Isolamento térmico exterior (ETICS 60 mm) com acabamento liso branco-quente e caixilharia verde-oliveira;
• Abertura de open space no R/C, cozinha de indução, Suíte Principal com Closet Walk-in e WC privativo no Piso 1, 2 WCs completos e recuperação do soalho;
• Rede dupla de águas (rede + pluviais para autoclismos/lavandaria) + cisterna enterrada de 15 000 L para rega e lavagens;
• Sistema solar 6,4 kWp + bateria LFP 15 kWh + bomba de calor AQS 270 L (pode ser cotado em separado ou integrado).

Agradecemos que a proposta discrimine:
1. Preço unitário e total para cada artigo do Mapa de Quantidades (com e sem IVA aplicável);
2. Prazo de execução estimado (referência: 7 a 8 meses) e plano de pagamentos por auto de medição;
3. Disponibilidade para visita técnica ao imóvel na EN356, 123 (GPS: 39.802180, -8.371668).

Com os melhores cumprimentos,
[Seu Nome]
[Seu Telefone / Email]`;
