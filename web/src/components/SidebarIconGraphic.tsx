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
 * Ilustraciones vectoriales 3D estilo Sticker (Fluent 3D / Apple Glossy)
 * con gradientes multicolor, profundidad y reflejos especulares nítidos a 22–24px.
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
  const g3 = `${uid}c`;

  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    className: 'shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover:scale-105',
  };

  switch (stickerKey) {
    case 'home':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="6" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7DD3FC" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id={g2} x1="4" y1="4" x2="28" y2="17" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F97316" />
              <stop offset="1" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id={g3} x1="13" y1="18" x2="19" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FEF08A" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect x="6" y="13" width="20" height="15" rx="4" fill={`url(#${g1})`} />
          <path d="M3.5 14.5L14.3 5.2C15.3 4.35 16.7 4.35 17.7 5.2L28.5 14.5C29.4 15.25 28.85 16.7 27.65 16.7H4.35C3.15 16.7 2.6 15.25 3.5 14.5Z" fill={`url(#${g2})`} />
          <rect x="12.5" y="18.5" width="7" height="9.5" rx="2.2" fill={`url(#${g3})`} />
          <circle cx="17.5" cy="23.2" r="0.9" fill="#92400E" />
        </svg>
      );

    case 'analytics':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1E293B" />
              <stop offset="1" stopColor="#0F172A" />
            </linearGradient>
            <linearGradient id={g2} x1="6" y1="16" x2="12" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id={g3} x1="20" y1="7" x2="26" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6EE7B7" />
              <stop offset="1" stopColor="#059669" />
            </linearGradient>
          </defs>
          <rect x="3" y="4" width="26" height="24" rx="6" fill={`url(#${g1})`} stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          <rect x="7" y="17" width="4.5" height="7.5" rx="2" fill={`url(#${g2})`} />
          <rect x="13.75" y="13" width="4.5" height="11.5" rx="2" fill="#FBBF24" />
          <rect x="20.5" y="8.5" width="4.5" height="16" rx="2" fill={`url(#${g3})`} />
        </svg>
      );

    case 'bi_builder':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="6" x2="28" y2="16" gradientUnits="userSpaceOnUse">
              <stop stopColor="#C4B5FD" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient id={g2} x1="4" y1="13" x2="28" y2="23" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id={g3} x1="4" y1="19" x2="28" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F472B6" />
              <stop offset="1" stopColor="#DB2777" />
            </linearGradient>
          </defs>
          <path d="M16 18.5L28 23.2L16 28L4 23.2L16 18.5Z" fill={`url(#${g3})`} />
          <path d="M16 12L28 16.7L16 21.5L4 16.7L16 12Z" fill={`url(#${g2})`} />
          <path d="M16 4.5L28 9.5L16 14.5L4 9.5L16 4.5Z" fill={`url(#${g1})`} />
        </svg>
      );

    case 'pos':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="6" y1="8" x2="28" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDBA74" />
              <stop offset="1" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id={g2} x1="4" y1="6" x2="12" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E2E8F0" />
              <stop offset="1" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <path d="M4 7H8.2L11.4 20.5H24.2L27.5 11H10.2" stroke={`url(#${g2})`} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.6 10.5H27.2C28 10.5 28.5 11.3 28.2 12L25.2 19.6C24.9 20.4 24.1 20.9 23.2 20.9H11.6L9.6 10.5Z" fill={`url(#${g1})`} />
          <circle cx="12.5" cy="25.5" r="2.6" fill="#38BDF8" />
          <circle cx="22.8" cy="25.5" r="2.6" fill="#38BDF8" />
          <circle cx="12.5" cy="25.5" r="1" fill="#E0F2FE" />
          <circle cx="22.8" cy="25.5" r="1" fill="#E0F2FE" />
        </svg>
      );

    case 'inventory':
    case 'products':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="5" y1="4" x2="27" y2="15" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id={g2} x1="5" y1="11" x2="16" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F59E0B" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id={g3} x1="16" y1="11" x2="27" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M16 4L27.5 10.2L16 16.4L4.5 10.2L16 4Z" fill={`url(#${g1})`} />
          <path d="M4.5 10.2L16 16.4V28L4.5 21.8V10.2Z" fill={`url(#${g2})`} />
          <path d="M27.5 10.2L16 16.4V28L27.5 21.8V10.2Z" fill={`url(#${g3})`} />
          <path d="M10.2 7.1L21.7 13.3" stroke="#FEF3C7" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'search':
      return (
        <svg {...common}>
          <defs>
            <radialGradient id={g1} cx="35%" cy="35%" r="65%">
              <stop stopColor="#E0F2FE" />
              <stop offset="0.6" stopColor="#38BDF8" />
              <stop offset="1" stopColor="#0369A1" />
            </radialGradient>
            <linearGradient id={g2} x1="19" y1="19" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F59E0B" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
          </defs>
          <path d="M20.5 20.5L27.5 27.5" stroke={`url(#${g2})`} strokeWidth="4.4" strokeLinecap="round" />
          <circle cx="14" cy="14" r="9.5" fill={`url(#${g1})`} stroke="#7DD3FC" strokeWidth="1.5" />
          <path d="M9.5 11.2C10.5 9.6 12.2 8.7 14 8.7" stroke="white" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
        </svg>
      );

    case 'categories':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="6" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="1" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id={g2} x1="4" y1="11" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M4 9.5C4 7.6 5.6 6 7.5 6H13L15.6 9H24.5C26.4 9 28 10.6 28 12.5V23.5C28 25.4 26.4 27 24.5 27H7.5C5.6 27 4 25.4 4 23.5V9.5Z" fill={`url(#${g1})`} />
          <rect x="4" y="12.5" width="24" height="14.5" rx="3.5" fill={`url(#${g2})`} />
          <rect x="8.5" y="16.5" width="10" height="2.4" rx="1.2" fill="#FEF3C7" opacity="0.85" />
        </svg>
      );

    case 'brands':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F9A8D4" />
              <stop offset="1" stopColor="#DB2777" />
            </linearGradient>
          </defs>
          <path d="M5.5 7.5C5.5 6.1 6.6 5 8 5H15.8C16.5 5 17.2 5.3 17.7 5.8L27.2 15.3C28.3 16.4 28.3 18.1 27.2 19.2L19.2 27.2C18.1 28.3 16.4 28.3 15.3 27.2L5.8 17.7C5.3 17.2 5 16.5 5 15.8V8C5 7.8 5.2 7.5 5.5 7.5Z" fill={`url(#${g1})`} />
          <circle cx="11.2" cy="11.2" r="2.3" fill="#FFF1F2" />
          <path d="M13 19L19 13" stroke="#FBCFE8" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'management':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="10" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id={g2} x1="4" y1="10" x2="28" y2="18" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <path d="M11.5 10V7.8C11.5 6.5 12.5 5.5 13.8 5.5H18.2C19.5 5.5 20.5 6.5 20.5 7.8V10" stroke="#FCD34D" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="4" y="10" width="24" height="17" rx="4" fill={`url(#${g1})`} />
          <path d="M4 13.5C4 11.6 5.6 10 7.5 10H24.5C26.4 10 28 11.6 28 13.5V16.5C28 17.6 27.1 18.5 26 18.5H6C4.9 18.5 4 17.6 4 16.5V13.5Z" fill={`url(#${g2})`} />
          <rect x="13.5" y="16" width="5" height="4.2" rx="1.4" fill="#FEF3C7" />
        </svg>
      );

    case 'purchases':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="3" y1="8" x2="21" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDA4AF" />
              <stop offset="1" stopColor="#E11D48" />
            </linearGradient>
            <linearGradient id={g2} x1="20" y1="12" x2="29" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FBBF24" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <rect x="3" y="8.5" width="17" height="14" rx="3" fill={`url(#${g1})`} />
          <path d="M20 12.5H25.2C26.2 12.5 27.1 13.1 27.5 14L29 17.5V21C29 21.8 28.3 22.5 27.5 22.5H20V12.5Z" fill={`url(#${g2})`} />
          <rect x="21.8" y="14.2" width="4.4" height="3.2" rx="1" fill="#E0F2FE" />
          <circle cx="9.5" cy="24" r="3" fill="#334155" stroke="#CBD5E1" strokeWidth="1.2" />
          <circle cx="23.5" cy="24" r="3" fill="#334155" stroke="#CBD5E1" strokeWidth="1.2" />
        </svg>
      );

    case 'customers':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="8" y1="5" x2="20" y2="17" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6EE7B7" />
              <stop offset="1" stopColor="#059669" />
            </linearGradient>
            <linearGradient id={g2} x1="16" y1="7" x2="28" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#7DD3FC" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <circle cx="22" cy="11.5" r="4" fill={`url(#${g2})`} />
          <path d="M16.5 25.5C16.5 21.8 19 19 22.5 19C26 19 28.5 21.8 28.5 25.5C28.5 26.3 27.8 27 27 27H18C17.2 27 16.5 26.3 16.5 25.5Z" fill={`url(#${g2})`} />
          <circle cx="12.5" cy="10.5" r="5" fill={`url(#${g1})`} />
          <path d="M4 25.8C4 21.2 7.8 17.8 12.5 17.8C17.2 17.8 21 21.2 21 25.8C21 26.7 20.2 27.5 19.2 27.5H5.8C4.8 27.5 4 26.7 4 25.8Z" fill={`url(#${g1})`} />
        </svg>
      );

    case 'quotes':
    case 'fiscal':
    case 'accounting':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="5" y1="3" x2="27" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor={stickerKey === 'fiscal' ? '#86EFAC' : stickerKey === 'accounting' ? '#E9D5FF' : '#C7D2FE'} />
              <stop offset="1" stopColor={stickerKey === 'fiscal' ? '#16A34A' : stickerKey === 'accounting' ? '#9333EA' : '#4F46E5'} />
            </linearGradient>
          </defs>
          <path d="M6.5 5.5C6.5 4.1 7.6 3 9 3H19.5L25.5 9V26.5C25.5 27.9 24.4 29 23 29H9C7.6 29 6.5 27.9 6.5 26.5V5.5Z" fill={`url(#${g1})`} />
          <path d="M19.5 3V7.5C19.5 8.3 20.2 9 21 9H25.5L19.5 3Z" fill="white" opacity="0.55" />
          <rect x="10" y="13" width="12" height="2.4" rx="1.2" fill="white" opacity="0.92" />
          <rect x="10" y="17.8" width="9" height="2.4" rx="1.2" fill="white" opacity="0.8" />
          <rect x="10" y="22.6" width="6.5" height="2.4" rx="1.2" fill="#FEF08A" />
        </svg>
      );

    case 'suppliers':
    case 'branches':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="5" x2="28" y2="14" gradientUnits="userSpaceOnUse">
              <stop stopColor={stickerKey === 'branches' ? '#5EEAD4' : '#FDE047'} />
              <stop offset="1" stopColor={stickerKey === 'branches' ? '#0D9488' : '#EA580C'} />
            </linearGradient>
            <linearGradient id={g2} x1="6" y1="13" x2="26" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F8FAFC" />
              <stop offset="1" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          <rect x="5.5" y="13" width="21" height="14.5" rx="3" fill={`url(#${g2})`} />
          <path d="M4 11.5L6.5 5.5H25.5L28 11.5C28 13.4 26.4 15 24.5 15H7.5C5.6 15 4 13.4 4 11.5Z" fill={`url(#${g1})`} />
          <rect x="12.5" y="19" width="7" height="8.5" rx="1.8" fill={stickerKey === 'branches' ? '#0F766E' : '#D97706'} />
        </svg>
      );

    case 'returns':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="6" x2="28" y2="27" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FCA5A5" />
              <stop offset="1" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <rect x="3.5" y="4" width="25" height="24" rx="7" fill={`url(#${g1})`} />
          <path d="M12.5 11.5L8.2 15.5L12.5 19.5" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9 15.5H19C21.5 15.5 23.2 17.2 23.2 19.4C23.2 21.6 21.5 23 19 23H15.5" stroke="white" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'payments':
    case 'fintech':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="3" y1="6" x2="29" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#5EEAD4" />
              <stop offset="0.55" stopColor="#0D9488" />
              <stop offset="1" stopColor="#0F766E" />
            </linearGradient>
            <linearGradient id={g2} x1="7" y1="16" x2="14" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FEF08A" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <rect x="3" y="6.5" width="26" height="19" rx="4.5" fill={`url(#${g1})`} />
          <rect x="3" y="11" width="26" height="3.6" fill="#042F2E" opacity="0.55" />
          <rect x="7" y="17.2" width="6.5" height="4.6" rx="1.2" fill={`url(#${g2})`} />
          <circle cx="22.8" cy="19.5" r="2.2" fill="#F43F5E" />
          <circle cx="25" cy="19.5" r="2.2" fill="#FBBF24" opacity="0.9" />
        </svg>
      );

    case 'map':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="7" y1="3" x2="25" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FB7185" />
              <stop offset="1" stopColor="#E11D48" />
            </linearGradient>
          </defs>
          <ellipse cx="16" cy="27.5" rx="7" ry="2.2" fill="#38BDF8" opacity="0.45" />
          <path d="M16 3C10.5 3 6.2 7.3 6.2 12.8C6.2 19.6 14.4 26.8 15.3 27.6C15.7 28 16.3 28 16.7 27.6C17.6 26.8 25.8 19.6 25.8 12.8C25.8 7.3 21.5 3 16 3Z" fill={`url(#${g1})`} />
          <circle cx="16" cy="12.6" r="4.2" fill="white" />
          <circle cx="16" cy="12.6" r="1.9" fill="#FB7185" />
        </svg>
      );

    case 'superadmin':
    case 'security':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="5" y1="3" x2="27" y2="29" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDA4AF" />
              <stop offset="1" stopColor="#BE123C" />
            </linearGradient>
          </defs>
          <path d="M16 3L27 7.5V15.5C27 22.3 22.2 27.4 16 29.5C9.8 27.4 5 22.3 5 15.5V7.5L16 3Z" fill={`url(#${g1})`} />
          <path d="M11.5 16.2L14.6 19.3L21 12.8" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'plan':
    case 'plans':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#DDD6FE" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <rect x="3.5" y="4" width="25" height="24" rx="7" fill={`url(#${g1})`} />
          <path d="M9.5 11.5H22.5M9.5 16.5H22.5M9.5 21.5H22.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <circle cx="13" cy="11.5" r="2.4" fill="#FEF08A" />
          <circle cx="19.5" cy="16.5" r="2.4" fill="#5EEAD4" />
          <circle cx="14.5" cy="21.5" r="2.4" fill="#F9A8D4" />
        </svg>
      );

    case 'sessions':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="3" y1="5" x2="24" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#67E8F9" />
              <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id={g2} x1="18" y1="12" x2="29" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#A5B4FC" />
              <stop offset="1" stopColor="#4338CA" />
            </linearGradient>
          </defs>
          <rect x="3" y="5.5" width="20" height="14.5" rx="3.2" fill={`url(#${g1})`} />
          <rect x="9" y="21.5" width="8" height="2.6" rx="1.3" fill="#94A3B8" />
          <rect x="18.5" y="12.5" width="10.5" height="15" rx="2.6" fill={`url(#${g2})`} stroke="#0F172A" strokeWidth="1.2" />
          <circle cx="23.8" cy="24.5" r="1.1" fill="#E0E7FF" />
        </svg>
      );

    case 'settings':
    case 'system':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE68A" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="11.5" fill={`url(#${g1})`} />
          <circle cx="16" cy="16" r="5" fill="#1E293B" />
          <circle cx="16" cy="16" r="2.3" fill="#FEF3C7" />
          <circle cx="16" cy="6.2" r="1.5" fill="#FEF3C7" />
          <circle cx="16" cy="25.8" r="1.5" fill="#FEF3C7" />
          <circle cx="6.2" cy="16" r="1.5" fill="#FEF3C7" />
          <circle cx="25.8" cy="16" r="1.5" fill="#FEF3C7" />
        </svg>
      );

    case 'ai':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F0ABFC" />
              <stop offset="0.5" stopColor="#A855F7" />
              <stop offset="1" stopColor="#3B82F6" />
            </linearGradient>
          </defs>
          <path d="M16 3L19.4 12.6L29 16L19.4 19.4L16 29L12.6 19.4L3 16L12.6 12.6L16 3Z" fill={`url(#${g1})`} />
          <circle cx="24.5" cy="7.5" r="2.2" fill="#FEF08A" />
        </svg>
      );

    case 'audit':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDA4AF" />
              <stop offset="1" stopColor="#E11D48" />
            </linearGradient>
          </defs>
          <rect x="3.5" y="4.5" width="25" height="23" rx="6.5" fill={`url(#${g1})`} />
          <path d="M7.5 16.5H11.5L14 11L17.5 21.5L20 16.5H24.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'more':
      return (
        <svg {...common}>
          <defs>
            <linearGradient id={g1} x1="4" y1="6" x2="28" y2="26" gradientUnits="userSpaceOnUse">
              <stop stopColor="#E2E8F0" />
              <stop offset="1" stopColor="#64748B" />
            </linearGradient>
          </defs>
          <circle cx="8" cy="16" r="3" fill="#38BDF8" />
          <circle cx="16" cy="16" r="3" fill="#A78BFA" />
          <circle cx="24" cy="16" r="3" fill="#F472B6" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" fill={fallbackColor} />
          <circle cx="13" cy="12" r="4" fill="white" opacity="0.3" />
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
