import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Building2,
  Check,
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
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  TrendingUp,
} from 'lucide-react';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';

/** Aparición suave y natural al hacer scroll (sin blur ni efectos exagerados) */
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
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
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

const MODULES = [
  {
    num: '01',
    icon: Package,
    tag: 'Inventario',
    title: 'Multi-Bodega y Lotes FIFO / FEFO',
    desc: 'Controla existencias por sede, costos por lote, alertas de stock mínimo, traslados y consulta de disponibilidad entre bodegas.',
  },
  {
    num: '02',
    icon: ShoppingCart,
    tag: 'Punto de Venta',
    title: 'POS Ágil y Recibos 58 / 80 mm',
    desc: 'Cobra en segundos con búsqueda por SKU o código de barras, descuentos parametrizables, devoluciones y tickets con tu logo y QR.',
  },
  {
    num: '03',
    icon: CreditCard,
    tag: 'Pagos Online',
    title: 'Wompi, PSE, Nequi, Bre-B, MP y Stripe',
    desc: 'Envía links de pago o QR desde Web o Android. Cuando el cliente paga, el sistema registra la venta y descuenta inventario solo.',
  },
  {
    num: '04',
    icon: FileText,
    tag: 'Facturación DIAN',
    title: 'DIAN Directa (UBL 2.1) + Factus API',
    desc: 'Emite facturas electrónicas, notas crédito y documentos soporte con CUFE SHA-384, firma XAdES-BES (.p12) o conector Factus.',
  },
  {
    num: '05',
    icon: MapPin,
    tag: 'Georreferenciación',
    title: 'Mapa de Sedes y Stock Cercano',
    desc: 'Ubica cada sucursal en mapa interactivo, calcula cercanía en kilómetros y trabaja con el catálogo de países y municipios DANE.',
  },
  {
    num: '06',
    icon: Bot,
    tag: 'Analítica BI',
    title: 'Tablero Financiero y Copiloto IA',
    desc: 'Visualiza utilidad neta, margen sobre costo de lote, cuentas por pagar y consultas rápidas sobre la operación de tus sedes.',
  },
];

