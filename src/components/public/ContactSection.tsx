import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BUSINESS_IDENTITY } from '../../services/catalog';
import { repository } from '../../services/repository';
import { buildWhatsAppLink } from '../../services/validation';
import type { CompanySettings } from '../../types/domain';

interface ContactSectionProps {
  settings: CompanySettings;
  onMessageSent?: () => void;
}

export function ContactSection({ settings, onMessageSent }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [whatsappNotice, setWhatsappNotice] = useState(false);

  const whatsappHref = buildWhatsAppLink(
    settings.whatsappNumber,
    'Olá! Gostaria de falar com a Attitude Centro Automotivo.'
  );

  const handleWhatsAppClick = () => {
    if (whatsappHref) {
      window.open(whatsappHref, '_blank', 'noopener,noreferrer');
      return;
    }
    setWhatsappNotice(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSentSuccess(false);

    if (name.trim().length < 2) {
      setError('Informe seu nome.');
      return;
    }
    if (contactInfo.trim().length < 5) {
      setError('Informe um telefone, WhatsApp ou e-mail para retorno.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Informe o assunto da mensagem.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Escreva sua mensagem (mínimo 10 caracteres).');
      return;
    }
    if (!lgpdConsent) {
      setError('Confirme o consentimento de privacidade (LGPD) antes de enviar.');
      return;
    }

    try {
      repository.submitContactMessage({
        name,
        contactInfo,
        subject,
        message,
        lgpdConsent,
      });
      setSentSuccess(true);
      setName('');
      setContactInfo('');
      setSubject('');
      setMessage('');
      setLgpdConsent(false);
      onMessageSent?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar mensagem.');
    }
  };

  return (
    <section
      id="contato"
      className="py-16 sm:py-24 bg-[#0A0C0F] border-b border-[#343B43]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#FF6B24] mb-2">
            Localização e contato
          </p>
          <h2
            className="font-display-condensed text-3xl sm:text-4xl font-bold text-[#F5F6F7] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Onde estamos em São Caetano do Sul
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Informações da unidade */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-6 rounded-xl bg-[#171B20] border border-[#343B43] space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#FF6B24] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-base font-bold text-[#F5F6F7]">
                    {BUSINESS_IDENTITY.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#D5DBE3]">
                    {BUSINESS_IDENTITY.street}
                    <br />
                    {BUSINESS_IDENTITY.neighborhood} · {BUSINESS_IDENTITY.cityState}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#343B43]/70 flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#FF6B24] shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-[#F5F6F7]">
                    Horário de funcionamento
                  </h4>
                  <p className="mt-1 text-sm text-[#B4BCC6]">
                    {settings.openingHours.trim()
                      ? settings.openingHours
                      : 'Horário oficial a confirmar pela empresa (configurável no painel administrativo).'}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#343B43]/70 space-y-2.5">
                <div className="flex items-center gap-3 text-sm text-[#B4BCC6]">
                  <Phone className="w-4 h-4 text-[#FF6B24] shrink-0" />
                  <span>
                    {settings.displayPhone.trim()
                      ? settings.displayPhone
                      : 'Telefone comercial configurável no painel'}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-sm text-[#B4BCC6]">
                  <Mail className="w-4 h-4 text-[#FF6B24] shrink-0" />
                  <span>
                    {settings.contactEmail.trim()
                      ? settings.contactEmail
                      : 'E-mail oficial configurável no painel'}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                <a
                  href={BUSINESS_IDENTITY.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[46px] px-4 py-2.5 rounded-lg bg-[#0A0C0F] hover:bg-[#222830] border border-[#343B43] text-sm font-semibold text-[#F5F6F7] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Abrir localização no Google Maps</span>
                  <ExternalLink className="w-4 h-4 text-[#FF6B24] shrink-0" />
                </a>

                <button
                  type="button"
                  onClick={handleWhatsAppClick}
                  className="min-h-[46px] px-5 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp</span>
                </button>
              </div>

              {whatsappNotice && !whatsappHref && (
                <div className="p-3.5 rounded-lg bg-[#0A0C0F] border border-[#FF6B24]/50 text-xs text-[#D5DBE3] leading-relaxed">
                  O número oficial de WhatsApp da Attitude Centro Automotivo ainda não
                  foi cadastrado nas Configurações do painel administrativo. Nenhum
                  número fictício é utilizado pela plataforma.
                </div>
              )}
            </div>
          </div>

          {/* Formulário de contato */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-5 sm:p-8 rounded-xl bg-[#171B20] border border-[#343B43] space-y-4"
            >
              <div>
                <h3 className="text-lg font-bold text-[#F5F6F7]">
                  Enviar mensagem de contato
                </h3>
                <p className="text-xs text-[#A9B2BD] mt-1">
                  Dúvidas gerais sobre atendimento, endereço ou solicitações.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-[#DC2626]/15 border border-[#DC2626]/50 text-sm text-[#FCA5A5] flex items-center gap-2.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {sentSuccess && (
                <div
                  role="status"
                  className="p-4 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/40 text-xs sm:text-sm text-[#BBF7D0] flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0 mt-0.5" />
                  <span>
                    Mensagem registrada localmente nesta demonstração (ainda não
                    transmitida para e-mail ou servidor externo). Você pode visualizá-la
                    no painel administrativo.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                  >
                    Nome *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-info"
                    className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                  >
                    WhatsApp ou E-mail *
                  </label>
                  <input
                    id="contact-info"
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="Como prefere receber retorno"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                >
                  Assunto *
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ex.: Dúvida sobre avaliação de veículo"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#D5DBE3] mb-1.5"
                >
                  Mensagem *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Escreva sua mensagem..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#0A0C0F] border border-[#343B43] text-sm text-[#F5F6F7] placeholder:text-[#6B7280] focus:outline-none focus:border-[#FF6B24]"
                />
              </div>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={lgpdConsent}
                  onChange={(e) => setLgpdConsent(e.target.checked)}
                  className="mt-1 w-4 h-4 accent-[#FF6B24] rounded cursor-pointer shrink-0"
                />
                <span className="text-xs text-[#B4BCC6] leading-relaxed">
                  Concordo com o registro demonstrativo dos dados informados para fins de
                  contato (LGPD).
                </span>
              </label>

              <button
                type="submit"
                className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] text-[#0A0C0F] text-sm font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer"
              >
                Enviar mensagem
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
