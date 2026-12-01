import { useState } from 'react';
import { ArrowRight, MapPin, Wrench } from 'lucide-react';
import { BUSINESS_IDENTITY, REAL_PHOTOS } from '../../services/catalog';
import {
  OFFICIAL_WHATSAPP_NUMBER,
  buildQuoteWhatsAppMessage,
  buildWhatsAppLink,
} from '../../services/validation';
import { OptimizedPhoto } from '../OptimizedPhoto';

interface PublicHeroProps {
  whatsappNumber?: string;
  onRequestQuote?: () => void;
  onExploreServices: () => void;
  onOpenGallery?: () => void;
}

export function PublicHero({
  whatsappNumber,
  onExploreServices,
  onOpenGallery,
}: PublicHeroProps) {
  const [heroFrame, setHeroFrame] = useState<'patio' | 'fachada'>('patio');
  const quoteWhatsappUrl =
    buildWhatsAppLink(
      whatsappNumber || OFFICIAL_WHATSAPP_NUMBER,
      buildQuoteWhatsAppMessage()
    ) || `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}`;

  const activePhoto =
    heroFrame === 'patio'
      ? {
          webp: REAL_PHOTOS.patio.webp,
          jpg: REAL_PHOTOS.patio.jpg,
          alt: 'Interior real da Attitude Centro Automotivo com boxes demarcados, iluminação LED e elevadores',
          caption: 'Estrutura interna · Boxes demarcados e elevadores hidráulicos',
        }
      : {
          webp: REAL_PHOTOS.fachada.webp,
          jpg: REAL_PHOTOS.fachada.jpg,
          alt: 'Fachada real da Attitude Automotive Center na Rua Taipas, 401',
          caption: 'Fachada oficial · Rua Taipas, 401 — São Caetano do Sul',
        };

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#0A0C0F] border-b border-[#343B43]/60"
    >
      {/* Imagem real de fundo com scrim medido para legibilidade */}
      <div className="absolute inset-0 pointer-events-none">
        <OptimizedPhoto
          webpUrl={REAL_PHOTOS.patio.webp}
          jpgUrl={REAL_PHOTOS.patio.jpg}
          alt=""
          priority
          objectPosition="center 55%"
          className="w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0C0F] via-[#0A0C0F]/92 to-[#0A0C0F]/75" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C0F] via-transparent to-[#0A0C0F]/60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Coluna de texto e conversão */}
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[#D1D5DB] mb-4">
              <MapPin className="w-4 h-4 text-[#FF6B24] shrink-0" />
              <span>
                {BUSINESS_IDENTITY.street} · {BUSINESS_IDENTITY.neighborhood} ·{' '}
                {BUSINESS_IDENTITY.cityState}
              </span>
            </p>

            <h1
              className="font-display-condensed font-bold text-[#F5F6F7] tracking-[0.01em] leading-[1.02] uppercase"
              style={{
                fontSize: 'clamp(2.35rem, 4.8vw, 4.1rem)',
                textWrap: 'balance',
              }}
            >
              SEU CARRO MERECE ATENÇÃO DE VERDADE.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#D5DBE3] leading-relaxed max-w-2xl">
              Manutenção automotiva com transparência, atenção aos detalhes e
              compromisso com você.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
              <a
                href={quoteWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-3.5 rounded-lg bg-[#FF6B24] hover:bg-[#E85B18] active:scale-[0.99] text-[#0A0C0F] text-sm font-bold tracking-[0.03em] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F6F7]"
              >
                <span>Solicitar orçamento</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>

              <button
                type="button"
                onClick={onExploreServices}
                className="min-h-[48px] px-6 py-3.5 rounded-lg bg-[#171B20]/90 hover:bg-[#222830] border border-[#343B43] text-[#F5F6F7] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B24]"
              >
                <Wrench className="w-4 h-4 text-[#FF6B24] shrink-0" />
                <span>Conhecer serviços</span>
              </button>
            </div>

            <div className="mt-8 pt-6 border-t border-[#343B43]/70 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#A9B2BD]">
              <span>Centro automotivo</span>
              <span aria-hidden="true">·</span>
              <span>Instalações reais em São Caetano do Sul</span>
              <span aria-hidden="true">·</span>
              <span>Atendimento mediante diagnóstico e aprovação prévia</span>
            </div>
          </div>

          {/* Quadro fotográfico real sem cortes prejudiciais (proporção 3:4 nativa) */}
          <div className="lg:col-span-5">
            <div className="rounded-xl bg-[#171B20] border border-[#343B43] overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-[#343B43] bg-[#0A0C0F]/80">
                <div className="flex items-center gap-1 p-0.5 rounded-md bg-[#171B20] border border-[#343B43]">
                  <button
                    type="button"
                    onClick={() => setHeroFrame('patio')}
                    className={`min-h-[32px] px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      heroFrame === 'patio'
                        ? 'bg-[#FF6B24] text-[#0A0C0F]'
                        : 'text-[#C5CBD3] hover:text-[#F5F6F7]'
                    }`}
                  >
                    Estrutura Interna
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroFrame('fachada')}
                    className={`min-h-[32px] px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      heroFrame === 'fachada'
                        ? 'bg-[#FF6B24] text-[#0A0C0F]'
                        : 'text-[#C5CBD3] hover:text-[#F5F6F7]'
                    }`}
                  >
                    Fachada 401
                  </button>
                </div>

                {onOpenGallery && (
                  <button
                    type="button"
                    onClick={onOpenGallery}
                    className="text-xs font-medium text-[#FF6B24] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Ver galeria
                  </button>
                )}
              </div>

              <div className="relative aspect-[3/4] max-h-[460px] w-full bg-[#0A0C0F] overflow-hidden">
                <OptimizedPhoto
                  webpUrl={activePhoto.webp}
                  jpgUrl={activePhoto.jpg}
                  alt={activePhoto.alt}
                  priority
                  objectPosition={
                    heroFrame === 'fachada' ? 'center top' : 'center center'
                  }
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#0A0C0F]/95 via-[#0A0C0F]/65 to-transparent">
                  <p className="text-xs sm:text-sm font-medium text-[#F5F6F7]">
                    {activePhoto.caption}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
