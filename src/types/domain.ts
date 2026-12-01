export type ServiceCategoryId =
  | 'revisao-automotiva'
  | 'manutencao-mecanica'
  | 'freios'
  | 'suspensao'
  | 'troca-oleo-filtros'
  | 'diagnostico-automotivo'
  | 'manutencao-preventiva'
  | 'pecas-acessorios';

export interface ServiceCategory {
  id: ServiceCategoryId;
  code: string;
  name: string;
  shortDescription: string;
  confirmationNote: string;
  imageUrl?: string;
  fallbackImageUrl?: string;
  objectPosition?: string;
  isRealPhoto?: boolean;
  illustrationKey?: 'mecanica' | 'suspensao' | 'preventiva' | 'pecas';
}

export type GalleryCategory =
  | 'Fachada'
  | 'Estrutura Interna'
  | 'Oficina em Ação'
  | 'Equipamentos e Cuidados';

export interface GalleryPhoto {
  id: string;
  title: string;
  category: GalleryCategory;
  sectionHighlight: string;
  caption: string;
  webpUrl: string;
  jpgUrl: string;
  alt: string;
}

export type QuoteRequestStatus =
  | 'Nova'
  | 'Em análise'
  | 'Convertida em orçamento'
  | 'Arquivada';

export interface UploadedPhotoAttachment {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  dataUrl: string;
}

export interface QuoteRequest {
  id: string;
  protocol: string;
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
  lgpdConsentAt: string;
  status: QuoteRequestStatus;
  createdAt: string;
  isDemoExample?: boolean;
  linkedQuoteId?: string;
}

export type AppointmentStatus =
  | 'Solicitação recebida'
  | 'Aguardando confirmação'
  | 'Confirmado'
  | 'Reagendamento necessário';

export type AppointmentPeriod = 'Manhã' | 'Tarde' | 'A combinar';

export interface AppointmentRequest {
  id: string;
  protocol: string;
  clientName: string;
  phone: string;
  vehicleSummary: string;
  service: string;
  desiredDate: string;
  desiredPeriod: AppointmentPeriod;
  confirmedDateTime?: string;
  notes?: string;
  internalNotes?: string;
  status: AppointmentStatus;
  lgpdConsent: boolean;
  createdAt: string;
  isDemoExample?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  contactInfo: string;
  subject: string;
  message: string;
  lgpdConsent: boolean;
  status: 'Nova' | 'Respondida';
  createdAt: string;
  isDemoExample?: boolean;
}

export interface Client {
  id: string;
  name: string;
  whatsapp: string;
  email?: string;
  document?: string; // CPF/CNPJ opcional
  notes?: string;
  lgpdConsent: boolean;
  lgpdConsentAt?: string;
  createdAt: string;
  updatedAt: string;
  isDemoExample?: boolean;
}

export interface Vehicle {
  id: string;
  clientId: string;
  brand: string;
  model: string;
  year: string;
  plate: string;
  color?: string;
  fuel?: string;
  mileage?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isDemoExample?: boolean;
}

export type QuoteStatus =
  | 'Em elaboração'
  | 'Aguardando aprovação'
  | 'Aprovado'
  | 'Recusado'
  | 'Concluído';

export interface QuoteLineItem {
  id: string;
  type: 'service' | 'part';
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quote {
  id: string;
  code: string;
  clientId: string;
  vehicleId: string;
  sourceRequestId?: string;
  items: QuoteLineItem[];
  servicesSubtotal: number;
  partsSubtotal: number;
  totalAmount: number;
  notes?: string;
  validityDays: number;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
  isDemoExample?: boolean;
}

export type WorkOrderStage =
  | 'Veículo recebido'
  | 'Avaliação inicial'
  | 'Diagnóstico'
  | 'Orçamento'
  | 'Aprovação'
  | 'Execução'
  | 'Finalização'
  | 'Entrega';

export const WORK_ORDER_STAGES: WorkOrderStage[] = [
  'Veículo recebido',
  'Avaliação inicial',
  'Diagnóstico',
  'Orçamento',
  'Aprovação',
  'Execução',
  'Finalização',
  'Entrega',
];

export type AdditionalServiceApprovalStatus =
  | 'Pendente de autorização do cliente'
  | 'Autorizado pelo cliente'
  | 'Recusado pelo cliente';

export interface AdditionalServiceItem {
  id: string;
  description: string;
  estimatedPrice: number;
  approvalStatus: AdditionalServiceApprovalStatus;
  requestedAt: string;
  authorizedAt?: string;
  authorizationChannel?: string;
  notes?: string;
}

export interface WorkOrderHistoryEntry {
  id: string;
  timestamp: string;
  actor: string;
  fromStage?: WorkOrderStage;
  toStage: WorkOrderStage;
  note: string;
}

export interface WorkOrder {
  id: string;
  orderNumber: string;
  clientId: string;
  vehicleId: string;
  quoteId?: string;
  summary: string;
  stage: WorkOrderStage;
  technicalNotes?: string;
  additionalServices: AdditionalServiceItem[];
  history: WorkOrderHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  isDemoExample?: boolean;
}

export interface CompanySettings {
  companyName: string;
  addressLine: string;
  neighborhood: string;
  cityState: string;
  officialLogoUrl: string;
  whatsappNumber: string; // Digits only e.g. 5511999999999; empty until configured
  displayPhone: string; // Formatted phone; empty until configured
  contactEmail: string;
  openingHours: string; // Empty or explicit configurable text
  quoteTermsNote: string;
  updatedAt: string;
}

export interface IntegrationStatus {
  id: 'database' | 'auth' | 'storage' | 'whatsapp' | 'notifications' | 'maps';
  name: string;
  providerTarget: string;
  configured: boolean;
  description: string;
}

export interface DemoDatabaseState {
  clients: Client[];
  vehicles: Vehicle[];
  quoteRequests: QuoteRequest[];
  appointments: AppointmentRequest[];
  contactMessages: ContactMessage[];
  quotes: Quote[];
  workOrders: WorkOrder[];
  settings: CompanySettings;
}

export interface AdminSession {
  authenticated: boolean;
  operatorEmail: string;
  role: 'admin';
  token: string;
  expiresAt: string;
}
