import { ArrowUpRight, Info } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../services/catalog';
import { OptimizedPhoto } from '../OptimizedPhoto';
import { ServiceIllustration } from '../ServiceIllustration';

interface ServicesSectionProps {
  onSelectServiceForQuote: (serviceName: string) => void;
}

export function ServicesSection({ onSelectServiceForQuote }: ServicesSectionProps) {
  return (
    <section
      id="servicos"
      className="py-16 sm:py-24 bg-[#0A0C0F] border-b border-[#343B43]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#FF6B24] mb-2">
              Catálogo em implantação
            </p>
            <h2
              className="font-display-condensed text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F6F7] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Categorias de serviços automotivos
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B4BCC6] leading-relaxed">
              Conheça as principais frentes de atendimento geral disponíveis para
              solicitação. A disponibilidade específica e o escopo técnico são
              confirmados pela equipe após contato e avaliação do veículo.
            </p>
          </div>

          <div className="flex items-start gap-2.5 px-4 py-3 rounded-lg bg-[#171B20] border border-[#343B43] max-w-md text-xs text-[#C5CBD3]">
            <Info className="w-4 h-4 text-[#FF6B24] shrink-0 mt-0.5" />
            <span>
              Categorias listadas para confirmação operacional com a Attitude Centro
              Automotivo antes da confirmação de execução ou valores.
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICE_CATEGORIES.map((service) => {
            return (
              <article
                key={service.id}
                className="group bg-[#171B20] border border-[#343B43] rounded-xl overflow-hidden flex flex-col justify-between transition-colors hover:border-[#FF6B24]/70"
              >
                <div>
                  <div className="aspect-[4/3] w-full bg-[#11151A] overflow-hidden relative border-b border-[#343B43]/70">
                    {service.imageUrl ? (
                      <OptimizedPhoto
                        webpUrl={service.imageUrl}
                        jpgUrl={service.fallbackImageUrl || service.imageUrl}
                        alt={service.name}
                        objectPosition={service.objectPosition || 'center center'}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : service.illustrationKey ? (
                      <ServiceIllustration type={service.illustrationKey} />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#171B20]/70 via-transparent to-transparent pointer-events-none" />
                  </div>

                  <div className="p-5">
                    <p className="text-xs font-mono text-[#9BA3AE] tabular-nums mb-1.5">
                      {service.code} · {service.confirmationNote}
                    </p>
                    <h3 className="text-lg font-semibold text-[#F5F6F7] leading-snug">
                      {service.name}
                    </h3>
                    <p className="mt-2 text-sm text-[#B4BCC6] leading-relaxed">
                      {service.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectServiceForQuote(service.name)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0A0C0F] hover:bg-[#FF6B24] text-[#F5F6F7] hover:text-[#0A0C0F] border border-[#343B43] hover:border-[#FF6B24] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Solicitar atendimento</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
