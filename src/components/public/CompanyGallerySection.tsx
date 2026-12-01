import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { GALLERY_PHOTOS } from '../../services/catalog';
import type { GalleryCategory, GalleryPhoto } from '../../types/domain';
import { OptimizedPhoto } from '../OptimizedPhoto';

const CATEGORIES: Array<'Todas' | GalleryCategory> = [
  'Todas',
  'Fachada',
  'Estrutura Interna',
  'Oficina em Ação',
  'Equipamentos e Cuidados',
];

export function CompanyGallerySection() {
  const [activeCategory, setActiveCategory] = useState<'Todas' | GalleryCategory>(
    'Todas'
  );
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const visiblePhotos =
    activeCategory === 'Todas'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === activeCategory);

  const activeLightboxPhoto: GalleryPhoto | null =
    selectedIndex !== null && visiblePhotos[selectedIndex]
      ? visiblePhotos[selectedIndex]
      : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, visiblePhotos.length]);

  const handleCategorySelect = (cat: 'Todas' | GalleryCategory) => {
    setActiveCategory(cat);
    setSelectedIndex(null);
  };

  return (
    <section
      id="galeria"
      className="py-16 sm:py-24 bg-[#11151A] border-b border-[#343B43]/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.08em] uppercase text-[#FF6B24] mb-2">
              Instalações reais · São Caetano do Sul
            </p>
            <h2
              className="font-display-condensed text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F5F6F7] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              POR DENTRO DA ATTITUDE
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#B4BCC6] leading-relaxed">
              Registros autênticos da nossa fachada na Rua Taipas, 401, boxes de
              atendimento, elevadores, equipamentos e equipe em atividade. Toque em
              qualquer fotografia para ampliar.
            </p>
          </div>

          {/* Filtros por categoria */}
          <div
            role="tablist"
            aria-label="Filtrar fotografias por área da empresa"
            className="flex flex-wrap items-center gap-2"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleCategorySelect(cat)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#FF6B24] border-[#FF6B24] text-[#0A0C0F]'
                      : 'bg-[#171B20] border-[#343B43] text-[#C5CBD3] hover:border-[#9BA3AE] hover:text-[#F5F6F7]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid de fotografias reais (proporção 3:4 nativa para preservar todo o enquadramento) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visiblePhotos.map((photo, index) => (
            <motion.article
              key={photo.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.2) }}
              className="group rounded-xl bg-[#171B20] border border-[#343B43] hover:border-[#FF6B24]/70 overflow-hidden flex flex-col transition-colors"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Ampliar fotografia: ${photo.title}`}
                className="relative aspect-[3/4] w-full bg-[#0A0C0F] overflow-hidden cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B24]"
              >
                <OptimizedPhoto
                  webpUrl={photo.webpUrl}
                  jpgUrl={photo.jpgUrl}
                  alt={photo.alt}
                  objectPosition={
                    photo.id === 'foto-fachada' ? 'center top' : 'center center'
                  }
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0C0F]/85 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                <span className="absolute top-3 right-3 min-h-[36px] min-w-[36px] rounded-lg bg-[#0A0C0F]/80 border border-[#343B43] text-[#F5F6F7] flex items-center justify-center opacity-90 group-hover:bg-[#FF6B24] group-hover:text-[#0A0C0F] group-hover:border-[#FF6B24] transition-colors">
                  <Maximize2 className="w-4 h-4" />
                </span>
                <div className="absolute bottom-3 left-4 right-4">
                  <p className="text-[11px] font-mono text-[#FF6B24] uppercase tracking-[0.05em]">
                    {photo.category}
                  </p>
                  <h3 className="text-base font-bold text-[#F5F6F7] mt-0.5">
                    {photo.title}
                  </h3>
                </div>
              </button>

              <div className="p-4 text-xs sm:text-sm text-[#B4BCC6] leading-relaxed">
                {photo.caption}
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Modal Lightbox com navegação entre fotografias */}
      {activeLightboxPhoto && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada: ${activeLightboxPhoto.title}`}
          className="fixed inset-0 z-50 bg-[#0A0C0F]/95 backdrop-blur-sm flex flex-col justify-between p-3 sm:p-6"
          onClick={() => setSelectedIndex(null)}
        >
          {/* Topo */}
          <div
            className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4 py-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="text-xs font-mono text-[#FF6B24] tabular-nums">
                {selectedIndex + 1} / {visiblePhotos.length} ·{' '}
                {activeLightboxPhoto.category}
              </p>
              <h3 className="text-sm sm:text-base font-bold text-[#F5F6F7] truncate">
                {activeLightboxPhoto.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setSelectedIndex(null)}
              aria-label="Fechar visualização ampliada"
              className="min-h-[44px] min-w-[44px] rounded-lg bg-[#171B20] hover:bg-[#222830] border border-[#343B43] text-[#F5F6F7] flex items-center justify-center cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Imagem central ampliada sem cortes */}
          <div
            className="relative max-w-5xl w-full flex-1 mx-auto flex items-center justify-center my-2 min-h-0"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setSelectedIndex(
                  (selectedIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                )
              }
              aria-label="Fotografia anterior"
              className="min-h-[44px] min-w-[44px] rounded-lg bg-[#171B20]/90 hover:bg-[#FF6B24] text-[#F5F6F7] hover:text-[#0A0C0F] border border-[#343B43] flex items-center justify-center cursor-pointer shrink-0 mr-2 sm:mr-4"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="h-full max-h-[72vh] flex items-center justify-center overflow-hidden rounded-xl border border-[#343B43] bg-[#171B20]">
              <picture className="h-full flex items-center justify-center">
                <source srcSet={activeLightboxPhoto.webpUrl} type="image/webp" />
                <img
                  src={activeLightboxPhoto.jpgUrl}
                  alt={activeLightboxPhoto.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[72vh] w-auto max-w-full object-contain"
                />
              </picture>
            </div>

            <button
              type="button"
              onClick={() =>
                setSelectedIndex((selectedIndex + 1) % visiblePhotos.length)
              }
              aria-label="Próxima fotografia"
              className="min-h-[44px] min-w-[44px] rounded-lg bg-[#171B20]/90 hover:bg-[#FF6B24] text-[#F5F6F7] hover:text-[#0A0C0F] border border-[#343B43] flex items-center justify-center cursor-pointer shrink-0 ml-2 sm:ml-4"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Legenda inferior */}
          <div
            className="max-w-3xl w-full mx-auto text-center py-2"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs sm:text-sm text-[#D5DBE3] leading-relaxed">
              {activeLightboxPhoto.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
