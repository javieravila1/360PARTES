import { useAuthStore } from '../store/authStore';

export type SidebarIconStyle = 'minimal' | 'filled' | 'badges' | 'stickers';
export type SidebarIconSize = 'sm' | 'md' | 'lg' | 'xl';

const ICON_SIZE_SCALE: Record<
  SidebarIconSize,
  { line: number; lineCompact: number; solid: number; solidCompact: number; badge: number; badgeCompact: number }
> = {
  sm: { line: 18, lineCompact: 17, solid: 20, solidCompact: 18, badge: 21, badgeCompact: 19 },
  md: { line: 21, lineCompact: 19, solid: 23, solidCompact: 21, badge: 24, badgeCompact: 22 },
  lg: { line: 24, lineCompact: 22, solid: 26, solidCompact: 24, badge: 27, badgeCompact: 25 },
  xl: { line: 27, lineCompact: 25, solid: 29, solidCompact: 27, badge: 30, badgeCompact: 28 },
};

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
 * Iconos sólidos de marca estilo YouTube (Flat Solid + recorte blanco puro):
 * Silueta geométrica 100% plana en un solo color vibrante + detalles nítidos en blanco puro.
 * Sin gradientes ruidosos, sin sombras borrosas y sin estética emoji.
 */
function BrandSolidSvg({
  stickerKey,
  size,
  color,
}: {
  stickerKey?: SidebarStickerKey;
  size: number;
  color: string;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    className: 'shrink-0 transition-transform duration-150 group-hover:scale-[1.04]',
  };

  switch (stickerKey) {
    case 'home':
      return (
        <svg {...common}>
          <path
            d="M11.15 3.15a1.3 1.3 0 0 1 1.7 0l8.3 7.1a1.2 1.2 0 0 1-.78 2.11H19.5v6.44A2.2 2.2 0 0 1 17.3 21H6.7a2.2 2.2 0 0 1-2.2-2.2v-6.44h-.87a1.2 1.2 0 0 1-.78-2.11l8.3-7.1Z"
            fill={color}
          />
          <rect x="9.6" y="13.8" width="4.8" height="7.2" rx="1.4" fill="#FFFFFF" />
        </svg>
      );

    case 'analytics':
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill={color} />
          <rect x="6.4" y="12.5" width="2.5" height="4.8" rx="1" fill="#FFFFFF" />
          <rect x="10.75" y="9.5" width="2.5" height="7.8" rx="1" fill="#FFFFFF" />
          <rect x="15.1" y="6.8" width="2.5" height="10.5" rx="1" fill="#FFFFFF" />
        </svg>
      );

    case 'bi_builder':
      return (
        <svg {...common}>
          <path d="M12 2.8 21.5 7.6 12 12.4 2.5 7.6 12 2.8Z" fill={color} />
          <path
            d="M3.2 12 12 16.4 20.8 12"
            stroke={color}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3.2 16.4 12 20.8 20.8 16.4"
            stroke={color}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="7.6" r="1.5" fill="#FFFFFF" />
        </svg>
      );

    case 'pos':
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill={color} />
          <path
            d="M6.4 8.2h1.9l1.35 5.4h5.7l1.2-3.9H9.3"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="10.3" cy="16.2" r="1.15" fill="#FFFFFF" />
          <circle cx="14.9" cy="16.2" r="1.15" fill="#FFFFFF" />
        </svg>
      );

    case 'inventory':
    case 'products':
      return (
        <svg {...common}>
          <path
            d="M11.1 2.55a1.8 1.8 0 0 1 1.8 0l7.2 4.15a1.8 1.8 0 0 1 .9 1.56v7.48a1.8 1.8 0 0 1-.9 1.56l-7.2 4.15a1.8 1.8 0 0 1-1.8 0l-7.2-4.15a1.8 1.8 0 0 1-.9-1.56V8.26a1.8 1.8 0 0 1 .9-1.56l7.2-4.15Z"
            fill={color}
          />
          <path
            d="M4.2 8.2 12 12.6l7.8-4.4M12 12.6v8.2"
            stroke="#FFFFFF"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'search':
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="8.2" fill={color} />
          <path d="M16.8 16.8 21.2 21.2" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <circle cx="11" cy="11" r="4.6" stroke="#FFFFFF" strokeWidth="1.8" />
          <circle cx="11" cy="11" r="1.6" fill="#FFFFFF" />
        </svg>
      );

    case 'categories':
      return (
        <svg {...common}>
          <path
            d="M2.5 6.8A2.8 2.8 0 0 1 5.3 4h4.1c.7 0 1.35.33 1.77.88L12.3 6.3h6.4a2.8 2.8 0 0 1 2.8 2.8v8.1a2.8 2.8 0 0 1-2.8 2.8H5.3a2.8 2.8 0 0 1-2.8-2.8V6.8Z"
            fill={color}
          />
          <rect x="6.5" y="11" width="7.2" height="1.9" rx="0.95" fill="#FFFFFF" />
          <rect x="6.5" y="14.4" width="11" height="1.9" rx="0.95" fill="#FFFFFF" />
        </svg>
      );

    case 'brands':
      return (
        <svg {...common}>
          <path
            d="M3.5 5.6A2.1 2.1 0 0 1 5.6 3.5h5.7a2.1 2.1 0 0 1 1.48.61l7.6 7.6a2.1 2.1 0 0 1 0 2.97l-5.7 5.7a2.1 2.1 0 0 1-2.97 0l-7.6-7.6A2.1 2.1 0 0 1 3.5 11.3V5.6Z"
            fill={color}
          />
          <circle cx="8.2" cy="8.2" r="1.8" fill="#FFFFFF" />
        </svg>
      );

    case 'management':
      return (
        <svg {...common}>
          <path
            d="M8.5 7V5.6A2.1 2.1 0 0 1 10.6 3.5h2.8a2.1 2.1 0 0 1 2.1 2.1V7"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <rect x="2.5" y="6.8" width="19" height="13.7" rx="3.4" fill={color} />
          <rect x="9.3" y="11.6" width="5.4" height="2.4" rx="1.2" fill="#FFFFFF" />
        </svg>
      );

    case 'purchases':
      return (
        <svg {...common}>
          <path
            d="M2.5 7.2A2.2 2.2 0 0 1 4.7 5h8.8A2.2 2.2 0 0 1 15.7 7.2v9.3H2.5V7.2Z"
            fill={color}
          />
          <path
            d="M15.7 8.5h3.2c.75 0 1.43.42 1.77 1.09l1.33 2.66V16.5h-6.3v-8Z"
            fill={color}
          />
          <rect x="16.9" y="10" width="3.1" height="2.2" rx="0.7" fill="#FFFFFF" />
          <circle cx="7.4" cy="17.2" r="2.6" fill={color} stroke="#0D1526" strokeWidth="1.2" />
          <circle cx="7.4" cy="17.2" r="1" fill="#FFFFFF" />
          <circle cx="17.8" cy="17.2" r="2.6" fill={color} stroke="#0D1526" strokeWidth="1.2" />
          <circle cx="17.8" cy="17.2" r="1" fill="#FFFFFF" />
        </svg>
      );

    case 'customers':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9.5" fill={color} />
          <circle cx="12" cy="9.2" r="2.6" fill="#FFFFFF" />
          <path
            d="M7.3 16.7c.6-2.3 2.3-3.6 4.7-3.6s4.1 1.3 4.7 3.6a.9.9 0 0 1-.88 1.1H8.18a.9.9 0 0 1-.88-1.1Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'quotes':
      return (
        <svg {...common}>
          <path
            d="M4.5 4.7A2.2 2.2 0 0 1 6.7 2.5h7.6L19.5 7.7v11.6a2.2 2.2 0 0 1-2.2 2.2H6.7a2.2 2.2 0 0 1-2.2-2.2V4.7Z"
            fill={color}
          />
          <rect x="7.8" y="9.8" width="8.4" height="1.8" rx="0.9" fill="#FFFFFF" />
          <rect x="7.8" y="13.2" width="6.2" height="1.8" rx="0.9" fill="#FFFFFF" />
          <rect x="7.8" y="16.6" width="4.4" height="1.8" rx="0.9" fill="#FFFFFF" />
        </svg>
      );

    case 'fiscal':
      return (
        <svg {...common}>
          <path
            d="M4.5 4.7A2.2 2.2 0 0 1 6.7 2.5h7.6L19.5 7.7v11.6a2.2 2.2 0 0 1-2.2 2.2H6.7a2.2 2.2 0 0 1-2.2-2.2V4.7Z"
            fill={color}
          />
          <path
            d="M8.6 13.8 11 16.2 15.6 11.4"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'accounting':
      return (
        <svg {...common}>
          <rect x="3" y="3.5" width="18" height="17" rx="4.2" fill={color} />
          <path
            d="M12 7.2v9.6M14.3 9.4c0-.9-1-1.5-2.3-1.5s-2.3.6-2.3 1.5c0 2.1 4.6 1.2 4.6 3.6 0 1-1 1.6-2.3 1.6s-2.3-.6-2.3-1.6"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'suppliers':
    case 'branches':
      return (
        <svg {...common}>
          <path
            d="M4.4 4.2A1.6 1.6 0 0 1 5.9 3h12.2a1.6 1.6 0 0 1 1.5 1.2l1.4 4.4c.3 1-.4 2-1.5 2H4.5c-1.1 0-1.8-1-1.5-2l1.4-4.4Z"
            fill={color}
          />
          <path
            d="M4.5 12h15v6.8A2.2 2.2 0 0 1 17.3 21H6.7a2.2 2.2 0 0 1-2.2-2.2V12Z"
            fill={color}
          />
          <rect x="9.5" y="14.4" width="5" height="6.6" rx="1.2" fill="#FFFFFF" />
        </svg>
      );

    case 'returns':
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill={color} />
          <path
            d="M10.2 8.6 6.8 11.6l3.4 3"
            stroke="#FFFFFF"
            strokeWidth="1.95"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 11.6h6.4c1.7 0 2.9 1.1 2.9 2.55 0 1.45-1.2 2.55-2.9 2.55H11"
            stroke="#FFFFFF"
            strokeWidth="1.95"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'payments':
    case 'fintech':
      return (
        <svg {...common}>
          <rect x="2.2" y="4.5" width="19.6" height="15" rx="3.8" fill={color} />
          <rect x="2.2" y="8.2" width="19.6" height="2.4" fill="#FFFFFF" fillOpacity="0.92" />
          <rect x="5.4" y="13.2" width="4.8" height="2.8" rx="0.9" fill="#FFFFFF" />
        </svg>
      );

    case 'map':
      return (
        <svg {...common}>
          <path
            d="M12 2.3C7.9 2.3 4.6 5.6 4.6 9.7c0 5.1 6.2 10.9 6.9 11.55a.75.75 0 0 0 1 0c.7-.65 6.9-6.45 6.9-11.55 0-4.1-3.3-7.4-7.4-7.4Z"
            fill={color}
          />
          <circle cx="12" cy="9.6" r="2.8" fill="#FFFFFF" />
        </svg>
      );

    case 'superadmin':
    case 'security':
      return (
        <svg {...common}>
          <path
            d="M12 2.4 20 5.7v5.7c0 5-3.4 8.9-8 10.4-4.6-1.5-8-5.4-8-10.4V5.7L12 2.4Z"
            fill={color}
          />
          <path
            d="M8.7 12.1 11 14.4 15.5 9.8"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'plan':
    case 'plans':
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill={color} />
          <path
            d="M6.8 9.4h10.4M6.8 14.6h10.4"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="10.2" cy="9.4" r="1.8" fill="#FFFFFF" />
          <circle cx="14.2" cy="14.6" r="1.8" fill="#FFFFFF" />
        </svg>
      );

    case 'sessions':
      return (
        <svg {...common}>
          <rect x="2.4" y="4.2" width="14.6" height="11" rx="2.6" fill={color} />
          <rect x="6.8" y="16.6" width="5.8" height="2" rx="1" fill={color} />
          <rect x="13.8" y="9" width="7.8" height="11.2" rx="2.1" fill={color} stroke="#0D1526" strokeWidth="1.2" />
          <circle cx="17.7" cy="17.8" r="0.9" fill="#FFFFFF" />
        </svg>
      );

    case 'settings':
    case 'system':
      return (
        <svg {...common}>
          <path
            d="M10.4 2.8a1.6 1.6 0 0 1 3.2 0l.35 1.45a7.2 7.2 0 0 1 1.7.7l1.28-.76a1.6 1.6 0 0 1 2.26 2.26l-.76 1.28c.3.53.54 1.1.7 1.7l1.45.35a1.6 1.6 0 0 1 0 3.2l-1.45.35a7.2 7.2 0 0 1-.7 1.7l.76 1.28a1.6 1.6 0 0 1-2.26 2.26l-1.28-.76a7.2 7.2 0 0 1-1.7.7l-.35 1.45a1.6 1.6 0 0 1-3.2 0l-.35-1.45a7.2 7.2 0 0 1-1.7-.7l-1.28.76a1.6 1.6 0 0 1-2.26-2.26l.76-1.28a7.2 7.2 0 0 1-.7-1.7l-1.45-.35a1.6 1.6 0 0 1 0-3.2l1.45-.35a7.2 7.2 0 0 1 .7-1.7l-.76-1.28a1.6 1.6 0 0 1 2.26-2.26l1.28.76a7.2 7.2 0 0 1 1.7-.7L10.4 2.8Z"
            fill={color}
          />
          <circle cx="12" cy="12" r="3.1" fill="#FFFFFF" />
        </svg>
      );

    case 'ai':
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill={color} />
          <path
            d="M12 6.3 13.6 10.4 17.7 12 13.6 13.6 12 17.7 10.4 13.6 6.3 12 10.4 10.4 12 6.3Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'audit':
      return (
        <svg {...common}>
          <rect x="2.5" y="3.5" width="19" height="17" rx="4.5" fill={color} />
          <path
            d="M5.8 12.2h2.7l1.8-3.8 2.6 7.2 1.8-3.4h3.5"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'more':
      return (
        <svg {...common}>
          <circle cx="6.2" cy="12" r="2.1" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="2.1" fill="#FFFFFF" />
          <circle cx="17.8" cy="12" r="2.1" fill="#FFFFFF" />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" fill={color} />
          <circle cx="12" cy="12" r="3.2" fill="#FFFFFF" />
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
  sizeOverride,
}: {
  icon: any;
  iconColor?: string;
  stickerKey?: SidebarStickerKey;
  primaryColor: string;
  active?: boolean;
  compact?: boolean;
  styleOverride?: SidebarIconStyle;
  sizeOverride?: SidebarIconSize;
}) {
  const savedStyle = useAuthStore(
    (s) => s.user?.tenant_config?.branding?.sidebar_icon_style as SidebarIconStyle | undefined
  );
  const savedSize = useAuthStore(
    (s) => s.user?.tenant_config?.branding?.sidebar_icon_size as SidebarIconSize | undefined
  );
  const mode: SidebarIconStyle = styleOverride || savedStyle || 'filled';
  const sizeKey: SidebarIconSize = sizeOverride || (savedSize && ICON_SIZE_SCALE[savedSize] ? savedSize : 'md');
  const dim = ICON_SIZE_SCALE[sizeKey];
  const color = iconColor || primaryColor;

  if (mode === 'minimal') {
    return (
      <Icon
        size={compact ? dim.lineCompact : dim.line}
        strokeWidth={active ? 2.15 : 1.75}
        className={`shrink-0 transition-colors ${
          active ? 'text-white' : 'text-slate-300/85 group-hover:text-white'
        }`}
      />
    );
  }

  if (mode === 'badges') {
    const boxSize = compact ? dim.badgeCompact : dim.badge;
    const innerSize = Math.round(boxSize * 0.56);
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
    const brandSize = compact ? dim.solidCompact : dim.solid;
    return <BrandSolidSvg stickerKey={stickerKey} size={brandSize} color={color} />;
  }

  // Default: 'filled' (duotone colored icon)
  return (
    <Icon
      size={compact ? dim.lineCompact : dim.line}
      strokeWidth={active ? 2.2 : 1.95}
      style={iconColor ? { color: iconColor } : undefined}
      className={`yt-sidebar-icon shrink-0 ${
        iconColor ? '' : active ? 'text-white' : 'text-slate-200/85 group-hover:text-white'
      }`}
    />
  );
}
