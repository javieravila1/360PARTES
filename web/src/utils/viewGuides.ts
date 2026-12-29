import type { QuickGuideStep } from '../components/ModuleQuickGuide';

export interface ViewGuideConfig {
  moduleKey: string;
  title: string;
  subtitle: string;
  firstVisitTitle: string;
  firstVisitMessage: string;
  aiPrompt: string;
  steps: QuickGuideStep[];
}

/**
 * Rutas dentro de Layout que ya renderizan <ModuleQuickGuide /> en su propio encabezado.
 * Layout auto-inyecta la guía en TODAS las demás rutas para cubrir el 100% del sistema sin duplicar.
 */
export const INLINE_GUIDE_BUSINESS_SLUGS = new Set<string>([
  'reportes-bi',
  'cotizaciones',
  'pagos-online',
  'facturacion-dian',
  'contabilidad',
  'roles-permisos',
  'configuracion',
]);

/**
 * Catálogo completo de guías en lenguaje simple (tarjeta Clash de primera visita + 3 pasos + Copiloto IA)
 * para TODAS las vistas de negocio (/b/:businessId/<slug>).
 */
export const BUSINESS_VIEW_GUIDES: Record<string, ViewGuideConfig> = {
  principal: {
    moduleKey: 'view_principal',
    title: '¿Cómo usar tu pantalla de Inicio en 3 pasos?',
    subtitle: 'Tu panel rápido para ver cómo va el negocio hoy y saltar a cualquier tarea en 1 clic.',
    firstVisitTitle: '¡Bienvenido a tu Centro de Operación!',
    firstVisitMessage:
      'Desde aquí ves el pulso diario de tu sede: ventas del mes, alertas de stock bajo y accesos rápidos. Si estás empezando, sigue la tarjeta "Pon tu negocio en marcha" y quedarás listo en minutos.',
    aiPrompt:
      'Soy nuevo en la pantalla de Inicio de 360PARTES. Explícame en 3 pasos cortos qué debo revisar cada mañana aquí para controlar mi negocio.',
    steps: [
      {
        title: 'Revisa alertas y ventas del mes',
        detail: 'Mira de un vistazo cuánto llevas vendido, tu utilidad y qué productos están por agotarse.',
      },
      {
        title: 'Usa los accesos rápidos',
        detail: 'Entra directo al Punto de Venta, Inventario, Compras o Analítica sin buscar en menús.',
      },
      {
        title: 'Completa tus primeros pasos',
        detail: 'Si es tu cuenta nueva, sigue los 5 pasos del checklist hasta llegar al 100%.',
      },
    ],
  },
  analitica: {
    moduleKey: 'view_analitica',
    title: '¿Cómo leer Analítica BI y Finanzas en 3 pasos?',
    subtitle: 'Entiende cuánto vendes, cuánto ganas realmente después de gastos y qué productos rinden más.',
    firstVisitTitle: '¡Bienvenido a Analítica BI!',
    firstVisitMessage:
      'Aquí ves el dinero real de tu negocio con gráficas claras: ingresos, costo de mercancía, gastos y utilidad neta. Puedes filtrar por hoy, semana, mes o rango personalizado.',
    aiPrompt:
      'Explícame en palabras muy simples cómo interpretar las gráficas de Analítica BI para saber si mi negocio está dejando buena ganancia este mes.',
    steps: [
      {
        title: 'Elige el período de tiempo',
        detail: 'Arriba selecciona Hoy, Esta Semana, Este Mes o fechas exactas para comparar resultados.',
      },
      {
        title: 'Compara ventas vs. utilidad neta',
        detail: 'No mires solo lo vendido: revisa la utilidad después de descontar costos y gastos.',
      },
      {
        title: 'Detecta productos estrella y alertas',
        detail: 'Identifica qué se vende más y qué referencias tienen stock bajo o margen crítico.',
      },
    ],
  },
  'punto-de-venta': {
    moduleKey: 'view_pos',
    title: '¿Cómo hacer una venta rápida en el POS en 3 pasos?',
    subtitle: 'Busca o escanea productos, elige cómo paga el cliente y genera el ticket en segundos.',
    firstVisitTitle: '¡Bienvenido al Punto de Venta (POS)!',
    firstVisitMessage:
      'Esta es tu caja registradora inteligente: busca productos por nombre, SKU o lector de código de barras, agrega al carrito, selecciona Efectivo/Nequi/Tarjeta o Crédito y cobra. ¡Incluso funciona sin internet!',
    aiPrompt:
      'Explícame en 3 pasos muy simples cómo registrar una venta en el Punto de Venta, aplicar un descuento y entregar el recibo.',
    steps: [
      {
        title: 'Agrega productos al carrito',
        detail: 'Escríbelos en el buscador o pasa el código de barras; ajusta cantidad o precio si aplica.',
      },
      {
        title: 'Elige cliente y medio de pago',
        detail: 'Selecciona Efectivo, Transferencia, Nequi, Tarjeta o Venta a Crédito (si el cliente paga después).',
      },
      {
        title: 'Confirma e imprime o envía por WhatsApp',
        detail: 'Al cobrar se descuenta el inventario automáticamente y puedes imprimir el ticket o mandarlo por WhatsApp.',
      },
    ],
  },
  inventario: {
    moduleKey: 'view_inventario',
    title: '¿Cómo controlar tu Inventario en 3 pasos?',
    subtitle: 'Crea productos, carga stock con costo/precio, importa desde Excel y controla agotados.',
    firstVisitTitle: '¡Bienvenido a tu Inventario!',
    firstVisitMessage:
      'Aquí administras todo tu catálogo: puedes crear productos uno a uno con "+ Nuevo Producto", subir cientos de golpe con "Importar Excel" y sumar mercancía nueva con el botón "+ Stock".',
    aiPrompt:
      'Soy nuevo en Inventario. Explícame en 3 pasos simples cómo crear mi primer producto, cargar stock por lotes y evitar que se me agote mercancía.',
    steps: [
      {
        title: 'Crea o importa tu catálogo',
        detail: 'Usa "+ Nuevo Producto" para agregar uno a mano o "Importar Excel" para cargar toda tu lista rápido.',
      },
      {
        title: 'Suma entradas con "+ Stock"',
        detail: 'Cada vez que llegue mercancía nueva, usa "+ Stock" para registrar costo, lote y cantidad.',
      },
      {
        title: 'Vigila stock bajo y etiquetas',
        detail: 'Usa los filtros "Stock bajo" y "Agotados" para saber qué pedir e imprime códigos de barras si necesitas.',
      },
    ],
  },
  disponibilidad: {
    moduleKey: 'view_disponibilidad',
    title: '¿Cómo usar Disponibilidad Global en 3 pasos?',
    subtitle: 'Consulta en tiempo real cuántas unidades hay de un producto en TODAS tus sedes o bodegas.',
    firstVisitTitle: '¡Consulta de Stock en Todas tus Sedes!',
    firstVisitMessage:
      'Si un cliente pide un repuesto o producto y no está en tu tienda actual, búscalo aquí para ver al instante en cuál otra sede sí hay unidades disponibles y a qué precio.',
    aiPrompt:
      'Explícame cómo aprovechar Disponibilidad Global para no perder ventas cuando un producto se agota en una sede pero existe en otra.',
    steps: [
      {
        title: 'Busca por nombre, código o marca',
        detail: 'Escribe el producto en el buscador central para ver su existencia consolidada.',
      },
      {
        title: 'Filtra por sede o "Solo con stock"',
        detail: 'Activa "Solo en stock" para encontrar de inmediato qué bodega puede despachar.',
      },
      {
        title: 'Coordina traslados o ventas',
        detail: 'Indícale al cliente en qué sucursal recogerlo o solicita traslado interno entre sedes.',
      },
    ],
  },
  categorias: {
    moduleKey: 'view_categorias',
    title: '¿Cómo organizar tus Categorías en 3 pasos?',
    subtitle: 'Agrupa tus productos (ej. Frenos, Lubricantes, Herramientas) para vender y analizar mucho más rápido.',
    firstVisitTitle: 'Organiza tu Catálogo por Categorías',
    firstVisitMessage:
      'Las categorías mantienen tu inventario ordenado y te permiten ver en los reportes qué familia de productos te deja más dinero.',
    aiPrompt:
      '¿Qué categorías me recomiendas crear para organizar bien mi inventario desde el inicio?',
    steps: [
      {
        title: 'Crea tus familias principales',
        detail: 'Pulsa "+ Nueva Categoría" y pon nombres claros que tu equipo reconozca al instante.',
      },
      {
        title: 'Asígnalas a tus productos',
        detail: 'Al crear o editar un producto, elige su categoría para poder filtrarlo en el POS.',
      },
      {
        title: 'Analiza ventas por categoría',
        detail: 'En Analítica BI y Constructor BI verás qué categoría vende más y cuál tiene mejor margen.',
      },
    ],
  },
  marcas: {
    moduleKey: 'view_marcas',
    title: '¿Cómo gestionar tus Marcas en 3 pasos?',
    subtitle: 'Registra las marcas y fabricantes que comercializas para filtrar inventario y comparar rentabilidad.',
    firstVisitTitle: 'Directorio de Marcas de tu Negocio',
    firstVisitMessage:
      'Crear tus marcas te ayuda a buscar repuestos o artículos al instante cuando un cliente pregunta por un fabricante específico.',
    aiPrompt:
      'Explícame en 3 pasos cómo usar las Marcas en 360PARTES para agilizar las ventas y compras.',
    steps: [
      {
        title: 'Registra las marcas que vendes',
        detail: 'Haz clic en "+ Nueva Marca" y agrega los fabricantes principales de tu catálogo.',
      },
      {
        title: 'Vincúlalas en Inventario',
        detail: 'Selecciona la marca en cada producto para buscarla rápidamente en mostrador.',
      },
      {
        title: 'Compara rotación por marca',
        detail: 'Usa tus reportes BI para descubrir qué marcas rotan más rápido y cuáles se estancan.',
      },
    ],
  },
  compras: {
    moduleKey: 'view_compras',
    title: '¿Cómo llevar Compras, Caja y Gastos en 3 pasos?',
    subtitle: 'Registra facturas de proveedores, abre/cierra tu caja diaria y anota gastos para ver utilidad real.',
    firstVisitTitle: '¡Bienvenido a Compras, Caja y Gastos!',
    firstVisitMessage:
      'Aquí controlas todo el dinero que entra a tu caja y todo lo que sale: compras de mercancía a proveedores, gastos del local (arriendo, luz, nómina) y cuentas por pagar o cobrar.',
    aiPrompt:
      'Explícame en 3 pasos simples cómo abrir caja, registrar una compra a proveedor y anotar un gasto del día.',
    steps: [
      {
        title: 'Abre y cierra tu sesión de caja',
        detail: 'Al iniciar el turno abre caja con tu base inicial y al terminar cuadra el efectivo real.',
      },
      {
        title: 'Registra compras a proveedores',
        detail: 'Ingresa facturas de compra para actualizar el inventario y llevar control de deudas a proveedores.',
      },
      {
        title: 'Anota tus gastos operativos',
        detail: 'Registra servicios, arriendo o fletes para que el sistema calcule tu ganancia neta real.',
      },
    ],
  },
  proveedores: {
    moduleKey: 'view_proveedores',
    title: '¿Cómo administrar tus Proveedores en 3 pasos?',
    subtitle: 'Guarda contactos, NIT, teléfonos y historial de compras/saldos pendientes de tus proveedores.',
    firstVisitTitle: 'Tu Directorio de Proveedores',
    firstVisitMessage:
      'Mantén aquí todos tus proveedores con su WhatsApp, correo y datos fiscales para registrar compras más rápido y controlar cuánto les debes.',
    aiPrompt:
      'Explícame cómo registrar mis proveedores y llevar el control de las facturas que les debo.',
    steps: [
      {
        title: 'Registra cada proveedor',
        detail: 'Pulsa "+ Nuevo Proveedor" y guarda nombre, NIT/documento, teléfono y correo.',
      },
      {
        title: 'Asócialos en tus compras',
        detail: 'Cuando registres una compra de mercancía, selecciona el proveedor para guardar su historial.',
      },
      {
        title: 'Controla cuentas por pagar',
        detail: 'Consulta facturas a crédito con proveedores y registra abonos sin perder un solo pago.',
      },
    ],
  },
  clientes: {
    moduleKey: 'view_clientes',
    title: '¿Cómo gestionar Clientes y Cartera en 3 pasos?',
    subtitle: 'Guarda tu base de clientes, asigna tarifas mayoristas/VIP, puntos de lealtad y controla cartera.',
    firstVisitTitle: '¡Bienvenido a tu Directorio de Clientes!',
    firstVisitMessage:
      'Aquí guardas tus compradores frecuentes con su teléfono y correo, ves cuánto te han comprado, qué saldo te deben a crédito y les puedes asignar lista de precios especial.',
    aiPrompt:
      'Explícame en 3 pasos cómo registrar un cliente, asignarle cupo de crédito o precio mayorista y cobrarle cartera.',
    steps: [
      {
        title: 'Registra tus clientes frecuentes',
        detail: 'Guarda nombre, cédula/NIT, WhatsApp y correo (útil para facturas electrónicas y recordatorios).',
      },
      {
        title: 'Asigna cupo o tarifa especial',
        detail: 'Si tienes clientes mayoristas o talleres, asígnales su lista de precios o límite de crédito.',
      },
      {
        title: 'Haz seguimiento de cartera y puntos',
        detail: 'Revisa deudas pendientes, registra abonos y consulta puntos de fidelización acumulados.',
      },
    ],
  },
  devoluciones: {
    moduleKey: 'view_devoluciones',
    title: '¿Cómo procesar una Devolución en 3 pasos?',
    subtitle: 'Revierte una venta parcial o total de forma segura devolviendo automáticamente el stock.',
    firstVisitTitle: 'Control de Devoluciones y Garantías',
    firstVisitMessage:
      'Cuando un cliente devuelva un artículo, regístralo aquí en lugar de borrar ventas a mano: el sistema devuelve las unidades al inventario, ajusta tu caja y deja trazabilidad completa.',
    aiPrompt:
      'Explícame paso a paso cómo registrar una devolución parcial o total de una venta sin descuadrar mi inventario ni mi caja.',
    steps: [
      {
        title: 'Busca la venta original',
        detail: 'Encuentra la factura o recibo por número, cliente o fecha.',
      },
      {
        title: 'Selecciona qué productos regresan',
        detail: 'Indica la cantidad devuelta, el motivo y si la mercancía vuelve a quedar disponible en stock.',
      },
      {
        title: 'Confirma el reembolso',
        detail: 'El sistema ajusta automáticamente el inventario, la caja y deja constancia en auditoría.',
      },
    ],
  },
  'mapa-sedes': {
    moduleKey: 'view_mapa_sedes',
    title: '¿Cómo usar el Mapa de Sedes en 3 pasos?',
    subtitle: 'Visualiza todas tus sucursales en el mapa y ubica dónde está el stock más cercano al cliente.',
    firstVisitTitle: '¡Mapa Interactivo de tus Sedes!',
    firstVisitMessage:
      'Aquí ves todas tus tiendas y bodegas geolocalizadas. Es ideal para encontrar en segundos la sucursal más cercana que tiene un producto disponible.',
    aiPrompt:
      'Explícame cómo ubicar mis sedes en el mapa y consultar stock cercano.',
    steps: [
      {
        title: 'Ubica cada sede en el mapa',
        detail: 'Configura la dirección y coordenadas de cada tienda desde Configuración → Ubicación de Sede.',
      },
      {
        title: 'Explora cobertura y stock',
        detail: 'Haz clic en cualquier pin del mapa para ver resumen e inventario de esa sucursal.',
      },
      {
        title: 'Atiende pedidos más rápido',
        detail: 'Despacha desde la bodega más cercana a tu cliente para ahorrar tiempos y fletes.',
      },
    ],
  },
  'mi-plan': {
    moduleKey: 'view_mi_plan',
    title: '¿Cómo personalizar tu Marca y revisar tu Plan en 3 pasos?',
    subtitle: 'Sube tu logo, elige tus colores, tipografía, iconos del menú y consulta el estado de tu suscripción.',
    firstVisitTitle: '¡Haz que 360PARTES luzca 100% con tu Marca!',
    firstVisitMessage:
      'Aquí puedes subir tu logo, escoger tus colores corporativos, cambiar el estilo de iconos del menú, personalizar tu pantalla de inicio de sesión y revisar los límites de tu plan.',
    aiPrompt:
      'Explícame en 3 pasos cómo subir mi logo, cambiar los colores de mi sistema y personalizar la pantalla de login para mi negocio.',
    steps: [
      {
        title: 'Sube tu logo y nombre comercial',
        detail: 'En la pestaña de Apariencia carga tu logotipo y el nombre que verán tus empleados y clientes.',
      },
      {
        title: 'Elige colores, letra e iconos',
        detail: 'Prueba las paletas listas, elige tema claro/oscuro y ajusta el estilo de iconos del menú.',
      },
      {
        title: 'Revisa tu plan y renovación',
        detail: 'Consulta cuántas sedes y empleados incluye tu suscripción y su fecha de vigencia.',
      },
    ],
  },
  sesiones: {
    moduleKey: 'view_sesiones',
    title: '¿Cómo proteger tus Sesiones y Dispositivos en 3 pasos?',
    subtitle: 'Revisa en qué celulares o computadores está abierta tu cuenta y cierra accesos desconocidos en 1 clic.',
    firstVisitTitle: 'Control de Dispositivos Conectados',
    firstVisitMessage:
      'Si alguna vez iniciaste sesión en otro computador o un celular se extravió, aquí ves todas las sesiones activas y puedes cerrarlas de forma remota al instante.',
    aiPrompt:
      'Explícame cómo revisar mis sesiones activas y cerrar dispositivos que ya no uso.',
    steps: [
      {
        title: 'Revisa dispositivos activos',
        detail: 'Verifica navegador, plataforma (Web/Móvil/PC) y última actividad de cada sesión.',
      },
      {
        title: 'Cierra sesiones sospechosas',
        detail: 'Usa el botón de revocar en cualquier equipo que no reconozcas.',
      },
      {
        title: 'Cierra todas si cambias de clave',
        detail: 'Si actualizas tu contraseña, cierra sesiones anteriores para máxima seguridad.',
      },
    ],
  },
};

