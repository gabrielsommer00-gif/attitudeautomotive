import { useState } from 'react';
import { Calendar, ClipboardList, Home, Menu, Wrench, X } from 'lucide-react';
import type { CompanySettings } from '../../types/domain';
import {
  OFFICIAL_WHATSAPP_NUMBER,
  buildQuoteWhatsAppMessage,
  buildWhatsAppLink,
} from '../../services/validation';
import { BrandMark } from '../BrandMark';

interface PublicHeaderProps {
  settings: CompanySettings;
  onNavigateSection: (sectionId: string) => void;
  onOpenQuoteForm?: () => void;
}

export function PublicHeader({
  settings,
  onNavigateSection,
}: PublicHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const quoteWhatsappUrl =
    buildWhatsAppLink(
      settings.whatsappNumber || OFFICIAL_WHATSAPP_NUMBER,
      buildQuoteWhatsAppMessage()
    ) || `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}`;

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 md:h-[72px] bg-[#0A0C0F]/92 backdrop-blur-md border-b border-[#343B43]/70">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zona 1: Logotipo */}
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('inicio');
            }}
            className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF6B24] rounded"
            aria-label="Attitude Centro Automotivo - Início"
          >
            <BrandMark officialLogoUrl={settings.officialLogoUrl} compact />
          </a>

          {/* Zona 2: Navegação Desktop */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C5CBD3]"
          >
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('inicio');
              }}
              className="hover:text-[#F5F6F7] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#FF6B24]"
            >
              Início
            </a>
            <a
              href="#servicos"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('servicos');
              }}
              className="hover:text-[#F5F6F7] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#FF6B24]"
            >
              Serviços
            </a>
            <a
              href="#galeria"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('galeria');
              }}
              className="hover:text-[#F5F6F7] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#FF6B24]"
            >
              Galeria
            </a>
            <a
              href="#sobre"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('sobre');
              }}
              className="hover:text-[#F5F6F7] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#FF6B24]"
            >
              Sobre
            </a>
            <a
              href="#contato"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('contato');
              }}
              className="hover:text-[#F5F6F7] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#FF6B24]"
            >
              Contato
            </a>
          </nav>

          {/* Zona 3: Ação Primária */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={quoteWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="hidden sm:inline-flex items-center justify-center min-h-[42px] px-5 py-2.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] active:scale-[0.99] text-[#0A0C0F] text-xs font-bold tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F6F7]"
            >
              SOLICITAR ORÇAMENTO
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg text-[#F5F6F7] hover:bg-[#171B20] transition-colors cursor-pointer"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Menu Drawer Mobile */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#171B20] border-b border-[#343B43] px-4 py-4 space-y-1 shadow-xl">
            {[
              { id: 'inicio', label: 'Início' },
              { id: 'servicos', label: 'Serviços' },
              { id: 'galeria', label: 'Por Dentro da Attitude' },
              { id: 'agendamento', label: 'Agendamento' },
              { id: 'sobre', label: 'Sobre a Attitude' },
              { id: 'contato', label: 'Contato e Localização' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className="w-full min-h-[44px] px-3 text-left text-base font-medium text-[#F5F6F7] hover:bg-[#0A0C0F]/60 rounded-lg transition-colors flex items-center justify-between cursor-pointer"
              >
                <span>{item.label}</span>
              </button>
            ))}
            <div className="pt-2">
              <a
                href={quoteWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-[#FF6B24] text-[#0A0C0F] text-sm font-bold uppercase tracking-[0.04em] inline-flex items-center justify-center cursor-pointer"
              >
                SOLICITAR ORÇAMENTO
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Barra inferior mobile de acesso rápido (altura 52px <= 15% combinado com header 56px) */}
      <nav
        aria-label="Acesso rápido móvel"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[54px] bg-[#0A0C0F]/95 backdrop-blur-md border-t border-[#343B43] grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => handleLinkClick('inicio')}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[#C5CBD3] hover:text-[#F5F6F7] active:text-[#FF6B24] cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span className="text-[10px] font-medium whitespace-nowrap">Início</span>
        </button>
        <button
          type="button"
          onClick={() => handleLinkClick('servicos')}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[#C5CBD3] hover:text-[#F5F6F7] active:text-[#FF6B24] cursor-pointer"
        >
          <Wrench className="w-4 h-4" />
          <span className="text-[10px] font-medium whitespace-nowrap">Serviços</span>
        </button>
        <button
          type="button"
          onClick={() => handleLinkClick('agendamento')}
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[#C5CBD3] hover:text-[#F5F6F7] active:text-[#FF6B24] cursor-pointer"
        >
          <Calendar className="w-4 h-4" />
          <span className="text-[10px] font-medium whitespace-nowrap">Agendar</span>
        </button>
        <a
          href={quoteWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Solicitar orçamento via WhatsApp"
          className="h-full flex flex-col items-center justify-center gap-0.5 text-[#FF6B24] font-semibold cursor-pointer"
        >
          <ClipboardList className="w-4 h-4" />
          <span className="text-[10px] font-semibold whitespace-nowrap">Orçamento</span>
        </a>
      </nav>
    </>
  );
}
