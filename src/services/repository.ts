import type {
  AdditionalServiceApprovalStatus,
  AdditionalServiceItem,
  AppointmentPeriod,
  AppointmentRequest,
  AppointmentStatus,
  Client,
  CompanySettings,
  ContactMessage,
  DemoDatabaseState,
  Quote,
  QuoteLineItem,
  QuoteRequest,
  QuoteRequestStatus,
  QuoteStatus,
  UploadedPhotoAttachment,
  Vehicle,
  WorkOrder,
  WorkOrderStage,
} from '../types/domain';
import { WORK_ORDER_STAGES } from '../types/domain';
import { BUSINESS_IDENTITY } from './catalog';

const STORAGE_KEY = 'attitude_centro_automotivo_demo_v1';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function createProtocol(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const suffix = Date.now().toString().slice(-3);
  return `${prefix}-${num}${suffix}`;
}

export function calculateQuoteTotals(items: QuoteLineItem[]): {
  servicesSubtotal: number;
  partsSubtotal: number;
  totalAmount: number;
} {
  let servicesSubtotal = 0;
  let partsSubtotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Number(item.quantity) || 0);
    const price = Math.max(0, Number(item.unitPrice) || 0);
    const lineTotal = Math.round(qty * price * 100) / 100;
    if (item.type === 'service') {
      servicesSubtotal += lineTotal;
    } else {
      partsSubtotal += lineTotal;
    }
  }

  servicesSubtotal = Math.round(servicesSubtotal * 100) / 100;
  partsSubtotal = Math.round(partsSubtotal * 100) / 100;
  const totalAmount = Math.round((servicesSubtotal + partsSubtotal) * 100) / 100;

  return { servicesSubtotal, partsSubtotal, totalAmount };
}

