import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Layers,
  Lock,
  Mail,
  MapPin,
  Maximize2,
  MessageCircle,
  MonitorSmartphone,
  Package,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';

/** Aparición cinematográfica limpia al hacer scroll */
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
      { threshold: 0.1, rootMargin: '0px 0px -28px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.985]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const SYSTEM_SCREENS = [
  {
    key: 'bi',
    label: 'Analítica BI',
    tag: 'Finanzas en vivo',
    icon: BarChart3,
    title: 'Tablero financiero y evolución de ganancias en tiempo real',
    desc: 'Visualiza ventas totales, gastos, balance neto, utilidad real sobre costo de lote, valoración comercial de stock y alertas de stock crítico.',
    image: '/screenshots/dashboard-bi.webp',
  },
  {
    key: 'inventario',
    label: 'Inventario',
    tag: 'Multi-Bodega',
    icon: Package,
    title: 'Catálogo multi-bodega con barras de stock y filtros instantáneos',
    desc: 'Filtra por marca, categoría o nivel de stock (en stock, bajo o agotado), consulta historial por lote y exporta a Excel en un clic.',
    image: '/screenshots/inventario.webp',
  },
  {
    key: 'pos',
    label: 'Punto de Venta',
    tag: 'Cobro ágil',
    icon: ShoppingCart,
    title: 'Punto de Venta rápido con múltiples métodos de pago',
    desc: 'Factura en segundos buscando por nombre, SKU o código de barras, controla descuentos, emite factura DIAN o genera links de pago online.',
    image: '/screenshots/pos.webp',
  },
  {
    key: 'mapa',
    label: 'Mapa de Sedes',
    tag: 'Geolocalización',
    icon: MapPin,
    title: 'Georreferenciación de sedes y búsqueda de stock cercano',
    desc: 'Ubica cada bodega o punto de venta sobre OpenStreetMap y calcula qué sede tiene el repuesto o producto más cerca de tu cliente.',
    image: '/screenshots/mapa-sedes.webp',
  },
  {
    key: 'tickets',
    label: 'Tickets y Reglas',
    tag: 'Parametrizable',
    icon: FileText,
    title: 'Comprobantes 58mm / 80mm / A4 con vista previa en vivo',
    desc: 'Personaliza logo, NIT, políticas de garantía, código QR, impuestos, consecutivos y reglas de negocio desde un solo panel.',
    image: '/screenshots/tickets.webp',
  },
  {
    key: 'hub',
    label: 'Panel Principal',
    tag: 'Control 360°',
    icon: Layers,
    title: 'Centro de control modular para dueños y equipos',
    desc: 'Accede en un clic a cada módulo habilitado, supervisa sedes, auditoría de actividad, pasarelas de pago y facturación electrónica.',
    image: '/screenshots/panel-principal.webp',
  },
];

const BUSINESS_CATEGORIES = [
  {
    badge: 'Autopartes y Ferretería',
    title: 'Repuestos, Talleres y Ferreterías',
    image: '/images/sector-repuestos.webp',
    items: [
      'Autopartes y motopartes',
      'Ferreterías y depósitos',
      'Lubricentros y talleres',
      'Eléctricos e iluminación',
      'Distribuidoras mayoristas',
      'Maquinaria y herramientas',
    ],
    waMsg: 'Hola, tengo un negocio de repuestos/ferretería y quiero conocer 360PARTES.',
  },
  {
    badge: 'Comercio Moderno',
    title: 'Comercio y Retail',
    image: '/images/sector-retail.webp',
    items: [
      'Tiendas de ropa y calzado',
      'Tecnología y celulares',
      'Artículos para el hogar',
      'Minimercados y abarrotes',
      'Papelerías y misceláneas',
      'Accesorios y regalos',
    ],
    waMsg: 'Hola, tengo un negocio de comercio/retail y quiero conocer 360PARTES.',
  },
  {
    badge: 'Salud y Atención',
    title: 'Salud y Servicios',
    image: '/images/sector-servicios.webp',
    items: [
      'Farmacias y droguerías',
      'Ópticas y laboratorios',
      'Veterinarias y pet shops',
      'Centros de estética y belleza',
      'Servicios técnicos',
      'Consultorios y suministros',
    ],
    waMsg: 'Hola, tengo un negocio de salud/servicios y quiero conocer 360PARTES.',
  },
];

