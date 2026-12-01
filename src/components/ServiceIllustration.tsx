interface ServiceIllustrationProps {
  type: 'mecanica' | 'suspensao' | 'preventiva' | 'pecas';
}

/**
 * Ilustrações técnicas vetoriais de precisão para categorias complementares de serviço.
 */
export function ServiceIllustration({ type }: ServiceIllustrationProps) {
  return (
    <div className="relative w-full h-full bg-[#11151A] flex items-center justify-center overflow-hidden select-none">
      {/* Subtle architectural grid */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, #343B43 1px, transparent 1px), linear-gradient(to bottom, #343B43 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(255, 107, 36, 0.12), transparent 65%)',
        }}
      />

      {type === 'mecanica' && (
        <svg
          viewBox="0 0 240 160"
          className="relative z-10 w-44 h-32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="96" cy="82" r="34" stroke="#F5F6F7" strokeWidth="2.2" />
          <circle cx="96" cy="82" r="14" stroke="#FF6B24" strokeWidth="2.2" />
          <circle cx="96" cy="82" r="4" fill="#FF6B24" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="96"
              y1="42"
              x2="96"
              y2="51"
              stroke="#9BA3AE"
              strokeWidth="4"
              strokeLinecap="round"
              transform={`rotate(${deg} 96 82)`}
            />
          ))}
          <circle cx="154" cy="64" r="22" stroke="#9BA3AE" strokeWidth="2" />
          <circle cx="154" cy="64" r="8" stroke="#F5F6F7" strokeWidth="1.8" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line
              key={deg}
              x1="154"
              y1="38"
              x2="154"
              y2="44"
              stroke="#9BA3AE"
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${deg} 154 64)`}
            />
          ))}
          <path d="M52 128H188" stroke="#343B43" strokeWidth="1.5" />
        </svg>
      )}

      {type === 'suspensao' && (
        <svg
          viewBox="0 0 240 160"
          className="relative z-10 w-44 h-32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="108" y="20" width="24" height="12" rx="2" stroke="#F5F6F7" strokeWidth="2" />
          <line x1="120" y1="32" x2="120" y2="128" stroke="#9BA3AE" strokeWidth="3" />
          <path
            d="M96 44L144 54L96 64L144 74L96 84L144 94L96 104L144 114"
            stroke="#FF6B24"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="102" y="114" width="36" height="14" rx="2" fill="#171B20" stroke="#F5F6F7" strokeWidth="2" />
          <circle cx="120" cy="136" r="7" stroke="#F5F6F7" strokeWidth="2" />
          <line x1="66" y1="136" x2="174" y2="136" stroke="#343B43" strokeWidth="1.5" />
        </svg>
      )}

      {type === 'preventiva' && (
        <svg
          viewBox="0 0 240 160"
          className="relative z-10 w-44 h-32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="52" y="34" width="136" height="92" rx="6" stroke="#343B43" strokeWidth="2" fill="#171B20" />
          <path d="M72 62H144" stroke="#F5F6F7" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M72 82H132" stroke="#9BA3AE" strokeWidth="2" strokeLinecap="round" />
          <path d="M72 102H120" stroke="#9BA3AE" strokeWidth="2" strokeLinecap="round" />
          <circle cx="162" cy="82" r="16" stroke="#FF6B24" strokeWidth="2.2" />
          <path
            d="M155 82L160 87L170 76"
            stroke="#FF6B24"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {type === 'pecas' && (
        <svg
          viewBox="0 0 240 160"
          className="relative z-10 w-44 h-32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <polygon
            points="120,24 172,54 172,110 120,140 68,110 68,54"
            stroke="#F5F6F7"
            strokeWidth="2"
            fill="#171B20"
          />
          <polyline points="68,54 120,84 172,54" stroke="#343B43" strokeWidth="2" />
          <line x1="120" y1="84" x2="120" y2="140" stroke="#343B43" strokeWidth="2" />
          <circle cx="120" cy="54" r="12" stroke="#FF6B24" strokeWidth="2.2" />
          <circle cx="120" cy="54" r="4" fill="#FF6B24" />
        </svg>
      )}
    </div>
  );
}
