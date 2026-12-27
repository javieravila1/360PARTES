import { useEffect, useRef, useState } from 'react';
import { Building2, CheckCircle2, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

/* ============================================================================
   1. SLIDE-REVEAL DIRECCIONAL (TRANSICIÓN CONVERGENTE IZQ <-> DER ESTILO VINAPP)
============================================================================ */
export function SlideReveal({
  children,
  direction = 'up',
  delay = 0,
  immediate = false,
  distance = 88,
  className = '',
}: {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up';
  delay?: number;
  immediate?: boolean;
  distance?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (immediate) {
      let raf1 = 0;
      let raf2 = 0;
      raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => setVisible(true));
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
      };
    }

    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [immediate]);

  const hiddenTransform =
    direction === 'left'
      ? `translate3d(-${distance}px, 0, 0)`
      : direction === 'right'
        ? `translate3d(${distance}px, 0, 0)`
        : `translate3d(0, ${Math.round(distance * 0.45)}px, 0)`;

  return (
    <div
      ref={ref}
      style={{
        transform: visible ? 'translate3d(0, 0, 0)' : hiddenTransform,
        opacity: visible ? 1 : 0,
        transition: `transform 900ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity 780ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: 'transform, opacity',
      }}
      className={className}
    >
      {children}
    </div>
  );
}

/* ============================================================================
   2. SECCIÓN VIDEO DEMOSTRATIVO DEL SISTEMA COMPLETO (#demo)
============================================================================ */
interface VideoChapter {
  num: string;
  label: string;
  time: number;
}

const VIDEO_CHAPTERS: VideoChapter[] = [
  { num: '01', label: 'Analítica BI', time: 3.6 },
  { num: '02', label: 'POS Offline', time: 9.1 },
  { num: '03', label: 'Inventario', time: 14.6 },
  { num: '04', label: 'Constructor BI', time: 20.1 },
  { num: '05', label: 'Cotizaciones', time: 25.6 },
  { num: '06', label: 'Mapa & B2B', time: 31.1 },
];

function toYouTubeEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  }
  return null;
}

export function ProductDemoVideoSection({
  demoVideoUrl,
}: {
  demoVideoUrl?: string | null;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  const ytEmbed = toYouTubeEmbedUrl(demoVideoUrl);

  const handleStartVideo = () => {
    setHasStarted(true);
    const v = videoRef.current;
    if (v) {
      v.play().catch(() => {});
    }
  };

  const jumpToChapter = (time: number) => {
    const v = videoRef.current;
    if (!v) return;
    setHasStarted(true);
    v.currentTime = time;
    v.play().catch(() => {});
  };

  const activeChapterIdx = (() => {
    let idx = 0;
    for (let i = 0; i < VIDEO_CHAPTERS.length; i++) {
      if (currentTime >= VIDEO_CHAPTERS[i].time - 0.3) idx = i;
    }
    return idx;
  })();

  return (
    <section
      id="demo"
      className="scroll-mt-20 relative py-16 md:py-24 overflow-hidden bg-gradient-to-b from-[#0A1328] via-[#10204A] to-[#080B12] border-y border-white/[0.07]"
    >
      {/* Arcos concéntricos decorativos a la izquierda (firma visual limpia en azul cobalto) */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 -translate-y-1/2 w-[520px] h-[520px] opacity-25"
        viewBox="0 0 520 520"
        fill="none"
      >
        {[120, 165, 210, 255, 300, 345].map((r) => (
          <circle
            key={r}
            cx="80"
            cy="260"
            r={r}
            stroke="url(#demoArcGrad)"
            strokeWidth="1.2"
          />
        ))}
        <defs>
          <linearGradient id="demoArcGrad" x1="0" y1="0" x2="520" y2="520" gradientUnits="userSpaceOnUse">
            <stop stopColor="#60A5FA" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0.1" />
          </linearGradient>
        </defs>
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[420px] rounded-full bg-[#2563EB]/25 blur-[140px]"
      />

      <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10">
        <SlideReveal direction="left" className="text-center max-w-[780px] mx-auto mb-9 md:mb-11">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.08] border border-blue-300/25 text-[11.5px] font-mono uppercase tracking-[0.15em] text-[#93C5FD]">
            <Sparkles size={12} /> Demo oficial · Sistema completo en 40 segundos
          </span>
          <h2 className="font-landing mt-4 text-[30px] sm:text-[40px] lg:text-[44px] font-medium tracking-[-0.02em] leading-[1.1] text-white">
            El único POS y ERP que no te deja tirado en horas pico
          </h2>
          <p className="mt-3 text-[15px] sm:text-[17px] text-blue-100/75 leading-[1.55]">
            Olvídate del software lento, cierres que se descuadran y ventas perdidas sin internet.
            Mira cómo opera todo tu negocio desde una sola plataforma.
          </p>
        </SlideReveal>

        <SlideReveal direction="right" delay={100}>
          <div className="rounded-[26px] bg-[#070C17]/90 border border-blue-300/20 p-2.5 sm:p-4 shadow-[0_38px_110px_-22px_rgba(0,0,0,0.92)]">
            <div className="relative aspect-video w-full rounded-[18px] overflow-hidden bg-[#050912] border border-white/[0.08]">
              {ytEmbed ? (
                <iframe
                  src={ytEmbed}
                  title="Demo completa de 360PARTES"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              ) : (
                <>
                  <video
                    ref={videoRef}
                    src="/videos/360partes-demo.mp4?v=1"
                    poster="/images/demo-video-poster.webp?v=1"
                    controls={hasStarted}
                    playsInline
                    preload="metadata"
                    onPlay={() => setHasStarted(true)}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    className="w-full h-full object-cover"
                  />

                  {!hasStarted && (
                    <button
                      type="button"
                      data-no-auto-icon="true"
                      onClick={handleStartVideo}
                      aria-label="Reproducir video demostrativo de 360PARTES"
                      className="group absolute inset-0 flex flex-col items-center justify-center bg-[#060B16]/45 hover:bg-[#060B16]/30 transition-colors duration-300 cursor-pointer"
                    >
                      <span className="relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-white shadow-[0_0_55px_rgba(56,189,248,0.7)] group-hover:scale-110 transition-transform duration-300">
                        <span className="absolute inset-0 rounded-full bg-[#38BDF8]/40 animate-ping opacity-45" />
                        <Play size={34} className="ml-1 fill-white relative z-10" />
                      </span>
                      <span className="mt-4 px-4 py-1.5 rounded-full bg-[#080B12]/80 backdrop-blur-md border border-white/15 text-[13px] font-medium text-white">
                        Ver recorrido completo · 0:40
                      </span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Capítulos interactivos para saltar directo al módulo deseado */}
            {!ytEmbed && (
              <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                {VIDEO_CHAPTERS.map((chap, idx) => {
                  const isCurrent = hasStarted && activeChapterIdx === idx;
                  return (
                    <button
                      key={chap.num}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => jumpToChapter(chap.time)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                        isCurrent
                          ? 'bg-[#17284B] border-[#38BDF8]/60 text-white'
                          : 'bg-white/[0.03] border-white/[0.07] text-blue-100/70 hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      <span className="text-[11px] font-mono text-[#60A5FA] shrink-0">
                        {chap.num}
                      </span>
                      <span className="text-[12px] font-medium truncate">{chap.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </SlideReveal>
      </div>
    </section>
  );
}

/* ============================================================================
   3. SECCIÓN DE NEGOCIOS Y EMPRESAS QUE USAN 360PARTES (#clientes)
============================================================================ */
export interface ShowcaseBusinessItem {
  name: string;
  logo_url?: string | null;
  color: string;
  sector: string;
}

export const FALLBACK_SHOWCASE_BUSINESSES: ShowcaseBusinessItem[] = [
  { name: 'Rectificadora JB', color: '#1D4ED8', sector: 'Ferretería & Taller' },
  { name: 'MOTOKRAND', color: '#2563EB', sector: 'Repuestos Motos' },
  { name: 'IMBRA', color: '#0EA5E9', sector: 'Autopartes' },
  { name: 'DINASTÍA', color: '#F59E0B', sector: 'Distribuidora' },
  { name: 'VITRIX', color: '#10B981', sector: 'Comercio & Stock' },
  { name: 'DURAMAX', color: '#8B5CF6', sector: 'Repuestos & Lubricantes' },
  { name: 'DARROW', color: '#06B6D4', sector: 'Autopartes' },
  { name: 'MAPACHE', color: '#EC4899', sector: 'Moto Store' },
  { name: 'MERLIN', color: '#3B82F6', sector: 'Suministros' },
  { name: 'GUIVAIM', color: '#14B8A6', sector: 'Repuestos' },
  { name: 'CORONA', color: '#F97316', sector: 'Distribuidora' },
  { name: 'CASARELLA', color: '#6366F1', sector: 'Retail' },
];

function getInitials(name: string): string {
  const words = name
    .replace(/[^A-Za-zÀ-ÿ0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return '360';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function BusinessMedallion({ item }: { item: ShowcaseBusinessItem }) {
  const [imgError, setImgError] = useState(false);
  const showLogo = Boolean(item.logo_url) && !imgError;

  return (
    <div className="group flex flex-col items-center text-center w-[144px] sm:w-[158px] shrink-0">
      <div
        className="relative w-[104px] h-[104px] sm:w-[116px] sm:h-[116px] rounded-full flex items-center justify-center p-2.5 transition-all duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.04]"
        style={{
          background: showLogo
            ? '#FFFFFF'
            : `radial-gradient(circle at 30% 25%, ${item.color}E8 0%, ${item.color}55 58%, #0C1324 100%)`,
          boxShadow: `0 16px 38px -16px ${item.color}99, inset 0 1px 0 rgba(255,255,255,0.28)`,
          border: `1.5px solid ${showLogo ? 'rgba(255,255,255,0.85)' : `${item.color}80`}`,
        }}
      >
        {showLogo ? (
          <img
            src={item.logo_url!}
            alt={item.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-contain rounded-full"
          />
        ) : (
          <div className="flex flex-col items-center justify-center px-1.5">
            <span className="font-landing text-[26px] sm:text-[28px] font-semibold tracking-tight text-white leading-none drop-shadow">
              {getInitials(item.name)}
            </span>
            <span className="mt-1.5 text-[9.5px] font-mono uppercase tracking-[0.12em] text-white/90 line-clamp-1 max-w-[88px]">
              {item.name}
            </span>
          </div>
        )}
      </div>

      <div className="mt-3 text-[13.5px] font-medium text-white group-hover:text-[#93C5FD] transition-colors line-clamp-1">
        {item.name}
      </div>
      <div className="text-[11px] text-[#8E9BB0] line-clamp-1 mt-0.5">{item.sector}</div>
    </div>
  );
}

export function TrustedBusinessesSection({
  businesses,
  totalBusinesses,
}: {
  businesses: ShowcaseBusinessItem[];
  totalBusinesses: number;
}) {
  const list = businesses.length > 0 ? businesses : FALLBACK_SHOWCASE_BUSINESSES;
  const targetCount = Math.max(totalBusinesses || list.length, list.length);

  const sectionRef = useRef<HTMLElement>(null);
  const [displayCount, setDisplayCount] = useState(0);
  const [counted, setCounted] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || counted) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setCounted(true);
        obs.disconnect();
        const start = performance.now();
        const dur = 1100;
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          setDisplayCount(Math.max(1, Math.round(eased * targetCount)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [targetCount, counted]);

  useEffect(() => {
    if (counted) setDisplayCount(targetCount);
  }, [targetCount, counted]);

  return (
    <section
      id="clientes"
      ref={sectionRef}
      className="scroll-mt-20 py-16 md:py-24 bg-[#080B12] relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[300px] rounded-full bg-[#1D4ED8]/[0.12] blur-[130px]"
      />

      <div className="relative z-10 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10">
        <SlideReveal direction="up" className="text-center max-w-[780px] mx-auto">
          <h2 className="font-landing text-[28px] sm:text-[38px] lg:text-[42px] font-medium tracking-[-0.02em] leading-[1.16] text-white">
            Implementar un sistema en tu negocio puede tomar meses.{' '}
            <span className="bg-gradient-to-r from-[#FBBF24] via-[#F59E0B] to-[#60A5FA] bg-clip-text text-transparent">
              En el nuestro solo minutos.
            </span>
          </h2>

          {/* Cápsula contador animado estilo VinApp */}
          <div className="mt-7 inline-flex items-center gap-3 px-8 py-3 rounded-full bg-[#0E1628] border-2 border-[#3B82F6]/60 shadow-[0_14px_40px_-14px_rgba(59,130,246,0.65)]">
            <Building2 size={22} className="text-[#60A5FA]" />
            <span className="font-mono text-[32px] sm:text-[38px] font-bold tracking-tight text-white tabular-nums leading-none">
              +{displayCount || targetCount}
            </span>
          </div>

          <p className="mt-3.5 text-[16px] sm:text-[18px] font-medium text-blue-100/85">
            Negocios, sedes y empresas operando con 360PARTES
          </p>
        </SlideReveal>

        {/* Carrusel continuo fluido de medallones de negocios reales */}
        <SlideReveal direction="right" delay={120} className="mt-12 relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-[#080B12] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-[#080B12] to-transparent"
          />
          <div className="overflow-hidden py-3">
            <div className="animate-pm-marquee items-start gap-6 sm:gap-9 hover:[animation-play-state:paused]">
              {[...list, ...list].map((item, idx) => (
                <BusinessMedallion key={`${item.name}-${idx}`} item={item} />
              ))}
            </div>
          </div>
        </SlideReveal>

        {/* CTA sutil para sumarse */}
        <SlideReveal direction="left" delay={180} className="mt-9 text-center">
          <div className="inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13.5px] text-[#9BA5B8]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" /> Subdominio y marca propios
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 size={14} className="text-emerald-400" /> Activación automática en línea
            </span>
            <Link
              to="/registro"
              className="text-[#60A5FA] hover:text-[#93C5FD] font-medium underline underline-offset-4 transition"
            >
              Suma tu negocio hoy →
            </Link>
          </div>
        </SlideReveal>
      </div>
    </section>
  );
}
