import { useState } from 'react';
import { sanitizeExternalUrl } from '../services/validation';

interface BrandMarkProps {
  officialLogoUrl?: string;
  compact?: boolean;
  showSlotHint?: boolean;
}

/**
 * Identidade visual provisória geométrica para a Attitude Centro Automotivo,
 * com suporte direto para exibição do logotipo oficial quando configurado no painel.
 */
export function BrandMark({
  officialLogoUrl,
  compact = false,
  showSlotHint = false,
}: BrandMarkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const safeLogoUrl = officialLogoUrl ? sanitizeExternalUrl(officialLogoUrl) : null;

  if (safeLogoUrl && !imgFailed) {
    return (
      <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
        <img
          src={safeLogoUrl}
          alt="Attitude Centro Automotivo"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={compact ? 'h-8 w-auto object-contain' : 'h-10 w-auto object-contain'}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="4"
          fill="#171B20"
          stroke="#343B43"
          strokeWidth="1.5"
        />
        <path
          d="M16 6.5L24.5 24.5H20.4L18.6 20.5H13.4L11.6 24.5H7.5L16 6.5ZM14.6 17.5H17.4L16 14.1L14.6 17.5Z"
          fill="#F5F6F7"
        />
        <rect x="7.5" y="25.5" width="17" height="2" rx="1" fill="#FF6B24" />
      </svg>
      <span className="font-display-condensed text-xl sm:text-2xl font-bold tracking-[0.06em] text-[#F5F6F7] uppercase leading-none">
        ATTITUDE
      </span>
      {showSlotHint && (
        <span className="text-[11px] text-[#9BA3AE] font-normal tracking-normal">
          · Espaço reservado para logotipo oficial
        </span>
      )}
    </span>
  );
}
