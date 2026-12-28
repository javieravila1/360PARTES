import { Suspense, lazy, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  Menu,
  MessageCircle,
  Phone,
  Plus,
  X,
} from 'lucide-react';
import {
  AmbientSpatialShowcase,
  AnimatedBentoGrid,
  BlurReveal,
  HeroThreeCardFan,
  REAL_SYSTEM_SCREENS,
  RealSystemGallery,
  RollingPillButton,
} from './PaymarkPrimitives';
import {
  ProductDemoVideoSection,
  SlideReveal,
  TrustedBusinessesSection,
  type ShowcaseCompanyItem,
} from './LandingShowcaseSections';
const ModularCubeShowcase = lazy(() => import('./Modular360Cube'));
import { captureUtmParams, formatUtmTag, type UtmAttribution } from '../../utils/routes';

const CONTACT_EMAIL = 'alfredojoseperezmeza124@gmail.com';
const CONTACT_PHONE_DISPLAY = '+57 310 369 0094';
const CONTACT_PHONE_TEL = 'tel:+573103690094';
const WHATSAPP_BASE =
  'https://wa.me/573103690094?text=Hola%2C%20quiero%20conocer%20m%C3%A1s%20sobre%20360PARTES%20para%20mi%20negocio.';

const CONTAINER = 'max-w-[1262px] mx-auto px-4 md:px-5 lg:px-10';

const NAV_LINKS = [
  { id: 'demo', label: 'Demo' },
  { id: 'clientes', label: 'Clientes' },
  { id: 'sistema', label: 'Sistema' },
  { id: 'pantallas', label: 'Pantallas' },
  { id: 'planes', label: 'Planes' },
  { id: 'faq', label: 'Preguntas' },
];

const PARTNER_CAPABILITIES = [
  'DIAN · UBL 2.1',
  'FACTUS API',
  'WOMPI · PSE · NEQUI',
  'BRE-B QR',
  'ANDROID OFFLINE',
  'CONSTRUCTOR BI',
  'PORTAL B2B',
  'MULTI-SEDE',
];

const STICKY_FEATURES = [
  {
    id: 'inv',
    screenId: 'inventory',
    title: 'Controla referencias, costos y bodegas sin perder una unidad',
    description:
      'Visualiza existencias por sede en tiempo real, maneja lotes FIFO/FEFO, listas de precios mayoristas e imprime códigos de barras térmicos en segundos.',
    image: '/images/feature-inventory.webp?v=3',
    imageAlt: 'Control de inventario y escáner de código de barras en bodega',
    widgetType: 'bars' as const,
  },
  {
    id: 'pos',
    screenId: 'pos',
    title: 'Vende en mostrador o desde Android, incluso sin internet',
    description:
      'Factura con lector de barras, aplica cupones o combos y cobra con efectivo, transferencia, tarjeta o link Wompi. Si cae internet, la cola offline sincroniza sola.',
    image: '/images/feature-pos.webp?v=3',
    imageAlt: 'Cobro sin contacto y punto de venta omnicanal en mostrador',
    widgetType: 'stack' as const,
  },
  {
    id: 'bi',
    screenId: 'analytics',
    title: 'Facturación DIAN legal y analítica financiera en vivo',
    description:
      'Emite facturas electrónicas UBL 2.1 o vía Factus con CUFE y XML, ofrece Portal B2B a tus clientes y arma tus propios reportes en el Constructor Visual BI.',
    image: '/images/feature-analytics.webp?v=3',
    imageAlt: 'Propietario supervisando operación multi-sede y finanzas',
    widgetType: 'gauge' as const,
  },
];

const SECTOR_SLIDES = [
  {
    tag: 'Alta rotación · OEM y Referencias',
    title: '“Cada repuesto, bodega y precio mayorista siempre cuadra al centavo.”',
    quote:
      'Ideal para almacenes de repuestos automotrices y motos, ferreterías, depósitos de construcción, lubricentros y talleres mecánicos que necesitan búsqueda por OEM, lotes y cotizaciones convertibles a factura.',
    author: 'Autopartes, Ferreterías y Talleres',
    role: 'Inventario por referencia · Listas de precios · Garantías',
    image: '/images/sector-repuestos.webp?v=3',
  },
  {
    tag: 'Mostrador rápido · Omnicanal',
    title: '“Cobramos en caja y por WhatsApp sin descuadrar el inventario.”',
    quote:
      'Pensado para tiendas de moda, calzado, minimercados, tecnología, celulares y droguerías que operan con código de barras, cupones promocionales, puntos de fidelidad y cobros por Wompi o Nequi.',
    author: 'Comercio, Retail y Droguerías',
    role: 'POS Web + Android Offline · Catálogo Público · Puntos',
    image: '/images/sector-retail.webp?v=3',
  },
  {
    tag: 'Multi-Sucursal · Control Gerencial',
    title: '“Supervisamos todas las sucursales, empleados y sesiones en un solo panel.”',
    quote:
      'Construido para distribuidoras regionales y empresas multi-sede que requieren subdominio propio, personalización independiente por sede, permisos con PIN de aprobación y Portal de Clientes B2B.',
    author: 'Distribuidoras y Empresas Multi-Sede',
    role: 'Mapa de sedes · Constructor BI · Puente Contable',
    image: '/images/sector-servicios.webp?v=3',
  },
];

const FAQS = [
  {
    q: '¿Funciona en el computador de caja y en el celular al mismo tiempo?',
    a: 'Sí. Operas desde el navegador web, la aplicación de escritorio instalable (PWA/Windows) y la App Android con modo Offline-First. Todas las ventas y cambios de inventario se sincronizan automáticamente.',
  },
  {
    q: '¿Cómo funciona la facturación electrónica ante la DIAN?',
    a: 'Puedes emitir facturas electrónicas, notas crédito y documentos soporte mediante Conexión Directa DIAN (UBL 2.1 con certificado .p12) o mediante Factus API Colombia, enviando el PDF y XML a tus clientes.',
  },
  {
    q: '¿Puedo cobrar con links de pago por WhatsApp y QR?',
    a: 'Sí. Generas links y códigos QR con tu logo para cobrar por Wompi (PSE, Nequi, Bre-B, tarjetas), Mercado Pago o Stripe. Al aprobarse el pago, la venta se registra y se descuenta el stock automáticamente.',
  },
  {
    q: '¿Puedo empezar con lo básico y activar módulos después?',
    a: 'Claro. Cada negocio habilita únicamente los módulos que usa hoy (POS e inventario) y puede sumar sedes adicionales, Facturación DIAN, Cotizaciones Kanban, Constructor BI o Portal B2B sin perder historial.',
  },
  {
    q: '¿Mis datos y los de mis clientes están protegidos?',
    a: 'Cada empresa opera en un entorno aislado con subdominio propio, contraseñas cifradas, control de sesiones activas por dispositivo, auditoría completa y cumplimiento de la Ley 1581 de 2012 en Colombia.',
  },
];