function buildInitialDemoState(): DemoDatabaseState {
  const now = new Date();
  const hoursAgo = (h: number) =>
    new Date(now.getTime() - h * 60 * 60 * 1000).toISOString();
  const daysAhead = (d: number) => {
    const dt = new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
    return dt.toISOString().slice(0, 10);
  };

  const settings: CompanySettings = {
    companyName: BUSINESS_IDENTITY.name,
    addressLine: BUSINESS_IDENTITY.street,
    neighborhood: BUSINESS_IDENTITY.neighborhood,
    cityState: BUSINESS_IDENTITY.cityState,
    officialLogoUrl: '',
    whatsappNumber: BUSINESS_IDENTITY.whatsappNumber,
    displayPhone: '',
    contactEmail: '',
    openingHours: '',
    quoteTermsNote:
      'Orçamento sujeito a confirmação técnica presencial. Nenhum serviço adicional será executado sem autorização prévia do cliente.',
    updatedAt: hoursAgo(24),
  };

  const clients: Client[] = [
    {
      id: 'cli_demo_01',
      name: 'Ricardo Almeida (Exemplo Demo)',
      whatsapp: '(11) 90000-0101',
      email: 'ricardo.exemplo@demo.local',
      notes: 'Registro demonstrativo para validação de fluxo.',
      lgpdConsent: true,
      lgpdConsentAt: hoursAgo(72),
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(12),
      isDemoExample: true,
    },
    {
      id: 'cli_demo_02',
      name: 'Mariana Costa (Exemplo Demo)',
      whatsapp: '(11) 90000-0202',
      email: 'mariana.exemplo@demo.local',
      notes: 'Registro demonstrativo com múltiplos veículos.',
      lgpdConsent: true,
      lgpdConsentAt: hoursAgo(48),
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(8),
      isDemoExample: true,
    },
    {
      id: 'cli_demo_03',
      name: 'Fernando Souza (Exemplo Demo)',
      whatsapp: '(11) 90000-0303',
      notes: 'Registro demonstrativo.',
      lgpdConsent: true,
      lgpdConsentAt: hoursAgo(20),
      createdAt: hoursAgo(20),
      updatedAt: hoursAgo(5),
      isDemoExample: true,
    },
  ];

  const vehicles: Vehicle[] = [
    {
      id: 'veh_demo_01',
      clientId: 'cli_demo_01',
      brand: 'Volkswagen',
      model: 'Golf TSI',
      year: '2019',
      plate: 'DEM1A01',
      color: 'Cinza',
      fuel: 'Flex',
      mileage: '64.200 km',
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(12),
      isDemoExample: true,
    },
    {
      id: 'veh_demo_02',
      clientId: 'cli_demo_02',
      brand: 'Honda',
      model: 'HR-V EXL',
      year: '2021',
      plate: 'DEM2B02',
      color: 'Prata',
      fuel: 'Flex',
      mileage: '41.500 km',
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(8),
      isDemoExample: true,
    },
    {
      id: 'veh_demo_03',
      clientId: 'cli_demo_02',
      brand: 'Fiat',
      model: 'Pulse Turbo',
      year: '2023',
      plate: 'DEM2C03',
      color: 'Preto',
      fuel: 'Flex',
      mileage: '18.900 km',
      createdAt: hoursAgo(30),
      updatedAt: hoursAgo(8),
      isDemoExample: true,
    },
    {
      id: 'veh_demo_04',
      clientId: 'cli_demo_03',
      brand: 'Toyota',
      model: 'Corolla XEi',
      year: '2020',
      plate: 'DEM3D04',
      color: 'Branco',
      fuel: 'Flex',
      mileage: '52.000 km',
      createdAt: hoursAgo(20),
      updatedAt: hoursAgo(5),
      isDemoExample: true,
    },
  ];

  const quoteRequests: QuoteRequest[] = [
    {
      id: 'req_demo_01',
      protocol: 'ORC-1042',
      clientName: 'Fernando Souza (Exemplo Demo)',
      whatsapp: '(11) 90000-0303',
      vehicleBrand: 'Toyota',
      vehicleModel: 'Corolla XEi',
      vehicleYear: '2020',
      mileage: '52.000',
      desiredService: 'Freios',
      problemDescription:
        'Solicitação demonstrativa: ruído leve ao frear em baixa velocidade e verificação de pastilhas.',
      photos: [],
      lgpdConsent: true,
      lgpdConsentAt: hoursAgo(6),
      status: 'Nova',
      createdAt: hoursAgo(6),
      isDemoExample: true,
    },
    {
      id: 'req_demo_02',
      protocol: 'ORC-1039',
      clientName: 'Mariana Costa (Exemplo Demo)',
      whatsapp: '(11) 90000-0202',
      vehicleBrand: 'Honda',
      vehicleModel: 'HR-V EXL',
      vehicleYear: '2021',
      mileage: '41.500',
      desiredService: 'Revisão automotiva',
      problemDescription:
        'Solicitação demonstrativa: revisão periódica geral e conferência de fluidos.',
      photos: [],
      lgpdConsent: true,
      lgpdConsentAt: hoursAgo(18),
      status: 'Convertida em orçamento',
      createdAt: hoursAgo(18),
      linkedQuoteId: 'quo_demo_01',
      isDemoExample: true,
    },
  ];

  const appointments: AppointmentRequest[] = [
    {
      id: 'apt_demo_01',
      protocol: 'AGD-2011',
      clientName: 'Ricardo Almeida (Exemplo Demo)',
      phone: '(11) 90000-0101',
      vehicleSummary: 'Volkswagen Golf TSI 2019',
      service: 'Diagnóstico automotivo',
      desiredDate: daysAhead(2),
      desiredPeriod: 'Manhã',
      confirmedDateTime: `${daysAhead(2)} · 09:00 (Exemplo)`,
      notes: 'Exemplo demonstrativo de agendamento já confirmado pela equipe.',
      status: 'Confirmado',
      lgpdConsent: true,
      createdAt: hoursAgo(26),
      isDemoExample: true,
    },
    {
      id: 'apt_demo_02',
      protocol: 'AGD-2014',
      clientName: 'Mariana Costa (Exemplo Demo)',
      phone: '(11) 90000-0202',
      vehicleSummary: 'Fiat Pulse Turbo 2023',
      service: 'Troca de óleo e filtros',
      desiredDate: daysAhead(3),
      desiredPeriod: 'Tarde',
      notes: 'Exemplo demonstrativo aguardando disponibilidade da oficina.',
      status: 'Aguardando confirmação',
      lgpdConsent: true,
      createdAt: hoursAgo(10),
      isDemoExample: true,
    },
    {
      id: 'apt_demo_03',
      protocol: 'AGD-2016',
      clientName: 'Fernando Souza (Exemplo Demo)',
      phone: '(11) 90000-0303',
      vehicleSummary: 'Toyota Corolla XEi 2020',
      service: 'Freios',
      desiredDate: daysAhead(4),
      desiredPeriod: 'Manhã',
      notes: 'Exemplo demonstrativo solicitando verificação de disponibilidade.',
      internalNotes: 'Sugerir janela alternativa no período da tarde.',
      status: 'Reagendamento necessário',
      lgpdConsent: true,
      createdAt: hoursAgo(4),
      isDemoExample: true,
    },
  ];

  const quote1Items: QuoteLineItem[] = [
    {
      id: 'qli_1',
      type: 'service',
      description: 'Inspeção técnica de revisão periódica (Exemplo Demo)',
      quantity: 1,
      unitPrice: 220,
    },
    {
      id: 'qli_2',
      type: 'part',
      description: 'Elemento filtrante de óleo compatível (Exemplo Demo)',
      quantity: 1,
      unitPrice: 68,
    },
    {
      id: 'qli_3',
      type: 'part',
      description: 'Óleo lubrificante sintético (litro - Exemplo Demo)',
      quantity: 4,
      unitPrice: 62,
    },
  ];
  const q1Totals = calculateQuoteTotals(quote1Items);

  const quote2Items: QuoteLineItem[] = [
    {
      id: 'qli_4',
      type: 'service',
      description: 'Avaliação e leitura eletrônica de sistemas (Exemplo Demo)',
      quantity: 1,
      unitPrice: 180,
    },
  ];
  const q2Totals = calculateQuoteTotals(quote2Items);

  const quotes: Quote[] = [
    {
      id: 'quo_demo_01',
      code: 'ATT-2026-001',
      clientId: 'cli_demo_02',
      vehicleId: 'veh_demo_02',
      sourceRequestId: 'req_demo_02',
      items: quote1Items,
      ...q1Totals,
      notes:
        'Valores ilustrativos de demonstração. Substituir por valores reais após definição comercial da oficina.',
      validityDays: 7,
      status: 'Aguardando aprovação',
      createdAt: hoursAgo(14),
      updatedAt: hoursAgo(10),
      isDemoExample: true,
    },
    {
      id: 'quo_demo_02',
      code: 'ATT-2026-002',
      clientId: 'cli_demo_01',
      vehicleId: 'veh_demo_01',
      items: quote2Items,
      ...q2Totals,
      notes: 'Orçamento demonstrativo aprovado para abertura de ordem de serviço.',
      validityDays: 7,
      status: 'Aprovado',
      createdAt: hoursAgo(22),
      updatedAt: hoursAgo(20),
      isDemoExample: true,
    },
  ];

  const workOrders: WorkOrder[] = [
    {
      id: 'wo_demo_01',
      orderNumber: 'OS-2026-001',
      clientId: 'cli_demo_01',
      vehicleId: 'veh_demo_01',
      quoteId: 'quo_demo_02',
      summary: 'Diagnóstico eletrônico e conferência geral (Exemplo Demo)',
      stage: 'Diagnóstico',
      technicalNotes:
        'Exemplo demonstrativo: análise inicial concluída; item adicional identificado aguardando autorização.',
      additionalServices: [
        {
          id: 'add_demo_01',
          description: 'Substituição de coifa da homocinética (identificado na inspeção)',
          estimatedPrice: 195,
          approvalStatus: 'Pendente de autorização do cliente',
          requestedAt: hoursAgo(3),
          notes: 'Não executar sem autorização expressa do cliente.',
        },
      ],
      history: [
        {
          id: 'woh_1',
          timestamp: hoursAgo(12),
          actor: 'Recepção (Demo)',
          toStage: 'Veículo recebido',
          note: 'Entrada registrada com checklist visual.',
        },
        {
          id: 'woh_2',
          timestamp: hoursAgo(9),
          actor: 'Técnico (Demo)',
          fromStage: 'Veículo recebido',
          toStage: 'Avaliação inicial',
          note: 'Conferência de sintomas relatados.',
        },
        {
          id: 'woh_3',
          timestamp: hoursAgo(4),
          actor: 'Técnico (Demo)',
          fromStage: 'Avaliação inicial',
          toStage: 'Diagnóstico',
          note: 'Identificado item adicional pendente de aprovação.',
        },
      ],
      createdAt: hoursAgo(12),
      updatedAt: hoursAgo(3),
      isDemoExample: true,
    },
    {
      id: 'wo_demo_02',
      orderNumber: 'OS-2026-002',
      clientId: 'cli_demo_02',
      vehicleId: 'veh_demo_02',
      summary: 'Troca de óleo e filtros (Exemplo Demo)',
      stage: 'Entrega',
      technicalNotes: 'Atendimento demonstrativo concluído e entregue.',
      additionalServices: [],
      history: [
        {
          id: 'woh_4',
          timestamp: hoursAgo(48),
          actor: 'Recepção (Demo)',
          toStage: 'Veículo recebido',
          note: 'Recebimento agendado.',
        },
        {
          id: 'woh_5',
          timestamp: hoursAgo(44),
          actor: 'Técnico (Demo)',
          fromStage: 'Veículo recebido',
          toStage: 'Execução',
          note: 'Orçamento aprovado previamente pelo cliente.',
        },
        {
          id: 'woh_6',
          timestamp: hoursAgo(40),
          actor: 'Recepção (Demo)',
          fromStage: 'Execução',
          toStage: 'Entrega',
          note: 'Veículo finalizado e entregue.',
        },
      ],
      createdAt: hoursAgo(48),
      updatedAt: hoursAgo(40),
      isDemoExample: true,
    },
  ];

  const contactMessages: ContactMessage[] = [
    {
      id: 'msg_demo_01',
      name: 'Contato Exemplo (Demo)',
      contactInfo: '(11) 90000-0404',
      subject: 'Dúvida sobre disponibilidade de atendimento',
      message: 'Mensagem demonstrativa para visualização na caixa administrativa.',
      lgpdConsent: true,
      status: 'Nova',
      createdAt: hoursAgo(5),
      isDemoExample: true,
    },
  ];

  return {
    clients,
    vehicles,
    quoteRequests,
    appointments,
    contactMessages,
    quotes,
    workOrders,
    settings,
  };
}

