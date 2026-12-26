import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { ChevronDown, ChevronUp, Menu, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  SidebarIconGraphic,
  type SidebarStickerKey,
} from "./SidebarIconGraphic";

interface SidebarFlyoutCtxValue {
  inFlyout: boolean;
  closeFlyout: () => void;
}

const SidebarFlyoutContext = createContext<SidebarFlyoutCtxValue>({
  inFlyout: false,
  closeFlyout: () => {},
});

/**
 * Encabezado de marca al estilo YouTube:
 * Botón hamburguesa (☰) a la izquierda + logo y nombre siempre intactos a la derecha.
 * - surface="topbar": vive en la barra superior (visible completo incluso con sidebar recogido)
 * - surface="sidebar": vive dentro del drawer oscuro móvil
 */
export function SidebarBrandHeader({
  expanded = true,
  isMobile = false,
  surface = "sidebar",
  brandName,
  brandSubtitle,
  logoUrl,
  primaryColor,
  fallbackIcon,
  onToggle,
}: {
  expanded?: boolean;
  isMobile?: boolean;
  surface?: "sidebar" | "topbar";
  brandName: string;
  brandSubtitle?: string;
  logoUrl?: string | null;
  primaryColor: string;
  fallbackIcon?: React.ReactNode;
  onToggle: () => void;
}) {
  const { t } = useTranslation();
  const isTopbar = surface === "topbar";
  const showBrand = isTopbar || expanded;

  return (
    <div
      className={`h-14 flex items-center shrink-0 ${
        isTopbar
          ? "pl-4 pr-2 gap-3"
          : expanded
            ? "px-3 gap-2.5"
            : "justify-center px-2"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        data-tooltip={
          isMobile
            ? t("Cerrar menú")
            : expanded
              ? t("Contraer menú")
              : t("Expandir menú")
        }
        data-tooltip-placement="bottom"
        className={`w-10 h-10 rounded-full flex items-center justify-center active:scale-95 transition shrink-0 cursor-pointer ${
          isTopbar
            ? "text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/[0.12]"
            : "text-slate-200 hover:bg-white/[0.12]"
        }`}
      >
        {isMobile ? (
          <X size={20} strokeWidth={1.9} />
        ) : (
          <Menu size={20} strokeWidth={1.9} />
        )}
      </button>

      {showBrand && (
        <div className="flex items-center gap-2.5 min-w-0 pr-1">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 overflow-hidden ${
              fallbackIcon && !logoUrl ? "shadow-sm border border-white/15" : ""
            }`}
            style={{
              backgroundColor:
                fallbackIcon && !logoUrl ? primaryColor : "transparent",
            }}
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={brandName}
                className="w-full h-full object-contain rounded-lg"
              />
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
            <div
              className={`font-bold text-[15px] truncate tracking-tight leading-tight ${
                isTopbar ? "text-slate-900 dark:text-white" : "text-white"
              }`}
            >
              {brandName}
            </div>
            {brandSubtitle && (
              <div
                className={`text-[10.5px] truncate leading-tight ${
                  isTopbar
                    ? "text-slate-500 dark:text-slate-400"
                    : "text-slate-400"
                }`}
              >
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
 * Actualiza las coordenadas del foco luminoso estilo YouTube (--mx, --my)
 * para que el brillo siga suavemente al cursor dentro de cada cápsula del sidebar.
 */
function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = Math.round(e.clientX - rect.left);
  const y = Math.round(e.clientY - rect.top);
  e.currentTarget.style.setProperty("--mx", `${x}px`);
  e.currentTarget.style.setProperty("--my", `${y}px`);
}

/**
 * Ítem tipo cápsula (pill) — funciona tanto con react-router Link (`to`) como botón (`onClick`).
 * Si se renderiza dentro de un Flyout flotante (`inFlyout`), siempre muestra etiqueta completa
 * y cierra el flyout al seleccionarse (a menos que `keepFlyoutOpen` sea true).
 */
export function SidebarPillItem({
  to,
  onClick,
  icon: Icon,
  iconColor,
  stickerKey,
  avatar,
  label,
  active = false,
  expanded,
  primaryColor,
  badge,
  dotColor,
  livePulse = false,
  compact = false,
  keepFlyoutOpen = false,
}: {
  to?: string;
  onClick?: () => void;
  icon?: any;
  iconColor?: string;
  stickerKey?: SidebarStickerKey;
  avatar?: React.ReactNode;
  label: string;
  active?: boolean;
  expanded: boolean;
  primaryColor: string;
  badge?: string | number;
  dotColor?: string;
  livePulse?: boolean;
  compact?: boolean;
  keepFlyoutOpen?: boolean;
}) {
  const { t } = useTranslation();
  const { inFlyout, closeFlyout } = useContext(SidebarFlyoutContext);
  const effectiveExpanded = expanded || inFlyout;
  const resolvedIconColor = iconColor || primaryColor;

  const handleClick = () => {
    onClick?.();
    if (inFlyout && !keepFlyoutOpen) {
      closeFlyout();
    }
  };

  const baseClass = effectiveExpanded
    ? `yt-sidebar-pill group w-full flex items-center justify-between gap-2.5 px-3 ${
        compact ? "py-[7.5px]" : "py-[9px]"
      } rounded-full text-[13.5px] cursor-pointer ${
        active
          ? "text-white font-semibold"
          : "text-slate-200/90 hover:text-white font-normal"
      }`
    : `yt-sidebar-pill group w-11 h-11 mx-auto rounded-full flex items-center justify-center cursor-pointer relative ${
        active ? "text-white" : "text-slate-300 hover:text-white"
      }`;

  const pillStyle = {
    "--pill-accent": resolvedIconColor,
  } as React.CSSProperties;

  const content = effectiveExpanded ? (
    <>
      <span className="flex items-center gap-3 min-w-0">
        {avatar ? (
          <span className="shrink-0">{avatar}</span>
        ) : Icon ? (
          <SidebarIconGraphic
            icon={Icon}
            iconColor={iconColor}
            stickerKey={stickerKey}
            primaryColor={primaryColor}
            active={active}
            compact={compact}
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
          <span className="relative flex h-2 w-2" title={t("Activo")}>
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
        <SidebarIconGraphic
          icon={Icon}
          iconColor={iconColor}
          stickerKey={stickerKey}
          primaryColor={primaryColor}
          active={active}
        />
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
        onClick={handleClick}
        onMouseMove={handleSpotlightMove}
        data-active={active ? "true" : undefined}
        data-tooltip={!effectiveExpanded ? label : undefined}
        data-tooltip-placement={!effectiveExpanded ? "right" : undefined}
        className={baseClass}
        style={pillStyle}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseMove={handleSpotlightMove}
      data-active={active ? "true" : undefined}
      data-tooltip={!effectiveExpanded ? label : undefined}
      data-tooltip-placement={!effectiveExpanded ? "right" : undefined}
      className={baseClass}
      style={pillStyle}
    >
      {content}
    </button>
  );
}

/**
 * Sección desplegable estilo YouTube:
 * - Expandido: acordeón con guía vertical curva (`╰`).
 * - Recogido (`!expanded`): ícono circular único que al pasar el mouse (o hacer clic)
 *   despliega un menú flotante lateral (flyout) con el título y todos los submenús utilizables.
 */
export function SidebarTreeGroup({
  title,
  icon: Icon,
  iconColor,
  stickerKey,
  isOpen,
  onToggle,
  hasActiveChild = false,
  expanded,
  primaryColor,
  children,
}: {
  title: string;
  icon: any;
  iconColor?: string;
  stickerKey?: SidebarStickerKey;
  isOpen: boolean;
  onToggle: () => void;
  hasActiveChild?: boolean;
  expanded: boolean;
  primaryColor: string;
  children: React.ReactNode;
}) {
  const resolvedIconColor = iconColor || primaryColor;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const flyoutRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flyoutOpen, setFlyoutOpen] = useState(false);
  const [flyoutPos, setFlyoutPos] = useState<{ top: number; left: number }>({
    top: 72,
    left: 82,
  });

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const computeAndOpenFlyout = () => {
    clearCloseTimer();
    const el = triggerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const estimatedMaxHeight = Math.min(440, window.innerHeight * 0.72);
      let top = rect.top - 8;
      if (top + estimatedMaxHeight > window.innerHeight - 16) {
        top = Math.max(64, window.innerHeight - estimatedMaxHeight - 16);
      }
      setFlyoutPos({
        top: Math.max(62, top),
        left: rect.right + 12,
      });
    }
    setFlyoutOpen(true);
  };

  const scheduleCloseFlyout = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setFlyoutOpen(false);
    }, 170);
  };

  const closeImmediately = () => {
    clearCloseTimer();
    setFlyoutOpen(false);
  };

  // Cerrar flyout al expandir el sidebar, presionar Escape o hacer clic fuera
  useEffect(() => {
    if (expanded) {
      closeImmediately();
    }
  }, [expanded]);

  useEffect(() => {
    if (!flyoutOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeImmediately();
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        flyoutRef.current &&
        !flyoutRef.current.contains(target)
      ) {
        closeImmediately();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [flyoutOpen]);

  useEffect(() => () => clearCloseTimer(), []);

  if (!expanded) {
    const highlighted = flyoutOpen || hasActiveChild;
    return (
      <div className="py-0.5 flex justify-center">
        <button
          ref={triggerRef}
          type="button"
          onMouseEnter={computeAndOpenFlyout}
          onMouseLeave={scheduleCloseFlyout}
          onMouseMove={handleSpotlightMove}
          onClick={() =>
            flyoutOpen ? closeImmediately() : computeAndOpenFlyout()
          }
          aria-label={title}
          aria-expanded={flyoutOpen}
          data-active={highlighted ? "true" : undefined}
          className={`yt-sidebar-pill group w-11 h-11 rounded-full flex items-center justify-center cursor-pointer relative ${
            highlighted ? "text-white" : "text-slate-300 hover:text-white"
          }`}
          style={{ "--pill-accent": resolvedIconColor } as React.CSSProperties}
        >
          <SidebarIconGraphic
            icon={Icon}
            iconColor={iconColor}
            stickerKey={stickerKey}
            primaryColor={primaryColor}
            active={highlighted}
          />
          {hasActiveChild && (
            <span
              className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: resolvedIconColor }}
            />
          )}
        </button>

        {flyoutOpen &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              ref={flyoutRef}
              onMouseEnter={clearCloseTimer}
              onMouseLeave={scheduleCloseFlyout}
              style={{ top: flyoutPos.top, left: flyoutPos.left }}
              className="fixed z-[90] w-[248px] rounded-2xl bg-[#141c2c]/95 backdrop-blur-2xl border border-white/[0.13] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65)] py-2.5 px-2 select-none animate-in fade-in zoom-in-95 duration-100"
            >
              {/* Puente invisible para que el cursor cruce sin perder hover */}
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 -left-4 w-4"
              />
              <div className="px-3 pb-2 mb-1.5 border-b border-white/[0.09] flex items-center justify-between gap-2">
                <span className="text-[14px] font-bold text-white tracking-tight truncate">
                  {title}
                </span>
                <SidebarIconGraphic
                  icon={Icon}
                  iconColor={iconColor}
                  stickerKey={stickerKey}
                  primaryColor={primaryColor}
                  compact
                />
              </div>
              <SidebarFlyoutContext.Provider
                value={{ inFlyout: true, closeFlyout: closeImmediately }}
              >
                <div className="max-h-[65vh] overflow-y-auto sidebar-scroll space-y-0.5 pr-0.5">
                  {children}
                </div>
              </SidebarFlyoutContext.Provider>
            </div>,
            document.body,
          )}
      </div>
    );
  }

  return (
    <div className="pt-1">
      <button
        type="button"
        onClick={onToggle}
        onMouseMove={handleSpotlightMove}
        style={{ "--pill-accent": resolvedIconColor } as React.CSSProperties}
        className="yt-sidebar-pill group w-full flex items-center justify-between gap-2 px-3 py-2 rounded-full text-[14px] font-medium text-slate-100 cursor-pointer"
      >
        <span className="flex items-center gap-3.5 min-w-0">
          <SidebarIconGraphic
            icon={Icon}
            iconColor={iconColor}
            stickerKey={stickerKey}
            primaryColor={primaryColor}
            active={hasActiveChild}
          />
          <span className="truncate">{title}</span>
        </span>
        <span className="flex items-center gap-1.5 shrink-0 text-slate-300 group-hover:text-white">
          {hasActiveChild && !isOpen && (
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: resolvedIconColor }}
            />
          )}
          {isOpen ? (
            <ChevronUp size={16} strokeWidth={1.9} />
          ) : (
            <ChevronDown size={16} strokeWidth={1.9} />
          )}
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
  const palette = [
    "#2563EB",
    "#059669",
    "#D97706",
    "#7C3AED",
    "#DB2777",
    "#0891B2",
    "#DC2626",
  ];
  const bg = active ? primaryColor : palette[index % palette.length];
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "N";

  return (
    <span
      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 shadow-xs"
      style={{ backgroundColor: bg }}
    >
      {initials}
    </span>
  );
}

