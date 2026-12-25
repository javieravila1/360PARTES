import { useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  FileText,
  Layers,
  MapPin,
  Maximize2,
  Package,
  ShoppingCart,
  Smartphone,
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
  side: 'center' | 'left' | 'right'; // dónde aparece la tarjeta narrativa
  deviceTx: number; // % horizontal del dispositivo (-22 a +22)
  deviceTy: number; // px vertical sutil
  deviceScale: number;
  deviceRotY: number; // deg 3D
  deviceRotX: number; // deg 3D
  showPhone?: boolean;
  floatingPill: { label: string; value: string; tone: string };
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'inventario',
    stepNumber: '01',
    tabLabel: 'Inventario',
    badge: 'Inventario y Multi-Bodega',
    title: 'Todas tus referencias, costos y existencias bajo control',
    description:
      'Consulta existencias por sede en tiempo real, alertas de stock mínimo, listas de precios mayoristas y etiquetas de código de barras sin hojas de cálculo.',
    highlights: [
      'Búsqueda instantánea por SKU, marca, OEM o código de barras',
      'Listas de precios automáticas por cliente o volumen',
      'Importación y exportación a Excel en segundos',
    ],
    icon: Package,
    side: 'center',
    deviceTx: 0,
    deviceTy: 0,
    deviceScale: 1.0,
    deviceRotY: 0,
    deviceRotX: 2.5,
    floatingPill: { label: 'Stock sincronizado', value: '248 referencias', tone: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  },
  {
    id: 'pos',
    stepNumber: '02',
    tabLabel: 'Punto de Venta',
    badge: 'POS Web + App Android Offline',
    title: 'Factura en mostrador sin filas, incluso si falla internet',
    description:
      'Cobra con lector de barras, aplica cupones o combos y sincroniza al instante entre el computador de caja y la app móvil Android con modo offline.',
    highlights: [
      'Ventas en cola offline con sincronización automática',
      'Efectivo, transferencia, tarjeta, Nequi, PSE y Bre-B',
      'Tickets térmicos 58mm / 80mm con logo y QR de tu marca',
    ],
    icon: ShoppingCart,
    side: 'left',
    deviceTx: 21,
    deviceTy: -6,
    deviceScale: 0.88,
    deviceRotY: -9.5,
    deviceRotX: 2,
    showPhone: true,
    floatingPill: { label: 'Omnicanal en vivo', value: 'PC + Android', tone: 'text-blue-700 bg-blue-50 border-blue-200' },
  },
  {
    id: 'tickets',
    stepNumber: '03',
    tabLabel: 'DIAN y Pagos',
    badge: 'Facturación Electrónica DIAN · Factus',
    title: 'Emite factura legal DIAN y cobra por WhatsApp en un clic',
    description:
      'Envía facturas electrónicas con CUFE y código QR válido, notas crédito, cotizaciones convertibles a venta y links de pago Wompi desde la misma pantalla.',
    highlights: [
      'Conexión directa DIAN UBL 2.1 o mediante Factus API',
      'Envío automático de PDF y XML por correo y WhatsApp',
      'Portal B2B para que tus clientes descarguen facturas y paguen saldos',
    ],
    icon: FileText,
    side: 'right',
    deviceTx: -21,
    deviceTy: 4,
    deviceScale: 0.88,
    deviceRotY: 9.5,
    deviceRotX: 1.5,
    floatingPill: { label: 'Validación legal', value: 'DIAN · CUFE OK', tone: 'text-sky-700 bg-sky-50 border-sky-200' },
  },
  {
    id: 'dashboard',
    stepNumber: '04',
    tabLabel: 'Analítica BI',
    badge: 'Reportes Financieros y Constructor BI',
    title: 'Conoce tu utilidad real y arma tus propios reportes',
    description:
      'Visualiza ventas por vendedor, categoría, sede y método de pago. Construye gráficas personalizadas, guárdalas y exporta libros contables listos para tu contador.',
    highlights: [
      'Utilidad bruta y neta calculada sobre costo real de lote',
      'Constructor Visual BI con gráficas de barras, líneas y torta',
      'Puente contable listo para Siigo, Alegra y World Office',
    ],
    icon: BarChart3,
    side: 'left',
    deviceTx: 20,
    deviceTy: -4,
    deviceScale: 0.9,
    deviceRotY: -8,
    deviceRotX: 2,
    floatingPill: { label: 'Margen en vivo', value: '+32.4% utilidad', tone: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
  },
  {
    id: 'mapa',
    stepNumber: '05',
    tabLabel: 'Multi-Sede',
    badge: 'Cobertura Multi-Sede y Control Total',
    title: 'Supervisa todas tus bodegas y empleados desde un lugar',
    description:
      'Ubica tus sucursales en el mapa, consulta stock disponible en sedes cercanas, controla sesiones activas por dispositivo y personaliza permisos por rol.',
    highlights: [
      'Subdominio propio (tuempresa.360partes.cloud) y marca blanca',
      'Permisos granulares y horarios laborales para empleados',
      'Auditoría completa y respaldos automáticos diarios',
    ],
    icon: MapPin,
    side: 'center',
    deviceTx: 0,
    deviceTy: 0,
    deviceScale: 0.98,
    deviceRotY: 0,
    deviceRotX: 0,
    floatingPill: { label: 'Operación 360°', value: '4 sedes activas', tone: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

interface ScrollStoryShowcaseProps {
  onOpenLightbox: (viewId: DemoViewId) => void;
}

export default function ScrollStoryShowcase({ onOpenLightbox }: ScrollStoryShowcaseProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0); // 0..1 across desktop scroll track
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
      const clamped = Math.max(0, Math.min(1, raw));
      setProgress(clamped);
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

  // Teléfono flotante aparece suave durante el capítulo 2 (POS omnicanal)
  const phoneStrength = Math.max(0, 1 - Math.abs(scaled - 1) * 1.45);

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
    <section
      id="sistema"
      className="relative bg-gradient-to-b from-white via-[#F4F8FF] to-white border-b border-[#D7E6FC]"
    >
      {/* Cabecera introductoria */}
      <div className="w-full max-w-[2080px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12 pt-20 lg:pt-24 pb-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[740px]">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F1FF] text-[#1D4ED8] text-[12px] font-bold mb-3">
              <Layers size={13} /> Recorrido interactivo del sistema
            </div>
            <h2 className="font-display text-[2.1rem] sm:text-[2.85rem] font-bold tracking-[-0.03em] leading-[1.08] text-[#0A224A]">
              Desliza y descubre cómo <span className="text-[#1D4ED8]">360PARTES</span> mueve toda tu operación
            </h2>
          </div>
          <p className="text-[15.5px] text-[#475F86] max-w-[460px] leading-relaxed">
            A medida que bajas por la página, la interfaz recorre cada módulo clave con datos
            demostrativos: inventario, caja, DIAN, analítica BI y red de sedes.
          </p>
        </div>
      </div>

      {/* ==================== VERSIÓN ESCRITORIO: SCROLLYTELLING CONTINUO ==================== */}
      <div
        ref={trackRef}
        className="hidden lg:block relative w-full"
        style={{ height: `${count * 78}vh`, minHeight: '2800px' }}
      >
        <div className="sticky top-[74px] h-[calc(100vh-74px)] w-full overflow-hidden flex flex-col justify-between">
          {/* Halo de fondo que acompaña el desplazamiento del equipo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[480px] rounded-full bg-[#2563EB]/[0.11] blur-[110px] will-change-transform"
            style={{
              transform: `translate3d(calc(-50% + ${tx * 1.15}%), calc(-50% + ${ty * 2}px), 0)`,
            }}
          />

          {/* Barra superior de capítulos + progreso continuo */}
          <div className="relative z-30 w-full max-w-[1640px] mx-auto px-8 pt-5">
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1.5 p-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#CFE0FA] shadow-sm">
                {STORY_CHAPTERS.map((ch, idx) => {
                  const Icon = ch.icon;
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => jumpToChapter(idx)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#1D4ED8] text-white shadow-[0_8px_20px_-8px_rgba(29,78,216,0.65)]'
                          : 'text-[#314C78] hover:text-[#1D4ED8] hover:bg-[#EFF6FF]'
                      }`}
                    >
                      <Icon size={13} />
                      <span>{ch.stepNumber} · {ch.tabLabel}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => onOpenLightbox(activeChapter.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/95 hover:bg-[#1D4ED8] text-[#0A224A] hover:text-white border border-[#CFE0FA] text-[12.5px] font-semibold shadow-sm transition cursor-pointer"
              >
                <Maximize2 size={13} /> Ampliar vista
              </button>
            </div>

            {/* Línea de progreso continua */}
            <div className="mt-3 h-[3px] w-full rounded-full bg-[#DCE9FC] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#38BDF8] rounded-full"
                style={{ width: `${Math.max(4, progress * 100)}%` }}
              />
            </div>
          </div>

          {/* Escenario central: Dispositivo móvil + tarjetas narrativas alternas */}
          <div className="relative z-20 flex-1 w-full max-w-[1640px] mx-auto px-8 flex items-center justify-center">
            {/* Tarjeta narrativa IZQUIERDA (visible en capítulos con side === 'left') */}
            <div
              className={`absolute left-8 xl:left-12 z-30 w-[350px] xl:w-[400px] transition-all duration-500 ease-out ${
                activeChapter.side === 'left'
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-8 pointer-events-none'
              }`}
            >
              <ChapterNarrativeCard chapter={activeChapter} />
            </div>

            {/* Tarjeta narrativa DERECHA (visible en capítulos con side === 'right') */}
            <div
              className={`absolute right-8 xl:right-12 z-30 w-[350px] xl:w-[400px] transition-all duration-500 ease-out ${
                activeChapter.side === 'right'
                  ? 'opacity-100 translate-y-0 pointer-events-auto'
                  : 'opacity-0 translate-y-8 pointer-events-none'
              }`}
            >
              <ChapterNarrativeCard chapter={activeChapter} />
            </div>

            {/* DISPOSITIVO CENTRAL QUE SE MUEVE, INCLINA Y CAMBIA DE POSICIÓN AL HACER SCROLL */}
            <div
              className="relative w-[780px] xl:w-[900px] 2xl:w-[980px] will-change-transform"
              style={{
                transform: `perspective(1500px) translate3d(${tx}%, ${ty}px, 0) scale(${scale}) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* Pill flotante superior con efecto parallax */}
              <div
                className={`absolute -top-5 right-6 z-40 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border shadow-md backdrop-blur-md text-[12px] font-bold transition-colors duration-300 ${activeChapter.floatingPill.tone}`}
                style={{
                  transform: `translate3d(${-tx * 0.45}px, ${-ty * 0.6}px, 36px)`,
                }}
              >
                <span className="w-2 h-2 rounded-full bg-current" />
                <span>{activeChapter.floatingPill.label}:</span>
                <span className="font-mono-num">{activeChapter.floatingPill.value}</span>
              </div>

              {/* Marco tipo portátil premium */}
              <div className="rounded-[24px] bg-gradient-to-b from-[#0E244A] to-[#081733] p-3 border border-[#2C569E]/60 shadow-[0_38px_80px_-22px_rgba(10,34,74,0.52)]">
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
                    {activeChapter.stepNumber} / 0{count}
                  </span>
                </div>

                {/* Pantalla viva sincronizada al capítulo actual */}
                <div className="relative rounded-[15px] overflow-hidden border border-blue-400/25 bg-[#071121] min-h-[380px] xl:min-h-[430px]">
                  <DemoScreen view={activeChapter.id} />
                </div>
              </div>
              <div className="mx-auto w-[84%] h-[12px] rounded-b-2xl bg-gradient-to-b from-[#C3D8F7] to-[#8FB2E6] shadow-lg" />

              {/* Teléfono Android que entra deslizándose en el capítulo POS Omnicanal */}
              <div
                className="pointer-events-none absolute -left-10 -bottom-6 z-40 w-[166px] xl:w-[186px] rounded-[26px] bg-[#0A1933] p-[5px] border-2 border-[#3B68B4]/75 shadow-[0_28px_55px_-14px_rgba(10,34,74,0.7)] will-change-transform"
                style={{
                  opacity: phoneStrength,
                  transform: `translate3d(${(1 - phoneStrength) * -55}px, ${(1 - phoneStrength) * 35}px, 50px) scale(${0.86 + phoneStrength * 0.14})`,
                }}
              >
                <div className="mx-auto w-12 h-1 rounded-full bg-white/25 mb-1.5" />
                <div className="rounded-[20px] overflow-hidden aspect-[9/16] bg-[#091529]">
                  <MobileDemoScreen />
                </div>
              </div>
            </div>
          </div>

          {/* Banda inferior centrada para capítulos con side === 'center' */}
          <div className="relative z-30 w-full max-w-[1280px] mx-auto px-8 pb-6 min-h-[96px] flex items-center justify-center">
            {activeChapter.side === 'center' ? (
              <div className="w-full rounded-2xl bg-white/95 backdrop-blur-md border border-[#CFE0FA] shadow-[0_14px_34px_-18px_rgba(29,78,216,0.28)] px-6 py-4 flex items-center justify-between gap-6">
                <div className="max-w-[680px]">
                  <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                    Paso {activeChapter.stepNumber} · {activeChapter.badge}
                  </div>
                  <h3 className="font-display text-[19px] font-bold text-[#0A224A] mt-0.5">
                    {activeChapter.title}
                  </h3>
                  <p className="text-[13.5px] text-[#475F86] mt-0.5">{activeChapter.description}</p>
                </div>
                <div className="hidden xl:flex flex-col gap-1.5 shrink-0">
                  {activeChapter.highlights.slice(0, 2).map((h) => (
                    <div key={h} className="flex items-center gap-2 text-[12.5px] font-medium text-[#15315E]">
                      <CheckCircle2 size={14} className="text-[#16A34A] shrink-0" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 border border-[#D4E3FA] text-[12px] font-medium text-[#475F86]">
                <Smartphone size={13} className="text-[#1D4ED8]" />
                Sigue bajando para recorrer el siguiente módulo ({activeIdx + 1} de {count})
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== VERSIÓN MÓVIL / TABLET (< lg): LIMPIA Y FLUIDA ==================== */}
      <div className="lg:hidden w-full max-w-[1000px] mx-auto px-5 sm:px-8 pb-16 space-y-5">
        <div className="flex flex-wrap gap-2">
          {STORY_CHAPTERS.map((ch, idx) => {
            const Icon = ch.icon;
            const isActive = idx === mobileIdx;
            return (
              <button
                key={ch.id}
                type="button"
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

        <ChapterNarrativeCard chapter={mobileChapter} />

        <div className="rounded-[22px] bg-[#0B1C38] p-3 border border-[#1E3E75] shadow-xl">
          <div className="rounded-[14px] overflow-hidden border border-blue-400/25 bg-[#071121] min-h-[340px]">
            <DemoScreen view={mobileChapter.id} compact />
          </div>
        </div>
      </div>
    </section>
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
