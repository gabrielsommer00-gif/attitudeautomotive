import type { CompanySettings, IntegrationStatus } from '../types/domain';
import { onlyDigits } from './validation';

/**
 * Arquitetura de provedores preparada para evolução para produção
 * (Firebase / Supabase / WhatsApp Business API / Storage / Maps / Notificações)
 * sem ativação automática de faturamento ou inclusão de chaves secretas no frontend.
 */

export interface IAuthProviderAdapter {
  providerName: string;
  loginWithEmail(email: string, password: string): Promise<{ token: string; operatorEmail: string }>;
  verifySession(token: string): Promise<boolean>;
}

export interface IStorageProviderAdapter {
  providerName: string;
  uploadVehiclePhoto(file: File): Promise<{ url: string; path: string }>;
}

export interface INotificationProviderAdapter {
  providerName: string;
  notifyQuoteCreated(protocol: string, recipientPhone: string): Promise<{ queued: boolean }>;
}

export function getIntegrationStatuses(settings: CompanySettings): IntegrationStatus[] {
  const hasWhatsapp = onlyDigits(settings.whatsappNumber).length >= 10;

  return [
    {
      id: 'database',
      name: 'Banco de dados em nuvem',
      providerTarget: 'Firebase Firestore ou Supabase PostgreSQL (interface IDataRepository)',
      configured: false,
      description:
        'Versão atual operando em persistência local demonstrativa no navegador. Camada de repositório isolada para migração direta.',
    },
    {
      id: 'auth',
      name: 'Autenticação multiusuário corporativa',
      providerTarget: 'Firebase Auth / Supabase Auth (complementando sessão Node/Express atual)',
      configured: true,
      description:
        'Sessão administrativa protegida por verificação no servidor Express com hash scrypt e token Bearer em memória.',
    },
    {
      id: 'storage',
      name: 'Armazenamento de fotografias',
      providerTarget: 'Cloud Storage / Supabase Storage',
      configured: false,
      description:
        'Fotos anexadas em solicitações são convertidas localmente em pré-visualização temporária nesta demonstração.',
    },
    {
      id: 'whatsapp',
      name: 'Integração WhatsApp',
      providerTarget: hasWhatsapp
        ? 'Link direto wa.me configurado (API oficial pendente)'
        : 'WhatsApp Business API / Link direto wa.me',
      configured: hasWhatsapp,
      description: hasWhatsapp
        ? 'Número comercial salvo nas configurações para direcionamento manual via link. Envio automático de mensagens requer API oficial.'
        : 'Nenhum número oficial da empresa foi configurado ainda. Configure nas opções abaixo para habilitar o botão direto.',
    },
    {
      id: 'notifications',
      name: 'Notificações automáticas',
      providerTarget: 'E-mail transacional / Push / Webhook',
      configured: false,
      description:
        'Alertas automáticos de alteração de orçamento ou etapa da ordem de serviço aguardando provedor externo.',
    },
    {
      id: 'maps',
      name: 'Google Maps Incorporado / API',
      providerTarget: 'Google Maps Platform (link externo de rotas já ativo)',
      configured: false,
      description:
        'Botão público abre diretamente o endereço confirmado no Google Maps. Mapa interativo embutido requer chave de API configurada.',
    },
  ];
}