interface LandingPlanCard {
  code: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  currency: string;
  max_businesses: number | null;
  max_staff: number | null;
  module_labels: string[];
}

const FALLBACK_PLANS: LandingPlanCard[] = [
  {
    code: 'STARTER',
    name: 'Plan Emprendedor',
    description:
      'Hasta 3 sedes y 20 encargados incluidos: POS Web/Android offline, inventario FIFO/FEFO, caja, compras, cartera y reportes sin pagos extra por usuario.',
    monthly_price: 120000,
    annual_price: 1200000,
    currency: 'COP',
    max_businesses: 3,
    max_staff: 20,
    module_labels: [
      'Hasta 3 sedes y 20 encargados sin costo extra por usuario',
      'Punto de venta ágil en Web, PC y App Android Offline',
      'Inventario completo por lotes, categorías y marcas',
      'Compras, proveedores, clientes y devoluciones',
      'Comprobantes térmicos 58mm / 80mm con logo y QR',
      'Permisos granulares, horarios y auditoría por usuario',
    ],
  },
  {
    code: 'PRO',
    name: 'Plan Negocio Pro',
    description:
      'Hasta 8 sedes y 50 encargados: Facturación Electrónica DIAN, links Wompi/QR, cotizaciones Kanban, mapa de sedes y Copiloto IA.',
    monthly_price: 180000,
    annual_price: 1800000,
    currency: 'COP',
    max_businesses: 8,
    max_staff: 50,
    module_labels: [
      'Hasta 8 sedes y 50 encargados en tiempo real',
      'Facturación Electrónica DIAN (UBL 2.1) y Factus API',
      'Links de pago Wompi (PSE, Nequi, Bre-B) y QR',
      'Cotizaciones Kanban, Órdenes y Garantías',
      'Mapa de Sedes georreferenciado y Copiloto IA',
      'Subdominio propio (tuempresa.360partes.cloud)',
    ],
  },
  {
    code: 'ENTERPRISE',
    name: 'Plan Empresarial Multi-Sede',
    description:
      'Suite corporativa hasta 25 sedes y encargados ilimitados: Respaldos SQL/ZIP propios, Puente Contable, Constructor Visual BI y Portal B2B.',
    monthly_price: 249000,
    annual_price: 2490000,
    currency: 'COP',
    max_businesses: 25,
    max_staff: null,
    module_labels: [
      'Hasta 25 sedes y encargados ilimitados',
      'Portal de Clientes B2B, Constructor BI y Puente Contable',
      'Respaldos propios aislados en SQL (.sql.gz) y CSV/JSON (.zip)',
      'Facturación Electrónica DIAN + Pasarelas Online + Copiloto IA',
      'Webhooks, API keys y automatizaciones personalizadas',
      'Subdominio propio y personalización total por sucursal',
    ],
  },
];

