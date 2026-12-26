import { useId } from 'react';
import { useAuthStore } from '../store/authStore';

export type SidebarIconStyle = 'minimal' | 'filled' | 'badges' | 'stickers';

export type SidebarStickerKey =
  | 'home'
  | 'analytics'
  | 'bi_builder'
  | 'pos'
  | 'inventory'
  | 'products'
  | 'search'
  | 'categories'
  | 'brands'
  | 'management'
  | 'purchases'
  | 'customers'
  | 'quotes'
  | 'suppliers'
  | 'returns'
  | 'payments'
  | 'fiscal'
  | 'map'
  | 'accounting'
  | 'branches'
  | 'more'
  | 'superadmin'
  | 'plan'
  | 'sessions'
  | 'settings'
  | 'plans'
  | 'security'
  | 'audit'
  | 'fintech'
  | 'system'
  | 'ai';

/**
 * Iconos 3D ejecutivos estilo Layered Glass (Stripe / Apple VisionOS / Raycast):
 * Cada icono combina una capa trasera con degradado cromático profundo + una capa frontal
 * de vidrio esmerilado con borde especular fino (0.85px) y detalles geométricos precisos.
 * Cero estética emoji: 100% software SaaS de alto nivel.
 */
function Sticker3DSvg({
  stickerKey,
  size,
  fallbackColor,
}: {
  stickerKey?: SidebarStickerKey;
  size: number;
  fallbackColor: string;
}) {
  const uid = useId().replace(/:/g, '');
  const g1 = `${uid}a`;
  const g2 = `${uid}b`;
  const glass = `${uid}gl`;
  const rim = `${uid}rm`;

  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    className:
      'shrink-0 drop-shadow-[0_3px_6px_rgba(0,0,0,0.42)] transition-transform duration-200 group-hover:scale-105',
  };

  const sharedGlassDefs = (
    <>
      <linearGradient id={glass} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
        <stop stopColor="white" stopOpacity="0.46" />
        <stop offset="0.52" stopColor="white" stopOpacity="0.18" />
        <stop offset="1" stopColor="white" stopOpacity="0.06" />
      </linearGradient>
      <linearGradient id={rim} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
        <stop stopColor="white" stopOpacity="0.72" />
        <stop offset="0.5" stopColor="white" stopOpacity="0.22" />
        <stop offset="1" stopColor="white" stopOpacity="0.08" />
      </linearGradient>
    </>
  );

  switch (stickerKey) {
    case 'home':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
          </defs>
          {/* Back architectural prism */}
          <path
            d="M15.1 4.2C15.6 3.8 16.4 3.8 16.9 4.2L27.5 12.9C28.2 13.5 28.5 14.3 28.5 15.2V24.5C28.5 26.4 27 28 25 28H11C9 28 7.5 26.4 7.5 24.5V15.2L15.1 4.2Z"
            fill={`url(#${g1})`}
          />
          {/* Front frosted glass house card */}
          <path
            d="M13.2 7.2C13.8 6.7 14.6 6.7 15.2 7.2L24.2 14.6C24.7 15 25 15.6 25 16.3V24.5C25 26.4 23.4 28 21.5 28H7C5.1 28 3.5 26.4 3.5 24.5V16.3C3.5 15.6 3.8 15 4.3 14.6L13.2 7.2Z"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="11.2" y="18.2" width="6.2" height="9.4" rx="2.2" fill="white" fillOpacity="0.88" />
        </svg>
      );

    case 'analytics':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="6" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34D399" />
              <stop offset="1" stopColor="#047857" />
            </linearGradient>
            <linearGradient id={g2} x1="4" y1="12" x2="22" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2DD4BF" />
              <stop offset="1" stopColor="#0F766E" />
            </linearGradient>
          </defs>
          {/* Back elevated emerald tile */}
          <rect x="9" y="4" width="19" height="20" rx="5.5" fill={`url(#${g1})`} />
          {/* Front frosted glass analytics frame */}
          <rect
            x="4"
            y="8.5"
            width="21"
            height="19.5"
            rx="5.5"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="8" y="19.2" width="3.2" height="5.4" rx="1.4" fill="white" fillOpacity="0.88" />
          <rect x="13" y="15.4" width="3.2" height="9.2" rx="1.4" fill="white" fillOpacity="0.94" />
          <rect x="18" y="11.8" width="3.2" height="12.8" rx="1.4" fill={`url(#${g2})`} stroke="white" strokeOpacity="0.55" strokeWidth="0.6" />
        </svg>
      );

    case 'bi_builder':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="14" x2="28" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor="#818CF8" />
              <stop offset="1" stopColor="#4F46E5" />
            </linearGradient>
            <linearGradient id={g2} x1="4" y1="4" x2="28" y2="18" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C084FC" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          {/* Bottom isometric solid plate */}
          <path d="M16 17.6L27.5 22.8L16 28L4.5 22.8L16 17.6Z" fill={`url(#${g1})`} />
          {/* Middle bright violet plate */}
          <path d="M16 11.2L27.5 16.4L16 21.6L4.5 16.4L16 11.2Z" fill={`url(#${g2})`} fillOpacity="0.92" />
          {/* Top frosted glass prism */}
          <path
            d="M16 4.5L27.5 9.8L16 15.1L4.5 9.8L16 4.5Z"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
        </svg>
      );

    case 'pos':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="5" y1="4" x2="28" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB923C" />
              <stop offset="1" stopColor="#C2410C" />
            </linearGradient>
          </defs>
          {/* Back terminal base */}
          <rect x="8.5" y="4" width="19.5" height="19.5" rx="5.5" fill={`url(#${g1})`} />
          {/* Front glass card */}
          <rect
            x="4"
            y="8.5"
            width="21"
            height="19.5"
            rx="5.5"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          {/* Minimalist precision shopping/checkout mark */}
          <path
            d="M8.2 13.8H10.6L12.3 20.4H19.4L21 15.2H11.6"
            stroke="white"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="13.2" cy="23.4" r="1.4" fill="white" />
          <circle cx="18.6" cy="23.4" r="1.4" fill="white" />
        </svg>
      );

    case 'inventory':
    case 'products':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#60A5FA" />
              <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id={g2} x1="16" y1="10" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          {/* Isometric sapphire 3D cube with frosted glass top & front facet */}
          <path d="M16 4L27 10.2V21.8L16 28L5 21.8V10.2L16 4Z" fill={`url(#${g1})`} />
          <path d="M16 16L27 10.2V21.8L16 28V16Z" fill={`url(#${g2})`} />
          <path
            d="M16 4L27 10.2L16 16.2L5 10.2L16 4Z"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.9"
          />
          <path d="M16 16.2V28" stroke="white" strokeOpacity="0.42" strokeWidth="0.95" />
          <path d="M10.8 7.2L21.2 13.1" stroke="white" strokeOpacity="0.72" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'search':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="5" y1="5" x2="27" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#22D3EE" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <path d="M21 21L27.2 27.2" stroke={`url(#${g1})`} strokeWidth="4.2" strokeLinecap="round" />
          <circle cx="15.5" cy="14.5" r="9.5" fill={`url(#${g1})`} />
          <circle
            cx="13.5"
            cy="13.5"
            r="8.8"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="1.05"
          />
          <path d="M9.6 10.8C10.5 9.6 12 8.9 13.5 8.9" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeOpacity="0.88" />
        </svg>
      );

    case 'categories':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="5" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
          </defs>
          {/* Back amber folder tab */}
          <path
            d="M4.5 9.2C4.5 7.4 5.9 6 7.7 6H13.4L15.8 8.8H24.3C26.1 8.8 27.5 10.2 27.5 12V22.8C27.5 24.6 26.1 26 24.3 26H7.7C5.9 26 4.5 24.6 4.5 22.8V9.2Z"
            fill={`url(#${g1})`}
          />
          {/* Front frosted glass folder panel */}
          <rect
            x="4.5"
            y="12"
            width="23"
            height="14.8"
            rx="4"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="8.8" y="17.8" width="9.5" height="2.2" rx="1.1" fill="white" fillOpacity="0.88" />
        </svg>
      );

    case 'brands':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F472B6" />
              <stop offset="1" stopColor="#BE185D" />
            </linearGradient>
          </defs>
          {/* Back diamond/tag layer */}
          <path
            d="M8.5 5H17.2C18 5 18.8 5.3 19.3 5.9L27.4 14C28.6 15.2 28.6 17.1 27.4 18.2L20.2 25.4C19.1 26.6 17.2 26.6 16 25.4L7.9 17.3C7.3 16.8 7 16 7 15.2V6.5C7 5.7 7.7 5 8.5 5Z"
            fill={`url(#${g1})`}
          />
          {/* Front frosted tag */}
          <path
            d="M6.2 7.5H14.5C15.3 7.5 16.1 7.8 16.6 8.4L24.4 16.2C25.5 17.3 25.5 19.1 24.4 20.2L17.8 26.8C16.7 27.9 14.9 27.9 13.8 26.8L6 19C5.4 18.5 5.1 17.7 5.1 16.9V8.6C5.1 8 5.6 7.5 6.2 7.5Z"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <circle cx="10.4" cy="12.8" r="2" fill="white" fillOpacity="0.92" />
        </svg>
      );

    case 'management':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="6" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F59E0B" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <path d="M11.8 9.5V7.6C11.8 6.4 12.7 5.5 13.9 5.5H18.1C19.3 5.5 20.2 6.4 20.2 7.6V9.5" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="6" y="8.8" width="22" height="17" rx="4.8" fill={`url(#${g1})`} />
          <rect
            x="4"
            y="11"
            width="21.5"
            height="16"
            rx="4.8"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="11.5" y="17.2" width="6.5" height="2.4" rx="1.2" fill="white" fillOpacity="0.92" />
        </svg>
      );

    case 'purchases':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="5" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB7185" />
              <stop offset="1" stopColor="#BE123C" />
            </linearGradient>
          </defs>
          <rect x="8.5" y="4.5" width="19.5" height="19" rx="5.2" fill={`url(#${g1})`} />
          <rect
            x="4"
            y="8.5"
            width="21"
            height="19"
            rx="5.2"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <path d="M9 17.2H20M15.6 13.2L19.8 17.2L15.6 21.2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'customers':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="6" y1="4" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34D399" />
              <stop offset="1" stopColor="#047857" />
            </linearGradient>
          </defs>
          {/* Back profile silhouette */}
          <circle cx="20.8" cy="10.2" r="4.2" fill={`url(#${g1})`} />
          <path d="M14.5 24.5C14.5 20.5 17.3 17.8 20.8 17.8C24.3 17.8 27.2 20.5 27.2 24.5C27.2 25.6 26.3 26.5 25.2 26.5H16.5C15.4 26.5 14.5 25.6 14.5 24.5Z" fill={`url(#${g1})`} />
          {/* Front frosted glass profile */}
          <circle cx="12.6" cy="11.2" r="4.6" fill={`url(#${glass})`} stroke={`url(#${rim})`} strokeWidth="0.95" />
          <path
            d="M4.5 25.5C4.5 21 8.1 18.2 12.6 18.2C17.1 18.2 20.7 21 20.7 25.5C20.7 26.7 19.7 27.6 18.5 27.6H6.7C5.5 27.6 4.5 26.7 4.5 25.5Z"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
        </svg>
      );

    case 'quotes':
    case 'fiscal':
    case 'accounting': {
      const c1 = stickerKey === 'fiscal' ? '#4ADE80' : stickerKey === 'accounting' ? '#C084FC' : '#818CF8';
      const c2 = stickerKey === 'fiscal' ? '#15803D' : stickerKey === 'accounting' ? '#7E22CE' : '#4338CA';
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="7" y1="3" x2="27" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor={c1} />
              <stop offset="1" stopColor={c2} />
            </linearGradient>
          </defs>
          {/* Back sheet */}
          <rect x="9.5" y="3.5" width="17" height="22" rx="4.2" fill={`url(#${g1})`} />
          {/* Front frosted document card */}
          <rect
            x="5.5"
            y="6.8"
            width="17.5"
            height="21.7"
            rx="4.2"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="9" y="12.2" width="10.5" height="2" rx="1" fill="white" fillOpacity="0.92" />
          <rect x="9" y="16.5" width="8.2" height="2" rx="1" fill="white" fillOpacity="0.72" />
          <rect x="9" y="20.8" width="5.5" height="2" rx="1" fill="white" fillOpacity="0.55" />
        </svg>
      );
    }

    case 'suppliers':
    case 'branches': {
      const c1 = stickerKey === 'branches' ? '#2DD4BF' : '#FBBF24';
      const c2 = stickerKey === 'branches' ? '#0F766E' : '#C2410C';
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="6" y1="4" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor={c1} />
              <stop offset="1" stopColor={c2} />
            </linearGradient>
          </defs>
          {/* Back architectural hub block */}
          <rect x="9" y="4.5" width="18.5" height="21" rx="5" fill={`url(#${g1})`} />
          {/* Front glass storefront tile */}
          <rect
            x="4.5"
            y="8.5"
            width="19.5"
            height="19"
            rx="5"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="8.5" y="13" width="11.5" height="2.4" rx="1.2" fill="white" fillOpacity="0.9" />
          <rect x="8.5" y="17.8" width="4.8" height="6.2" rx="1.5" fill="white" fillOpacity="0.78" />
          <rect x="15.2" y="17.8" width="4.8" height="3.8" rx="1.4" fill="white" fillOpacity="0.55" />
        </svg>
      );
    }

    case 'returns':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F87171" />
              <stop offset="1" stopColor="#B91C1C" />
            </linearGradient>
          </defs>
          <rect x="8.5" y="4.5" width="19" height="19" rx="5.5" fill={`url(#${g1})`} />
          <rect
            x="4.5"
            y="8.5"
            width="20"
            height="19"
            rx="5.5"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <path d="M12.5 14L9 17.2L12.5 20.4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.8 17.2H17.2C19.1 17.2 20.5 18.5 20.5 20.2C20.5 21.8 19.1 23 17.2 23H14.2" stroke="white" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'payments':
    case 'fintech':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="5" x2="28" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2DD4BF" />
              <stop offset="1" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          {/* Back angled metallic card */}
          <rect x="7.5" y="5.5" width="21" height="14.5" rx="3.8" fill={`url(#${g1})`} />
          {/* Front frosted glass payment card */}
          <rect
            x="3.5"
            y="10.5"
            width="22"
            height="15.5"
            rx="4"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="7" y="15.2" width="5.2" height="3.6" rx="1" fill="white" fillOpacity="0.9" />
          <rect x="7" y="21.2" width="10" height="1.8" rx="0.9" fill="white" fillOpacity="0.58" />
        </svg>
      );

    case 'map':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="6" y1="3" x2="26" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB7185" />
              <stop offset="1" stopColor="#BE123C" />
            </linearGradient>
          </defs>
          {/* Back glass map card */}
          <rect x="4" y="13" width="24" height="14.5" rx="4.5" fill={`url(#${glass})`} stroke={`url(#${rim})`} strokeWidth="0.9" />
          {/* Floating precision 3D pin */}
          <path
            d="M16 3.5C11.7 3.5 8.3 6.9 8.3 11.2C8.3 16.5 14.8 22.1 15.5 22.7C15.8 23 16.2 23 16.5 22.7C17.2 22.1 23.7 16.5 23.7 11.2C23.7 6.9 20.3 3.5 16 3.5Z"
            fill={`url(#${g1})`}
          />
          <circle cx="16" cy="11.2" r="3" fill="white" fillOpacity="0.94" />
        </svg>
      );

    case 'superadmin':
    case 'security':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="6" y1="3" x2="26" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB7185" />
              <stop offset="1" stopColor="#9F1239" />
            </linearGradient>
          </defs>
          <path d="M17.5 3.5L27 7.6V14.8C27 21 22.8 25.8 17.5 27.8C12.2 25.8 8 21 8 14.8V7.6L17.5 3.5Z" fill={`url(#${g1})`} />
          <path
            d="M14.5 6L23.5 9.8V16.4C23.5 22.2 19.6 26.7 14.5 28.6C9.4 26.7 5.5 22.2 5.5 16.4V9.8L14.5 6Z"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <path d="M11.2 17.2L13.5 19.5L18.2 14.6" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'plan':
    case 'plans':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="5" y1="4" x2="27" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A78BFA" />
              <stop offset="1" stopColor="#5B21B6" />
            </linearGradient>
          </defs>
          <rect x="8.5" y="4.5" width="19.5" height="19.5" rx="5.5" fill={`url(#${g1})`} />
          <rect
            x="4"
            y="8.5"
            width="21"
            height="19.5"
            rx="5.5"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <path d="M8.5 15H20.5M8.5 21H20.5" stroke="white" strokeOpacity="0.6" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="12.5" cy="15" r="2.2" fill="white" />
          <circle cx="17" cy="21" r="2.2" fill="white" />
        </svg>
      );

    case 'sessions':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="5" x2="24" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#0369A1" />
            </linearGradient>
          </defs>
          <rect x="3.5" y="6" width="19.5" height="14" rx="3.8" fill={`url(#${g1})`} />
          <rect x="9.5" y="21.5" width="7.5" height="2.2" rx="1.1" fill="#38BDF8" fillOpacity="0.7" />
          <rect
            x="17.5"
            y="12"
            width="11"
            height="15.5"
            rx="3.2"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <rect x="21" y="24" width="4" height="1.4" rx="0.7" fill="white" fillOpacity="0.88" />
        </svg>
      );

    case 'settings':
    case 'system':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="5" y1="4" x2="27" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <circle cx="18" cy="14" r="9.5" fill={`url(#${g1})`} />
          <circle
            cx="14.2"
            cy="17.5"
            r="9.8"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <circle cx="14.2" cy="17.5" r="3.4" fill="white" fillOpacity="0.92" />
        </svg>
      );

    case 'ai':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C084FC" />
              <stop offset="0.55" stopColor="#6366F1" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <rect x="5" y="5" width="22" height="22" rx="7" fill={`url(#${g1})`} />
          <path
            d="M16 7.5L18.4 13.6L24.5 16L18.4 18.4L16 24.5L13.6 18.4L7.5 16L13.6 13.6L16 7.5Z"
            fill="white"
            fillOpacity="0.94"
          />
        </svg>
      );

    case 'audit':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB7185" />
              <stop offset="1" stopColor="#BE123C" />
            </linearGradient>
          </defs>
          <rect x="8.5" y="4.5" width="19" height="19" rx="5.5" fill={`url(#${g1})`} />
          <rect
            x="4.5"
            y="8.5"
            width="20"
            height="19"
            rx="5.5"
            fill={`url(#${glass})`}
            stroke={`url(#${rim})`}
            strokeWidth="0.95"
          />
          <path d="M8 18H11.2L13.2 13.8L16 21.6L18 18H21" stroke="white" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'more':
      return (
        <svg {...common}>
          <defs>
            {sharedGlassDefs}
            <linearGradient id={g1} x1="4" y1="8" x2="28" y2="24" gradientUnits="userSpaceOnUse">
              <stop stopColor="#94A3B8" />
              <stop offset="1" stopColor="#334155" />
            </linearGradient>
          </defs>
          <rect x="4" y="9" width="24" height="14" rx="7" fill={`url(#${glass})`} stroke={`url(#${rim})`} strokeWidth="0.95" />
          <circle cx="10.2" cy="16" r="2" fill="white" fillOpacity="0.9" />
          <circle cx="16" cy="16" r="2" fill="white" fillOpacity="0.9" />
          <circle cx="21.8" cy="16" r="2" fill="white" fillOpacity="0.9" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <defs>{sharedGlassDefs}</defs>
          <rect x="8" y="4.5" width="19" height="19" rx="5.5" fill={fallbackColor} />
          <rect x="4.5" y="8.5" width="19.5" height="19" rx="5.5" fill={`url(#${glass})`} stroke={`url(#${rim})`} strokeWidth="0.95" />
        </svg>
      );
  }
}

