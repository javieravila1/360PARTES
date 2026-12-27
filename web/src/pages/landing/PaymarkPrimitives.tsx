import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SlideReveal } from './LandingShowcaseSections';
import {
  BarChart3,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Package,
  Pause,
  Play,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  WifiOff,
} from 'lucide-react';

export interface RealSystemScreenItem {
  id: string;
  label: string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
}

export const REAL_SYSTEM_SCREENS: RealSystemScreenItem[] = [
  {
    id: 'analytics',
    label: 'Analítica BI',
    badge: 'Dashboard Financiero en Vivo',
    title: 'Ventas, balance neto, utilidad por lote y alertas críticas',
    subtitle: 'Visualiza tu operación diaria y mensual con gráficas comparativas de ingresos vs. ganancias reales.',
    image: '/images/ui-analytics.webp?v=2',
  },
  {
    id: 'pos',
    label: 'Punto de Venta',
    badge: 'POS Omnicanal + Offline',
    title: 'Mostrador ultrarrápido con combos, lotes y pagos integrados',
    subtitle: 'Atajos de teclado (F2/F8/F12), listas de precios automáticas, cupones y seguimiento paso a paso.',
    image: '/images/ui-pos.webp?v=2',
  },
  {
    id: 'inventory',
    label: 'Inventario',
    badge: 'Catálogo Multi-Bodega',
    title: 'Stock en tiempo real, alertas mínimas y códigos de barras',
    subtitle: 'Controla referencias, marcas, categorías, precios por tarifa e importación masiva desde Excel.',
    image: '/images/ui-inventory.webp?v=2',
  },
  {
    id: 'bi-builder',
    label: 'Constructor BI',
    badge: 'Reportes Personalizados',
    title: 'Arma tus propias gráficas y tablas cruzadas en un clic',
    subtitle: 'Cruza ventas, inventario o gastos por categoría, marca o vendedor y guarda tus reportes favoritos.',
    image: '/images/ui-bi-builder.webp?v=2',
  },
  {
    id: 'kanban',
    label: 'Cotizaciones',
    badge: 'Pipeline Kanban Comercial',
    title: 'Cotizaciones, órdenes, remisiones y garantías convertibles a POS',
    subtitle: 'Arrastra o cambia etapas personalizadas, notifica por WhatsApp y factura en un solo clic.',
    image: '/images/ui-kanban.webp?v=2',
  },
  {
    id: 'map',
    label: 'Mapa de Sedes',
    badge: 'Georreferenciación y Cobertura',
    title: 'Ubica tus sucursales y busca stock disponible por cercanía',
    subtitle: 'Consulta existencias en otras bodegas ordenadas por distancia real sobre OpenStreetMap.',
    image: '/images/ui-map.webp?v=2',
  },
];

/* ============================================================================
   1. BOTÓN PÍLDORA 3D CON ANIMACIÓN VERTICAL TIPO SLOT-MACHINE (FIRMA PAYMARK)
============================================================================ */
interface RollingPillProps {
  label: string;
  to?: string;
  href?: string;
  onClick?: () => void;
  variant?: 'glossy' | 'dark';
  size?: 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit';
}

export function RollingPillButton({
  label,
  to,
  href,
  onClick,
  variant = 'glossy',
  size = 'md',
  className = '',
  type = 'button',
}: RollingPillProps) {
  const baseCls =
    variant === 'glossy'
      ? 'pm-pill-cta text-[#080B12]'
      : 'bg-[#0A0F1A] hover:bg-[#11192B] text-white border border-white/12';
  const sizeCls =
    size === 'lg'
      ? 'h-[52px] px-7 text-[16px]'
      : 'h-[46px] px-6 text-[15px]';

  const inner = (
    <span className="relative block overflow-hidden leading-none py-0.5">
      <span className="block transition-transform duration-300 ease-in-out group-hover:-translate-y-[150%]">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center translate-y-[150%] transition-transform duration-300 ease-in-out group-hover:translate-y-0"
      >
        {label}
      </span>
    </span>
  );

  const shared = `group inline-flex items-center justify-center rounded-full font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.98] cursor-pointer select-none ${baseCls} ${sizeCls} ${className}`;

  if (to) {
    return (
      <Link to={to} data-no-auto-icon="true" className={shared}>
        {inner}
      </Link>
    );
  }
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-no-auto-icon="true"
        className={shared}
      >
        {inner}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} data-no-auto-icon="true" className={shared}>
      {inner}
    </button>
  );
}

