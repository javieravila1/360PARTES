import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  CreditCard,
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
  Store,
  TrendingUp,
  X,
} from 'lucide-react';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';

/** Aparición suave y natural al hacer scroll */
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
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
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
    icon: BarChart3,
    title: 'Tablero financiero y evolución de ganancias en tiempo real',
    desc: 'Visualiza ventas totales, gastos, balance neto, utilidad real sobre costo de lote, valoración comercial de stock y productos en stock crítico.',
    image: '/screenshots/dashboard-bi.webp',
  },
  {
    key: 'inventario',
    label: 'Inventario',
    icon: Package,
    title: 'Catálogo multi-bodega con barras de stock y filtros instantáneos',
    desc: 'Filtra por marca, categoría o nivel de stock (en stock, bajo o agotado), consulta historial por lote y exporta a Excel en un clic.',
    image: '/screenshots/inventario.webp',
  },
  {
    key: 'pos',
    label: 'Punto de Venta',
    icon: ShoppingCart,
    title: 'Punto de Venta rápido con múltiples métodos de pago',
    desc: 'Factura en segundos buscando por nombre, SKU o código de barras, controla descuentos, emite factura DIAN o genera links de pago online.',
    image: '/screenshots/pos.webp',
  },
  {
    key: 'mapa',
    label: 'Mapa de Sedes',
    icon: MapPin,
    title: 'Georreferenciación de sedes y búsqueda de stock cercano',
    desc: 'Ubica cada bodega o punto de venta sobre OpenStreetMap y calcula qué sede tiene el repuesto o producto más cerca de tu cliente.',
    image: '/screenshots/mapa-sedes.webp',
  },
  {
    key: 'tickets',
    label: 'Tickets y Reglas',
    icon: FileText,
    title: 'Parametrización de comprobantes 58mm / 80mm / A4 con vista previa',
    desc: 'Personaliza logo, NIT, políticas de garantía, código QR, impuestos, consecutivos y reglas de negocio desde un solo panel.',
    image: '/screenshots/tickets.webp',
  },
  {
    key: 'hub',
    label: 'Panel Principal',
    icon: Layers,
    title: 'Centro de control modular para dueños y equipos',
    desc: 'Accede en un clic a cada módulo habilitado, supervisa sedes, auditoría de actividad, pasarelas de pago y facturación electrónica.',
    image: '/screenshots/panel-principal.webp',
  },
];

