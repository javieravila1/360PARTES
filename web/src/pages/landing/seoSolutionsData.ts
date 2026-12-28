export interface SeoFaqItem {
  q: string;
  a: string;
}

export interface SeoHighlightItem {
  title: string;
  description: string;
}

export interface SeoSolutionSpec {
  slug: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  badge: string;
  h1: string;
  lead: string;
  heroImage: string;
  heroImageAlt: string;
  highlights: SeoHighlightItem[];
  useCases: string[];
  comparisonRows: { feature: string; us: string; legacy: string }[];
  faqs: SeoFaqItem[];
  ctaLabel: string;
}

export const SEO_SOLUTIONS: SeoSolutionSpec[] = [
  {
    slug: 'software-gestion-multi-inventario-erp',
    path: '/software-gestion-multi-inventario-erp',
    metaTitle: 'Software de Gestión Multi-Inventario ERP en la Nube | 360PARTES',
    metaDescription:
      'Plataforma ERP para gestión multi-inventario y múltiples bodegas en tiempo real. Controla stock por sede, lotes FIFO/FEFO, traslados internos, código de barras, POS offline y analítica BI en Colombia y LATAM.',
    keywords:
      'pagina para gestion multi inventario erp, software gestion multi inventario, erp multi bodega colombia, control de inventario varias sucursales, sistema inventario nube fifo fefo',
    badge: 'ERP Multi-Inventario · Multi-Bodega',
    h1: 'Software ERP para Gestión Multi-Inventario y Multi-Bodega en Tiempo Real',
    lead: 'Controla existencias, costos por lote FIFO/FEFO, alertas de stock mínimo y traslados entre todas tus sedes desde una sola plataforma ERP en la nube — diseñada para operar sin caídas y activar tu negocio en 2 minutos.',
    heroImage: '/images/ui-inventory.webp?v=2',
    heroImageAlt: 'Panel de control multi-inventario ERP de 360PARTES con stock en tiempo real por bodega',
    highlights: [
      {
        title: 'Inventario multi-sede sincronizado al segundo',
        description:
          'Consulta existencias exactas de cada bodega o punto de venta en un solo panel, con disponibilidad global por cercanía sobre mapa interactivo.',
      },
      {
        title: 'Lotes FIFO/FEFO, costos reales y trazabilidad completa',
        description:
          'Registra entradas de compra, vencimientos, costos unitarios por lote y kardex auditable con usuario, fecha y motivo en cada movimiento.',
      },
      {
        title: 'Listas de precios mayoristas, combos y códigos de barras',
        description:
          'Configura precios automáticos por cliente o volumen, arma kits/combos que descuentan componentes y genera etiquetas térmicas de código de barras.',
      },
      {
        title: 'ERP completo conectado al POS, compras, DIAN y BI',
        description:
          'Cada venta en caja o cotización aprobada descuenta el stock correcto, actualiza cartera y alimenta tus gráficas financieras y reportes personalizados.',
      },
    ],
    useCases: [
      'Almacenes de repuestos automotrices y motos con miles de referencias y códigos OEM',
      'Ferreterías, depósitos de construcción y distribuidoras multi-sucursal',
      'Comercios retail, droguerías y tiendas con ventas en mostrador + catálogo B2B',
      'Empresas que superaron Excel o sistemas lentos y necesitan escalar hasta 25 sedes',
    ],
    comparisonRows: [
      {
        feature: 'Tiempo de puesta en marcha',
        us: '2 minutos en línea (subdominio propio al instante)',
        legacy: '2 a 6 meses con consultores costosos',
      },
      {
        feature: 'Control multi-bodega y traslados',
        us: 'Incluido nativamente con mapa de stock cercano',
        legacy: 'Módulos extra cobrados por separado',
      },
      {
        feature: 'Operación cuando cae internet',
        us: 'POS Web + App Android Offline-First con sincronización automática',
        legacy: 'Se bloquea la caja y se pierden ventas',
      },
      {
        feature: 'Precio mensual transparente',
        us: 'Desde $120.000 COP/mes (hasta 3 sedes y 20 encargados)',
        legacy: 'Cobro por cada usuario y licencias rígidas',
      },
    ],
    faqs: [
      {
        q: '¿Cuántas bodegas o sedes puedo gestionar con 360PARTES ERP?',
        a: 'Desde el Plan Emprendedor ($120.000 COP/mes) gestionas hasta 3 sedes y 20 encargados; en Plan Pro ($180.000 COP/mes) hasta 8 sedes y 50 encargados; y en Plan Empresarial (desde $249.000 COP/mes) hasta 25 sedes con equipo ilimitado.',
      },
      {
        q: '¿Puedo importar mi inventario actual desde Excel?',
        a: 'Sí. 360PARTES incluye importación masiva desde Excel/CSV con validación de SKU, marcas, categorías, costos, precios de venta y stock inicial por sede.',
      },
      {
        q: '¿Se actualiza el inventario automáticamente al facturar en POS o vender online?',
        a: 'Totalmente. Cada venta en mostrador, App Android, link de pago Wompi o cotización convertida a factura descuenta inventario por lote FIFO/FEFO en tiempo real.',
      },
    ],
    ctaLabel: 'Activar mi ERP multi-inventario',
  },
  {
    slug: 'sistema-pos-offline-colombia',
    path: '/sistema-pos-offline-colombia',
    metaTitle: 'Sistema POS Offline en Colombia (Web + Android) | 360PARTES',
    metaDescription:
      'Punto de venta POS ultrarrápido con modo Offline-First para Colombia. Factura en computador o celular Android sin internet, cobra con Wompi, Nequi, PSE y Bre-B QR, y sincroniza todo automáticamente.',
    keywords:
      'sistema pos offline colombia, punto de venta sin internet, software pos android colombia, pos con wompi nequi bre-b, sistema de caja registradora nube',
    badge: 'POS Omnicanal · Offline-First',
    h1: 'Sistema POS Offline para Colombia: Cobra en Mostrador y Android sin Parar',
    lead: 'Un punto de venta veloz con atajos de teclado (F2/F8/F12), lector de código de barras, cobros con Wompi/Nequi/PSE y cola offline inteligente para que jamás pierdas una venta aunque falle el internet.',
    heroImage: '/images/ui-pos.webp?v=2',
    heroImageAlt: 'Interfaz de Punto de Venta POS offline de 360PARTES con carrito y métodos de pago',
    highlights: [
      {
        title: 'Opera sin internet y sincroniza al reconectar',
        description:
          'Guarda ventas, recibos y descuentos de stock localmente en tu PC o Android; al volver la conexión todo se sube sin duplicados.',
      },
      {
        title: 'Mostrador ultrarrápido con lector y atajos',
        description:
          'Escanea códigos de barras, aplica combos promocionales, cupones de descuento, tarifas mayoristas y cierre de caja ciego por turno.',
      },
      {
        title: 'Pagos online integrados: Wompi, Nequi, PSE y Bre-B QR',
        description:
          'Genera links de pago y códigos QR con el logo de tu negocio; cuando el cliente paga, la venta y la factura quedan conciliadas solas.',
      },
      {
        title: 'Impresión térmica 58mm/80mm y envío por WhatsApp',
        description:
          'Personaliza encabezado, logo, NIT y pie de página de tus tickets por cada sucursal o envíalos al instante al cliente.',
      },
    ],
    useCases: [
      'Mostradores de alto tráfico que no pueden frenar en horas pico',
      'Negocios en zonas con internet inestable o ventas en ruta desde Android',
      'Tiendas con múltiples cajas, turnos de empleados y control de arqueo diario',
    ],
    comparisonRows: [
      {
        feature: 'Si se cae el internet en hora pico',
        us: 'Sigues facturando normal en modo Offline-First',
        legacy: 'La caja queda congelada hasta que regrese la señal',
      },
      {
        feature: 'Web + App de Escritorio + App Android',
        us: 'Todos sincronizados en la misma suscripción',
        legacy: 'Solo escritorio local o app móvil limitada',
      },
      {
        feature: 'Cobros digitales (Wompi / PSE / Nequi / QR)',
        us: 'Integrados nativamente con conciliación automática',
        legacy: 'Verificación manual por capturas de pantalla',
      },
    ],
    faqs: [
      {
        q: '¿Necesito comprar hardware especial para usar el POS de 360PARTES?',
        a: 'No. Funciona en cualquier computador Windows/Mac, tablet o celular Android con impresoras térmicas estándar de 58mm/80mm y lectores de código de barras USB o Bluetooth.',
      },
      {
        q: '¿Puedo controlar permisos de mis cajeros para evitar descuentos no autorizados?',
        a: 'Sí. Puedes definir reglas de aprobación con PIN del dueño si un descuento supera un porcentaje o si se intenta anular una venta o devolución.',
      },
    ],
    ctaLabel: 'Empezar con POS Offline ahora',
  },
  {
    slug: 'facturacion-electronica-dian-factus',
    path: '/facturacion-electronica-dian-factus',
    metaTitle: 'Software de Facturación Electrónica DIAN y Factus API en Colombia | 360PARTES',
    metaDescription:
      'Emite facturas electrónicas válidas ante la DIAN (UBL 2.1 o Factus API), notas crédito y documentos soporte integrados directamente con tu inventario, POS y Portal de Clientes B2B.',
    keywords:
      'facturacion electronica dian colombia, software facturacion dian con inventario, integracion factus api, pos con facturacion electronica colombia, xml cufe dian',
    badge: 'Facturación Legal · DIAN UBL 2.1 & Factus',
    h1: 'Facturación Electrónica DIAN Integrada con tu Inventario y Punto de Venta',
    lead: 'Conecta tu certificado digital .p12 directamente a la DIAN (UBL 2.1) o factura en minutos vía Factus API Colombia. Genera CUFE, PDF y XML automáticamente al cerrar cada venta o cotización.',
    heroImage: '/images/ui-analytics.webp?v=2',
    heroImageAlt: 'Tablero financiero y facturación electrónica DIAN de 360PARTES',
    highlights: [
      {
        title: 'Doble modalidad: Conexión Directa DIAN o Factus API',
        description:
          'Elige emitir directamente con tu propio certificado .p12 o activar Factus API Colombia sin trámites técnicos complejos.',
      },
      {
        title: 'Facturas, Notas Crédito y Documento Soporte',
        description:
          'Cumple con resoluciones de numeración, cálculo de IVA/INC, validaciones de NIT/DV y envío automático de PDF + XML al correo del cliente.',
      },
      {
        title: 'Portal de Clientes B2B incluido',
        description:
          'Tus clientes frecuentes inician sesión en tu subdominio propio para descargar sus facturas PDF/XML DIAN y pagar saldos pendientes solos.',
      },
      {
        title: 'Puente Contable listo para tu contador',
        description:
          'Exporta auxiliares de ventas, compras, impuestos y retenciones listos para importar en Siigo, Alegra, World Office o Helisa.',
      },
    ],
    useCases: [
      'Comercios y distribuidoras obligadas a facturar electrónicamente en Colombia',
      'Empresas B2B que necesitan entregar PDF y XML DIAN sin trabajo manual',
      'Negocios con contador externo que requieren acceso seguro de solo lectura y exportación contable',
    ],
    comparisonRows: [
      {
        feature: 'Facturación + Inventario + POS en un solo lugar',
        us: 'Integración nativa en tiempo real sin doble digitación',
        legacy: 'Facturador separado que toca cuadrar a mano con el stock',
      },
      {
        feature: 'Descarga de XML/PDF para clientes',
        us: 'Correo automático + Portal B2B de autoservicio 24/7',
        legacy: 'Reenvío manual por WhatsApp o correo uno por uno',
      },
      {
        feature: 'Soporte para tu contador',
        us: 'Rol Contador dedicado y Puente Contable exportable',
        legacy: 'Compartir contraseñas de administrador o enviar Excel sueltos',
      },
    ],
    faqs: [
      {
        q: '¿Puedo usar 360PARTES si ya facturo con Factus o con certificado propio DIAN?',
        a: 'Sí. El módulo fiscal soporta ambos esquemas (Factus API Colombia y Conexión Directa UBL 2.1 con certificado .p12) configurables desde el panel de Ajustes.',
      },
      {
        q: '¿Mis clientes pueden consultar sus facturas y saldos sin llamarme?',
        a: 'Sí, en el Plan Empresarial dispones del Portal de Clientes B2B (<tunegocio>.360partes.cloud/mi-cuenta) con acceso seguro por código OTP al correo.',
      },
    ],
    ctaLabel: 'Activar facturación electrónica DIAN',
  },
  {
    slug: 'software-repuestos-ferreterias',
    path: '/software-repuestos-ferreterias',
    metaTitle: 'Software para Almacenes de Repuestos, Autopartes y Ferreterías | 360PARTES',
    metaDescription:
      'ERP especializado para almacenes de repuestos de carros y motos, ferreterías, talleres y depósitos. Búsqueda por referencia OEM, compatibilidades, cotizaciones Kanban, garantías y multi-bodega.',
    keywords:
      'software para almacen de repuestos, sistema inventario autopartes colombia, software ferreterias multi sede, programa para talleres y repuestos, cotizaciones y ordenes kanban',
    badge: 'Autopartes · Motos · Ferreterías · Talleres',
    h1: 'Software ERP Especializado para Almacenes de Repuestos y Ferreterías',
    lead: 'Encuentra cualquier referencia OEM o marca en milisegundos, controla varias bodegas, gestiona cotizaciones y garantías en tablero Kanban y convierte cada orden en factura POS en un solo clic.',
    heroImage: '/images/ui-kanban.webp?v=2',
    heroImageAlt: 'Tablero Kanban de cotizaciones, órdenes de servicio y garantías en 360PARTES',
    highlights: [
      {
        title: 'Búsqueda ultrarrápida por SKU, OEM, marca y categoría',
        description:
          'Atiende en mostrador sin hacer esperar al mecánico: localiza el repuesto exacto y verifica si hay stock en otra sucursal al instante.',
      },
      {
        title: 'Cotizaciones, órdenes, remisiones y garantías Kanban',
        description:
          'Personaliza las etapas de tu flujo comercial (Borrador → Aprobada → Alistamiento → Facturada) y notifica avances por WhatsApp.',
      },
      {
        title: 'Listas de precios para mostrador, mecánicos y mayoristas',
        description:
          'Aplica descuentos diferenciados según el perfil del comprador manteniendo control estricto sobre tu margen mínimo por lote.',
      },
      {
        title: 'Constructor Visual BI y Copiloto IA Operativo',
        description:
          'Descubre qué marcas dejan mayor utilidad real, qué repuestos llevan 60 días estancados y qué referencias debes reponer esta semana.',
      },
    ],
    useCases: [
      'Almacenes de repuestos para motos y vehículos livianos/pesados',
      'Ferreterías industriales, depósitos eléctricos y lubricentros',
      'Talleres de servicio técnico y distribuidoras regionales de partes',
    ],
    comparisonRows: [
      {
        feature: 'Cotizaciones, órdenes y garantías',
        us: 'Tablero Kanban personalizable convertible a venta en 1 clic',
        legacy: 'Cotizaciones en Word/Excel que se pierden o no descuentan stock',
      },
      {
        feature: 'Búsqueda de stock en otras sucursales',
        us: 'Disponibilidad global + Mapa de Sedes ordenado por cercanía',
        legacy: 'Llamar por teléfono a cada bodega para preguntar si hay existencias',
      },
      {
        feature: 'Personalización de marca y campos',
        us: 'Subdominio propio, colores, campos personalizados y 30+ presets',
        legacy: 'Interfaz genérica imposible de adaptar a tu negocio',
      },
    ],
    faqs: [
      {
        q: '¿Sirve solo para repuestos o también para ferreterías y otros comercios?',
        a: 'Aunque nació optimizado para la alta complejidad de repuestos y ferreterías, 360PARTES incluye perfiles de industria y terminología personalizable para cualquier comercio retail o distribuidora.',
      },
      {
        q: '¿Puedo controlar créditos a talleres o clientes frecuentes?',
        a: 'Sí. Incluye módulo completo de cartera (cuentas por cobrar y por pagar), abonos parciales, historial por cliente y alertas de saldos vencidos.',
      },
    ],
    ctaLabel: 'Probar 360PARTES en mi almacén',
  },
];

export const SEO_SOLUTIONS_BY_SLUG: Record<string, SeoSolutionSpec> = Object.fromEntries(
  SEO_SOLUTIONS.map((item) => [item.slug, item])
);