export interface IDataRepository {
  getSettings(): CompanySettings;
  updateSettings(partial: Partial<CompanySettings>): CompanySettings;
  getAllState(): DemoDatabaseState;
  resetDemoState(): DemoDatabaseState;
  clearAllRecordsKeepSettings(): DemoDatabaseState;

  // Public submission methods
  submitQuoteRequest(input: {
    clientName: string;
    whatsapp: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: string;
    mileage?: string;
    desiredService: string;
    problemDescription: string;
    photos: UploadedPhotoAttachment[];
    lgpdConsent: boolean;
  }): QuoteRequest;

  submitAppointmentRequest(input: {
    clientName: string;
    phone: string;
    vehicleSummary: string;
    service: string;
    desiredDate: string;
    desiredPeriod: AppointmentPeriod;
    notes?: string;
    lgpdConsent: boolean;
  }): AppointmentRequest;

  submitContactMessage(input: {
    name: string;
    contactInfo: string;
    subject: string;
    message: string;
    lgpdConsent: boolean;
  }): ContactMessage;

  // Admin CRUD methods
  upsertClient(input: Omit<Client, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Client;
  deleteClient(clientId: string): void;
  upsertVehicle(input: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Vehicle;
  updateQuoteRequestStatus(id: string, status: QuoteRequestStatus, linkedQuoteId?: string): void;
  updateAppointment(
    id: string,
    patch: { status: AppointmentStatus; confirmedDateTime?: string; internalNotes?: string }
  ): void;
  markContactMessageStatus(id: string, status: 'Nova' | 'Respondida'): void;

  upsertQuote(input: {
    id?: string;
    clientId: string;
    vehicleId: string;
    sourceRequestId?: string;
    items: QuoteLineItem[];
    notes?: string;
    validityDays: number;
    status: QuoteStatus;
  }): Quote;

  createWorkOrder(input: {
    clientId: string;
    vehicleId: string;
    quoteId?: string;
    summary: string;
    technicalNotes?: string;
    actor: string;
  }): WorkOrder;

  transitionWorkOrderStage(input: {
    workOrderId: string;
    toStage: WorkOrderStage;
    actor: string;
    note: string;
  }): WorkOrder;

  addAdditionalServiceToOrder(input: {
    workOrderId: string;
    description: string;
    estimatedPrice: number;
    notes?: string;
  }): WorkOrder;

  updateAdditionalServiceApproval(input: {
    workOrderId: string;
    additionalServiceId: string;
    approvalStatus: AdditionalServiceApprovalStatus;
    authorizationChannel?: string;
  }): WorkOrder;
}

class LocalDemoRepository implements IDataRepository {
  private loadState(): DemoDatabaseState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = buildInitialDemoState();
        this.saveState(seeded);
        return seeded;
      }
      const parsed = JSON.parse(raw) as Partial<DemoDatabaseState>;
      const fallback = buildInitialDemoState();
      return {
        clients: Array.isArray(parsed.clients) ? parsed.clients : fallback.clients,
        vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : fallback.vehicles,
        quoteRequests: Array.isArray(parsed.quoteRequests)
          ? parsed.quoteRequests
          : fallback.quoteRequests,
        appointments: Array.isArray(parsed.appointments)
          ? parsed.appointments
          : fallback.appointments,
        contactMessages: Array.isArray(parsed.contactMessages)
          ? parsed.contactMessages
          : fallback.contactMessages,
        quotes: Array.isArray(parsed.quotes) ? parsed.quotes : fallback.quotes,
        workOrders: Array.isArray(parsed.workOrders) ? parsed.workOrders : fallback.workOrders,
        settings: parsed.settings
          ? {
              ...fallback.settings,
              ...parsed.settings,
              whatsappNumber:
                parsed.settings.whatsappNumber?.trim() ||
                BUSINESS_IDENTITY.whatsappNumber,
            }
          : fallback.settings,
      };
    } catch {
      const seeded = buildInitialDemoState();
      this.saveState(seeded);
      return seeded;
    }
  }

  private saveState(state: DemoDatabaseState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      throw new Error(
        error instanceof Error && error.name === 'QuotaExceededError'
          ? 'Limite de armazenamento local atingido. Remova anexos muito grandes ou limpe registros antigos.'
          : 'Não foi possível salvar os dados localmente no navegador.'
      );
    }
  }

  getSettings(): CompanySettings {
    return this.loadState().settings;
  }

  updateSettings(partial: Partial<CompanySettings>): CompanySettings {
    const state = this.loadState();
    const updated: CompanySettings = {
      ...state.settings,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    state.settings = updated;
    this.saveState(state);
    return updated;
  }

  getAllState(): DemoDatabaseState {
    return this.loadState();
  }

  resetDemoState(): DemoDatabaseState {
    const fresh = buildInitialDemoState();
    this.saveState(fresh);
    return fresh;
  }

  clearAllRecordsKeepSettings(): DemoDatabaseState {
    const current = this.loadState();
    const cleared: DemoDatabaseState = {
      clients: [],
      vehicles: [],
      quoteRequests: [],
      appointments: [],
      contactMessages: [],
      quotes: [],
      workOrders: [],
      settings: current.settings,
    };
    this.saveState(cleared);
    return cleared;
  }

  submitQuoteRequest(input: {
    clientName: string;
    whatsapp: string;
    vehicleBrand: string;
    vehicleModel: string;
    vehicleYear: string;
    mileage?: string;
    desiredService: string;
    problemDescription: string;
    photos: UploadedPhotoAttachment[];
    lgpdConsent: boolean;
  }): QuoteRequest {
    if (!input.lgpdConsent) {
      throw new Error('É necessário concordar com o aviso de privacidade (LGPD).');
    }
    const state = this.loadState();
    const now = new Date().toISOString();
    const created: QuoteRequest = {
      id: createId('req'),
      protocol: createProtocol('ORC'),
      clientName: input.clientName.trim(),
      whatsapp: input.whatsapp.trim(),
      vehicleBrand: input.vehicleBrand.trim(),
      vehicleModel: input.vehicleModel.trim(),
      vehicleYear: input.vehicleYear.trim(),
      mileage: input.mileage?.trim() || undefined,
      desiredService: input.desiredService.trim(),
      problemDescription: input.problemDescription.trim(),
      photos: input.photos,
      lgpdConsent: true,
      lgpdConsentAt: now,
      status: 'Nova',
      createdAt: now,
      isDemoExample: false,
    };
    state.quoteRequests = [created, ...state.quoteRequests];
    this.saveState(state);
    return created;
  }

  submitAppointmentRequest(input: {
    clientName: string;
    phone: string;
    vehicleSummary: string;
    service: string;
    desiredDate: string;
    desiredPeriod: AppointmentPeriod;
    notes?: string;
    lgpdConsent: boolean;
  }): AppointmentRequest {
    if (!input.lgpdConsent) {
      throw new Error('É necessário concordar com o aviso de privacidade (LGPD).');
    }
    const state = this.loadState();
    const now = new Date().toISOString();
    // Regra de negócio: nunca confirmar automaticamente
    const created: AppointmentRequest = {
      id: createId('apt'),
      protocol: createProtocol('AGD'),
      clientName: input.clientName.trim(),
      phone: input.phone.trim(),
      vehicleSummary: input.vehicleSummary.trim(),
      service: input.service.trim(),
      desiredDate: input.desiredDate,
      desiredPeriod: input.desiredPeriod,
      notes: input.notes?.trim() || undefined,
      status: 'Solicitação recebida',
      lgpdConsent: true,
      createdAt: now,
      isDemoExample: false,
    };
    state.appointments = [created, ...state.appointments];
    this.saveState(state);
    return created;
  }

  submitContactMessage(input: {
    name: string;
    contactInfo: string;
    subject: string;
    message: string;
    lgpdConsent: boolean;
  }): ContactMessage {
    if (!input.lgpdConsent) {
      throw new Error('É necessário concordar com o aviso de privacidade (LGPD).');
    }
    const state = this.loadState();
    const created: ContactMessage = {
      id: createId('msg'),
      name: input.name.trim(),
      contactInfo: input.contactInfo.trim(),
      subject: input.subject.trim(),
      message: input.message.trim(),
      lgpdConsent: true,
      status: 'Nova',
      createdAt: new Date().toISOString(),
      isDemoExample: false,
    };
    state.contactMessages = [created, ...state.contactMessages];
    this.saveState(state);
    return created;
  }

  upsertClient(
    input: Omit<Client, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ): Client {
    const state = this.loadState();
    const now = new Date().toISOString();

    if (input.id) {
      const idx = state.clients.findIndex((c) => c.id === input.id);
      if (idx === -1) throw new Error('Cliente não encontrado.');
      const updated: Client = {
        ...state.clients[idx],
        ...input,
        id: input.id,
        updatedAt: now,
      };
      state.clients[idx] = updated;
      this.saveState(state);
      return updated;
    }

    const created: Client = {
      ...input,
      id: createId('cli'),
      lgpdConsentAt: input.lgpdConsent ? now : undefined,
      createdAt: now,
      updatedAt: now,
      isDemoExample: false,
    };
    state.clients = [created, ...state.clients];
    this.saveState(state);
    return created;
  }

  deleteClient(clientId: string): void {
    const state = this.loadState();
    const hasOrders = state.workOrders.some((w) => w.clientId === clientId);
    if (hasOrders) {
      throw new Error(
        'Não é possível excluir um cliente que possui ordens de serviço vinculadas.'
      );
    }
    state.clients = state.clients.filter((c) => c.id !== clientId);
    state.vehicles = state.vehicles.filter((v) => v.clientId !== clientId);
    state.quotes = state.quotes.filter((q) => q.clientId !== clientId);
    this.saveState(state);
  }

  upsertVehicle(
    input: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }
  ): Vehicle {
    const state = this.loadState();
    const now = new Date().toISOString();

    if (input.id) {
      const idx = state.vehicles.findIndex((v) => v.id === input.id);
      if (idx === -1) throw new Error('Veículo não encontrado.');
      const updated: Vehicle = {
        ...state.vehicles[idx],
        ...input,
        id: input.id,
        plate: input.plate.toUpperCase().replace(/[^A-Z0-9]/g, ''),
        updatedAt: now,
      };
      state.vehicles[idx] = updated;
      this.saveState(state);
      return updated;
    }

    const created: Vehicle = {
      ...input,
      id: createId('veh'),
      plate: input.plate.toUpperCase().replace(/[^A-Z0-9]/g, ''),
      createdAt: now,
      updatedAt: now,
      isDemoExample: false,
    };
    state.vehicles = [created, ...state.vehicles];
    this.saveState(state);
    return created;
  }

  updateQuoteRequestStatus(
    id: string,
    status: QuoteRequestStatus,
    linkedQuoteId?: string
  ): void {
    const state = this.loadState();
    const idx = state.quoteRequests.findIndex((r) => r.id === id);
    if (idx === -1) throw new Error('Solicitação não encontrada.');
    state.quoteRequests[idx] = {
      ...state.quoteRequests[idx],
      status,
      linkedQuoteId: linkedQuoteId ?? state.quoteRequests[idx].linkedQuoteId,
    };
    this.saveState(state);
  }

  updateAppointment(
    id: string,
    patch: { status: AppointmentStatus; confirmedDateTime?: string; internalNotes?: string }
  ): void {
    const state = this.loadState();
    const idx = state.appointments.findIndex((a) => a.id === id);
    if (idx === -1) throw new Error('Agendamento não encontrado.');
    state.appointments[idx] = {
      ...state.appointments[idx],
      status: patch.status,
      confirmedDateTime: patch.confirmedDateTime,
      internalNotes: patch.internalNotes,
    };
    this.saveState(state);
  }

  markContactMessageStatus(id: string, status: 'Nova' | 'Respondida'): void {
    const state = this.loadState();
    const idx = state.contactMessages.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error('Mensagem não encontrada.');
    state.contactMessages[idx] = { ...state.contactMessages[idx], status };
    this.saveState(state);
  }

  upsertQuote(input: {
    id?: string;
    clientId: string;
    vehicleId: string;
    sourceRequestId?: string;
    items: QuoteLineItem[];
    notes?: string;
    validityDays: number;
    status: QuoteStatus;
  }): Quote {
    const state = this.loadState();
    const now = new Date().toISOString();
    const totals = calculateQuoteTotals(input.items);

    if (input.id) {
      const idx = state.quotes.findIndex((q) => q.id === input.id);
      if (idx === -1) throw new Error('Orçamento não encontrado.');
      const updated: Quote = {
        ...state.quotes[idx],
        clientId: input.clientId,
        vehicleId: input.vehicleId,
        items: input.items,
        ...totals,
        notes: input.notes,
        validityDays: input.validityDays,
        status: input.status,
        updatedAt: now,
      };
      state.quotes[idx] = updated;
      this.saveState(state);
      return updated;
    }

    const nextSeq = String(state.quotes.length + 1).padStart(3, '0');
    const created: Quote = {
      id: createId('quo'),
      code: `ATT-${new Date().getFullYear()}-${nextSeq}`,
      clientId: input.clientId,
      vehicleId: input.vehicleId,
      sourceRequestId: input.sourceRequestId,
      items: input.items,
      ...totals,
      notes: input.notes,
      validityDays: input.validityDays,
      status: input.status,
      createdAt: now,
      updatedAt: now,
      isDemoExample: false,
    };
    state.quotes = [created, ...state.quotes];

    if (input.sourceRequestId) {
      const reqIdx = state.quoteRequests.findIndex((r) => r.id === input.sourceRequestId);
      if (reqIdx !== -1) {
        state.quoteRequests[reqIdx] = {
          ...state.quoteRequests[reqIdx],
          status: 'Convertida em orçamento',
          linkedQuoteId: created.id,
        };
      }
    }

    this.saveState(state);
    return created;
  }

  createWorkOrder(input: {
    clientId: string;
    vehicleId: string;
    quoteId?: string;
    summary: string;
    technicalNotes?: string;
    actor: string;
  }): WorkOrder {
    const state = this.loadState();
    const now = new Date().toISOString();
    const nextSeq = String(state.workOrders.length + 1).padStart(3, '0');

    const created: WorkOrder = {
      id: createId('wo'),
      orderNumber: `OS-${new Date().getFullYear()}-${nextSeq}`,
      clientId: input.clientId,
      vehicleId: input.vehicleId,
      quoteId: input.quoteId,
      summary: input.summary.trim(),
      stage: 'Veículo recebido',
      technicalNotes: input.technicalNotes?.trim() || undefined,
      additionalServices: [],
      history: [
        {
          id: createId('woh'),
          timestamp: now,
          actor: input.actor,
          toStage: 'Veículo recebido',
          note: 'Ordem de serviço aberta no sistema.',
        },
      ],
      createdAt: now,
      updatedAt: now,
      isDemoExample: false,
    };
    state.workOrders = [created, ...state.workOrders];
    this.saveState(state);
    return created;
  }

  transitionWorkOrderStage(input: {
    workOrderId: string;
    toStage: WorkOrderStage;
    actor: string;
    note: string;
  }): WorkOrder {
    const state = this.loadState();
    const idx = state.workOrders.findIndex((w) => w.id === input.workOrderId);
    if (idx === -1) throw new Error('Ordem de serviço não encontrada.');

    const order = state.workOrders[idx];
    const targetIndex = WORK_ORDER_STAGES.indexOf(input.toStage);
    const executionIndex = WORK_ORDER_STAGES.indexOf('Execução');

    // Regra obrigatória: Não permitir que serviços adicionais sejam tratados como aprovados sem autorização do cliente.
    if (targetIndex >= executionIndex) {
      const pendingAdditional = order.additionalServices.filter(
        (item) => item.approvalStatus === 'Pendente de autorização do cliente'
      );
      if (pendingAdditional.length > 0) {
        throw new Error(
          `Bloqueio de segurança: existem ${pendingAdditional.length} serviço(s) adicional(is) pendente(s) de autorização expressa do cliente antes de avançar para "${input.toStage}".`
        );
      }
    }

    const now = new Date().toISOString();
    const updated: WorkOrder = {
      ...order,
      stage: input.toStage,
      updatedAt: now,
      history: [
        ...order.history,
        {
          id: createId('woh'),
          timestamp: now,
          actor: input.actor,
          fromStage: order.stage,
          toStage: input.toStage,
          note: input.note.trim() || `Etapa atualizada para ${input.toStage}.`,
        },
      ],
    };

    state.workOrders[idx] = updated;
    this.saveState(state);
    return updated;
  }

  addAdditionalServiceToOrder(input: {
    workOrderId: string;
    description: string;
    estimatedPrice: number;
    notes?: string;
  }): WorkOrder {
    const state = this.loadState();
    const idx = state.workOrders.findIndex((w) => w.id === input.workOrderId);
    if (idx === -1) throw new Error('Ordem de serviço não encontrada.');

    const order = state.workOrders[idx];
    const now = new Date().toISOString();
    const item: AdditionalServiceItem = {
      id: createId('add'),
      description: input.description.trim(),
      estimatedPrice: Math.max(0, Number(input.estimatedPrice) || 0),
      approvalStatus: 'Pendente de autorização do cliente',
      requestedAt: now,
      notes: input.notes?.trim() || undefined,
    };

    const updated: WorkOrder = {
      ...order,
      additionalServices: [...order.additionalServices, item],
      updatedAt: now,
      history: [
        ...order.history,
        {
          id: createId('woh'),
          timestamp: now,
          actor: 'Sistema',
          toStage: order.stage,
          note: `Serviço adicional registrado (${item.description}) — aguardando autorização do cliente.`,
        },
      ],
    };

    state.workOrders[idx] = updated;
    this.saveState(state);
    return updated;
  }

  updateAdditionalServiceApproval(input: {
    workOrderId: string;
    additionalServiceId: string;
    approvalStatus: AdditionalServiceApprovalStatus;
    authorizationChannel?: string;
  }): WorkOrder {
    const state = this.loadState();
    const idx = state.workOrders.findIndex((w) => w.id === input.workOrderId);
    if (idx === -1) throw new Error('Ordem de serviço não encontrada.');

    const order = state.workOrders[idx];
    const itemIdx = order.additionalServices.findIndex(
      (i) => i.id === input.additionalServiceId
    );
    if (itemIdx === -1) throw new Error('Serviço adicional não encontrado.');

    if (
      input.approvalStatus === 'Autorizado pelo cliente' &&
      (!input.authorizationChannel || !input.authorizationChannel.trim())
    ) {
      throw new Error(
        'Informe o canal de autorização do cliente (ex.: WhatsApp, presencial, telefone) para registrar a aprovação.'
      );
    }

    const now = new Date().toISOString();
    const nextAdditional = [...order.additionalServices];
    nextAdditional[itemIdx] = {
      ...nextAdditional[itemIdx],
      approvalStatus: input.approvalStatus,
      authorizedAt:
        input.approvalStatus !== 'Pendente de autorização do cliente' ? now : undefined,
      authorizationChannel: input.authorizationChannel?.trim() || undefined,
    };

    const updated: WorkOrder = {
      ...order,
      additionalServices: nextAdditional,
      updatedAt: now,
      history: [
        ...order.history,
        {
          id: createId('woh'),
          timestamp: now,
          actor: 'Controle de Aprovação',
          toStage: order.stage,
          note: `Serviço adicional "${nextAdditional[itemIdx].description}" marcado como: ${input.approvalStatus}${
            input.authorizationChannel ? ` (${input.authorizationChannel.trim()})` : ''
          }.`,
        },
      ],
    };

    state.workOrders[idx] = updated;
    this.saveState(state);
    return updated;
  }
}

export const repository: IDataRepository = new LocalDemoRepository();