const BUSINESS_CATEGORIES = [
  {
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
    subtitle: 'Ideal para iniciar con orden en una sede',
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
    subtitle: 'Control total de sedes, pagos y facturación DIAN',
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
  const [activeScreen, setActiveScreen] = useState(SYSTEM_SCREENS[0]);
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string } | null>(null);
  const [billingCycle, setBillingCycle] = useState<'mensual' | 'trimestral' | 'anual'>('mensual');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-white text-[#111214] selection:bg-[#0D4FB8]/15 selection:text-[#0D4FB8] overflow-x-hidden">
      {/* ===================== NAVBAR LIMPIO ESTILO TREINTA ===================== */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-b border-[#E6E4DF] shadow-[0_2px_14px_-8px_rgba(17,18,20,0.1)]'
            : 'bg-white border-b border-[#F1EFEA]'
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
            <span className="font-bold text-xl tracking-[-0.03em] text-[#111214]">
              360<span className="text-[#0D4FB8]">PARTES</span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-[14px] font-medium text-[#4A4E57]">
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13.5px] font-semibold bg-[#111214] hover:bg-[#23262D] text-white transition shadow-xs"
          >
            <ArrowRight size={15} />
            Inicio de sesión
          </Link>
        </div>
      </header>

      {/* ===================== HERO 2 COLUMNAS (ESTILO TREINTA + COLORES 360PARTES) ===================== */}
      <section className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-5 sm:px-8 bg-gradient-to-b from-[#FAF9F6] via-white to-white overflow-hidden">
        {/* Tinte suave azul cobalto detrás del título (sin neón, súper limpio) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-24 left-[-60px] w-[420px] h-[300px] rounded-full blur-[110px] opacity-25"
          style={{ backgroundColor: '#93C5FD' }}
        />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Columna izquierda */}
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-[2.35rem] sm:text-5xl xl:text-[3.35rem] font-bold tracking-[-0.035em] leading-[1.15] text-[#111214]">
              Sistema de{' '}
              <span className="inline-block px-3.5 py-0.5 rounded-xl bg-[#111214] text-[#60A5FA] font-bold">
                Punto de venta
              </span>{' '}
              para tu negocio
            </h1>

            <p className="text-base sm:text-lg text-[#52555E] leading-relaxed max-w-lg">
              Digitaliza tus inventarios, ventas, sedes y facturación electrónica DIAN con{' '}
              <strong className="text-[#111214] font-semibold">360PARTES</strong>.
            </p>

            {/* 3 beneficios directos con ícono limpio */}
            <ul className="space-y-3 pt-1">
              {[
                { icon: Store, text: 'Controla una o múltiples sedes y bodegas en tiempo real' },
                { icon: MonitorSmartphone, text: 'Úsalo sincronizado desde computador (Web) y celular (Android)' },
                { icon: TrendingUp, text: 'Conoce tus ganancias, stock crítico y facturación DIAN al instante' },
              ].map((b) => {
                const Icon = b.icon;
                return (
                  <li key={b.text} className="flex items-center gap-3 text-[14.5px] text-[#2C3038] font-medium">
                    <span className="w-8 h-8 rounded-lg bg-[#EFF5FF] text-[#0D4FB8] flex items-center justify-center shrink-0">
                      <Icon size={17} />
                    </span>
                    <span>{b.text}</span>
                  </li>
                );
              })}
            </ul>

            {/* Botones principales: Empezar ahora + Contáctanos (sin "Ver demostración") */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/login"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#111214] hover:bg-[#23262D] text-white font-semibold text-sm shadow-sm transition"
              >
                Empieza ahora
                <ArrowRight size={15} />
              </Link>
              <button
                type="button"
                onClick={() => scrollToSection('contacto')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-[#F3F1EC] text-[#111214] font-semibold text-sm border border-[#D4D1C8] transition cursor-pointer"
              >
                Contáctanos
              </button>
            </div>

            {/* Datos clave de plataforma */}
            <div className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-[#ECEAE4]">
              <div>
                <div className="text-xl font-bold text-[#111214] font-mono-num">Web + App</div>
                <div className="text-xs text-[#6B707C]">Sincronización en vivo</div>
              </div>
              <div>
                <div className="text-xl font-bold text-[#0D4FB8] font-mono-num">DIAN &amp; Factus</div>
                <div className="text-xs text-[#6B707C]">Factura electrónica UBL 2.1</div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="text-xl font-bold text-[#111214] font-mono-num">Wompi · Bre-B</div>
                <div className="text-xs text-[#6B707C]">Links de pago y QR</div>
              </div>
            </div>
          </div>

          {/* Columna derecha — Laptop real con captura REAL de 360PARTES */}
          <div className="lg:col-span-6 relative">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFF5FF] border border-[#CFE0FF] text-[#0D4FB8] text-xs font-bold mb-4 shadow-xs">
              <CreditCard size={14} /> Multi-sede · Pagos Online · Facturación DIAN
            </div>

            {/* Marco realista de portátil */}
            <div className="relative">
              <div className="rounded-2xl bg-[#111214] p-2.5 sm:p-3 shadow-[0_28px_70px_-24px_rgba(17,18,20,0.38)] border border-[#2A2D35]">
                <div className="flex items-center gap-1.5 px-2 pb-2">
                  <span className="w-2 h-2 rounded-full bg-white/25" />
                  <span className="w-2 h-2 rounded-full bg-white/25" />
                  <span className="w-2 h-2 rounded-full bg-white/25" />
                  <span className="ml-2 text-[10px] font-mono-num text-white/45">
                    360partes.cloud
                  </span>
                </div>
                <div className="rounded-lg overflow-hidden bg-[#0B1120] border border-white/10">
                  <img
                    src="/screenshots/dashboard-bi.webp"
                    alt="Panel Analítica BI real de 360PARTES"
                    className="w-full h-auto block object-cover"
                  />
                </div>
              </div>
              {/* Base metálica sutil del portátil */}
              <div className="mx-auto w-[92%] h-3 bg-gradient-to-b from-[#D5D8DF] to-[#AEB4C0] rounded-b-xl shadow-md" />
            </div>

            {/* Tarjeta flotante con captura real de Inventario */}
            <button
              type="button"
              onClick={() =>
                setZoomImage({
                  src: '/screenshots/inventario.webp',
                  title: 'Inventario de Productos en 360PARTES',
                })
              }
              className="hidden sm:block absolute -bottom-6 -left-5 w-56 rounded-xl bg-white p-1.5 shadow-[0_18px_40px_-14px_rgba(17,18,20,0.3)] border border-[#E3E0D8] hover:scale-[1.03] transition cursor-pointer text-left"
              title="Ampliar captura real"
            >
              <img
                src="/screenshots/inventario.webp"
                alt="Inventario real de 360PARTES"
                className="w-full h-28 object-cover object-top rounded-lg"
              />
              <div className="px-1.5 pt-1.5 pb-0.5 flex items-center justify-between text-[11px] font-semibold text-[#111214]">
                <span>Inventario en vivo</span>
                <span className="text-[#0D4FB8]">Ver ↗</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* ===================== GALERÍA DE IMÁGENES REALES DEL SISTEMA ===================== */}
      <section id="sistema" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF9F6] border-y border-[#ECEAE4]">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#111214]">
              Conoce <span className="text-[#0D4FB8]">360PARTES</span> por dentro
            </h2>
            <p className="mt-3 text-base text-[#52555E]">
              Imágenes reales de la plataforma operando inventarios, punto de venta, analítica
              financiera, mapa de sedes y recibos.
            </p>
          </Reveal>

          {/* Pestañas de vistas reales */}
          <Reveal delay={60} className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {SYSTEM_SCREENS.map((sc) => {
              const Icon = sc.icon;
              const active = sc.key === activeScreen.key;
              return (
                <button
                  key={sc.key}
                  type="button"
                  onClick={() => setActiveScreen(sc)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#111214] text-white shadow-sm'
                      : 'bg-white text-[#52555E] border border-[#E3E0D8] hover:border-[#0D4FB8]/40 hover:text-[#111214]'
                  }`}
                >
                  <Icon size={15} className={active ? 'text-[#60A5FA]' : 'text-[#0D4FB8]'} />
                  {sc.label}
                </button>
              );
            })}
          </Reveal>

          {/* Visor de captura real seleccionada */}
          <Reveal delay={100}>
            <div
              key={activeScreen.key}
              className="animate-tab-panel rounded-3xl bg-white border border-[#E3E0D8] shadow-[0_20px_56px_-24px_rgba(17,18,20,0.14)] overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#ECEAE4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#111214]">
                    {activeScreen.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#52555E] mt-0.5">{activeScreen.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setZoomImage({ src: activeScreen.image, title: activeScreen.title })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#EFF5FF] text-xs font-semibold text-[#111214] hover:text-[#0D4FB8] border border-[#E3E0D8] transition shrink-0 cursor-pointer w-fit"
                >
                  <Maximize2 size={14} /> Ampliar imagen
                </button>
              </div>

              <div className="p-3 sm:p-5 bg-[#F3F1EC]">
                <div
                  onClick={() =>
                    setZoomImage({ src: activeScreen.image, title: activeScreen.title })
                  }
                  className="rounded-2xl overflow-hidden border border-[#DCD9D0] shadow-md cursor-zoom-in group relative"
                >
                  <img
                    src={activeScreen.image}
                    alt={activeScreen.title}
                    className="w-full h-auto block transition-transform duration-300 group-hover:scale-[1.01]"
                  />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== NO IMPORTA EL TIPO DE NEGOCIO (ESTILO TREINTA) ===================== */}
      <section id="negocios" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#111214]">
              No importa el tipo de negocio que tengas
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#52555E]">
              En 360PARTES adaptamos campos, inventario y facturación a tu operación
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {BUSINESS_CATEGORIES.map((cat, idx) => (
              <Reveal key={cat.title} delay={idx * 80} className="flex flex-col">
                <div className="flex-1 rounded-2xl bg-white border border-[#E6E4DF] shadow-[0_8px_28px_-16px_rgba(17,18,20,0.12)] overflow-hidden flex flex-col">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#F3F1EC]">
                    <img
                      src={cat.image}
                      alt={cat.title}
                      className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-6 flex-1">
                    <h3 className="text-lg font-bold text-[#111214] mb-4">{cat.title}</h3>
                    <ul className="space-y-2.5">
                      {cat.items.map((item) => (
                        <li key={item} className="flex items-center gap-2.5 text-sm text-[#52555E]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#0D4FB8] shrink-0" />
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
                  className="mt-3.5 w-full py-3 rounded-xl bg-[#111214] hover:bg-[#0D4FB8] text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition"
                >
                  Contáctanos <ArrowUpRight size={15} />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== PLANES Y FUNCIONALIDADES (ESTILO TREINTA + AZUL COBALTO) ===================== */}
      <section id="planes" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8 bg-[#FAF9F6] border-y border-[#ECEAE4]">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#111214]">
              Planes modulares para tu empresa
            </h2>
            <p className="mt-3 text-base text-[#52555E]">
              Elige el plan que mejor se ajuste a tus sedes y activa módulos adicionales cuando los necesites.
            </p>
          </Reveal>

          {/* Toggle de periodicidad */}
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#ECEAE4] border border-[#E0DDD5]">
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
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                      active
                        ? 'bg-[#111214] text-white shadow-xs'
                        : 'text-[#52555E] hover:text-[#111214]'
                    }`}
                  >
                    {tab.label}
                    {'badge' in tab && tab.badge && (
                      <span className="px-1.5 py-0.5 rounded bg-[#15803D] text-white text-[10px] font-bold">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {PLANS.map((plan, idx) => (
              <Reveal key={plan.key} delay={idx * 80} className="flex">
                <div
                  className={`w-full rounded-2xl bg-white flex flex-col overflow-hidden transition ${
                    plan.recommended
                      ? 'border-2 border-[#0D4FB8] shadow-[0_20px_48px_-22px_rgba(13,79,184,0.25)]'
                      : 'border border-[#E3E0D8] shadow-[0_10px_28px_-18px_rgba(17,18,20,0.12)]'
                  }`}
                >
                  {plan.badge && (
                    <div className="bg-[#0D4FB8] text-white text-center text-xs font-bold py-2 px-4 tracking-wide">
                      {plan.badge}
                    </div>
                  )}

                  <div className="p-7 sm:p-8 flex-1 flex flex-col">
                    <div className="text-center pb-6 border-b border-[#ECEAE4]">
                      <h3 className="text-xl font-bold text-[#111214]">{plan.name}</h3>
                      <p className="text-xs text-[#6B707C] mt-1">{plan.subtitle}</p>
                      <div className="mt-4">
                        <span className="text-2xl sm:text-3xl font-bold text-[#111214]">
                          {billingCycle === 'anual'
                            ? 'Tarifa anual preferencial'
                            : billingCycle === 'trimestral'
                              ? 'Tarifa trimestral'
                              : 'Cotización a medida'}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-[#0D4FB8] font-medium mt-1.5">
                        Acompañamiento de configuración inicial incluido
                      </p>
                    </div>

                    <ul className="py-6 space-y-3 flex-1">
                      {plan.features.map((f) => (
                        <li key={f.text} className="flex items-start gap-2.5 text-sm">
                          {f.ok ? (
                            <Check size={16} className="text-[#15803D] shrink-0 mt-0.5" />
                          ) : (
                            <X size={16} className="text-rose-500/80 shrink-0 mt-0.5" />
                          )}
                          <span className={f.ok ? 'text-[#2C3038]' : 'text-[#8C9099]'}>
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
                      className={`w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition ${
                        plan.recommended
                          ? 'bg-[#0D4FB8] hover:bg-[#0A3E92] text-white shadow-sm'
                          : 'bg-[#111214] hover:bg-[#23262D] text-white'
                      }`}
                    >
                      {plan.ctaLabel}
                      <ArrowRight size={15} />
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SEGURIDAD & CUMPLIMIENTO LEY 1581 ===================== */}
      <section id="seguridad" className="scroll-mt-24 py-16 sm:py-20 px-5 sm:px-8 bg-[#111214] text-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <Reveal className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.08] border border-white/15 text-xs font-medium text-[#D4D6DC]">
              <ShieldCheck size={14} className="text-[#4ADE80]" /> Cumplimiento Ley 1581 de 2012
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Tu información y tus sedes siempre protegidas
            </h2>
            <p className="text-sm text-[#A5A9B4] leading-relaxed">
              Cada negocio opera aislado en la nube con cifrado de credenciales, historial de
              contraseñas sin reutilización y auditoría de cada movimiento.
            </p>
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93C5FD] hover:underline cursor-pointer"
            >
              Ver Política de Tratamiento de Datos Personales <ArrowUpRight size={13} />
            </button>
          </Reveal>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: Lock,
                title: 'Cifrado AES-256 y TLS 1.3',
                desc: 'Certificados DIAN .p12 y llaves de pago protegidos en reposo y tránsito.',
              },
              {
                icon: ShieldCheck,
                title: 'Accesos auditados',
                desc: 'Cambio obligatorio de clave al primer acceso y bitácora antes/después.',
              },
              {
                icon: Layers,
                title: 'Multi-Tenant real',
                desc: 'Permisos por encargado y total independencia entre empresas.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bg-white/[0.04] border border-white/[0.10] space-y-2"
                >
                  <Icon size={18} className="text-[#60A5FA]" />
                  <h3 className="text-sm font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-[#A5A9B4] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== PREGUNTAS FRECUENTES ===================== */}
      <section className="py-18 sm:py-20 px-5 sm:px-8 bg-white border-b border-[#ECEAE4]">
        <div className="max-w-3xl mx-auto">
          <Reveal className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#111214]">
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
                    className="w-full py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#111214]">{f.q}</span>
                    <ChevronDown
                      size={18}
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
                      <p className="pb-4 text-sm text-[#52555E] leading-relaxed">{f.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== CONTÁCTANOS ===================== */}
      <section id="contacto" className="scroll-mt-24 py-20 px-5 sm:px-8 bg-[#FAF9F6]">
        <div className="max-w-5xl mx-auto">
          <Reveal className="text-center max-w-xl mx-auto mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-[#111214]">Contáctanos</h2>
            <p className="mt-2 text-sm sm:text-base text-[#52555E]">
              Atención directa para activar tu cuenta, resolver dudas o migrar tu negocio a 360PARTES.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <a
              href="https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20conocer%20m%C3%A1s%20sobre%20360PARTES."
              target="_blank"
              rel="noopener noreferrer"
              className="group p-6 rounded-2xl bg-white border border-[#E6E4DF] hover:border-[#15803D] shadow-xs transition flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-[#ECFDF3] text-[#15803D] flex items-center justify-center mb-4">
                  <MessageCircle size={22} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#15803D]">WhatsApp</div>
                <div className="text-lg font-bold text-[#111214] font-mono-num mt-1">+57 310 369 0094</div>
                <p className="text-xs text-[#52555E] mt-1.5">Respuesta rápida para planes y soporte.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#15803D]">
                Escribir por WhatsApp <ArrowRight size={13} />
              </span>
            </a>

            <a
              href="tel:+573103690094"
              className="group p-6 rounded-2xl bg-white border border-[#E6E4DF] hover:border-[#0D4FB8] shadow-xs transition flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-[#EFF5FF] text-[#0D4FB8] flex items-center justify-center mb-4">
                  <Phone size={20} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#0D4FB8]">Teléfono</div>
                <div className="text-lg font-bold text-[#111214] font-mono-num mt-1">310 369 0094</div>
                <p className="text-xs text-[#52555E] mt-1.5">Llamada directa de asesoría comercial.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0D4FB8]">
                Llamar ahora <ArrowRight size={13} />
              </span>
            </a>

            <a
              href="mailto:alfredojoseperezmeza124@gmail.com?subject=Informaci%C3%B3n%20360PARTES"
              className="group p-6 rounded-2xl bg-white border border-[#E6E4DF] hover:border-[#111214] shadow-xs transition flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-[#F3F1EC] text-[#111214] flex items-center justify-center mb-4">
                  <Mail size={20} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#52555E]">Correo</div>
                <div className="text-sm font-bold text-[#111214] break-all mt-1">
                  alfredojoseperezmeza124@gmail.com
                </div>
                <p className="text-xs text-[#52555E] mt-1.5">Envíanos tus requerimientos o cotización.</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#111214]">
                Enviar correo <ArrowRight size={13} />
              </span>
            </a>
          </div>

          {/* Banner CTA final estilo Treinta (con tinte suave azul 360PARTES) */}
          <div className="mt-12 rounded-2xl bg-[#EFF5FF] border border-[#CFE0FF] p-8 sm:p-10 text-center space-y-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-[#111214]">
              Lleva el control total de tu negocio con 360PARTES
            </h3>
            <p className="text-sm sm:text-base text-[#4A4E57] max-w-xl mx-auto">
              Ingresa ahora a tu panel en la nube o escríbenos por WhatsApp para habilitar tu cuenta.
            </p>
            <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/login"
                className="px-7 py-3 rounded-xl bg-[#111214] hover:bg-[#23262D] text-white font-semibold text-sm transition"
              >
                Iniciar sesión
              </Link>
              <a
                href="https://wa.me/573103690094?text=Hola%2C%20quiero%20activar%20360PARTES%20en%20mi%20negocio."
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-xl bg-white hover:bg-[#ECFDF3] text-[#15803D] border border-[#D1D5DB] font-semibold text-sm inline-flex items-center gap-2 transition"
              >
                <MessageCircle size={16} /> Hablar por WhatsApp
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
            <span className="font-bold">360PARTES</span>
            <span className="text-[#D4D1C8]">·</span>
            <a href="tel:+573103690094" className="text-[#52555E] hover:text-[#111214] font-mono-num">
              +57 310 369 0094
            </a>
            <span className="text-[#D4D1C8]">·</span>
            <a href="mailto:alfredojoseperezmeza124@gmail.com" className="text-[#52555E] hover:text-[#111214]">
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

      {/* Botón flotante circular de WhatsApp estilo Treinta */}
      <a
        href="https://wa.me/573103690094?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20360PARTES."
        target="_blank"
        rel="noopener noreferrer"
        title="Chatear por WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#22C55E] hover:bg-[#16A34A] text-white flex items-center justify-center shadow-[0_10px_28px_-6px_rgba(34,197,94,0.65)] hover:scale-105 active:scale-95 transition"
      >
        <MessageCircle size={26} />
      </a>

      {/* Lightbox para ver capturas reales en pantalla completa */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-4 sm:p-8 flex flex-col items-center justify-center animate-backdrop-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-6xl w-full bg-[#0F172A] rounded-2xl border border-white/15 overflow-hidden shadow-2xl animate-modal-in"
          >
            <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between text-white">
              <span className="text-sm font-semibold">{zoomImage.title}</span>
              <button
                type="button"
                onClick={() => setZoomImage(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <img src={zoomImage.src} alt={zoomImage.title} className="w-full h-auto block" />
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