const PLANS = [
  {
    key: 'basico',
    name: 'Plan Esencial',
    subtitle: 'Ideal para iniciar con orden total en tu primera sede',
    recommended: false,
    badge: null,
    ctaLabel: 'Solicitar este plan',
    waMsg: 'Hola, quiero cotizar el Plan Esencial de 360PARTES.',
    features: [
      { ok: true, text: 'Punto de Venta (POS) y recibos 58 / 80 mm' },
      { ok: true, text: 'Inventario con control de lotes y alertas' },
      { ok: true, text: 'Compras, gastos, clientes y proveedores' },
      { ok: true, text: 'Devoluciones y reportes exportables a Excel' },
      { ok: true, text: 'Acceso sincronizado desde Web y App Android' },
      { ok: true, text: 'Analítica BI y tablero de utilidades' },
      { ok: false, text: 'Múltiples sedes con disponibilidad global' },
      { ok: false, text: 'Pagos online (Wompi, PSE, Nequi, Bre-B, Stripe)' },
      { ok: false, text: 'Facturación electrónica DIAN / Factus API' },
    ],
  },
  {
    key: 'pro',
    name: 'Plan Pro Multi-Sede',
    subtitle: 'Potencia total: múltiples sedes, pagos online y facturación DIAN',
    recommended: true,
    badge: 'Recomendado para negocios en crecimiento',
    ctaLabel: 'Elegir Plan Pro',
    waMsg: 'Hola, quiero activar el Plan Pro Multi-Sede de 360PARTES.',
    features: [
      { ok: true, text: 'Todo lo incluido en el Plan Esencial' },
      { ok: true, text: 'Múltiples bodegas y sedes sincronizadas en vivo' },
      { ok: true, text: 'Encargados con permisos granulares por acción' },
      { ok: true, text: 'Disponibilidad global de stock entre sedes' },
      { ok: true, text: 'Pagos online y links QR (Wompi, MP, Stripe, Bre-B)' },
      { ok: true, text: 'Facturación electrónica DIAN directa o Factus API' },
      { ok: true, text: 'Mapa de sedes y búsqueda de stock cercano (GPS)' },
      { ok: true, text: 'Marca personalizada (logo, colores y comprobantes)' },
      { ok: true, text: 'Copiloto IA y soporte prioritario por WhatsApp' },
    ],
  },
];

const ECOSYSTEM_BADGES = [
  'DIAN UBL 2.1',
  'Factus API Colombia',
  'Wompi Bancolombia',
  'PSE y Bre-B',
  'Mercado Pago',
  'Stripe Cards',
  'OpenStreetMap GPS',
  'App Android Nativa',
  'Copiloto IA',
  'Cumplimiento Ley 1581',
];