export function SidebarIconGraphic({
  icon: Icon,
  iconColor,
  stickerKey,
  primaryColor,
  active = false,
  compact = false,
  styleOverride,
}: {
  icon: any;
  iconColor?: string;
  stickerKey?: SidebarStickerKey;
  primaryColor: string;
  active?: boolean;
  compact?: boolean;
  styleOverride?: SidebarIconStyle;
}) {
  const savedStyle = useAuthStore(
    (s) => s.user?.tenant_config?.branding?.sidebar_icon_style as SidebarIconStyle | undefined
  );
  const mode: SidebarIconStyle = styleOverride || savedStyle || 'filled';
  const color = iconColor || primaryColor;

  if (mode === 'minimal') {
    return (
      <Icon
        size={compact ? 18 : 20}
        strokeWidth={active ? 2.15 : 1.75}
        className={`shrink-0 transition-colors ${
          active ? 'text-white' : 'text-slate-300/85 group-hover:text-white'
        }`}
      />
    );
  }

  if (mode === 'badges') {
    const boxSize = compact ? 22 : 24;
    const innerSize = compact ? 12.5 : 13.5;
    return (
      <span
        className="inline-flex items-center justify-center rounded-[7px] shrink-0 transition-transform duration-150 group-hover:scale-105"
        style={{
          width: boxSize,
          height: boxSize,
          background: `linear-gradient(150deg, color-mix(in srgb, ${color} 88%, white 20%) 0%, color-mix(in srgb, ${color} 82%, #020617 28%) 100%)`,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.38), 0 2px 6px rgba(0,0,0,0.35)',
        }}
      >
        <Icon size={innerSize} strokeWidth={2.25} className="text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.28)]" />
      </span>
    );
  }

  if (mode === 'stickers') {
    const stickerSize = compact ? 22 : 24;
    return <Sticker3DSvg stickerKey={stickerKey} size={stickerSize} fallbackColor={color} />;
  }

  // Default: 'filled' (duotone colored icon)
  return (
    <Icon
      size={compact ? 18 : 20}
      strokeWidth={active ? 2.2 : 1.95}
      style={iconColor ? { color: iconColor } : undefined}
      className={`yt-sidebar-icon shrink-0 ${
        iconColor ? '' : active ? 'text-white' : 'text-slate-200/85 group-hover:text-white'
      }`}
    />
  );
}
