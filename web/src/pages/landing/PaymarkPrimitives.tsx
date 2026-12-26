import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  Check,
  FileCheck2,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  WifiOff,
} from 'lucide-react';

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
   3. HERO 3-CARD LAYERED DARK METALLIC FAN (FUNDIDO CON EL FONDO AZUL OSCURO)
============================================================================ */
export function HeroThreeCardFan({
  scrollY = 0,
  compact = false,
  onInspectDemo,
}: {
  scrollY?: number;
  compact?: boolean;
  onInspectDemo?: () => void;
}) {
  const parallaxCenter = Math.min(28, scrollY * 0.04);
  const parallaxSide = Math.min(44, scrollY * 0.075);

  return (
    <div
      className={`relative mx-auto w-full ${
        compact ? 'max-w-[780px] h-[220px] sm:h-[260px]' : 'max-w-[960px] h-[270px] sm:h-[360px] lg:h-[410px]'
      } flex items-end justify-center select-none`}
    >
      {/* Tarjeta lateral IZQUIERDA (recedida en el fondo oscuro) */}
      <div
        className="hidden sm:flex flex-col justify-between absolute left-0 bottom-4 w-[46%] aspect-[16/10] rounded-[20px] p-5 bg-gradient-to-br from-[#0F182A] via-[#0B1220] to-[#070B14] border border-white/[0.08] shadow-[0_30px_70px_rgba(0,0,0,0.8)] overflow-hidden transition-transform duration-150"
        style={{
          transform: `translate3d(${-parallaxSide * 0.35}px, ${parallaxSide * 0.25}px, 0)`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -left-10 w-44 h-44 rounded-full bg-[#2563EB]/20 blur-[50px]"
        />
        <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-medium text-blue-300/90">
            <ShoppingCart size={13} /> POS · Caja #1
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px]">
            Offline OK
          </span>
        </div>
        <div className="relative z-10 space-y-2">
          <div className="text-[11px] text-slate-400">Ventas del día</div>
          <div className="text-[26px] font-medium tracking-[-0.02em] text-white tabular-nums">
            $4.820.500
          </div>
          <div className="flex items-end gap-1.5 h-10 pt-1">
            {[38, 62, 48, 84, 70, 95, 76].map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-t-sm bg-gradient-to-t from-[#1D4ED8]/40 to-[#60A5FA]/80"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Tarjeta lateral DERECHA (recedida en el fondo oscuro) */}
      <div
        className="hidden sm:flex flex-col justify-between absolute right-0 bottom-4 w-[46%] aspect-[16/10] rounded-[20px] p-5 bg-gradient-to-bl from-[#101A2E] via-[#0B1220] to-[#070B14] border border-white/[0.08] shadow-[0_30px_70px_rgba(0,0,0,0.8)] overflow-hidden transition-transform duration-150"
        style={{
          transform: `translate3d(${parallaxSide * 0.35}px, ${parallaxSide * 0.25}px, 0)`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -right-8 w-44 h-44 rounded-full bg-[#38BDF8]/18 blur-[50px]"
        />
        <div className="relative z-10 flex items-center justify-between text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-medium text-sky-300/90">
            <FileCheck2 size={13} /> DIAN · Factus
          </span>
          <span className="text-[10px] font-mono text-slate-400">UBL 2.1</span>
        </div>
        <div className="relative z-10 space-y-2.5">
          {[
            { n: 'FE-001482 · Taller El Rayo', v: '$890.000', ok: true },
            { n: 'FE-001483 · Costa Norte', v: '$1.420.000', ok: true },
            { n: 'Wompi Link · Nequi', v: '$315.000', ok: true },
          ].map((row) => (
            <div
              key={row.n}
              className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.05]"
            >
              <span className="text-slate-300 truncate pr-2">{row.n}</span>
              <span className="font-mono text-white font-medium shrink-0">{row.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* TARJETA CENTRAL PROTAGONISTA (metálica azul-obsidiana con luz volumétrica diagonal) */}
      <div
        onClick={onInspectDemo}
        className={`relative z-20 w-[94%] sm:w-[62%] aspect-[16/10] rounded-[22px] p-6 sm:p-7 bg-gradient-to-br from-[#162544] via-[#0E1729] to-[#080C15] border border-blue-300/[0.16] shadow-[0_38px_100px_-12px_rgba(0,0,0,0.92),0_0_90px_-30px_rgba(37,99,235,0.55)] overflow-hidden flex flex-col justify-between ${
          onInspectDemo ? 'cursor-pointer group' : ''
        }`}
        style={{
          transform: `translate3d(0, ${-parallaxCenter * 0.4}px, 0)`,
        }}
      >
        {/* Rayo de luz volumétrico azul-cobalto interno (efecto Paymark adaptado a azul) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-gradient-to-br from-[#60A5FA]/35 via-[#2563EB]/25 to-transparent blur-[55px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 w-80 h-64 rounded-full bg-[#38BDF8]/18 blur-[65px]"
        />
        {/* Filo especular superior */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-[1px] bg-gradient-to-r from-transparent via-blue-200/45 to-transparent"
        />

        {/* Marca de agua geométrica sutil 360 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-6 font-landing text-[120px] sm:text-[150px] font-semibold leading-none tracking-[-0.06em] text-white/[0.04]"
        >
          360
        </div>

        {/* Cabecera de la tarjeta central */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="360PARTES" className="w-7 h-7 object-contain" />
            <div className="leading-tight">
              <div className="text-[13px] font-medium text-white tracking-tight">360PARTES Cloud</div>
              <div className="text-[10.5px] text-blue-200/65">Multi-Sede · Tiempo Real</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.07] border border-white/[0.10] text-[10.5px] font-medium text-blue-100">
            <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
            3 Sedes Activas
          </span>
        </div>

        {/* Contenido central: métricas en vivo + minitabla limpia */}
        <div className="relative z-10 grid grid-cols-3 gap-2.5 my-2">
          <div className="rounded-xl bg-black/25 border border-white/[0.07] p-3">
            <div className="text-[10px] text-slate-400">Ventas Mes</div>
            <div className="text-[15px] sm:text-[19px] font-medium text-white tabular-nums mt-0.5">
              $38.4M
            </div>
            <div className="text-[10px] text-emerald-400 mt-0.5">+24.8%</div>
          </div>
          <div className="rounded-xl bg-black/25 border border-white/[0.07] p-3">
            <div className="text-[10px] text-slate-400">Utilidad Neta</div>
            <div className="text-[15px] sm:text-[19px] font-medium text-[#60A5FA] tabular-nums mt-0.5">
              $12.6M
            </div>
            <div className="text-[10px] text-blue-200/70 mt-0.5">32.8% margen</div>
          </div>
          <div className="rounded-xl bg-black/25 border border-white/[0.07] p-3">
            <div className="text-[10px] text-slate-400">Stock Global</div>
            <div className="text-[15px] sm:text-[19px] font-medium text-white tabular-nums mt-0.5">
              1.482
            </div>
            <div className="text-[10px] text-sky-300 mt-0.5">DIAN · Wompi</div>
          </div>
        </div>

        {/* Pie de tarjeta */}
        <div className="relative z-10 flex items-center justify-between pt-2 border-t border-white/[0.08] text-[11px] text-blue-100/75">
          <span className="font-mono tracking-wider uppercase text-white/80">
            tuempresa.360partes.cloud
          </span>
          {onInspectDemo && (
            <span className="text-sky-300 group-hover:text-white transition font-medium">
              Explorar demo en vivo →
            </span>
          )}
        </div>
      </div>

      {/* Degradado inferior para que las 3 tarjetas emerjan del fondo #080B12 sin corte */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-2 h-24 z-30 bg-gradient-to-t from-[#080B12] via-[#080B12]/70 to-transparent"
      />
    </div>
  );
}

/* ============================================================================
   4. SECCIÓN ESPACIAL 4 ESQUINAS (BAND 5 DE PAYMARK: "Who Says an ERP Can't...")
============================================================================ */
export function AmbientSpatialShowcase({
  whatsappHref,
}: {
  whatsappHref: string;
}) {
  return (
    <section className="relative py-28 sm:py-36 lg:py-[210px] overflow-hidden bg-[#080B12]">
      {/* Brillo radial azul cobalto centrado */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[420px] rounded-full bg-[#1D4ED8]/[0.20] blur-[140px]"
      />

      {/* Líneas de circuito sutiles entrando por los costados */}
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

      {/* 4 TARJETAS UI FLOTANTES EN LAS 4 ESQUINAS (VIGNETTEADAS EN EL FONDO) */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0 max-w-[1440px] mx-auto"
      >
        {/* Esquina superior izquierda: Feed de ventas en tiempo real */}
        <div className="absolute top-14 left-6 xl:left-12 w-[270px] rounded-2xl bg-[#0E1420]/75 border border-white/[0.07] p-4 backdrop-blur-md opacity-70 animate-pm-float-a">
          <div className="text-[11px] font-medium text-slate-400 mb-2.5 flex items-center justify-between">
            <span>Actividad reciente</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          </div>
          <div className="space-y-2 text-[11.5px]">
            <div className="flex justify-between text-slate-300">
              <span>Venta · Sede Centro</span>
              <span className="text-emerald-400 font-mono">+$285.000</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Link Wompi · Nequi</span>
              <span className="text-sky-400 font-mono">+$142.000</span>
            </div>
          </div>
        </div>

        {/* Esquina inferior izquierda: Gráfica spline de ingresos */}
        <div className="absolute bottom-14 left-8 xl:left-16 w-[285px] rounded-2xl bg-[#0E1420]/75 border border-white/[0.07] p-4 backdrop-blur-md opacity-70 animate-pm-float-b">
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

        {/* Esquina superior derecha: Factura DIAN aprobada */}
        <div className="absolute top-16 right-8 xl:right-14 w-[265px] rounded-2xl bg-[#0E1420]/75 border border-white/[0.07] p-4 backdrop-blur-md opacity-70 animate-pm-float-b">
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

        {/* Esquina inferior derecha: Portal B2B + Multi-sede */}
        <div className="absolute bottom-16 right-6 xl:right-14 w-[275px] rounded-2xl bg-[#0E1420]/75 border border-white/[0.07] p-4 backdrop-blur-md opacity-70 animate-pm-float-a">
          <div className="text-[11px] text-slate-400 mb-2">Stock Multi-Sede en vivo</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5">
              <div className="text-[10px] text-slate-400">Barranquilla</div>
              <div className="text-[14px] font-medium text-white tabular-nums mt-0.5">482 und.</div>
            </div>
            <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] p-2.5">
              <div className="text-[10px] text-slate-400">Medellín</div>
              <div className="text-[14px] font-medium text-sky-300 tabular-nums mt-0.5">319 und.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido central protagonista */}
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
          {/* BENTO 1 (TOP LEFT): FLUJO ANIMADO COBRO -> DIAN + STOCK */}
          <BlurReveal>
            <div className="relative h-[440px] sm:h-[465px] rounded-[32px] bg-[#0E1420] overflow-hidden p-7 sm:p-9 flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[360px] h-[220px] rounded-full bg-[#2563EB]/20 blur-[85px]"
              />

              {/* Diagrama animado de flujo en vivo */}
              <div className="relative z-10 flex-1 flex items-center justify-center">
                <div className="relative w-full max-w-[430px] flex items-center justify-between">
                  {/* Línea conectora con pulso viajero */}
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

          {/* BENTO 2 (TOP RIGHT): ANILLOS CONCÉNTRICOS CON PÍLDORAS ORBITANDO */}
          <BlurReveal delay={90}>
            <div className="relative h-[440px] sm:h-[465px] rounded-[32px] bg-[#0E1420] overflow-hidden p-7 sm:p-9 flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 w-[300px] h-[240px] rounded-full bg-[#38BDF8]/16 blur-[85px]"
              />

              {/* Órbitas concéntricas */}
              <div className="relative z-10 flex-1 flex items-center justify-center">
                <div className="relative w-[270px] h-[240px] flex items-center justify-center">
                  <div className="absolute w-[230px] h-[230px] rounded-full border border-dashed border-blue-300/15" />
                  <div className="absolute w-[155px] h-[155px] rounded-full border border-blue-300/15" />

                  {/* Núcleo central */}
                  <div className="relative z-10 w-16 h-16 rounded-2xl bg-[#131D31] border border-blue-400/30 shadow-[0_0_45px_rgba(37,99,235,0.45)] flex items-center justify-center">
                    <img src="/logo.png" alt="360PARTES" className="w-9 h-9 object-contain" />
                  </div>

                  {/* 4 Píldoras orbitantes */}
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

          {/* BENTO 3 (BOTTOM FULL-WIDTH): TARJETAS MULTI-SEDE FLOTANDO SOBRE ONDAS */}
          <BlurReveal delay={140} className="lg:col-span-2">
            <div className="relative min-h-[380px] sm:min-h-[420px] rounded-[32px] bg-[#0E1420] overflow-hidden p-7 sm:p-10 flex flex-col justify-end">
              {/* Fondo de líneas de contorno sutiles */}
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

              {/* Tarjetas metálicas inclinadas deslizándose suavemente */}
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

              {/* Fusión suave inferior hacia #0E1420 */}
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