/**
 * Guías para vistas independientes fuera de Layout (/businesses, /businesses/new, /availability, /my-system).
 */
export const STANDALONE_VIEW_GUIDES: Record<string, ViewGuideConfig> = {
  businesses_select: {
    moduleKey: 'view_businesses_select',
    title: '¿Cómo administrar tus Sedes / Negocios en 3 pasos?',
    subtitle: 'Elige la sede donde vas a trabajar hoy, crea nuevas sucursales o consulta el informe consolidado.',
    firstVisitTitle: '¡Bienvenido! Elige tu Sede para Empezar',
    firstVisitMessage:
      'Aquí aparecen todas las tiendas o bodegas de tu empresa. Haz clic en cualquiera para entrar a vender y controlar su inventario, o pulsa "+ Nuevo Negocio" para abrir otra sucursal.',
    aiPrompt:
      'Explícame cómo funcionan las múltiples sedes en 360PARTES y cómo ver el informe consolidado de todas juntas.',
    steps: [
      {
        title: 'Entra a una sede en 1 clic',
        detail: 'Haz clic sobre la tarjeta de tu negocio para abrir su Punto de Venta e Inventario.',
      },
      {
        title: 'Crea nuevas sucursales cuando crezcas',
        detail: 'Pulsa "+ Nuevo" para agregar otra tienda o bodega con inventario propio.',
      },
      {
        title: 'Consulta el Informe General',
        detail: 'Usa el botón "Informe General" arriba para consolidar ventas y stock de todas tus sedes.',
      },
    ],
  },
  business_create: {
    moduleKey: 'view_business_create',
    title: '¿Cómo crear una nueva sede en 3 pasos?',
    subtitle: 'Solo necesitas el nombre y la moneda para empezar; el resto lo puedes ajustar después.',
    firstVisitTitle: 'Abre una Nueva Sucursal o Bodega',
    firstVisitMessage:
      'No te preocupes por llenar todo perfecto ahora: pon el nombre de tu sede (ej. "Sede Norte" o "Bodega Principal"), elige la moneda y en segundos estará lista para operar.',
    aiPrompt:
      '¿Qué datos son indispensables para crear una nueva sede y qué puedo configurar después?',
    steps: [
      {
        title: 'Escribe el nombre de la sede',
        detail: 'Usa un nombre fácil de distinguir si planeas tener varias tiendas o bodegas.',
      },
      {
        title: 'Elige la moneda principal',
        detail: 'Selecciona COP, USD u otra moneda para sus ventas, precios y reportes.',
      },
      {
        title: 'Guarda y empieza a operar',
        detail: 'Al crearla entrarás directamente a su panel para cargar productos o vender.',
      },
    ],
  },
};