const SIDEBAR_WIDTH_STORAGE_KEY = 'erp_sidebar_width_px';
const DEFAULT_SIDEBAR_WIDTH = 256;
const MIN_EXPANDED_WIDTH = 192;
const MAX_EXPANDED_WIDTH = 420;
const RAIL_WIDTH = 72;

type SidebarSnapMode = 'expanded' | 'rail' | 'hidden';

/**
 * Contenedor `<aside>` regulable estilo VS Code:
 * - Arrastra el borde derecho (sash azul) para graduar el ancho libremente (192px–420px).
 * - Al cruzar los umbrales hacia carril de iconos (72px) u oculto total (0px) —y al volver a mostrarlo—
 *   anima la transición con curva suave cubic-bezier sin saltos bruscos.
 * - Doble clic en el separador restablece el ancho estándar (256px).
 * - Recuerda tu ancho preferido en `localStorage`.
 */
export function ResizableSidebarAside({
  expanded,
  onExpandedChange,
  primaryColor,
  children,
}: {
  expanded: boolean;
  onExpandedChange: (open: boolean) => void;
  primaryColor: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const [width, setWidth] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY));
      if (Number.isFinite(saved) && saved >= MIN_EXPANDED_WIDTH && saved <= MAX_EXPANDED_WIDTH) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SIDEBAR_WIDTH;
  });
  const [fullyHidden, setFullyHidden] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [snapAnimating, setSnapAnimating] = useState(false);
  const snapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modeRef = useRef<SidebarSnapMode>(expanded ? 'expanded' : 'rail');

  const triggerSnapAnimation = () => {
    setSnapAnimating(true);
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    snapTimerRef.current = setTimeout(() => {
      setSnapAnimating(false);
      snapTimerRef.current = null;
    }, 240);
  };

  useEffect(() => {
    modeRef.current = fullyHidden ? 'hidden' : expanded ? 'expanded' : 'rail';
  }, [expanded, fullyHidden]);

  useEffect(() => () => {
    if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
  }, []);

  // Si el usuario abre el sidebar desde el botón ☰ del topbar, quitar el estado oculto total con transición suave
  useEffect(() => {
    if (expanded && fullyHidden) {
      triggerSnapAnimation();
      setFullyHidden(false);
    }
  }, [expanded, fullyHidden]);

  const startResize = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setDragging(true);
    const prevCursor = document.body.style.cursor;
    const prevSelect = document.body.style.userSelect;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMove = (ev: PointerEvent) => {
      const x = ev.clientX;
      const curMode = modeRef.current;

      // Histéresis limpia para evitar parpadeos en el borde y animar cada salto de modo
      if (curMode !== 'hidden' && x < 38) {
        modeRef.current = 'hidden';
        triggerSnapAnimation();
        setFullyHidden(true);
        onExpandedChange(false);
        return;
      }
      if (curMode === 'hidden') {
        if (x > 158) {
          modeRef.current = 'expanded';
          triggerSnapAnimation();
          const clamped = Math.max(MIN_EXPANDED_WIDTH, Math.min(MAX_EXPANDED_WIDTH, Math.round(x)));
          setFullyHidden(false);
          onExpandedChange(true);
          setWidth(clamped);
          try {
            localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(clamped));
          } catch {
            // ignore
          }
          return;
        }
        if (x > 52) {
          modeRef.current = 'rail';
          triggerSnapAnimation();
          setFullyHidden(false);
          onExpandedChange(false);
        }
        return;
      }

      if (curMode === 'expanded' && x < 142) {
        modeRef.current = 'rail';
        triggerSnapAnimation();
        setFullyHidden(false);
        onExpandedChange(false);
        return;
      }

      if (curMode === 'rail') {
        if (x > 158) {
          modeRef.current = 'expanded';
          triggerSnapAnimation();
          const clamped = Math.max(MIN_EXPANDED_WIDTH, Math.min(MAX_EXPANDED_WIDTH, Math.round(x)));
          setFullyHidden(false);
          onExpandedChange(true);
          setWidth(clamped);
          try {
            localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(clamped));
          } catch {
            // ignore
          }
        }
        return;
      }

      // Ajuste continuo fluido dentro del rango expandido (192px–420px)
      const clamped = Math.max(MIN_EXPANDED_WIDTH, Math.min(MAX_EXPANDED_WIDTH, Math.round(x)));
      setWidth(clamped);
      try {
        localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(clamped));
      } catch {
        // ignore
      }
    };

    const onUp = () => {
      setDragging(false);
      document.body.style.cursor = prevCursor;
      document.body.style.userSelect = prevSelect;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleResetWidth = () => {
    modeRef.current = 'expanded';
    triggerSnapAnimation();
    setFullyHidden(false);
    onExpandedChange(true);
    setWidth(DEFAULT_SIDEBAR_WIDTH);
    try {
      localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(DEFAULT_SIDEBAR_WIDTH));
    } catch {
      // ignore
    }
  };

  const activeWidth = fullyHidden ? 0 : expanded ? width : RAIL_WIDTH;
  const shouldAnimateWidth = !dragging || snapAnimating;

  return (
    <aside
      style={{
        width: activeWidth,
        transition: shouldAnimateWidth
          ? 'width 230ms cubic-bezier(0.22, 1, 0.36, 1), border-color 200ms ease'
          : 'none',
      }}
      className={`relative hidden md:flex flex-col h-full shrink-0 select-none liquid-glass-sidebar ${
        fullyHidden ? '!border-r-transparent !shadow-none' : ''
      }`}
    >
      <div
        className={`flex-1 flex flex-col min-h-0 overflow-hidden transition-opacity duration-200 ease-out ${
          fullyHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {children}
      </div>

      {/* Separador / Sash regulable estilo VS Code */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={t('Ajustar ancho del menú')}
        aria-valuenow={activeWidth}
        aria-valuemin={0}
        aria-valuemax={MAX_EXPANDED_WIDTH}
        onPointerDown={startResize}
        onDoubleClick={handleResetWidth}
        data-tooltip={t('Arrastra para ajustar · Doble clic para restablecer')}
        data-tooltip-placement="right"
        className={`group/sash absolute top-0 bottom-0 z-30 cursor-col-resize flex items-center justify-center ${
          fullyHidden ? 'left-0 w-[10px]' : '-right-[5px] w-[10px]'
        }`}
      >
        <span
          aria-hidden="true"
          className={`block h-full transition-all duration-150 ${
            dragging
              ? 'w-[3px] opacity-100'
              : 'w-[2px] opacity-0 group-hover/sash:opacity-100 group-hover/sash:w-[3px]'
          }`}
          style={{
            backgroundColor: `color-mix(in srgb, ${primaryColor} 65%, #60A5FA)`,
            boxShadow: dragging
              ? `0 0 10px color-mix(in srgb, ${primaryColor} 55%, #60A5FA)`
              : undefined,
          }}
        />
      </div>
    </aside>
  );
}
