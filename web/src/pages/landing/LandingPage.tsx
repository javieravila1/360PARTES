import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  Globe2,
  Layers,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Zap,
  ChevronDown,
} from 'lucide-react';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';

/**
 * Canvas 3D ligero de esfera/órbitas de partículas interactivas (60fps con pausa en reduced-motion).
 */
function ParticleOrbitCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    const mouse = { x: width * 0.65, y: height * 0.45 };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    // 140 puntos distribuidos en una esfera 3D orbital
    const points = Array.from({ length: 140 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 140);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        phi,
        theta,
        radius: 190 + (i % 5) * 28,
        size: i % 7 === 0 ? 2.2 : 1.3,
        hue: i % 4 === 0 ? 'rgba(56, 189, 248,' : 'rgba(45, 212, 191,',
      };
    });

    let angle = 0;
    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width >= 1024 ? width * 0.72 : width * 0.5;
      const cy = width >= 1024 ? height * 0.5 : height * 0.62;
      const tiltX = ((mouse.y - height / 2) / height) * 0.25;
      const tiltY = ((mouse.x - width / 2) / width) * 0.25;

      // Anillo orbital luminoso sutil
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.34 + tiltY * 0.4);
      ctx.strokeStyle = 'rgba(45, 212, 191, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 310, 96, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 360, 130, 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      for (const p of points) {
        const t = p.theta + angle;
        const x3d = p.radius * Math.sin(p.phi) * Math.cos(t);
        const y3d = p.radius * Math.cos(p.phi);
        const z3d = p.radius * Math.sin(p.phi) * Math.sin(t);

        const yRot = y3d * Math.cos(tiltX) - z3d * Math.sin(tiltX);
        const zRot = y3d * Math.sin(tiltX) + z3d * Math.cos(tiltX);
        const scale = 520 / (520 + zRot + 240);
        const sx = cx + x3d * scale;
        const sy = cy + yRot * scale;
        const alpha = Math.max(0.12, Math.min(0.85, (scale - 0.5) * 1.4));

        ctx.fillStyle = `${p.hue} ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        angle += 0.0024;
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}

/** Wrapper con animación suave al entrar en el viewport */
function ScrollReveal({
  children,
  delayMs = 0,
  className = '',
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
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
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-7'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const MODULES_SHOWCASE = [
  {
    icon: ShoppingCart,
    color: 'from-sky-500 to-cyan-400',
    tag: 'POS + Lotes',
    title: 'Punto de Venta Ultra Rápido y Control FIFO / FEFO',
    desc: 'Factura en segundos con consecutivos atómicos, impuestos parametrizables, descuentos controlados por rol, múltiples lotes y recibos térmicos 58mm, 80mm o A4 con QR.',
  },
  {
    icon: CreditCard,
    color: 'from-emerald-500 to-teal-400',
    tag: 'Fintech Omnicanal',
    title: 'Links de Pago, QR Bre-B, Wompi, Mercado Pago y Stripe',
    desc: 'Genera enlaces y códigos QR desde Web o Android. Cuando el cliente paga por PSE, Nequi, tarjeta o Bre-B, la venta y el descuento de stock se registran automáticamente.',
  },
  {
    icon: FileCheck2,
    color: 'from-violet-500 to-indigo-400',
    tag: 'Gobierno & DIAN',
    title: 'Facturación Electrónica DIAN Directo y Factus API',
    desc: 'Emisión UBL 2.1 con CUFE SHA-384 y firma digital XAdES-BES (.p12) directo ante la DIAN o vía Factus Colombia, con notas crédito, documento soporte y contingencia.',
  },
  {
    icon: MapPin,
    color: 'from-amber-500 to-orange-400',
    tag: 'GIS & Multi-Sede',
    title: 'Mapa Global de Sedes y Stock por Cercanía',
    desc: 'Georreferenciación gratuita en OpenStreetMap, catálogo de países y municipios DANE, y búsqueda inteligente de stock disponible ordenado por distancia real en kilómetros.',
  },
  {
    icon: Sparkles,
    color: 'from-fuchsia-500 to-pink-400',
    tag: 'Inteligencia Artificial',
    title: 'Copiloto IA Operativo Multi-Negocio',
    desc: 'Consulta ventas, márgenes, quiebres de inventario y sugerencias de compra en lenguaje natural con memoria persistente de las reglas de tu empresa y soporte BYOK.',
  },
  {
    icon: Layers,
    color: 'from-blue-500 to-sky-400',
    tag: '100% White-Label',
    title: 'Tu Marca, Tu Industria y Permisos Granulares',
    desc: 'Personaliza colores, logo, vocabulario, campos dinámicos (repuestos, farmacia, moda, ferretería, tecnología) y activa solo los módulos que cada empresa contrata.',
  },
];

const FAQS = [
  {
    q: '¿Qué es 360PARTES y para qué tipo de empresas sirve?',
    a: '360PARTES (360partes.cloud) es una plataforma ERP SaaS multi-sede en la nube diseñada para negocios comerciales, tiendas de repuestos, ferreterías, distribuidoras, farmacias y comercios multi-sucursal que necesitan inventario en tiempo real, punto de venta, pagos en línea y facturación electrónica DIAN/Factus.',
  },
  {
    q: '¿Funciona en computador y celular Android sincronizados?',
    a: 'Sí. Toda la operación de 360PARTES funciona en tiempo real vía WebSockets entre la aplicación Web (escritorio/tablet) y la app móvil Android (Flutter), reflejando ventas, stock, pagos online y alertas al instante.',
  },
  {
    q: '¿Soporta facturación electrónica DIAN y pagos con PSE, Nequi o Bre-B?',
    a: 'Sí. Integra tanto Conexión Directa DIAN (XML UBL 2.1 + firma XAdES-BES con certificado .p12) como Factus API Colombia, además de pasarelas omnicanales Wompi (PSE, Nequi, Tarjetas, Bancolombia QR, Bre-B), Mercado Pago y Stripe.',
  },
  {
    q: '¿Cómo protege 360PARTES la privacidad y seguridad de los datos?',
    a: 'Cumplimos la Ley 1581 de 2012 (Habeas Data Colombia), ciframos llaves y certificados con Fernet/AES-256, exigimos cambio de clave en primer ingreso con historial anti-reutilización y mantenemos auditoría inmutable de cada acción.',
  },
];

export default function LandingPage() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    document.title = '360PARTES — ERP Multi-Sede, Inventario, POS, Pagos Online y DIAN en Colombia';
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  return (
    <div className="min-h-screen bg-[#030A14] text-slate-100 relative overflow-x-hidden selection:bg-teal-400/30 selection:text-teal-200">
      <ParticleOrbitCanvas />

      {/* Nebulosas ambientales */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 -left-32 w-[540px] h-[540px] rounded-full bg-sky-600/15 blur-[130px] z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 -right-32 w-[520px] h-[520px] rounded-full bg-teal-500/15 blur-[140px] z-0"
      />

      {/* NAVBAR FLOTANTE ESTILO PÍLDORA */}
      <header className="sticky top-0 z-40 px-4 sm:px-8 pt-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-teal-400 p-[1.5px] shadow-lg shadow-teal-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full rounded-[10.5px] bg-[#04101E] flex items-center justify-center font-mono font-bold text-xs text-teal-300">
                360°
              </div>
            </div>
            <div>
              <div className="text-sm font-bold tracking-wider text-white leading-none">360PARTES</div>
              <div className="text-[10px] tracking-[0.18em] text-teal-300/80 uppercase mt-0.5 font-mono">
                Cloud ERP · POS
              </div>
            </div>
          </Link>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#081526]/75 border border-white/10 backdrop-blur-xl shadow-lg"
          >
            {[
              ['#recorrido', 'Recorrido'],
              ['#modulos', 'Módulos'],
              ['#industrias', 'Industrias'],
              ['#seguridad', 'Seguridad'],
              ['#faq', 'Preguntas'],
            ].map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition"
              >
                {label}
              </a>
            ))}
          </nav>

          <Link
            to="/login"
            className="px-5 py-2 rounded-full bg-[#081526]/80 hover:bg-teal-400 hover:text-slate-950 border border-white/15 hover:border-teal-300 text-xs font-bold text-white backdrop-blur-xl transition-all duration-200 active:scale-95"
          >
            Ingresar
          </Link>
        </div>
      </header>

      {/* HERO CINEMATOGRÁFICO CON FIGURA 3D EN MOVIMIENTO */}
      <section
        id="recorrido"
        onMouseMove={handleHeroMouseMove}
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-14 pb-20 lg:pt-20 lg:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
      >
        <div className="lg:col-span-6 space-y-7 animate-page-enter">
          <div className="inline-flex items-center gap-3">
            <span className="h-[2px] w-8 bg-teal-400" />
            <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-teal-300 font-semibold">
              Plataforma ERP Comercial · Colombia &amp; LATAM
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-[4.15rem] font-bold tracking-[-0.035em] leading-[1.03] text-white">
            La operación comercial que{' '}
            <span className="bg-gradient-to-r from-teal-300 via-sky-300 to-cyan-200 bg-clip-text text-transparent">
              nunca se detiene.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300/90 leading-relaxed max-w-xl">
            <strong className="text-white">360PARTES</strong> unifica inventarios multi-bodega, punto de venta,
            pagos online (Wompi, PSE, Nequi, Bre-B, Mercado Pago, Stripe), facturación electrónica DIAN/Factus
            y copiloto IA en un solo sistema con trazabilidad total.
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-2">
            <Link
              to="/login"
              className="px-6 py-3.5 rounded-full bg-gradient-to-r from-teal-400 to-cyan-400 hover:brightness-110 active:scale-[0.98] text-slate-950 font-bold text-sm inline-flex items-center gap-2 shadow-xl shadow-teal-500/25 transition"
            >
              Ingresar a la plataforma <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#modulos"
              className="px-6 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 text-slate-100 font-semibold text-sm transition"
            >
              Explorar módulos
            </a>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 max-w-md">
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-teal-300">360°</div>
              <div className="text-[11px] text-slate-400">Multi-Sede en vivo</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-sky-300">DIAN</div>
              <div className="text-[11px] text-slate-400">UBL 2.1 + Factus</div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-bold font-mono text-emerald-300">99.9%</div>
              <div className="text-[11px] text-slate-400">Web + App Android</div>
            </div>
          </div>
        </div>

        {/* ESCENA 3D INTERACTIVA EXCLUSIVA 360PARTES (MOVIMIENTO EN FIGURAS Y TARJETAS) */}
        <div className="lg:col-span-6 relative flex items-center justify-center min-h-[380px] sm:min-h-[460px]">
          <div
            className="relative w-[320px] h-[320px] sm:w-[430px] sm:h-[430px] flex items-center justify-center transition-transform duration-200 ease-out"
            style={{
              transform: `perspective(1100px) rotateY(${parallax.x * 10}deg) rotateX(${-parallax.y * 8}deg)`,
            }}
          >
            {/* Anillo orbital exterior giratorio */}
            <div className="absolute inset-0 rounded-full border border-teal-400/25 animate-orbit-spin">
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-teal-300 shadow-[0_0_18px_#2dd4bf]" />
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_16px_#38bdf8]" />
            </div>

            {/* Anillo orbital medio en reversa */}
            <div className="absolute inset-7 rounded-full border border-dashed border-sky-400/30 animate-orbit-spin-reverse">
              <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_16px_#fbbf24]" />
            </div>

            {/* Figura geométrica 3D translúcida holográfica (Hexa-Engranaje 360°) */}
            <svg
              viewBox="0 0 320 320"
              className="w-64 h-64 sm:w-80 sm:h-80 drop-shadow-[0_0_45px_rgba(45,212,191,0.32)] animate-float-slow"
              aria-label="Emblema 3D interactivo 360PARTES"
            >
              <defs>
                <linearGradient id="g360" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.5" />
                </linearGradient>
                <linearGradient id="stroke360" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#5eead4" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
              </defs>
              {/* Cara trasera isométrica */}
              <polygon
                points="160,34 268,96 268,224 160,286 52,224 52,96"
                fill="url(#g360)"
                stroke="url(#stroke360)"
                strokeWidth="2.2"
              />
              {/* Cubo interno con profundidad 3D */}
              <polygon
                points="160,68 238,113 238,207 160,252 82,207 82,113"
                fill="rgba(6, 22, 40, 0.55)"
                stroke="#5eead4"
                strokeOpacity="0.65"
                strokeWidth="1.6"
              />
              {/* Aristas 3D */}
              <line x1="160" y1="34" x2="160" y2="160" stroke="#5eead4" strokeOpacity="0.45" strokeWidth="1.2" />
              <line x1="268" y1="96" x2="160" y2="160" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1.2" />
              <line x1="52" y1="96" x2="160" y2="160" stroke="#5eead4" strokeOpacity="0.45" strokeWidth="1.2" />
              <line x1="160" y1="286" x2="160" y2="160" stroke="#38bdf8" strokeOpacity="0.55" strokeWidth="1.4" />
              {/* Círculo central 360 */}
              <circle cx="160" cy="160" r="46" fill="rgba(4, 15, 29, 0.85)" stroke="#2dd4bf" strokeWidth="2.2" />
              <text
                x="160"
                y="167"
                textAnchor="middle"
                fill="#ecfeff"
                fontSize="26"
                fontWeight="800"
                fontFamily="IBM Plex Mono, monospace"
              >
                360°
              </text>
            </svg>

            {/* Tarjeta flotante 1: Factura DIAN */}
            <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#071628]/85 border border-emerald-400/30 backdrop-blur-xl shadow-2xl absolute -top-2 -right-4 animate-float-delayed">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-300">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div className="text-[11px]">
                <div className="font-bold text-white">FE DIAN · Aceptada</div>
                <div className="text-emerald-300/90 font-mono text-[10px]">CUFE SHA-384 · UBL 2.1</div>
              </div>
            </div>

            {/* Tarjeta flotante 2: Pago Online */}
            <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#071628]/85 border border-sky-400/30 backdrop-blur-xl shadow-2xl absolute bottom-4 -left-8 animate-float-slow">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-300">
                <Zap className="w-4 h-4" />
              </div>
              <div className="text-[11px]">
                <div className="font-bold text-white">Pago Wompi / Bre-B</div>
                <div className="text-sky-300 font-mono text-[10px]">Venta + Stock automático</div>
              </div>
            </div>

            {/* Tarjeta flotante 3: Multi-Sede */}
            <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#071628]/85 border border-amber-400/30 backdrop-blur-xl shadow-2xl absolute -bottom-4 right-2 animate-float-delayed">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-300">
                <Store className="w-4 h-4" />
              </div>
              <div className="text-[11px]">
                <div className="font-bold text-white">Multi-Bodega Real-Time</div>
                <div className="text-amber-300 font-mono text-[10px]">Web + Android Sync</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECCIÓN MÓDULOS */}
      <section id="modulos" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-20 border-t border-white/10">
        <ScrollReveal>
          <div className="max-w-2xl space-y-3 mb-12">
            <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-teal-300">
              Arquitectura Modular SaaS
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Todo tu negocio en una sola arquitectura extensible.
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Activa exactamente los módulos que cada empresa necesita: desde un punto de venta ágil hasta pagos omnicanales, mapas de sedes y facturación electrónica ante la DIAN.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MODULES_SHOWCASE.map((mod, idx) => {
            const Icon = mod.icon;
            return (
              <ScrollReveal key={mod.title} delayMs={idx * 70}>
                <article className="group h-full rounded-2xl bg-[#071324]/80 hover:bg-[#0A1B33]/90 border border-white/10 hover:border-teal-400/40 p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-teal-500/10 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${mod.color} flex items-center justify-center text-slate-950 shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono uppercase tracking-wider text-slate-300">
                        {mod.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white leading-snug">{mod.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{mod.desc}</p>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* MULTI-INDUSTRIA */}
      <section id="industrias" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-16">
        <ScrollReveal>
          <div className="rounded-3xl bg-gradient-to-br from-[#081A2E]/90 to-[#05101F]/90 border border-teal-400/20 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-sky-300">
                Adaptable a tu vertical
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Nació para repuestos de alto volumen. Evolucionó para cualquier industria.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cada dueño adapta campos personalizados (OEM/Modelo, INVIMA/Vencimiento, Talla/Color, Serial/IMEI),
                unidades de medida, monedas por país y colores corporativos sin escribir una sola línea de código.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {[
                  'Repuestos & Motopartes',
                  'Ferreterías',
                  'Farmacias (FEFO)',
                  'Moda & Calzado',
                  'Tecnología & IMEI',
                  'Distribuidoras Multi-Sede',
                ].map((ind) => (
                  <span
                    key={ind}
                    className="px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-teal-200"
                  >
                    {ind}
                  </span>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                { label: 'Países listos', val: '10+', sub: 'CO, MX, PE, CL, US, ES...' },
                { label: 'Pasarelas', val: '4', sub: 'Wompi, MP, Stripe, Bre-B' },
                { label: 'Fiscal DIAN', val: '2 vías', sub: 'Directo .p12 + Factus' },
                { label: 'Aislamiento', val: '100%', sub: 'Multi-tenant seguro' },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl bg-[#040D1A]/80 border border-white/10 p-4 hover:border-sky-400/40 transition"
                >
                  <div className="text-2xl font-black font-mono text-white">{s.val}</div>
                  <div className="text-xs font-semibold text-teal-300 mt-0.5">{s.label}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* SEGURIDAD Y CUMPLIMIENTO */}
      <section id="seguridad" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 py-16">
        <ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: 'Cumplimiento Ley 1581 de 2012',
                desc: 'Consentimiento informado al iniciar sesión, trazabilidad de aceptación y derechos de Habeas Data.',
              },
              {
                icon: Lock,
                title: 'Seguridad de Credenciales Reforzada',
                desc: 'Cambio obligatorio en primer ingreso, política de complejidad y bloqueo de reutilización mediante historial cifrado.',
              },
              {
                icon: Globe2,
                title: 'Cifrado en Reposo y Auditoría Inmutable',
                desc: 'Certificados DIAN (.p12) y llaves de pago cifrados con Fernet/AES-256, más bitácora completa antes/después.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-[#071324]/80 border border-white/10 p-6 space-y-3 hover:border-emerald-400/35 transition"
                >
                  <Icon className="w-6 h-6 text-emerald-400" />
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* FAQ SEO */}
      <section id="faq" className="relative z-10 max-w-4xl mx-auto px-4 sm:px-8 py-16">
        <ScrollReveal>
          <h2 className="text-2xl sm:text-3xl font-bold text-white text-center mb-8">
            Preguntas frecuentes sobre 360PARTES
          </h2>
          <div className="space-y-3">
            {FAQS.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={f.q}
                  className="rounded-2xl bg-[#071324]/85 border border-white/10 overflow-hidden transition"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-white">{f.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-teal-300 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-slate-300 leading-relaxed animate-page-enter">
                      {f.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* CTA FINAL + FOOTER */}
      <footer className="relative z-10 border-t border-white/10 bg-[#02070F]/90 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <div className="text-base font-bold text-white">360PARTES · Plataforma ERP Multi-Sede</div>
            <p className="text-xs text-slate-400">
              Inventarios, Punto de Venta, Pagos Online Omnicanales y Facturación Electrónica DIAN/Factus.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="text-slate-300 hover:text-teal-300 transition cursor-pointer inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" /> Política de Datos (Ley 1581)
            </button>
            <Link to="/privacidad" className="text-slate-400 hover:text-white transition">
              Documento Legal
            </Link>
            <Link
              to="/login"
              className="px-4 py-2 rounded-full bg-teal-400 hover:bg-teal-300 text-slate-950 font-bold transition"
            >
              Ingresar al Sistema
            </Link>
          </div>
        </div>
      </footer>

      <PrivacyPolicyModal
        open={showPrivacy}
        onClose={() => setShowPrivacy(false)}
        onAccept={() => setShowPrivacy(false)}
      />
    </div>
  );
}
