import { useState } from 'react';
import { Camera } from 'lucide-react';

interface OptimizedPhotoProps {
  webpUrl: string;
  jpgUrl?: string;
  alt: string;
  className?: string;
  objectPosition?: string;
  priority?: boolean;
}

export function OptimizedPhoto({
  webpUrl,
  jpgUrl,
  alt,
  className = 'w-full h-full object-cover',
  objectPosition = 'center center',
  priority = false,
}: OptimizedPhotoProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-[#171B20] flex flex-col items-center justify-center gap-2 p-4 text-center text-xs text-[#9BA3AE]">
        <Camera className="w-6 h-6 text-[#FF6B24]" />
        <span>{alt}</span>
      </div>
    );
  }

  return (
    <picture className="block w-full h-full">
      <source srcSet={webpUrl} type="image/webp" />
      <img
        src={jpgUrl || webpUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        onError={() => setFailed(true)}
        style={{ objectPosition }}
        className={className}
      />
    </picture>
  );
}
