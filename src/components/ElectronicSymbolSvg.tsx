import type { ComponentId } from "../data/electronicsData";

interface ElectronicSymbolSvgProps {
  componentId: ComponentId;
  className?: string;
  showLabels?: boolean;
}

export function ElectronicSymbolSvg({
  componentId,
  className = "w-full h-36",
  showLabels = true,
}: ElectronicSymbolSvgProps) {
  switch (componentId) {
    case "suis":
      return (
        <svg viewBox="0 0 240 110" className={className} role="img" aria-label="Simbol piawai Suis">
          <line x1="20" y1="62" x2="82" y2="62" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="86" cy="62" r="6" fill="#090D16" stroke="#38BDF8" strokeWidth="3.5" />
          <line x1="91" y1="58" x2="150" y2="30" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="154" cy="62" r="6" fill="#090D16" stroke="#38BDF8" strokeWidth="3.5" />
          <line x1="160" y1="62" x2="220" y2="62" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          {showLabels && (
            <>
              <text x="120" y="96" textAnchor="middle" fill="#94A3B8" fontSize="12" fontFamily="JetBrains Mono, monospace">
                SUIS (SPST)
              </text>
            </>
          )}
        </svg>
      );

    case "perintang":
      return (
        <svg viewBox="0 0 240 110" className={className} role="img" aria-label="Simbol piawai Perintang">
          <line x1="20" y1="52" x2="62" y2="52" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <polyline
            points="62,52 72,34 88,70 104,34 120,70 136,34 152,70 168,34 178,52"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <line x1="178" y1="52" x2="220" y2="52" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          {showLabels && (
            <text x="120" y="96" textAnchor="middle" fill="#94A3B8" fontSize="12" fontFamily="JetBrains Mono, monospace">
              PERINTANG (R · Ω)
            </text>
          )}
        </svg>
      );

    case "diod":
      return (
        <svg viewBox="0 0 240 110" className={className} role="img" aria-label="Simbol piawai Diod">
          <line x1="20" y1="52" x2="92" y2="52" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="92,30 92,74 142,52" fill="#F59E0B" fillOpacity="0.22" stroke="#F59E0B" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="145" y1="28" x2="145" y2="76" stroke="#F8FAFC" strokeWidth="4" strokeLinecap="round" />
          <line x1="145" y1="52" x2="220" y2="52" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          {showLabels && (
            <>
              <text x="72" y="34" textAnchor="middle" fill="#38BDF8" fontSize="12" fontFamily="JetBrains Mono, monospace">
                A (+)
              </text>
              <text x="168" y="34" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontFamily="JetBrains Mono, monospace">
                K (−)
              </text>
              <text x="120" y="98" textAnchor="middle" fill="#94A3B8" fontSize="12" fontFamily="JetBrains Mono, monospace">
                DIOD (ARUS SEHALA)
              </text>
            </>
          )}
        </svg>
      );

    case "transistor":
      return (
        <svg viewBox="0 0 240 120" className={className} role="img" aria-label="Simbol piawai Transistor NPN">
          <circle cx="122" cy="56" r="34" fill="none" stroke="#334155" strokeWidth="2.5" />
          <line x1="36" y1="56" x2="108" y2="56" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="108" y1="36" x2="108" y2="76" stroke="#F8FAFC" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="108" y1="45" x2="148" y2="20" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="148" y1="20" x2="148" y2="8" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="108" y1="67" x2="148" y2="92" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
          <polygon points="145,90 132,88 139,78" fill="#F59E0B" />
          <line x1="148" y1="92" x2="148" y2="106" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          {showLabels && (
            <>
              <text x="26" y="51" fill="#38BDF8" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                B
              </text>
              <text x="158" y="20" fill="#F59E0B" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                C
              </text>
              <text x="158" y="102" fill="#F59E0B" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                E
              </text>
              <text x="195" y="60" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono, monospace">
                NPN
              </text>
            </>
          )}
        </svg>
      );

    case "pemuat":
      return (
        <svg viewBox="0 0 240 110" className={className} role="img" aria-label="Simbol piawai Pemuat">
          <line x1="20" y1="52" x2="106" y2="52" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="106" y1="26" x2="106" y2="78" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <path d="M 136 26 Q 124 52 136 78" fill="none" stroke="#F8FAFC" strokeWidth="4" strokeLinecap="round" />
          <line x1="130" y1="52" x2="220" y2="52" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          {showLabels && (
            <>
              <text x="90" y="34" textAnchor="middle" fill="#F59E0B" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                +
              </text>
              <text x="150" y="34" textAnchor="middle" fill="#94A3B8" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                −
              </text>
              <text x="120" y="98" textAnchor="middle" fill="#94A3B8" fontSize="12" fontFamily="JetBrains Mono, monospace">
                PEMUAT BERKUTUB (C)
              </text>
            </>
          )}
        </svg>
      );

    case "pembaz":
      return (
        <svg viewBox="0 0 240 115" className={className} role="img" aria-label="Simbol piawai Pembaz">
          <line x1="34" y1="78" x2="96" y2="78" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="96" y1="58" x2="96" y2="78" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="144" y1="58" x2="144" y2="78" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="144" y1="78" x2="206" y2="78" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M 74 58 L 166 58 L 166 36 A 46 22 0 0 0 74 36 Z"
            fill="#10B981"
            fillOpacity="0.18"
            stroke="#10B981"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {showLabels && (
            <>
              <text x="76" y="74" fill="#10B981" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                +
              </text>
              <text x="158" y="74" fill="#94A3B8" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                −
              </text>
              <text x="120" y="102" textAnchor="middle" fill="#94A3B8" fontSize="12" fontFamily="JetBrains Mono, monospace">
                PEMBAZ (BUZZER)
              </text>
            </>
          )}
        </svg>
      );
  }
}
