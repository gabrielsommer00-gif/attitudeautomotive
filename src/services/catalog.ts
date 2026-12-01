import type { GalleryPhoto, ServiceCategory } from '../types/domain';

export const BUSINESS_IDENTITY = {
  name: 'Attitude Centro Automotivo',
  street: 'Rua Taipas, 401',
  neighborhood: 'Santa Maria',
  cityState: 'São Caetano do Sul – SP',
  country: 'Brasil',
  fullAddress: 'Rua Taipas, 401, Bairro Santa Maria, São Caetano do Sul – SP, Brasil',
  whatsappNumber: '5511947095455',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Rua+Taipas%2C+401%2C+Santa+Maria%2C+S%C3%A3o+Caetano+do+Sul+-+SP',
};

export const REAL_PHOTOS = {
  fachada: {
    webp: '/assets/attitude/fachada-attitude-401.webp',
    jpg: '/assets/attitude/fachada-attitude-401.jpg',
  },
  patio: {
    webp: '/assets/attitude/patio-boxes-led.webp',
    jpg: '/assets/attitude/patio-boxes-led.jpg',
  },
  manutencaoDupla: {
    webp: '/assets/attitude/box-manutencao-dupla.webp',
    jpg: '/assets/attitude/box-manutencao-dupla.jpg',
  },
  elevadorSuv: {
    webp: '/assets/attitude/elevador-suv-freios.webp',
    jpg: '/assets/attitude/elevador-suv-freios.jpg',
  },
  estruturaFerramentas: {
    webp: '/assets/attitude/estrutura-elevador-ferramentas.webp',
    jpg: '/assets/attitude/estrutura-elevador-ferramentas.jpg',
  },
  equipamentosOleo: {
    webp: '/assets/attitude/equipamentos-troca-oleo.webp',
    jpg: '/assets/attitude/equipamentos-troca-oleo.jpg',
  },
};

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'foto-fachada',
    title: 'Fachada Attitude — Rua Taipas, 401',
    category: 'Fachada',
    sectionHighlight: 'Identificação da Empresa',
    caption:
      'Fachada oficial na Rua Taipas, 401 com identificação Attitude Automotive Center e acesso amplo ao pátio de atendimento.',
    webpUrl: REAL_PHOTOS.fachada.webp,
    jpgUrl: REAL_PHOTOS.fachada.jpg,
    alt: 'Fachada da Attitude Automotive Center na Rua Taipas, 401 com portão aberto para a área interna',
  },
  {
    id: 'foto-patio',
    title: 'Conheça Nossa Estrutura',
    category: 'Estrutura Interna',
    sectionHighlight: 'Conheça Nossa Estrutura',
    caption:
      'Visão interna do pátio com múltiplos boxes demarcados em piso epóxi, iluminação linear em LED, elevadores e recepção ao fundo.',
    webpUrl: REAL_PHOTOS.patio.webp,
    jpgUrl: REAL_PHOTOS.patio.jpg,
    alt: 'Interior da oficina Attitude com piso demarcado, iluminação linear LED e três elevadores automotivos',
  },
  {
    id: 'foto-manutencao-dupla',
    title: 'Nossa Oficina em Ação',
    category: 'Oficina em Ação',
    sectionHighlight: 'Nossa Oficina em Ação',
    caption:
      'Atendimento técnico em veículo elevado com capa protetora na dianteira, proteção de piso sob o box e conferência em dupla.',
    webpUrl: REAL_PHOTOS.manutencaoDupla.webp,
    jpgUrl: REAL_PHOTOS.manutencaoDupla.jpg,
    alt: 'Técnicos da Attitude realizando manutenção em veículo com capa protetora no elevador automotivo',
  },
  {
    id: 'foto-elevador-suv',
    title: 'Inspeção sob Elevador Automotivo',
    category: 'Oficina em Ação',
    sectionHighlight: 'Nossa Oficina em Ação',
    caption:
      'Inspeção inferior com veículo suspenso em elevador Engecass e atendimento simultâneo nos boxes laterais.',
    webpUrl: REAL_PHOTOS.elevadorSuv.webp,
    jpgUrl: REAL_PHOTOS.elevadorSuv.jpg,
    alt: 'SUV suspenso no elevador automotivo com técnico inspecionando a parte inferior do veículo',
  },
  {
    id: 'foto-estrutura-ferramentas',
    title: 'Estrutura e Organização de Box',
    category: 'Equipamentos e Cuidados',
    sectionHighlight: 'Estrutura e Cuidados Técnicos',
    caption:
      'Elevador hidráulico, carrinho de ferramentas dedicado ao posto de trabalho, rede de ar comprimido e organização do ambiente.',
    webpUrl: REAL_PHOTOS.estruturaFerramentas.webp,
    jpgUrl: REAL_PHOTOS.estruturaFerramentas.jpg,
    alt: 'Coluna de elevador hidráulico, carrinho de ferramentas organizado e veículos em boxes internos',
  },
  {
    id: 'foto-equipamentos-oleo',
    title: 'Coletores e Cuidados Técnicos',
    category: 'Equipamentos e Cuidados',
    sectionHighlight: 'Estrutura e Cuidados Técnicos',
    caption:
      'Equipamentos coletores para troca de óleo e fluidos em primeiro plano com veículos protegidos durante a manutenção.',
    webpUrl: REAL_PHOTOS.equipamentosOleo.webp,
    jpgUrl: REAL_PHOTOS.equipamentosOleo.jpg,
    alt: 'Coletores de óleo automotivo na oficina Attitude com veículos em manutenção nos boxes',
  },
];

