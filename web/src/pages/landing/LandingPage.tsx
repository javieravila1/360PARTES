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
  Menu,
  MessageCircle,
  MonitorSmartphone,
  Package,
  Phone,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import { DemoScreen, MobileDemoScreen, type DemoViewId } from './DemoScreens';
import { captureUtmParams, formatUtmTag, type UtmAttribution } from '../../utils/routes';

interface BusinessSectorCard {
  title: string;
  image: string;
  imageAlt: string;
  tag: string;
  items: string[];
}

interface SystemDemoView {
  id: DemoViewId;
  tabLabel: string;
  shortDesc: string;
  icon: typeof BarChart3;
  badge: string;
  title: string;
  description: string;
}

interface PlanOption {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  highlighted?: boolean;
  icon: typeof Smartphone;
  ctaLabel: string;
  ctaHref: string;
  features: { label: string; included: boolean }[];
}

interface FaqItem {
  question: string;
  answer: string;
}

const CONTACT_EMAIL = 'alfredojoseperezmeza124@gmail.com';
const CONTACT_PHONE_DISPLAY = '+57 310 369 0094';
const CONTACT_PHONE_TEL = 'tel:+573103690094';
const WHATSAPP_URL =
  'https://wa.me/573103690094?text=Hola%2C%20quiero%20conocer%20m%C3%A1s%20sobre%20360PARTES%20para%20mi%20negocio.';

const CONTAINER = 'w-full max-w-[2080px] mx-auto px-5 sm:px-8 lg:px-10 xl:px-12';

const SYSTEM_VIEWS: SystemDemoView[] = [
  {
    id: 'inventario',
    tabLabel: 'Inventario',
    shortDesc: 'Stock por bodega y alertas',
    icon: Package,
    badge: 'Inventario y Bodegas',
    title: 'Controla referencias, precios y existencias por sede',
    description:
      'Consulta qué hay disponible en cada bodega, recibe avisos cuando un producto esté por agotarse y exporta tu catálogo a Excel en segundos.',
  },
  {
    id: 'pos',
    tabLabel: 'Punto de Venta',
    shortDesc: 'Caja rápida y pagos',
    icon: ShoppingCart,
    badge: 'Punto de Venta',
    title: 'Factura en mostrador sin filas ni demoras',
    description:
      'Busca productos por nombre o código de barras, cobra en efectivo, transferencia, tarjeta o link Wompi y descuenta el inventario automáticamente.',
  },
  {
    id: 'dashboard',
    tabLabel: 'Reportes BI',
    shortDesc: 'Ventas y utilidad real',
    icon: BarChart3,
    badge: 'Reportes y Finanzas',
    title: 'Mira tus ventas, margen y utilidad al instante',
    description:
      'Compara el rendimiento de cada sede, revisa los productos que más rotan y toma decisiones con números claros sin armar hojas de cálculo.',
  },
  {
    id: 'mapa',
    tabLabel: 'Mapa de Sedes',
    shortDesc: 'Ubicación de sucursales',
    icon: MapPin,
    badge: 'Cobertura Multi-Sede',
    title: 'Visualiza todas tus sucursales en un solo mapa',
    description:
      'Ubica tus puntos de venta y bodegas con dirección real y revisa cómo va el movimiento comercial en cada ciudad.',
  },
  {
    id: 'tickets',
    tabLabel: 'Facturación DIAN',
    shortDesc: 'Tickets y factura legal',
    icon: FileText,
    badge: 'DIAN y Comprobantes',
    title: 'Emite factura electrónica DIAN y tickets con tu marca',
    description:
      'Personaliza el encabezado de tus recibos térmicos o PDF con tu logo, NIT y código QR, con envío directo a DIAN o mediante Factus.',
  },
  {
    id: 'panel',
    tabLabel: 'Panel del Negocio',
    shortDesc: 'Resumen del propietario',
    icon: Layers,
    badge: 'Vista de Propietario',
    title: 'Un resumen claro para supervisar todo tu equipo',
    description:
      'Entra a tu panel y consulta ventas del día, alertas de inventario, pagos aprobados y accesos rápidos a cada módulo.',
  },
];

const BUSINESS_SECTORS: BusinessSectorCard[] = [
  {
    title: 'Autopartes, Ferreterías y Talleres',
    tag: 'Alta rotación',
    image: '/images/sector-repuestos.webp?v=2',
    imageAlt: 'Mostrador de tienda de autopartes y ferretería operando con 360PARTES',
    items: [
      'Almacenes de repuestos de motos y carros',
      'Ferreterías y depósitos de construcción',
      'Lubricentros y servitecas',
      'Distribuidoras de herramientas',
      'Talleres mecánicos y eléctricos',
      'Control por referencia, marca y bodega',
    ],
  },
  {
    title: 'Tiendas, Comercio y Retail',
    tag: 'Mostrador y en línea',
    image: '/images/sector-retail.webp?v=2',
    imageAlt: 'Comercio moderno cobrando con celular y computador',
    items: [
      'Tiendas de ropa y calzado',
      'Minimercados y abarrotes',
      'Accesorios, tecnología y celulares',
      'Papelerías y misceláneas',
      'Droguerías y productos de cuidado',
      'Ventas en caja y cobro por link de pago',
    ],
  },
  {
    title: 'Servicios y Distribuidoras Multi-Sede',
    tag: 'Multi-sucursal',
    image: '/images/sector-servicios.webp?v=2',
    imageAlt: 'Gerente de operaciones revisando sucursales en tablet',
    items: [
      'Empresas con varias sucursales',
      'Mayoristas y bodegas regionales',
      'Centros de mantenimiento técnico',
      'Negocios con vendedores externos',
      'Permisos por rol para cada empleado',
      'Reportes consolidados por sede',
    ],
  },
];