const DEMO_SCENARIOS = [
  {
    key: 'autopartes',
    label: 'Autopartes',
    company: 'Repuestos Norte S.A.S.',
    subtitle: '4 sedes conectadas · Inventario por lotes y marcas',
    sales: '$48.920.000',
    growth: '+24,8% vs mes anterior',
    stockValue: '$112.450.000',
    refs: '1.428 referencias OEM',
    dianCount: '37 / 37',
    dianLabel: 'Facturas DIAN validadas',
    path: 'M0 110 C 65 96, 105 64, 165 72 C 230 80, 275 34, 345 46 C 415 58, 470 22, 535 28 C 565 30, 585 20, 600 14',
    dotY: 28,
    event1Title: 'Link Wompi / Bre-B #904',
    event1Sub: 'Kit arrastre + pistón · Venta registrada',
    event1Amt: '+$420.000',
    event2Title: 'FE-DIAN #10482 aceptada',
    event2Sub: 'CUFE SHA-384 generado y enviado',
    event3Title: 'Sincronización Android · Sede Sur',
    event3Sub: 'Traslado de 12 válvulas confirmado',
    aiMsg: '5 referencias de alta rotación bajaron de 3 unidades en Sede Norte. Se sugiere orden de reposición al proveedor principal.',
  },
  {
    key: 'ferreteria',
    label: 'Ferretería',
    company: 'FerreCentro Industrial',
    subtitle: '6 puntos de venta · Facturación con Factus API',
    sales: '$74.350.000',
    growth: '+19,2% vs mes anterior',
    stockValue: '$218.900.000',
    refs: '3.890 SKUs activos',
    dianCount: '64 / 64',
    dianLabel: 'Emitidas vía Factus',
    path: 'M0 104 C 70 88, 120 90, 185 60 C 250 38, 310 52, 375 34 C 440 18, 495 24, 535 19 C 565 16, 585 12, 600 10',
    dotY: 19,
    event1Title: 'Pago PSE Contratista #318',
    event1Sub: 'Cemento + tubería PVC · Aprobado',
    event1Amt: '+$3.200.000',
    event2Title: 'FE-Factus #5821 validada',
    event2Sub: 'PDF y XML enviados al cliente',
    event3Title: 'Búsqueda de stock cercano',
    event3Sub: 'Sede Bodega Obra a 2,4 km',
    aiMsg: 'La línea de pintura epóxica creció 31% este mes. Conviene reponer 45 galones antes del cierre de semana.',
  },
  {
    key: 'farmacia',
    label: 'Farmacia',
    company: 'Droguería Vida+',
    subtitle: 'Control de lotes FEFO · Trazabilidad Ley 1581',
    sales: '$32.180.000',
    growth: '+15,6% vs mes anterior',
    stockValue: '$86.400.000',
    refs: '2.150 lotes vigentes',
    dianCount: '92 / 92',
    dianLabel: 'POS electrónico al día',
    path: 'M0 116 C 65 102, 115 78, 180 80 C 245 82, 295 54, 360 48 C 425 42, 480 34, 535 24 C 565 20, 585 16, 600 14',
    dotY: 24,
    event1Title: 'QR Nequi / Bre-B #1120',
    event1Sub: 'Pedido domicilio · Confirmado',
    event1Amt: '+$148.000',
    event2Title: 'Rotación FEFO aplicada',
    event2Sub: 'Lote #A49 priorizado en mostrador',
    event3Title: 'Cierre de turno · Android',
    event3Sub: 'Caja y devoluciones auditadas',
    aiMsg: '3 lotes vencen en los próximos 60 días en Sede Centro. Sugerencia: traslado prioritario a Sede Norte.',
  },
  {
    key: 'retail',
    label: 'Retail y Moda',
    company: 'Studio Urbano',
    subtitle: 'Tiendas físicas + Links de pago online',
    sales: '$61.740.000',
    growth: '+32,4% vs mes anterior',
    stockValue: '$145.200.000',
    refs: '980 referencias y tallas',
    dianCount: '51 / 51',
    dianLabel: 'Recibos 80 mm + QR',
    path: 'M0 118 C 55 110, 110 85, 175 68 C 240 50, 290 64, 355 36 C 420 20, 480 26, 535 16 C 565 12, 585 14, 600 8',
    dotY: 16,
    event1Title: 'Link Stripe / Tarjeta #771',
    event1Sub: 'Venta por WhatsApp · Stock actualizado',
    event1Amt: '+$590.000',
    event2Title: 'FE-DIAN #9104 emitida',
    event2Sub: 'Comprobante enviado automáticamente',
    event3Title: 'Consulta multi-tienda',
    event3Sub: 'Talla M reservada en Boutique 2',
    aiMsg: 'Los links de pago online representan el 41% de las ventas del mes, con pico entre las 6:00 p. m. y las 9:00 p. m.',
  },
];

const INDUSTRIES = [
  {
    key: 'autopartes',
    label: 'Repuestos y Autopartes',
    kpi1: '18.400+',
    kpi1Label: 'Referencias indexadas',
    kpi2: '< 0,5 s',
    kpi2Label: 'Consulta entre sedes',
    kpi3: '100%',
    kpi3Label: 'Trazabilidad por lote',
    desc: 'Campos técnicos por marca, referencia, compatibilidad y consulta inmediata de stock disponible en cualquier bodega.',
  },
  {
    key: 'ferreteria',
    label: 'Ferreterías y Construcción',
    kpi1: 'Multi-sede',
    kpi1Label: 'Sincronía en tiempo real',
    kpi2: 'POS + A4',
    kpi2Label: 'Recibos y remisiones',
    kpi3: 'DIAN',
    kpi3Label: 'Facturación electrónica',
    desc: 'Control de inventarios extensos, compras a proveedores, cuentas por pagar y facturación ágil en mostrador.',
  },
  {
    key: 'farmacia',
    label: 'Farmacias y Salud',
    kpi1: 'FEFO',
    kpi1Label: 'Rotación por vencimiento',
    kpi2: 'Ley 1581',
    kpi2Label: 'Protección de datos',
    kpi3: 'Auditoría',
    kpi3Label: 'Registro antes y después',
    desc: 'Seguimiento estricto de lotes, alertas de stock crítico y control granular de permisos por colaborador.',
  },
  {
    key: 'retail',
    label: 'Retail, Moda y Tecnología',
    kpi1: 'Links QR',
    kpi1Label: 'Cobro online automático',
    kpi2: 'Web + App',
    kpi2Label: 'Misma cuenta en móvil',
    kpi3: 'Marca propia',
    kpi3Label: 'Logo y colores por cliente',
    desc: 'Personaliza el sistema con tu identidad visual, activa solo los módulos que necesitas y cobra por WhatsApp con links de pago.',
  },
];