function formatLandingPrice(amount: number, currency = 'COP'): string {
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: currency || 'COP',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${amount.toLocaleString('es-CO')}`;
  }
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [activeNav, setActiveNav] = useState('sistema');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [heroInput, setHeroInput] = useState('');
  const [footerInput, setFooterInput] = useState('');
  const [sectorIdx, setSectorIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [demoIdx, setDemoIdx] = useState(0);
  const [utmAttribution, setUtmAttribution] = useState<UtmAttribution | null>(null);
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>('MONTHLY');
  const [livePlans, setLivePlans] = useState<LandingPlanCard[]>(FALLBACK_PLANS);
  const [showcaseCompanies, setShowcaseCompanies] = useState<ShowcaseCompanyItem[]>([]);
  const [totalCompanies, setTotalCompanies] = useState<number>(0);
  const [totalBranches, setTotalBranches] = useState<number>(0);
  const [demoVideoUrl, setDemoVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    setUtmAttribution(captureUtmParams(window.location.search));
    apiClient
      .get('/public/signup/plans')
      .then((res) => {
        if (Array.isArray(res.data?.plans) && res.data.plans.length > 0) {
          setLivePlans(res.data.plans);
        }
      })
      .catch(() => {});

    apiClient
      .get('/public/signup/showcase')
      .then((res) => {
        if (Array.isArray(res.data?.companies)) {
          setShowcaseCompanies(res.data.companies);
        }
        if (typeof res.data?.total_companies === 'number') {
          setTotalCompanies(res.data.total_companies);
        }
        if (typeof res.data?.total_branches === 'number') {
          setTotalBranches(res.data.total_branches);
        }
        if (typeof res.data?.demo_video_url === 'string' && res.data.demo_video_url.trim()) {
          setDemoVideoUrl(res.data.demo_video_url.trim());
        }
      })
      .catch(() => {});
  }, []);

  const utmSuffix = formatUtmTag(utmAttribution);
  const whatsappHref = utmSuffix
    ? `${WHATSAPP_BASE}${encodeURIComponent(utmSuffix)}`
    : WHATSAPP_BASE;

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        setScrollY(window.scrollY);
        for (const item of NAV_LINKS) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= 220) {
            setActiveNav(item.id);
          }
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setDemoIdx((i) => (i + 1) % REAL_SYSTEM_SCREENS.length);
      if (e.key === 'ArrowLeft') setDemoIdx((i) => (i - 1 + REAL_SYSTEM_SCREENS.length) % REAL_SYSTEM_SCREENS.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const scrollTo = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 84, behavior: 'smooth' });
  };

  const openDemo = (screenId: string) => {
    const idx = REAL_SYSTEM_SCREENS.findIndex((v) => v.id === screenId);
    if (idx >= 0) setDemoIdx(idx);
    setLightboxOpen(true);
  };

  const handleHeroStart = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = heroInput.trim();
    const qs = clean ? `?negocio=${encodeURIComponent(clean)}` : '';
    navigate(`/registro${qs}`);
  };

  const handleInquirySubmit = (e: React.FormEvent, text: string) => {
    e.preventDefault();
    const clean = text.trim();
    const customMsg = clean
      ? `Hola, soy de "${clean}" y quiero una demostración de 360PARTES.${utmSuffix}`
      : `Hola, quiero una demostración de 360PARTES para mi negocio.${utmSuffix}`;
    window.open(`https://wa.me/573103690094?text=${encodeURIComponent(customMsg)}`, '_blank', 'noopener,noreferrer');
  };

  const scrolled = scrollY > 48;
  const activeSector = SECTOR_SLIDES[sectorIdx];
  const nextSector = SECTOR_SLIDES[(sectorIdx + 1) % SECTOR_SLIDES.length];
  const activeDemo = REAL_SYSTEM_SCREENS[demoIdx];

  return (
    <div
      data-landing-root="true"
      className="font-landing min-h-screen bg-[#080B12] text-white antialiased selection:bg-[#2563EB]/35 selection:text-white overflow-x-clip"
    >
      {/* ==================== 1. NAVBAR FLOTANTE (TRANSPARENTE -> MORPHING PILL SIN DESTELLOS DE BORDE) ==================== */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-[padding] duration-300 ease-out ${
          scrolled ? 'pt-3 px-4' : 'pt-6 md:pt-8 px-4'
        }`}
      >
        <div
          className={`mx-auto rounded-full border flex items-center justify-between gap-4 transition-[max-width,height,padding,background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-out ${
            scrolled
              ? 'max-w-[1120px] h-[60px] bg-[#0C1220]/82 backdrop-blur-xl border-white/[0.08] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.8)] px-5'
              : 'max-w-[1262px] h-[48px] bg-[#0C1220]/0 border-white/0 shadow-none px-4 md:px-5 lg:px-10'
          }`}
        >
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 shrink-0 group"
          >
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-8 h-8 object-contain transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-[18px] font-medium tracking-[-0.02em] text-white">
              360<span className="text-[#60A5FA]">PARTES</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-7">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                data-no-auto-icon="true"
                onClick={() => scrollTo(item.id)}
                className={`text-[14px] font-medium transition-colors cursor-pointer ${
                  scrolled && activeNav === item.id
                    ? 'text-white'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="hidden sm:inline-flex items-center px-4 h-[42px] rounded-full text-[14px] font-medium text-white/80 hover:text-white hover:bg-white/[0.06] transition"
            >
              Iniciar sesión
            </Link>
            <RollingPillButton to="/registro" label="Crear cuenta" className="!h-[42px] !px-5 !text-[14px]" />
            <button
              type="button"
              data-no-auto-icon="true"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Abrir menú"
              className="md:hidden w-10 h-10 rounded-full bg-white/[0.08] border border-white/10 text-white flex items-center justify-center cursor-pointer"
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden max-w-[1120px] mx-auto mt-2.5 rounded-2xl bg-[#0E1420]/95 backdrop-blur-xl border border-white/10 p-3 space-y-1 shadow-2xl">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                data-no-auto-icon="true"
                onClick={() => scrollTo(item.id)}
                className="w-full text-left px-4 py-2.5 rounded-xl text-[15px] font-medium text-white/85 hover:bg-white/[0.06] cursor-pointer"
              >
                {item.label}
              </button>
            ))}
            <Link
              to="/login"
              onClick={() => setMobileNavOpen(false)}
              className="block w-full text-left px-4 py-2.5 rounded-xl text-[15px] font-medium text-white/85 hover:bg-white/[0.06]"
            >
              Iniciar sesión
            </Link>
            <Link
              to="/registro"
              onClick={() => setMobileNavOpen(false)}
              className="flex items-center justify-center gap-2 w-full mt-2 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-semibold"
            >
              Suscribirme y crear cuenta
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full mt-1.5 py-2 rounded-xl bg-white/[0.06] text-white/80 text-xs font-medium"
            >
              <MessageCircle size={14} className="text-[#4ADE80]" /> Hablar por WhatsApp (opcional)
            </a>
          </div>
        )}
      </header>

      {/* ==================== 2. HERO VOLUMÉTRICO AZUL OSCURO + PISO 3D + 3 TARJETAS ==================== */}
      <section
        id="inicio"
        className="relative pt-[130px] sm:pt-[150px] pb-6 overflow-hidden bg-[#080B12]"
      >
        {/* Rayos volumétricos diagonales azul-cobalto desde arriba izquierda (firma visual Paymark en azul) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-44 left-[12%] w-[780px] h-[520px] rounded-full bg-gradient-to-br from-[#60A5FA]/35 via-[#2563EB]/28 to-transparent blur-[125px] -rotate-12 animate-pm-beam"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 right-[10%] w-[520px] h-[420px] rounded-full bg-gradient-to-bl from-[#38BDF8]/22 via-[#1D4ED8]/18 to-transparent blur-[130px]"
        />

        {/* Piso de cuadrícula en perspectiva 3D que se desvanece hacia #080B12 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[70px] w-[1400px] h-[440px] pm-perspective-grid opacity-80"
        />

        <div className={`relative z-10 ${CONTAINER} text-center`}>
          <SlideReveal immediate direction="left" distance={110}>
            <h1 className="font-landing text-[42px] sm:text-[58px] lg:text-[70px] font-medium tracking-[-0.025em] leading-[1.06] text-white max-w-[820px] mx-auto">
              Software Inteligente para el{' '}
              <span className="bg-gradient-to-r from-[#60A5FA] via-[#93C5FD] to-[#FBBF24] bg-clip-text text-transparent">
                Futuro
              </span>{' '}
              de tu Negocio
            </h1>

            <p className="mt-5 text-[16px] sm:text-[18px] text-[#9BA5B8] max-w-[600px] mx-auto leading-[1.55]">
              Controla tu punto de venta offline, inventario multi-bodega, facturación DIAN y portal
              B2B desde una sola plataforma en la nube.
            </p>

            {/* Barra de acción glassmorphic: lleva directo al alta autoservicio */}
            <form
              onSubmit={handleHeroStart}
              className="mt-8 mx-auto max-w-[492px] h-[58px] rounded-full bg-white/[0.08] border border-white/[0.12] backdrop-blur-xl pl-5 pr-[5px] flex items-center gap-2 shadow-[0_20px_50px_-18px_rgba(0,0,0,0.75)]"
            >
              <input
                type="text"
                data-no-auto-icon="true"
                value={heroInput}
                onChange={(e) => setHeroInput(e.target.value)}
                placeholder="Nombre de tu negocio (ej. AutoPartes Norte)"
                className="flex-1 min-w-0 bg-transparent text-[15px] text-white placeholder:text-white/50 outline-none"
              />
              <RollingPillButton
                type="submit"
                label="Empezar ahora"
                className="!h-[48px] !px-6 !text-[15px] shrink-0"
              />
            </form>
            <p className="mt-3 text-[12.5px] text-[#9BA5B8]">
              Suscríbete en línea con Wompi y recibe tus credenciales al instante en tu correo sin necesidad de llamarnos.
            </p>
          </SlideReveal>

          {/* Abanico 3D de pantallas reales deslizándose desde la derecha en convergencia */}
          <SlideReveal immediate direction="right" distance={110} delay={90} className="mt-12 sm:mt-14">
            <HeroThreeCardFan scrollY={scrollY} onSelectScreen={openDemo} />
          </SlideReveal>
        </div>
      </section>

      {/* ==================== 3. MARQUEE INFINITO CON FADE LATERAL ==================== */}
      <section className="relative py-12 sm:py-16 bg-[#080B12] overflow-hidden">
        <div className="relative max-w-[1262px] mx-auto overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-40 z-10 bg-gradient-to-r from-[#080B12] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-40 z-10 bg-gradient-to-l from-[#080B12] to-transparent"
          />
          <div className="animate-pm-marquee items-center gap-12 sm:gap-16">
            {[...PARTNER_CAPABILITIES, ...PARTNER_CAPABILITIES, ...PARTNER_CAPABILITIES].map(
              (label, idx) => (
                <span
                  key={`${label}-${idx}`}
                  className="text-[15px] sm:text-[17px] font-medium tracking-[0.06em] text-white/35 hover:text-white/75 transition-colors whitespace-nowrap"
                >
                  {label}
                </span>
              )
            )}
          </div>
        </div>
      </section>

      {/* ==================== 3A. VIDEO DEMOSTRATIVO DEL SISTEMA COMPLETO ==================== */}
      <ProductDemoVideoSection demoVideoUrl={demoVideoUrl} />

      {/* ==================== 3B. IMPLEMENTACIÓN Y EMPRESAS VERIFICADAS ==================== */}
      <TrustedBusinessesSection
        companies={showcaseCompanies}
        totalCompanies={totalCompanies}
        totalBranches={totalBranches}
      />

      {/* ==================== 3C. CUBO MODULAR 3D PBR INTERACTIVO 360PARTES (ESTILO RESEND) ==================== */}
      <Suspense fallback={<div className="h-[520px] bg-[#06080D]" />}>
        <ModularCubeShowcase />
      </Suspense>

      {/* ==================== 4. 3 TARJETAS STICKY-STACKING (FIRMA PAYMARK: SE APILAN AL HACER SCROLL) ==================== */}
      <section id="sistema" className="py-16 md:py-24 bg-[#080B12]">
        <div className={CONTAINER}>
          <BlurReveal className="text-center max-w-[660px] mx-auto mb-14 md:mb-20 space-y-3">
            <h2 className="font-landing text-[36px] sm:text-[46px] lg:text-[48px] font-medium tracking-[-0.02em] leading-[1.1] text-white">
              Opera con total confianza
            </h2>
            <p className="text-[16px] sm:text-[17px] text-[#9BA5B8] leading-[1.55]">
              Cada módulo está diseñado para ahorrar horas de trabajo diario y darte control real
              sobre tus ventas, tu inventario y tu dinero.
            </p>
          </BlurReveal>

          <div className="space-y-8 md:space-y-16 max-w-[1080px] mx-auto">
            {STICKY_FEATURES.map((feat, idx) => (
              <div
                key={feat.id}
                className="md:sticky md:top-24 rounded-[30px] bg-[#0E1420] overflow-hidden shadow-[0_32px_90px_-20px_rgba(0,0,0,0.85)]"
                style={{ zIndex: 10 + idx }}
              >
                {/* Brillo ambiental suave en esquina superior izquierda */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#2563EB]/[0.16] blur-[90px]"
                />

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-7 sm:p-10 lg:p-12 min-h-[500px] lg:min-h-[545px]">
                  {/* Columna izquierda */}
                  <SlideReveal direction="left" distance={72} className="lg:col-span-5 space-y-5">
                    <span className="inline-block text-[12px] font-mono tracking-widest uppercase text-[#60A5FA]/80">
                      0{idx + 1} · 360PARTES
                    </span>
                    <h3 className="font-landing text-[28px] sm:text-[32px] font-medium tracking-[-0.015em] leading-[1.18] text-white">
                      {feat.title}
                    </h3>
                    <p className="text-[15.5px] text-[#9BA5B8] leading-[1.6]">{feat.description}</p>
                    <div className="pt-2">
                      <RollingPillButton
                        label="Ver en vivo"
                        onClick={() => openDemo(feat.screenId)}
                      />
                    </div>
                  </SlideReveal>

                  {/* Columna derecha: Fotografía documental con animación Ken Burns + Widget UI flotante */}
                  <SlideReveal direction="right" distance={72} delay={80} className="lg:col-span-7 relative flex justify-end group">
                    <div className="relative w-full lg:w-[90%] h-[300px] sm:h-[380px] lg:h-[440px] rounded-[22px] overflow-hidden bg-[#0A101C]">
                      <img
                        src={feat.image}
                        alt={feat.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover brightness-[0.78] contrast-[1.06] saturate-[0.86] animate-pm-photo-breathe group-hover:brightness-[0.9] transition-all duration-700"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-tr from-[#080B12]/78 via-[#0F244D]/22 to-transparent"
                      />
                    </div>

                    {/* WIDGET UI FLOTANTE SUPERPUESTO SOBRE EL BORDE IZQUIERDO DE LA FOTO (FIRMA PAYMARK) */}
                    {feat.widgetType === 'bars' && (
                      <div className="absolute bottom-4 left-3 sm:bottom-6 sm:-left-4 lg:left-[-12%] z-20 w-[235px] sm:w-[265px] rounded-2xl bg-[#0A101D]/92 backdrop-blur-xl border border-white/[0.10] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)] animate-pm-float-a">
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>Valor Inventario</span>
                          <span className="text-emerald-400 font-mono">+18.4%</span>
                        </div>
                        <div className="text-[22px] font-medium text-white tabular-nums mt-0.5">
                          $33.583.000
                        </div>
                        <div className="flex items-end gap-2 h-14 mt-3">
                          {[42, 65, 52, 88, 72, 100, 82].map((h, i) => (
                            <span
                              key={i}
                              className={`flex-1 rounded-t-md ${
                                i === 5
                                  ? 'bg-gradient-to-t from-[#2563EB] to-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.65)]'
                                  : 'bg-white/[0.12]'
                              }`}
                              style={{ height: `${h}%` }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {feat.widgetType === 'stack' && (
                      <div className="absolute bottom-4 left-3 sm:bottom-6 sm:-left-4 lg:left-[-12%] z-20 w-[250px] sm:w-[280px] space-y-2">
                        {[
                          { label: 'Venta POS · Wompi', val: '$485.000', op: 'opacity-100 scale-100' },
                          { label: 'Link Nequi · Sede Norte', val: '$218.500', op: 'opacity-80 scale-[0.97]' },
                          { label: 'Cola Offline · Sincronizada', val: '$94.000', op: 'opacity-55 scale-[0.94]' },
                        ].map((item) => (
                          <div
                            key={item.label}
                            className={`rounded-xl bg-[#0A101D]/92 backdrop-blur-xl border border-white/[0.10] px-4 py-3 flex items-center justify-between shadow-2xl ${item.op}`}
                          >
                            <span className="text-[12px] text-slate-300">{item.label}</span>
                            <span className="text-[13px] font-medium text-[#60A5FA] font-mono">
                              {item.val}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {feat.widgetType === 'gauge' && (
                      <div className="absolute bottom-4 left-3 sm:bottom-6 sm:-left-4 lg:left-[-12%] z-20 w-[245px] sm:w-[270px] rounded-2xl bg-[#0A101D]/92 backdrop-blur-xl border border-white/[0.10] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
                        <div className="text-[11px] text-slate-400">Utilidad Neta del Mes</div>
                        <div className="text-[22px] font-medium text-white tabular-nums mt-0.5">
                          $14.820.000
                        </div>
                        <svg viewBox="0 0 200 72" className="w-full h-16 mt-1" fill="none">
                          <path
                            d="M 18 64 A 82 82 0 0 1 182 64"
                            stroke="rgba(255,255,255,0.10)"
                            strokeWidth="11"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 18 64 A 82 82 0 0 1 154 19"
                            stroke="url(#pmGaugeGrad)"
                            strokeWidth="11"
                            strokeLinecap="round"
                          />
                          <defs>
                            <linearGradient id="pmGaugeGrad" x1="18" y1="64" x2="182" y2="64" gradientUnits="userSpaceOnUse">
                              <stop stopColor="#1D4ED8" />
                              <stop offset="0.6" stopColor="#38BDF8" />
                              <stop offset="1" stopColor="#34D399" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="flex items-center justify-between text-[10.5px] text-slate-400 pt-1">
                          <span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" /> POS</span>
                          <span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-[#34D399]" /> DIAN</span>
                          <span className="inline-flex items-center gap-1"><i className="w-1.5 h-1.5 rounded-full bg-[#818CF8]" /> B2B</span>
                        </div>
                      </div>
                    )}
                  </SlideReveal>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 4B. GALERÍA ANIMADA DE PANTALLAS REALES DEL SISTEMA ==================== */}
      <RealSystemGallery onOpenLightbox={openDemo} />

      {/* ==================== 5. SECCIÓN ESPACIAL 4 ESQUINAS (AMBIENT STATEMENT) ==================== */}
      <AmbientSpatialShowcase whatsappHref={whatsappHref} />

      {/* ==================== 6. BENTO GRID ANIMADO 2-SOBRE-1 ==================== */}
      <AnimatedBentoGrid />

      {/* ==================== 7. PLANES CON ILUMINACIÓN VOLUMÉTRICA + ALTA AUTOSERVICIO ==================== */}
      <section id="planes" className="py-16 md:py-24 bg-[#080B12]">
        <div className={CONTAINER}>
          <BlurReveal className="text-center max-w-[660px] mx-auto mb-10 space-y-3">
            <h2 className="font-landing text-[36px] sm:text-[46px] lg:text-[48px] font-medium tracking-[-0.02em] leading-[1.1] text-white">
              Planes que se adaptan a tu negocio
            </h2>
            <p className="text-[16px] text-[#9BA5B8]">
              Suscríbete en línea en 2 minutos y recibe tus credenciales automáticamente por correo.
            </p>
            <div className="pt-2 flex justify-center">
              <div className="inline-flex items-center rounded-full bg-white/[0.06] border border-white/[0.10] p-1">
                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => setBillingCycle('MONTHLY')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    billingCycle === 'MONTHLY'
                      ? 'bg-white text-[#080B12]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Pago Mensual
                </button>
                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => setBillingCycle('ANNUAL')}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                    billingCycle === 'ANNUAL'
                      ? 'bg-white text-[#080B12]'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  Pago Anual
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10.5px]">
                    2 meses gratis
                  </span>
                </button>
              </div>
            </div>
          </BlurReveal>

          <div
            className={`grid grid-cols-1 gap-6 mx-auto ${
              livePlans.length >= 3 ? 'lg:grid-cols-3 max-w-[1180px]' : 'lg:grid-cols-2 max-w-[1060px]'
            }`}
          >
            {livePlans.map((plan, idx) => {
              const isFeatured = plan.code === 'PRO' || (livePlans.length === 2 && idx === 1);
              const price = billingCycle === 'ANNUAL' ? plan.annual_price : plan.monthly_price;
              const features =
                plan.module_labels && plan.module_labels.length > 0
                  ? plan.module_labels.slice(0, 6)
                  : FALLBACK_PLANS[idx % FALLBACK_PLANS.length].module_labels;

              return (
                <BlurReveal key={plan.code} delay={idx * 80}>
                  <div
                    className={`relative h-full rounded-[20px] p-7 sm:p-8 flex flex-col justify-between overflow-hidden ${
                      isFeatured
                        ? 'bg-[#0F1728] border border-blue-400/25 shadow-[0_32px_90px_-20px_rgba(29,78,216,0.38)]'
                        : 'bg-[#0E1420] border border-white/[0.08]'
                    }`}
                  >
                    {isFeatured && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-28 -right-24 w-[380px] h-[380px] rounded-full bg-gradient-to-bl from-[#60A5FA]/38 via-[#2563EB]/24 to-transparent blur-[85px]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-24 left-1/2 -translate-x-1/2 w-[340px] h-[200px] rounded-full bg-[#38BDF8]/20 blur-[90px]"
                        />
                      </>
                    )}

                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12.5px] font-medium text-blue-200/80">
                          {plan.max_businesses ? `Hasta ${plan.max_businesses} sedes` : 'Sedes ilimitadas'} ·{' '}
                          {plan.max_staff ? `${plan.max_staff} encargados` : 'Equipo ilimitado'}
                        </span>
                        {isFeatured && (
                          <span className="px-3 py-1 rounded-full bg-white/[0.10] border border-white/15 text-[11px] font-medium text-white shrink-0">
                            Más elegido
                          </span>
                        )}
                      </div>

                      <h3 className="font-landing text-[30px] sm:text-[34px] font-medium tracking-[-0.02em] text-white mt-2">
                        {plan.name}
                      </h3>

                      <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
                        {plan.code === 'ENTERPRISE' && (
                          <span className="text-[12px] font-mono uppercase tracking-[0.12em] text-[#60A5FA] mr-0.5">
                            Desde
                          </span>
                        )}
                        <span className="font-mono text-[32px] sm:text-[36px] font-semibold tracking-tight text-white">
                          {formatLandingPrice(price, plan.currency)}
                        </span>
                        <span className="text-[13px] text-[#9BA5B8]">
                          {plan.currency} / {billingCycle === 'ANNUAL' ? 'año' : 'mes'}
                        </span>
                      </div>
                      {plan.code === 'ENTERPRISE' && (
                        <div className="mt-1 text-[11.5px] text-blue-200/70">
                          Tarifa base · escalable según volumen o requerimientos a la medida
                        </div>
                      )}

                      <p className="text-[14px] text-[#9BA5B8] mt-2.5 leading-relaxed min-h-[44px]">
                        {plan.description ||
                          'Todo lo necesario para operar tu negocio desde la nube con control total.'}
                      </p>

                      <div className="h-[1px] bg-white/[0.10] my-6" />

                      <div className="text-[12.5px] font-medium text-white mb-3.5">Qué incluye</div>
                      <ul className="space-y-3 text-[13.5px] text-[#C8D0DF]">
                        {features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                isFeatured
                                  ? 'bg-[#2563EB]/30 border border-blue-300/40 text-[#93C5FD]'
                                  : 'border border-white/20 text-white/80'
                              }`}
                            >
                              <Check size={11} />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="relative z-10 mt-8">
                      <RollingPillButton
                        to={`/registro?plan=${encodeURIComponent(plan.code)}&ciclo=${billingCycle}`}
                        label={`Elegir ${plan.name}`}
                        variant={isFeatured ? 'glossy' : 'dark'}
                        size="lg"
                        className="w-full"
                      />
                    </div>
                  </div>
                </BlurReveal>
              );
            })}
          </div>

          <BlurReveal className="mt-10 text-center">
            <p className="text-[13.5px] text-[#9BA5B8]">
              ¿Prefieres hablar primero o necesitas un plan a la medida?{' '}
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#60A5FA] hover:underline font-medium"
              >
                Escríbenos por WhatsApp cuando lo necesites
              </a>
              .
            </p>
          </BlurReveal>
        </div>
      </section>

      {/* ==================== 8. CARRUSEL EDITORIAL DE SECTORES (BAND 8 DE PAYMARK) ==================== */}
      <section id="sectores" className="py-16 md:py-24 bg-[#080B12]">
        <div className={CONTAINER}>
          <BlurReveal className="text-center max-w-[620px] mx-auto mb-14">
            <h2 className="font-landing text-[36px] sm:text-[46px] lg:text-[48px] font-medium tracking-[-0.02em] leading-[1.1] text-white">
              Adaptado a cada industria
            </h2>
          </BlurReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Slide activo (70% de ancho visual) */}
            <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
              <div className="md:col-span-5">
                <div className="aspect-square rounded-2xl overflow-hidden bg-[#0E1420] border border-white/[0.08]">
                  <img
                    key={activeSector.image}
                    src={activeSector.image}
                    alt={activeSector.author}
                    className="w-full h-full object-cover grayscale contrast-[1.15] brightness-[0.88] hover:grayscale-0 hover:scale-[1.04] transition-all duration-700 animate-pm-screen-enter"
                  />
                </div>
              </div>
              <div className="md:col-span-7 space-y-4">
                <span className="text-[12px] font-mono uppercase tracking-widest text-[#60A5FA]">
                  {activeSector.tag}
                </span>
                <h3 className="font-landing text-[24px] sm:text-[28px] font-medium tracking-[-0.015em] leading-[1.25] text-white">
                  {activeSector.title}
                </h3>
                <p className="text-[15.5px] text-[#9BA5B8] leading-[1.6]">{activeSector.quote}</p>
                <div className="pt-2">
                  <div className="text-[15px] font-medium text-white">{activeSector.author}</div>
                  <div className="text-[13px] text-[#9BA5B8]">{activeSector.role}</div>
                </div>
              </div>
            </div>

            {/* Siguiente slide asomando a la derecha (monocromo tenue) */}
            <button
              type="button"
              data-no-auto-icon="true"
              onClick={() => setSectorIdx((i) => (i + 1) % SECTOR_SLIDES.length)}
              className="hidden lg:block lg:col-span-3 text-left group cursor-pointer"
              aria-label="Ver siguiente sector"
            >
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-[#0E1420] border border-white/[0.06] opacity-35 group-hover:opacity-65 transition-opacity duration-300">
                <img
                  src={nextSector.image}
                  alt={nextSector.author}
                  className="w-full h-full object-cover grayscale contrast-125"
                />
              </div>
              <div className="mt-2.5 text-[12.5px] text-white/45 group-hover:text-white/80 transition">
                Siguiente · {nextSector.author}
              </div>
            </button>
          </div>

          {/* Controles inferiores minimalistas (flechas circulares + 1 / 3) */}
          <div className="mt-10 pt-6 border-t border-white/[0.08] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                data-no-auto-icon="true"
                onClick={() =>
                  setSectorIdx((i) => (i - 1 + SECTOR_SLIDES.length) % SECTOR_SLIDES.length)
                }
                aria-label="Anterior"
                className="w-11 h-11 rounded-full border border-white/15 hover:border-white/40 hover:bg-white/[0.06] text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                data-no-auto-icon="true"
                onClick={() => setSectorIdx((i) => (i + 1) % SECTOR_SLIDES.length)}
                aria-label="Siguiente"
                className="w-11 h-11 rounded-full border border-white/15 hover:border-white/40 hover:bg-white/[0.06] text-white flex items-center justify-center transition cursor-pointer"
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="font-mono text-[14px] text-[#9BA5B8]">
              <span className="text-white">{sectorIdx + 1}</span> / {SECTOR_SLIDES.length}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 9. SPLIT FAQ CON EMBLEMA 3D BRILLANTE (BAND 9 DE PAYMARK) ==================== */}
      <section id="faq" className="py-20 lg:py-28 bg-[#080B12]">
        <div className={CONTAINER}>
          <BlurReveal className="text-center max-w-[620px] mx-auto mb-16">
            <h2 className="font-landing text-[36px] sm:text-[46px] lg:text-[48px] font-medium tracking-[-0.02em] leading-[1.1] text-white">
              Preguntas frecuentes
            </h2>
          </BlurReveal>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Izquierda: Bloque 3D metálico 360PARTES con trazas de circuito y luz azul trasera */}
            <BlurReveal className="lg:col-span-5">
              <div className="relative aspect-square max-w-[460px] mx-auto rounded-[28px] bg-[#0B101B] border border-white/[0.08] overflow-hidden flex items-center justify-center shadow-[0_32px_90px_rgba(0,0,0,0.8)]">
                {/* Trazas de circuito geométricas */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full opacity-30"
                  viewBox="0 0 460 460"
                  fill="none"
                >
                  <path d="M230 0 V140 M230 320 V460 M0 230 H140 M320 230 H460" stroke="#3B82F6" strokeOpacity="0.45" />
                  <path d="M70 70 L165 165 M390 70 L295 165 M70 390 L165 295 M390 390 L295 295" stroke="#60A5FA" strokeOpacity="0.25" />
                  <circle cx="230" cy="230" r="150" stroke="#60A5FA" strokeOpacity="0.14" strokeDasharray="4 6" />
                </svg>

                {/* Luz azul cobalto trasera pulsante */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute w-56 h-56 rounded-full bg-[#2563EB]/40 blur-[70px] animate-pm-beam"
                />

                {/* Chip 3D central */}
                <div className="relative z-10 w-36 h-36 rounded-[28px] bg-gradient-to-br from-[#1B2B4B] via-[#10192B] to-[#080C15] border border-blue-300/25 shadow-[0_24px_60px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] flex flex-col items-center justify-center gap-2">
                  <img src="/logo.png" alt="360PARTES" className="w-16 h-16 object-contain" />
                  <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-blue-200/70">
                    CLOUD ERP
                  </span>
                </div>
              </div>
            </BlurReveal>

            {/* Derecha: Acordeón minimalista con divisores hairline */}
            <div className="lg:col-span-7 divide-y divide-white/[0.10] border-y border-white/[0.10]">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full py-6 flex items-center justify-between gap-4 text-left cursor-pointer group"
                    >
                      <span className="text-[16px] sm:text-[17px] font-semibold tracking-[-0.015em] text-white group-hover:text-[#93C5FD] transition-colors">
                        {item.q}
                      </span>
                      <span
                        className={`w-7 h-7 rounded-full border border-white/15 flex items-center justify-center text-white/80 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-45 bg-white/[0.08]' : ''
                        }`}
                      >
                        <Plus size={15} />
                      </span>
                    </button>
                    <div
                      className={`overflow-hidden transition-all duration-300 ease-out ${
                        isOpen ? 'max-h-60 pb-6 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <p className="text-[15px] text-[#9BA5B8] leading-[1.6] pr-8">{item.a}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Píldora flotante inferior de soporte (firma Paymark) */}
          <BlurReveal className="mt-14 flex justify-center">
            <div className="inline-flex flex-wrap items-center justify-center gap-4 px-5 py-2.5 rounded-full bg-[#0E1420] border border-white/[0.10] shadow-xl">
              <span className="text-[14.5px] text-[#C8D0DF] pl-2">
                ¿Tienes otra duda sobre tu negocio o la integración DIAN?
              </span>
              <RollingPillButton
                href={whatsappHref}
                label="Preguntar ahora"
                className="!h-[40px] !px-5 !text-[14px]"
              />
            </div>
          </BlurReveal>
        </div>
      </section>

      {/* ==================== 10. CTA FINAL ATMOSFÉRICO + FOOTER NEGRO PROFUNDO ==================== */}
      <section className="relative pt-24 pb-0 overflow-hidden bg-[#080B12]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[760px] h-[380px] rounded-full bg-[#2563EB]/[0.20] blur-[130px]"
        />

        <div className={`relative z-10 ${CONTAINER} text-center`}>
          <BlurReveal className="max-w-[660px] mx-auto space-y-5">
            <h2 className="font-landing text-[38px] sm:text-[50px] lg:text-[56px] font-medium tracking-[-0.025em] leading-[1.08] text-white">
              Lleva tu operación comercial al siguiente nivel
            </h2>
            <p className="text-[16px] sm:text-[17px] text-[#9BA5B8]">
              Te acompañamos en la puesta en marcha, migración de inventario y conexión con DIAN / Wompi.
            </p>
            <div className="pt-2">
              <RollingPillButton to="/registro" label="Crear mi cuenta ahora" size="lg" />
            </div>
          </BlurReveal>

          {/* 3 tarjetas emergiendo desde el borde inferior, cortadas limpiamente por el footer */}
          <div className="mt-14 -mb-16">
            <HeroThreeCardFan compact />
          </div>
        </div>
      </section>

      {/* FOOTER PITCH-DARK (#05070B) */}
      <footer id="contacto" className="relative z-20 bg-[#05070B] border-t border-white/[0.08] pt-16 pb-10">
        <div className={CONTAINER}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-14">
            {/* Izquierda: Contacto rápido + Wordmark grande */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <div className="text-[15px] font-medium text-white">Recibe una demostración guiada</div>
                <p className="text-[13.5px] text-[#9BA5B8]">
                  Déjanos el nombre de tu negocio y te escribimos directo por WhatsApp.
                </p>
              </div>
              <form
                onSubmit={(e) => handleInquirySubmit(e, footerInput)}
                className="max-w-[420px] h-[52px] rounded-full bg-white/[0.06] border border-white/[0.10] pl-4 pr-1 flex items-center gap-2"
              >
                <input
                  type="text"
                  data-no-auto-icon="true"
                  value={footerInput}
                  onChange={(e) => setFooterInput(e.target.value)}
                  placeholder="Tu negocio o ciudad..."
                  className="flex-1 min-w-0 bg-transparent text-[14px] text-white placeholder:text-white/40 outline-none"
                />
                <RollingPillButton
                  type="submit"
                  label="Escribir"
                  className="!h-[42px] !px-5 !text-[14px] shrink-0"
                />
              </form>

              <div className="pt-4 flex items-center gap-3 opacity-75 hover:opacity-100 transition-opacity">
                <img src="/logo.png" alt="360PARTES" className="w-10 h-10 object-contain" />
                <span className="text-[28px] font-medium tracking-[-0.03em] text-white">
                  360<span className="text-[#60A5FA]">PARTES</span>
                </span>
              </div>
            </div>

            {/* Derecha: 4 columnas limpias (incluye enlaces internos SEO a soluciones) */}
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-7 text-[14px]">
              <div className="space-y-3">
                <div className="font-medium text-white">Soluciones ERP</div>
                <ul className="space-y-2.5 text-[#9BA5B8]">
                  <li>
                    <Link to="/software-gestion-multi-inventario-erp" className="hover:text-white transition">
                      ERP Multi-Inventario
                    </Link>
                  </li>
                  <li>
                    <Link to="/sistema-pos-offline-colombia" className="hover:text-white transition">
                      POS Offline Colombia
                    </Link>
                  </li>
                  <li>
                    <Link to="/facturacion-electronica-dian-factus" className="hover:text-white transition">
                      Facturación DIAN
                    </Link>
                  </li>
                  <li>
                    <Link to="/software-repuestos-ferreterias" className="hover:text-white transition">
                      Repuestos y Ferreterías
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <div className="font-medium text-white">Plataforma</div>
                <ul className="space-y-2.5 text-[#9BA5B8]">
                  <li>
                    <button type="button" data-no-auto-icon="true" onClick={() => scrollTo('sistema')} className="hover:text-white transition cursor-pointer">
                      Sistema 360°
                    </button>
                  </li>
                  <li>
                    <button type="button" data-no-auto-icon="true" onClick={() => scrollTo('modulos')} className="hover:text-white transition cursor-pointer">
                      Módulos y BI
                    </button>
                  </li>
                  <li>
                    <button type="button" data-no-auto-icon="true" onClick={() => scrollTo('planes')} className="hover:text-white transition cursor-pointer">
                      Planes
                    </button>
                  </li>
                  <li>
                    <button type="button" data-no-auto-icon="true" onClick={() => openDemo('analytics')} className="hover:text-white transition cursor-pointer">
                      Vista interactiva
                    </button>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <div className="font-medium text-white">Contacto directo</div>
                <ul className="space-y-2.5 text-[#9BA5B8]">
                  <li>
                    <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="hover:text-white transition inline-flex items-center gap-1.5">
                      <MessageCircle size={14} className="text-[#4ADE80]" /> WhatsApp Comercial
                    </a>
                  </li>
                  <li>
                    <a href={CONTACT_PHONE_TEL} className="hover:text-white transition inline-flex items-center gap-1.5">
                      <Phone size={14} className="text-[#60A5FA]" /> {CONTACT_PHONE_DISPLAY}
                    </a>
                  </li>
                  <li>
                    <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white transition inline-flex items-center gap-1.5 break-all">
                      <Mail size={14} className="text-[#60A5FA] shrink-0" /> {CONTACT_EMAIL}
                    </a>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <div className="font-medium text-white">Acceso y Legal</div>
                <ul className="space-y-2.5 text-[#9BA5B8]">
                  <li>
                    <Link to="/login" className="hover:text-white transition">
                      Iniciar sesión
                    </Link>
                  </li>
                  <li>
                    <Link to="/terminos" className="hover:text-white transition">
                      Términos SaaS
                    </Link>
                  </li>
                  <li>
                    <Link to="/privacidad" className="hover:text-white transition">
                      Privacidad (Ley 1581)
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-7 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#9BA5B8]">
            <span>© {new Date().getFullYear()} 360PARTES · Software Comercial Multi-Sede.</span>
            <div className="flex items-center gap-2.5">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-white/40 hover:bg-white/[0.06] text-white/80 hover:text-white flex items-center justify-center transition"
              >
                <MessageCircle size={15} />
              </a>
              <a
                href={CONTACT_PHONE_TEL}
                aria-label="Teléfono"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-white/40 hover:bg-white/[0.06] text-white/80 hover:text-white flex items-center justify-center transition"
              >
                <Phone size={15} />
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                aria-label="Correo"
                className="w-9 h-9 rounded-full border border-white/15 hover:border-white/40 hover:bg-white/[0.06] text-white/80 hover:text-white flex items-center justify-center transition"
              >
                <Mail size={15} />
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* BOTÓN FLOTANTE DE WHATSAPP */}
      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Contactar por WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-13 h-13 p-3.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white flex items-center justify-center shadow-[0_14px_30px_-6px_rgba(22,163,74,0.65)] hover:scale-105 active:scale-95 transition-all"
      >
        <MessageCircle size={24} />
      </a>

      {/* LIGHTBOX PANTALLA COMPLETA CON CAPTURAS REALES 1440x900 */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#05080F]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-[1440px] rounded-[24px] bg-[#0B1220] border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-1.5">
                {REAL_SYSTEM_SCREENS.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    data-no-auto-icon="true"
                    onClick={() => setDemoIdx(i)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      i === demoIdx
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-xs text-slate-400 mr-2">{activeDemo.title}</span>
                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Cerrar"
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                >
                  <X size={17} />
                </button>
              </div>
            </div>
            <div className="p-3 sm:p-5 bg-[#071121]">
              <img
                key={activeDemo.id}
                src={activeDemo.image}
                alt={activeDemo.title}
                className="w-full max-h-[78vh] object-contain rounded-xl border border-white/10 animate-pm-screen-enter"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
