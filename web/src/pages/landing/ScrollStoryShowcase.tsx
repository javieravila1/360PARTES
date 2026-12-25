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
  deviceTx: number; // % horizontal (-23 a +23)
  deviceTy: number; // px vertical
  deviceScale: number;
  deviceRotY: number;
  deviceRotX: number;
  showPhone?: boolean;
  floatingPill: { label: string; value: string; tone: string };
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
    floatingPill: { label: 'Operación en vivo', value: 'Web + PC + Android', tone: 'text-blue-700 bg-white border-[#BFDBFE]' },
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
    deviceScale: 0.85,
    deviceRotY: -11,
    deviceRotX: 2,
    floatingPill: { label: 'Stock multi-sede', value: '248 referencias', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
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
    deviceScale: 0.85,
    deviceRotY: 11,
    deviceRotX: 2,
    showPhone: true,
    floatingPill: { label: 'Caja omnicanal', value: 'Modo Offline Activo', tone: 'text-blue-700 bg-blue-50 border-blue-200' },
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
    deviceScale: 0.86,
    deviceRotY: -10,
    deviceRotX: 1.5,
    floatingPill: { label: 'Validación DIAN', value: 'CUFE + XML OK', tone: 'text-sky-700 bg-sky-50 border-sky-200' },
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
    deviceScale: 0.87,
    deviceRotY: 9.5,
    deviceRotX: 1.5,
    floatingPill: { label: 'Utilidad neta', value: '+32.4% este mes', tone: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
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
    deviceScale: 0.97,
    deviceRotY: 0,
    deviceRotX: 0,
    floatingPill: { label: 'Control 360°', value: 'Multi-Sede en vivo', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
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
 * Experiencia unificada Hero -> Recorrido con desplazamiento continuo:
 * La imagen del sistema arranca CENTRADA en el Hero (pixel 0) y, conforme el usuario
 * hace scroll, se desprende y viaja de centro -> derecha -> izquierda -> derecha -> izquierda -> centro
 * cambiando de escala, perspectiva 3D y pantalla viva en tiempo real.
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

  // Teléfono Android aparece flotando en el capítulo POS (idx 2)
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
    <div id="inicio" className="relative bg-gradient-to-b from-[#EAF2FF] via-[#F4F8FF] to-white">
      {/* ==================== CABECERA HERO CENTRADA (PIXEL 0) ==================== */}
      <section className="relative overflow-hidden pt-[104px] pb-6 lg:pt-[118px] lg:pb-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[920px] h-[460px] rounded-full bg-[#2563EB]/[0.12] blur-[120px]"
        />

        <div className="relative z-10 w-full max-w-[1160px] mx-auto px-5 sm:px-8 text-center space-y-5">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/95 border border-[#C5DAFA] shadow-[0_8px_22px_-12px_rgba(29,78,216,0.28)]">
            <span className="w-2 h-2 rounded-full bg-[#1D4ED8] animate-pulse" />
            <span className="text-[12.5px] font-semibold text-[#1E3A8A]">
              Software Comercial, Inventario, POS Offline y DIAN para Colombia
            </span>
          </div>

          <h1 className="font-display text-[2.45rem] sm:text-[3.3rem] lg:text-[4.1rem] xl:text-[4.55rem] font-bold tracking-[-0.035em] leading-[1.03] text-[#0A224A]">
            Controla tu negocio{' '}
            <span className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0284C7] bg-clip-text text-transparent">
              de punta a punta
            </span>
          </h1>

          <p className="text-[16px] sm:text-[18px] text-[#3B5278] max-w-[700px] mx-auto leading-[1.58]">
            Vende en mostrador o desde Android sin internet, controla múltiples bodegas, emite
            facturas electrónicas DIAN y ofrece portal B2B a tus clientes — todo en un solo lugar.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] hover:from-[#1E40AF] hover:to-[#1D4ED8] text-white text-[15px] font-semibold shadow-[0_18px_36px_-12px_rgba(29,78,216,0.58)] transition active:scale-[0.98]"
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
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#EAF2FF] text-[#0A224A] border border-[#BDD4F7] text-[15px] font-semibold shadow-sm transition active:scale-[0.98]"
            >
              <MessageCircle size={17} className="text-[#16A34A]" />
              Contáctanos
            </a>
          </div>
        </div>
      </section>

      {/* ==================== PISTA SCROLLYTELLING ESCRITORIO (LA IMAGEN CENTRAL VIAJA AL HACER SCROLL) ==================== */}
      <section
        id="sistema"
        ref={trackRef}
        className="hidden lg:block relative w-full"
        style={{ height: `${count * 76}vh`, minHeight: '3400px' }}
      >
        <div className="sticky top-[74px] h-[calc(100vh-74px)] w-full overflow-hidden flex flex-col justify-between">
          {/* Halo de luz dinámico que sigue al dispositivo en su recorrido */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 w-[780px] h-[480px] rounded-full bg-[#2563EB]/[0.13] blur-[120px] will-change-transform"
            style={{
              transform: `translate3d(calc(-50% + ${tx * 1.25}%), calc(-50% + ${ty * 2}px), 0)`,
            }}
          />

          {/* Barra superior de capítulos + progreso continuo */}
          <div className="relative z-30 w-full max-w-[1640px] mx-auto px-8 pt-3">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/90 backdrop-blur-md border border-[#CFE0FA] shadow-sm">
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
                          ? 'bg-[#1D4ED8] text-white shadow-[0_8px_20px_-8px_rgba(29,78,216,0.65)]'
                          : 'text-[#314C78] hover:text-[#1D4ED8] hover:bg-[#EFF6FF]'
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 hover:bg-[#1D4ED8] text-[#0A224A] hover:text-white border border-[#CFE0FA] text-[12.5px] font-semibold shadow-sm transition cursor-pointer"
              >
                <Maximize2 size={13} /> Ampliar pantalla
              </button>
            </div>

            {/* Progreso continuo */}
            <div className="mt-2.5 h-[3px] w-full rounded-full bg-[#DCE9FC] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#38BDF8] rounded-full"
                style={{ width: `${Math.max(4, progress * 100)}%` }}
              />
            </div>
          </div>

          {/* Escenario principal donde la imagen se mueve y cambia de lado */}
          <div className="relative z-20 flex-1 w-full max-w-[1640px] mx-auto px-8 flex items-center justify-center">
            {/* Narrativa IZQUIERDA (cuando el equipo está a la derecha) */}
            <div
              className={`absolute left-8 xl:left-12 z-30 w-[355px] xl:w-[410px] transition-all duration-500 ease-out ${
                activeChapter.side === 'left'
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-8 pointer-events-none'
              }`}
            >
              <ChapterNarrativeCard chapter={activeChapter} />
            </div>

            {/* Narrativa DERECHA (cuando el equipo está a la izquierda) */}
            <div
              className={`absolute right-8 xl:right-12 z-30 w-[355px] xl:w-[410px] transition-all duration-500 ease-out ${
                activeChapter.side === 'right'
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-8 pointer-events-none'
              }`}
            >
              <ChapterNarrativeCard chapter={activeChapter} />
            </div>

            {/* IMAGEN / DISPOSITIVO CENTRAL QUE VIAJA CON EL SCROLL */}
            <div
              className="relative w-[820px] xl:w-[940px] 2xl:w-[1020px] will-change-transform"
              style={{
                transform: `perspective(1500px) translate3d(${tx}%, ${ty}px, 0) scale(${scale}) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Pill flotante superior con paralaje opuesto */}
              <div
                className={`absolute -top-5 right-6 z-40 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border shadow-md backdrop-blur-md text-[12px] font-bold transition-colors duration-300 ${activeChapter.floatingPill.tone}`}
                style={{
                  transform: `translate3d(${-tx * 0.55}px, ${-ty * 0.8}px, 42px)`,
                }}
              >
                <span className="w-2 h-2 rounded-full bg-current" />
                <span>{activeChapter.floatingPill.label}:</span>
                <span className="font-mono-num">{activeChapter.floatingPill.value}</span>
              </div>

              {/* Marco del dispositivo */}
              <div className="rounded-[24px] bg-gradient-to-b from-[#0E244A] to-[#071530] p-3 border border-[#315DA8]/65 shadow-[0_42px_90px_-24px_rgba(10,34,74,0.55)]">
                <div className="flex items-center justify-between px-3 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                  </div>
                  <div className="px-3.5 py-0.5 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-medium text-blue-100/85">
                    tuempresa.360partes.cloud · {activeChapter.badge}
                  </div>
                  <span className="text-[10.5px] font-mono-num text-blue-200/70">
                    {activeIdx + 1} / {count}
                  </span>
                </div>

                <div className="relative rounded-[15px] overflow-hidden border border-blue-400/25 bg-[#071121] min-h-[380px] xl:min-h-[435px]">
                  <DemoScreen view={activeChapter.id} />
                </div>
              </div>
              <div className="mx-auto w-[84%] h-[12px] rounded-b-2xl bg-gradient-to-b from-[#C3D8F7] to-[#8FB2E6] shadow-lg" />

              {/* Teléfono Android flotante que entra deslizándose en el capítulo POS */}
              <div
                className="pointer-events-none absolute -right-10 -bottom-6 z-40 w-[166px] xl:w-[186px] rounded-[26px] bg-[#0A1933] p-[5px] border-2 border-[#3B68B4]/75 shadow-[0_28px_55px_-14px_rgba(10,34,74,0.72)] will-change-transform"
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

          {/* Guía inferior: invitación a hacer scroll en el paso 0, resumen en paso final */}
          <div className="relative z-30 w-full max-w-[1260px] mx-auto px-8 pb-5 min-h-[78px] flex items-center justify-center">
            {activeIdx === 0 ? (
              <button
                type="button"
                data-no-auto-icon="true"
                onClick={() => jumpToChapter(1)}
                className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/95 border border-[#C6DAFA] shadow-sm text-[13px] font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF] transition cursor-pointer"
              >
                <span>Desliza hacia abajo para explorar cada módulo en movimiento</span>
                <ArrowDown size={15} className="animate-bounce" />
              </button>
            ) : activeChapter.side === 'center' ? (
              <div className="w-full rounded-2xl bg-white/95 backdrop-blur-md border border-[#CFE0FA] shadow-[0_14px_34px_-18px_rgba(29,78,216,0.28)] px-6 py-3.5 flex items-center justify-between gap-6">
                <div className="max-w-[680px]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                    {activeChapter.badge}
                  </div>
                  <h3 className="font-display text-[18px] font-bold text-[#0A224A]">
                    {activeChapter.title}
                  </h3>
                  <p className="text-[13px] text-[#475F86]">{activeChapter.description}</p>
                </div>
                <div className="hidden xl:flex flex-col gap-1 shrink-0">
                  {activeChapter.highlights.slice(0, 2).map((h) => (
                    <div key={h} className="flex items-center gap-2 text-[12px] font-medium text-[#15315E]">
                      <CheckCircle2 size={14} className="text-[#16A34A] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 border border-[#D4E3FA] text-[12px] font-medium text-[#475F86]">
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
                    ? 'bg-[#1D4ED8] text-white shadow-md'
                    : 'bg-white text-[#27416B] border border-[#CFE0FA]'
                }`}
              >
                <Icon size={13} /> {ch.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="rounded-[22px] bg-[#0B1C38] p-3 border border-[#1E3E75] shadow-xl">
          <div className="rounded-[14px] overflow-hidden border border-blue-400/25 bg-[#071121] min-h-[340px]">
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
    <div className="rounded-[24px] bg-white/95 backdrop-blur-xl border border-[#CFE0FA] shadow-[0_24px_55px_-22px_rgba(10,34,74,0.28)] p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F1FF] text-[#1D4ED8] text-[11.5px] font-bold">
          <Icon size={13} /> {chapter.badge}
        </span>
        <span className="font-mono-num text-[11.5px] font-bold text-[#64748B]">
          PASO {chapter.stepNumber}
        </span>
      </div>

      <h3 className="font-display text-[21px] xl:text-[23px] font-bold tracking-[-0.02em] leading-[1.18] text-[#0A224A]">
        {chapter.title}
      </h3>

      <p className="text-[14px] text-[#475F86] leading-relaxed">{chapter.description}</p>

      <ul className="space-y-2 pt-1 border-t border-[#E6EFFD]">
        {chapter.highlights.map((h) => (
          <li key={h} className="flex items-start gap-2 text-[13px] font-medium text-[#15315E]">
            <CheckCircle2 size={15} className="text-[#16A34A] shrink-0 mt-0.5" />
            <span>{h}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
