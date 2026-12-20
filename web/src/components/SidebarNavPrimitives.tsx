import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Menu, X } from 'lucide-react';

/**
 * Encabezado superior del sidebar al estilo YouTube:
 * Botón hamburguesa (☰) a la izquierda + logo y marca a la derecha.
 */
export function SidebarBrandHeader({
  expanded,
  isMobile = false,
  brandName,
  brandSubtitle,
  logoUrl,
  primaryColor,
  fallbackIcon,
  onToggle,
}: {
  expanded: boolean;
  isMobile?: boolean;
  brandName: string;
  brandSubtitle?: string;
  logoUrl?: string | null;
  primaryColor: string;
  fallbackIcon?: React.ReactNode;
  onToggle: () => void;
}) {
  return (
    <div
      className={`h-14 flex items-center shrink-0 ${
        expanded ? 'px-3 gap-2.5' : 'justify-center px-2'
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        title={isMobile ? 'Cerrar menú' : expanded ? 'Contraer menú' : 'Expandir menú'}
        className="w-10 h-10 rounded-full flex items-center justify-center text-slate-200 hover:bg-white/[0.12] active:scale-95 transition shrink-0 cursor-pointer"
      >
        {isMobile ? <X size={20} strokeWidth={1.9} /> : <Menu size={20} strokeWidth={1.9} />}
      </button>

      {expanded && (
        <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-1">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden ${
              fallbackIcon && !logoUrl ? 'shadow-sm border border-white/15' : ''
            }`}
            style={{ backgroundColor: fallbackIcon && !logoUrl ? primaryColor : 'transparent' }}
          >
            {logoUrl ? (
              <img src={logoUrl} alt={brandName} className="w-full h-full object-contain rounded-lg" />
            ) : fallbackIcon ? (
              fallbackIcon
            ) : (
              <img
                src="/logo.png"
                alt={brandName}
                className="w-full h-full object-contain drop-shadow-[0_2px_10px_rgba(34,211,238,0.45)]"
              />
            )}
          </div>
          <div className="min-w-0">
            <div className="font-bold text-[14.5px] text-white truncate tracking-tight leading-tight">
              {brandName}
            </div>
            {brandSubtitle && (
              <div className="text-[10.5px] text-slate-400 truncate leading-tight">
                {brandSubtitle}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Ítem tipo cápsula (pill) — funciona tanto con react-router Link (`to`) como botón (`onClick`).
 */
export function SidebarPillItem({
  to,
  onClick,
  icon: Icon,
  avatar,
  label,
  active = false,
  expanded,
  primaryColor,
  badge,
  dotColor,
  livePulse = false,
  compact = false,
}: {
  to?: string;
  onClick?: () => void;
  icon?: any;
  avatar?: React.ReactNode;
  label: string;
  active?: boolean;
  expanded: boolean;
  primaryColor: string;
  badge?: string | number;
  dotColor?: string;
  livePulse?: boolean;
  compact?: boolean;
}) {
  const baseClass = expanded
    ? `group w-full flex items-center justify-between gap-2.5 px-3 ${
        compact ? 'py-[7px]' : 'py-[9px]'
      } rounded-full text-[13.5px] transition-colors duration-150 cursor-pointer ${
        active
          ? 'bg-white/[0.13] text-white font-semibold'
          : 'text-slate-200/90 hover:bg-white/[0.08] hover:text-white font-normal'
      }`
    : `w-11 h-11 mx-auto rounded-full flex items-center justify-center transition-colors duration-150 cursor-pointer relative ${
        active
          ? 'bg-white/[0.15] text-white'
          : 'text-slate-300 hover:bg-white/[0.09] hover:text-white'
      }`;

  const activeStyle: React.CSSProperties | undefined = active
    ? {
        backgroundColor: `color-mix(in srgb, ${primaryColor} 22%, rgba(255,255,255,0.09))`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px color-mix(in srgb, ${primaryColor} 38%, rgba(255,255,255,0.1))`,
      }
    : undefined;

  const content = expanded ? (
    <>
      <span className="flex items-center gap-3.5 min-w-0">
        {avatar ? (
          <span className="shrink-0">{avatar}</span>
        ) : Icon ? (
          <Icon
            size={compact ? 18 : 20}
            strokeWidth={active ? 2.2 : 1.75}
            className={`shrink-0 transition-colors ${
              active ? 'text-white' : 'text-slate-200/85 group-hover:text-white'
            }`}
          />
        ) : null}
        <span className="truncate leading-snug">{label}</span>
      </span>

      <span className="flex items-center gap-1.5 shrink-0">
        {badge !== undefined && (
          <span className="font-mono-num text-[10.5px] px-1.5 py-0.5 rounded-full bg-white/[0.08] text-slate-300">
            {badge}
          </span>
        )}
        {livePulse ? (
          <span className="relative flex h-2 w-2" title="Activo">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
        ) : dotColor ? (
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ backgroundColor: dotColor }}
          />
        ) : null}
      </span>
    </>
  ) : (
    <>
      {avatar ? (
        avatar
      ) : Icon ? (
        <Icon size={20} strokeWidth={active ? 2.2 : 1.8} />
      ) : null}
      {dotColor && (
        <span
          className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: dotColor }}
        />
      )}
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        title={!expanded ? label : undefined}
        className={baseClass}
        style={activeStyle}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      title={!expanded ? label : undefined}
      className={baseClass}
      style={activeStyle}
    >
      {content}
    </button>
  );
}

/**
 * Sección desplegable estilo YouTube con guía vertical curva (`╰`) conectando
 * desde el ícono del encabezado hasta el último sub-ítem.
 */
export function SidebarTreeGroup({
  title,
  icon: Icon,
  isOpen,
  onToggle,
  hasActiveChild = false,
  expanded,
  primaryColor,
  children,
}: {
  title: string;
  icon: any;
  isOpen: boolean;
  onToggle: () => void;
  hasActiveChild?: boolean;
  expanded: boolean;
  primaryColor: string;
  children: React.ReactNode;
}) {
  if (!expanded) {
    return (
      <div className="py-1.5 space-y-1 border-t border-white/[0.08] first:border-t-0">
        {children}
      </div>
    );
  }

  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={onToggle}
        className="group w-full flex items-center justify-between gap-2 px-3 py-2 rounded-full text-[14px] font-medium text-slate-100 hover:bg-white/[0.08] transition-colors cursor-pointer"
      >
        <span className="flex items-center gap-3.5 min-w-0">
          <Icon
            size={20}
            strokeWidth={1.8}
            className="shrink-0 text-slate-200/90 group-hover:text-white transition-colors"
          />
          <span className="truncate">{title}</span>
        </span>
        <span className="flex items-center gap-1.5 shrink-0 text-slate-300 group-hover:text-white">
          {hasActiveChild && !isOpen && (
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: primaryColor }}
            />
          )}
          {isOpen ? <ChevronUp size={16} strokeWidth={1.9} /> : <ChevronDown size={16} strokeWidth={1.9} />}
        </span>
      </button>

      {isOpen && (
        <div className="relative pl-6 mt-0.5 mb-1.5 space-y-0.5">
          {/* Línea vertical con codo curvo inferior izquierdo idéntico al árbol de YouTube */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-[21px] top-0 bottom-[18px] w-3.5 border-l border-b border-white/[0.2] rounded-bl-[10px]"
          />
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * Avatar circular pequeño para sedes/negocios en la lista tipo "Suscripciones".
 */
export function SidebarBusinessAvatar({
  name,
  active,
  primaryColor,
  index,
}: {
  name: string;
  active: boolean;
  primaryColor: string;
  index: number;
}) {
  const palette = ['#2563EB', '#059669', '#D97706', '#7C3AED', '#DB2777', '#0891B2', '#DC2626'];
  const bg = active ? primaryColor : palette[index % palette.length];
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase() || 'N';

  return (
    <span
      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-xs"
      style={{ backgroundColor: bg }}
    >
      {initials}
    </span>
  );
}
