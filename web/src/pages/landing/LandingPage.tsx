import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  FileText,
  Layers,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Play,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';

/** Componente reutilizable de aparición animada al hacer scroll (IntersectionObserver) */
function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`reveal-item ${visible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

const MODULES = [
  {
    icon: Package,
    tag: 'Inventario 360°',
    title: 'Multi-Bodega y Lotes FIFO / FEFO',
    desc: 'Controla stock por sede, costos de lote, alertas de mínimos, traslados y búsqueda instantánea entre bodegas en vivo.',
    accent: 'from-cyan-400/20 to-sky-500/5',
    iconColor: 'text-cyan-300',
  },
  {
    icon: ShoppingCart,
    tag: 'Punto de Venta',
    title: 'POS Ultrarrápido & Tickets 58/80mm',
    desc: 'Facturación en segundos con descuentos parametrizables, créditos a clientes, devoluciones y recibos con tu logo y QR.',
    accent: 'from-sky-400/20 to-blue-500/5',
    iconColor: 'text-sky-300',
  },
  {
    icon: CreditCard,
    tag: 'Fintech Omnicanal',
    title: 'Wompi, PSE, Nequi, Bre-B, MP y Stripe',
    desc: 'Genera links de pago y QR dinámicos desde Web o móvil. Al acreditarse el pago, se registra venta, stock y comprobante solos.',
    accent: 'from-emerald-400/20 to-teal-500/5',
    iconColor: 'text-emerald-300',
  },
  {
    icon: FileText,
    tag: 'Gobierno & Fiscal',
    title: 'DIAN Directa (UBL 2.1) + Factus API',
    desc: 'Emite facturas electrónicas, notas crédito y documentos soporte con CUFE SHA-384, firma XAdES-BES .p12 o integración Factus.',
    accent: 'from-indigo-400/20 to-cyan-500/5',
    iconColor: 'text-indigo-300',
  },
  {
    icon: MapPin,
    tag: 'Georreferenciación',
    title: 'Mapa de Sedes y Stock Cercano',
    desc: 'Ubica tus sedes en OpenStreetMap con cálculo de distancia por kilómetro y catálogo centralizado de países y municipios DANE.',
    accent: 'from-teal-400/20 to-cyan-500/5',
    iconColor: 'text-teal-300',
  },
  {
    icon: Bot,
    tag: 'Inteligencia Artificial',
    title: 'Copiloto IA + Analítica BI en Vivo',
    desc: 'Consulta utilidades, margen por lote, predicción de quiebre de stock y resumen ejecutivo en lenguaje natural al instante.',
    accent: 'from-amber-400/20 to-cyan-500/5',
    iconColor: 'text-amber-300',
  },
];

const INDUSTRIES = [
  {
    key: 'autopartes',
    label: 'Repuestos y Autopartes',
    kpi1: '18.400+',
    kpi1Label: 'Referencias indexadas',
    kpi2: '0.4s',
    kpi2Label: 'Consulta multi-bodega',
    kpi3: '100%',
    kpi3Label: 'Trazabilidad por lote',
    desc: 'Campos técnicos de marca, referencia OEM, compatibilidad y búsqueda de stock cercano entre sedes.',
  },
  {
    key: 'ferreteria',
    label: 'Ferreterías y Construcción',
    kpi1: '12 sedes',
    kpi1Label: 'Sincronizadas en vivo',
    kpi2: 'POS + A4',
    kpi2Label: 'Cotización y remisión',
    kpi3: 'DIAN',
    kpi3Label: 'Emisión electrónica',
    desc: 'Control de unidades, metros, cajas, listas de precios por volumen y cartera de contratistas.',
  },
  {
    key: 'farmacia',
    label: 'Farmacias y Salud',
    kpi1: 'FEFO',
    kpi1Label: 'Rotación por vencimiento',
    kpi2: 'Ley 1581',
    kpi2Label: 'Cumplimiento de datos',
    kpi3: '24/7',
    kpi3Label: 'Alertas de lotes',
    desc: 'Vencimiento por lote, alertas tempranas de reposición y cumplimiento de privacidad y trazabilidad.',
  },
  {
    key: 'retail',
    label: 'Retail, Moda y Tecnología',
    kpi1: 'QR Bre-B',
    kpi1Label: 'Checkout en 1 toque',
    kpi2: 'Web + App',
    kpi2Label: 'Sincronía instantánea',
    kpi3: 'Multi-marca',
    kpi3Label: 'White-label total',
    desc: 'Personalización completa de marca, colores, roles por vendedor y cobro inmediato con links de pago.',
  },
];

const ECOSYSTEM = [
  { name: 'DIAN UBL 2.1', sub: 'Factura Electrónica' },
  { name: 'Factus API', sub: 'Colombia' },
  { name: 'Wompi', sub: 'Bancolombia' },
  { name: 'Bre-B · PSE', sub: 'Pagos Inmediatos' },
  { name: 'Mercado Pago', sub: 'LATAM' },
  { name: 'Stripe', sub: 'Global Cards' },
  { name: 'OpenStreetMap', sub: 'Geolocalización' },
  { name: 'Groq IA', sub: 'Copiloto LLM' },
];

const FAQS = [
  {
    q: '¿Qué hace diferente a 360PARTES frente a un ERP tradicional?',
    a: '360PARTES es 100% multi-tenant y modular: cada negocio activa únicamente los módulos que necesita (POS, Inventario, Pagos Online, DIAN/Factus, Mapa GPS, Copiloto IA) sin fricción y con sincronización en vivo entre Web y App Android.',
  },
  {
    q: '¿Cómo funciona la facturación electrónica DIAN y Factus?',
    a: 'Puedes operar con Conexión Directa DIAN (UBL 2.1, CUFE SHA-384 y certificado .p12) o conectar tu cuenta de Factus API Colombia en minutos, con seguimiento de estado, reintento automático y representación gráfica.',
  },
  {
    q: '¿Los pagos online registran ventas y descuentan inventario automáticamente?',
    a: 'Sí. Generas un link o QR desde Web o Android con Wompi, Mercado Pago, Stripe o QR Bre-B. En cuanto se confirma el webhook de pago, 360PARTES crea la venta, descuenta el stock y deja el comprobante listo.',
  },
  {
    q: '¿Cómo protege 360PARTES los datos y contraseñas de mi empresa?',
    a: 'Cumplimos la Ley 1581 de 2012 (Colombia): cifrado Fernet/AES-256 para credenciales, TLS 1.3, cambio obligatorio de clave en el primer acceso, historial de contraseñas sin reutilización y auditoría antes/después.',
  },
];

const DEMO_SCENARIOS = [
  {
    key: 'autopartes',
    label: 'Autopartes',
    greeting: 'Hola, Repuestos Norte',
    subtitle: 'Escenario demo · 4 Bodegas sincronizadas · Plan Enterprise',
    sales: '$48.920.000',
    growth: '+24.8% vs mes ant.',
    stockValue: '$112.450.000',
    refs: '1.428 referencias OEM',
    dianCount: '37 / 37',
    dianLabel: '100% aceptadas CUFE',
    path: 'M0 112 C 60 98, 95 62, 160 72 C 225 82, 270 30, 340 44 C 410 58, 465 18, 535 28 C 565 32, 585 20, 600 12',
    dotY: 28,
    event1Title: 'Link Wompi / Bre-B #904',
    event1Sub: 'Kit Arrastre + Pistón · Stock descontado',
    event1Amt: '+$420k',
    event2Title: 'FE-DIAN #10482',
    event2Sub: 'Firmada XAdES-BES · CUFE OK',
    event3Title: 'App Android · Sede Sur',
    event3Sub: 'Traslado de 12 válvulas recibido',
    aiMsg: '“Detecté 5 referencias de alta rotación con menos de 3 unidades en Sede Norte. ¿Genero orden sugerida al proveedor principal?”',
  },
  {
    key: 'ferreteria',
    label: 'Ferretería',
    greeting: 'Hola, FerreCentro Industrial',
    subtitle: 'Escenario demo · 6 Puntos de venta · Facturación Factus',
    sales: '$74.350.000',
    growth: '+19.2% vs mes ant.',
    stockValue: '$218.900.000',
    refs: '3.890 SKUs activos',
    dianCount: '64 / 64',
    dianLabel: 'Factus API en línea',
    path: 'M0 105 C 70 88, 120 90, 185 60 C 250 38, 310 52, 375 34 C 440 18, 495 24, 535 19 C 565 16, 585 12, 600 10',
    dotY: 19,
    event1Title: 'Pago PSE Contratista #318',
    event1Sub: 'Orden cemento + tubería · Aprobado',
    event1Amt: '+$3.2M',
    event2Title: 'FE-Factus #5821',
    event2Sub: 'Validación DIAN + PDF enviado',
    event3Title: 'Mapa GPS · Bodega Obra',
    event3Sub: 'Stock cercano asignado a 2.4 km',
    aiMsg: '“Las líneas de pintura epóxica crecieron 31% este mes. Te recomiendo reponer 45 galones antes del viernes.”',
  },
  {
    key: 'farmacia',
    label: 'Farmacia',
    greeting: 'Hola, Droguería Vida+',
    subtitle: 'Escenario demo · Control de Lotes FEFO · Ley 1581',
    sales: '$32.180.000',
    growth: '+15.6% vs mes ant.',
    stockValue: '$86.400.000',
    refs: '2.150 lotes controlados',
    dianCount: '92 / 92',
    dianLabel: 'POS Electrónico OK',
    path: 'M0 116 C 65 102, 115 78, 180 80 C 245 82, 295 54, 360 48 C 425 42, 480 34, 535 24 C 565 20, 585 16, 600 14',
    dotY: 24,
    event1Title: 'QR Nequi / Bre-B #1120',
    event1Sub: 'Despacho domicilio · Pago confirmado',
    event1Amt: '+$148k',
    event2Title: 'Alerta FEFO Automática',
    event2Sub: 'Lote #A49 priorizado en mostrador',
    event3Title: 'App Android · Turno Noche',
    event3Sub: 'Cierre de caja auditado en vivo',
    aiMsg: '“Tienes 3 lotes con vencimiento a 60 días en Sede Centro. Sugiero activar promoción del 10% o traslado a Sede Norte.”',
  },
  {
    key: 'retail',
    label: 'Retail & Moda',
    greeting: 'Hola, Studio Urbano',
    subtitle: 'Escenario demo · Tiendas + Links Online · White-Label',
    sales: '$61.740.000',
    growth: '+32.4% vs mes ant.',
    stockValue: '$145.200.000',
    refs: '980 colecciones y tallas',
    dianCount: '51 / 51',
    dianLabel: 'Tickets 80mm + QR',
    path: 'M0 118 C 55 110, 110 85, 175 68 C 240 50, 290 64, 355 36 C 420 20, 480 26, 535 16 C 565 12, 585 14, 600 8',
    dotY: 16,
    event1Title: 'Link Stripe / Tarjeta #771',
    event1Sub: 'Compra Instagram · Venta creada sola',
    event1Amt: '+$590k',
    event2Title: 'FE-DIAN #9104',
    event2Sub: 'Enviada por correo al comprador',
    event3Title: 'Inventario Multi-Tienda',
    event3Sub: 'Talla M reservada en Boutique 2',
    aiMsg: '“Los links de pago online representan hoy el 41% de tus ventas. El horario pico es entre 6:00 p. m. y 9:00 p. m.”',
  },
];

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [activeDemo, setActiveDemo] = useState(DEMO_SCENARIOS[0]);
  const [activeIndustry, setActiveIndustry] = useState(INDUSTRIES[0]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showPrivacy, setShowPrivacy] = useState(false);

  // Parallax continuo al hacer scroll
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setScrollY(window.scrollY || 0);
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Partículas luminosas y destellos en canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = Math.max(window.innerHeight, 840);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 58 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.9 + 0.5,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -(Math.random() * 0.24 + 0.06),
      alpha: Math.random() * 0.55 + 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x < -10) p.x = canvas.width + 10;
        if (p.x > canvas.width + 10) p.x = -10;

        const twinkle = 0.55 + 0.45 * Math.sin(time * 0.002 + p.phase);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(103, 232, 249, ${(p.alpha * twinkle).toFixed(3)})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = 'rgba(34, 211, 238, 0.8)';
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setMouse({ x: nx, y: ny });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const heroParallax = Math.min(scrollY, 900);
  const navScrolled = scrollY > 24;

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen bg-[#030911] text-slate-100 selection:bg-cyan-400/30 selection:text-cyan-100 overflow-x-hidden"
    >
      {/* ===================== NAVBAR FLOTANTE ALTUROS-STYLE ===================== */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          navScrolled
            ? 'bg-[#030911]/75 backdrop-blur-xl border-b border-white/[0.07]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-12 h-12 object-contain drop-shadow-[0_0_22px_rgba(34,211,238,0.55)] transition-transform duration-300 group-hover:scale-105"
            />
            <div className="leading-tight text-left">
              <span className="font-semibold text-base tracking-tight text-white">360PARTES</span>
              <span className="block text-[9.5px] font-mono-num uppercase tracking-[0.2em] text-cyan-300/80">
                Cloud ERP
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-7 px-6 py-2.5 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-xl text-[13px] text-slate-300">
            {[
              { id: 'plataforma', label: 'Plataforma' },
              { id: 'modulos', label: 'Módulos' },
              { id: 'industrias', label: 'Industrias' },
              { id: 'seguridad', label: 'Seguridad' },
              { id: 'faq', label: 'Preguntas' },
              { id: 'contacto', label: 'Contacto' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="hover:text-white transition cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Un solo CTA claro de acceso (sin botones duplicados) */}
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-semibold bg-white/[0.10] hover:bg-white text-white hover:text-[#04101D] border border-white/[0.18] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200"
          >
            Ingresar
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* ===================== HERO 3D CINEMATOGRÁFICO ===================== */}
      <section className="relative min-h-[100svh] flex flex-col justify-between pt-28 pb-10 overflow-hidden">
        {/* Partículas Canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-85"
        />

        {/* Techo en perspectiva 3D muy sutil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 inset-x-[-20%] h-[340px] perspective-grid-ceiling opacity-50"
        />

        {/* Halo volumétrico cyan/teal central */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[920px] h-[540px] rounded-full blur-[130px] animate-aurora-breathe"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.30) 0%, rgba(6, 182, 212, 0.18) 38%, rgba(3, 9, 17, 0) 74%)',
          }}
        />

        {/* Piso 3D en perspectiva brillante */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-110px] inset-x-[-25%] h-[430px] perspective-grid-floor opacity-95"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 w-[780px] h-[180px] rounded-full blur-[80px]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.34) 0%, rgba(14, 165, 233, 0.12) 48%, transparent 75%)',
          }}
        />

        {/* -------- CUBOS / TILES 3D FLOTANTES EN CRISTAL (PARALLAX + SCROLL) -------- */}
        <div
          aria-hidden="true"
          className="hidden md:flex absolute top-[18%] right-[19%] z-10 pointer-events-none"
          style={{
            transform: `translate3d(${mouse.x * -14}px, ${mouse.y * -10 - heroParallax * 0.22}px, 0)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          <div className="glass-3d-tile animate-tile-c w-16 h-16 rounded-2xl flex items-center justify-center opacity-80 blur-[0.3px]">
            <FileText size={26} className="text-cyan-200 drop-shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden lg:flex absolute top-[21%] left-[15%] z-10 pointer-events-none"
          style={{
            transform: `translate3d(${mouse.x * -12}px, ${mouse.y * -8 - heroParallax * 0.18}px, 0)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          <div className="glass-3d-tile animate-tile-b w-14 h-14 rounded-2xl flex items-center justify-center opacity-70 blur-[0.5px]">
            <Sparkles size={22} className="text-sky-200" />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden md:flex absolute bottom-[27%] left-[11%] xl:left-[15%] z-20 pointer-events-none"
          style={{
            transform: `translate3d(${mouse.x * 26 - heroParallax * 0.08}px, ${mouse.y * 18 - heroParallax * 0.32}px, 0)`,
            transition: 'transform 140ms ease-out',
          }}
        >
          <div className="glass-3d-tile animate-tile-a w-22 h-22 rounded-[24px] flex flex-col items-center justify-center p-2">
            <img
              src="/logo.png"
              alt=""
              className="w-14 h-14 object-contain drop-shadow-[0_4px_16px_rgba(34,211,238,0.65)]"
            />
          </div>
        </div>

        <div
          aria-hidden="true"
          className="hidden md:flex absolute bottom-[28%] right-[11%] xl:right-[15%] z-20 pointer-events-none"
          style={{
            transform: `translate3d(${mouse.x * 22 + heroParallax * 0.08}px, ${mouse.y * 20 - heroParallax * 0.28}px, 0)`,
            transition: 'transform 140ms ease-out',
          }}
        >
          <div className="glass-3d-tile animate-tile-b w-20 h-20 rounded-[22px] flex flex-col items-center justify-center gap-1">
            <CreditCard size={28} className="text-cyan-200 drop-shadow-[0_0_16px_rgba(34,211,238,0.85)]" />
            <span className="text-[8.5px] font-mono-num tracking-wider text-cyan-200/90 uppercase">PAY</span>
          </div>
        </div>

        {/* -------- CONTENIDO CENTRAL DEL HERO -------- */}
        <div
          className="relative z-20 max-w-4xl mx-auto px-5 sm:px-8 text-center my-auto pt-8 pb-12"
          style={{
            transform: `translate3d(0, ${-heroParallax * 0.12}px, 0)`,
            opacity: Math.max(1 - heroParallax / 780, 0.15),
          }}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-400/[0.08] border border-cyan-300/20 text-[11px] font-mono-num uppercase tracking-[0.16em] text-cyan-200 mb-7 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_#67e8f9] animate-pulse" />
            ERP SaaS Multi-Sede · Colombia &amp; LATAM
          </div>

          <h1 className="text-[2.65rem] sm:text-6xl lg:text-[4.6rem] font-medium tracking-[-0.035em] leading-[1.06] text-white">
            Controla y Escala tu
            <span className="block mt-1">
              Operación con{' '}
              <span className="font-serif-editorial italic font-normal text-[1.12em] bg-gradient-to-b from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent pr-1">
                Precisión
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl mx-auto text-[15px] sm:text-[16.5px] text-slate-300/85 leading-[1.68] font-normal">
            Deja atrás hojas sueltas y sistemas desconectados. 360PARTES unifica inventarios
            multi-bodega, POS, pagos online (Wompi, PSE, Nequi, Bre-B, Stripe), facturación DIAN/Factus
            y Copiloto IA en un solo ecosistema Web y Android.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#04101D] font-semibold text-sm shadow-[0_0_40px_-6px_rgba(255,255,255,0.6)] hover:shadow-[0_0_52px_-4px_rgba(103,232,249,0.85)] hover:scale-[1.02] active:scale-[0.98] transition"
            >
              Ingresar a la plataforma
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('plataforma')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white font-medium text-sm border border-white/[0.15] backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition cursor-pointer"
            >
              <Play size={13} className="fill-current text-cyan-300" />
              Explorar recorrido
            </button>
          </div>
        </div>

        {/* -------- FRANJA INFERIOR DE ECOSISTEMA SOBRE EL PISO 3D -------- */}
        <div className="relative z-20 max-w-6xl mx-auto w-full px-5 sm:px-8 pt-6">
          <p className="text-center text-[11.5px] text-slate-400/90 tracking-wide mb-5">
            Infraestructura preparada para conectar pagos, gobierno, mapas e inteligencia artificial
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3.5">
            {ECOSYSTEM.map((item) => (
              <div
                key={item.name}
                className="flex items-center gap-2 text-slate-300/80 hover:text-white transition"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400/70" />
                <span className="text-sm font-semibold tracking-tight">{item.name}</span>
                <span className="hidden sm:inline text-[10.5px] font-mono-num text-slate-500 uppercase">
                  {item.sub}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SHOWCASE INTERACTIVO 3D DE LA PLATAFORMA ===================== */}
      <section id="plataforma" className="scroll-mt-24 relative py-24 sm:py-32 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-14">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.22em] text-cyan-300 mb-3">
              Experiencia en Tiempo Real
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-white leading-[1.1]">
              Un centro de mando diseñado para{' '}
              <span className="font-serif-editorial italic text-cyan-200">decidir en segundos</span>
            </h2>
            <p className="mt-4 text-slate-400 text-sm sm:text-base leading-relaxed">
              Navega entre tus sedes, monitorea utilidad neta por lote, valida facturas electrónicas
              DIAN y recibe pagos online desde una interfaz Liquid Glass rápida y clara.
            </p>
          </Reveal>

          {/* Ventana Browser 3D flotante con reveal */}
          <Reveal delay={120}>
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[32px] blur-3xl opacity-35"
                style={{
                  background:
                    'radial-gradient(ellipse at 50% 0%, rgba(34,211,238,0.45), rgba(14,165,233,0.12) 55%, transparent 80%)',
                }}
              />
              <div className="relative rounded-[26px] border border-white/[0.13] bg-[#07111E]/90 backdrop-blur-2xl overflow-hidden shadow-[0_40px_100px_-24px_rgba(0,0,0,0.9)]">
                {/* Barra superior estilo macOS + Selector de Escenario Demo */}
                <div className="min-h-12 px-5 py-2 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400/75" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/75" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/75" />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-full bg-white/[0.04] border border-white/[0.08]">
                    {DEMO_SCENARIOS.map((sc) => {
                      const sel = sc.key === activeDemo.key;
                      return (
                        <button
                          key={sc.key}
                          type="button"
                          onClick={() => setActiveDemo(sc)}
                          className={`px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                            sel
                              ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-300/35'
                              : 'text-slate-400 hover:text-white border border-transparent'
                          }`}
                        >
                          {sc.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10.5px] text-cyan-300 font-mono-num uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                    DEMO INTERACTIVA
                  </div>
                </div>

                {/* Interior del Mockup interactivo por industria */}
                <div
                  key={activeDemo.key}
                  className="animate-tab-panel p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-5"
                >
                  <div className="lg:col-span-8 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src="/logo.png"
                          alt="360PARTES"
                          className="w-12 h-12 object-contain drop-shadow-[0_0_16px_rgba(34,211,238,0.45)]"
                        />
                        <div>
                          <div className="text-lg font-semibold text-white">{activeDemo.greeting}</div>
                          <div className="text-xs text-slate-400">{activeDemo.subtitle}</div>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-cyan-400/10 border border-cyan-300/25 text-cyan-200">
                        Datos de ejemplo · {activeDemo.label}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                        <div className="text-[11px] text-slate-400">Ventas del mes (demo)</div>
                        <div className="text-xl sm:text-2xl font-semibold text-white font-mono-num mt-1">
                          {activeDemo.sales}
                        </div>
                        <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
                          <TrendingUp size={12} /> {activeDemo.growth}
                        </div>
                      </div>
                      <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                        <div className="text-[11px] text-slate-400">Valor comercial stock</div>
                        <div className="text-xl sm:text-2xl font-semibold text-cyan-300 font-mono-num mt-1">
                          {activeDemo.stockValue}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1">{activeDemo.refs}</div>
                      </div>
                      <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08]">
                        <div className="text-[11px] text-slate-400">Facturas DIAN hoy</div>
                        <div className="text-xl sm:text-2xl font-semibold text-white font-mono-num mt-1">
                          {activeDemo.dianCount}
                        </div>
                        <div className="text-[11px] text-cyan-300 mt-1">{activeDemo.dianLabel}</div>
                      </div>
                    </div>

                    <div className="p-4 sm:p-5 rounded-2xl bg-white/[0.025] border border-white/[0.08]">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-slate-200">
                          Evolución de Ingresos y Utilidad Neta · {activeDemo.label}
                        </span>
                        <span className="text-[11px] font-mono-num text-cyan-300">Analítica BI</span>
                      </div>
                      <svg viewBox="0 0 600 135" className="w-full h-32 overflow-visible">
                        <defs>
                          <linearGradient id="areaCyan" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.34" />
                            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d={`${activeDemo.path} L 600 135 L 0 135 Z`}
                          fill="url(#areaCyan)"
                        />
                        <path
                          d={activeDemo.path}
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="2.5"
                        />
                        <circle cx="535" cy={activeDemo.dotY} r="4.5" fill="#67e8f9" />
                      </svg>
                    </div>
                  </div>

                  <div className="lg:col-span-4 space-y-3.5">
                    <div className="p-4 rounded-2xl bg-gradient-to-b from-cyan-400/[0.08] to-white/[0.02] border border-cyan-300/20">
                      <div className="flex items-center gap-2 text-xs font-semibold text-cyan-200 mb-2">
                        <Zap size={14} /> Flujo Automatizado
                      </div>
                      <div className="space-y-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-black/30 border border-white/[0.06] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-slate-100 font-medium truncate">{activeDemo.event1Title}</div>
                            <div className="text-[11px] text-slate-400 truncate">{activeDemo.event1Sub}</div>
                          </div>
                          <span className="font-mono-num text-emerald-400 font-semibold shrink-0">{activeDemo.event1Amt}</span>
                        </div>
                        <div className="p-2.5 rounded-xl bg-black/30 border border-white/[0.06] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-slate-100 font-medium truncate">{activeDemo.event2Title}</div>
                            <div className="text-[11px] text-slate-400 truncate">{activeDemo.event2Sub}</div>
                          </div>
                          <CheckCircle2 size={15} className="text-cyan-300 shrink-0" />
                        </div>
                        <div className="p-2.5 rounded-xl bg-black/30 border border-white/[0.06] flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-slate-100 font-medium truncate">{activeDemo.event3Title}</div>
                            <div className="text-[11px] text-slate-400 truncate">{activeDemo.event3Sub}</div>
                          </div>
                          <Smartphone size={14} className="text-sky-300 shrink-0" />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08]">
                      <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                        <Bot size={14} className="text-amber-300" /> Copiloto IA 360
                      </div>
                      <p className="text-[11.5px] text-slate-400 leading-relaxed">
                        {activeDemo.aiMsg}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== BENTO GRID DE MÓDULOS ===================== */}
      <section id="modulos" className="scroll-mt-24 relative py-20 sm:py-28 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <div className="text-[11px] font-mono-num uppercase tracking-[0.22em] text-cyan-300 mb-3">
                Arquitectura Modular SaaS
              </div>
              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-white leading-[1.08]">
                Todo tu negocio en una{' '}
                <span className="font-serif-editorial italic text-cyan-200">sola arquitectura</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-slate-400 leading-relaxed">
              Cada tenant activa solo los módulos contratados. Los clientes actuales operan sin
              fricción mientras escalan a pagos online, DIAN o IA cuando lo decidan.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODULES.map((m, idx) => {
              const Icon = m.icon;
              return (
                <Reveal key={m.title} delay={idx * 75}>
                  <div className="group h-full relative rounded-3xl p-6 bg-white/[0.025] border border-white/[0.08] hover:border-cyan-300/35 transition-all duration-300 hover:-translate-y-1.5 overflow-hidden">
                    <div
                      className={`pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br ${m.accent}`}
                    />
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/[0.12] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                          <Icon size={20} className={m.iconColor} />
                        </div>
                        <span className="text-[10.5px] font-mono-num uppercase tracking-[0.15em] text-slate-400">
                          {m.tag}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-white tracking-tight mb-2">
                        {m.title}
                      </h3>
                      <p className="text-sm text-slate-400 leading-relaxed">{m.desc}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== INDUSTRIAS INTERACTIVAS ===================== */}
      <section id="industrias" className="scroll-mt-24 relative py-20 sm:py-28 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-10">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.22em] text-cyan-300 mb-3">
              Parametrización por Industria
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-white">
              Se adapta a tu{' '}
              <span className="font-serif-editorial italic text-cyan-200">modelo comercial</span>
            </h2>
          </Reveal>

          <Reveal delay={80} className="flex flex-wrap items-center justify-center gap-2.5 mb-10">
            {INDUSTRIES.map((ind) => {
              const active = ind.key === activeIndustry.key;
              return (
                <button
                  key={ind.key}
                  type="button"
                  onClick={() => setActiveIndustry(ind)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-white text-[#04101D] shadow-[0_0_28px_-4px_rgba(103,232,249,0.7)] scale-[1.03]'
                      : 'bg-white/[0.04] text-slate-300 border border-white/[0.09] hover:bg-white/[0.09]'
                  }`}
                >
                  {ind.label}
                </button>
              );
            })}
          </Reveal>

          <Reveal delay={140}>
            <div
              key={activeIndustry.key}
              className="animate-tab-panel rounded-3xl p-7 sm:p-10 bg-gradient-to-br from-white/[0.045] to-cyan-500/[0.03] border border-white/[0.10] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
            >
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono-num text-cyan-300 uppercase tracking-wider">
                  <Building2 size={14} /> Plantilla lista en 1 clic
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
                  {activeIndustry.label}
                </h3>
                <p className="text-sm sm:text-base text-slate-300/85 leading-relaxed">
                  {activeIndustry.desc}
                </p>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-300 hover:text-cyan-200 pt-1"
                >
                  Probar esta configuración <ArrowRight size={15} />
                </Link>
              </div>
              <div className="lg:col-span-6 grid grid-cols-3 gap-3.5">
                {[
                  { val: activeIndustry.kpi1, label: activeIndustry.kpi1Label },
                  { val: activeIndustry.kpi2, label: activeIndustry.kpi2Label },
                  { val: activeIndustry.kpi3, label: activeIndustry.kpi3Label },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="p-4 sm:p-5 rounded-2xl bg-black/35 border border-white/[0.08] text-center"
                  >
                    <div className="text-xl sm:text-2xl font-semibold text-white font-mono-num">
                      {stat.val}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1.5 leading-snug">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== SEGURIDAD & CUMPLIMIENTO LEY 1581 ===================== */}
      <section id="seguridad" className="scroll-mt-24 relative py-20 sm:py-24 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/25 text-emerald-300 text-[11px] font-mono-num uppercase tracking-wider">
              <ShieldCheck size={13} /> Cumplimiento Ley 1581 de 2012
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-white leading-tight">
              Seguridad bancaria y{' '}
              <span className="font-serif-editorial italic text-cyan-200">auditoría inmutable</span>
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Diseñado desde cero para proteger credenciales, secretos fiscales y la trazabilidad de
              cada usuario dentro de tus sedes.
            </p>
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-300 hover:text-cyan-200 underline underline-offset-4 cursor-pointer"
            >
              Leer Política de Tratamiento de Datos Personales
            </button>
          </Reveal>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Lock,
                title: 'Cifrado Fernet AES-256 + TLS 1.3',
                desc: 'Certificados .p12 DIAN, llaves Wompi/Stripe y API keys almacenadas cifradas en reposo.',
              },
              {
                icon: ShieldCheck,
                title: 'Cambio de clave e Historial',
                desc: 'Primer acceso con clave temporal obligatoria e historial que impide reutilizar contraseñas.',
              },
              {
                icon: Layers,
                title: 'Aislamiento Multi-Tenant estricto',
                desc: 'Cada dueño opera sus propios datos, sedes, branding y permisos granulares por acción.',
              },
              {
                icon: CheckCircle2,
                title: 'Bitácora Antes / Después',
                desc: 'Cada inicio de sesión, venta, ajuste de stock o cambio de configuración queda auditado.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 80}>
                  <div className="h-full p-5 rounded-2xl bg-white/[0.025] border border-white/[0.08] hover:border-cyan-300/25 transition space-y-2">
                    <Icon size={18} className="text-cyan-300" />
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== FAQ CON ANIMACIÓN FLUIDA & CTA FINAL ===================== */}
      <section id="faq" className="scroll-mt-24 relative py-20 px-5 sm:px-8 border-t border-white/[0.06]">
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center mb-10">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.22em] text-cyan-300 mb-2">
              Preguntas Frecuentes
            </div>
            <h2 className="text-3xl font-medium tracking-[-0.03em] text-white">
              Resuelve tus dudas en segundos
            </h2>
          </Reveal>

          <div className="space-y-3">
            {FAQS.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <Reveal key={f.q} delay={idx * 65}>
                  <div
                    className={`rounded-2xl border transition-colors duration-300 overflow-hidden ${
                      isOpen
                        ? 'bg-white/[0.045] border-cyan-300/28 shadow-[0_12px_36px_-18px_rgba(34,211,238,0.3)]'
                        : 'bg-white/[0.025] border-white/[0.08] hover:border-white/[0.15]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                    >
                      <span className="text-sm font-medium text-white">{f.q}</span>
                      <ChevronDown
                        size={17}
                        className={`shrink-0 transition-transform duration-300 ease-out ${
                          isOpen ? 'rotate-180 text-cyan-300' : 'text-slate-400'
                        }`}
                      />
                    </button>
                    {/* Animación fluida de altura con CSS Grid */}
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="px-5 pb-4 pt-0.5 text-xs sm:text-sm text-slate-300/85 leading-relaxed">
                          {f.a}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* ===================== CONTACTO DIRECTO ===================== */}
        <div id="contacto" className="scroll-mt-24 max-w-5xl mx-auto mt-24">
          <Reveal className="text-center max-w-xl mx-auto mb-10">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.22em] text-cyan-300 mb-2">
              Atención Comercial y Soporte
            </div>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-white">
              Habla directo con{' '}
              <span className="font-serif-editorial italic text-cyan-200">nuestro equipo</span>
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              ¿Quieres activar 360PARTES para tu empresa, agendar una demostración o resolver dudas de integración? Contáctanos por tu canal preferido.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Reveal delay={0}>
              <a
                href="https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20conocer%20m%C3%A1s%20sobre%20360PARTES%20para%20mi%20negocio."
                target="_blank"
                rel="noopener noreferrer"
                className="group block h-full p-6 rounded-3xl bg-white/[0.025] border border-white/[0.08] hover:border-emerald-400/40 hover:bg-emerald-500/[0.06] transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300 mb-4">
                  <MessageCircle size={20} />
                </div>
                <div className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-emerald-300/90 mb-1">
                  WhatsApp Directo
                </div>
                <div className="text-base font-semibold text-white font-mono-num">
                  +57 310 369 0094
                </div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Respuesta inmediata para cotizaciones, demos y activación de planes.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 group-hover:translate-x-0.5 transition">
                  Escribir por WhatsApp <ArrowRight size={13} />
                </div>
              </a>
            </Reveal>

            <Reveal delay={80}>
              <a
                href="tel:+573103690094"
                className="group block h-full p-6 rounded-3xl bg-white/[0.025] border border-white/[0.08] hover:border-cyan-400/40 hover:bg-cyan-500/[0.06] transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center text-cyan-300 mb-4">
                  <Phone size={20} />
                </div>
                <div className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-cyan-300/90 mb-1">
                  Teléfono Comercial
                </div>
                <div className="text-base font-semibold text-white font-mono-num">
                  310 369 0094
                </div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Asesoría telefónica directa para implementación multi-sede en Colombia.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 group-hover:translate-x-0.5 transition">
                  Llamar ahora <ArrowRight size={13} />
                </div>
              </a>
            </Reveal>

            <Reveal delay={160}>
              <a
                href="mailto:alfredojoseperezmeza124@gmail.com?subject=Informaci%C3%B3n%20360PARTES%20ERP"
                className="group block h-full p-6 rounded-3xl bg-white/[0.025] border border-white/[0.08] hover:border-sky-400/40 hover:bg-sky-500/[0.06] transition-all duration-300 hover:-translate-y-1"
              >
                <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 mb-4">
                  <Mail size={20} />
                </div>
                <div className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-sky-300/90 mb-1">
                  Correo Electrónico
                </div>
                <div className="text-sm font-semibold text-white break-all">
                  alfredojoseperezmeza124@gmail.com
                </div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  Envíanos tus requerimientos técnicos, módulos o integración DIAN/Factus.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 group-hover:translate-x-0.5 transition">
                  Enviar correo <ArrowRight size={13} />
                </div>
              </a>
            </Reveal>
          </div>
        </div>

        {/* CTA Final sobre brillo cyan */}
        <Reveal delay={100} className="max-w-5xl mx-auto mt-20">
          <div className="relative rounded-[30px] overflow-hidden border border-cyan-300/20 bg-gradient-to-b from-[#071828] to-[#030911] p-10 sm:p-14 text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 inset-x-[-10%] h-60 perspective-grid-floor opacity-75"
            />
            <div className="relative z-10 max-w-xl mx-auto space-y-5">
              <img
                src="/logo.png"
                alt="360PARTES"
                className="w-16 h-16 mx-auto object-contain drop-shadow-[0_0_28px_rgba(34,211,238,0.65)]"
              />
              <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] text-white">
                Lleva tu operación comercial al{' '}
                <span className="font-serif-editorial italic text-cyan-200">siguiente nivel</span>
              </h2>
              <p className="text-sm text-slate-300/85">
                Ingresa ahora a tu consola 360PARTES en la nube o escríbenos por WhatsApp para una demostración personalizada.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-[#04101D] font-semibold text-sm shadow-[0_0_36px_-6px_rgba(103,232,249,0.75)] hover:scale-[1.02] transition"
                >
                  Ingresar a 360PARTES <ArrowRight size={15} />
                </Link>
                <a
                  href="https://wa.me/573103690094?text=Hola%2C%20deseo%20una%20demo%20de%20360PARTES."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-emerald-500/18 hover:bg-emerald-500/28 text-emerald-200 font-semibold text-sm border border-emerald-400/35 backdrop-blur-md transition"
                >
                  <MessageCircle size={16} /> Hablar por WhatsApp
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="border-t border-white/[0.07] py-8 px-5 sm:px-8 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-slate-300">
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-7 h-7 object-contain drop-shadow-[0_0_10px_rgba(34,211,238,0.45)]"
            />
            <span className="font-semibold">360PARTES</span>
            <span className="text-slate-600">·</span>
            <a href="tel:+573103690094" className="text-slate-400 hover:text-cyan-300 transition font-mono-num">
              +57 310 369 0094
            </a>
            <span className="text-slate-600">·</span>
            <a href="mailto:alfredojoseperezmeza124@gmail.com" className="text-slate-400 hover:text-cyan-300 transition">
              alfredojoseperezmeza124@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20360PARTES."
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-400 hover:text-emerald-300 transition inline-flex items-center gap-1"
            >
              <MessageCircle size={13} /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="hover:text-cyan-300 transition cursor-pointer"
            >
              Política de Privacidad (Ley 1581)
            </button>
            <Link to="/login" className="hover:text-white transition">
              Acceso al sistema
            </Link>
            <span>© {new Date().getFullYear()} 360PARTES</span>
          </div>
        </div>
      </footer>

      {/* Botón flotante de WhatsApp Liquid Glass */}
      <a
        href="https://wa.me/573103690094?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20360PARTES."
        target="_blank"
        rel="noopener noreferrer"
        title="Chatear por WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-emerald-500/90 hover:bg-emerald-400 text-[#03120D] font-semibold text-xs shadow-[0_12px_32px_-6px_rgba(16,185,129,0.75)] border border-emerald-200/40 backdrop-blur-xl hover:scale-[1.04] active:scale-[0.97] transition"
      >
        <MessageCircle size={17} />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>

      <PrivacyPolicyModal
        open={showPrivacy}
        onClose={() => setShowPrivacy(false)}
        onAccept={() => setShowPrivacy(false)}
      />
    </div>
  );
}
