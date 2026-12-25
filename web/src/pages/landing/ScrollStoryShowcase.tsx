import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  MapPin,
  Maximize2,
  MessageCircle,
  Package,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { DemoScreen, MobileDemoScreen, type DemoViewId } from './DemoScreens';

export interface StoryChapter {
  id: DemoViewId;
  stepNumber: string;
  tabLabel: string;
  badge: string;
  title: string;
  description: string;
  highlights: string[];
  icon: typeof Package;
  side: 'center' | 'left' | 'right';
  deviceTx: number;
  deviceTy: number;
  deviceScale: number;
  deviceRotY: number;
  deviceRotX: number;
  showPhone?: boolean;
  floatingPill: { label: string; value: string; dotColor: string };
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'panel',
    stepNumber: '00',
    tabLabel: 'Vista General',
    badge: 'Plataforma Comercial 360°',
    title: 'Todo tu negocio sincronizado desde el primer segundo',
    description:
      'Ventas, inventario por bodega, facturación electrónica DIAN, pagos Wompi y app Android offline unidos en una sola plataforma.',
    highlights: [
      'Web, Escritorio Windows y App Android sincronizados',
      'Subdominio propio y marca blanca para tu empresa',
      'Listo para 1 local o una red de múltiples sedes',
    ],
    icon: Sparkles,
    side: 'center',
    deviceTx: 0,
    deviceTy: 0,
    deviceScale: 1.0,
    deviceRotY: 0,
    deviceRotX: 3.5,
    floatingPill: { label: 'Operación en vivo', value: 'Web + PC + Android', dotColor: '#38BDF8' },
  },
  {
    id: 'inventario',
    stepNumber: '01',
    tabLabel: 'Inventario',
    badge: 'Inventario y Multi-Bodega',
    title: 'Controla referencias, costos y existencias por bodega',
    description:
      'Consulta qué hay disponible en cada sede, recibe alertas de stock mínimo, aplica listas de precios por cliente o volumen e imprime códigos de barras.',
    highlights: [
      'Búsqueda instantánea por SKU, marca, OEM o código de barras',
      'Listas de precios mayoristas, VIP y descuentos por volumen',
      'Importación y exportación a Excel en segundos',
    ],
    icon: Package,
    side: 'left',
    deviceTx: 23,
    deviceTy: -8,
    deviceScale: 0.86,
    deviceRotY: -10.5,
    deviceRotX: 2,
    floatingPill: { label: 'Stock multi-sede', value: '248 referencias', dotColor: '#34D399' },
  },
  {
    id: 'pos',
    stepNumber: '02',
    tabLabel: 'Punto de Venta',
    badge: 'POS Web + App Android Offline',
    title: 'Factura en mostrador sin filas, incluso sin internet',
    description:
      'Cobra con lector de barras, aplica cupones o combos y sincroniza al instante entre el computador de caja y la app móvil Android con cola offline.',
    highlights: [
      'Sigue vendiendo offline y sincroniza al volver la red',
      'Efectivo, transferencia, tarjeta, Nequi, PSE y Bre-B',
      'Tickets térmicos 58mm / 80mm con tu logo y QR',
    ],
    icon: ShoppingCart,
    side: 'right',
    deviceTx: -23,
    deviceTy: 6,
    deviceScale: 0.86,
    deviceRotY: 10.5,
    deviceRotX: 2,
    showPhone: true,
    floatingPill: { label: 'Caja omnicanal', value: 'Modo Offline Activo', dotColor: '#60A5FA' },
  },
  {
    id: 'tickets',
    stepNumber: '03',
    tabLabel: 'DIAN y B2B',
    badge: 'Facturación DIAN · Factus · Portal B2B',
    title: 'Emite factura electrónica DIAN y cobra por WhatsApp',
    description:
      'Genera facturas con CUFE y QR legal, cotizaciones convertibles a venta en un clic, links de pago Wompi y portal B2B para tus clientes frecuentes.',
    highlights: [
      'Conexión directa DIAN UBL 2.1 o Factus API',
      'Envío automático de PDF y XML por correo y WhatsApp',
      'Portal de Clientes B2B: facturas, puntos y pago de saldos',
    ],
    icon: FileText,
    side: 'left',
    deviceTx: 23,
    deviceTy: -4,
    deviceScale: 0.87,
    deviceRotY: -9.5,
    deviceRotX: 1.5,
    floatingPill: { label: 'Validación DIAN', value: 'CUFE + XML OK', dotColor: '#38BDF8' },
  },
  {
    id: 'dashboard',
    stepNumber: '04',
    tabLabel: 'Analítica BI',
    badge: 'Finanzas y Constructor Visual BI',
    title: 'Utilidad real al instante y reportes a tu medida',
    description:
      'Cruza ventas por categoría, vendedor, sede o método de pago, arma tus propias gráficas en el Constructor BI y exporta libros contables en Excel.',
    highlights: [
      'Margen y utilidad real calculada por lote',
      'Constructor Visual BI con gráficas guardables',
      'Puente contable listo para Siigo, Alegra y World Office',
    ],
    icon: BarChart3,
    side: 'right',
    deviceTx: -22,
    deviceTy: 4,
    deviceScale: 0.88,
    deviceRotY: 9,
    deviceRotX: 1.5,
    floatingPill: { label: 'Utilidad neta', value: '+32.4% este mes', dotColor: '#818CF8' },
  },
  {
    id: 'mapa',
    stepNumber: '05',
    tabLabel: 'Multi-Sede',
    badge: 'Red Multi-Sede y Control Total',
    title: 'Supervisa sedes, empleados y sesiones desde un mapa',
    description:
      'Ubica cada sucursal con cobertura real, consulta stock entre bodegas, controla permisos y PIN de aprobación por rol y audita cada movimiento.',
    highlights: [
      'Personalización independiente por sede (logo, recibo y horario)',
      'Reglas de aprobación con PIN para gastos y descuentos altos',
      'Sesiones activas por dispositivo y copias de seguridad diarias',
    ],
    icon: MapPin,
    side: 'center',
    deviceTx: 0,
    deviceTy: 0,
    deviceScale: 0.98,
    deviceRotY: 0,
    deviceRotX: 0,
    floatingPill: { label: 'Control 360°', value: 'Multi-Sede en vivo', dotColor: '#34D399' },
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

interface HeroScrollExperienceProps {
  whatsappHref: string;
  onOpenLightbox: (viewId: DemoViewId) => void;
}

/**
 * Experiencia inmersiva en azul marino profundo (#060E1F / #071121 / #0A1E42):
 * las pantallas del sistema se funden orgánicamente con el fondo oscuro de la página
 * y se desplazan de centro -> derecha -> izquierda -> derecha -> izquierda -> centro con el scroll.
 */
export default function ScrollStoryShowcase({
  whatsappHref,
  onOpenLightbox,
}: HeroScrollExperienceProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [mobileIdx, setMobileIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq) setReducedMotion(mq.matches);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = -rect.top / totalScrollable;
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateProgress();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const count = STORY_CHAPTERS.length;
  const scaled = progress * (count - 1);
  const lowIdx = Math.min(count - 1, Math.floor(scaled));
  const highIdx = Math.min(count - 1, lowIdx + 1);
  const localT = smoothstep(scaled - lowIdx);
  const activeIdx = Math.min(count - 1, Math.round(scaled));
  const activeChapter = STORY_CHAPTERS[activeIdx];

  const from = STORY_CHAPTERS[lowIdx];
  const to = STORY_CHAPTERS[highIdx];

  const tx = reducedMotion ? 0 : lerp(from.deviceTx, to.deviceTx, localT);
  const ty = reducedMotion ? 0 : lerp(from.deviceTy, to.deviceTy, localT);
  const scale = reducedMotion ? 1 : lerp(from.deviceScale, to.deviceScale, localT);
  const rotY = reducedMotion ? 0 : lerp(from.deviceRotY, to.deviceRotY, localT);
  const rotX = reducedMotion ? 0 : lerp(from.deviceRotX, to.deviceRotX, localT);

  const phoneStrength = Math.max(0, 1 - Math.abs(scaled - 2) * 1.35);

  const jumpToChapter = (idx: number) => {
    setMobileIdx(idx);
    const el = trackRef.current;
    if (!el || window.innerWidth < 1024) return;
    const rect = el.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = docTop + (idx / (count - 1)) * totalScrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const mobileChapter = STORY_CHAPTERS[mobileIdx];

  return (
    <div
      id="inicio"
      className="relative bg-gradient-to-b from-[#060E1F] via-[#071121] to-[#0A1E42] text-white"
    >
      {/* Luz atmosférica superior que une el fondo con el sistema */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[540px] rounded-full bg-[#1D4ED8]/[0.20] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[260px] right-[8%] w-[520px] h-[420px] rounded-full bg-[#0284C7]/[0.14] blur-[130px]"
      />

      {/* ==================== HERO CENTRADO SOBRE AZUL OSCURO PROFUNDO ==================== */}
      <section className="relative overflow-hidden pt-[108px] pb-6 lg:pt-[122px] lg:pb-8">
        <div className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/[0.06] border border-blue-300/20 backdrop-blur-md shadow-[0_10px_30px_-12px_rgba(37,99,235,0.45)]">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
            <span className="text-[12.5px] font-semibold text-blue-100">
              Software Comercial, Inventario, POS Offline y DIAN para Colombia
            </span>
          </div>

          <h1 className="font-display text-[2.45rem] sm:text-[3.35rem] lg:text-[4.15rem] xl:text-[4.65rem] font-bold tracking-[-0.035em] leading-[1.03] text-white">
            Controla tu negocio{' '}
            <span className="bg-gradient-to-r from-[#60A5FA] via-[#38BDF8] to-[#93C5FD] bg-clip-text text-transparent">
              de punta a punta
            </span>
          </h1>

          <p className="text-[16px] sm:text-[18px] text-blue-100/75 max-w-[700px] mx-auto leading-[1.6]">
            Vende en mostrador o desde Android sin internet, controla múltiples bodegas, emite
            facturas electrónicas DIAN y ofrece portal B2B a tus clientes — todo en un solo lugar.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:from-[#3B82F6] hover:to-[#2563EB] text-white text-[15px] font-semibold shadow-[0_18px_38px_-10px_rgba(37,99,235,0.7)] transition active:scale-[0.98]"
            >
              Empieza ahora
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/[0.07] hover:bg-white/[0.13] text-white border border-blue-300/25 backdrop-blur-md text-[15px] font-semibold transition active:scale-[0.98]"
            >
              <MessageCircle size={17} className="text-[#4ADE80]" />
              Contáctanos
            </a>
          </div>
        </div>
      </section>

      {/* ==================== PISTA SCROLLYTELLING: IMÁGENES FUNDIDAS CON EL FONDO AZUL OSCURO ==================== */}
      <section
        id="sistema"
        ref={trackRef}
        className="hidden lg:block relative w-full"
        style={{ height: `${count * 76}vh`, minHeight: '3400px' }}
      >
        <div className="sticky top-[74px] h-[calc(100vh-74px)] w-full overflow-hidden flex flex-col justify-between">
          {/* Resplandor radial azul marino/eléctrico que acompaña el movimiento de la interfaz */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 w-[920px] h-[560px] rounded-full bg-gradient-to-tr from-[#1D4ED8]/[0.26] via-[#2563EB]/[0.18] to-[#38BDF8]/[0.12] blur-[130px] will-change-transform"
            style={{
              transform: `translate3d(calc(-50% + ${tx * 1.25}%), calc(-50% + ${ty * 2}px), 0)`,
            }}
          />

          {/* Barra superior de capítulos sobre vidrio azul oscuro */}
          <div className="relative z-30 w-full max-w-[1640px] mx-auto px-8 pt-3">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#0B1933]/80 backdrop-blur-xl border border-blue-400/20 shadow-[0_12px_30px_-14px_rgba(0,0,0,0.65)]">
                {STORY_CHAPTERS.map((ch, idx) => {
                  const Icon = ch.icon;
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => jumpToChapter(idx)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#2563EB] text-white shadow-[0_8px_22px_-6px_rgba(37,99,235,0.85)]'
                          : 'text-blue-200/75 hover:text-white hover:bg-white/[0.07]'
                      }`}
                    >
                      <Icon size={13} />
                      <span>{ch.tabLabel}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-no-auto-icon="true"
                onClick={() => onOpenLightbox(activeChapter.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.07] hover:bg-[#2563EB] text-blue-100 hover:text-white border border-blue-400/25 backdrop-blur-md text-[12.5px] font-semibold transition cursor-pointer"
              >
                <Maximize2 size={13} /> Ampliar pantalla
              </button>
            </div>

            <div className="mt-2.5 h-[3px] w-full rounded-full bg-white/[0.08] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#93C5FD] rounded-full shadow-[0_0_12px_rgba(56,189,248,0.65)]"
                style={{ width: `${Math.max(4, progress * 100)}%` }}
              />
            </div>
          </div>

          {/* Escenario inmersivo donde la interfaz hace parte del fondo */}
          <div className="relative z-20 flex-1 w-full max-w-[1640px] mx-auto px-8 flex items-center justify-center">
            {/* Narrativa IZQUIERDA (cristal oscuro translúcido) */}
            <div
              className={`absolute left-8 xl:left-12 z-30 w-[355px] xl:w-[410px] transition-all duration-500 ease-out ${
                activeChapter.side === 'left'
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-8 pointer-events-none'
              }`}
            >
              <ChapterNarrativeCard chapter={activeChapter} />
            </div>

            {/* Narrativa DERECHA (cristal oscuro translúcido) */}
            <div
              className={`absolute right-8 xl:right-12 z-30 w-[355px] xl:w-[410px] transition-all duration-500 ease-out ${
                activeChapter.side === 'right'
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-8 pointer-events-none'
              }`}
            >
              <ChapterNarrativeCard chapter={activeChapter} />
            </div>

            {/* PANTALLA DEL SISTEMA FUNDIDA DIRECTAMENTE CON EL FONDO AZUL OSCURO */}
            <div
              className="relative w-[840px] xl:w-[960px] 2xl:w-[1040px] will-change-transform"
              style={{
                transform: `perspective(1500px) translate3d(${tx}%, ${ty}px, 0) scale(${scale}) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Pill flotante translúcida */}
              <div
                className="absolute -top-5 right-6 z-40 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0C1D3A]/90 border border-blue-400/30 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.7)] backdrop-blur-xl text-[12px] font-bold text-blue-100"
                style={{
                  transform: `translate3d(${-tx * 0.55}px, ${-ty * 0.8}px, 42px)`,
                }}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: activeChapter.floatingPill.dotColor }}
                />
                <span className="text-blue-200/80">{activeChapter.floatingPill.label}:</span>
                <span className="font-mono-num text-white">{activeChapter.floatingPill.value}</span>
              </div>

              {/* Superficie sin marco tosco: borde luminoso fino + fusión inferior hacia #071121 */}
              <div className="relative rounded-[24px] bg-[#071121]/85 p-2.5 border border-blue-400/20 shadow-[0_40px_110px_-20px_rgba(3,10,24,0.95),0_0_80px_-25px_rgba(37,99,235,0.45)] backdrop-blur-sm">
                <div className="flex items-center justify-between px-3 pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]/85" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]/85" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]/85" />
                  </div>
                  <div className="px-3.5 py-0.5 rounded-full bg-white/[0.06] border border-blue-300/15 text-[11px] font-medium text-blue-200/80">
                    tuempresa.360partes.cloud · {activeChapter.badge}
                  </div>
                  <span className="text-[10.5px] font-mono-num text-blue-300/70">
                    {activeIdx + 1} / {count}
                  </span>
                </div>

                <div className="relative rounded-[16px] overflow-hidden border border-blue-400/15 bg-[#071121] min-h-[385px] xl:min-h-[440px]">
                  <DemoScreen view={activeChapter.id} />
                  {/* Degradado sutil inferior para que la pantalla se funda orgánicamente en el fondo */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#071121] via-[#071121]/35 to-transparent"
                  />
                </div>
              </div>

              {/* Teléfono Android flotante que entra deslizándose en el capítulo POS */}
              <div
                className="pointer-events-none absolute -right-10 -bottom-6 z-40 w-[166px] xl:w-[186px] rounded-[26px] bg-[#08152B]/95 p-[5px] border border-blue-400/35 shadow-[0_30px_65px_-12px_rgba(0,0,0,0.85),0_0_40px_-10px_rgba(56,189,248,0.4)] will-change-transform"
                style={{
                  opacity: phoneStrength,
                  transform: `translate3d(${(1 - phoneStrength) * 60}px, ${(1 - phoneStrength) * 35}px, 55px) scale(${0.86 + phoneStrength * 0.14})`,
                }}
              >
                <div className="mx-auto w-12 h-1 rounded-full bg-white/25 mb-1.5" />
                <div className="rounded-[20px] overflow-hidden aspect-[9/16] bg-[#091529]">
                  <MobileDemoScreen />
                </div>
              </div>
            </div>
          </div>

          {/* Guía inferior translúcida */}
          <div className="relative z-30 w-full max-w-[1260px] mx-auto px-8 pb-5 min-h-[78px] flex items-center justify-center">
            {activeIdx === 0 ? (
              <button
                type="button"
                data-no-auto-icon="true"
                onClick={() => jumpToChapter(1)}
                className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/[0.07] hover:bg-white/[0.13] border border-blue-300/25 backdrop-blur-md text-[13px] font-semibold text-blue-100 transition cursor-pointer"
              >
                <span>Desliza hacia abajo para explorar cada módulo en movimiento</span>
                <ArrowDown size={15} className="animate-bounce text-[#38BDF8]" />
              </button>
            ) : activeChapter.side === 'center' ? (
              <div className="w-full rounded-2xl bg-[#0B1933]/85 backdrop-blur-xl border border-blue-400/20 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.65)] px-6 py-3.5 flex items-center justify-between gap-6">
                <div className="max-w-[680px]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#60A5FA]">
                    {activeChapter.badge}
                  </div>
                  <h3 className="font-display text-[18px] font-bold text-white">
                    {activeChapter.title}
                  </h3>
                  <p className="text-[13px] text-blue-100/75">{activeChapter.description}</p>
                </div>
                <div className="hidden xl:flex flex-col gap-1 shrink-0">
                  {activeChapter.highlights.slice(0, 2).map((h) => (
                    <div key={h} className="flex items-center gap-2 text-[12px] font-medium text-blue-100/90">
                      <CheckCircle2 size={14} className="text-[#34D399] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.05] border border-blue-300/15 text-[12px] font-medium text-blue-200/80">
                <span>Recorrido interactivo · Paso {activeIdx} de {count - 1} · Sigue bajando</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== VERSIÓN MÓVIL / TABLET (< lg) ==================== */}
      <section className="lg:hidden w-full max-w-[1000px] mx-auto px-5 sm:px-8 pt-4 pb-16 space-y-5">
        <div className="flex flex-wrap justify-center gap-2">
          {STORY_CHAPTERS.map((ch, idx) => {
            const Icon = ch.icon;
            const isActive = idx === mobileIdx;
            return (
              <button
                key={ch.id}
                type="button"
                data-no-auto-icon="true"
                onClick={() => setMobileIdx(idx)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-md'
                    : 'bg-white/[0.07] text-blue-100 border border-blue-300/20'
                }`}
              >
                <Icon size={13} /> {ch.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="rounded-[22px] bg-[#071121]/90 p-2.5 border border-blue-400/20 shadow-2xl">
          <div className="rounded-[14px] overflow-hidden border border-blue-400/15 bg-[#071121] min-h-[340px]">
            <DemoScreen view={mobileChapter.id} compact />
          </div>
        </div>

        <ChapterNarrativeCard chapter={mobileChapter} />
      </section>
    </div>
  );
}

function ChapterNarrativeCard({ chapter }: { chapter: StoryChapter }) {
  const Icon = chapter.icon;
  return (
    <div className="rounded-[24px] bg-[#0B1933]/82 backdrop-blur-xl border border-blue-400/20 shadow-[0_28px_65px_-20px_rgba(0,0,0,0.75)] p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/25 text-[#60A5FA] text-[11.5px] font-bold">
          <Icon size={13} /> {chapter.badge}
        </span>
        <span className="font-mono-num text-[11.5px] font-bold text-blue-200/60">
          PASO {chapter.stepNumber}
        </span>
      </div>

      <h3 className="font-display text-[21px] xl:text-[23px] font-bold tracking-[-0.02em] leading-[1.18] text-white">
        {chapter.title}
      </h3>

      <p className="text-[14px] text-blue-100/75 leading-relaxed">{chapter.description}</p>

      <ul className="space-y-2 pt-2 border-t border-blue-300/15">
        {chapter.highlights.map((h) => (
          <li key={h} className="flex items-start gap-2 text-[13px] font-medium text-blue-100/90">
            <CheckCircle2 size={15} className="text-[#34D399] shrink-0 mt-0.5" />
            <span>{h}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
