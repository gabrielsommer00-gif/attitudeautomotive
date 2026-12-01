import { Lock } from 'lucide-react';
import { BUSINESS_IDENTITY } from '../../services/catalog';
import {
  OFFICIAL_WHATSAPP_NUMBER,
  buildQuoteWhatsAppMessage,
  buildWhatsAppLink,
} from '../../services/validation';
import type { CompanySettings } from '../../types/domain';
import { BrandMark } from '../BrandMark';

interface PublicFooterProps {
  settings: CompanySettings;
  onNavigateSection: (sectionId: string) => void;
  onOpenPrivacy: () => void;
  onOpenAdmin: () => void;
}

export function PublicFooter({
  settings,
  onNavigateSection,
  onOpenPrivacy,
  onOpenAdmin,
}: PublicFooterProps) {
  const year = new Date().getFullYear();
  const quoteWhatsappUrl =
    buildWhatsAppLink(
      settings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER,
      buildQuoteWhatsAppMessage()
    ) || `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}`;

  return (
    <footer className="bg-[#0A0C0F] pt-14 pb-24 md:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#343B43]/70">
          <div className="md:col-span-5 space-y-3">
            <BrandMark officialLogoUrl={settings.officialLogoUrl} />
            <p className="text-sm text-[#B4BCC6] max-w-sm leading-relaxed">
              Centro automotivo focado em transparência, atenção aos detalhes e
              compromisso com a manutenção do seu veículo.
            </p>
            <p className="text-xs text-[#9BA3AE]">
              {BUSINESS_IDENTITY.fullAddress}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#9BA3AE]">
              Navegação
            </h3>
            <ul className="space-y-2 text-sm text-[#C5CBD3]">
              {[
                { id: 'inicio', label: 'Início' },
                { id: 'servicos', label: 'Serviços' },
                { id: 'galeria', label: 'Por Dentro da Attitude' },
                { id: 'orcamento', label: 'Solicitar orçamento' },
                { id: 'agendamento', label: 'Agendamento' },
                { id: 'sobre', label: 'Sobre' },
                { id: 'contato', label: 'Contato' },
              ].map((item) => (
                <li key={item.id}>
                  {item.id === 'orcamento' ? (
                    <a
                      href={quoteWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#FF6B24] transition-colors cursor-pointer text-left inline-block"
                    >
                      {item.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onNavigateSection(item.id)}
                      className="hover:text-[#FF6B24] transition-colors cursor-pointer text-left"
                    >
                      {item.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#9BA3AE]">
              Contato e Acesso
            </h3>
            <div className="text-sm text-[#B4BCC6] space-y-1.5">
              <p>
                Telefone:{' '}
                {settings.displayPhone.trim()
                  ? settings.displayPhone
                  : 'Configurável no painel'}
              </p>
              <p>
                E-mail:{' '}
                {settings.contactEmail.trim()
                  ? settings.contactEmail
                  : 'Configurável no painel'}
              </p>
              <p>
                Horário:{' '}
                {settings.openingHours.trim()
                  ? settings.openingHours
                  : 'A confirmar com a empresa'}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenAdmin}
                className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#171B20] hover:bg-[#222830] border border-[#343B43] text-xs font-semibold text-[#D5DBE3] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#FF6B24]" />
                <span>Área Administrativa</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#9BA3AE]">
          <p>
            © {year} Attitude Centro Automotivo. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="hover:text-[#F5F6F7] underline underline-offset-4 cursor-pointer"
            >
              Política de Privacidade (LGPD)
            </button>
            <span>Versão demonstrativa comercial e operacional</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