/**
 * Guías para TODAS las pestañas del Panel SuperAdmin (excepto ROLES que ya la tiene inline en SuperAdminRolesPanel).
 */
export const SUPERADMIN_TAB_GUIDES: Record<string, ViewGuideConfig> = {
  HOME: {
    moduleKey: 'sa_tab_home',
    title: '¿Cómo operar la Torre de Control SuperAdmin en 3 pasos?',
    subtitle: 'Supervisa tus dueños contratados, crea cuentas nuevas y monitorea salud y auditoría global.',
    firstVisitTitle: '¡Bienvenido al Panel SuperAdmin!',
    firstVisitMessage:
      'Desde esta consola administras toda tu plataforma SaaS: clientes (Dueños), planes y precios, roles globales de permisos, pagos en línea, DIAN y seguridad.',
    aiPrompt:
      'Explícame en 3 pasos cuál es la rutina recomendada como SuperAdmin para gestionar clientes, planes y salud del sistema.',
    steps: [
      {
        title: 'Revisa métricas y actividad reciente',
        detail: 'Verifica de un vistazo cuántos dueños, sedes, ventas y alertas activas hay hoy.',
      },
      {
        title: 'Crea o gestiona Dueños y Roles',
        detail: 'Usa "Dueños y Tenants" para activar clientes y "Roles y Permisos" para asignarles perfiles.',
      },
      {
        title: 'Controla planes, pagos y auditoría',
        detail: 'Desde el menú izquierdo revisas suscripciones, pasarelas, facturación DIAN y trazabilidad.',
      },
    ],
  },
  OWNERS: {
    moduleKey: 'sa_tab_owners',
    title: '¿Cómo administrar Dueños y Tenants en 3 pasos?',
    subtitle: 'Crea clientes nuevos, personaliza su marca/subdominio, activa módulos o controla su vigencia.',
    firstVisitTitle: 'Gestión de Dueños (Clientes SaaS)',
    firstVisitMessage:
      'Cada tarjeta o fila es una empresa cliente aislada con sus propias sedes, usuarios y base de datos protegida por RLS. Desde aquí puedes crear, editar, suspender o entrar a configurar cada dueño.',
    aiPrompt:
      'Explícame en 3 pasos cómo registrar un nuevo dueño, asignarle un plan y personalizar qué módulos tiene habilitados.',
    steps: [
      {
        title: 'Registra o busca un dueño',
        detail: 'Usa "+ Registrar Dueño" para crear una cuenta manual con contraseña temporal automática.',
      },
      {
        title: 'Configura plan, marca y módulos',
        detail: 'Abre un dueño para definir su subdominio, límite de sedes/empleados y módulos activos.',
      },
      {
        title: 'Controla vencimientos y estado',
        detail: 'Activa, renueva o suspende el acceso si una suscripción está vencida.',
      },
    ],
  },
  BUSINESSES: {
    moduleKey: 'sa_tab_businesses',
    title: '¿Cómo inspeccionar Negocios y Sedes Globales en 3 pasos?',
    subtitle: 'Ve todas las sucursales creadas por tus clientes, su stock total y entra a operarlas si necesitas dar soporte.',
    firstVisitTitle: 'Directorio Global de Sedes',
    firstVisitMessage:
      'Aquí ves cada tienda o bodega de todos tus dueños en un solo listado. Puedes filtrar por dueño y entrar directamente a cualquier sede para dar soporte técnico.',
    aiPrompt:
      'Explícame cómo buscar una sede de un cliente y entrar a darle soporte sin alterar a otros dueños.',
    steps: [
      {
        title: 'Filtra por dueño o nombre',
        detail: 'Encuentra rápidamente la sucursal específica de cualquier cliente.',
      },
      {
        title: 'Revisa productos y stock',
        detail: 'Verifica si la sede ya cargó catálogo y está operando activamente.',
      },
      {
        title: 'Entra en modo soporte',
        detail: 'Haz clic en la sede para inspeccionar su panel operativo al instante.',
      },
    ],
  },
  PLANS: {
    moduleKey: 'sa_tab_plans',
    title: '¿Cómo administrar Planes SaaS y Precios en 3 pasos?',
    subtitle: 'Define tus planes comerciales (Emprendedor, Pro, Empresarial), límites y módulos incluidos.',
    firstVisitTitle: 'Catálogo de Planes y Licencias',
    firstVisitMessage:
      'Los planes que configures aquí controlan qué aparece en tu página de registro/precios, cuánto cuesta cada suscripción y qué límites de sedes y empleados aplica automáticamente a cada dueño.',
    aiPrompt:
      'Explícame cómo crear o modificar un plan SaaS y aplicarlo a un dueño existente.',
    steps: [
      {
        title: 'Crea o edita tus planes',
        detail: 'Define precio mensual, máximo de sedes, empleados, IA y módulos incluidos.',
      },
      {
        title: 'Asigna planes a dueños',
        detail: 'Aplica un plan a cualquier cliente con días de vigencia y días de gracia.',
      },
      {
        title: 'Sincroniza con tu landing',
        detail: 'Los precios y beneficios actualizados se reflejan en el flujo de autoservicio.',
      },
    ],
  },
  SESSIONS: {
    moduleKey: 'sa_tab_sessions',
    title: '¿Cómo monitorear Sesiones Globales en 3 pasos?',
    subtitle: 'Audita dispositivos conectados en toda la plataforma y revoca sesiones ante cualquier incidente.',
    firstVisitTitle: 'Sesiones y Dispositivos Activos',
    firstVisitMessage:
      'Aquí puedes ver quién está conectado ahora mismo en Web, App Desktop o Móvil, filtrar por dueño y cerrar sesiones remotamente si un usuario reporta un problema de seguridad.',
    aiPrompt:
      'Explícame cómo revocar sesiones sospechosas desde el panel SuperAdmin.',
    steps: [
      {
        title: 'Filtra por dueño o usuario',
        detail: 'Ubica rápidamente las sesiones activas de una empresa o persona.',
      },
      {
        title: 'Revisa IP y plataforma',
        detail: 'Comprueba desde qué dispositivo y cuándo fue la última actividad.',
      },
      {
        title: 'Revoca con 1 clic',
        detail: 'Cierra una sesión específica o todas las de un usuario en caso de emergencia.',
      },
    ],
  },
  AUDIT: {
    moduleKey: 'sa_tab_audit',
    title: '¿Cómo investigar eventos en Auditoría en 3 pasos?',
    subtitle: 'Consulta el historial inmutable de inicios de sesión, creaciones, ediciones, anulaciones y errores.',
    firstVisitTitle: 'Auditoría y Trazabilidad Completa',
    firstVisitMessage:
      'Cada acción importante queda registrada con usuario, fecha, sede y detalle. Úsalo para resolver reclamos, revisar quién anuló una venta o detectar errores técnicos.',
    aiPrompt:
      'Explícame cómo filtrar la auditoría para saber quién modificó o eliminó un registro en una sede.',
    steps: [
      {
        title: 'Filtra por dueño, sede o acción',
        detail: 'Reduce el listado a logins, creaciones, ediciones o eliminaciones específicas.',
      },
      {
        title: 'Inspecciona el detalle del evento',
        detail: 'Revisa exactamente qué usuario realizó el cambio y en qué fecha/hora.',
      },
      {
        title: 'Revisa errores del sistema',
        detail: 'Verifica si existen fallos recientes y márcalos como resueltos al corregirlos.',
      },
    ],
  },
  PAYMENTS: {
    moduleKey: 'sa_tab_payments',
    title: '¿Cómo supervisar Pagos y Pasarelas Globales en 3 pasos?',
    subtitle: 'Monitorea pasarelas conectadas, links de pago generados y cobros aprobados en la plataforma.',
    firstVisitTitle: 'Centro Fintech y Pagos Online',
    firstVisitMessage:
      'Desde aquí supervisas qué clientes tienen pasarelas activas (Wompi, Mercado Pago, Stripe, Bre-B) y el estado de las transacciones online.',
    aiPrompt:
      'Explícame cómo verificar las pasarelas de pago y transacciones aprobadas desde SuperAdmin.',
    steps: [
      {
        title: 'Revisa pasarelas activas',
        detail: 'Confirma qué sedes tienen llaves en modo pruebas (Sandbox) o Producción.',
      },
      {
        title: 'Audita links y transacciones',
        detail: 'Consulta montos cobrados, estados aprobados y posibles rechazos.',
      },
      {
        title: 'Acompaña a tus clientes',
        detail: 'Detecta rápidamente si falta configurar webhook o secreto de integridad.',
      },
    ],
  },
  FISCAL: {
    moduleKey: 'sa_tab_fiscal',
    title: '¿Cómo gestionar Facturación Electrónica Global en 3 pasos?',
    subtitle: 'Conecta DIAN Directo o Factus para cualquier sede, carga resoluciones y prueba la conexión.',
    firstVisitTitle: 'Consola Global de Facturación DIAN / Factus',
    firstVisitMessage:
      'Aquí configuras certificados, credenciales Factus y resoluciones de numeración para tus clientes — incluso en lote para varias sedes a la vez.',
    aiPrompt:
      'Explícame en 3 pasos cómo conectar Factus o DIAN a la sede de un cliente y probar que emita correctamente.',
    steps: [
      {
        title: 'Selecciona la sede o grupo de sedes',
        detail: 'Elige el negocio al que le vas a configurar facturación electrónica.',
      },
      {
        title: 'Carga credenciales y resolución',
        detail: 'Ingresa las credenciales de Factus o certificado .p12 DIAN junto con su resolución vigente.',
      },
      {
        title: 'Ejecuta prueba de conexión',
        detail: 'Valida que la sede quede lista para emitir facturas electrónicas con CUFE.',
      },
    ],
  },
  GEO: {
    moduleKey: 'sa_tab_geo',
    title: '¿Cómo administrar Países, Ciudades y Mapa Global en 3 pasos?',
    subtitle: 'Gestiona el catálogo de países, códigos DANE y visualiza todas las sedes geolocalizadas.',
    firstVisitTitle: 'Georreferenciación y Catálogo de Países',
    firstVisitMessage:
      'Los países y monedas que administres aquí alimentan la localización, impuestos por defecto y mapas de todas las cuentas del sistema.',
    aiPrompt:
      'Explícame cómo funciona el catálogo de países y el mapa global de sedes.',
    steps: [
      {
        title: 'Administra países y monedas base',
        detail: 'Verifica país, moneda, IVA por defecto y zona horaria disponibles.',
      },
      {
        title: 'Revisa ciudades y códigos DANE',
        detail: 'Asegura cobertura de municipios para facturación electrónica y direcciones.',
      },
      {
        title: 'Explora el mapa de cobertura',
        detail: 'Visualiza dónde operan las sedes de tus clientes en tiempo real.',
      },
    ],
  },
  AI: {
    moduleKey: 'sa_tab_ai',
    title: '¿Cómo configurar el Motor de IA (Copiloto) en 3 pasos?',
    subtitle: 'Configura la API Key de Groq o modelo nativo para potenciar el Copiloto IA en Web y Móvil.',
    firstVisitTitle: 'Motor de Inteligencia Artificial',
    firstVisitMessage:
      'Aquí defines el modelo y la clave principal que usa el Copiloto IA flotante para diagnosticar márgenes, prever agotados y responder preguntas de tus clientes.',
    aiPrompt:
      'Explícame cómo elegir el mejor modelo de IA para el Copiloto de 360PARTES.',
    steps: [
      {
        title: 'Ingresa o verifica tu API Key',
        detail: 'Pega tu clave de Groq (o configura tu servidor local Ollama/vLLM en el servidor).',
      },
      {
        title: 'Elige el modelo recomendado',
        detail: 'Selecciona Llama 3.3 70B para máximo razonamiento financiero y comercial.',
      },
      {
        title: 'Guarda y prueba en el chat',
        detail: 'Abre el Copiloto IA flotante para verificar respuestas instantáneas.',
      },
    ],
  },
  SETTINGS: {
    moduleKey: 'sa_tab_settings',
    title: '¿Cómo usar la Parametrización Operativa Global en 3 pasos?',
    subtitle: 'Ajusta moneda base, recibos, catálogos, alertas y configuraciones avanzadas de la consola.',
    firstVisitTitle: 'Parametrización Operativa Global',
    firstVisitMessage:
      'Usa el buscador izquierdo para ir directo al ajuste que necesites (IVA, ticket, plantillas WhatsApp, SMTP o webhooks) sin recorrer pestañas una por una.',
    aiPrompt:
      'Explícame qué ajustes globales son más importantes en la Parametrización Operativa.',
    steps: [
      {
        title: 'Busca el ajuste por nombre',
        detail: 'Escribe palabras simples como "IVA", "ticket", "correo" o "WhatsApp" en el menú izquierdo.',
      },
      {
        title: 'Modifica solo lo necesario',
        detail: 'Cada sección tiene valores seguros por defecto para que no tengas que llenar todo.',
      },
      {
        title: 'Guarda cambios',
        detail: 'Pulsa el botón verde "Guardar Cambios" arriba a la derecha al terminar.',
      },
    ],
  },
};