const INTEGRATIONS = [
  'DIAN UBL 2.1',
  'Factus API',
  'Wompi',
  'PSE y Bre-B',
  'Mercado Pago',
  'Stripe',
  'OpenStreetMap',
  'App Android',
];

const FAQS = [
  {
    q: '¿Qué diferencia a 360PARTES de un software contable o POS tradicional?',
    a: '360PARTES es modular y multi-tenant: cada negocio activa únicamente lo que necesita (POS, Inventario, Pagos Online, DIAN/Factus, Mapa de Sedes o Copiloto IA) con la misma información sincronizada entre Web y App Android.',
  },
  {
    q: '¿Funciona con facturación electrónica DIAN y con Factus en Colombia?',
    a: 'Sí. Puedes conectarte directamente a la DIAN con UBL 2.1, CUFE SHA-384 y tu certificado digital .p12, o integrarte en minutos a través de Factus API Colombia.',
  },
  {
    q: '¿Qué pasa cuando un cliente paga un link de pago o QR?',
    a: 'Al confirmarse el pago mediante Wompi, Mercado Pago, Stripe o QR, 360PARTES registra la venta automáticamente, descuenta las unidades del inventario y deja listo el comprobante.',
  },
  {
    q: '¿Cómo protege la plataforma los datos y accesos de mi equipo?',
    a: 'Cumplimos la Ley 1581 de 2012: cifrado AES-256/Fernet para llaves y certificados, TLS 1.3, cambio obligatorio de clave temporal al primer ingreso, historial sin reutilización de contraseñas y auditoría completa.',
  },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [activeDemo, setActiveDemo] = useState(DEMO_SCENARIOS[0]);
  const [activeIndustry, setActiveIndustry] = useState(INDUSTRIES[0]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111214] selection:bg-[#0D4FB8]/15 selection:text-[#0D4FB8] overflow-x-hidden">
      {/* ===================== NAVBAR EDITORIAL LIMPIO ===================== */}
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-200 ${
          scrolled
            ? 'bg-[#FAF9F6]/90 backdrop-blur-md border-b border-[#E6E4DF]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-11 h-11 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div className="leading-tight text-left">
              <span className="font-bold text-base tracking-[-0.02em] text-[#111214]">
                360PARTES
              </span>
              <span className="block text-[10px] font-mono-num uppercase tracking-[0.16em] text-[#6B707C]">
                Cloud ERP
              </span>
            </div>
          </button>

          <nav className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#52555E]">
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
                className="hover:text-[#111214] transition cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-semibold bg-[#111214] hover:bg-[#26282E] text-white transition"
          >
            Ingresar
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* ===================== HERO EDITORIAL CLARO (STRIPE / RAMP) ===================== */}
      <section className="relative pt-32 sm:pt-40 pb-16 sm:pb-24 px-5 sm:px-8 overflow-hidden">
        {/* Retícula arquitectónica ultra discreta tipo papel técnico */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] editorial-grid-bg"
        />

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E4E1DA] text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#52555E] shadow-[0_1px_2px_rgba(17,18,20,0.04)] mb-7">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D4FB8]" />
            ERP Comercial Multi-Sede · Colombia y LATAM
          </div>

          <h1 className="text-[2.6rem] sm:text-6xl lg:text-[4.45rem] font-semibold tracking-[-0.04em] leading-[1.04] text-[#111214]">
            Opera tus sedes, inventarios
            <span className="block mt-1">
              y facturación con{' '}
              <span className="font-serif-editorial italic font-normal text-[1.12em] text-[#0D4FB8]">
                claridad.
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl mx-auto text-[15.5px] sm:text-[17px] text-[#52555E] leading-[1.68] font-normal">
            Centraliza múltiples bodegas, punto de venta POS, pagos online (Wompi, PSE, Nequi,
            Bre-B, Stripe) y facturación electrónica DIAN o Factus en una plataforma rápida para Web
            y Android.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/login"
              className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#111214] hover:bg-[#26282E] text-white font-semibold text-sm shadow-[0_10px_24px_-12px_rgba(17,18,20,0.45)] transition"
            >
              Ingresar a la plataforma
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('plataforma')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-[#F3F1EC] text-[#111214] font-semibold text-sm border border-[#DCD9D0] transition cursor-pointer"
            >
              Ver demostración
            </button>
          </div>

          {/* Franja sobria de ecosistema compatible */}
          <div className="mt-14 pt-8 border-t border-[#E6E4DF]">
            <p className="text-[11px] font-mono-num uppercase tracking-[0.16em] text-[#7C808B] mb-5">
              Integrado con pagos, facturación electrónica y operación móvil
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-2.5">
              {INTEGRATIONS.map((name) => (
                <span
                  key={name}
                  className="text-[13.5px] font-semibold tracking-tight text-[#52555E]"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===================== DEMO INTERACTIVA EN VENTANA CLARA ===================== */}
      <section id="plataforma" className="scroll-mt-24 py-12 sm:py-20 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#0D4FB8] font-semibold mb-2.5">
                Demostración Interactiva
              </div>
              <h2 className="text-3xl sm:text-[2.6rem] font-semibold tracking-[-0.035em] text-[#111214] leading-[1.08]">
                Una vista clara de todo lo que pasa en tu{' '}
                <span className="font-serif-editorial italic font-normal text-[#0D4FB8]">
                  operación.
                </span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#52555E] leading-relaxed">
              Explora escenarios de ejemplo por industria para ver cómo 360PARTES organiza ventas,
              inventario, pagos online y facturación DIAN.
            </p>
          </Reveal>

          <Reveal delay={80}>
            <div className="rounded-[24px] bg-white border border-[#E3E0D8] shadow-[0_24px_64px_-24px_rgba(17,18,20,0.12)] overflow-hidden">
              {/* Barra superior limpia */}
              <div className="px-5 py-3 border-b border-[#ECEAE4] bg-[#F7F6F2] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D6D3CB]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D6D3CB]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D6D3CB]" />
                </div>

                {/* Selector de escenario */}
                <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#ECEAE4]/80">
                  {DEMO_SCENARIOS.map((sc) => {
                    const active = sc.key === activeDemo.key;
                    return (
                      <button
                        key={sc.key}
                        type="button"
                        onClick={() => setActiveDemo(sc)}
                        className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-white text-[#111214] shadow-[0_1px_3px_rgba(17,18,20,0.08)]'
                            : 'text-[#52555E] hover:text-[#111214]'
                        }`}
                      >
                        {sc.label}
                      </button>
                    );
                  })}
                </div>

                <span className="text-[10.5px] font-mono-num uppercase tracking-[0.14em] text-[#6B707C]">
                  Datos de ejemplo
                </span>
              </div>

              {/* Interior del Demo */}
              <div
                key={activeDemo.key}
                className="animate-tab-panel p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6"
              >
                <div className="lg:col-span-8 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img src="/logo.png" alt="360PARTES" className="w-10 h-10 object-contain" />
                      <div>
                        <div className="text-base sm:text-lg font-semibold text-[#111214]">
                          {activeDemo.company}
                        </div>
                        <div className="text-xs text-[#6B707C]">{activeDemo.subtitle}</div>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#EFF5FF] text-[#0D4FB8] border border-[#D4E4FF]">
                      Escenario {activeDemo.label}
                    </span>
                  </div>

                  {/* KPIs limpios sin neón */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#ECEAE4]">
                      <div className="text-[11px] font-medium text-[#6B707C]">Ventas del mes</div>
                      <div className="text-xl sm:text-2xl font-bold text-[#111214] font-mono-num mt-1">
                        {activeDemo.sales}
                      </div>
                      <div className="text-[11.5px] text-[#15803D] font-medium mt-1 flex items-center gap-1">
                        <TrendingUp size={12} /> {activeDemo.growth}
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#ECEAE4]">
                      <div className="text-[11px] font-medium text-[#6B707C]">Valor inventario</div>
                      <div className="text-xl sm:text-2xl font-bold text-[#0D4FB8] font-mono-num mt-1">
                        {activeDemo.stockValue}
                      </div>
                      <div className="text-[11.5px] text-[#6B707C] mt-1">{activeDemo.refs}</div>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#ECEAE4]">
                      <div className="text-[11px] font-medium text-[#6B707C]">Facturas DIAN hoy</div>
                      <div className="text-xl sm:text-2xl font-bold text-[#111214] font-mono-num mt-1">
                        {activeDemo.dianCount}
                      </div>
                      <div className="text-[11.5px] text-[#52555E] mt-1">{activeDemo.dianLabel}</div>
                    </div>
                  </div>

                  {/* Gráfica sobria azul cobalto */}
                  <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#ECEAE4]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold text-[#111214]">
                        Evolución de ingresos y margen neto
                      </span>
                      <span className="text-[11px] font-mono-num text-[#6B707C]">Analítica BI</span>
                    </div>
                    <svg viewBox="0 0 600 135" className="w-full h-32 overflow-visible">
                      <defs>
                        <linearGradient id="editorialCobaltArea" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0D4FB8" stopOpacity="0.14" />
                          <stop offset="100%" stopColor="#0D4FB8" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <line x1="0" y1="35" x2="600" y2="35" stroke="#E6E4DF" strokeDasharray="3 3" />
                      <line x1="0" y1="85" x2="600" y2="85" stroke="#E6E4DF" strokeDasharray="3 3" />
                      <path
                        d={`${activeDemo.path} L 600 135 L 0 135 Z`}
                        fill="url(#editorialCobaltArea)"
                      />
                      <path
                        d={activeDemo.path}
                        fill="none"
                        stroke="#0D4FB8"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                      <circle cx="535" cy={activeDemo.dotY} r="4.5" fill="#0D4FB8" />
                      <circle cx="535" cy={activeDemo.dotY} r="8" fill="#0D4FB8" fillOpacity="0.15" />
                    </svg>
                  </div>
                </div>

                {/* Columna derecha */}
                <div className="lg:col-span-4 flex flex-col gap-4">
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#ECEAE4] flex-1">
                    <div className="text-xs font-semibold text-[#111214] mb-3">
                      Actividad automatizada
                    </div>
                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-white border border-[#ECEAE4] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-[#111214] truncate">
                            {activeDemo.event1Title}
                          </div>
                          <div className="text-[11px] text-[#6B707C] truncate">
                            {activeDemo.event1Sub}
                          </div>
                        </div>
                        <span className="font-mono-num text-[#15803D] font-bold shrink-0">
                          {activeDemo.event1Amt}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-[#ECEAE4] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-[#111214] truncate">
                            {activeDemo.event2Title}
                          </div>
                          <div className="text-[11px] text-[#6B707C] truncate">
                            {activeDemo.event2Sub}
                          </div>
                        </div>
                        <CheckCircle2 size={15} className="text-[#0D4FB8] shrink-0" />
                      </div>
                      <div className="p-3 rounded-xl bg-white border border-[#ECEAE4] flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-semibold text-[#111214] truncate">
                            {activeDemo.event3Title}
                          </div>
                          <div className="text-[11px] text-[#6B707C] truncate">
                            {activeDemo.event3Sub}
                          </div>
                        </div>
                        <Smartphone size={14} className="text-[#52555E] shrink-0" />
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#111214] text-[#FAF9F6]">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                      <Bot size={14} className="text-[#93C5FD]" /> Resumen del Copiloto IA
                    </div>
                    <p className="text-[12px] text-[#C8CCD4] leading-relaxed">{activeDemo.aiMsg}</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== MÓDULOS — REJILLA ARQUITECTÓNICA ===================== */}
      <section id="modulos" className="scroll-mt-24 py-20 sm:py-28 px-5 sm:px-8 border-t border-[#E6E4DF]">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#0D4FB8] font-semibold mb-2.5">
                Arquitectura Modular
              </div>
              <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[#111214] leading-[1.06]">
                Activa solo lo que tu{' '}
                <span className="font-serif-editorial italic font-normal text-[#0D4FB8]">
                  negocio necesita.
                </span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#52555E] leading-relaxed">
              Empieza con inventario y punto de venta, y habilita pagos en línea, facturación DIAN,
              mapa de sedes o inteligencia artificial cuando quieras crecer.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {MODULES.map((m, idx) => {
              const Icon = m.icon;
              return (
                <Reveal key={m.title} delay={idx * 60}>
                  <div className="h-full rounded-3xl p-7 bg-white border border-[#E6E4DF] hover:border-[#C5C1B7] hover:shadow-[0_14px_34px_-18px_rgba(17,18,20,0.14)] transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-11 h-11 rounded-2xl bg-[#F3F1EC] border border-[#E6E4DF] flex items-center justify-center text-[#111214]">
                          <Icon size={20} />
                        </div>
                        <span className="text-[11px] font-mono-num text-[#7C808B]">
                          {m.num} · {m.tag}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-[#111214] tracking-[-0.02em] mb-2">
                        {m.title}
                      </h3>
                      <p className="text-sm text-[#52555E] leading-relaxed">{m.desc}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== INDUSTRIAS ===================== */}
      <section id="industrias" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8 border-t border-[#E6E4DF] bg-[#F3F1EC]/70">
        <div className="max-w-6xl mx-auto">
          <Reveal className="text-center max-w-2xl mx-auto mb-10">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#0D4FB8] font-semibold mb-2.5">
              Parametrizable por Sector
            </div>
            <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-[#111214]">
              Adaptado a tu{' '}
              <span className="font-serif-editorial italic font-normal text-[#0D4FB8]">
                modelo comercial.
              </span>
            </h2>
          </Reveal>

          <Reveal delay={60} className="flex flex-wrap items-center justify-center gap-2 mb-8">
            {INDUSTRIES.map((ind) => {
              const active = ind.key === activeIndustry.key;
              return (
                <button
                  key={ind.key}
                  type="button"
                  onClick={() => setActiveIndustry(ind)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#111214] text-white'
                      : 'bg-white text-[#52555E] border border-[#DFDCD4] hover:border-[#BDB8AD] hover:text-[#111214]'
                  }`}
                >
                  {ind.label}
                </button>
              );
            })}
          </Reveal>

          <Reveal delay={100}>
            <div
              key={activeIndustry.key}
              className="animate-tab-panel rounded-3xl p-7 sm:p-10 bg-white border border-[#E3E0D8] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_14px_36px_-22px_rgba(17,18,20,0.12)]"
            >
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-mono-num text-[#0D4FB8] font-semibold uppercase tracking-wider">
                  <Building2 size={14} /> Plantilla configurable
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold text-[#111214] tracking-[-0.025em]">
                  {activeIndustry.label}
                </h3>
                <p className="text-sm sm:text-base text-[#52555E] leading-relaxed">
                  {activeIndustry.desc}
                </p>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D4FB8] hover:underline pt-1"
                >
                  Ingresar y probar esta configuración <ArrowRight size={15} />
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
                    className="p-4 sm:p-5 rounded-2xl bg-[#FAF9F6] border border-[#ECEAE4] text-center"
                  >
                    <div className="text-lg sm:text-2xl font-bold text-[#111214] font-mono-num">
                      {stat.val}
                    </div>
                    <div className="text-[11px] text-[#6B707C] mt-1.5 leading-snug">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== SEGURIDAD — BLOQUE EDITORIAL EN CARBÓN PURO ===================== */}
      <section id="seguridad" className="scroll-mt-24 py-20 sm:py-28 px-5 sm:px-8 bg-[#111214] text-[#FAF9F6]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.12] text-[#D4D6DC] text-[11px] font-mono-num uppercase tracking-wider">
              <ShieldCheck size={13} className="text-[#86EFAC]" /> Cumplimiento Ley 1581 de 2012
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white leading-[1.1]">
              Seguridad pensada para{' '}
              <span className="font-serif-editorial italic font-normal text-[#93C5FD]">
                empresas reales.
              </span>
            </h2>
            <p className="text-sm text-[#A5A9B4] leading-relaxed">
              Cada cliente opera en un entorno aislado con cifrado de certificados digitales,
              políticas estrictas de contraseñas y registro completo de auditoría.
            </p>
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white underline underline-offset-4 hover:text-[#93C5FD] transition cursor-pointer"
            >
              Leer Política de Tratamiento de Datos Personales
              <ArrowUpRight size={13} />
            </button>
          </Reveal>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: Lock,
                title: 'Cifrado AES-256 + TLS 1.3',
                desc: 'Certificados .p12 DIAN, llaves Wompi/Stripe y credenciales protegidas en reposo y tránsito.',
              },
              {
                icon: ShieldCheck,
                title: 'Control de contraseñas e historial',
                desc: 'Cambio obligatorio al primer ingreso e historial cifrado que impide repetir claves.',
              },
              {
                icon: Layers,
                title: 'Aislamiento Multi-Tenant',
                desc: 'Cada dueño controla sus sedes, marca propia, módulos contratados y permisos por acción.',
              },
              {
                icon: Check,
                title: 'Auditoría Antes y Después',
                desc: 'Trazabilidad detallada de inicios de sesión, ventas, ajustes de stock y configuraciones.',
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 65}>
                  <div className="h-full p-5 rounded-2xl bg-white/[0.03] border border-white/[0.09] space-y-2.5">
                    <Icon size={18} className="text-[#93C5FD]" />
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-[#A5A9B4] leading-relaxed">{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== PREGUNTAS FRECUENTES (2 COLUMNAS EDITORIALES) ===================== */}
      <section id="faq" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8 border-b border-[#E6E4DF]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          <Reveal className="lg:col-span-4 space-y-3">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#0D4FB8] font-semibold">
              Preguntas Frecuentes
            </div>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] text-[#111214] leading-tight">
              Respuestas claras antes de empezar.
            </h2>
            <p className="text-sm text-[#52555E] leading-relaxed">
              ¿Tienes una duda específica sobre tu industria o migración de datos? Escríbenos
              directamente abajo.
            </p>
          </Reveal>

          <div className="lg:col-span-8 divide-y divide-[#E6E4DF] border-y border-[#E6E4DF]">
            {FAQS.map((f, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={f.q} className="py-1">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-4 text-left flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <span className="text-[15px] font-semibold text-[#111214] group-hover:text-[#0D4FB8] transition">
                      {f.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 transition-transform duration-300 ease-out ${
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
                      <p className="pb-5 pr-6 text-sm text-[#52555E] leading-relaxed">{f.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== CONTACTO DIRECTO ===================== */}
      <section id="contacto" className="scroll-mt-24 py-20 sm:py-24 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-[#0D4FB8] font-semibold mb-2">
                Contacto Comercial y Soporte
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#111214]">
                Habla directo con{' '}
                <span className="font-serif-editorial italic font-normal text-[#0D4FB8]">
                  nosotros.
                </span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-[#52555E]">
              Sin bots ni formularios interminables. Contáctanos por WhatsApp, llamada o correo para
              activar tu cuenta o agendar una demo.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Reveal delay={0}>
              <a
                href="https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20conocer%20m%C3%A1s%20sobre%20360PARTES%20para%20mi%20negocio."
                target="_blank"
                rel="noopener noreferrer"
                className="group block h-full p-6 rounded-3xl bg-white border border-[#E6E4DF] hover:border-[#15803D]/50 hover:shadow-[0_14px_34px_-18px_rgba(21,128,61,0.18)] transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#ECFDF3] border border-[#D1FADF] flex items-center justify-center text-[#15803D] mb-4">
                  <MessageCircle size={20} />
                </div>
                <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#15803D] font-semibold mb-1">
                  WhatsApp Directo
                </div>
                <div className="text-lg font-bold text-[#111214] font-mono-num">
                  +57 310 369 0094
                </div>
                <p className="text-xs text-[#52555E] mt-1.5 leading-relaxed">
                  Respuesta directa para demostraciones, cotizaciones y soporte comercial.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                  Escribir por WhatsApp <ArrowRight size={13} />
                </div>
              </a>
            </Reveal>

            <Reveal delay={70}>
              <a
                href="tel:+573103690094"
                className="group block h-full p-6 rounded-3xl bg-white border border-[#E6E4DF] hover:border-[#0D4FB8]/45 hover:shadow-[0_14px_34px_-18px_rgba(13,79,184,0.16)] transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#EFF5FF] border border-[#D4E4FF] flex items-center justify-center text-[#0D4FB8] mb-4">
                  <Phone size={20} />
                </div>
                <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#0D4FB8] font-semibold mb-1">
                  Teléfono Comercial
                </div>
                <div className="text-lg font-bold text-[#111214] font-mono-num">310 369 0094</div>
                <p className="text-xs text-[#52555E] mt-1.5 leading-relaxed">
                  Asesoría telefónica directa para implementación multi-sede en Colombia.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D4FB8]">
                  Llamar ahora <ArrowRight size={13} />
                </div>
              </a>
            </Reveal>

            <Reveal delay={140}>
              <a
                href="mailto:alfredojoseperezmeza124@gmail.com?subject=Informaci%C3%B3n%20360PARTES%20ERP"
                className="group block h-full p-6 rounded-3xl bg-white border border-[#E6E4DF] hover:border-[#111214]/35 hover:shadow-[0_14px_34px_-18px_rgba(17,18,20,0.14)] transition-all duration-200 hover:-translate-y-0.5"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#F3F1EC] border border-[#E6E4DF] flex items-center justify-center text-[#111214] mb-4">
                  <Mail size={20} />
                </div>
                <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#52555E] font-semibold mb-1">
                  Correo Electrónico
                </div>
                <div className="text-sm font-bold text-[#111214] break-all">
                  alfredojoseperezmeza124@gmail.com
                </div>
                <p className="text-xs text-[#52555E] mt-1.5 leading-relaxed">
                  Escríbenos con tus requerimientos de módulos, migración o integración DIAN.
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111214]">
                  Enviar correo <ArrowRight size={13} />
                </div>
              </a>
            </Reveal>
          </div>

          {/* Banner CTA sobrio */}
          <Reveal delay={80} className="mt-14">
            <div className="rounded-3xl bg-[#F3F1EC] border border-[#E3E0D8] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <img src="/logo.png" alt="360PARTES" className="w-14 h-14 object-contain shrink-0" />
                <div>
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#111214]">
                    ¿Listo para ordenar tu operación?
                  </h3>
                  <p className="text-sm text-[#52555E] mt-1">
                    Ingresa a tu consola 360PARTES o solicita acceso para tu negocio hoy mismo.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111214] hover:bg-[#26282E] text-white font-semibold text-sm transition"
                >
                  Ingresar ahora <ArrowRight size={15} />
                </Link>
                <a
                  href="https://wa.me/573103690094?text=Hola%2C%20deseo%20una%20demo%20de%20360PARTES."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-[#ECFDF3] text-[#15803D] font-semibold text-sm border border-[#D1D5DB] hover:border-[#86EFAC] transition"
                >
                  <MessageCircle size={15} /> WhatsApp
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================== FOOTER SOBRIO ===================== */}
      <footer className="border-t border-[#E6E4DF] py-8 px-5 sm:px-8 text-xs text-[#6B707C] bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 text-[#111214]">
            <img src="/logo.png" alt="360PARTES" className="w-6 h-6 object-contain" />
            <span className="font-bold">360PARTES</span>
            <span className="text-[#C8C5BC]">·</span>
            <a href="tel:+573103690094" className="text-[#52555E] hover:text-[#111214] font-mono-num">
              +57 310 369 0094
            </a>
            <span className="text-[#C8C5BC]">·</span>
            <a
              href="mailto:alfredojoseperezmeza124@gmail.com"
              className="text-[#52555E] hover:text-[#111214]"
            >
              alfredojoseperezmeza124@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="https://wa.me/573103690094?text=Hola%2C%20me%20interesa%20360PARTES."
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#15803D] hover:underline font-medium inline-flex items-center gap-1"
            >
              <MessageCircle size={13} /> WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="hover:text-[#111214] transition cursor-pointer"
            >
              Política de Privacidad (Ley 1581)
            </button>
            <Link to="/login" className="hover:text-[#111214] transition">
              Acceso al sistema
            </Link>
            <span>© {new Date().getFullYear()} 360PARTES</span>
          </div>
        </div>
      </footer>

      {/* Botón flotante de WhatsApp sobrio */}
      <a
        href="https://wa.me/573103690094?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20360PARTES."
        target="_blank"
        rel="noopener noreferrer"
        title="Chatear por WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs shadow-[0_10px_28px_-8px_rgba(21,128,61,0.55)] hover:scale-[1.03] active:scale-[0.98] transition"
      >
        <MessageCircle size={16} />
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