// Categorias listadas para confirmação operacional junto à oficina
export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'revisao-automotiva',
    code: '01',
    name: 'Revisão automotiva',
    shortDescription:
      'Verificação geral de itens essenciais do veículo conforme necessidade de uso e quilometragem.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    imageUrl: REAL_PHOTOS.patio.webp,
    fallbackImageUrl: REAL_PHOTOS.patio.jpg,
    objectPosition: 'center 55%',
    isRealPhoto: true,
  },
  {
    id: 'manutencao-mecanica',
    code: '02',
    name: 'Manutenção mecânica',
    shortDescription:
      'Atendimento para inspeção e reparação de componentes mecânicos após avaliação técnica presencial.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    imageUrl: REAL_PHOTOS.manutencaoDupla.webp,
    fallbackImageUrl: REAL_PHOTOS.manutencaoDupla.jpg,
    objectPosition: 'center 45%',
    isRealPhoto: true,
  },
  {
    id: 'freios',
    code: '03',
    name: 'Freios',
    shortDescription:
      'Avaliação de pastilhas, discos, fluido e sistema de frenagem com foco em segurança.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    imageUrl: '/src/assets/images/service_freios_pecas_1796135964729.jpg',
  },
  {
    id: 'suspensao',
    code: '04',
    name: 'Suspensão',
    shortDescription:
      'Inspeção de amortecedores, molas, buchas e conjunto de rodagem para estabilidade e conforto.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    illustrationKey: 'suspensao',
  },
  {
    id: 'troca-oleo-filtros',
    code: '05',
    name: 'Troca de óleo e filtros',
    shortDescription:
      'Substituição programada de lubrificantes e elementos filtrantes conforme especificação do veículo.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    imageUrl: REAL_PHOTOS.equipamentosOleo.webp,
    fallbackImageUrl: REAL_PHOTOS.equipamentosOleo.jpg,
    objectPosition: 'center 52%',
    isRealPhoto: true,
  },
  {
    id: 'diagnostico-automotivo',
    code: '06',
    name: 'Diagnóstico automotivo',
    shortDescription:
      'Levantamento técnico criterioso para identificar a origem de falhas, ruídos ou alertas no painel.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    imageUrl: '/src/assets/images/service_diagnostico_eletronico_1796135965986.jpg',
  },
  {
    id: 'manutencao-preventiva',
    code: '07',
    name: 'Manutenção preventiva',
    shortDescription:
      'Acompanhamento periódico planejado para reduzir imprevistos e preservar o funcionamento do carro.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    imageUrl: REAL_PHOTOS.elevadorSuv.webp,
    fallbackImageUrl: REAL_PHOTOS.elevadorSuv.jpg,
    objectPosition: 'center 42%',
    isRealPhoto: true,
  },
  {
    id: 'pecas-acessorios',
    code: '08',
    name: 'Peças e acessórios',
    shortDescription:
      'Cotação e aplicação de componentes de reposição mediante orçamento prévio e aprovação do cliente.',
    confirmationNote: 'Categoria a confirmar com a oficina',
    illustrationKey: 'pecas',
  },
];

export const ABOUT_PILLARS = [
  {
    index: '01',
    title: 'Atendimento transparente',
    description:
      'Comunicação direta desde o primeiro contato, sem termos confusos ou etapas ocultas.',
  },
  {
    index: '02',
    title: 'Atenção ao diagnóstico',
    description:
      'Análise cuidadosa do sintoma relatado antes de qualquer recomendação de intervenção.',
  },
  {
    index: '03',
    title: 'Explicação dos serviços',
    description:
      'Apresentação clara do que precisa ser feito, do que pode aguardar e dos motivos técnicos.',
  },
  {
    index: '04',
    title: 'Relacionamento com o cliente',
    description:
      'Acompanhamento próximo em cada etapa, respeitando sua decisão antes de aprovar serviços adicionais.',
  },
  {
    index: '05',
    title: 'Compromisso com a manutenção automotiva',
    description:
      'Dedicação técnica aos detalhes para que o veículo retorne com confiabilidade para o seu dia a dia.',
  },
];