export function getFallbackGuide(pageLabel: string, keySuffix: string): ViewGuideConfig {
  return {
    moduleKey: `view_generic_${keySuffix}`,
    title: `¿Cómo usar ${pageLabel} en 3 pasos?`,
    subtitle: `Guía rápida para empezar a trabajar en ${pageLabel} sin complicaciones.`,
    firstVisitTitle: `¡Bienvenido a ${pageLabel}!`,
    firstVisitMessage: `Aquí gestionas todo lo relacionado con ${pageLabel}. Si tienes alguna duda puntual, pulsa "Ayúdame con IA" y el Copiloto te guiará paso a paso.`,
    aiPrompt: `Soy nuevo en la pantalla "${pageLabel}". Explícame en 3 pasos muy simples cómo usarla correctamente.`,
    steps: [
      {
        title: 'Explora los botones principales',
        detail: 'Arriba encontrarás el botón para crear registros nuevos y los filtros de búsqueda.',
      },
      {
        title: 'Filtra y edita en segundos',
        detail: 'Usa el buscador para ubicar cualquier registro y actualizarlo al instante.',
      },
      {
        title: 'Apóyate en tu Guía o Copiloto IA',
        detail: 'Si algo no está claro, pulsa "? Guía" arriba o "Ayúdame con IA" en cualquier momento.',
      },
    ],
  };
}