const FAQS = [
  {
    q: '¿Puedo usar 360PARTES desde mi computador y mi celular al mismo tiempo?',
    a: 'Sí. Toda tu información se sincroniza en la nube en tiempo real entre la plataforma Web y la aplicación móvil Android, manteniendo tu inventario y ventas siempre al día.',
  },
  {
    q: '¿Funciona con facturación electrónica DIAN y Factus en Colombia?',
    a: 'Sí. 360PARTES soporta Conexión Directa DIAN (UBL 2.1, CUFE SHA-384 y certificado .p12) y también integración directa con Factus API Colombia.',
  },
  {
    q: '¿Cómo funcionan los links de pago con Wompi, Nequi, Bre-B o Stripe?',
    a: 'Desde la Web o el celular generas un link de pago o QR para tu cliente. Cuando el pago se aprueba, el sistema crea la venta automáticamente y descuenta el inventario sin pasos manuales.',
  },
  {
    q: '¿Cómo protege el sistema los datos de mi empresa y clientes?',
    a: 'Cumplimos la Ley 1581 de 2012: cifrado AES-256 para credenciales y certificados, HTTPS TLS 1.3, aislamiento estricto multi-sede, historial seguro de contraseñas y auditoría de cada operación.',
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [activeScreenIdx, setActiveScreenIdx] = useState(0);
  const [zoomIdx, setZoomIdx] = useState<number | null>(null);
  const [billingCycle, setBillingCycle] = useState<'mensual' | 'trimestral' | 'anual'>('mensual');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showPrivacy, setShowPrivacy] = useState(false);

  const activeScreen = SYSTEM_SCREENS[activeScreenIdx];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0;
      setScrolled(y > 14);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(max > 0 ? Math.min(100, (y / max) * 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cierre y navegación con teclado en el lightbox
  useEffect(() => {
    if (zoomIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomIdx(null);
      if (e.key === 'ArrowRight') setZoomIdx((i) => (i === null ? null : (i + 1) % SYSTEM_SCREENS.length));
      if (e.key === 'ArrowLeft')
        setZoomIdx((i) => (i === null ? null : (i - 1 + SYSTEM_SCREENS.length) % SYSTEM_SCREENS.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomIdx]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: ny * -5, y: nx * 6 });
  };

  return (
    <div className="min-h-screen bg-white text-[#111214] selection:bg-[#0D4FB8]/15 selection:text-[#0D4FB8] overflow-x-hidden">
      {/* ===================== NAVBAR CON BARRA DE PROGRESO COBALTO ===================== */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-white/92 backdrop-blur-xl border-b border-[#E6E4DF] shadow-[0_6px_24px_-16px_rgba(17,18,20,0.16)]'
            : 'bg-white/80 backdrop-blur-md border-b border-[#F1EFEA]'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-18 sm:h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 group cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-11 h-11 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div className="leading-none text-left">
              <span className="font-extrabold text-xl tracking-[-0.03em] text-[#111214]">
                360<span className="text-[#0D4FB8]">PARTES</span>
              </span>
              <span className="block text-[9.5px] font-mono-num uppercase tracking-[0.18em] text-[#7C808B] mt-0.5">
                Cloud ERP · POS
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-[14px] font-semibold text-[#4A4E57]">
            {[
              { id: 'sistema', label: 'El sistema' },
              { id: 'negocios', label: 'Tipos de negocio' },
              { id: 'planes', label: 'Planes' },
              { id: 'seguridad', label: 'Seguridad' },
              { id: 'contacto', label: 'Contáctanos' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="hover:text-[#0D4FB8] transition cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13.5px] font-bold bg-[#111214] hover:bg-[#0D4FB8] text-white transition shadow-[0_8px_20px_-10px_rgba(17,18,20,0.45)]"
          >
            Inicio de sesión
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Barra fina de progreso de lectura */}
        <div className="h-[2.5px] w-full bg-transparent overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#0D4FB8] via-[#2563EB] to-[#0EA5E9] transition-[width] duration-100"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      {/* ===================== HERO PODEROSO EN 2 COLUMNAS (ESTILO TREINTA + COLORES 360PARTES) ===================== */}
      <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-5 sm:px-8 bg-[#FAF9F6] overflow-hidden">
        {/* Retícula sutil arquitectónica + luz de estudio cobalto suave */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 editorial-grid-bg opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[-10%] w-[680px] h-[540px] rounded-full blur-[130px] opacity-[0.22]"
          style={{
            background: 'radial-gradient(circle, #3B82F6 0%, #93C5FD 45%, transparent 75%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[-100px] left-[-8%] w-[460px] h-[340px] rounded-full blur-[110px] opacity-[0.14]"
          style={{ backgroundColor: '#0D4FB8' }}
        />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Columna izquierda */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#DFDCD4] shadow-xs text-[11.5px] font-bold text-[#0D4FB8]">
              <Sparkles size={13} /> Plataforma ERP Multi-Sede · Colombia &amp; LATAM
            </div>

            <h1 className="text-[2.55rem] sm:text-5xl xl:text-[3.55rem] font-extrabold tracking-[-0.04em] leading-[1.09] text-[#111214]">
              Sistema de{' '}
              <span className="inline-flex items-center px-4 py-1 my-1 rounded-2xl bg-[#111214] text-white shadow-[0_14px_30px_-14px_rgba(13,79,184,0.65)] border-b-2 border-[#0D4FB8]">
                <span className="text-[#60A5FA]">Punto de venta</span>
              </span>{' '}
              para tu negocio
            </h1>

            <p className="text-base sm:text-[17.5px] text-[#4A4E57] leading-[1.65] max-w-lg">
              Digitaliza inventarios multi-bodega, facturación electrónica{' '}
              <strong className="text-[#111214] font-bold">DIAN y Factus</strong>, pagos online y
              sucursales con <strong className="text-[#0D4FB8] font-bold">360PARTES</strong>.
            </p>

            {/* 3 pilares de valor */}
            <ul className="space-y-3 pt-1">
              {[
                { icon: Store, text: 'Controla una o múltiples sedes y bodegas en tiempo real' },
                { icon: MonitorSmartphone, text: 'Úsalo sincronizado desde computador (Web) y celular (Android)' },
                { icon: TrendingUp, text: 'Conoce tus ganancias netas, stock crítico y DIAN al instante' },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <li key={b.text} className="flex items-center gap-3.5 text-[14.5px] text-[#1F232A] font-semibold">
                    <span className="w-9 h-9 rounded-xl bg-white border border-[#DCE6F7] text-[#0D4FB8] shadow-xs flex items-center justify-center shrink-0">
                      <Icon size={17} />
                    </span>
                    <span>{b.text}</span>
                  </li>
                );
              })}
            </ul>

            {/* Botones principales: Empieza ahora + Contáctanos */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/login"
                className="group inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#111214] hover:bg-[#0D4FB8] text-white font-bold text-sm shadow-[0_14px_28px_-12px_rgba(17,18,20,0.45)] hover:-translate-y-0.5 transition-all duration-200"
              >
                Empieza ahora
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('contacto')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-[#EFF5FF] text-[#111214] hover:text-[#0D4FB8] font-bold text-sm border-2 border-[#DCD9D0] hover:border-[#0D4FB8]/45 shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                <MessageCircle size={16} className="text-[#0D4FB8]" />
                Contáctanos
              </button>
            </div>
          </div>

          {/* Columna derecha — Escenario 3D de Estudio: Laptop + Teléfono + Badges flotantes */}
          <div
            onMouseMove={handleStageMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            className="lg:col-span-6 relative pt-4 pb-8 sm:pb-12"
            style={{ perspective: '1200px' }}
          >
            {/* Píldora superior flotante */}
            <div className="flex justify-end mb-3">
              <div className="animate-float-gentle-b inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0D4FB8] text-white text-xs font-bold shadow-[0_12px_26px_-10px_rgba(13,79,184,0.65)]">
                <CheckCircle2 size={14} className="text-[#93C5FD]" />
                Multi-sede · DIAN Directa · Pagos Wompi &amp; Bre-B
              </div>
            </div>

            {/* Laptop 3D interactivo */}
            <div
              style={{
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 220ms ease-out',
              }}
              className="relative"
            >
              <div className="rounded-[20px] bg-[#14171F] p-2.5 sm:p-3.5 studio-device-shadow border border-[#2C313E]">
                {/* Barra superior tipo macOS con brillo especular */}
                <div className="flex items-center justify-between px-2 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
                  </div>
                  <div className="px-3 py-0.5 rounded-full bg-white/[0.06] text-[10px] font-mono-num text-white/65">
                    https://360partes.cloud/analytics
                  </div>
                  <span className="text-[10px] font-mono-num text-[#4ADE80] font-semibold">● EN LÍNEA</span>
                </div>

                {/* Pantalla real */}
                <button
                  type="button"
                  onClick={() => setZoomIdx(0)}
                  className="block w-full rounded-xl overflow-hidden bg-[#0B1120] border border-white/10 group relative cursor-zoom-in"
                >
                  <img
                    src="/screenshots/dashboard-bi.webp"
                    alt="Panel Analítica BI real de 360PARTES"
                    className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition flex items-end justify-end p-3">
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/70 text-white text-[11px] font-semibold backdrop-blur-md">
                      <Maximize2 size={12} /> Ampliar pantalla real
                    </span>
                  </div>
                </button>
              </div>
              {/* Base metálica realista del MacBook */}
              <div className="mx-auto w-[94%] h-3.5 bg-gradient-to-b from-[#E5E7EB] via-[#CBD5E1] to-[#94A3B8] rounded-b-2xl shadow-lg relative">
                <div className="mx-auto w-20 h-1 bg-[#64748B]/40 rounded-b-full" />
              </div>
            </div>

            {/* Marco realista de Teléfono Android superpuesto (estilo Treinta) */}
            <button
              type="button"
              onClick={() => setZoomIdx(1)}
              title="Ver Inventario real"
              className="hidden sm:block animate-float-gentle-a absolute -bottom-2 -left-4 w-44 rounded-[24px] bg-[#14171F] p-2 shadow-[0_24px_50px_-14px_rgba(17,18,20,0.48)] border-2 border-[#2E3442] hover:scale-[1.04] transition cursor-pointer text-left"
            >
              <div className="mx-auto w-12 h-1 rounded-full bg-white/20 mb-1.5" />
              <div className="rounded-[16px] overflow-hidden bg-[#0B1120] border border-white/10">
                <div className="px-2.5 py-1.5 bg-[#0D4FB8] flex items-center justify-between text-white">
                  <span className="text-[9px] font-bold tracking-wide">360PARTES App</span>
                  <Smartphone size={10} />
                </div>
                <img
                  src="/screenshots/inventario.webp"
                  alt="Inventario real en 360PARTES"
                  className="w-full h-28 object-cover object-left-top"
                />
                <div className="px-2.5 py-2 bg-[#0F172A] flex items-center justify-between">
                  <span className="text-[9.5px] font-semibold text-white">Stock en vivo</span>
                  <span className="text-[9px] font-mono-num text-[#4ADE80] font-bold">Sync ✓</span>
                </div>
              </div>
            </button>

            {/* Tarjeta flotante derecha: Facturación DIAN */}
            <div className="hidden sm:flex animate-float-gentle-b absolute -bottom-3 right-2 items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-white border border-[#E3E0D8] shadow-[0_18px_38px_-14px_rgba(17,18,20,0.24)]">
              <div className="w-9 h-9 rounded-xl bg-[#ECFDF3] text-[#15803D] flex items-center justify-center shrink-0">
                <ShieldCheck size={18} />
              </div>
              <div className="leading-tight">
                <div className="text-xs font-bold text-[#111214]">DIAN &amp; Factus</div>
                <div className="text-[10.5px] text-[#52555E]">Factura UBL 2.1 + CUFE</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== BANDA DE PODER Y ECOSISTEMA EN MOVIMIENTO ===================== */}
      <section className="bg-[#111214] text-white border-y border-white/10 overflow-hidden">
        {/* 4 pilares numéricos de alto impacto */}
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-9 grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-white/10">
          {[
            { big: '360°', label: 'Control Multi-Sede', sub: 'Todas tus bodegas en una cuenta' },
            { big: 'Web + App', label: 'Sincronía Instantánea', sub: 'Computador y Android en vivo' },
            { big: 'DIAN', label: 'Facturación Electrónica', sub: 'Conexión Directa UBL 2.1 + Factus' },
            { big: '4+ Canales', label: 'Pagos Omnicanales', sub: 'Wompi, PSE, Nequi, Bre-B y Stripe' },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-mono-num">
                {stat.big}
              </div>
              <div className="text-xs sm:text-sm font-bold text-[#60A5FA]">{stat.label}</div>
              <div className="text-[11.5px] text-[#9CA3AF]">{stat.sub}</div>
            </div>
          ))}
        </div>

        {/* Cinta continua de integraciones */}
        <div className="py-3.5 relative">
          <div className="animate-marquee flex items-center gap-8">
            {[...ECOSYSTEM_BADGES, ...ECOSYSTEM_BADGES].map((item, idx) => (
              <div
                key={`${item}-${idx}`}
                className="flex items-center gap-3 text-xs font-mono-num uppercase tracking-[0.14em] text-[#CBD5E1] shrink-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== GALERÍA FLAGSHIP DE IMÁGENES REALES DEL SISTEMA ===================== */}
      <section id="sistema" className="scroll-mt-24 py-20 sm:py-28 px-5 sm:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-[0.18em] text-[#0D4FB8] font-bold mb-2">
                <Layers size={14} /> Capturas Reales de la Plataforma
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-[#111214] leading-[1.08]">
                Conoce <span className="text-[#0D4FB8]">360PARTES</span> por dentro
              </h2>
            </div>
            <p className="max-w-sm text-sm sm:text-base text-[#52555E]">
              Sin simulaciones: recorre las pantallas reales donde operas ventas, inventario,
              analítica financiera, sedes en mapa y recibos.
            </p>
          </Reveal>

          {/* Selector de módulos */}
          <Reveal delay={60} className="flex flex-wrap items-center gap-2 mb-7">
            {SYSTEM_SCREENS.map((sc, idx) => {
              const Icon = sc.icon;
              const active = idx === activeScreenIdx;
              return (
                <button
                  key={sc.key}
                  type="button"
                  onClick={() => setActiveScreenIdx(idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#0D4FB8] text-white shadow-[0_10px_24px_-10px_rgba(13,79,184,0.65)] -translate-y-0.5'
                      : 'bg-[#FAF9F6] text-[#4A4E57] border border-[#E3E0D8] hover:border-[#0D4FB8]/45 hover:text-[#111214]'
                  }`}
                >
                  <Icon size={15} />
                  {sc.label}
                </button>
              );
            })}
          </Reveal>

          {/* Escenario principal de captura real */}
          <Reveal delay={100}>
            <div
              key={activeScreen.key}
              className="animate-tab-panel rounded-[26px] bg-[#111214] p-3 sm:p-5 studio-device-shadow border border-[#272B36]"
            >
              {/* Encabezado dentro del escenario */}
              <div className="px-3 pb-4 pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-[11px] font-mono-num uppercase tracking-wider text-[#60A5FA] font-bold">
                    <span>{activeScreen.tag}</span>
                    <span className="text-white/25">·</span>
                    <span className="text-white/55">
                      {activeScreenIdx + 1} / {SYSTEM_SCREENS.length}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-xl font-bold text-white leading-snug">
                    {activeScreen.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#9CA3AF] max-w-2xl">{activeScreen.desc}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveScreenIdx(
                        (activeScreenIdx - 1 + SYSTEM_SCREENS.length) % SYSTEM_SCREENS.length
                      )
                    }
                    className="w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] text-white flex items-center justify-center transition cursor-pointer"
                    title="Anterior"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveScreenIdx((activeScreenIdx + 1) % SYSTEM_SCREENS.length)}
                    className="w-9 h-9 rounded-xl bg-white/[0.08] hover:bg-white/[0.16] text-white flex items-center justify-center transition cursor-pointer"
                    title="Siguiente"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomIdx(activeScreenIdx)}
                    className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#0D4FB8] hover:bg-[#1D63D8] text-white text-xs font-bold transition cursor-pointer"
                  >
                    <Maximize2 size={13} /> Pantalla completa
                  </button>
                </div>
              </div>

              {/* Imagen real */}
              <div
                onClick={() => setZoomIdx(activeScreenIdx)}
                className="rounded-2xl overflow-hidden border border-white/10 cursor-zoom-in group relative bg-[#0B1120]"
              >
                <img
                  src={activeScreen.image}
                  alt={activeScreen.title}
                  className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.01]"
                />
              </div>

              {/* Tira de miniaturas interactivas debajo */}
              <div className="mt-4 grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {SYSTEM_SCREENS.map((sc, idx) => {
                  const sel = idx === activeScreenIdx;
                  return (
                    <button
                      key={sc.key}
                      type="button"
                      onClick={() => setActiveScreenIdx(idx)}
                      className={`group rounded-xl overflow-hidden border-2 transition-all text-left cursor-pointer ${
                        sel
                          ? 'border-[#3B82F6] ring-2 ring-[#3B82F6]/30 scale-[1.02]'
                          : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/30'
                      }`}
                    >
                      <img
                        src={sc.image}
                        alt={sc.label}
                        className="w-full h-12 sm:h-14 object-cover object-top block"
                      />
                      <div className="px-2 py-1 bg-[#1B1F2A] text-[10px] font-semibold text-white truncate">
                        {sc.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== NO IMPORTA EL TIPO DE NEGOCIO (ESTILO TREINTA ELEVADO) ===================== */}
      <section id="negocios" className="scroll-mt-24 py-20 sm:py-28 px-5 sm:px-8 bg-[#FAF9F6] border-t border-[#ECEAE4]">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF5FF] border border-[#CFE0FF] text-[11px] font-mono-num uppercase tracking-wider text-[#0D4FB8] font-bold mb-3">
              Versatilidad Multi-Industria
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-[#111214]">
              No importa el tipo de negocio que tengas
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#52555E]">
              En 360PARTES adaptamos campos, inventario, recibos y facturación a tu operación real
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {BUSINESS_CATEGORIES.map((cat, idx) => (
              <Reveal key={cat.title} delay={idx * 90} className="flex flex-col">
                <div className="group flex-1 rounded-3xl bg-white border border-[#E3E0D8] shadow-[0_14px_38px_-20px_rgba(17,18,20,0.16)] hover:shadow-[0_24px_54px_-20px_rgba(13,79,184,0.22)] hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E5E7EB]">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                    <span className="absolute bottom-3 left-4 px-3 py-1 rounded-full bg-white/95 text-[#111214] text-[11px] font-bold shadow-sm">
                      {cat.badge}
                    </span>
                  </div>

                  <div className="p-6 flex-1">
                    <h3 className="text-xl font-extrabold text-[#111214] tracking-tight mb-4">
                      {cat.title}
                    </h3>
                    <ul className="space-y-2.5">
                      {cat.items.map((item) => (
                        <li key={item} className="flex items-center gap-2.5 text-sm text-[#4A4E57] font-medium">
                          <span className="w-2 h-2 rounded-full bg-[#0D4FB8] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <a
                  href={`https://wa.me/573103690094?text=${encodeURIComponent(cat.waMsg)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-4 w-full py-3.5 rounded-xl bg-[#111214] hover:bg-[#0D4FB8] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_10px_24px_-12px_rgba(17,18,20,0.45)] transition-all"
                >
                  Contáctanos
                  <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PLANES MODULARES (ESTILO TREINTA DE ALTO IMPACTO) ===================== */}
      <section id="planes" className="scroll-mt-24 py-20 sm:py-28 px-5 sm:px-8 bg-white border-t border-[#ECEAE4]">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] text-[#111214]">
              Planes pensados para crecer contigo
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#52555E]">
              Elige el plan ideal para tus sedes y activa módulos adicionales sin interrumpir tu operación.
            </p>
          </Reveal>

          {/* Toggle de periodicidad */}
          <div className="flex justify-center mb-12">
            <div className="inline-flex items-center p-1.5 rounded-2xl bg-[#F3F1EC] border border-[#E3E0D8] shadow-inner">
              {([
                { id: 'mensual', label: 'Mensual' },
                { id: 'trimestral', label: 'Trimestral' },
                { id: 'anual', label: 'Anual', badge: '-20%' },
              ] as const).map((tab) => {
                const active = billingCycle === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setBillingCycle(tab.id)}
                    className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#111214] text-white shadow-sm'
                        : 'text-[#52555E] hover:text-[#111214]'
                    }`}
                  >
                    {tab.label}
                    {'badge' in tab && tab.badge && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[#15803D] text-white text-[10px] font-extrabold">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-stretch">
            {PLANS.map((plan, idx) => (
              <Reveal key={plan.key} delay={idx * 90} className="flex">
                <div
                  className={`w-full rounded-3xl bg-white flex flex-col overflow-hidden transition-all duration-300 ${
                    plan.recommended
                      ? 'border-2 border-[#0D4FB8] shadow-[0_26px_64px_-22px_rgba(13,79,184,0.32)] md:-translate-y-2'
                      : 'border border-[#E3E0D8] shadow-[0_14px_34px_-20px_rgba(17,18,20,0.14)]'
                  }`}
                >
                  {plan.badge && (
                    <div className="bg-gradient-to-r from-[#0D4FB8] to-[#2563EB] text-white text-center text-xs font-extrabold py-2.5 px-4 tracking-wide uppercase">
                      ★ {plan.badge}
                    </div>
                  )}

                  <div className="p-7 sm:p-9 flex-1 flex flex-col">
                    <div
                      className={`text-center pb-6 border-b border-[#ECEAE4] rounded-2xl p-4 -mx-2 ${
                        plan.recommended ? 'bg-[#EFF5FF]/70' : 'bg-[#FAF9F6]'
                      }`}
                    >
                      <h3 className="text-2xl font-extrabold text-[#111214]">{plan.name}</h3>
                      <p className="text-xs sm:text-sm text-[#52555E] mt-1">{plan.subtitle}</p>
                      <div className="mt-4">
                        <span className="text-2xl sm:text-3xl font-extrabold text-[#111214] tracking-tight">
                          {billingCycle === 'anual'
                            ? 'Tarifa anual preferencial'
                            : billingCycle === 'trimestral'
                              ? 'Tarifa trimestral'
                              : 'Cotización a medida'}
                        </span>
                      </div>
                      <p className="text-xs text-[#0D4FB8] font-bold mt-1.5">
                        Acompañamiento de configuración inicial incluido
                      </p>
                    </div>

                    <ul className="py-7 space-y-3.5 flex-1">
                      {plan.features.map((f) => (
                        <li key={f.text} className="flex items-start gap-3 text-sm font-medium">
                          {f.ok ? (
                            <span className="w-5 h-5 rounded-full bg-[#ECFDF3] text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                              <Check size={13} strokeWidth={3} />
                            </span>
                          ) : (
                            <span className="w-5 h-5 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 mt-0.5">
                              <X size={12} strokeWidth={3} />
                            </span>
                          )}
                          <span className={f.ok ? 'text-[#1F232A]' : 'text-[#9498A1]'}>
                            {f.text}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href={`https://wa.me/573103690094?text=${encodeURIComponent(
                        `${plan.waMsg} (Modalidad ${billingCycle})`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 ${
                        plan.recommended
                          ? 'bg-[#0D4FB8] hover:bg-[#0A3E92] text-white shadow-[0_14px_28px_-12px_rgba(13,79,184,0.6)]'
                          : 'bg-[#111214] hover:bg-[#23262D] text-white shadow-sm'
                      }`}
                    >
                      {plan.ctaLabel}
                      <ArrowRight size={16} />
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SEGURIDAD & LEY 1581 ===================== */}
      <section id="seguridad" className="scroll-mt-24 py-20 px-5 sm:px-8 bg-[#111214] text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full blur-[120px] opacity-25"
          style={{ backgroundColor: '#0D4FB8' }}
        />
        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/15 text-xs font-bold text-[#E2E8F0]">
              <ShieldCheck size={14} className="text-[#4ADE80]" /> Cumplimiento Ley 1581 de 2012
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Seguridad corporativa para tus sedes y tus datos
            </h2>
            <p className="text-sm sm:text-base text-[#A5A9B4] leading-relaxed">
              Aislamiento estricto multi-tenant, cifrado de certificados DIAN y llaves de pago,
              control de historial de contraseñas y auditoría inmutable.
            </p>
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#60A5FA] hover:text-white transition cursor-pointer"
            >
              Ver Política de Tratamiento de Datos Personales <ArrowUpRight size={14} />
            </button>
          </Reveal>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: Lock,
                title: 'Cifrado AES-256 + TLS 1.3',
                desc: 'Certificados DIAN .p12 y credenciales de pasarelas cifrados en reposo y tránsito.',
              },
              {
                icon: ShieldCheck,
                title: 'Auditoría Antes/Después',
                desc: 'Cada inicio de sesión, venta, ajuste de stock o cambio queda registrado.',
              },
              {
                icon: Layers,
                title: 'Permisos Granulares',
                desc: 'Define exactamente qué módulos y acciones puede usar cada encargado.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 75}>
                  <div className="h-full p-6 rounded-2xl bg-white/[0.045] border border-white/[0.11] hover:border-[#3B82F6]/50 transition space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0D4FB8]/25 border border-[#3B82F6]/30 flex items-center justify-center text-[#60A5FA]">
                      <Icon size={18} />
                    </div>
                    <h3 className="text-sm font-bold text-white">{item.title}</h3>
                    <p className="text-xs text-[#A5A9B4] leading-relaxed">{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== PREGUNTAS FRECUENTES ===================== */}
      <section className="py-20 px-5 sm:px-8 bg-white border-b border-[#ECEAE4]">
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center mb-10">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#111214]">
              Preguntas frecuentes
            </h2>
          </Reveal>

          <div className="divide-y divide-[#E6E4DF] border-y border-[#E6E4DF]">
            {FAQS.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={f.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 text-left flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#111214] group-hover:text-[#0D4FB8] transition">
                      {f.q}
                    </span>
                    <ChevronDown
                      size={19}
                      className={`shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#0D4FB8]' : 'text-[#7C808B]'
                      }`}
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 text-sm text-[#52555E] leading-relaxed">{f.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== CONTÁCTANOS ===================== */}
      <section id="contacto" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF9F6]">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center max-w-xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E3E0D8] text-[11px] font-mono-num uppercase tracking-wider text-[#0D4FB8] font-bold mb-3">
              Atención Directa
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111214]">
              Contáctanos hoy mismo
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#52555E]">
              Habla directamente con nosotros para activar tu cuenta, cotizar tu plan o resolver
              cualquier duda.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <a
              href="https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20conocer%20m%C3%A1s%20sobre%20360PARTES."
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 rounded-2xl bg-white border border-[#E3E0D8] hover:border-[#15803D] shadow-[0_12px_30px_-20px_rgba(17,18,20,0.16)] hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#ECFDF3] text-[#15803D] flex items-center justify-center mb-4">
                  <MessageCircle size={23} />
                </div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#15803D]">
                  WhatsApp Directo
                </div>
                <div className="text-lg font-extrabold text-[#111214] font-mono-num mt-1">
                  +57 310 369 0094
                </div>
                <p className="text-xs text-[#52555E] mt-1.5">Respuesta inmediata para planes y soporte.</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#15803D] group-hover:translate-x-0.5 transition">
                Escribir por WhatsApp <ArrowRight size={14} />
              </span>
            </a>

            <a
              href="tel:+573103690094"
              className="group p-6 rounded-2xl bg-white border border-[#E3E0D8] hover:border-[#0D4FB8] shadow-[0_12px_30px_-20px_rgba(17,18,20,0.16)] hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#EFF5FF] text-[#0D4FB8] flex items-center justify-center mb-4">
                  <Phone size={21} />
                </div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#0D4FB8]">
                  Teléfono
                </div>
                <div className="text-lg font-extrabold text-[#111214] font-mono-num mt-1">
                  310 369 0094
                </div>
                <p className="text-xs text-[#52555E] mt-1.5">Llamada directa de asesoría comercial.</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0D4FB8] group-hover:translate-x-0.5 transition">
                Llamar ahora <ArrowRight size={14} />
              </span>
            </a>

            <a
              href="mailto:alfredojoseperezmeza124@gmail.com?subject=Informaci%C3%B3n%20360PARTES"
              className="group p-6 rounded-2xl bg-white border border-[#E3E0D8] hover:border-[#111214] shadow-[0_12px_30px_-20px_rgba(17,18,20,0.16)] hover:-translate-y-1 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#F3F1EC] text-[#111214] flex items-center justify-center mb-4">
                  <Mail size={21} />
                </div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#52555E]">
                  Correo Electrónico
                </div>
                <div className="text-sm font-extrabold text-[#111214] break-all mt-1">
                  alfredojoseperezmeza124@gmail.com
                </div>
                <p className="text-xs text-[#52555E] mt-1.5">Cotizaciones e integraciones a medida.</p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#111214] group-hover:translate-x-0.5 transition">
                Enviar correo <ArrowRight size={14} />
              </span>
            </a>
          </div>

          {/* Banner CTA final poderoso en Azul Cobalto 360PARTES */}
          <div className="mt-14 rounded-3xl bg-gradient-to-br from-[#0D4FB8] via-[#0B3F96] to-[#111214] p-8 sm:p-12 text-center text-white shadow-[0_26px_64px_-22px_rgba(13,79,184,0.45)] space-y-5">
            <img src="/logo.png" alt="360PARTES" className="w-14 h-14 mx-auto object-contain" />
            <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Lleva el control total de tu negocio con 360PARTES
            </h3>
            <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto">
              Ingresa ahora a tu panel en la nube o escríbenos por WhatsApp para activar tu cuenta hoy mismo.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/login"
                className="px-7 py-3.5 rounded-xl bg-white hover:bg-[#FAF9F6] text-[#111214] font-bold text-sm shadow-md transition"
              >
                Iniciar sesión
              </Link>
              <a
                href="https://wa.me/573103690094?text=Hola%2C%20quiero%20activar%20360PARTES%20en%20mi%20negocio."
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold text-sm inline-flex items-center gap-2 shadow-md transition"
              >
                <MessageCircle size={17} /> Hablar por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="border-t border-[#E6E4DF] py-7 px-5 sm:px-8 text-xs text-[#6B707C] bg-white">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-[#111214]">
            <img src="/logo.png" alt="360PARTES" className="w-6 h-6 object-contain" />
            <span className="font-extrabold">360PARTES</span>
            <span className="text-[#D4D1C8]">·</span>
            <a href="tel:+573103690094" className="text-[#52555E] hover:text-[#111214] font-mono-num">
              +57 310 369 0094
            </a>
            <span className="text-[#D4D1C8]">·</span>
            <a
              href="mailto:alfredojoseperezmeza124@gmail.com"
              className="text-[#52555E] hover:text-[#111214]"
            >
              alfredojoseperezmeza124@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="hover:text-[#111214] transition cursor-pointer"
            >
              Política de Privacidad (Ley 1581)
            </button>
            <Link to="/login" className="hover:text-[#111214] transition">
              Inicio de sesión
            </Link>
            <span>© {new Date().getFullYear()} 360PARTES</span>
          </div>
        </div>
      </footer>

      {/* Botón flotante circular de WhatsApp */}
      <a
        href="https://wa.me/573103690094?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20360PARTES."
        target="_blank"
        rel="noopener noreferrer"
        title="Chatear por WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white flex items-center justify-center shadow-[0_12px_30px_-6px_rgba(34,197,94,0.7)] hover:scale-105 active:scale-95 transition"
      >
        <MessageCircle size={26} />
      </a>

      {/* Lightbox navegable con teclado/flechas para capturas reales */}
      {zoomIdx !== null && (
        <div
          onClick={() => setZoomIdx(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm p-4 sm:p-8 flex flex-col items-center justify-center animate-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-6xl w-full bg-[#111214] rounded-2xl border border-white/15 overflow-hidden shadow-2xl animate-modal-in"
          >
            <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between text-white gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-mono-num text-[#60A5FA] uppercase">
                  {SYSTEM_SCREENS[zoomIdx].label} · {zoomIdx + 1}/{SYSTEM_SCREENS.length}
                </div>
                <div className="text-sm font-bold truncate">{SYSTEM_SCREENS[zoomIdx].title}</div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setZoomIdx((zoomIdx - 1 + SYSTEM_SCREENS.length) % SYSTEM_SCREENS.length)
                  }
                  className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                  title="Anterior"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomIdx((zoomIdx + 1) % SYSTEM_SCREENS.length)}
                  className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                  title="Siguiente"
                >
                  <ChevronRight size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomIdx(null)}
                  className="p-2 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                  title="Cerrar (Esc)"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <img
              src={SYSTEM_SCREENS[zoomIdx].image}
              alt={SYSTEM_SCREENS[zoomIdx].title}
              className="w-full h-auto block"
            />
          </div>
        </div>
      )}

      <PrivacyPolicyModal
        open={showPrivacy}
        onClose={() => setShowPrivacy(false)}
        onAccept={() => setShowPrivacy(false)}
      />
    </div>
  );
}