const PLAN_OPTIONS: PlanOption[] = [
  {
    id: 'esencial',
    name: 'Plan Esencial',
    subtitle: 'Para negocios con 1 sede que quieren organizar su caja e inventario.',
    icon: Smartphone,
    ctaLabel: 'Solicitar este plan',
    ctaHref:
      'https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20el%20Plan%20Esencial%20de%20360PARTES.',
    features: [
      { label: 'Punto de venta ágil en Web y App Android', included: true },
      { label: 'Control de inventario, categorías y marcas', included: true },
      { label: 'Registro de compras, proveedores y clientes', included: true },
      { label: 'Devoluciones y comprobantes con tu logo', included: true },
      { label: 'Reportes de ventas y utilidad diaria', included: true },
      { label: 'Gestión de empleados con permisos por rol', included: true },
      { label: 'Múltiples sedes y traslados entre bodegas', included: false },
      { label: 'Links de pago Wompi, PSE, Nequi y Bre-B', included: false },
      { label: 'Facturación electrónica DIAN / Factus', included: false },
    ],
  },
  {
    id: 'pro',
    name: 'Plan Empresarial 360°',
    subtitle: 'Para negocios con varias sedes, pagos en línea y facturación DIAN.',
    badge: 'Más elegido',
    highlighted: true,
    icon: MonitorSmartphone,
    ctaLabel: 'Hablar por WhatsApp',
    ctaHref:
      'https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20el%20Plan%20Empresarial%20360%20de%20360PARTES.',
    features: [
      { label: 'Todo lo incluido en el Plan Esencial', included: true },
      { label: 'Múltiples sedes y bodegas sincronizadas', included: true },
      { label: 'Panel financiero completo y comparativo por sede', included: true },
      { label: 'Links de pago con Wompi, PSE, Nequi, Bre-B y tarjetas', included: true },
      { label: 'Facturación electrónica directa DIAN o Factus', included: true },
      { label: 'Mapa de sedes y disponibilidad global de stock', included: true },
      { label: 'Auditoría de movimientos y trazabilidad por usuario', included: true },
      { label: 'Personalización visual con colores y logo propio', included: true },
      { label: 'Acompañamiento directo en configuración y puesta en marcha', included: true },
    ],
  },
];

const INTEGRATION_ITEMS = [
  'Facturación Electrónica DIAN',
  'Factus API Colombia',
  'Wompi · PSE · Nequi · Bre-B',
  'Mercado Pago & Stripe',
  'Web y App Android sincronizadas',
  'Tickets térmicos 58mm / 80mm y PDF',
  'Mapa de sedes y bodegas',
  'Respaldo y auditoría por usuario',
  'Ley 1581 de Protección de Datos',
];

const FAQS: FaqItem[] = [
  {
    question: '¿Funciona desde el computador y el celular al mismo tiempo?',
    answer:
      'Sí. Puedes vender desde el navegador en caja o desde la app Android en tu celular. Todas las ventas, facturas y cambios de inventario se actualizan al instante en ambos dispositivos.',
  },
  {
    question: '¿Cómo funciona la facturación electrónica ante la DIAN?',
    answer:
      '360PARTES permite emitir facturas electrónicas, notas crédito y documentos soporte mediante conexión directa DIAN o por medio de Factus API, enviando el PDF y el código QR a tu cliente automáticamente.',
  },
  {
    question: '¿Puedo cobrar con links de pago por WhatsApp?',
    answer:
      'Sí. Generas un link de pago desde el sistema para que tu cliente pague por PSE, Nequi, tarjeta, Bancolombia QR o Bre-B. Apenas se confirma el pago, la venta queda registrada y se descuenta el stock.',
  },
  {
    question: '¿Qué pasa si solo necesito algunos módulos al empezar?',
    answer:
      'Cada negocio activa únicamente lo que usa hoy (por ejemplo POS e inventario) y puede habilitar sedes adicionales, pagos en línea o facturación DIAN más adelante sin perder información.',
  },
  {
    question: '¿Cómo protegen la información de mi empresa y mis clientes?',
    answer:
      'Los datos de cada negocio permanecen aislados, las sesiones y contraseñas se almacenan cifradas, contamos con historial de auditoría y cumplimos con la Ley 1581 de 2012 en Colombia.',
  },
];

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const { ref, visible } = useScrollReveal();
  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out will-change-transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

const NAV_LINKS = [
  { id: 'sistema', label: 'El sistema' },
  { id: 'negocios', label: 'Tipos de negocio' },
  { id: 'planes', label: 'Planes' },
  { id: 'seguridad', label: 'Seguridad' },
  { id: 'contacto', label: 'Contáctanos' },
];

