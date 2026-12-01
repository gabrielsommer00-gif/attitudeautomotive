export function sanitizeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatBrazilPhone(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function isValidBrazilPhone(value: string): boolean {
  const digits = onlyDigits(value);
  return digits.length === 10 || digits.length === 11;
}

export function formatPlate(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 7);
}

export function isValidPlate(value: string): boolean {
  const clean = value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  // Standard Brazilian old format (ABC1234) or Mercosul format (ABC1D23)
  return /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(clean);
}

export function isValidVehicleYear(value: string): boolean {
  const trimmed = value.trim();
  if (!/^\d{4}$/.test(trimmed)) return false;
  const year = Number(trimmed);
  const maxYear = new Date().getFullYear() + 1;
  return year >= 1950 && year <= maxYear;
}

export function isValidEmail(value: string): boolean {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function formatCurrencyBRL(amount: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatDateTimeBR(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'short',
      timeStyle: 'short',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatDateBR(dateString: string): string {
  if (!dateString) return '—';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [y, m, d] = dateString.split('-');
    return `${d}/${m}/${y}`;
  }
  try {
    return new Intl.DateTimeFormat('pt-BR').format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export const OFFICIAL_WHATSAPP_NUMBER = '5511947095455';

export interface QuoteWhatsAppMessageInput {
  clientName: string;
  phone: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: string;
  desiredService: string;
  problemDescription: string;
  additionalInfo?: string;
}

export function buildQuoteWhatsAppMessage(
  input: QuoteWhatsAppMessageInput
): string {
  return [
    'ATITUDE AUTOMOTIVA — SOLICITAÇÃO DE ORÇAMENTO',
    '',
    'Olá! Gostaria de solicitar um orçamento.',
    '',
    'DADOS DO CLIENTE',
    `Nome: ${input.clientName.trim()}`,
    `Telefone: ${input.phone.trim()}`,
    '',
    'DADOS DO VEÍCULO',
    `Marca: ${input.vehicleBrand.trim()}`,
    `Modelo: ${input.vehicleModel.trim()}`,
    `Ano: ${input.vehicleYear.trim()}`,
    '',
    'SERVIÇO SOLICITADO',
    `Serviço: ${input.desiredService.trim()}`,
    `Descrição do tratamento desejado: ${input.problemDescription.trim()}`,
    '',
    'OBSERVAÇÕES',
    `Informações adicionais: ${input.additionalInfo?.trim() || 'Nenhuma observação adicional.'}`,
    '',
    'Aguardo o retorno da equipe. Obrigado!',
  ].join('\n');
}

export function buildWhatsAppLink(
  configuredDigits: string,
  textMessage: string
): string | null {
  const digits = onlyDigits(configuredDigits || OFFICIAL_WHATSAPP_NUMBER);
  if (digits.length < 10) {
    return null;
  }
  const normalized = digits.startsWith('55') ? digits : `55${digits}`;
  const encoded = encodeURIComponent(textMessage);
  return `https://wa.me/${normalized}?text=${encoded}`;
}

export function openWhatsAppUrl(url: string): void {
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