/* ============================================================================
   2. BLUR-FADE-UP SCROLL REVEAL (FIRMA PAYMARK: opacity 0->1 + blur 10px->0)
============================================================================ */
export function BlurReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: `${delay}ms`,
        filter: visible ? 'blur(0px)' : 'blur(10px)',
      }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* ============================================================================
   3. HERO 3D COVERFLOW CAROUSEL (FÍSICA CONTINUA + INERCIA SPRING + ARRASTRE INFINITO)
============================================================================ */
export function HeroThreeCardFan({
  scrollY = 0,
  compact = false,
  onSelectScreen,
}: {
  scrollY?: number;
  compact?: boolean;
  onSelectScreen?: (screenId: string) => void;
}) {
  const [position, setPosition] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const velRef = useRef(0);
  const draggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartPosRef = useRef(0);
  const lastXRef = useRef(0);
  const lastTimeRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const didDragRef = useRef(false);
  const wheelLockRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const total = REAL_SYSTEM_SCREENS.length;
  const spread = Math.min(34, scrollY * 0.055);
  const lift = Math.min(24, scrollY * 0.035);

  const ensureAnimationLoop = () => {
    if (rafRef.current !== null) return;
    let prevTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTs) / 1000));
      prevTs = now;

      if (draggingRef.current) {
        // Durante el arrastre: seguimiento ultra-responsivo con micro-suavizado (sin tope)
        const diff = targetRef.current - posRef.current;
        posRef.current += diff * Math.min(1, dt * 28);
        setPosition(posRef.current);
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      // Al soltar: física de resorte críticamente amortiguado (spring suave sin rebotes bruscos)
      const stiffness = 135;
      const damping = 22.5;
      const displacement = posRef.current - targetRef.current;
      const accel = -stiffness * displacement - damping * velRef.current;
      velRef.current += accel * dt;
      posRef.current += velRef.current * dt;

      if (Math.abs(displacement) < 0.0008 && Math.abs(velRef.current) < 0.001) {
        posRef.current = targetRef.current;
        velRef.current = 0;
        setPosition(posRef.current);
        rafRef.current = null;
        return;
      }

      setPosition(posRef.current);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, []);

  const animateToTarget = (nextTarget: number) => {
    targetRef.current = nextTarget;
    ensureAnimationLoop();
  };

  // Auto-rotación fluida (pausada al pasar el mouse o arrastrar)
  useEffect(() => {
    if (hovered || dragging) return;
    const id = window.setInterval(() => {
      animateToTarget(Math.round(targetRef.current) + 1);
    }, 4600);
    return () => window.clearInterval(id);
  }, [hovered, dragging]);

  const getStepPx = () => {
    const width = containerRef.current?.clientWidth || 720;
    return Math.max(190, Math.min(380, width * 0.36));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    setDragging(true);
    dragStartXRef.current = e.clientX;
    dragStartPosRef.current = posRef.current;
    lastXRef.current = e.clientX;
    lastTimeRef.current = performance.now();
    dragVelocityRef.current = 0;
    velRef.current = 0;
    didDragRef.current = false;
    targetRef.current = posRef.current;
    ensureAnimationLoop();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if unsupported
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) {
      const now = performance.now();
      const stepPx = getStepPx();
      const totalDx = e.clientX - dragStartXRef.current;
      if (Math.abs(totalDx) > 5) didDragRef.current = true;

      // Desplazamiento 100% continuo e infinito (puedes pasar varias tarjetas sin soltar el mouse)
      const nextPos = dragStartPosRef.current - totalDx / stepPx;
      targetRef.current = nextPos;

      const dtMs = now - lastTimeRef.current;
      if (dtMs > 4) {
        const instantVel = -((e.clientX - lastXRef.current) / stepPx) / (dtMs / 1000);
        // Promedio exponencial de velocidad para inercia sedosa al soltar
        dragVelocityRef.current = dragVelocityRef.current * 0.55 + instantVel * 0.45;
        lastXRef.current = e.clientX;
        lastTimeRef.current = now;
      }
      return;
    }

    if (compact) return;
    const r = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ rx: -ny * 4, ry: nx * 5.5 });
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    // Proyectar destino natural según velocidad del gesto (momentum / flick)
    const clampedVel = Math.max(-7, Math.min(7, dragVelocityRef.current));
    const projected = posRef.current + clampedVel * 0.17;
    const snapped = Math.round(projected);

    velRef.current = clampedVel * 0.55;
    targetRef.current = snapped;
    ensureAnimationLoop();

    window.setTimeout(() => {
      didDragRef.current = false;
    }, 90);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 16) return;
    const now = Date.now();
    if (now - wheelLockRef.current < 340) return;
    wheelLockRef.current = now;
    animateToTarget(Math.round(targetRef.current) + (e.deltaX > 0 ? 1 : -1));
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onWheel={handleWheel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setTilt({ rx: 0, ry: 0 });
      }}
      style={{ perspective: '1650px' }}
      className={`relative mx-auto w-full touch-pan-y ${
        dragging ? 'cursor-grabbing' : 'cursor-grab'
      } ${
        compact
          ? 'max-w-[840px] h-[220px] sm:h-[270px]'
          : 'max-w-[1140px] h-[270px] sm:h-[400px] lg:h-[470px]'
      } flex items-end justify-center select-none`}
    >
      <div
        className="relative w-full h-full flex items-end justify-center transition-transform duration-300 ease-out"
        style={{
          transform: dragging
            ? 'rotateX(0deg) rotateY(0deg)'
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {REAL_SYSTEM_SCREENS.map((screen, idx) => {
          // Distancia circular continua en [-total/2, +total/2] respecto a `position`
          const normPos = ((position % total) + total) % total;
          let d = idx - normPos;
          if (d > total / 2) d -= total;
          if (d < -total / 2) d += total;

          const absD = Math.abs(d);
          const centerProximity = Math.max(0, 1 - absD);
          const isVisuallyCenter = absD < 0.45;
          const isVisible = absD < 1.9;

          // Interpolación continua 100% GPU (sin saltos de ancho ni reflows)
          const txPct = d * (53 + spread * 0.14);
          const tyPx = absD * (13 + spread * 0.12) - centerProximity * lift * 0.45;
          const tzPx = 24 - Math.min(2, absD) * 88;
          const rotY = Math.max(-18, Math.min(18, -d * 13));
          const scale = Math.max(0.68, 1 - Math.min(1.5, absD) * 0.185);
          const opacity =
            absD >= 1.85
              ? 0
              : absD <= 1
                ? 1 - absD * 0.28
                : Math.max(0, 0.72 * (1 - (absD - 1) / 0.85));
          const zIndex = Math.round(50 - absD * 18);

          return (
            <div
              key={screen.id}
              onClick={() => {
                if (didDragRef.current) return;
                if (isVisuallyCenter) {
                  onSelectScreen?.(screen.id);
                } else {
                  animateToTarget(Math.round(posRef.current + d));
                }
              }}
              style={{
                transform: `translate3d(${txPct}%, ${tyPx}px, ${tzPx}px) rotateY(${rotY}deg) scale(${scale})`,
                opacity,
                zIndex,
                pointerEvents: isVisible ? 'auto' : 'none',
                boxShadow:
                  centerProximity > 0.5
                    ? '0 42px 110px -14px rgba(0,0,0,0.95), 0 0 95px -28px rgba(37,99,235,0.6)'
                    : '0 30px 80px rgba(0,0,0,0.85)',
              }}
              className={`absolute bottom-3 w-[94%] sm:w-[68%] rounded-[22px] p-1.5 sm:p-2 aspect-[16/10] overflow-hidden will-change-transform ${
                isVisuallyCenter
                  ? 'bg-gradient-to-b from-blue-300/[0.18] via-[#0E1729]/90 to-[#080B12]'
                  : 'bg-[#0A101C]/90'
              } group`}
            >
              <div className="relative w-full h-full rounded-[16px] overflow-hidden bg-[#071121] border border-white/[0.08]">
                <img
                  src={screen.image}
                  alt={`${screen.label} real de 360PARTES`}
                  draggable={false}
                  className="w-full h-full object-cover object-left-top pointer-events-none select-none transition-transform duration-500 group-hover:scale-[1.02]"
                />
                {isVisuallyCenter && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent animate-pm-sheen"
                  />
                )}
                {!isVisuallyCenter && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 ${
                      d < 0
                        ? 'bg-gradient-to-tr from-[#080B12]/72 via-transparent to-transparent'
                        : 'bg-gradient-to-tl from-[#080B12]/72 via-transparent to-transparent'
                    }`}
                  />
                )}
                {!compact && isVisuallyCenter && (
                  <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#080B12]/80 border border-blue-400/30 backdrop-blur-md text-[11px] font-medium text-blue-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                    {screen.label} · Entorno demo
                  </div>
                )}
                {!isVisuallyCenter && (
                  <span
                    className={`absolute bottom-3 ${
                      d < 0 ? 'left-3' : 'right-3'
                    } px-2.5 py-1 rounded-full bg-[#080B12]/80 border border-white/15 text-[11px] font-medium text-blue-100 backdrop-blur-md`}
                  >
                    {screen.label}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Fusión orgánica inferior hacia el fondo #080B12 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-2 h-24 z-30 bg-gradient-to-t from-[#080B12] via-[#080B12]/75 to-transparent"
      />
    </div>
  );
}

/* ============================================================================
   3B. GALERÍA ANIMADA DE PANTALLAS REALES DEL SISTEMA (AUTO-PLAY + CROSSFADE + THUMBNAILS)
============================================================================ */
export function RealSystemGallery({
  onOpenLightbox,
}: {
  onOpenLightbox: (screenId: string) => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % REAL_SYSTEM_SCREENS.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [playing]);

  const current = REAL_SYSTEM_SCREENS[activeIdx];
  const handlePrev = () =>
    setActiveIdx((i) => (i - 1 + REAL_SYSTEM_SCREENS.length) % REAL_SYSTEM_SCREENS.length);
  const handleNext = () =>
    setActiveIdx((i) => (i + 1) % REAL_SYSTEM_SCREENS.length);

  return (
    <section
      id="pantallas"
      className="scroll-mt-20 py-14 lg:py-20 bg-[#080B12] relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-[60%] -translate-x-1/2 -translate-y-1/2 w-[960px] h-[460px] rounded-full bg-[#2563EB]/[0.14] blur-[150px]"
      />

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)] gap-5 xl:gap-7 items-stretch">
          {/* COLUMNA IZQUIERDA: Encabezado + selector vertical de módulos + controles */}
          <SlideReveal direction="left" distance={84} className="flex flex-col justify-between gap-4 min-w-0">
              <div className="space-y-2">
                <span className="inline-block text-[11px] font-mono uppercase tracking-[0.16em] text-[#60A5FA]">
                  Pantallas reales del software
                </span>
                <h2 className="font-landing text-[28px] sm:text-[34px] lg:text-[32px] xl:text-[36px] font-medium tracking-[-0.02em] leading-[1.08] text-white">
                  Así se ve 360PARTES operando en vivo
                </h2>
              </div>

              {/* Lista interactiva de pantallas en escritorio */}
              <div className="hidden lg:flex flex-col gap-2 my-auto">
                {REAL_SYSTEM_SCREENS.map((scr, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={scr.id}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => setActiveIdx(idx)}
                      className={`group relative w-full text-left rounded-2xl border px-3 py-2.5 transition-all duration-300 cursor-pointer overflow-hidden ${
                        isActive
                          ? 'bg-[#121C30] border-[#38BDF8]/55 shadow-[0_14px_34px_-14px_rgba(56,189,248,0.4)]'
                          : 'bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05] hover:border-white/[0.15]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-14 h-9 rounded-lg overflow-hidden shrink-0 border bg-[#071121] transition ${
                            isActive
                              ? 'border-[#38BDF8]/60'
                              : 'border-white/[0.08] opacity-75 group-hover:opacity-100'
                          }`}
                        >
                          <img
                            src={scr.image}
                            alt={scr.label}
                            loading="lazy"
                            className="w-full h-full object-cover object-left-top"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`text-[14px] font-medium truncate transition ${
                                isActive ? 'text-white' : 'text-white/75 group-hover:text-white'
                              }`}
                            >
                              {scr.label}
                            </span>
                            <span
                              className={`text-[11px] font-mono shrink-0 ${
                                isActive ? 'text-[#60A5FA]' : 'text-white/35'
                              }`}
                            >
                              0{idx + 1}
                            </span>
                          </div>
                          {isActive ? (
                            <p className="text-[12px] leading-[1.4] text-[#9BA5B8] mt-1 line-clamp-2">
                              {scr.subtitle}
                            </p>
                          ) : (
                            <p className="text-[11px] text-white/40 truncate mt-0.5">{scr.badge}</p>
                          )}
                        </div>
                      </div>

                      {isActive && (
                        <div className="absolute inset-x-0 bottom-0 h-[2.5px] bg-white/10">
                          <div
                            key={`${scr.id}-${playing}`}
                            className={`h-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8] ${
                              playing ? 'animate-pm-bar-fill' : 'w-full'
                            }`}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Selector compacto horizontal para móvil / tablet */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 lg:hidden">
                {REAL_SYSTEM_SCREENS.map((scr, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={scr.id}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => setActiveIdx(idx)}
                      className={`relative text-left rounded-xl px-3 py-2 border transition cursor-pointer overflow-hidden ${
                        isActive
                          ? 'bg-[#121C30] border-[#38BDF8]/60 text-white'
                          : 'bg-white/[0.03] border-white/[0.08] text-white/65 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[12px] font-medium truncate">{scr.label}</span>
                        <span className="text-[10px] font-mono text-[#60A5FA]/80">0{idx + 1}</span>
                      </div>
                      {isActive && (
                        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/10">
                          <div
                            key={`${scr.id}-${playing}-m`}
                            className={`h-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8] ${
                              playing ? 'animate-pm-bar-fill' : 'w-full'
                            }`}
                          />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Barra inferior de controles */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-no-auto-icon="true"
                    onClick={() => setPlaying((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.10] text-[12px] font-medium text-blue-100 transition cursor-pointer"
                  >
                    {playing ? <Pause size={12} /> : <Play size={12} />}
                    {playing ? 'Pausar' : 'Reanudar'}
                  </button>
                  <button
                    type="button"
                    data-no-auto-icon="true"
                    aria-label="Pantalla anterior"
                    onClick={handlePrev}
                    className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.10] text-blue-100 inline-flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    data-no-auto-icon="true"
                    aria-label="Siguiente pantalla"
                    onClick={handleNext}
                    className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/[0.10] text-blue-100 inline-flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => onOpenLightbox(current.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2563EB] hover:bg-[#3B82F6] text-[12px] font-medium text-white transition cursor-pointer shadow-[0_8px_24px_-8px_rgba(37,99,235,0.75)]"
                >
                  <Maximize2 size={12} /> Pantalla completa
                </button>
              </div>
          </SlideReveal>

          {/* COLUMNA DERECHA: Escenario panorámico amplio con captura en vivo */}
          <SlideReveal direction="right" distance={84} delay={80} className="min-w-0 rounded-[24px] bg-[#0E1420] border border-white/[0.09] p-2.5 sm:p-3.5 shadow-[0_36px_100px_-24px_rgba(0,0,0,0.9)] flex flex-col justify-between">
              <div className="flex items-center justify-between gap-3 px-2 pb-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8] shrink-0" />
                  <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#60A5FA] shrink-0">
                    {current.badge}
                  </span>
                  <span className="text-white/25 hidden sm:inline">·</span>
                  <h3 className="text-[13px] sm:text-[14px] font-medium text-white truncate hidden sm:block">
                    {current.title}
                  </h3>
                </div>
                <span className="text-[12px] font-mono text-white/45 shrink-0">
                  0{activeIdx + 1} / 0{REAL_SYSTEM_SCREENS.length}
                </span>
              </div>

              <div
                onClick={() => onOpenLightbox(current.id)}
                className="relative aspect-[16/10] w-full rounded-[16px] overflow-hidden bg-[#071121] border border-blue-400/20 cursor-pointer group"
              >
                <img
                  key={current.id}
                  src={current.image}
                  alt={current.title}
                  className="w-full h-full object-cover object-left-top animate-pm-screen-enter group-hover:scale-[1.012] transition-transform duration-700"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#071121]/80 via-transparent to-transparent"
                />
                <div className="pointer-events-none absolute right-3.5 bottom-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#080B12]/80 backdrop-blur-md border border-white/15 text-[11px] font-medium text-white/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Maximize2 size={11} /> Ampliar vista
                </div>
              </div>

              {/* Descripción visible solo en móvil/tablet debajo de la captura */}
              <div className="mt-2.5 px-1.5 lg:hidden">
                <div className="text-[14px] font-medium text-white">{current.title}</div>
                <p className="text-[12px] text-[#9BA5B8] mt-0.5">{current.subtitle}</p>
              </div>
          </SlideReveal>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   4. SECCIÓN ESPACIAL 4 ESQUINAS (BAND 5 DE PAYMARK)
============================================================================ */
export function AmbientSpatialShowcase({
  whatsappHref,
}: {
  whatsappHref: string;
}) {
  return (
    <section className="relative py-28 sm:py-36 lg:py-[210px] overflow-hidden bg-[#080B12]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] rounded-full bg-[#1D4ED8]/[0.20] blur-[140px]"
      />

      <svg
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 w-full h-full opacity-25"
        viewBox="0 0 1440 760"
        fill="none"
      >
        <path d="M0 190 H240 L290 240 H440" stroke="url(#pmCircuitL)" strokeWidth="1" />
        <path d="M0 540 H210 L260 490 H410" stroke="url(#pmCircuitL)" strokeWidth="1" />
        <path d="M1440 200 H1190 L1140 250 H990" stroke="url(#pmCircuitR)" strokeWidth="1" />
        <path d="M1440 530 H1210 L1160 480 H1010" stroke="url(#pmCircuitR)" strokeWidth="1" />
        <defs>
          <linearGradient id="pmCircuitL" x1="0" y1="0" x2="440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#3B82F6" stopOpacity="0" />
            <stop offset="0.5" stopColor="#60A5FA" stopOpacity="0.55" />
            <stop offset="1" stopColor="#60A5FA" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pmCircuitR" x1="1440" y1="0" x2="990" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#38BDF8" stopOpacity="0" />
            <stop offset="0.5" stopColor="#38BDF8" stopOpacity="0.55" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* 4 mini-vistas flotantes en las 4 esquinas */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 max-w-[1440px] mx-auto"
      >
        <div className="absolute top-14 left-6 xl:left-12 w-[270px] rounded-2xl bg-[#0E1420]/80 border border-white/[0.08] overflow-hidden backdrop-blur-md opacity-75 animate-pm-float-a shadow-2xl">
          <img src="/images/ui-kanban.webp?v=1" alt="" className="w-full h-24 object-cover object-left-top opacity-80" />
          <div className="p-3 flex items-center justify-between text-[11px]">
            <span className="text-slate-300">Pipeline Cotizaciones</span>
            <span className="text-sky-400 font-mono">Kanban</span>
          </div>
        </div>

        <div className="absolute bottom-14 left-8 xl:left-16 w-[285px] rounded-2xl bg-[#0E1420]/80 border border-white/[0.08] p-4 backdrop-blur-md opacity-75 animate-pm-float-b shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Ingresos Consolidados</span>
            <span className="text-[10.5px] text-emerald-400">+32.4%</span>
          </div>
          <div className="text-[22px] font-medium text-white tabular-nums mt-1">$42.8M</div>
          <svg viewBox="0 0 240 52" className="w-full h-12 mt-2" fill="none">
            <path
              d="M2 44 C 42 40, 62 22, 95 28 C 132 34, 155 12, 190 15 C 212 17, 226 6, 238 4"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M2 44 C 42 40, 62 22, 95 28 C 132 34, 155 12, 190 15 C 212 17, 226 6, 238 4 L238 52 L2 52 Z"
              fill="url(#pmSplineFill)"
            />
            <defs>
              <linearGradient id="pmSplineFill" x1="0" y1="0" x2="0" y2="52" gradientUnits="userSpaceOnUse">
                <stop stopColor="#2563EB" stopOpacity="0.35" />
                <stop offset="1" stopColor="#2563EB" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="absolute top-16 right-8 xl:right-14 w-[265px] rounded-2xl bg-[#0E1420]/80 border border-white/[0.08] p-4 backdrop-blur-md opacity-75 animate-pm-float-b shadow-2xl">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#2563EB]/20 border border-blue-400/30 flex items-center justify-center text-[#60A5FA]">
              <Check size={15} />
            </span>
            <div>
              <div className="text-[12px] font-medium text-white">Factura DIAN Aprobada</div>
              <div className="text-[10.5px] text-slate-400 font-mono">FE-001489 · CUFE OK</div>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex justify-between text-[11px] text-slate-400">
            <span>XML + PDF enviado</span>
            <span className="text-white font-mono">$1.185.000</span>
          </div>
        </div>

        <div className="absolute bottom-16 right-6 xl:right-14 w-[275px] rounded-2xl bg-[#0E1420]/80 border border-white/[0.08] overflow-hidden backdrop-blur-md opacity-75 animate-pm-float-a shadow-2xl">
          <img src="/images/ui-map.webp?v=1" alt="" className="w-full h-24 object-cover object-center opacity-80" />
          <div className="p-3 flex items-center justify-between text-[11px]">
            <span className="text-slate-300">Mapa Multi-Sede</span>
            <span className="text-emerald-400 font-mono">3 Sedes · GPS</span>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-[680px] mx-auto px-5 text-center space-y-6">
        <BlurReveal>
          <h2 className="font-landing text-[36px] sm:text-[46px] lg:text-[52px] font-medium tracking-[-0.025em] leading-[1.08] text-white">
            ¿Quién dijo que un ERP comercial tiene que ser complejo?
          </h2>
        </BlurReveal>
        <BlurReveal delay={80}>
          <p className="text-[16px] sm:text-[17.5px] text-[#9BA5B8] leading-[1.6] max-w-[540px] mx-auto">
            Diseñado para que cualquier cajero facture en segundos, mientras tú supervisas
            rentabilidad, bodegas, cartera y DIAN desde el computador o el celular.
          </p>
        </BlurReveal>
        <BlurReveal delay={140}>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <RollingPillButton to="/login" label="Empieza ahora" size="lg" />
            <RollingPillButton href={whatsappHref} label="Solicitar asesoría" variant="dark" size="lg" />
          </div>
        </BlurReveal>
      </div>
    </section>
  );
}

/* ============================================================================
   5. BENTO GRID ANIMADO 2-SOBRE-1 (BAND 6 DE PAYMARK)
============================================================================ */
export function AnimatedBentoGrid() {
  return (
    <section id="modulos" className="py-16 md:py-24 bg-[#080B12]">
      <div className="max-w-[1262px] mx-auto px-4 md:px-5 lg:px-10">
        <BlurReveal className="text-center max-w-[680px] mx-auto mb-14 space-y-3">
          <h2 className="font-landing text-[34px] sm:text-[44px] lg:text-[48px] font-medium tracking-[-0.02em] leading-[1.1] text-white">
            Tu operación conectada, cero fricción.
          </h2>
          <p className="text-[16px] text-[#9BA5B8]">
            Cada venta, cobro online, descarga de inventario y reporte BI ocurre en sincronía real.
          </p>
        </BlurReveal>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BlurReveal>
            <div className="relative h-[440px] sm:h-[465px] rounded-[32px] bg-[#0E1420] overflow-hidden p-7 sm:p-9 flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[360px] h-[220px] rounded-full bg-[#2563EB]/20 blur-[85px]"
              />

              <div className="relative z-10 flex-1 flex items-center justify-center">
                <div className="relative w-full max-w-[430px] flex items-center justify-between">
                  <div className="absolute left-[118px] right-[118px] top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-blue-500/20 via-sky-400/50 to-blue-500/20">
                    <span className="animate-pm-flow-dot absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#38BDF8] shadow-[0_0_18px_4px_rgba(56,189,248,0.85)]" />
                  </div>

                  <div className="relative z-10 w-[132px] sm:w-[148px] rounded-2xl bg-[#131C2E]/90 border border-white/[0.09] p-4 shadow-xl backdrop-blur-md">
                    <div className="w-8 h-8 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] flex items-center justify-center mb-3">
                      <ShoppingCart size={16} />
                    </div>
                    <div className="text-[11px] text-slate-400">Cobro POS / Link</div>
                    <div className="text-[16px] font-medium text-white tabular-nums mt-0.5">$189.000</div>
                  </div>

                  <div className="relative z-10 w-[132px] sm:w-[148px] rounded-2xl bg-[#131C2E]/90 border border-white/[0.09] p-4 shadow-xl backdrop-blur-md">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-3">
                      <Receipt size={16} />
                    </div>
                    <div className="text-[11px] text-slate-400">DIAN + Stock</div>
                    <div className="text-[15px] font-medium text-emerald-300 mt-0.5">Actualizado</div>
                  </div>
                </div>
              </div>

              <div className="relative z-10 space-y-1.5">
                <h3 className="font-landing text-[24px] font-medium tracking-[-0.015em] text-white">
                  Cobro y factura en un mismo paso
                </h3>
                <p className="text-[14.5px] text-[#9BA5B8] leading-relaxed">
                  Recibe pagos por Wompi, PSE, Nequi, Bre-B o efectivo y descuenta el inventario con
                  emisión DIAN automática.
                </p>
              </div>
            </div>
          </BlurReveal>

          <BlurReveal delay={90}>
            <div className="relative h-[440px] sm:h-[465px] rounded-[32px] bg-[#0E1420] overflow-hidden p-7 sm:p-9 flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 w-[300px] h-[240px] rounded-full bg-[#38BDF8]/16 blur-[85px]"
              />

              <div className="relative z-10 flex-1 flex items-center justify-center">
                <div className="relative w-[270px] h-[240px] flex items-center justify-center">
                  <div className="absolute w-[230px] h-[230px] rounded-full border border-dashed border-blue-300/15" />
                  <div className="absolute w-[155px] h-[155px] rounded-full border border-blue-300/15" />

                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-[#131D31] border border-blue-400/30 shadow-[0_0_45px_rgba(37,99,235,0.45)] flex items-center justify-center">
                    <img src="/logo.png" alt="360PARTES" className="w-9 h-9 object-contain" />
                  </div>

                  {[
                    { label: 'Inventario', icon: Package, pos: 'top-2 left-0', anim: 'animate-pm-float-a' },
                    { label: 'App Offline', icon: WifiOff, pos: 'top-5 right-0', anim: 'animate-pm-float-b' },
                    { label: 'Portal B2B', icon: ShieldCheck, pos: 'bottom-4 left-2', anim: 'animate-pm-float-b' },
                    { label: 'Reportes BI', icon: BarChart3, pos: 'bottom-2 right-1', anim: 'animate-pm-float-a' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className={`absolute ${item.pos} ${item.anim} inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#131C2E]/95 border border-white/[0.10] shadow-lg text-[12px] font-medium text-white`}
                      >
                        <span className="w-4 h-4 rounded-full bg-[#2563EB] flex items-center justify-center text-white">
                          <Icon size={10} />
                        </span>
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="relative z-10 space-y-1.5">
                <h3 className="font-landing text-[24px] font-medium tracking-[-0.015em] text-white">
                  Activa solo los módulos que necesitas
                </h3>
                <p className="text-[14.5px] text-[#9BA5B8] leading-relaxed">
                  Empieza con caja e inventario y habilita DIAN, Portal B2B, Cotizaciones Kanban o
                  Constructor BI a medida que creces.
                </p>
              </div>
            </div>
          </BlurReveal>

          <BlurReveal delay={140} className="lg:col-span-2">
            <div className="relative min-h-[380px] sm:min-h-[420px] rounded-[32px] bg-[#0E1420] overflow-hidden p-7 sm:p-10 flex flex-col justify-end">
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-20"
                viewBox="0 0 1200 420"
                fill="none"
              >
                {[60, 110, 160, 210, 260].map((y, idx) => (
                  <path
                    key={y}
                    d={`M-40 ${y} Q 300 ${y - 45 + idx * 8}, 620 ${y + 15} T 1240 ${y - 20}`}
                    stroke="#60A5FA"
                    strokeWidth="1"
                    strokeOpacity={0.38 - idx * 0.05}
                  />
                ))}
              </svg>

              <div className="relative z-10 flex items-center justify-center gap-5 sm:gap-7 pt-2 pb-10 overflow-hidden">
                {[
                  { name: 'Sede Barranquilla', sub: 'barranquilla.360partes.cloud', stat: '548 SKUs · Activa', icon: Building2 },
                  { name: 'Sede Medellín', sub: 'medellin.360partes.cloud', stat: 'Tarifa Mayorista -12%', icon: Smartphone },
                  { name: 'Bodega Bogotá', sub: 'bogota.360partes.cloud', stat: 'Traslados en vivo', icon: Package },
                ].map((branch, idx) => {
                  const Icon = branch.icon;
                  return (
                    <div
                      key={branch.name}
                      className={`w-[240px] sm:w-[290px] shrink-0 rounded-2xl p-5 bg-gradient-to-br from-[#172540] via-[#10192B] to-[#0A0F1A] border border-blue-300/[0.14] shadow-[0_25px_60px_rgba(0,0,0,0.65)] ${
                        idx === 1 ? 'animate-pm-drift z-10' : 'opacity-75 -rotate-6 hidden sm:block'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-5">
                        <span className="w-8 h-8 rounded-xl bg-blue-500/20 text-[#60A5FA] flex items-center justify-center">
                          <Icon size={16} />
                        </span>
                        <span className="text-[10.5px] font-mono text-emerald-400">ONLINE</span>
                      </div>
                      <div className="text-[16px] font-medium text-white">{branch.name}</div>
                      <div className="text-[11px] font-mono text-blue-200/65 mt-0.5">{branch.sub}</div>
                      <div className="mt-4 pt-3 border-t border-white/[0.08] text-[11.5px] text-slate-300">
                        {branch.stat}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0E1420] via-[#0E1420]/90 to-transparent z-10"
              />

              <div className="relative z-20 text-center max-w-[600px] mx-auto space-y-1.5">
                <h3 className="font-landing text-[26px] sm:text-[30px] font-medium tracking-[-0.02em] text-white">
                  Subdominio propio, marca blanca y control por sede
                </h3>
                <p className="text-[14.5px] text-[#9BA5B8]">
                  Cada negocio opera con sus colores, logo, plantillas de recibo, horarios, permisos
                  por rol y PIN de aprobación propios.
                </p>
              </div>
            </div>
          </BlurReveal>
        </div>
      </div>
    </section>
  );
}