export default function LandingPage() {
  const [activeViewIdx, setActiveViewIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('inicio');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0 });
  const [utmAttribution, setUtmAttribution] = useState<UtmAttribution | null>(null);

  useEffect(() => {
    setUtmAttribution(captureUtmParams(window.location.search));
  }, []);

  const utmSuffix = formatUtmTag(utmAttribution);
  const whatsappHref = utmSuffix
    ? `${WHATSAPP_URL}${encodeURIComponent(utmSuffix)}`
    : WHATSAPP_URL;

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      let current = 'inicio';
      for (const item of NAV_LINKS) {
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.getBoundingClientRect().top;
          if (top <= 160) current = item.id;
        }
      }
      setActiveNav(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveViewIdx((i) => (i + 1) % SYSTEM_VIEWS.length);
      if (e.key === 'ArrowLeft')
        setActiveViewIdx((i) => (i - 1 + SYSTEM_VIEWS.length) % SYSTEM_VIEWS.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 82;
    window.scrollTo({ top, behavior: 'smooth' });
  };

  const handleStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({ rx: -y * 6.5, ry: x * 8.5 });
  };

  const resetStageTilt = () => setHeroTilt({ rx: 0, ry: 0 });

  const activeView = SYSTEM_VIEWS[activeViewIdx];
  const prevView = () =>
    setActiveViewIdx((i) => (i - 1 + SYSTEM_VIEWS.length) % SYSTEM_VIEWS.length);
  const nextView = () => setActiveViewIdx((i) => (i + 1) % SYSTEM_VIEWS.length);

  return (
    <div className="min-h-screen bg-[#F2F7FF] text-[#0A224A] antialiased selection:bg-[#1D4ED8]/15 selection:text-[#1D4ED8]">
      {/* ==================== NAVBAR FLOTANTE ==================== */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'pt-3 px-4 sm:px-6 lg:px-10'
            : 'pt-0 px-0 bg-[#F2F7FF]/95 backdrop-blur-md border-b border-[#DCE9FC]/70'
        }`}
        style={scrolled ? undefined : { backgroundColor: 'rgba(242, 247, 255, 0.94)' }}
      >
        <div
          className={`mx-auto transition-all duration-300 ${
            scrolled
              ? 'max-w-[2000px] rounded-full bg-white/95 backdrop-blur-xl border border-[#D4E3FA] shadow-[0_14px_38px_-14px_rgba(10,34,74,0.24)] px-5 sm:px-7 h-[64px]'
              : `${CONTAINER} h-[74px]`
          } flex items-center justify-between gap-4`}
          style={
            scrolled
              ? { backgroundColor: 'rgba(255, 255, 255, 0.96)' }
              : undefined
          }
        >
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              setMobileNavOpen(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 group shrink-0"
          >
            <img
              src="/logo.png"
              alt="360PARTES"
              className={`object-contain transition-all duration-300 group-hover:scale-105 ${
                scrolled ? 'w-10 h-10' : 'w-11 h-11'
              }`}
            />
            <div className="leading-none">
              <div className="font-display text-[19px] font-bold tracking-[-0.02em] text-[#0A224A]">
                360<span className="text-[#1D4ED8]">PARTES</span>
              </div>
              <div className="text-[11px] font-medium text-[#4B648D] mt-0.5">
                Software Comercial y POS
              </div>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-1.5 bg-[#EDF4FF]/80 p-1 rounded-full border border-[#D9E7FC]">
            {NAV_LINKS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`px-4 py-1.5 rounded-full text-[13.5px] font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#1D4ED8] shadow-[0_4px_12px_-4px_rgba(29,78,216,0.28)]'
                      : 'text-[#314C78] hover:text-[#1D4ED8] hover:bg-white/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#EBF3FF] text-[#1D4ED8] border border-[#C6DAFA] text-[13.5px] font-semibold transition"
            >
              <MessageCircle size={15} className="text-[#16A34A]" />
              Asesoría
            </a>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] hover:from-[#1E40AF] hover:to-[#1D4ED8] text-white text-[13.5px] font-semibold shadow-[0_10px_24px_-10px_rgba(29,78,216,0.55)] transition active:scale-[0.98]"
            >
              Iniciar sesión
              <ArrowRight size={15} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Abrir menú"
              className="md:hidden w-10 h-10 rounded-full bg-white border border-[#C6DAFA] text-[#0A224A] flex items-center justify-center cursor-pointer"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Menú desplegable móvil */}
        {mobileNavOpen && (
          <div className="md:hidden mx-auto max-w-[1480px] mt-2 rounded-2xl bg-white border border-[#D4E3FA] shadow-xl p-3 space-y-1">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  scrollToSection(item.id);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  activeNav === item.id
                    ? 'bg-[#EBF3FF] text-[#1D4ED8]'
                    : 'text-[#1E3A63] hover:bg-[#F4F8FF]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full mt-2 py-2.5 rounded-xl bg-[#DCFCE7] text-[#15803D] text-sm font-semibold"
            >
              <MessageCircle size={16} /> Hablar por WhatsApp
            </a>
          </div>
        )}
      </header>

      {/* ==================== HERO AZUL AMPLIO ==================== */}
      <section
        id="inicio"
        className="relative overflow-hidden pt-[96px] pb-14 lg:pt-[104px] lg:pb-16 2xl:pt-[124px] 2xl:pb-22 bg-gradient-to-b from-[#EAF2FF] via-[#F2F7FF] to-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -left-24 w-[620px] h-[620px] rounded-full bg-[#2563EB]/[0.11] blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-12 right-[-6%] w-[700px] h-[560px] rounded-full bg-[#38BDF8]/[0.14] blur-[120px]"
        />

        <div className={`relative z-10 ${CONTAINER}`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
            {/* Columna izquierda */}
            <div className="lg:col-span-5 xl:col-span-5 space-y-4 lg:space-y-5">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-[#C5DAFA] shadow-[0_6px_18px_-10px_rgba(29,78,216,0.22)]">
                <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
                <span className="text-[12px] font-semibold text-[#1E3A8A]">
                  Hecho para negocios y distribuidoras en Colombia
                </span>
              </div>

              <h1 className="font-display text-[2.2rem] sm:text-[2.65rem] lg:text-[2.85rem] xl:text-[3.4rem] 2xl:text-[4rem] font-bold tracking-[-0.03em] leading-[1.05] text-[#0A224A]">
                Controla tu{' '}
                <span className="inline-block px-2.5 py-0.5 -mx-0.5 rounded-xl bg-[#1D4ED8] text-white shadow-[0_14px_30px_-10px_rgba(29,78,216,0.6)]">
                  Punto de venta
                </span>{' '}
                e inventario sin enredos
              </h1>

              <p className="text-[15.5px] xl:text-[17.5px] 2xl:text-[18.5px] text-[#3B5278] leading-[1.58] max-w-[620px]">
                Lleva tus ventas, bodegas, clientes y facturas electrónicas DIAN desde un solo
                sistema en la nube, listo para usar en el computador y en el celular.
              </p>

              <ul className="space-y-3 pt-1">
                {[
                  {
                    icon: Store,
                    text: 'Fácil de aprender para cajeros, vendedores y administradores',
                  },
                  {
                    icon: MonitorSmartphone,
                    text: 'Sincronizado en tiempo real entre navegador web y app Android',
                  },
                  {
                    icon: TrendingUp,
                    text: 'Pagos por Wompi, PSE, Nequi, Bre-B y facturación DIAN / Factus',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.text}
                      className="flex items-start gap-3 text-[15px] font-medium text-[#15315E]"
                    >
                      <span className="w-8 h-8 rounded-xl bg-white border border-[#CBE0FC] shadow-sm flex items-center justify-center text-[#1D4ED8] shrink-0">
                        <Icon size={16} />
                      </span>
                      <span className="pt-1">{item.text}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/login"
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] hover:from-[#1E40AF] hover:to-[#1D4ED8] text-white text-[15px] font-semibold shadow-[0_16px_32px_-10px_rgba(29,78,216,0.55)] transition active:scale-[0.98]"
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

              <div className="pt-4 border-t border-[#D3E3FA] grid grid-cols-3 gap-5 max-w-[580px]">
                <div>
                  <div className="font-display text-[22px] font-bold text-[#0A224A] tabular-nums">
                    Web + App
                  </div>
                  <div className="text-[12.5px] text-[#4B648D]">Todo conectado</div>
                </div>
                <div>
                  <div className="font-display text-[22px] font-bold text-[#1D4ED8] tabular-nums">
                    Multi-Sede
                  </div>
                  <div className="text-[12.5px] text-[#4B648D]">Varias bodegas</div>
                </div>
                <div>
                  <div className="font-display text-[22px] font-bold text-[#0A224A] tabular-nums">
                    DIAN · Factus
                  </div>
                  <div className="text-[12.5px] text-[#4B648D]">Factura legal</div>
                </div>
              </div>
            </div>

            {/* Columna derecha: Portátil + Teléfono demostrativos con datos 100% ficticios */}
            <div
              className="lg:col-span-7 xl:col-span-7 relative"
              onMouseMove={handleStageMove}
              onMouseLeave={resetStageTilt}
              style={{ perspective: '1400px' }}
            >
              <div className="relative rounded-[30px] p-4 sm:p-6 bg-gradient-to-br from-[#DCEBFF] via-[#EAF3FF] to-[#D4E6FF] border border-[#BED6FA] shadow-[0_28px_70px_-28px_rgba(29,78,216,0.32)]">
                {/* Tarjeta flotante superior derecha */}
                <div className="hidden sm:flex absolute -top-4 right-7 z-30 items-center gap-2.5 px-4 py-2 rounded-full bg-white border border-[#C6DAFA] shadow-[0_14px_30px_-10px_rgba(29,78,216,0.28)] animate-float-gentle-a">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] ring-4 ring-[#16A34A]/15" />
                  <span className="text-[12.5px] font-semibold text-[#0A224A]">
                    Vista de ejemplo · Inventario y Caja
                  </span>
                </div>

                {/* Escenario 3D */}
                <div
                  className="relative transition-transform duration-300 ease-out"
                  style={{
                    transform: `rotateX(${heroTilt.rx}deg) rotateY(${heroTilt.ry}deg)`,
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {/* Portátil */}
                  <div className="rounded-[20px] bg-[#0B1C38] p-2.5 sm:p-3 border border-white/15 studio-device-shadow">
                    <div className="flex items-center justify-between px-2.5 pb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
                      </div>
                      <div className="px-3 py-0.5 rounded-md bg-white/[0.08] text-[10.5px] font-medium text-blue-100/80">
                        app.360partes.cloud · Cuenta demostrativa
                      </div>
                      <div className="w-10" />
                    </div>
                    <div className="rounded-[12px] overflow-hidden border border-blue-400/20 bg-[#071121] min-h-[260px] xl:min-h-[325px] 2xl:min-h-[355px]">
                      <DemoScreen view="inventario" compact />
                    </div>
                  </div>
                  <div className="mx-auto w-[86%] h-[11px] rounded-b-xl bg-gradient-to-b from-[#B9D0F2] to-[#8FB2E6] shadow-md" />

                  {/* Teléfono Android flotante */}
                  <div className="hidden md:block absolute -left-2 -bottom-4 xl:-left-5 xl:-bottom-6 z-20 w-[158px] xl:w-[186px] 2xl:w-[198px] rounded-[24px] xl:rounded-[28px] bg-[#0A1933] p-[5px] xl:p-[6px] border-2 border-[#3B68B4]/60 shadow-[0_28px_55px_-14px_rgba(10,34,74,0.65)] animate-float-gentle-b">
                    <div className="mx-auto w-14 h-1 rounded-full bg-white/25 mb-1.5" />
                    <div className="rounded-[22px] overflow-hidden aspect-[9/16] bg-[#091529]">
                      <MobileDemoScreen />
                    </div>
                  </div>
                </div>

                {/* Tarjeta flotante inferior derecha */}
                <div className="mt-5 sm:mt-0 sm:absolute sm:-bottom-5 sm:right-6 z-30 flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white border border-[#C6DAFA] shadow-[0_18px_36px_-14px_rgba(29,78,216,0.28)]">
                  <div className="w-9 h-9 rounded-xl bg-[#E8F1FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
                    <CheckCircle2 size={19} />
                  </div>
                  <div className="leading-tight">
                    <div className="text-[12.5px] font-bold text-[#0A224A]">
                      Facturación DIAN y Wompi
                    </div>
                    <div className="text-[11px] text-[#4B648D]">
                      Cobro y factura en un mismo paso
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== BANDA AZUL MARINO + CINTA DE CAPACIDADES ==================== */}
      <section className="bg-gradient-to-r from-[#0A1E42] via-[#0E2B5C] to-[#0A1E42] text-white border-y border-[#1E3F7A] overflow-hidden">
        <div className={`${CONTAINER} py-9 grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8`}>
          {[
            { value: '100%', label: 'En la nube', sub: 'Acceso desde cualquier lugar' },
            { value: 'Web + App', label: 'Dos canales unidos', sub: 'Caja en PC y celular Android' },
            { value: 'DIAN', label: 'Facturación legal', sub: 'Conexión directa o Factus' },
            { value: '4+ Medios', label: 'Cobros integrados', sub: 'Efectivo, PSE, Nequi, Bre-B' },
          ].map((stat) => (
            <div key={stat.label} className="flex items-start gap-3.5">
              <div className="w-1 h-11 rounded-full bg-gradient-to-b from-[#60A5FA] to-[#1D4ED8] shrink-0 mt-0.5" />
              <div>
                <div className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.02em] leading-none text-white">
                  {stat.value}
                </div>
                <div className="text-[13.5px] font-semibold text-blue-100 mt-1.5">{stat.label}</div>
                <div className="text-[12px] text-blue-200/70 mt-0.5">{stat.sub}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 py-3.5 bg-[#071633]/65 overflow-hidden">
          <div className="animate-marquee flex items-center gap-4">
            {[...INTEGRATION_ITEMS, ...INTEGRATION_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.07] border border-blue-300/20 text-[12.5px] font-medium text-blue-100 whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== VISTAS DEMOSTRATIVAS DEL SISTEMA ==================== */}
      <section id="sistema" className="py-20 lg:py-28 bg-white border-b border-[#D7E6FC]">
        <div className={CONTAINER}>
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-[700px]">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F1FF] text-[#1D4ED8] text-[12px] font-bold mb-3">
                  Recorrido demostrativo
                </div>
                <h2 className="font-display text-[2.1rem] sm:text-[2.85rem] font-bold tracking-[-0.03em] leading-[1.08] text-[#0A224A]">
                  Así se ve <span className="text-[#1D4ED8]">360PARTES</span> en tu operación diaria
                </h2>
              </div>
              <p className="text-[15.5px] text-[#475F86] max-w-[460px] leading-relaxed">
                Todas las pantallas siguientes usan datos de ejemplo de un negocio ficticio para
                mostrarte cómo funciona cada módulo del sistema.
              </p>
            </div>
          </Reveal>

          {/* Selector de módulos */}
          <div className="flex flex-wrap gap-2.5 mb-7">
            {SYSTEM_VIEWS.map((view, idx) => {
              const Icon = view.icon;
              const isActive = idx === activeViewIdx;
              return (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setActiveViewIdx(idx)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[13.5px] font-semibold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#1D4ED8] text-white shadow-[0_12px_26px_-8px_rgba(29,78,216,0.55)]'
                      : 'bg-[#F2F7FF] text-[#27416B] border border-[#CFE0FA] hover:bg-[#E4EEFF] hover:text-[#1D4ED8]'
                  }`}
                >
                  <Icon size={15} />
                  {view.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Visor amplio en marco azul profundo */}
          <Reveal>
            <div className="rounded-[28px] bg-gradient-to-b from-[#0E244A] to-[#081733] p-4 sm:p-6 lg:p-7 border border-[#1E3E75] shadow-[0_32px_70px_-24px_rgba(10,34,74,0.45)]">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 px-1">
                <div className="max-w-[780px]">
                  <div className="text-[12px] font-bold text-[#60A5FA] mb-1">
                    {activeView.badge} · Vista {activeViewIdx + 1} de {SYSTEM_VIEWS.length}
                  </div>
                  <h3 className="font-display text-[20px] sm:text-[24px] font-bold text-white leading-snug">
                    {activeView.title}
                  </h3>
                  <p className="text-[14.5px] text-blue-100/75 mt-1">{activeView.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={prevView}
                    aria-label="Vista anterior"
                    className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-blue-300/20 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={nextView}
                    aria-label="Siguiente vista"
                    className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-blue-300/20 text-white flex items-center justify-center transition cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold transition cursor-pointer"
                  >
                    <Maximize2 size={14} />
                    Ampliar vista
                  </button>
                </div>
              </div>

              {/* Pantalla demostrativa en alta nitidez */}
              <div className="rounded-[18px] overflow-hidden border border-blue-400/25 bg-[#071121] min-h-[380px] sm:min-h-[430px] shadow-2xl">
                <DemoScreen view={activeView.id} />
              </div>

              {/* Selector inferior de 6 módulos */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {SYSTEM_VIEWS.map((view, idx) => {
                  const Icon = view.icon;
                  const isActive = idx === activeViewIdx;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => setActiveViewIdx(idx)}
                      className={`text-left rounded-xl p-3 border transition-all duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-[#1D4ED8]/30 border-[#60A5FA] shadow-[0_8px_22px_-10px_rgba(96,165,250,0.65)]'
                          : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.09] hover:border-blue-300/30'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-white">
                        <Icon size={14} className={isActive ? 'text-[#60A5FA]' : 'text-blue-200/70'} />
                        <span className="text-[12.5px] font-bold truncate">{view.tabLabel}</span>
                      </div>
                      <div className="text-[11px] text-blue-200/65 mt-1 truncate">
                        {view.shortDesc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== TIPOS DE NEGOCIO ==================== */}
      <section id="negocios" className="py-20 lg:py-28 bg-[#F2F7FF] border-b border-[#D7E6FC]">
        <div className={CONTAINER}>
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
              <div className="max-w-[700px]">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#DCEBFF] text-[#1D4ED8] text-[12px] font-bold mb-3">
                  Adaptable a tu actividad
                </div>
                <h2 className="font-display text-[2.1rem] sm:text-[2.85rem] font-bold tracking-[-0.03em] leading-[1.08] text-[#0A224A]">
                  No importa el tipo de negocio que tengas
                </h2>
              </div>
              <p className="text-[16px] text-[#475F86] max-w-[440px]">
                360PARTES se ajusta a tu operación comercial, desde un solo mostrador hasta una red
                de sucursales.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
            {BUSINESS_SECTORS.map((sector, idx) => (
              <Reveal key={sector.title} delay={idx * 80} className="flex flex-col">
                <div className="group flex-1 flex flex-col rounded-[24px] bg-white border border-[#CFE0FA] shadow-[0_14px_34px_-20px_rgba(29,78,216,0.22)] hover:shadow-[0_24px_48px_-20px_rgba(29,78,216,0.3)] hover:border-[#93C5FD] hover:-translate-y-1 transition-all duration-300 overflow-hidden">
                  <div className="relative h-[230px] overflow-hidden bg-[#DCEBFF]">
                    <img
                      src={sector.image}
                      alt={sector.imageAlt}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A224A]/65 via-transparent to-transparent" />
                    <span className="absolute bottom-3.5 left-4 px-3 py-1 rounded-full bg-white/95 text-[#1D4ED8] text-[11.5px] font-bold shadow-sm">
                      {sector.tag}
                    </span>
                  </div>

                  <div className="p-6 lg:p-7 flex-1 flex flex-col justify-between gap-6">
                    <div>
                      <h3 className="font-display text-[21px] font-bold tracking-[-0.02em] text-[#0A224A] mb-4">
                        {sector.title}
                      </h3>
                      <ul className="space-y-2.5">
                        {sector.items.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-[14.5px] text-[#3B5278]"
                          >
                            <span className="w-2 h-2 rounded-full bg-[#2563EB] mt-[7px] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 rounded-full bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white border border-[#C6DAFA] hover:border-[#1D4ED8] text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-all duration-200"
                    >
                      Consultar para mi negocio
                      <ArrowUpRight size={15} />
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== PLANES ==================== */}
      <section id="planes" className="py-20 lg:py-28 bg-white border-b border-[#D7E6FC]">
        <div className={CONTAINER}>
          <Reveal>
            <div className="text-center max-w-[720px] mx-auto mb-14">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F1FF] text-[#1D4ED8] text-[12px] font-bold mb-3">
                Planes flexibles
              </div>
              <h2 className="font-display text-[2.1rem] sm:text-[2.85rem] font-bold tracking-[-0.03em] leading-[1.08] text-[#0A224A]">
                Elige el plan que mejor se ajuste a tu negocio
              </h2>
              <p className="text-[16px] text-[#475F86] mt-3">
                Comienza con lo esencial y activa sedes adicionales, pagos en línea o facturación
                DIAN cuando tu empresa lo necesite.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-[1680px] mx-auto items-stretch">
            {PLAN_OPTIONS.map((plan, idx) => {
              const Icon = plan.icon;
              return (
                <Reveal key={plan.id} delay={idx * 90} className="flex">
                  <div
                    className={`w-full rounded-[26px] bg-white flex flex-col overflow-hidden transition-all duration-300 ${
                      plan.highlighted
                        ? 'border-2 border-[#1D4ED8] shadow-[0_28px_64px_-22px_rgba(29,78,216,0.34)]'
                        : 'border border-[#CFE0FA] shadow-[0_14px_34px_-20px_rgba(29,78,216,0.16)]'
                    }`}
                  >
                    {plan.badge ? (
                      <div className="bg-gradient-to-r from-[#1E3A8A] via-[#1D4ED8] to-[#2563EB] text-white text-center py-2.5 text-[12.5px] font-bold tracking-wide">
                        {plan.badge}
                      </div>
                    ) : (
                      <div className="h-[4px] bg-[#DBEAFE]" />
                    )}

                    <div
                      className={`p-7 sm:p-9 flex-1 flex flex-col ${
                        plan.highlighted ? 'bg-gradient-to-b from-[#EFF6FF] via-white to-white' : ''
                      }`}
                    >
                      <div className="flex items-start gap-4 mb-6">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            plan.highlighted
                              ? 'bg-[#1D4ED8] text-white shadow-[0_10px_22px_-8px_rgba(29,78,216,0.6)]'
                              : 'bg-[#E8F1FF] text-[#1D4ED8]'
                          }`}
                        >
                          <Icon size={23} />
                        </div>
                        <div>
                          <h3 className="font-display text-[23px] font-bold text-[#0A224A] leading-tight">
                            {plan.name}
                          </h3>
                          <p className="text-[14.5px] text-[#475F86] mt-1">{plan.subtitle}</p>
                        </div>
                      </div>

                      <div className="border-t border-[#DBEAFE] pt-6 mb-8 flex-1">
                        <ul className="space-y-3.5">
                          {plan.features.map((feat) => (
                            <li
                              key={feat.label}
                              className={`flex items-start gap-3 text-[14.5px] ${
                                feat.included ? 'text-[#0F2954] font-medium' : 'text-[#8AA0C2]'
                              }`}
                            >
                              {feat.included ? (
                                <span className="w-5 h-5 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shrink-0 mt-0.5">
                                  <Check size={12.5} strokeWidth={3} />
                                </span>
                              ) : (
                                <span className="w-5 h-5 rounded-full bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center shrink-0 mt-0.5">
                                  <X size={12.5} strokeWidth={2.75} />
                                </span>
                              )}
                              <span>{feat.label}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <a
                        href={plan.ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full py-3.5 rounded-full text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition active:scale-[0.98] ${
                          plan.highlighted
                            ? 'bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] hover:from-[#1E40AF] hover:to-[#1D4ED8] text-white shadow-[0_14px_28px_-10px_rgba(29,78,216,0.55)]'
                            : 'bg-[#0A224A] hover:bg-[#16346B] text-white'
                        }`}
                      >
                        {plan.ctaLabel}
                        <ArrowRight size={15} />
                      </a>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== SEGURIDAD ==================== */}
      <section id="seguridad" className="py-20 lg:py-24 bg-[#F2F7FF] border-b border-[#D7E6FC]">
        <div className={CONTAINER}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <Reveal className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#DCEBFF] text-[#1D4ED8] text-[12px] font-bold">
                <ShieldCheck size={14} />
                Seguridad y privacidad
              </div>
              <h2 className="font-display text-[2rem] sm:text-[2.5rem] font-bold tracking-[-0.03em] leading-[1.1] text-[#0A224A]">
                Tu información protegida y bajo tu control
              </h2>
              <p className="text-[15.5px] text-[#475F86] leading-relaxed">
                Cada negocio cuenta con acceso independiente, registro de cambios por usuario y
                cumplimiento con la Ley 1581 de 2012 en Colombia.
              </p>
            </Reveal>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Ley 1581 de 2012',
                  desc: 'Autorización clara de tratamiento de datos personales desde el primer ingreso.',
                },
                {
                  icon: Lock,
                  title: 'Claves seguras',
                  desc: 'Cambio obligatorio de contraseña inicial e historial para evitar reutilización.',
                },
                {
                  icon: FileText,
                  title: 'Auditoría clara',
                  desc: 'Registro de qué usuario creó, editó o anuló cada venta o movimiento de stock.',
                },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 70}>
                    <div className="h-full rounded-2xl bg-white border border-[#CFE0FA] p-6 shadow-[0_10px_28px_-18px_rgba(29,78,216,0.2)] hover:border-[#93C5FD] transition">
                      <div className="w-11 h-11 rounded-xl bg-[#E8F1FF] text-[#1D4ED8] flex items-center justify-center mb-4">
                        <Icon size={20} />
                      </div>
                      <h3 className="font-display text-[17px] font-bold text-[#0A224A] mb-2">
                        {item.title}
                      </h3>
                      <p className="text-[14px] text-[#475F86] leading-relaxed">{item.desc}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== FAQ ==================== */}
      <section className="py-20 lg:py-24 bg-white border-b border-[#D7E6FC]">
        <div className={CONTAINER}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <Reveal className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E8F1FF] text-[#1D4ED8] text-[12px] font-bold mb-3">
                Preguntas frecuentes
              </div>
              <h2 className="font-display text-[2rem] sm:text-[2.45rem] font-bold tracking-[-0.03em] leading-[1.1] text-[#0A224A]">
                Resolvemos tus dudas antes de empezar
              </h2>
              <p className="text-[15px] text-[#475F86] mt-3 leading-relaxed">
                Si tienes una consulta puntual sobre tu negocio o integraciones, escríbenos directo
                por WhatsApp.
              </p>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#E8F1FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white text-[13.5px] font-semibold transition"
              >
                <MessageCircle size={15} />
                Hacer una pregunta
              </a>
            </Reveal>

            <div className="lg:col-span-8 space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <Reveal key={faq.question} delay={idx * 45}>
                    <div
                      className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                        isOpen
                          ? 'bg-[#F5F9FF] border-[#93C5FD] shadow-[0_10px_26px_-18px_rgba(29,78,216,0.28)]'
                          : 'bg-white border-[#D6E4FA] hover:border-[#93C5FD]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full px-6 py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                      >
                        <span className="text-[15.5px] font-semibold text-[#0A224A]">
                          {faq.question}
                        </span>
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                            isOpen
                              ? 'bg-[#1D4ED8] text-white rotate-180'
                              : 'bg-[#EBF3FF] text-[#1D4ED8]'
                          }`}
                        >
                          <ChevronDown size={16} />
                        </span>
                      </button>
                      <div
                        className="grid transition-[grid-template-rows] duration-300 ease-out"
                        style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                      >
                        <div className="overflow-hidden">
                          <div className="px-6 pb-5 text-[14.5px] text-[#475F86] leading-[1.68]">
                            {faq.answer}
                          </div>
                        </div>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CONTACTO + BANNER FINAL AZUL ==================== */}
      <section id="contacto" className="py-20 lg:py-24 bg-[#F2F7FF]">
        <div className={`${CONTAINER} space-y-12`}>
          <Reveal>
            <div className="text-center max-w-[680px] mx-auto">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#DCEBFF] text-[#1D4ED8] text-[12px] font-bold mb-3">
                Atención directa
              </div>
              <h2 className="font-display text-[2rem] sm:text-[2.6rem] font-bold tracking-[-0.03em] leading-[1.1] text-[#0A224A]">
                Contáctanos y te ayudamos a arrancar
              </h2>
              <p className="text-[15.5px] text-[#475F86] mt-2.5">
                Te guiamos en la configuración de tus sedes, inventario, pagos en línea y
                facturación electrónica DIAN.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Reveal delay={0}>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="group h-full flex flex-col justify-between p-6 rounded-2xl bg-white border border-[#CFE0FA] hover:border-[#16A34A] hover:-translate-y-0.5 shadow-sm hover:shadow-lg transition-all"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mb-4">
                    <MessageCircle size={21} />
                  </div>
                  <div className="text-[12px] font-bold text-[#15803D]">WhatsApp directo</div>
                  <div className="font-display text-[19px] font-bold text-[#0A224A] mt-1 tabular-nums">
                    {CONTACT_PHONE_DISPLAY}
                  </div>
                  <p className="text-[13.5px] text-[#475F86] mt-1.5">
                    Escríbenos para resolver dudas o solicitar tu cuenta.
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#15803D]">
                  Abrir chat
                  <ArrowUpRight size={15} className="group-hover:translate-x-0.5 transition" />
                </div>
              </a>
            </Reveal>

            <Reveal delay={70}>
              <a
                href={CONTACT_PHONE_TEL}
                className="group h-full flex flex-col justify-between p-6 rounded-2xl bg-white border border-[#CFE0FA] hover:border-[#1D4ED8] hover:-translate-y-0.5 shadow-sm hover:shadow-lg transition-all"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#E8F1FF] text-[#1D4ED8] flex items-center justify-center mb-4">
                    <Phone size={20} />
                  </div>
                  <div className="text-[12px] font-bold text-[#1D4ED8]">Llamada telefónica</div>
                  <div className="font-display text-[19px] font-bold text-[#0A224A] mt-1 tabular-nums">
                    {CONTACT_PHONE_DISPLAY}
                  </div>
                  <p className="text-[13.5px] text-[#475F86] mt-1.5">
                    Asesoría comercial y soporte para implementación en Colombia.
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1D4ED8]">
                  Llamar ahora
                  <ArrowUpRight size={15} className="group-hover:translate-x-0.5 transition" />
                </div>
              </a>
            </Reveal>

            <Reveal delay={140}>
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Consulta%20360PARTES`}
                className="group h-full flex flex-col justify-between p-6 rounded-2xl bg-white border border-[#CFE0FA] hover:border-[#1D4ED8] hover:-translate-y-0.5 shadow-sm hover:shadow-lg transition-all"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#E8F1FF] text-[#1D4ED8] flex items-center justify-center mb-4">
                    <Mail size={20} />
                  </div>
                  <div className="text-[12px] font-bold text-[#1D4ED8]">Correo electrónico</div>
                  <div className="text-[15px] font-bold text-[#0A224A] mt-1 break-all">
                    {CONTACT_EMAIL}
                  </div>
                  <p className="text-[13.5px] text-[#475F86] mt-1.5">
                    Cotizaciones para empresas con múltiples sedes o requerimientos especiales.
                  </p>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1D4ED8]">
                  Enviar correo
                  <ArrowUpRight size={15} className="group-hover:translate-x-0.5 transition" />
                </div>
              </a>
            </Reveal>
          </div>

          {/* Banner final azul vibrante */}
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#0B234D] via-[#1D4ED8] to-[#0E2E68] px-7 py-12 sm:px-14 sm:py-14 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_28px_65px_-22px_rgba(29,78,216,0.5)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#38BDF8]/25 blur-3xl"
              />
              <div className="relative z-10 max-w-[680px]">
                <h3 className="font-display text-[26px] sm:text-[34px] font-bold tracking-[-0.03em] leading-tight">
                  Ordena tus ventas e inventario hoy mismo con 360PARTES
                </h3>
                <p className="text-[15.5px] text-blue-100/90 mt-2.5">
                  Empieza con tu cuenta o escríbenos para configurar tu negocio paso a paso.
                </p>
              </div>
              <div className="relative z-10 flex flex-wrap items-center gap-3.5 shrink-0">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white hover:bg-[#EAF2FF] text-[#0A224A] text-[14.5px] font-bold shadow-lg transition active:scale-[0.98]"
                >
                  Empieza ahora
                  <ArrowRight size={16} />
                </Link>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 text-[14.5px] font-semibold backdrop-blur-md transition active:scale-[0.98]"
                >
                  <MessageCircle size={17} />
                  Contáctanos
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer className="bg-[#0A1D40] text-blue-100 border-t border-[#1A396E]">
        <div className={`${CONTAINER} py-12`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/10">
            <div className="flex items-center gap-3">
              <img src="/logo.png" alt="360PARTES" className="w-10 h-10 object-contain" />
              <div>
                <div className="font-display text-[17px] font-bold text-white">360PARTES</div>
                <div className="text-[12.5px] text-blue-200/75">
                  Software comercial, inventario, POS y facturación DIAN.
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-[13.5px] text-blue-200/80">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex items-center gap-1.5 hover:text-white transition"
              >
                <Mail size={14} className="text-[#60A5FA]" />
                {CONTACT_EMAIL}
              </a>
              <a
                href={CONTACT_PHONE_TEL}
                className="inline-flex items-center gap-1.5 hover:text-white transition tabular-nums"
              >
                <Phone size={14} className="text-[#60A5FA]" />
                {CONTACT_PHONE_DISPLAY}
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white transition"
              >
                <MessageCircle size={14} className="text-[#4ADE80]" />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12.5px] text-blue-200/65">
            <span>© {new Date().getFullYear()} 360PARTES · Todos los derechos reservados.</span>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/terminos" className="hover:text-white transition">
                Términos de Servicio (SaaS)
              </Link>
              <Link to="/privacidad" className="hover:text-white transition">
                Privacidad (Ley 1581)
              </Link>
            </div>
          </div>
        </div>
      </footer>

      {/* ==================== BOTÓN FLOTANTE DE WHATSAPP ==================== */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white flex items-center justify-center shadow-[0_14px_30px_-6px_rgba(22,163,74,0.65)] hover:scale-105 active:scale-95 transition-all"
      >
        <MessageCircle size={27} />
      </a>

      {/* ==================== LIGHTBOX PANTALLA COMPLETA (DEMO) ==================== */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#061229]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-[1600px] rounded-[24px] bg-[#0B1C3A] border border-blue-400/30 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <div>
                <div className="text-[11.5px] font-bold text-[#60A5FA]">
                  {activeView.badge} · Vista demostrativa ({activeViewIdx + 1}/{SYSTEM_VIEWS.length})
                </div>
                <div className="font-display text-[16px] font-bold text-white">
                  {activeView.title}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={prevView}
                  aria-label="Vista anterior"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  onClick={nextView}
                  aria-label="Siguiente vista"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronRight size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Cerrar"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="p-4 sm:p-6 bg-[#071121] min-h-[440px] sm:min-h-[540px]">
              <DemoScreen view={activeView.id} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
