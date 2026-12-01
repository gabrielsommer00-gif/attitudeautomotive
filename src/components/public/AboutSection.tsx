import { ABOUT_PILLARS, REAL_PHOTOS } from '../../services/catalog';
import type { CompanySettings } from '../../types/domain';
import { BrandMark } from '../BrandMark';
import { OptimizedPhoto } from '../OptimizedPhoto';

interface AboutSectionProps {
  settings: CompanySettings;
}

const STRUCTURE_HIGHLIGHTS = [
  {
    id: 'fachada',
    kicker: 'Identificação da empresa',
    title: 'Fachada oficial · Rua Taipas, 401',
    description:
      'Acesso direto no Bairro Santa Maria em São Caetano do Sul, com fachada identificada e entrada ampla para o pátio interno.',
    photo: REAL_PHOTOS.fachada,
    alt: 'Fachada oficial da Attitude Automotive Center no número 401 da Rua Taipas',
    objectPosition: 'center top',
  },
  {
    id: 'estrutura',
    kicker: 'Conheça Nossa Estrutura',
    title: 'Pátio amplo e boxes demarcados',
    description:
      'Piso epóxi limpo e sinalizado, iluminação linear em LED em toda a área técnica e boxes individuais equipados com elevadores.',
    photo: REAL_PHOTOS.patio,
    alt: 'Pátio interno da Attitude Centro Automotivo com elevadores e piso demarcado',
    objectPosition: 'center center',
  },
  {
    id: 'acao',
    kicker: 'Nossa Oficina em Ação',
    title: 'Proteção ao veículo durante o atendimento',
    description:
      'Uso de capa protetora dianteira e proteção do piso durante desmontagens, mantendo a organização em cada etapa do serviço.',
    photo: REAL_PHOTOS.manutencaoDupla,
    alt: 'Equipe trabalhando em veículo com capa protetora no elevador automotivo',
    objectPosition: 'center center',
  },
  {
    id: 'tecnica',
    kicker: 'Estrutura e Cuidados Técnicos',
    title: 'Equipamentos dedicados por posto de trabalho',
    description:
      'Elevadores hidráulicos Engecass, carrinhos de ferramentas organizados, rede de ar e coletores próprios para troca de fluidos.',
    photo: REAL_PHOTOS.estruturaFerramentas,
    alt: 'Elevador hidráulico Engecass e carrinho de ferramentas organizado na oficina',
    objectPosition: 'center center',
  },
];

export function AboutSection({ settings }: AboutSectionProps) {
  return (
    <section
      id="sobre"
      className="py-16 sm:py-24 bg-[#0A0C0F] border-b border-[#343B43]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Coluna visual real: Fachada oficial + espaço de logotipo */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="relative rounded-xl overflow-hidden border border-[#343B43] bg-[#171B20] aspect-[3/4] max-h-[520px]">
              <OptimizedPhoto
                webpUrl={REAL_PHOTOS.fachada.webp}
                jpgUrl={REAL_PHOTOS.fachada.jpg}
                alt="Fachada da Attitude Automotive Center na Rua Taipas, 401, São Caetano do Sul"
                objectPosition="center top"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C0F]/90 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 space-y-0.5">
                <p className="text-xs font-mono text-[#FF6B24]">
                  Fachada oficial · Nº 401
                </p>
                <p className="text-sm font-semibold text-[#F5F6F7]">
                  Rua Taipas, 401 · Bairro Santa Maria · São Caetano do Sul – SP
                </p>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-[#171B20] border border-[#343B43]">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#9BA3AE] mb-3">
                Identidade institucional
              </p>
              <BrandMark officialLogoUrl={settings.officialLogoUrl} showSlotHint />
              <p className="mt-2.5 text-xs text-[#A9B2BD] leading-relaxed">
                O logotipo digital oficial da Attitude Centro Automotivo pode ser
                inserido a qualquer momento nas configurações do painel administrativo.
              </p>
            </div>
          </div>

          {/* Pilares institucionais */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#FF6B24] mb-2">
              Sobre a Attitude
            </p>
            <h2
              className="font-display-condensed text-3xl sm:text-4xl font-bold text-[#F5F6F7] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Processo claro e respeito ao seu veículo em cada atendimento
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B4BCC6] leading-relaxed">
              A Attitude Centro Automotivo atua no segmento de manutenção e reparação
              de veículos em São Caetano do Sul com foco em serviços automotivos gerais,
              priorizando clareza técnica e relacionamento próximo com cada cliente.
            </p>

            <div className="mt-8 divide-y divide-[#343B43]/70 border-t border-b border-[#343B43]/70">
              {ABOUT_PILLARS.map((pillar) => (
                <div key={pillar.index} className="py-4 flex items-start gap-4">
                  <span className="font-mono text-sm font-semibold text-[#FF6B24] tabular-nums pt-0.5 shrink-0">
                    {pillar.index}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#F5F6F7]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-sm text-[#B4BCC6] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Blocos temáticos solicitados com fotografias reais */}
        <div className="space-y-6 pt-4 border-t border-[#343B43]/60">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#FF6B24] mb-1.5">
              Estrutura física e ambiente de trabalho
            </p>
            <h3 className="font-display-condensed text-2xl sm:text-3xl font-bold text-[#F5F6F7]">
              Conheça Nossa Estrutura e Cuidados Técnicos
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STRUCTURE_HIGHLIGHTS.map((item) => (
              <article
                key={item.id}
                className="rounded-xl bg-[#171B20] border border-[#343B43] overflow-hidden flex flex-col"
              >
                <div className="aspect-[3/4] w-full bg-[#0A0C0F] overflow-hidden border-b border-[#343B43]/70">
                  <OptimizedPhoto
                    webpUrl={item.photo.webp}
                    jpgUrl={item.photo.jpg}
                    alt={item.alt}
                    objectPosition={item.objectPosition}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-1.5 flex-1">
                  <p className="text-[11px] font-mono uppercase tracking-[0.05em] text-[#FF6B24]">
                    {item.kicker}
                  </p>
                  <h4 className="text-base font-bold text-[#F5F6F7] leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#B4BCC6] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
