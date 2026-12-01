import { useState } from 'react';
import { sanitizeExternalUrl } from '../services/validation';

interface BrandMarkProps {
  officialLogoUrl?: string;
  compact?: boolean;
  showSlotHint?: boolean;
}

const OFFICIAL_LOGO_WEBP = '/assets/attitude/logo-attitude-oficial.webp';
const OFFICIAL_LOGO_PNG = '/assets/attitude/logo-attitude-oficial.png';

/**
 * Logomarca oficial da Attitude Automotive Center, com suporte a
 * substituição opcional caso outra imagem seja configurada no painel.
 */
export function BrandMark({
  officialLogoUrl,
  compact = false,
}: BrandMarkProps) {
  const [customImgFailed, setCustomImgFailed] = useState(false);
  const safeCustomLogoUrl = officialLogoUrl
    ? sanitizeExternalUrl(officialLogoUrl)
    : null;

  const sizeClass = compact
    ? 'h-8 sm:h-9 md:h-7 lg:h-9 xl:h-10 w-auto max-w-full object-contain'
    : 'h-11 sm:h-12 w-auto max-w-full object-contain';

  if (safeCustomLogoUrl && !customImgFailed) {
    return (
      <span className="inline-flex items-center whitespace-nowrap shrink-0 print:bg-[#0A0C0F] print:px-3 print:py-1.5 print:rounded-md">
        <img
          src={safeCustomLogoUrl}
          alt="Attitude Automotive Center"
          referrerPolicy="no-referrer"
          onError={() => setCustomImgFailed(true)}
          className={sizeClass}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center whitespace-nowrap shrink-0 print:bg-[#0A0C0F] print:px-3 print:py-1.5 print:rounded-md">
      <picture className="inline-flex items-center">
        <source srcSet={OFFICIAL_LOGO_WEBP} type="image/webp" />
        <img
          src={OFFICIAL_LOGO_PNG}
          alt="Attitude Automotive Center"
          width={1256}
          height={245}
          decoding="async"
          className={sizeClass}
        />
      </picture>
    </span>
  );
}
