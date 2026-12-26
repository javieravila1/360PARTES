// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get lecturaAcciones => ' · Read + Actions';

  @override
  String get soloConsulta => ' · Read-only';

  @override
  String get vol => ' · Vol.';

  @override
  String get incl => ' incl.';

  @override
  String get clienteLibreNuevo => '-- Walk-in / new customer --';

  @override
  String get montoLibreSinProductoEspecifico =>
      '-- Custom amount / No specific product --';

  @override
  String varAuto(String v0) {
    return '-$v0% auto';
  }

  @override
  String get elSistemaAbriraDirectamenteElAcceso =>
      ', the system will open sign-in directly with this company\'s logo and colors.';

  @override
  String get msg360partesInstaladaComoAppDeEscritorio =>
      '360PARTES installed as Desktop App! Now available on your Desktop and Start Menu.';

  @override
  String get contrasenaPersonalConfiguradaYaPuedesOperar =>
      'Personal password configured! You can now use the system.';

  @override
  String get estasAlDiaNoTienesSaldos =>
      'You are all caught up! No pending balances.';

  @override
  String get graciasPorSuCompra => 'Thank you for your purchase!';

  @override
  String get pagoAprobadoYRegistrado => 'Payment approved & recorded!';

  @override
  String get estaAccionEsIrreversibleYEliminara =>
      '? This action is irreversible and will delete all associated records.';

  @override
  String get perderaAccesoInmediatoALaPlataforma =>
      '? They will immediately lose access to the platform.';

  @override
  String get aQuienDeseasPersonalizarLosPermisos =>
      'Whose permissions do you want to customize?';

  @override
  String get eliminarCategoria => 'Delete category?';

  @override
  String get eliminarCliente => 'Delete customer?';

  @override
  String get eliminarEsteProductoDelInventario =>
      'Delete this product from inventory?';

  @override
  String get eliminarMarca => 'Delete brand?';

  @override
  String get eliminarProveedor => 'Delete supplier?';

  @override
  String get estasSeguroDeEliminar => 'Are you sure you want to delete';

  @override
  String get olvidasteTuContrasena => 'Forgot password?';

  @override
  String get prefieresInstaladorClasicoExe =>
      'Prefer the classic installer (.exe)?';

  @override
  String get queFaltantesPuedoCubrirTrasladandoStock =>
      'Which shortages can I cover by transferring stock from another branch?';

  @override
  String get seguroQueDeseasEliminarA => 'Are you sure you want to delete';

  @override
  String get tienesCuponDeDescuento => 'Have a discount coupon?';

  @override
  String get adicionalmenteElPuntoDeVentaCuenta =>
      '. Additionally, the Point of Sale includes';

  @override
  String get alEntrarPorPrimeraVezEl =>
      '. On first sign-in, the system will prompt them to create their own personal password.';

  @override
  String get seValidaCriptograficamenteYSeAlmacena =>
      '. Cryptographically validated and stored encrypted at rest with Fernet.';

  @override
  String get tusPermisosComoDuenoPermanecenIntactos =>
      '. Your Owner permissions remain intact and no employee can exceed what your plan allows.';

  @override
  String get p12Pfx => '.p12 / .pfx';

  @override
  String varEncargados(String v0) {
    return '· $v0 staff';
  }

  @override
  String get abonado => '· Paid:';

  @override
  String autoXvar(String v0) {
    return '· auto x$v0+';
  }

  @override
  String get catalogoEnTiempoReal => '· Real-time catalog';

  @override
  String get permisos => '· Permissions:';

  @override
  String get prefijo => '· Prefix';

  @override
  String puntoActualVar(String v0) {
    return '· Current point: $v0';
  }

  @override
  String get stock => '· Stock:';

  @override
  String get usos => '· Uses:';

  @override
  String get verDiff => '· View diff';

  @override
  String get actual => '(current)';

  @override
  String factusVar(String v0) {
    return '(Factus #$v0)';
  }

  @override
  String get opcional => '(Optional)';

  @override
  String varVarStockVar(String v0, String v1, String v2) {
    return '$v0 · $v1 (Stock: $v2)';
  }

  @override
  String varAcceso(String v0) {
    return '$v0 · Sign In';
  }

  @override
  String varCloudErp(String v0) {
    return '$v0 · CLOUD ERP';
  }

  @override
  String varConsolaSaasMultiTenantVar(String v0, String v1) {
    return '$v0 · Multi-Tenant SaaS Console · $v1';
  }

  @override
  String varPortalB2b(String v0) {
    return '$v0 · B2B Portal';
  }

  @override
  String varSoftwareComercial(String v0) {
    return '$v0 · Commercial Software';
  }

  @override
  String varVarDesc(String v0, String v1) {
    return '$v0 ($v1% off)';
  }

  @override
  String varVarConElServidor(String v0, String v1) {
    return '$v0 $v1 with the server.';
  }

  @override
  String varVarPorSubirAlServidor(String v0, String v1) {
    return '$v0 $v1 waiting to upload to server.';
  }

  @override
  String varVarSincronizadas(String v0, String v1) {
    return '$v0 synced $v1';
  }

  @override
  String varVarConsultas(String v0, String v1) {
    return '$v0 / $v1 queries';
  }

  @override
  String varVarConsultasEsteMes(String v0, String v1) {
    return '$v0 / $v1 consultas this month';
  }

  @override
  String varUn(String v0) {
    return '$v0 / EA';
  }

  @override
  String varAsociadosVar(String v0, String v1) {
    return 'Linked $v0 ($v1)';
  }

  @override
  String varClientes(String v0) {
    return '$v0 customers';
  }

  @override
  String varConsultasIlimitado(String v0) {
    return '$v0 consultas (Unlimited)';
  }

  @override
  String varConsultasEsteMes(String v0) {
    return '$v0 consultas this month';
  }

  @override
  String varConvertidaEnVentaPosE(String v0) {
    return '$v0 converted to POS sale and inventory deducted.';
  }

  @override
  String varCreadaCorrectamente(String v0) {
    return '$v0 created successfully.';
  }

  @override
  String varCreadoExitosamente(String v0) {
    return '$v0 created successfully';
  }

  @override
  String varDisp(String v0) {
    return '$v0 avail.';
  }

  @override
  String varEnVarDiasRenuevaA(String v0, String v1) {
    return '$v0 in $v1 days. Renew on time to avoid interruptions.';
  }

  @override
  String varEnCola(String v0) {
    return '$v0 queued';
  }

  @override
  String varEnPedido(String v0) {
    return '$v0 in order';
  }

  @override
  String varEsteMes(String v0) {
    return '$v0 this month';
  }

  @override
  String varEtiquetas(String v0) {
    return '$v0 labels';
  }

  @override
  String varEventosRegistrados(String v0) {
    return '$v0 events recorded';
  }

  @override
  String varItemS(String v0) {
    return '$v0 item(s)';
  }

  @override
  String varKbListoParaVerificar(String v0) {
    return '$v0 KB · Ready to verify';
  }

  @override
  String varKm(String v0) {
    return '$v0 km';
  }

  @override
  String varModulos(String v0) {
    return '$v0 modules';
  }

  @override
  String varMovidaAVar(String v0, String v1) {
    return '$v0 moved to \"$v1\".';
  }

  @override
  String varMovimientovarRegistrados(String v0, String v1) {
    return '$v0 movement$v1 recorded';
  }

  @override
  String varNegocioS(String v0) {
    return '$v0 branch(es)';
  }

  @override
  String varNegocios(String v0) {
    return '$v0 branches';
  }

  @override
  String varNegociosRegistrados(String v0) {
    return '$v0 Registered Branches';
  }

  @override
  String varPasarelasVarLinks(String v0, String v1) {
    return '$v0 gateways · $v1 links';
  }

  @override
  String varProductos(String v0) {
    return '$v0 products';
  }

  @override
  String varProductosVar(String v0, String v1) {
    return '$v0 products · $v1';
  }

  @override
  String varProductosDetectados(String v0) {
    return '$v0 products detected';
  }

  @override
  String varProductosListosParaPrevisualizarE(String v0) {
    return '$v0 products ready to preview and import.';
  }

  @override
  String varProveedores(String v0) {
    return '$v0 suppliers';
  }

  @override
  String varProveedoresEnSede(String v0) {
    return '$v0 suppliers in branch';
  }

  @override
  String varPts(String v0) {
    return '$v0 pts';
  }

  @override
  String varPtsDisponiblesVar(String v0, String v1) {
    return '$v0 pts available ($v1)';
  }

  @override
  String varReferenciasVarEnStockCritico(String v0, String v1) {
    return '$v0 items · $v1 in critical stock';
  }

  @override
  String varRefs(String v0) {
    return '$v0 items';
  }

  @override
  String varRegistros(String v0) {
    return '$v0 records';
  }

  @override
  String varSedes(String v0) {
    return '$v0 branches';
  }

  @override
  String varSedesVarDocs(String v0, String v1) {
    return '$v0 branches · $v1 docs';
  }

  @override
  String varSeleccionados(String v0) {
    return '$v0 selected';
  }

  @override
  String varSinLeer(String v0) {
    return '$v0 unread';
  }

  @override
  String varUn2(String v0) {
    return '$v0 ea';
  }

  @override
  String varUnDisp(String v0) {
    return '$v0 EA avail.';
  }

  @override
  String varUnVar(String v0, String v1) {
    return '$v0 ea. × \$$v1';
  }

  @override
  String varUndVarLineas(String v0, String v1) {
    return '$v0 units · $v1 lines';
  }

  @override
  String varUnids(String v0) {
    return '$v0 units';
  }

  @override
  String varVentavarPosEsperandoSubidaAutomatica(String v0, String v1) {
    return '$v0 POS sale$v1 waiting for auto-upload';
  }

  @override
  String varVentas(String v0) {
    return '$v0 sales';
  }

  @override
  String varVentasEnTotal(String v0) {
    return '$v0 total sales';
  }

  @override
  String varVentasPendientesRequierenRevision(String v0) {
    return '$v0 pending sales require review.';
  }

  @override
  String var360partesCloud(String v0) {
    return '$v0.360partes.cloud';
  }

  @override
  String varVarSedesEnMapaVar(String v0, String v1, String v2) {
    return '$v0/$v1 branches on map · $v2 countries';
  }

  @override
  String varLoginOrgVar(String v0, String v1) {
    return '$v0/login?org=$v1';
  }

  @override
  String varCompletado(String v0) {
    return '$v0% complete';
  }

  @override
  String varOff(String v0) {
    return '$v0% OFF';
  }

  @override
  String varScopesVar(String v0, String v1) {
    return '$v0•••••••• · Scopes: $v1';
  }

  @override
  String get minegocioO3001234567 => '@mybusiness or 3001234567';

  @override
  String get gananciasDespuesDeGastosVentasTotales =>
      '* Profit after expenses = Total Sales − Total Expenses';

  @override
  String get participacion => '% Share';

  @override
  String get porcentaje => '% Percentage';

  @override
  String get superaTuTope => '%) exceeds your cap (';

  @override
  String get dejarVacioParaMantener => '•••••••• (leave blank to keep)';

  @override
  String get volverAlInicioDeSesion => '← Back to sign in';

  @override
  String get agregar => '+ Add';

  @override
  String get agregarNegocio => '+ Add branch';

  @override
  String get crear => '+ Create';

  @override
  String get crearCupon => '+ Create Coupon';

  @override
  String get generarApiKey => '+ Generate API Key';

  @override
  String get stock2 => '+ Stock';

  @override
  String varUn3(String v0) {
    return '+$v0 ea.';
  }

  @override
  String varEnOrden(String v0) {
    return '×$v0 in order';
  }

  @override
  String get certificadoActivo => '✓ Active certificate:';

  @override
  String get configurada => '✓ Configured';

  @override
  String get defaultLabel => '✓ Default';

  @override
  String get guardadaCifrada => '✓ Saved encrypted';

  @override
  String get montoFijo => '\$ Fixed Amount';

  @override
  String get msg0Ej45000 => '0 (e.g. \$45,000)';

  @override
  String get msg0DesactivadoEj500000ExigePin =>
      '0 = disabled. e.g. 500000 requires PIN from \$500,000.';

  @override
  String get msg0SinLimiteEj7Exige =>
      '0 = no limit. e.g. 7 requires PIN for sales older than 7 days.';

  @override
  String get msg1UsuarioContadorGratisIncluido =>
      '1 Free Accountant User included';

  @override
  String get msg1CuentaYLimites => '1. Account & Limits';

  @override
  String get msg1DescargarPlantillaExcel => '1. Download Excel Template';

  @override
  String get msg1ModalidadesDeLicenciamientoYFacturacion =>
      '1. Licensing & Billing Models';

  @override
  String get msg1TratamientoYCustodiaDeDatos =>
      '1. Processing & Custody of Personal and Commercial Data';

  @override
  String get msg100SinLimiteEj15Exige =>
      '100 = no limit. e.g. 15 requires PIN for discounts over 15%.';

  @override
  String get msg100AlClientePropietario => '100% to the owning client';

  @override
  String get msg100Offline => '100% Offline';

  @override
  String get msg2Ej4500000 => '2 (e.g. \$45,000.00)';

  @override
  String get msg2DisponibilidadSla995Y =>
      '2. Availability (99.5% SLA) & Automatic Backups';

  @override
  String get msg2FinalidadDelTratamiento => '2. Purpose of Data Processing';

  @override
  String get msg2PersonalizacionVisual => '2. Visual Customization';

  @override
  String get msg2SeleccionarArchivoExcel => '2. Select Excel File';

  @override
  String get msg3DerechosDelTitularHabeasData =>
      '3. Data Subject Rights (Habeas Data)';

  @override
  String get msg3MatrizDeModulos => '3. Module Matrix';

  @override
  String get msg3PropiedadDeLosDatosY => '3. Data Ownership & Portability';

  @override
  String get msg360partesSeguridad => '360PARTES · SECURITY';

  @override
  String get msg360partesEscritorioPwaOffline =>
      '360PARTES Desktop (Offline PWA)';

  @override
  String get msg360partesOfreceDosModalidadesComercialesClaramente =>
      '360PARTES offers two clearly differentiated commercial plans visible in the';

  @override
  String get msg360partesCloud => '360partes.cloud';

  @override
  String get msg4FacturacionElectronicaDianFactusY =>
      '4. DIAN / Factus E-Invoicing & Payment Gateways';

  @override
  String get msg4MatrizDePermisos => '4. Permissions Matrix';

  @override
  String get msg4SeguridadHistorialDeAccesosY =>
      '4. Security, Access History & Data Controller';

  @override
  String get msg5SeguridadAuditoriaYProteccionDe =>
      '5. Security, Audit & Data Protection (Law 1581 of 2012)';

  @override
  String get msg5025MmEstandar => '50 × 25 mm (Standard)';

  @override
  String get msg500VacioIlimitado => '500 (blank = unlimited)';

  @override
  String get abonar => 'Pay';

  @override
  String get abonarACredito => 'Pay Credit';

  @override
  String get abonarDinero => 'Record Payment';

  @override
  String get abono => 'Payment #';

  @override
  String get abonoRegistrado => 'Payment recorded';

  @override
  String get abonosACreditosPayment => 'Credit payments (PAYMENT)';

  @override
  String get abreSinWiFiYSincroniza =>
      'Opens without Wi-Fi and syncs POS sales upon reconnect.';

  @override
  String get abreUnaNuevaSedeCon => 'Open a new branch with';

  @override
  String get abrir => 'Open';

  @override
  String get abrirPanelCompletoDeParametrizacion =>
      'Open full configuration panel';

  @override
  String get abrirPortal => 'Open Portal';

  @override
  String get abrirVistaPreviaDelLogin => 'Open Login preview';

  @override
  String get accesibilidadContrasteYTipografia =>
      'Accessibility, Contrast & Typography';

  @override
  String get accesoATodosMisNegociosActuales =>
      'Access to all my current and future branches';

  @override
  String get accesoVerificadoPorCodigoUnico360partes =>
      'Verified by one-time code · 360PARTES';

  @override
  String get acceso => 'Access:';

  @override
  String get accesosDirectosAConsultaMultiSede =>
      'Quick shortcuts to multi-branch lookup, branch operations, and visual branding.';

  @override
  String accesosPrincipalesParaVenderAnalizarEl(String v0) {
    return 'Quick access to sell, analyze BI performance, control stock, and inspect your $v0.';
  }

  @override
  String get accesosRapidos => 'Quick Shortcuts';

  @override
  String get accion => 'Action';

  @override
  String get acciones => 'Actions';

  @override
  String get accionesGranularesPorRecursoVerCrear =>
      'Granular actions per resource (View, Create, Edit, Delete, Export)';

  @override
  String get accionesHabilitadasRestringidas => 'Enabled / restricted actions';

  @override
  String get accionesPermitidas => 'Allowed Actions';

  @override
  String get aceptaXlsxXlsOCsvMax =>
      'Accepts .xlsx, .xls, or .csv (max 2,000 rows)';

  @override
  String get aceptadas => 'accepted';

  @override
  String get aceroIndustrialBase => 'Industrial Steel (Base)';

  @override
  String get activa => 'Active';

  @override
  String get activaEsteEquipo => 'Active · Este equipo';

  @override
  String get activaMensual => 'Active (Monthly)';

  @override
  String get activaOBloqueaModulosCompletosPara =>
      'Enable or lock full modules for this owner (Web & Mobile):';

  @override
  String get activaODesactivaLosModulosDel =>
      'Enable or disable menu modules visible to this employee profile.';

  @override
  String get activaYLista => 'Active & ready';

  @override
  String get activandoOffline => 'Enabling offline...';

  @override
  String get activarCalculoDeImpuestosEnVentas =>
      'Enable tax calculation on sales and payment links';

  @override
  String get activarCatalogoPublico => 'Enable Public Catalog';

  @override
  String get activarComoTopeMaximoObligatorioPara =>
      'Enable as mandatory maximum cap for all my employees';

  @override
  String get activarMantenimiento => 'Enable Maintenance';

  @override
  String get activarProgramaDePuntos => 'Enable loyalty points program';

  @override
  String activasVar(String v0) {
    return 'Active ($v0)';
  }

  @override
  String get actividadReciente => 'Recent activity';

  @override
  String get actividadReciente2 => 'Recent activity';

  @override
  String get activo => 'Active';

  @override
  String get activo2 => 'ACTIVE';

  @override
  String activoVarTenants(String v0) {
    return 'Active · $v0 tenants';
  }

  @override
  String get activoEnEstaSede => 'Active in this branch';

  @override
  String get activoYUnaSuscripcionMensualVigente =>
      'enabled and an active monthly subscription.';

  @override
  String get activos => 'Active';

  @override
  String get activosEnPlataforma => 'Active on platform';

  @override
  String get actual2 => 'Current';

  @override
  String get actual3 => 'CURRENT';

  @override
  String get actualizaElNombreODescripcionDe =>
      'Update category name or description';

  @override
  String get actualizaElNombreODescripcionDe2 =>
      'Update brand name or description';

  @override
  String get actualizaElNombreYLaMoneda =>
      'Update branch name and operating currency';

  @override
  String get actualizaEspecificacionesPreciosCategoriaOFotografia =>
      'Update specs, prices, category, or photo';

  @override
  String get actualizaLaInformacionDelProveedor =>
      'Update supplier information';

  @override
  String get actualizaLosDatosDeContactoDel =>
      'Update customer contact details';

  @override
  String get actualizaProveedorConceptoMontoOFechas =>
      'Update supplier, concept, amount, or due dates';

  @override
  String get actualizaTusCredencialesDeAcceso =>
      'Update your access credentials';

  @override
  String get actualizaTusCredencialesDeAccesoDe =>
      'Update your access credentials securely';

  @override
  String get actualizandoClave => 'Updating password...';

  @override
  String get actualizar => 'Refresh';

  @override
  String get actualizarContrasena => 'Update Password';

  @override
  String get actualizarCorreo => 'Update Email';

  @override
  String get actualizarDatosDePlataforma => 'Refresh platform data';

  @override
  String get actualizarSiElSkuYaExiste => 'Update if SKU already exists';

  @override
  String get actualizarStockAhora => 'Refresh stock now';

  @override
  String get adaptaElFlujoDeEstadosA =>
      'Adapt workflow stages to your business (e.g. Workshop, Distributor, Hardware)';

  @override
  String get administraCuentasPropietariasBrandingCorporativoLimites =>
      'Manage owner accounts, corporate branding, branch limits, modules, and granular permissions.';

  @override
  String get administraTuPlanPermisosAparienciaEquipo =>
      'Manage your plan, permissions, appearance, team, and security.';

  @override
  String get administracionYPlataforma => 'Administration & platform';

  @override
  String get administracionCanalesYConfiguracion =>
      'Management, channels & settings';

  @override
  String get administradorDeSucursal => 'Branch Manager';

  @override
  String get administrar => 'Manage';

  @override
  String get agotado => 'Out of stock';

  @override
  String get agotados => 'Out of stock';

  @override
  String get agregaAlMenosUnProductoO =>
      'Add at least one product or service to the document.';

  @override
  String get agregaAlMenosUnProductoO2 =>
      'Add at least one product or service to continue.';

  @override
  String get agregaDatosClaveDeTuOperacion =>
      'Add key operational fields (e.g. Plate, Mileage, Technician, Chassis, Size) with no code.';

  @override
  String get agregaProductosAlCarritoParaGenerar =>
      'Add items to cart to generate a payment link.';

  @override
  String get agregaUnNombreYAlMenos =>
      'Add a name and at least 1 product to the bundle.';

  @override
  String get agregaUnaReferenciaAlCatalogoPaso =>
      'Add an item to the catalog step by step';

  @override
  String get agregar2 => 'Add';

  @override
  String get agregarAlPedido => 'Add to order';

  @override
  String get agregarItem => 'Add item';

  @override
  String get agruparPorDimension => 'Group By (Dimension)';

  @override
  String get ajustaCadaColorDelModoClaro =>
      'Tune every color for light and dark mode. Changes apply and save automatically.';

  @override
  String get ajustaPaletasIdentidadTipografiaContrasteY =>
      'Adjust palettes, identity, typography, contrast, and portal preferences.';

  @override
  String get ajustesDeStockStock => 'Stock adjustments (+ Stock)';

  @override
  String get alEntrarA => 'When visiting';

  @override
  String get alMenosUnCaracterEspecial =>
      'At least one special character (@#\$!*...)';

  @override
  String get alMenosUnNumero09 => 'At least one number (0-9)';

  @override
  String get alMenosUnaMayusculaAZ => 'At least one uppercase letter (A-Z)';

  @override
  String get alMenosUnaMinusculaAZ => 'At least one lowercase letter (a-z)';

  @override
  String get alertarAlDuenoCadaVezQue =>
      'Alert owner whenever a sale is voided or deleted';

  @override
  String get alertarAutomaticamenteCuandoUnProductoLlegue =>
      'Automatically alert when a product reaches critical stock';

  @override
  String get alertarCuandoUnDescuentoEnPos =>
      'Alert when a POS discount exceeds threshold';

  @override
  String get alertarVentasDestacadasMayoresAOpcional =>
      'Alert top sales above (optional)';

  @override
  String get alertasDeStockCritico => 'Critical Stock Alerts';

  @override
  String get alineacionDeCabeceraYLogo => 'Header & logo alignment';

  @override
  String alistamientoDeProduccionVarVar(String v0, String v1) {
    return 'Production Readiness ($v0 · $v1)';
  }

  @override
  String get almacenadaDirectamenteEnElServidorPuedes =>
      'Stored directly on the server. Replace or remove it anytime.';

  @override
  String get almacenadoConCifradoBcryptUsadoPara =>
      'Stored with bcrypt hashing. Used to authorize sensitive operations.';

  @override
  String get altoContraste => 'High contrast';

  @override
  String get ambiente => 'Environment';

  @override
  String get amplia => 'Comfortable';

  @override
  String get analisisMultiSede => 'Multi-Branch Analysis';

  @override
  String get analiticaBiYFinanzas => 'BI Analytics & Finance';

  @override
  String get analizaSedesPideTrasladosOEjecuta =>
      'Analyze branches, request transfers, or run a change...';

  @override
  String get analizandoSedesYEjecutandoHerramientas =>
      'Analyzing branches and running tools...';

  @override
  String get anterior => 'Previous';

  @override
  String get antesDespues => 'Before / After';

  @override
  String get anular => 'Void';

  @override
  String get anularYEliminarVenta => 'Void & Delete Sale';

  @override
  String get anadirANegocios => 'Add to branches';

  @override
  String get anadirCampo => 'Add Field';

  @override
  String get anadirEtapa => 'Add stage';

  @override
  String get anadirEtapaAEsteProceso => 'Add stage to this process';

  @override
  String get anadirTambienAEstosNegocios => 'Also add to these branches';

  @override
  String get anoActual => 'Current year';

  @override
  String get aparienciaBaseRestaurada => 'Default appearance restored';

  @override
  String get aparienciaPersonal => 'Personal Appearance';

  @override
  String get apellido => 'Last Name *';

  @override
  String get apiBackend => 'Backend API';

  @override
  String get apiKeyActiva => 'API KEY ACTIVE';

  @override
  String get apiKeyCopiada => 'API Key copied.';

  @override
  String get apiKeyDeGroqPendiente => 'Groq API Key pending';

  @override
  String get apiKeyGeneradaCopialaAhoraNo =>
      'API Key generated. Copy it now (will not be shown again).';

  @override
  String get apiKeyPropiaDeGroqByok =>
      'Own Groq API Key (optional BYOK · Fernet encrypted)';

  @override
  String get apiKeyRevocada => 'API Key revoked.';

  @override
  String get apiKeysCorporativasN8nZapierMake =>
      'Corporate API Keys (n8n · Zapier · Make · Integrations)';

  @override
  String get apiKeysYWebhooks => 'API Keys & Webhooks';

  @override
  String get aplicacionYNegociosGuardadosParaTrabajar =>
      'App and branches saved for offline work.';

  @override
  String get aplicando => 'Applying...';

  @override
  String get aplicar => 'Apply';

  @override
  String get appDeEscritorioActivaHazClic =>
      'Desktop App active · Click to manage Offline cache';

  @override
  String get appDeEscritorioActivaEnEste =>
      'Desktop App active on this computer';

  @override
  String get appMovil => 'Mobile App';

  @override
  String get appOffline => 'Offline App';

  @override
  String get appPc => 'Desktop App';

  @override
  String aprobacionRequeridaElMontoSuperaVar(String v0) {
    return 'Approval required: amount exceeds \$$v0';
  }

  @override
  String aprobacionRequeridaHanPasadoVarDias(String v0, String v1) {
    return 'Approval required: $v0 days since sale (max without PIN: $v1 days)';
  }

  @override
  String get aprobada => 'Approved';

  @override
  String get aprobar => 'Approve';

  @override
  String get aprovisionaUnNuevoTenantConMarca =>
      'Provision a new tenant with brand, industry, initial branch, and access matrix.';

  @override
  String archivoCsvVarDescargado(String v0) {
    return 'CSV file ($v0) downloaded.';
  }

  @override
  String get archivoExportadoCorrectamente => 'File exported successfully';

  @override
  String get arriendo => 'Rent';

  @override
  String get articulo => 'ITEM';

  @override
  String get articulos => 'Items';

  @override
  String get articulosMasVendidosEnAnaliticaBi =>
      'Best-selling items in BI Analytics';

  @override
  String get asignaNegociosSeleccionaUnPerfilRapido =>
      'Assign branches, choose a quick profile, or customize every module and action';

  @override
  String get asistenteIaFlotanteConGroqPara =>
      'Floating AI assistant powered by Groq to query and operate the system in natural language';

  @override
  String get atributosPersonalizadosDeIndustria => 'Custom Industry Attributes';

  @override
  String get auditoria360 => '360 Audit';

  @override
  String get auditoriaDeLaPlataforma => 'Platform audit log';

  @override
  String get auditoriaYTrazabilidad => 'Audit & Traceability';

  @override
  String get aunNoHasCreadoNingunEncargado =>
      'You have not created any staff members yet';

  @override
  String get aunNoHasGeneradoLinksDe =>
      'No payment links generated in this branch yet. Click';

  @override
  String get aunNoHayDuenosContratadosRegistrados =>
      'No contracted owners registered yet.';

  @override
  String get aunNoHayReglasGuardadasDile =>
      'No saved rules yet. Tell the copilot something like:';

  @override
  String get aunNoHayResolucionesORangos =>
      'No resolutions or numbering ranges synced for this branch yet.';

  @override
  String get aunNoHayTransaccionesOmnicanalesRegistradas =>
      'No omnichannel transactions recorded yet.';

  @override
  String get aunNoSeHanEmitidoDocumentos =>
      'No electronic documents issued in this branch yet.';

  @override
  String get aunNoSeHanRegistradoAbonos => 'No payments recorded yet';

  @override
  String get aunNoTienesNegociosCreados =>
      'You have not created any branches yet.';

  @override
  String get aunSinConexionAInternetLas =>
      'Still offline. Sales remain safely queued.';

  @override
  String get auto => 'Auto';

  @override
  String get autoDesdeUn => 'Auto from (QTY)';

  @override
  String get autoGenerarDesdeMarca => 'Auto-generate from brand';

  @override
  String get automatico => 'Automatic';

  @override
  String get automaticoManual => 'Automatic / Manual';

  @override
  String get automaticoDelProducto => 'Automatic from product';

  @override
  String get automatizacionesYSmtp => 'Automations & SMTP';

  @override
  String get automax => 'automax';

  @override
  String get avisarPorWhatsapp => 'Notify via WhatsApp';

  @override
  String get ayer => 'Yesterday';

  @override
  String get backupBd => 'DB Backup';

  @override
  String get backupDescargadoCorrectamente => 'Backup downloaded successfully';

  @override
  String get backupsDeBd => 'DB Backups';

  @override
  String get bajar => 'Move down';

  @override
  String get balanceNeto => 'Net balance';

  @override
  String get balanceNeto2 => 'Net balance';

  @override
  String balanceNetoIvaVar(String v0) {
    return 'Net VAT balance: $v0';
  }

  @override
  String get barraLateral => 'Sidebar';

  @override
  String get barraLateral2 => 'Sidebar';

  @override
  String get base => 'Base';

  @override
  String get baseSinVencimiento => 'NON-EXPIRING BASE';

  @override
  String baseVar(String v0) {
    return 'Base: $v0';
  }

  @override
  String get basicoPosInventario => 'Basic (POS + Inventory)';

  @override
  String get biRun => 'Run Report';

  @override
  String get biSave => 'Save Report';

  @override
  String get biSubtitle =>
      'Build custom charts and cross-tables, save your reports, and export to Excel.';

  @override
  String get biTitle => 'Visual BI Report Builder';

  @override
  String get bitacoraInmutableDeAccesosCreacionesEdiciones =>
      'Immutable log of logins, creates, edits, and deletions with before/after diff.';

  @override
  String get bloqueaAutomaticamenteElIngresoYSesiones =>
      'Automatically blocks employee logins and sessions outside allowed days and hours.';

  @override
  String get bloqueaCobrarAConsumidorFinalSi =>
      'Blocks checkout as \"Walk-in Customer\" when you require loyalty tracking or named invoicing.';

  @override
  String get bloqueaTemporalmenteEstaTerminalWeb =>
      'Temporarily locks this web terminal';

  @override
  String get bloqueado => 'Locked';

  @override
  String get bloquearVentasPorDebajoDelPrecio => 'Block sales below cost price';

  @override
  String get bodegaIndependiente => 'Independent warehouse';

  @override
  String get bodegueroInventario => 'Warehouse / Inventory Clerk';

  @override
  String get bordes => 'Borders';

  @override
  String get borradorCotizacion => 'Draft / Quote';

  @override
  String get botoneraRapidaDeFavoritos => 'Quick Favorites Pad (';

  @override
  String get buscando => 'Searching...';

  @override
  String buscarVar(String v0) {
    return 'Search $v0...';
  }

  @override
  String get buscarAccion => 'Search action...';

  @override
  String get buscarCategoria => 'Search category...';

  @override
  String get buscarClienteDocumentoOTelefono =>
      'Search customer, ID, or phone...';

  @override
  String get buscarCliente => 'Search customer...';

  @override
  String get buscarDireccionOCiudadEnOpenstreetmap =>
      'Search address or city on OpenStreetMap...';

  @override
  String get buscarDuenoOMarca => 'Search owner or brand...';

  @override
  String get buscarDuenoMarcaIndustriaOCorreo =>
      'Search owner, brand, industry, or email...';

  @override
  String get buscarDueno => 'Search owner...';

  @override
  String get buscarEntidad => 'Search entity...';

  @override
  String get buscarEstado => 'Search status...';

  @override
  String get buscarEstilo => 'Search style...';

  @override
  String get buscarFolioClienteONotas => 'Search number, customer, or notes...';

  @override
  String get buscarMarca => 'Search brand...';

  @override
  String get buscarModelo => 'Search model...';

  @override
  String get buscarModo => 'Search mode...';

  @override
  String get buscarModuloODueno => 'Search module or owner...';

  @override
  String get buscarMoneda => 'Search currency...';

  @override
  String get buscarNegocioODueno => 'Search branch or owner...';

  @override
  String get buscarNegocio => 'Search branch...';

  @override
  String get buscarOpcion => 'Search option...';

  @override
  String get buscarPeriodo => 'Search period...';

  @override
  String get buscarPorIdDeVentaO => 'Search by sale ID or invoice...';

  @override
  String get buscarPorNombreDelRepuestoSku =>
      'Search by item name, SKU, code, reference, or model...';

  @override
  String get buscarPorNombreOSku => 'Search by name or SKU...';

  @override
  String get buscarPorNombreSkuOEscanear =>
      'Search by name, SKU, or scan barcode... (F2)';

  @override
  String get buscarPorUsuarioCorreoIpCiudad =>
      'Search by user, email, IP, city, or region...';

  @override
  String get buscarProductoReferenciaOMarca =>
      'Search product, reference, or brand...';

  @override
  String get buscarProveedorNitOContacto =>
      'Search supplier, Tax ID, or contact...';

  @override
  String get buscarProveedor => 'Search supplier...';

  @override
  String get buscarSede => 'Search branch...';

  @override
  String get buscarStockCercano => 'Search Nearby Stock';

  @override
  String get buscarStockMasCercano => 'Find Nearest Stock';

  @override
  String get buscarTextoEnAccionProductoFactura =>
      'Search action, product, invoice, IP, or changes (press Enter)...';

  @override
  String get cabeceraPropiaDeSede => 'Branch-specific header';

  @override
  String get cadaCambioSeAplicaYGuarda =>
      'Every change applies and saves in real time without extra confirmation.';

  @override
  String get cadaSedeQuedaConectadaATus =>
      'Each branch connects to your brands, categories, team permissions, and consolidated real-time reports.';

  @override
  String get cajaYStock => 'POS & Stock';

  @override
  String get cajeroPuntoDeVenta => 'Cashier / Point of Sale';

  @override
  String get calculandoDistancias => 'Calculating distances...';

  @override
  String get calculandoMetricasConsolidadas =>
      'Calculating consolidated metrics...';

  @override
  String get calculando => 'Calculating...';

  @override
  String get calle102030Ciudad => '123 Main St, City';

  @override
  String get cambiaTuContrasenaInicial => 'Change Your Initial Password';

  @override
  String cambiarVar(String v0) {
    return 'Switch $v0';
  }

  @override
  String get cambiarAEspanol => 'Switch to Spanish';

  @override
  String get cambiarContrasena => 'Change password';

  @override
  String get cambiarContrasena2 => 'Change Password';

  @override
  String get cambiarCorreo => 'Change Email';

  @override
  String get cambiarFoto => 'Change photo';

  @override
  String get cambio => 'Change';

  @override
  String get cambioDeContrasena => 'Password change';

  @override
  String get cambiosHoy => 'Changes today';

  @override
  String get cambiosInstantaneos => 'Instant changes';

  @override
  String get campo => 'Field';

  @override
  String get camposDeRepuestosOemModelo => 'Spare Parts Fields (OEM/Model)';

  @override
  String get camposEImpresionEtiquetas => 'Fields & Barcode Labels';

  @override
  String get camposEspecializadosDeRepuestosAutomotricesMoto =>
      'Specialized fields for automotive/motorcycle spare parts';

  @override
  String get camposModificadosAntesVsDespues =>
      'Modified fields (Before vs After)';

  @override
  String get camposPersonalizadosDeCliente => 'Custom customer fields';

  @override
  String get camposPersonalizadosPorIndustriaProductosClientes =>
      'Custom Industry Fields (Products, Customers & Sales)';

  @override
  String get canalesConectados => 'Connected channels';

  @override
  String get cancelar => 'Cancel';

  @override
  String get cancelarLink => 'Cancel link';

  @override
  String canjeandoVarPuntosVar(String v0, String v1) {
    return 'Redeeming $v0 points (-$v1).';
  }

  @override
  String get canjear => 'Redeem';

  @override
  String get cant => 'Qty';

  @override
  String get cantADevolver => 'Qty to return:';

  @override
  String get cantidadAAbonar => 'Amount to pay (\$)';

  @override
  String get cantidadAIngresar => 'Quantity to Add';

  @override
  String get cantidadDeCopias => 'Number of copies';

  @override
  String get cantidadDeRegistros => 'Record Count';

  @override
  String get cantidadEnCarrito => 'Cart quantity';

  @override
  String get capitalInvertido => 'Invested Capital';

  @override
  String get capitalInvertidoACostoFrenteA =>
      'Invested cost vs. available commercial value across each branch';

  @override
  String get cargandoCatalogoEnLinea => 'Loading online catalog...';

  @override
  String get cargandoClientesYAdministradoresContratados =>
      'Loading contracted clients and administrators...';

  @override
  String get cargandoContextoDeLaSede => 'Loading branch context...';

  @override
  String get cargandoDisponibilidadDeInventario =>
      'Loading inventory availability...';

  @override
  String get cargandoDocumentos => 'Loading documents...';

  @override
  String get cargandoEncargados => 'Loading staff...';

  @override
  String get cargandoEnlaces => 'Loading links...';

  @override
  String get cargandoGestorDePermisosDeEmpleados =>
      'Loading employee permissions manager...';

  @override
  String get cargandoHistorialDeSesiones => 'Loading session history...';

  @override
  String get cargandoInformacionDePlataforma => 'Loading platform data...';

  @override
  String get cargandoInventario => 'Loading inventory...';

  @override
  String get cargandoParametrizacionOperativa =>
      'Loading operational configuration...';

  @override
  String get cargandoPasarelaDePagoSegura =>
      'Loading secure payment gateway...';

  @override
  String get cargandoPerfilDelSistema => 'Loading system profile...';

  @override
  String get cargandoRegistrosDeAuditoria => 'Loading audit records...';

  @override
  String get cargandoSedesYPermisos => 'Loading branches & permissions...';

  @override
  String get cargandoVentas => 'Loading sales...';

  @override
  String get cargando => 'Loading...';

  @override
  String get carritoDeVentasFacturacionCobroE =>
      'Sales cart, invoicing, checkout, and sales history';

  @override
  String get catalogoNoDisponible => 'Catalog unavailable';

  @override
  String get catalogoPublicoActivo => 'Public Catalog Active';

  @override
  String get catalogoPublicoYMiniTiendaOnline =>
      'Public Catalog & Online Mini-Store';

  @override
  String get catalogoPublicoYPortalB2b => 'Public Catalog & B2B Portal';

  @override
  String get catalogosPagosGastos => 'Catalogs (Payments / Expenses)';

  @override
  String get categoria => 'Category';

  @override
  String get categoriaMarca => 'Category / Brand';

  @override
  String get categoriaActualizadaExitosamente =>
      'Category updated successfully';

  @override
  String get categoriaCreadaExitosamente => 'Category created successfully';

  @override
  String get categoriaDeGasto => 'Expense Category';

  @override
  String get categoriaDeProducto => 'Product Category';

  @override
  String get categoriaEliminada => 'Category deleted';

  @override
  String get categorias => 'Categories';

  @override
  String get categoriasDeGastos => 'Expense Categories';

  @override
  String get cedulaNit => 'Tax ID / National ID';

  @override
  String get centrado => 'Centered';

  @override
  String get centradoMinimalista => 'Minimal Centered';

  @override
  String get centralizacionDePaisesCiudadesDaneUbicacion =>
      'Centralize countries, DANE cities, exact branch coordinates, and nearby stock';

  @override
  String get centroDeAlertas => 'Alert Center';

  @override
  String cerradaVar(String v0) {
    return 'Closed · $v0';
  }

  @override
  String cerradaVar2(String v0) {
    return 'Closed $v0';
  }

  @override
  String get cerrando => 'Signing out...';

  @override
  String get cerrar => 'Close';

  @override
  String get cerrarEsc => 'Close (Esc)';

  @override
  String cerrarLasDemasSesionesVar(String v0) {
    return 'Sign out other sessions ($v0)';
  }

  @override
  String get cerrarMenu => 'Close menu';

  @override
  String get cerrarSesion => 'Sign out';

  @override
  String certificadoVarAplicadoYCifradoEn(String v0, String v1) {
    return 'Certificate $v0 applied & encrypted across $v1 branches.';
  }

  @override
  String certificadoVarVerificadoYCifradoCorrectamente(String v0) {
    return 'Certificate $v0 verified & encrypted successfully.';
  }

  @override
  String get certificadoDigitalP12Pfx => 'Digital Certificate (.p12 / .pfx)';

  @override
  String get cierreDiarioEnVivo => 'Live Daily Closing (';

  @override
  String cierreDiarioEnviadoAVar(String v0) {
    return 'Daily closing sent to $v0.';
  }

  @override
  String get cierreDiarioProgramadoPorCorreo =>
      'Scheduled daily closing via email';

  @override
  String get ciudad => 'City';

  @override
  String get ciudadMunicipioDane => 'City / DANE Municipality';

  @override
  String get claro => 'Light';

  @override
  String get clasico => 'Classic';

  @override
  String get clasificacion => 'Classification';

  @override
  String get clasificacionDeProductosPorCategorias =>
      'Classify products by categories';

  @override
  String get claveTecnicaDianParaCufeDirecto =>
      'DIAN Technical Key (for Direct CUFE)';

  @override
  String get claveTemporal => 'Temporary password:';

  @override
  String get clicParaAbrirArrastraACualquier =>
      'Click to open · Drag to any corner';

  @override
  String get clicParaCopiarElEnlaceDel => 'Click to copy subdomain link';

  @override
  String get clientId => 'Client ID';

  @override
  String get clientIdOauth2Factus => 'Factus OAuth2 Client ID';

  @override
  String get clientSecret => 'Client Secret';

  @override
  String get clientSecretFactus => 'Factus Client Secret';

  @override
  String get cliente => 'Customer';

  @override
  String get cliente2 => 'Customer';

  @override
  String get clientePago => 'Customer / Pay';

  @override
  String get clienteActualizado => 'Customer updated';

  @override
  String get clienteEliminado => 'Customer deleted';

  @override
  String get clienteGeneral => 'Walk-in Customer';

  @override
  String get clienteRegistradoOpcional => 'Registered customer (optional)';

  @override
  String clienteRegistradoEnVarNegocioS(String v0) {
    return 'Customer registered in $v0 branch(es)';
  }

  @override
  String get clienteEmpresaComO900123456 => 'customer@company.com or 900123456';

  @override
  String get clientes => 'Customers';

  @override
  String get clientes2 => 'Customers';

  @override
  String get clientesDuenos => 'Clients (Owners)';

  @override
  String get clientesYProveedores => 'Customers & Suppliers';

  @override
  String get clientesYPuntos => 'Customers & Points';

  @override
  String get cloudErpGestionComercial => 'Cloud ERP · Commercial Management';

  @override
  String get clpPesosChilenos => 'CLP — Chilean Pesos';

  @override
  String get cobaltoEjecutivo => 'Executive Cobalt';

  @override
  String get cobraPorWompiPseNequiBre =>
      'Accept payments via Wompi (PSE, Nequi, Bre-B), Mercado Pago, or Stripe with automatic sale recording.';

  @override
  String get cobrar => 'Checkout';

  @override
  String cobrarVar(String v0) {
    return 'Checkout · \$$v0';
  }

  @override
  String get cobrarImpuesto => 'Charge tax';

  @override
  String get cobroCartera => 'Receivable Collection';

  @override
  String get cobroDeCarteraDeuda => 'Receivable / debt collection';

  @override
  String get cobroOmnicanalWompiMercadoPagoStripe =>
      'Omnichannel payments (Wompi, Mercado Pago, Stripe, PSE, Nequi, Bre-B) and auto-recorded sales/purchases';

  @override
  String get codigo => 'Code *';

  @override
  String get codigoConcepto => 'Code / Concept';

  @override
  String get codigoSku => 'Code / SKU';

  @override
  String get codigoEnviadoATuCorreo => 'Code sent to your email.';

  @override
  String get codigoInvalidoOExpirado => 'Invalid or expired code.';

  @override
  String get codigoMonedaIso => 'Currency Code (ISO)';

  @override
  String get codigoOem => 'OEM Code';

  @override
  String get codigoOtp => 'OTP Code';

  @override
  String get codigoPin6Digitos => 'PIN Code (6 digits)';

  @override
  String get codigoSkuPorItem => 'Item SKU code';

  @override
  String get colombiaCo => 'Colombia (CO)';

  @override
  String get color => 'Color';

  @override
  String get colorAcento => 'Accent Color';

  @override
  String get colorAcentoPdf => 'PDF accent color';

  @override
  String get colorDeAcento => 'Accent Color';

  @override
  String get colorDeCabeceraAcentoPdf => 'Header / PDF accent color';

  @override
  String get colorPrimario => 'Primary Color';

  @override
  String get colorPrincipal => 'Primary Color';

  @override
  String get colores => 'Colors';

  @override
  String get coloresCompletosDelSistemaModoClaro =>
      'Full system colors (Light Mode & Dark Mode)';

  @override
  String coloresDeVar(String v0) {
    return 'Colors of $v0';
  }

  @override
  String columnasVarVar(String v0, String v1) {
    return 'Columns ($v0/$v1)';
  }

  @override
  String get columnasDeFacturasDeVentaFacturas =>
      'Columns for sales invoices, supplier bills, VAT, status, and payment method.';

  @override
  String get columnasVisibles => 'Visible columns';

  @override
  String comboVarAgregadoAlCarrito(String v0) {
    return 'Bundle \"$v0\" added to cart.';
  }

  @override
  String get comboKitCreado => 'Bundle / Kit creado.';

  @override
  String get comboEliminado => 'Bundle deleted';

  @override
  String get combosYKitsDescuentoAutomaticoDe =>
      'Bundles & Kits (Auto component deduction)';

  @override
  String get combos => 'Bundles:';

  @override
  String get comercioGeneralMultiInventario =>
      'General Retail / Multi-Inventory';

  @override
  String get commonCancel => 'Cancel';

  @override
  String get commonDelete => 'Delete';

  @override
  String get commonLoading => 'Loading...';

  @override
  String get commonSave => 'Save';

  @override
  String get comoQuedoElRegistroDespues => 'Record AFTER change';

  @override
  String get comoSeVeiaElRegistroAntes => 'Record BEFORE change';

  @override
  String get compacta => 'Compact';

  @override
  String get compacto => 'Compact';

  @override
  String get comparaElRendimientoDeTodosMis =>
      'Compare performance across all my branches this month';

  @override
  String get compararPorProducto => 'Compare by product';

  @override
  String get comparativaDiariaDeFacturacionFrenteA =>
      'Daily revenue comparison vs. gross profit';

  @override
  String get comparteEstasCredencialesTemporalesCon =>
      'Share these temporary credentials with';

  @override
  String get comparteTuInventarioEnVivoCon =>
      'Share your live inventory with customers to take WhatsApp orders or direct online payments.';

  @override
  String get compartirPorWhatsapp => 'Share via WhatsApp';

  @override
  String get compatibleAlegra => 'Alegra Compatible';

  @override
  String get compatibleSiigoNube => 'Siigo Nube Compatible';

  @override
  String get compatibleWorldOffice => 'World Office Compatible';

  @override
  String get compraDeMercancia => 'Merchandise purchase';

  @override
  String get compraMin => 'Min. purchase (\$)';

  @override
  String get compraProveedor => 'Supplier Purchase';

  @override
  String compradosVarPrecioCUVar(String v0, String v1) {
    return 'Purchased: $v0 | Unit price: \$$v1';
  }

  @override
  String get compras => 'purchases ·';

  @override
  String get comprasAProveedores => 'Supplier Purchases';

  @override
  String get comprasYGastos => 'Purchases & Expenses';

  @override
  String get comprasCajaYGastos => 'Purchases, Cash & Expenses';

  @override
  String get comprobando => 'CHECKING...';

  @override
  String get comprobanteDeVenta => 'Sales receipt';

  @override
  String get conPrecioVenta0 => 'with \$0 selling price';

  @override
  String get concepto => 'Concept';

  @override
  String get conceptoTitulo => 'Concept / Title';

  @override
  String get condiciones => 'Terms';

  @override
  String get conectadoNuevamenteA360partesCloud =>
      'Reconnected to 360PARTES Cloud.';

  @override
  String get conectando360partesEscritorioConTuCuenta =>
      'Connecting 360PARTES Desktop with your cloud account.';

  @override
  String get conectarPasarelaOmnicanal => 'Connect Omnichannel Gateway';

  @override
  String get conectividadApiYAlmacenamientoNvme =>
      'API connectivity & NVMe storage';

  @override
  String conexionActivaViaVarVarEmisor(
    String v0,
    String v1,
    String v2,
    String v3,
  ) {
    return 'Active connection via $v0 ($v1) · Issuer Tax ID $v2$v3. You can now issue invoices in 1 click.';
  }

  @override
  String get conexionCifradaTls => 'TLS encrypted connection';

  @override
  String get conexionDianFactus => 'DIAN / Factus Connection';

  @override
  String get conexionDirectaDian => 'DIAN Direct Connection';

  @override
  String get conexionDirectaDianUbl21 =>
      'DIAN Direct Connection (UBL 2.1 + .p12)';

  @override
  String get conexionDirectaDianUbl212 =>
      'DIAN Direct (UBL 2.1 + XAdES-BES .p12) and Factus API Colombia across all branches.';

  @override
  String get conexionFiscalVerificadaConExito =>
      'Fiscal connection verified successfully.';

  @override
  String get conexionPerdida => 'Connection Lost';

  @override
  String conexionRestablecidaVarVentavarOfflineSincronizadavar(
    String v0,
    String v1,
    String v2,
  ) {
    return 'Connection restored: $v0 offline sale$v1 synced with the cloud.';
  }

  @override
  String get configuraDianDirectoOFactusPrimero =>
      'Configure DIAN Direct or Factus first in Electronic Invoicing.';

  @override
  String get configuraElFormatoPorDefectoPara =>
      'Configure default format to print Code128 labels directly from Inventory.';

  @override
  String get configuraLaApiKeyDeGroq =>
      'Configure Groq API Key and model for the floating AI Copilot (Web & Mobile).';

  @override
  String get configuraLaLlaveGlobalDeGroq =>
      'Configure global Groq key, pick LLM model, and manage AI subscriptions per owner.';

  @override
  String get configuraPrimeroTu => 'First configure your';

  @override
  String get configuracion => 'Settings';

  @override
  String get configuracionDeGroqIaGuardada => 'Groq AI settings saved';

  @override
  String get configuracionDelDuenoActualizada => 'Owner settings updated';

  @override
  String configuracionDianFactusVar(String v0) {
    return 'DIAN / Factus Configuration · $v0';
  }

  @override
  String configuracionFiscalAplicadaAVarSedes(String v0) {
    return 'Fiscal settings applied to $v0 branches with Fernet encryption.';
  }

  @override
  String get configuracionFiscalGuardadaConCifradoFernet =>
      'Fiscal settings saved with Fernet encryption.';

  @override
  String configuracionMasivaDianFactusVarSedes(String v0) {
    return 'Bulk DIAN / Factus Setup ($v0 branches)';
  }

  @override
  String get configuracionYEntorno => 'Settings & Environment';

  @override
  String get configuracionYParametrizacion => 'Settings & Configuration';

  @override
  String get configuracionYSeguridad => 'Settings & Security';

  @override
  String get configuracionYSistema => 'Settings & System';

  @override
  String get configurado => 'Configured';

  @override
  String get configurar => 'Configure';

  @override
  String get configurarClienteEnConsolaSuperadmin =>
      'Configure client in SuperAdmin Console';

  @override
  String get configurarDueno => 'Configure owner';

  @override
  String get configurarDueno2 => 'Configure Owner';

  @override
  String get configurarEnConsolaSuperadmin => 'Configure in SuperAdmin Console';

  @override
  String get confirmacionDeAccionPermanente => 'Permanent action confirmation';

  @override
  String get confirmacionDeEliminacionPermanente =>
      'Permanent deletion confirmation';

  @override
  String get confirmacionDeRevocacionDeAcceso =>
      'Access revocation confirmation';

  @override
  String get confirmacionDeVenta => 'Sale Confirmation';

  @override
  String get confirmarDevolucion => 'Confirm Return';

  @override
  String get confirmarNuevaContrasena => 'Confirm new password';

  @override
  String get confirmarPagoRecibidoRegistraVentaCompra =>
      'Confirm payment received (auto-records Sale/Purchase)';

  @override
  String get confirmarRegistroDeGasto => 'Confirm Expense Record';

  @override
  String get confirmarYCrearVenta => 'Confirm & Create Sale';

  @override
  String get confirmarYGuardar => 'Confirm & Save';

  @override
  String consecutivoVarActualizadoVar(String v0, String v1) {
    return 'Sequence $v0 updated ($v1).';
  }

  @override
  String get consecutivos => 'Document Sequences';

  @override
  String get consecutivosSecuencialesPorSede =>
      'Sequential Numbers by Branch (';

  @override
  String get consola => 'Console';

  @override
  String get consolaSuperadmin => 'SuperAdmin Console';

  @override
  String get consolidado => 'Consolidated';

  @override
  String consolidadoMultinegocioVarSedesVar(String v0, String v1) {
    return 'Multi-branch consolidated · $v0 branches · $v1';
  }

  @override
  String get constructorVisualDeReportesBi => 'Visual BI Report Builder';

  @override
  String get consultaConsolidadaDeStockEnTiempo =>
      'Consolidated real-time stock lookup across branches';

  @override
  String get consultaDeDisponibilidad => 'Stock Availability Lookup';

  @override
  String get consultaLosModulosContratadosPaletaDe =>
      'View active modules, color palette, typography, and accessibility settings.';

  @override
  String get consultaStockEnTiempoRealY =>
      'Check live stock and prices across all warehouses and branches.';

  @override
  String consultaStockYPreciosEnTiempo(String v0) {
    return 'Check live stock and prices across all your active $v0 in a single search.';
  }

  @override
  String get consultaTuPlanActivoModulosPermisos =>
      'Inspect your active plan, modules, assigned permissions, and customize your company look.';

  @override
  String get consultar => 'Query';

  @override
  String get consultarDatos => 'Query data';

  @override
  String get consultarPrecio => 'Ask price';

  @override
  String get consultasEstrategicas => 'Strategic insights';

  @override
  String get consumidorFinal => 'Walk-in Customer';

  @override
  String get contacto => 'Contact';

  @override
  String get contadorSoloLecturaGratis => 'Accountant · Read-Only (Free)';

  @override
  String get contraerMenu => 'Collapse menu';

  @override
  String get contraerVenta => 'Collapse sale';

  @override
  String get contrasena => 'Password';

  @override
  String get contrasena2 => 'Password *';

  @override
  String get contrasenaAppPassword => 'Password / App Password';

  @override
  String get contrasenaActual => 'Current password';

  @override
  String get contrasenaActualizadaCorrectamente =>
      'Password updated successfully';

  @override
  String get contrasenaDelCertificadoP12 => '.p12 certificate password';

  @override
  String get contrasenaFactus => 'Factus Password';

  @override
  String get contrasenaRestablecidaCorrectamente =>
      'Password reset successfully';

  @override
  String get contrasenaTemporalActual => 'Current temporary password';

  @override
  String get contrasenaTemporalGenericaAutomatica =>
      'Automatic generic temporary password';

  @override
  String get contraste => 'Contrast';

  @override
  String get contrasteLetra => 'Contrast / Font';

  @override
  String get contrasteDeLaAplicacion => 'Application contrast';

  @override
  String get contratoDeServiciosSaasYAcuerdo =>
      'SaaS Services Agreement & Service Level Agreement (SLA)';

  @override
  String get controlDeRetornos => 'Returns control';

  @override
  String get controlDesdeElPrimerDia => 'control from day one.';

  @override
  String get controlExclusivoParaTusEmpleadosEncargados =>
      'Exclusive control for your employees / staff';

  @override
  String get controlPorLotes => 'Batch Control';

  @override
  String get convierteLasCapasCristalinasEnSuperficies =>
      'Turns glass layers into maximum-opacity solid surfaces.';

  @override
  String get convierteLasCapasCristalinasEnSuperficies2 =>
      'Turns glass layers into solid opaque surfaces.';

  @override
  String get convierteLasCapasLiquidGlassEn =>
      'Turns Liquid Glass layers into solid opaque surfaces.';

  @override
  String get copPesosColombianos => 'COP — Colombian Pesos';

  @override
  String get copiado => 'Copied';

  @override
  String get copiar => 'Copy';

  @override
  String get copiarAOtrosDeMisNegocios =>
      'Copy to my other branches (Optional)';

  @override
  String get copiarCredenciales => 'Copy credentials';

  @override
  String get copiarEnlace => 'Copy link';

  @override
  String get copiasDeSeguridadDump => 'Database Backups (.dump)';

  @override
  String get copilotoIa => 'AI Copilot';

  @override
  String get copilotoIaGroq => 'AI Copilot (Groq)';

  @override
  String get copilotoIaPromptPropioByok => 'AI Copilot (Custom Prompt + BYOK)';

  @override
  String get copilotoIaSuscripcionMensual =>
      'AI Copilot (Monthly Subscription)';

  @override
  String get copilotoOperativo => 'Operations Copilot';

  @override
  String get correo => 'Email';

  @override
  String get correoActualizadoCorrectamente => 'Email updated successfully';

  @override
  String get correoDestino => 'Recipient email';

  @override
  String get correoElectronico => 'Email Address';

  @override
  String get correoElectronico2 => 'Email Address';

  @override
  String get correoElectronico3 => 'Email Address *';

  @override
  String get correoElectronicoODocumentoNit => 'Email or Document / Tax ID';

  @override
  String get correoFiscal => 'Fiscal Email';

  @override
  String get correoInvalido => 'Invalid email';

  @override
  String get correoRemitenteFrom => 'Sender Email (From)';

  @override
  String get correoRemitentePropioSmtpCorporativoOpcional =>
      'Custom Sender Email (Optional Corporate SMTP)';

  @override
  String get correo2 => 'Email:';

  @override
  String get costo => 'Cost';

  @override
  String get costo2 => 'Cost (\$)';

  @override
  String get costoDeCompra => 'Purchase Cost (\$)';

  @override
  String get costoGlobal => 'Global Cost';

  @override
  String get costoInv => 'Inv. Cost';

  @override
  String get costoInventario => 'Inventory Cost';

  @override
  String get costoInvertido => 'Invested cost';

  @override
  String get costoStock => 'Stock Cost';

  @override
  String get costoVentaYTarifas => 'Cost, price & lists';

  @override
  String costoVar(String v0) {
    return 'Cost: \$$v0';
  }

  @override
  String get cotizacion => 'Quote';

  @override
  String get cotizacionOrdenDeServicioRemisionO =>
      'Quote, Work Order, Delivery Note, or Warranty Certificate';

  @override
  String get cotizaciones => 'Quotes';

  @override
  String get cotizacionesOrdenesYGarantias => 'Quotes, Orders & Warranties';

  @override
  String get cotizacionesOrdenesYRemisiones =>
      'Quotes, Orders & Delivery Notes';

  @override
  String get cotizacionesOrdenesRemisionesYGarantias =>
      'Quotes, Orders, Delivery Notes & Warranties';

  @override
  String get creaGraficasYTablasCruzadasPersonalizadas =>
      'Build custom charts and cross-tables, save them, and export to Excel';

  @override
  String get creaPlanesComercialesStarterProEnterprise =>
      'Create commercial plans (Starter, Pro, Enterprise) with branch/AI limits and assign in 1 click.';

  @override
  String get creaUnUsuarioConElPerfil => 'Create a user with the profile';

  @override
  String get creaUnaContrasenaSegura => 'Create a strong password';

  @override
  String get creaEditaYParametrizaLosModulos =>
      'Create, edit, and configure modules and permissions for your team';

  @override
  String get creacionYParametrizacionDeModulosY =>
      'Create and configure modules and permissions for staff';

  @override
  String get creacionesCreate => 'Creations (CREATE)';

  @override
  String get creandoSede => 'Creating branch...';

  @override
  String get creando => 'Creating...';

  @override
  String get crear2 => 'Create';

  @override
  String crearVar(String v0) {
    return 'Create $v0';
  }

  @override
  String get crearCuentaTenant => 'Create tenant account';

  @override
  String get crearDocumento => 'Create Document';

  @override
  String get crearEncargado => 'Create staff member';

  @override
  String get crearLinkQrDePago => 'Create Payment Link / QR';

  @override
  String get crearNegocio => 'Create Branch';

  @override
  String crearNuevoVar(String v0) {
    return 'Create New $v0';
  }

  @override
  String get crearPlantilla => 'Create Template';

  @override
  String get crearRegistro => 'Create Record';

  @override
  String get crearUsuarioContadorEnConfiguracion =>
      'Create Accountant user in Settings';

  @override
  String get credencialesConexionDirectaDianAnexoTecnico =>
      'DIAN Direct Credentials (Technical Annex 1.9)';

  @override
  String get credencialesCopiadasAlPortapapeles =>
      'Credentials copied to clipboard';

  @override
  String get credencialesFactusApiColombiaOauth2 =>
      'Factus API Colombia Credentials (OAuth2)';

  @override
  String get creditoActualizadoExitosamente => 'Credit updated successfully';

  @override
  String get creditoRegistradoExitosamente => 'Credit recorded successfully';

  @override
  String creditoVar(String v0) {
    return 'Credit: $v0';
  }

  @override
  String get creditosDeudas => 'Credits / Debts';

  @override
  String get creditosFinalizados => 'Completed Credits';

  @override
  String get creditosPendientes => 'Pending Credits';

  @override
  String get creditosPorVencer => 'Credits Due Soon';

  @override
  String get creditosYDeudas => 'Credits & Debts';

  @override
  String get cualquierRestriccionOPermisoQueConfigures =>
      'Any restriction or permission you configure here applies';

  @override
  String get cuentaActiva => 'Active account';

  @override
  String get cuentaActivaPermitirAcceso => 'Active account (allow login)';

  @override
  String get cuentaConMultiplesLotesDisponiblesA =>
      'has multiple batches available at different prices. Choose which one to invoice from:';

  @override
  String get cuentaCorporativa => 'corporate account.';

  @override
  String get cuentaYServidor => 'Account & Server';

  @override
  String get cuentasPorPagar => 'Accounts payable';

  @override
  String get cuentasPorPagar2 => 'Accounts payable';

  @override
  String get cuentasPorPagarAProveedoresY =>
      'Accounts payable to suppliers and receivable from customers';

  @override
  String get cufeCude => 'CUFE / CUDE';

  @override
  String get cumpleTodosLosRequisitosDeSeguridad =>
      'Meet all security requirements before continuing.';

  @override
  String cuponVar(String v0) {
    return 'Coupon $v0';
  }

  @override
  String cuponVarAplicadoVar(String v0, String v1) {
    return 'Coupon $v0 applied (-$v1).';
  }

  @override
  String get cuponEliminado => 'Coupon deleted';

  @override
  String get cuponInvalido => 'Invalid coupon.';

  @override
  String get cuponNoValido => 'Invalid coupon.';

  @override
  String get cuponPromoEjPromo10 => 'Promo coupon (e.g. PROMO10)';

  @override
  String get cuponPromocionalCreado => 'Promo coupon created.';

  @override
  String get cuponesPromocionalesPosYCatalogoPublico =>
      'Promo Coupons (POS & Public Catalog)';

  @override
  String get cuponesCombosYPuntos => 'Coupons, Bundles & Points';

  @override
  String get daleAccesoDeSoloLecturaA =>
      'Give read-only access to your accountant';

  @override
  String get dashboard => 'Dashboard';

  @override
  String get dashboardYEstadisticas => 'Dashboard & Analytics';

  @override
  String get dashboardYReportes => 'Dashboard & Reports';

  @override
  String get datosAdicionalesDeLaVenta => 'Additional sale data';

  @override
  String get datosDeLaCuenta => 'Account details';

  @override
  String get datosImportadosCorrectamente => 'Data imported successfully';

  @override
  String get datosYNegocios => 'Details & Branches';

  @override
  String get de => 'of';

  @override
  String get deCadaPropietario => 'of each owner:';

  @override
  String get deInmediato => 'immediately.';

  @override
  String get decimales => 'Decimals';

  @override
  String get defaultLabel2 => 'Default';

  @override
  String get defineElPrecioSugeridoDeVenta =>
      'Set the suggested selling price to continue.';

  @override
  String get defineExactamenteQueModulosAccionesY =>
      'Define exactly which modules, actions, and branches each team member can access.';

  @override
  String get defineQueCamposSonVisiblesObligatorios =>
      'Control which fields are visible, required, and their order across Products, Customers, and POS.';

  @override
  String get defineTarifasPorTipoDeCliente =>
      'Define customer tiers (Retail, Workshop, Wholesale, VIP) and automatic volume discounts.';

  @override
  String get dejaVacioSiSoloDeseasCambiar =>
      'Leave blank to change only the model without overwriting the current API Key.';

  @override
  String get dejarVacioParaMantener2 => 'Leave blank to keep current';

  @override
  String get dejarVacioParaMantenerForzaraCambio =>
      'Leave blank to keep (forces change on login)';

  @override
  String get densidadDeTablasYTarjetas => 'Table & card density';

  @override
  String get desactivaAnimacionesYTransicionesEnTodo =>
      'Disables animations and transitions across the portal.';

  @override
  String get desactivaAnimacionesYTransicionesEnTodo2 =>
      'Disables animations and transitions across the system.';

  @override
  String get desactivado => 'Disabled';

  @override
  String get desactivaloSiSoloPermitesPreciosDe =>
      'Disable if you only allow price lists or automatic coupons.';

  @override
  String get desactivarMantenimiento => 'Disable Maintenance';

  @override
  String get descargaUnaCopiaDeSeguridadIntegra =>
      'Download a complete compressed backup for local safekeeping.';

  @override
  String get descargandoCatalogoYDatosParaModo =>
      'Downloading catalog and data for Offline mode...';

  @override
  String get descargarEnFormatoExcelXlsx => 'Download as Excel (.xlsx)';

  @override
  String get descargarEnFormatoPdfPdf => 'Download as PDF (.pdf)';

  @override
  String get descargarExcelXlsx => 'Download Excel (.xlsx)';

  @override
  String get descargarQrPng => 'Download QR PNG';

  @override
  String get descripcion => 'Description';

  @override
  String get descripcionOpcional => 'Description (optional)';

  @override
  String get descripcionBreve => 'Short description';

  @override
  String get descripcionDePortada => 'Cover description';

  @override
  String get descripcionOpcional2 => 'Optional description';

  @override
  String get descuento => 'Discount (';

  @override
  String get descuento2 => 'Discount (%)';

  @override
  String get descuentoF8 => 'Discount (\$) · F8';

  @override
  String get descuentoMaximoSinPin => 'Max discount without PIN (%)';

  @override
  String get descuentosMargenesYCredito => 'Discounts, Margins & Credit';

  @override
  String get desde => 'From';

  @override
  String get desgloseDetalladoPorNegocio => 'Detailed Breakdown by Branch';

  @override
  String get desgloseImpuesto => 'Tax breakdown';

  @override
  String get detalleCambios => 'Details / Changes';

  @override
  String get detalleDeAbonos => 'Payment Details';

  @override
  String get detalleDelProducto => 'Product details';

  @override
  String get detalles => 'Details';

  @override
  String get detectaInventarioEstancadoSinVentasEn =>
      'Detect stagnant inventory with no sales in 30 days';

  @override
  String get devolucionProcesadaConExito => 'Return processed successfully';

  @override
  String get devolucionSinPinHastaDias => 'Returns without PIN up to (days)';

  @override
  String get devoluciones => 'Returns';

  @override
  String get devolucionesReturn => 'Returns (RETURN)';

  @override
  String get devolucionesGarantias => 'Returns / Warranties';

  @override
  String get devolver => 'Return';

  @override
  String get devuelto => 'Returned';

  @override
  String get dia => 'Day';

  @override
  String get dianFactus => 'DIAN / Factus';

  @override
  String get dianXml => 'DIAN / XML';

  @override
  String get diasDeCreditoEstandar => 'Standard credit days';

  @override
  String get diasDeGarantia => 'Warranty days';

  @override
  String get diasPermitidos => 'Allowed days';

  @override
  String get digitoVerificacionDv => 'Check Digit (DV)';

  @override
  String get digitos => 'Digits';

  @override
  String get dimension => 'Dimension';

  @override
  String get direccionFisicaOpcional => 'Physical address (Optional)';

  @override
  String get direccionFormateada => 'Formatted address';

  @override
  String get directorioComercialConDatosFiscalesDian =>
      'Commercial directory with fiscal IDs, credit limits, and contact history.';

  @override
  String get directorioDeClientes => 'Customer Directory';

  @override
  String get directorioDeProveedores => 'Supplier Directory';

  @override
  String get directorioYGestionDeClientes =>
      'Customer directory and management';

  @override
  String get directorioYGestionDeProveedores =>
      'Supplier directory and management';

  @override
  String get disenadorDeEtiquetasDeCodigoDe =>
      'Barcode Label Designer (Thermal Printer)';

  @override
  String get disenoDeLaPantallaDeInicio => 'Login Screen Design';

  @override
  String get disponibilidadGlobal => 'Global Stock';

  @override
  String get disponibilidadGlobalMultiSede => 'Multi-Branch Global Stock';

  @override
  String disponibilidadPorLotesVar(String v0) {
    return 'Batch availability ($v0)';
  }

  @override
  String get disponible => 'Available';

  @override
  String get disponibles => 'In Stock';

  @override
  String get dispositivo => 'Device';

  @override
  String get dispositivoIdentificado => 'Identified device';

  @override
  String get distribucion => 'Layout';

  @override
  String get divididoConFotoDifuminada => 'Split with blurred photo';

  @override
  String get documento => 'Document ID';

  @override
  String documentoVarEmitidoVar(String v0, String v1) {
    return 'Document $v0 issued ($v1).';
  }

  @override
  String get documentoRut => 'Document / Tax ID';

  @override
  String get documentoDelCliente => 'Customer ID';

  @override
  String get documentoSoporte => 'Support Document';

  @override
  String get documentoYDestinatario => 'Document & recipient';

  @override
  String get documentosDian => 'DIAN Documents';

  @override
  String get domingo => 'Sunday';

  @override
  String get drogueriaFarmacia => 'Pharmacy / Drugstore';

  @override
  String get dueno => 'Owner';

  @override
  String get duenoContratado => 'CONTRACTED OWNER';

  @override
  String get duenoCreadoCorrectamente => 'Owner created successfully';

  @override
  String get duenos => 'Owners';

  @override
  String get duenos2 => 'owners ·';

  @override
  String duenosAdminsContratadosVar(String v0) {
    return 'Owners / Admins contratados ($v0)';
  }

  @override
  String get duenosPermisos => 'Owners / Permissions';

  @override
  String get duenosActivos => 'Active owners';

  @override
  String get duenosContratados => 'Contracted owners';

  @override
  String get duenosContratados2 => 'Contracted Owners';

  @override
  String get duenosContratados3 => 'CONTRACTED OWNERS';

  @override
  String get duenosYClientesContratados => 'Contracted Owners & Clients';

  @override
  String get duenosYTenants => 'Owners & Tenants';

  @override
  String duenosYTenantsVar(String v0) {
    return 'Owners & Tenants ($v0)';
  }

  @override
  String get editandoPermisosIndividualesDe =>
      'Editing individual permissions for';

  @override
  String get editar => 'Edit';

  @override
  String editarVar(String v0) {
    return 'Edit $v0';
  }

  @override
  String get editarCategoria => 'Edit Category';

  @override
  String get editarCliente => 'Edit Customer';

  @override
  String get editarCredito => 'Edit credit';

  @override
  String get editarCreditoAProveedor => 'Edit Supplier Credit';

  @override
  String get editarDatosYPermisos => 'Edit details & permissions';

  @override
  String get editarGasto => 'Edit expense';

  @override
  String get editarGasto2 => 'Edit Expense';

  @override
  String get editarMarca => 'Edit Brand';

  @override
  String get editarPrecio => 'Edit price';

  @override
  String get editarProducto => 'Edit Product';

  @override
  String get editarProveedor => 'Edit Supplier';

  @override
  String get editorialClaro => 'Editorial Light';

  @override
  String get efectivo => 'Cash';

  @override
  String get egresosEnTodasLasSedes => 'Expenses across all branches';

  @override
  String get egresosOperativosRegistrados => 'Recorded operating expenses';

  @override
  String get ejProductoDanadoClienteCambioDe =>
      'e.g. Damaged item, customer changed mind...';

  @override
  String get ej1000000 => 'e.g. 1000000';

  @override
  String get ej150000 => 'e.g. 150000';

  @override
  String get ej573001234567 => 'e.g. 573001234567';

  @override
  String get ej8 => 'e.g. 8';

  @override
  String get ejAtentamenteElEquipoDeMi =>
      'e.g. Best regards, My Company Team · +57 300 000 0000';

  @override
  String get ejAutomaxFacturacion => 'e.g. AutoMax Billing';

  @override
  String get ejCajeroNocturnoBodegueroContador =>
      'e.g. Night Cashier, Warehouse Clerk, Accountant...';

  @override
  String get ejCajeroTurnoTarde => 'e.g. Afternoon Cashier';

  @override
  String get ejClientesFrecuentes => 'e.g. Frequent customers';

  @override
  String get ejConectorN8nInventario => 'e.g. n8n Inventory Connector';

  @override
  String get ejHondaAktYamaha => 'e.g. HONDA, AKT, YAMAHA';

  @override
  String get ejKitArrastreAkt125 => 'e.g. DRIVE CHAIN KIT 125';

  @override
  String get ejPedido450 => 'e.g. Order #450';

  @override
  String get ejPistonesFrenosValvulas => 'e.g. PISTONS, BRAKES, VALVES';

  @override
  String get ejPriorizaAlertasDeAltaRotacion =>
      'e.g. Prioritize fast-moving alerts, suggest reorders when fewer than 5 days of stock remain...';

  @override
  String get ejPvp => 'e.g. MSRP';

  @override
  String get ejRegimenComunFacturaPos =>
      'e.g. Standard Tax Regime · POS Receipt';

  @override
  String get ejSedeNorte => 'e.g. North Branch';

  @override
  String get ejSedeNorteRepuestos => 'e.g. North Branch · Spare Parts';

  @override
  String get ejSedePrincipal => 'e.g. Main Branch';

  @override
  String get ejSucursalNorteRegimenComun => 'e.g. North Branch · Tax Regime';

  @override
  String get ejVentasPorCategoriaMes => 'e.g. Sales by Category (Month)';

  @override
  String get ejecutarReglasAhora => 'Run rules now';

  @override
  String get ejecutivoOscuro => 'Executive Dark';

  @override
  String get elArchivoNoContieneDatosValidos =>
      'The file contains no valid data';

  @override
  String get elCarritoDeComprasEstaVacio => 'Shopping cart is empty';

  @override
  String get elCodigoSkuEsObligatorioSegun =>
      'Code / SKU is required by your settings';

  @override
  String get elCostoDeCompraEsObligatorio =>
      'Purchase cost is required by your settings';

  @override
  String elDescuentoVarSuperaTuLimite(String v0, String v1) {
    return 'Discount ($v0%) exceeds your PIN-free limit ($v1%). Enter supervisor PIN at confirmation.';
  }

  @override
  String get elEnlaceDeAccesoExpiroO =>
      'The access link expired or was already used. Sign in normally.';

  @override
  String get elEnlaceRapidoExpiroOYa =>
      'The quick link expired or was already used. Sign in normally.';

  @override
  String get elIncidenteYaFueReportadoAutomaticamente =>
      'The incident has been automatically reported to the technical team. Your data and sales are safe.';

  @override
  String get elPeriodoDeVigenciaYLos =>
      'The active term and grace period have ended.';

  @override
  String get elPinDebeTenerAlMenos => 'PIN must be at least 4 digits.';

  @override
  String get elPinDebeTenerExactamente6 => 'PIN must be exactly 6 digits';

  @override
  String get elPortalDeClientesB2bNo =>
      'The B2B Customer Portal is not enabled for this business.';

  @override
  String get elProducto => 'Product';

  @override
  String get elSistemaGuardaUnHistorialCifrado =>
      'The system keeps an encrypted password history: previously used passwords cannot be reused.';

  @override
  String get elStockDeTodosLosArticulos =>
      'Stock for all sold items will be restored automatically';

  @override
  String get eligeQueBloquesOperativosAparecenEn =>
      'Choose which operational blocks appear on your home screen. Your installed PWA at';

  @override
  String get eligeTuMetodoPreferidoParaRenovar =>
      'Choose your preferred method to renew your service instantly.';

  @override
  String get eliminacionesDelete => 'Deletions (DELETE)';

  @override
  String get eliminacionesHoy => 'Deletions today';

  @override
  String get eliminando => 'Deleting...';

  @override
  String get eliminar => 'Delete';

  @override
  String eliminarVar(String v0) {
    return 'Delete $v0';
  }

  @override
  String get eliminarCategoria2 => 'Delete category';

  @override
  String get eliminarCliente2 => 'Delete customer';

  @override
  String get eliminarContrasenaGuardada => 'Remove saved password';

  @override
  String get eliminarCredito => 'Delete credit';

  @override
  String get eliminarCredito2 => 'Delete Credit';

  @override
  String get eliminarDefinitivamente => 'Delete permanently';

  @override
  String get eliminarEncargado => 'Delete staff member';

  @override
  String get eliminarFoto => 'Remove photo';

  @override
  String get eliminarGasto => 'Delete expense';

  @override
  String get eliminarGasto2 => 'Delete Expense';

  @override
  String get eliminarMarca2 => 'Delete brand';

  @override
  String get eliminarPlantilla => 'Delete template';

  @override
  String get eliminarProducto => 'Delete product';

  @override
  String get eliminarProveedor2 => 'Delete supplier';

  @override
  String get eliminarVentaHechaPorError => 'Void Sale (Mistake)';

  @override
  String get email => 'Email';

  @override
  String get emailOrTaxIdDocument => 'Email or Tax ID / Document';

  @override
  String get emisionDeFacturasElectronicasNotasCredito =>
      'Issue electronic invoices, credit notes, and support documents (DIAN Direct UBL 2.1 or Factus API)';

  @override
  String get emisionElectronicaUbl21Directa =>
      'Direct UBL 2.1 electronic emission (.p12) or via Factus API with CUFE, XML, and credit notes.';

  @override
  String get emisionFiscal => 'Fiscal emission';

  @override
  String get emisionRapidaDesdeVentasRecientes =>
      'Quick Emission from Recent Sales';

  @override
  String get emitirAutomaticamenteAlVender => 'Auto-issue on sale';

  @override
  String get emitirFacturaElectronicaDianFactus =>
      'Emit E-Invoice (DIAN / Factus)';

  @override
  String get emitirFe => 'Issue E-Invoice';

  @override
  String get empleado => 'employee';

  @override
  String get empresa => 'Company';

  @override
  String get enAlistamientoProceso => 'In Preparation / Process';

  @override
  String get enCatalogo => 'in catalog';

  @override
  String get enLaBarraDeDireccionesArriba =>
      'in the top-right address bar (or in';

  @override
  String get enLaPestana => 'in the tab';

  @override
  String get enLinea => 'ONLINE';

  @override
  String get enRevision => 'In Review';

  @override
  String get enStock => 'In stock';

  @override
  String get enStockCritico => 'in critical stock';

  @override
  String get enTransito => 'In Transit';

  @override
  String get enWompiParaActivacionAutomaticaAl =>
      'in Wompi for instant automatic activation.';

  @override
  String get encargado => 'Staff';

  @override
  String encargadoVar(String v0) {
    return 'Staff · $v0';
  }

  @override
  String get encargadoSoloLectura => 'Staff · Read-only';

  @override
  String get encargadoCreadoConPermisosPersonalizados =>
      'Staff member created with custom permissions';

  @override
  String get encargadoEliminado => 'Staff member deleted';

  @override
  String get encargadoYPermisosActualizados =>
      'Staff member & permissions updated';

  @override
  String get encargados => 'Staff';

  @override
  String get encargadosActivos => 'Active staff';

  @override
  String get encargadosYParametrizacionDePermisos =>
      'Staff & Permissions Setup';

  @override
  String get encargadosYPermisos => 'Staff & Permissions';

  @override
  String get enfocadoSoloEnElAcceso => 'Focused on sign-in only';

  @override
  String get enlaceCopiado => 'Link copied.';

  @override
  String get enlaceDePagoCopiadoAlPortapapeles =>
      'Payment link copied to clipboard.';

  @override
  String get enlaceDePagoNoEncontradoO => 'Payment link not found or expired.';

  @override
  String get enlaceDeTuTiendaPublica => 'Your public store link';

  @override
  String get enlaceDelPortalB2bCopiado => 'B2B Portal link copied.';

  @override
  String get enlaceNoDisponible => 'Link unavailable';

  @override
  String get entendidoYAceptado => 'Understood & Accepted';

  @override
  String enterThe6DigitCodeSent(String v0) {
    return 'Enter the 6-digit code sent to $v0.';
  }

  @override
  String get entrar => 'Enter';

  @override
  String get entrarAAdministrarEsteNegocio => 'Enter to manage this branch';

  @override
  String get entrarAAdministrarEsteNegocioComo =>
      'Enter to manage this branch as SuperAdmin';

  @override
  String get entregada => 'Delivered';

  @override
  String get enviandoPin => 'Sending PIN...';

  @override
  String get enviando => 'Sending...';

  @override
  String get enviar => 'Send';

  @override
  String get enviarCierrePorCorreo => 'Send Daily Summary Email';

  @override
  String get enviarCodigoPin => 'Send PIN code';

  @override
  String get enviarComprobanteRenovarPorWhatsapp =>
      'Send receipt / Renew via WhatsApp';

  @override
  String get enviarComprobantePorWhatsapp => 'Send receipt via WhatsApp';

  @override
  String get enviarMensajePorWhatsapp => 'Send WhatsApp message';

  @override
  String get enviarPorWhatsapp => 'Send via WhatsApp';

  @override
  String get equipo => 'Team';

  @override
  String get error => 'Error';

  @override
  String get errorAlActualizarContrasena => 'Error updating password';

  @override
  String get errorAlActualizarElCredito => 'Error updating credit';

  @override
  String get errorAlActualizarGasto => 'Error updating expense';

  @override
  String get errorAlActualizarNegocioSoloEl =>
      'Error updating branch (owner only)';

  @override
  String get errorAlActualizarStock => 'Error updating stock';

  @override
  String get errorAlCambiarContrasena => 'Error changing password';

  @override
  String get errorAlCambiarCorreo => 'Error changing email';

  @override
  String get errorAlCargarAuditoria => 'Error loading audit log';

  @override
  String get errorAlCargarCategorias => 'Error loading categories';

  @override
  String get errorAlCargarClientes => 'Error loading customers';

  @override
  String get errorAlCargarDatos => 'Error loading data';

  @override
  String get errorAlCargarDisponibilidadDeProductos =>
      'Error loading product availability';

  @override
  String get errorAlCargarDocumentosComerciales =>
      'Error loading commercial documents.';

  @override
  String get errorAlCargarDuenosContratados =>
      'Error loading contracted owners';

  @override
  String get errorAlCargarEncargados => 'Error loading staff';

  @override
  String get errorAlCargarHistorial => 'Error loading history';

  @override
  String get errorAlCargarHistorialDeVentas => 'Error loading sales history';

  @override
  String get errorAlCargarInformeConsolidado =>
      'Error loading consolidated report';

  @override
  String get errorAlCargarMarcas => 'Error loading brands';

  @override
  String get errorAlCargarMetricasDelDashboard =>
      'Error loading dashboard metrics';

  @override
  String get errorAlCargarNegocios => 'Error loading branches';

  @override
  String get errorAlCargarPanelSuperadmin => 'Error loading SuperAdmin panel';

  @override
  String get errorAlCargarProveedores => 'Error loading suppliers';

  @override
  String get errorAlCargarVentas => 'Error loading sales';

  @override
  String get errorAlCrearElNegocio => 'Error creating branch';

  @override
  String get errorAlCrearNegocio => 'Error creating branch';

  @override
  String get errorAlEliminarCategoria => 'Error deleting category';

  @override
  String get errorAlEliminarCliente => 'Error deleting customer';

  @override
  String get errorAlEliminarElCredito => 'Error deleting credit';

  @override
  String get errorAlEliminarElLogo => 'Error removing logo';

  @override
  String get errorAlEliminarEncargado => 'Error deleting staff member';

  @override
  String get errorAlEliminarGasto => 'Error deleting expense';

  @override
  String get errorAlEliminarLaFoto => 'Error removing photo';

  @override
  String get errorAlEliminarLaVenta => 'Error voiding sale';

  @override
  String get errorAlEliminarMarca => 'Error deleting brand';

  @override
  String get errorAlEliminarNegocioSoloEl =>
      'Error deleting branch (owner only)';

  @override
  String get errorAlEliminarProducto => 'Error deleting product';

  @override
  String get errorAlEliminarProveedor => 'Error deleting supplier';

  @override
  String get errorAlEnviarElCodigoPin => 'Error sending PIN code';

  @override
  String get errorAlGenerarElArchivoExcel => 'Error generating Excel file';

  @override
  String get errorAlGenerarElArchivoPdf => 'Error generating PDF file';

  @override
  String get errorAlGenerarElBackup => 'Error generating backup';

  @override
  String get errorAlGuardar => 'Error saving';

  @override
  String get errorAlGuardarCategoria => 'Error saving category';

  @override
  String get errorAlGuardarCliente => 'Error saving customer';

  @override
  String get errorAlGuardarConfiguracionIa => 'Error saving AI configuration';

  @override
  String get errorAlGuardarConfiguracion => 'Error saving settings.';

  @override
  String get errorAlGuardarDueno => 'Error saving owner';

  @override
  String get errorAlGuardarEncargado => 'Error saving staff member';

  @override
  String get errorAlGuardarMarca => 'Error saving brand';

  @override
  String get errorAlGuardarProducto => 'Error saving product';

  @override
  String get errorAlGuardarProveedor => 'Error saving supplier';

  @override
  String get errorAlImportarElArchivoExcel => 'Error importing Excel file';

  @override
  String get errorAlIniciarSesion => 'Sign in failed';

  @override
  String get errorAlProcesarDevolucion => 'Error processing return';

  @override
  String get errorAlProcesarLaVenta => 'Error processing sale';

  @override
  String get errorAlRegistrarElAbono => 'Error recording payment';

  @override
  String get errorAlRegistrarGasto => 'Error recording expense';

  @override
  String get errorAlRegistrarLaDeuda => 'Error recording debt';

  @override
  String get errorAlRestablecerLaContrasena => 'Error resetting password';

  @override
  String get errorAlSincronizarVentaOffline => 'Error syncing offline sale';

  @override
  String get errorAlSubirElLogo => 'Error uploading logo';

  @override
  String get errorAlSubirImagen => 'Error uploading image';

  @override
  String get errorAlSubirLaImagenDe => 'Error uploading background image';

  @override
  String get errorCerrandoLasDemasSesiones =>
      'Error signing out other sessions.';

  @override
  String get errorConfirmandoPago => 'Error confirming payment.';

  @override
  String get errorCreandoPlantillaDeRol => 'Error creating role template.';

  @override
  String get errorCreandoResolucion => 'Error creating resolution.';

  @override
  String get errorDuranteLaImportacionMasiva => 'Error during bulk import.';

  @override
  String get errorEmitiendoNotaCredito => 'Error issuing Credit Note.';

  @override
  String get errorEnviandoPrueba => 'Error sending test.';

  @override
  String get errorGenerandoApiKey => 'Error generating API Key.';

  @override
  String get errorGuardandoConfiguracionFiscal =>
      'Error saving fiscal configuration.';

  @override
  String get errorGuardandoConsecutivo => 'Error saving sequence.';

  @override
  String get errorGuardandoPasarela => 'Error saving gateway.';

  @override
  String get errorProbandoConexionConLaPasarela =>
      'Error testing gateway connection.';

  @override
  String get errorReintentandoEnvio => 'Error retrying submission.';

  @override
  String get errorValidandoCertificadoP12 =>
      'Error validating .p12 certificate.';

  @override
  String get escalaVolumenAutomatica => 'Auto volume tier';

  @override
  String get escaladoTipografico => 'Typography Scale';

  @override
  String get escaneaCodigoDeBarrasOSku =>
      'Scan barcode or SKU and press Enter to add instantly...';

  @override
  String get escaneaElQrOTransfiereA =>
      'Scan the QR or transfer to the Bre-B key and send the receipt.';

  @override
  String get escaneaEsteCodigoQrOTransfiere =>
      'Scan this QR code or transfer using the Bre-B / Nequi key below:';

  @override
  String get escaner => 'Scanner';

  @override
  String get escribeElNombreOSkuDe =>
      'Enter a product name or SKU to search nearby stock.';

  @override
  String get escribeUnNombreParaLaPlantilla =>
      'Enter a name for the role template';

  @override
  String get esmeraldaPrecision => 'Precision Emerald';

  @override
  String get esquemaDeColor => 'Color scheme';

  @override
  String get esquemaDeColorAmbiental => 'Ambient Color Scheme';

  @override
  String get estaAccionEsPermanenteYEliminara =>
      'This action is permanent and will delete the item along with its associated batches.';

  @override
  String get estaAccionEsPermanenteYNo =>
      'This action is permanent and cannot be undone.';

  @override
  String get estaAccionRestauraraElStockDe =>
      'This action will restore stock for the selected items';

  @override
  String get estaFuncionalidadNoEstaHabilitadaPara =>
      'This feature is not enabled for your account. Contact the administrator to activate it.';

  @override
  String get estaSemana => 'This week';

  @override
  String get estaVentaSeraEliminadaDelHistorial =>
      'This sale will be removed from history and';

  @override
  String estaVentaTieneVarDiasLimite(String v0, String v1) {
    return 'This sale is $v0 days old (PIN-free limit: $v1 days). Enter supervisor PIN.';
  }

  @override
  String get estableceTu => 'Set your';

  @override
  String get establecerMiContrasena => 'Set My Password';

  @override
  String get estableciendoSesionSeguraIndependienteParaEste =>
      'Establishing an independent secure session for this subdomain.';

  @override
  String get estado => 'Status';

  @override
  String get estadoApi => 'API Status';

  @override
  String get estadoDePago => 'Payment Status';

  @override
  String get estadoDePuntos => 'Points Status';

  @override
  String get estadoDeStock => 'Stock Status';

  @override
  String get estadoDelServidor => 'Server Status';

  @override
  String get estadoSuscripcion => 'Subscription status';

  @override
  String estadoVar(String v0) {
    return 'Status: $v0';
  }

  @override
  String get estamosEnMantenimiento => 'Under Maintenance';

  @override
  String get estandar => 'Standard';

  @override
  String get estanteUbicacion => 'Shelf / Bin Location';

  @override
  String get estasUsando360partesEnModoAplicacion =>
      'You are using 360PARTES in native-accelerated desktop app mode. You have';

  @override
  String get esteAno => 'This year';

  @override
  String get esteCatalogoPublicoNoSeEncuentra =>
      'This public catalog is currently unavailable.';

  @override
  String get esteDuenoAunNoTieneSedes =>
      'This owner has no registered branches yet.';

  @override
  String get esteEnlaceYaNoSeEncuentra =>
      'This payment link is no longer active.';

  @override
  String get esteGastoImpactaraElBalanceNeto =>
      'This expense will affect net balance and total business expenses.';

  @override
  String esteGastoSuperaVarIngresaEl(String v0) {
    return 'This expense exceeds \$$v0. Enter supervisor PIN.';
  }

  @override
  String get esteMes => 'This month';

  @override
  String esteRepuestoEnOtrosNegociosVar(String v0) {
    return 'This item in other branches ($v0)';
  }

  @override
  String get esteSemestre => 'This semester';

  @override
  String get esteTrimestre => 'This quarter';

  @override
  String get estiloDePlantillaDeReciboPdf =>
      'Receipt/PDF template style for this branch';

  @override
  String get estiloVisual => 'Visual style';

  @override
  String get estiloVisualDePlantilla4Disenos =>
      'Visual template style (4 designs)';

  @override
  String get estiloVisualDelCodigoQr => 'QR code visual style';

  @override
  String get estrategiaDeDescuentoDeLotes => 'Batch deduction strategy';

  @override
  String get estructuraListaParaImportarComprobantesFv =>
      'Ready-to-import layout for FV (sales), FC (purchases), and CE (expenses) vouchers.';

  @override
  String get etapasConfigurablesPorProceso => 'Configurable Process Stages';

  @override
  String get etapasDelPipelineGuardadas => 'Pipeline stages saved.';

  @override
  String get etiqueta => 'Label';

  @override
  String get etiquetaBajoLaFirma => 'Label under signature';

  @override
  String get etiquetaDeMenuActualizada => 'Menu label updated';

  @override
  String get etiquetaSuperior => 'Top badge';

  @override
  String get etiquetaVisible => 'Display label';

  @override
  String get eurEuros => 'EUR — Euros';

  @override
  String get evaluando => 'Evaluating...';

  @override
  String get eventosFiltrados => 'Filtered events';

  @override
  String get eventosRegistrados => 'Recorded events';

  @override
  String eventosVar(String v0) {
    return 'Events: $v0';
  }

  @override
  String get eventos => 'events)';

  @override
  String get evolucionDeVentasYGanancias => 'Sales & Profit Trend';

  @override
  String get excel => 'Excel';

  @override
  String get exigirCedulaNitDelClientePara =>
      'Require customer Tax ID / National ID to invoice';

  @override
  String get exigirPinDeSupervisorParaAnulaciones =>
      'Require supervisor PIN for critical voids or returns';

  @override
  String get exigirPinEnGastosDesde => 'Require PIN for expenses from (\$)';

  @override
  String get exigirSeleccionarClienteRegistradoEnCada =>
      'Require selecting a registered customer on every sale';

  @override
  String get expandirMenu => 'Expand menu';

  @override
  String get exploraNuestroCatalogoActualizadoYHaz =>
      'Browse our live catalog and place your order directly.';

  @override
  String get exploraTransaccionesRecientesEmiteFacturasElectronicas =>
      'Browse recent transactions, issue e-invoices, and print receipts.';

  @override
  String get exportacionManualPostgresqlDump =>
      'Manual PostgreSQL export (.dump)';

  @override
  String get exportar => 'Export';

  @override
  String get exportarAExcel => 'Export to Excel';

  @override
  String get extenderVigencia => 'Extend validity';

  @override
  String get extra => 'Extra Large';

  @override
  String get extraGrande => 'Extra large';

  @override
  String get f12Cobrar => 'F12 Checkout';

  @override
  String get f2Buscar => 'F2 Search';

  @override
  String get f8Desc => 'F8 Disc.';

  @override
  String get factura => 'Invoice';

  @override
  String get facturaVenta => 'Invoice / Sale';

  @override
  String get facturaElectronica => 'Electronic Invoice';

  @override
  String facturaElectronicaVarEmitidaVar(String v0, String v1) {
    return 'Electronic invoice $v0 issued ($v1).';
  }

  @override
  String get facturacionBrutaDelPeriodo => 'Gross revenue for the period';

  @override
  String get facturacionDianFactus => 'DIAN / Factus E-Invoicing';

  @override
  String get facturacionElectronicaDianFactus =>
      'Electronic Invoicing (DIAN / Factus)';

  @override
  String get facturacionElectronicaDianDirectoFactus =>
      'Electronic Invoicing (DIAN Direct & Factus)';

  @override
  String get facturada => 'Invoiced';

  @override
  String get facturadaPos => 'Invoiced (POS)';

  @override
  String get facturar => 'Invoice';

  @override
  String get facturasRegistradas => 'Recorded invoices';

  @override
  String get factusApiColombiaOauth2 => 'Factus API Colombia (OAuth2)';

  @override
  String get falloLaPruebaSmtpRecuerdaGuardar =>
      'SMTP test failed. Remember to save first.';

  @override
  String get favoritos => 'Favorites';

  @override
  String get fecha => 'Date';

  @override
  String get fechaDeCredito => 'Credit Date';

  @override
  String get fechaDeVenta => 'Sale Date';

  @override
  String get fechaDelAbono => 'Payment Date';

  @override
  String get fechaLimite => 'Due Date';

  @override
  String get fechaVencimiento => 'Expiration date';

  @override
  String get fechaYHora => 'Date & Time';

  @override
  String get fechaYMonto => 'Date & Amount';

  @override
  String get fefoPrimeroEnVencerPrimeroEn => 'FEFO (First Expired, First Out)';

  @override
  String get ferreteriaYConstruccion => 'Hardware & Construction';

  @override
  String get fifoPrimeroEnEntrarPrimeroEn => 'FIFO (First In, First Out)';

  @override
  String get fijarEnFavoritosPos => 'Pin to POS favorites';

  @override
  String get fila => 'Row';

  @override
  String get filtrarPorDispositivoIpCiudadO =>
      'Filter by device, IP, city, or region...';

  @override
  String get filtrarPorFecha => 'Filter by date';

  @override
  String get filtrarPorNegocio => 'Filter by branch';

  @override
  String get fintechYGobierno => 'Fintech & Governance';

  @override
  String get fintechGeorreferenciacionGobiernoYParametrizacion =>
      'Fintech, Geolocation, Governance & Configuration';

  @override
  String get firmaAutorizadaGerencia => 'Authorized Signature / Management';

  @override
  String get fluidez60120Fps => 'Smooth 60/120 fps';

  @override
  String get fluidezNativa60120FpsVentana =>
      'Native 60/120 fps fluidity · Dedicated Windows window · Works offline';

  @override
  String get fluidezNativaDeTuNavegador => 'native browser smoothness';

  @override
  String get flujo => 'Flow';

  @override
  String get folio => 'Number';

  @override
  String get fondoClaro => 'Background (Light)';

  @override
  String get fondoOscuro => 'Background (Dark)';

  @override
  String get fondoClaro2 => 'Light background';

  @override
  String get fondoOscuro2 => 'Dark background';

  @override
  String get fondoOscuroGradienteDeMarca => 'Dark background + brand gradient';

  @override
  String get formatoDePapel => 'Paper format';

  @override
  String get formatoListoConEjemplosYColumnas =>
      'Ready format with examples & standard columns';

  @override
  String get formatoTabularFvFcEgCon =>
      'Tabular FV / FC / EG format with third-party Tax IDs, base, VAT, and notes.';

  @override
  String get formulariosPinYProcesos => 'Forms, PIN & Workflows';

  @override
  String get foto => 'Photo';

  @override
  String get fotoEliminadaCorrectamente => 'Photo removed successfully';

  @override
  String get fotoRetirada => 'Photo removed';

  @override
  String get fotoNombreYSku => 'Photo, name & SKU';

  @override
  String get fotografiaDelProducto => 'Product Photo';

  @override
  String get fuenteDeDatos => 'Data Source';

  @override
  String get fueraDeLinea => 'OFFLINE';

  @override
  String get ganancia => 'Profit';

  @override
  String get gananciaBruta => 'Gross Profit';

  @override
  String get gananciaBrutaMargen => 'Gross Profit (Margin)';

  @override
  String get gananciaDGastos => 'Profit after Expenses';

  @override
  String get ganancias => 'Profits';

  @override
  String get gananciasDGastos => 'Profit after Expenses';

  @override
  String get gananciasDespuesDeGastos => 'Profit After Expenses';

  @override
  String get garantia => 'Warranty';

  @override
  String get garantiaMeses => 'Warranty (months)';

  @override
  String get garantiaDe30DiasPresentandoEste =>
      '30-day warranty with this receipt...';

  @override
  String get garantiaPropiaDeSede => 'Branch-specific warranty';

  @override
  String get garantias => 'Warranties';

  @override
  String get gastoActualizadoExitosamente => 'Expense updated successfully';

  @override
  String get gastoEliminadoExitosamente => 'Expense deleted successfully';

  @override
  String get gastoRegistradoExitosamente => 'Expense recorded successfully';

  @override
  String get gastos => 'Expenses';

  @override
  String get gastos2 => 'Expenses';

  @override
  String get gastosAProveedores => 'Supplier Purchases';

  @override
  String get gastosDelMes => 'Monthly expenses';

  @override
  String get gastosGenerales => 'General Expenses';

  @override
  String get gastosHoy => 'Expenses today';

  @override
  String gastosMesVar(String v0) {
    return 'Monthly expenses: $v0';
  }

  @override
  String get gastosTotales => 'Total Expenses';

  @override
  String get gastosYCaja => 'Expenses & Cash';

  @override
  String get generaLlavesConPermisosAcotadosPara =>
      'Generate scoped keys to connect external systems without sharing your password.';

  @override
  String get generacionYDescargaManualDeRespaldos =>
      'Manual generation and download of database backups';

  @override
  String get generandoPago => 'Generating payment...';

  @override
  String get generando => 'Generating...';

  @override
  String get generarBackupDump => 'Generate Backup (.dump)';

  @override
  String get generarLinkQrDePagoOnline => 'Generate Online Payment Link / QR';

  @override
  String get generarLinkYQr => 'Generate Link & QR';

  @override
  String get geometriaDeBordes => 'Border radius';

  @override
  String get geometriaDeBordes2 => 'Border radius';

  @override
  String get georreferenciacion => 'Geolocation';

  @override
  String get georreferenciacionDeLaSede => 'Branch Geolocation:';

  @override
  String get georreferenciacionEnOpenstreetmapLeafletHazClic =>
      'Geolocation on OpenStreetMap (Leaflet) · Click the map or use real GPS to pin coordinates.';

  @override
  String get georreferenciacionYMapaDeSedes => 'Geolocation & Branch Map';

  @override
  String get gestion => 'Management';

  @override
  String get gestionDeCatalogoDeProductosPrecios =>
      'Product catalog, pricing, images, and stock management';

  @override
  String get gestionDeEncargados => 'Staff Management';

  @override
  String get gestionDeMarcasDelCatalogo => 'Catalog brand management';

  @override
  String get gestionMultiSede => 'Multi-Branch Management';

  @override
  String get gestionMultiTenantDuenosMatrizDe =>
      'Multi-tenant management, owners, module matrix, global audit, and AI.';

  @override
  String get gestionaCatalogoLotesFifoFefoPrecios =>
      'Manage catalog, FIFO/FEFO batches, cost/selling prices, industry attributes, and stock entries.';

  @override
  String get gestionaProductosLotesEntradasDeStock =>
      'Manage products, batches, stock entries, brands, and categories.';

  @override
  String get gestionar => 'Manage';

  @override
  String get gestionarDuenos => 'Manage Owners';

  @override
  String get global => 'Global';

  @override
  String get globalSinNegocio => 'Global / No branch';

  @override
  String get gobiernoYFiscal => 'Government & Tax';

  @override
  String get gradiente => 'Gradient';

  @override
  String get graficaCircularPie => 'Pie Chart';

  @override
  String get graficaDeBarras => 'Bar Chart';

  @override
  String get graficaDeLinea => 'Line Chart';

  @override
  String get graficasDeVentas => 'Sales Charts';

  @override
  String get grafitoAmbar => 'Graphite & Amber';

  @override
  String get grande => 'Large';

  @override
  String get groqApiKeyGsk => 'Groq API Key (gsk_...)';

  @override
  String get gskDejarVacioParaUsarLa =>
      'gsk_... (leave blank to use global key)';

  @override
  String get guardaCombinacionesFrecuentesParaAbrirlasEn =>
      'Save frequent combinations to reopen them in 1 click.';

  @override
  String get guardaTuNuevaApiKeySolo =>
      'Save your new API Key (shown only once):';

  @override
  String get guardadoAutomaticamente => 'Saved automatically';

  @override
  String get guardando => 'Saving';

  @override
  String get guardando2 => 'Saving...';

  @override
  String get guardar => 'Save';

  @override
  String get guardarCambios => 'Save changes';

  @override
  String get guardarCambios2 => 'Save Changes';

  @override
  String get guardarCombo => 'Save Bundle';

  @override
  String get guardarConfiguracion => 'Save Configuration';

  @override
  String get guardarConfiguracionFiscal => 'Save Fiscal Settings';

  @override
  String guardarConfiguracionFiscalEnVarSedes(String v0) {
    return 'Save Fiscal Settings to $v0 branches';
  }

  @override
  String get guardarConfiguracionGroq => 'Save Groq settings';

  @override
  String get guardarEntrada => 'Save stock entry';

  @override
  String get guardarEtapas => 'Save Stages';

  @override
  String get guardarGasto => 'Save Expense';

  @override
  String get guardarMatrizActualComoPlantilla =>
      'Save current matrix as template';

  @override
  String get guardarPasarelaCifradoFernet => 'Save Gateway (Fernet Encrypted)';

  @override
  String guardarPermisosDeVar(String v0) {
    return 'Save permissions for $v0';
  }

  @override
  String get guardarPin => 'Save PIN';

  @override
  String get guardarPoliticaBaseDeEmpleados => 'Save base employee policy';

  @override
  String get guardarProducto => 'Save Product';

  @override
  String get guardarResolucion => 'Save Resolution';

  @override
  String get guardarSede => 'Save Branch';

  @override
  String get guardarUbicacion => 'Save Location';

  @override
  String guardarUbicacionEnVar(String v0) {
    return 'Save location to $v0';
  }

  @override
  String guardarYAplicarATodosLos(String v0) {
    return 'Save & apply to all employees ($v0)';
  }

  @override
  String get guiaDeLecturaDeRegistros => 'Record reading guide';

  @override
  String get guiaDeLecturaDeRegistros2 => 'Record reading guide';

  @override
  String get habilitacionSandbox => 'Staging / Sandbox';

  @override
  String get habilitarTodos => 'Enable all';

  @override
  String haceVarDias(String v0) {
    return '$v0 days ago';
  }

  @override
  String haceVarH(String v0) {
    return '$v0 h ago';
  }

  @override
  String haceVarMin(String v0) {
    return '$v0 min ago';
  }

  @override
  String get hace1Dia => '1 day ago';

  @override
  String get haceUnosSegundos => 'a few seconds ago';

  @override
  String get hasta => 'To';

  @override
  String get hazClicAquiOArrastraEl => 'Click here or drag file (max 2 MB)';

  @override
  String get hazClicEnCadaPermisoPara =>
      'Click any permission to grant or restrict it for your employees.';

  @override
  String get hazClicEnCualquierArticuloDel =>
      'Click any catalog item or scan its barcode to start checking out.';

  @override
  String get hazClicEnElIconoDe =>
      'Click the Install icon (screen with arrow) in the top-right address bar.';

  @override
  String get hazClicEnElMapaOpenstreetmap =>
      'Click on OpenStreetMap to pin the branch\'s exact coordinates.';

  @override
  String get hazClicParaInsertarVariableDinamica =>
      'Click to insert dynamic variable:';

  @override
  String get hazClicParaSubirOReemplazar => 'Click to upload or replace photo';

  @override
  String get heredado => 'Inherited';

  @override
  String get heredarTarifaDefaultDelDueno => 'Inherit Owner default price list';

  @override
  String get historial => 'History';

  @override
  String get historialAntesDespues => 'Before/after history';

  @override
  String get historialDeGastos => 'Expense History';

  @override
  String get historialDeStock => 'Stock History';

  @override
  String get historialDeVentas => 'Sales History';

  @override
  String get historialProtegidoContraReutilizacion =>
      'History protected against reuse';

  @override
  String get historicoAcumulado => 'Cumulative history';

  @override
  String holaVar(String v0) {
    return 'Hello, $v0';
  }

  @override
  String holaQuieroRenovarVarDe360partes(String v0, String v1) {
    return 'Hello, I want to renew $v0 of 360PARTES for $v1.';
  }

  @override
  String get horaDeCierre => 'End time';

  @override
  String get horaDeInicio => 'Start time';

  @override
  String get hoy => 'Today';

  @override
  String get ibmPlex => 'IBM Plex';

  @override
  String get idRangoFactusOpcional => 'Factus Range ID (optional)';

  @override
  String get idVenta => 'Sale ID';

  @override
  String get identidad => 'Identity';

  @override
  String get identidadDeMarca => 'Brand Identity';

  @override
  String get identidadYLogo => 'Identity & Logo';

  @override
  String get identificacion => 'Identification';

  @override
  String get ilimitado => 'Unlimited';

  @override
  String get imagen => 'Image';

  @override
  String get imagenCargadaRecuerdaGuardarLosCambios =>
      'Image uploaded. Remember to save changes.';

  @override
  String get imagenDeFondoDelLogin => 'Login background image';

  @override
  String get imagenDeFondoDelLoginActualizada =>
      'Login background image updated';

  @override
  String get imagenDelProducto => 'Product Image';

  @override
  String get imagenSubidaCorrectamente => 'Image uploaded successfully';

  @override
  String get img => 'Img';

  @override
  String importacionListaVarCreadosVarActualizadosvar(
    String v0,
    String v1,
    String v2,
  ) {
    return 'Import complete: $v0 created, $v1 updated$v2.';
  }

  @override
  String get importacionMasivaDeProductosOnboardingExpress =>
      'Bulk Product Import (Express Onboarding)';

  @override
  String get importando => 'Importing...';

  @override
  String get importar => 'Import';

  @override
  String get importarCatalogoMasivoDesdeExcel =>
      'Bulk import catalog from Excel';

  @override
  String get importarExcel => 'Import Excel';

  @override
  String get imprimir => 'Print';

  @override
  String get imprimirEtiquetaCodigoDeBarras => 'Print barcode label';

  @override
  String get imprimirEtiquetaTermica => 'Print Thermal Label';

  @override
  String get imprimirPdf => 'Print PDF';

  @override
  String get imprimirRecibo => 'Print Receipt';

  @override
  String get impuestos => 'Taxes';

  @override
  String get impuestosIvaIgvItbis => 'Taxes (VAT / Sales Tax)';

  @override
  String get impuestosTicketsConsecutivosEncargadosPermisosMarca =>
      'Taxes, receipts, sequences, staff, permissions, branding, and business rules.';

  @override
  String get impulsadoPor => 'Powered by';

  @override
  String get inactiva => 'INACTIVE';

  @override
  String get inactiva2 => 'Inactive';

  @override
  String inactivasVar(String v0) {
    return 'Inactive ($v0)';
  }

  @override
  String get inactivo => 'Inactive';

  @override
  String get inactivo2 => 'INACTIVE';

  @override
  String get incluirFirmaAutorizadaYOSello =>
      'Include authorized signature and/or stamp';

  @override
  String get incrementarStock => 'Add Stock';

  @override
  String get indicaElNombreDelClientePara =>
      'Enter the customer name to continue.';

  @override
  String get indicadoresFinancierosValoracionDeStockY =>
      'Financial KPIs, inventory valuation, and real-time multi-branch control';

  @override
  String get industria => 'Industry';

  @override
  String get informeExcelDescargadoCorrectamente =>
      'Excel report downloaded successfully';

  @override
  String get informeGeneral => 'General Report';

  @override
  String get informeGeneralConsolidado => 'Consolidated General Report';

  @override
  String get informeGeneralDeNegocios => 'General Business Report';

  @override
  String get informePdfDescargadoCorrectamente =>
      'PDF report downloaded successfully';

  @override
  String get ingresaAlMenos1CantidadA => 'Enter at least 1 unit to return';

  @override
  String get ingresaAlMenos2Caracteres => 'Enter at least 2 characters';

  @override
  String ingresaElCodigoDe6Digitos(String v0) {
    return 'Enter the 6-digit code sent to $v0.';
  }

  @override
  String get ingresaElCodigoDe6Digitos2 => 'Enter the 6-digit code.';

  @override
  String get ingresaElNombreDelProductoPara =>
      'Enter the product name to continue.';

  @override
  String get ingresaElPinDelSupervisorDueno => 'Enter supervisor / owner PIN';

  @override
  String get ingresaLaContrasenaTemporal => 'Enter temporary password';

  @override
  String get ingresaTuCorreoElectronicoYTe =>
      'Enter your email address and we will send you a verification PIN.';

  @override
  String get ingresaTuNombreParaGenerarEl =>
      'Enter your name to generate the payment link.';

  @override
  String get ingresaUnCorreoElectronicoValido => 'Enter a valid email address';

  @override
  String get ingresaUnProductoYPresionaBuscar =>
      'Enter a product and click search to sort branches by distance (km).';

  @override
  String get ingresandoATuPortalAislado => 'Entering your isolated portal...';

  @override
  String get ingreseUnMontoValido => 'Enter a valid amount';

  @override
  String get ingreseUnaCantidadValida => 'Enter a valid quantity';

  @override
  String get ingreseUnaDescripcion => 'Enter a description';

  @override
  String get ingresosPorMedioDePagoEn => 'Revenue by payment method in period';

  @override
  String iniciadoVarFinalizadoVar(String v0, String v1) {
    return 'Started: $v0 | Ended: $v1';
  }

  @override
  String get iniciandoCopiaDeSeguridad => 'Starting backup...';

  @override
  String get iniciarSesion => 'Sign In';

  @override
  String get inicio => 'Home';

  @override
  String get inicioUltimaActividad => 'Started · Last activity';

  @override
  String get iniciosDeSesionLogin => 'Logins (LOGIN)';

  @override
  String get iniciosDeSesionHoy => 'logins today';

  @override
  String get inspectorDeAuditoria => 'Audit Inspector';

  @override
  String get instalando => 'Installing...';

  @override
  String get instalar360partes => 'Install 360PARTES';

  @override
  String get instalar360partesComoAppDeEscritorio =>
      'Install 360PARTES as Windows Desktop App (60/120fps · Offline Mode)';

  @override
  String get instalarAppDeEscritorioAhora => 'Install Desktop App now';

  @override
  String get instalarEnWindowsEn2Segundos =>
      'Install on Windows in 2 seconds (Recommended)';

  @override
  String get instruccionesDeNegocioParaElCopiloto =>
      'Business instructions for AI Copilot';

  @override
  String get instruccionesParaElCliente => 'Instructions for customer';

  @override
  String get integracionFiscalAdministradaPor360partes =>
      'Fiscal Integration Managed by 360PARTES';

  @override
  String get integritySecretWompi => 'Integrity Secret (Wompi)';

  @override
  String get inteligenciaArtificial => 'Artificial Intelligence';

  @override
  String get inventario => 'Inventory';

  @override
  String get inventarioProductos => 'Inventory / Products';

  @override
  String get inventarioDeProductos => 'Product Inventory';

  @override
  String get inventarioSinAlertasCriticas =>
      'Inventory with no critical alerts.';

  @override
  String inventarioYVar(String v0) {
    return 'Inventory & $v0';
  }

  @override
  String get inventarioYCatalogo => 'Inventory & Catalog';

  @override
  String get inventarioYLotes => 'Inventory & Batches';

  @override
  String get inventarioYProductos => 'Inventory & Products';

  @override
  String get inversionEnInventario => 'Inventory Investment';

  @override
  String get invertido => 'Reversed';

  @override
  String get invoices => 'Invoices';

  @override
  String get ipYUbicacion => 'IP & Location';

  @override
  String get irAlInicioDeSesion => 'Go to sign in';

  @override
  String get irAlInicioDeSesion2 => 'Go to sign in →';

  @override
  String get item => 'item';

  @override
  String get itemPlural => 'Item (plural)';

  @override
  String get itemSingular => 'Item (singular)';

  @override
  String get items => 'Items';

  @override
  String get itemsPlural => 'Items (plural)';

  @override
  String get itemsDelDocumento => 'Document items';

  @override
  String get itemsYPrecios => 'Items & Prices';

  @override
  String get ivaGeneradoNeto => 'VAT Generated / Net';

  @override
  String get jpgPngOWebpOptimizado => 'Optimized JPG, PNG, or WebP';

  @override
  String get kanban => 'Kanban';

  @override
  String get kilometraje => 'Mileage';

  @override
  String get laContrasenaDebeTenerAlMenos =>
      'Password must be at least 6 characters';

  @override
  String get laFotografiaDelProductoEsObligatoria =>
      'Product photo is required by your settings';

  @override
  String get laNuevaContrasenaDebeTenerAl =>
      'New password must be at least 6 characters';

  @override
  String get lasContrasenasNoCoinciden => 'Passwords do not match';

  @override
  String get lasContrasenasNoCoinciden2 => 'Passwords do not match.';

  @override
  String get lasContrasenasNuevasNoCoinciden => 'New passwords do not match.';

  @override
  String get lasCredencialesSensiblesTokensFactusLlaves =>
      'Sensitive credentials (Factus tokens, gateway keys, digital certificates';

  @override
  String get lasUnidadesVendidasRegresaranAlInventario =>
      'sold units will return to inventory';

  @override
  String get lat => 'Lat';

  @override
  String get leyEstatutaria1581De2012Decreto =>
      'Statutory Law 1581 of 2012 · Decree 1377 of 2013 · 360PARTES Cloud ERP';

  @override
  String get libroCompletoDeVentasComprasGastos =>
      'Full sales, purchases, expenses, VAT, and CUFE ledger in 3 Excel sheets or CSV.';

  @override
  String get libroContableEstandar => 'Standard Accounting Ledger';

  @override
  String libroExcelVarDescargado(String v0) {
    return 'Excel workbook ($v0) downloaded.';
  }

  @override
  String get licenciaBasePerpetuaClienteFundador =>
      'Perpetual Base License (Founder Client)';

  @override
  String get licenciaBasePerpetuaModulosAddOn =>
      'Perpetual Base License + Add-on Modules (Founder Clients):';

  @override
  String get limiteMaximoDeEncargadosVacioIlimitado =>
      'Max staff limit (blank = unlimited)';

  @override
  String get limiteMaximoDeNegociosVacioIlimitado =>
      'Max branches limit (blank = unlimited)';

  @override
  String limiteMensualVarUsadas(String v0) {
    return 'Monthly limit ($v0 used)';
  }

  @override
  String get limpiar => 'Clear';

  @override
  String get limpiarBusqueda => 'Clear search';

  @override
  String get limpiarChat => 'Clear chat';

  @override
  String get limpiarFechas => 'Clear dates';

  @override
  String get limpiarFiltros => 'Clear filters';

  @override
  String get limpiarRango => 'Clear range';

  @override
  String get limpiarRangoDeFechas => 'Clear date range';

  @override
  String get limpiarSeleccion => 'Clear selection';

  @override
  String get lineaGuiaHorizontalQueSigueEl =>
      'Horizontal guide line following the cursor to read tables and inventories.';

  @override
  String get lineaGuiaHorizontalQueSigueEl2 =>
      'Horizontal guide line following the cursor to read tables.';

  @override
  String get linkCanceladoYReservasLiberadas =>
      'Link cancelled and reservations released.';

  @override
  String get linkDePago => 'Payment link';

  @override
  String linkDePagoVarCreadoY(String v0, String v1) {
    return 'Payment link $v0 created & copied: $v1';
  }

  @override
  String linkDePagoVarCreado(String v0) {
    return 'Payment link $v0 created.';
  }

  @override
  String get linksYQr => 'Links & QR';

  @override
  String get lista => 'List';

  @override
  String get listaDePrecios => 'Price List';

  @override
  String get listaDePreciosAsignadaPos => 'Assigned Price List (POS)';

  @override
  String get listaDePreciosPredeterminadaEnPos =>
      'Default POS price list for this branch';

  @override
  String get listaDesplegable => 'Dropdown';

  @override
  String get listaDetallada => 'Detailed list';

  @override
  String get listaParaEntrega => 'Ready for Delivery';

  @override
  String get listasDePrecios => 'Price Lists';

  @override
  String get listasDePreciosYTarifasPor => 'Price Lists & Volume Tiers';

  @override
  String get listoParaEmitir => 'Ready to issue';

  @override
  String get llaveActualConfigurada => 'Current key configured:';

  @override
  String get llaveBreBNequiCuenta => 'Bre-B / Nequi / Account Key';

  @override
  String get llaveBreBNequiTransferencia => 'Bre-B / Nequi / Transfer Key';

  @override
  String llaveVar(String v0) {
    return 'Key: $v0';
  }

  @override
  String get lng => 'Lng';

  @override
  String get loQueDesactivesAquiSeHereda =>
      'Anything left disabled here automatically inherits from your global Owner settings.';

  @override
  String get localizacionMonedaYPortalWhiteLabel =>
      'Localization, Currency & White-Label Portal';

  @override
  String get loginsHoy => 'Logins today';

  @override
  String get logoActualizado => 'Logo updated';

  @override
  String get logoAplicado => 'Logo applied';

  @override
  String get logoDeLaPlataformaOpcional => 'Platform logo (optional)';

  @override
  String get logoDeSedeCargadoPulsaGuardar =>
      'Branch logo uploaded. Click Save Branch.';

  @override
  String get logoEliminado => 'Logo removed';

  @override
  String get logoEliminadoCorrectamente => 'Logo removed successfully';

  @override
  String get logoEnElQrEstiloMarca => 'Logo in QR (brand style)';

  @override
  String get logoPropioWhatsappYHorariosDe =>
      'Custom logo, WhatsApp & hours for this branch';

  @override
  String get logoRetiradoGuardaParaAplicarCambios =>
      'Logo removed. Save to apply changes.';

  @override
  String get logoSede => 'Branch logo';

  @override
  String get logoSubidoCorrectamente => 'Logo uploaded successfully';

  @override
  String get losModulosAddOn => 'the Add-on modules';

  @override
  String get losPreciosDeLosProductosYa =>
      'Product prices already include tax (VAT included)';

  @override
  String get losProductosDeEsteComboNo =>
      'Items in this bundle have no available stock.';

  @override
  String get lote => 'BATCH';

  @override
  String get lote2 => 'Batch #';

  @override
  String loteVar(String v0) {
    return 'Batch #$v0';
  }

  @override
  String lotesVar(String v0) {
    return 'Batches: $v0';
  }

  @override
  String get loyaltyPoints => 'Loyalty Points';

  @override
  String get lunVie => 'Mon - Fri';

  @override
  String get manejoDeLotesDiferenciadosPorCosto =>
      'Manage batches differentiated by cost and selling price';

  @override
  String get manipularRegistros => 'Modify records';

  @override
  String get manual => 'Manual';

  @override
  String get mapaDeSedes => 'Branch Map';

  @override
  String get mapaDeSedesYStockCercano => 'Branch Map & Nearby Stock';

  @override
  String get mapaDeSedesYStockPor => 'Branch Map & Nearby Stock';

  @override
  String get mapaGlobalDeSedesYPaises => 'Global Branches & Countries Map';

  @override
  String get mapaGlobalYPaises => 'Global Map & Countries';

  @override
  String get marca => 'Brand';

  @override
  String get marcaActualizadaExitosamente => 'Brand updated successfully';

  @override
  String get marcaConfigurada => 'Configured brand';

  @override
  String get marcaCreadaExitosamente => 'Brand created successfully';

  @override
  String get marcaDeAguaDeFondo => 'Background watermark';

  @override
  String get marcaEliminada => 'Brand deleted';

  @override
  String get marcaCategoriaYSedes => 'Brand, category & branches';

  @override
  String marcaVar(String v0) {
    return 'Brand: $v0';
  }

  @override
  String get marcarComoLeida => 'Mark as read';

  @override
  String get marcarTodo => 'Select all';

  @override
  String get marcarTodos => 'Select all';

  @override
  String get marcas => 'Brands';

  @override
  String get margenEst => 'Est. Margin';

  @override
  String get margenPotencialInventario => 'Potential Inventory Margin';

  @override
  String get margenProyectado => 'Projected margin';

  @override
  String get margenProyectado2 => 'Projected Margin';

  @override
  String get margenRealSobreCostoDeLote => 'Real margin over batch cost';

  @override
  String get margenSugerido => 'Suggested margin (%)';

  @override
  String get mas => 'More';

  @override
  String get mas2 => 'More';

  @override
  String get matrizDePermisos => 'Permissions Matrix';

  @override
  String get matrizGranularDePermisosRecursoAccion =>
      'Granular Permissions Matrix (Resource × Action) — enforced on API, Web & Mobile:';

  @override
  String get maxVentaEnPts => 'Max. sale via pts (%)';

  @override
  String mayoristaVar(String v0) {
    return 'Wholesale: $v0';
  }

  @override
  String memoriaAprendidaVar(String v0) {
    return 'Learned memory ($v0)';
  }

  @override
  String get memoriaAprendidaDeTusNegocios =>
      'Learned memory from your branches';

  @override
  String get menuGuardarYCompartirInstalar => 'Menu ☰ → Save & share → Install';

  @override
  String get menuLateralSidebarYVocabularioDel =>
      'Sidebar Menu & Business Vocabulary';

  @override
  String get menuLateralRestablecidoANombresPor =>
      'Sidebar menu reset to default names.';

  @override
  String get mercadoPagoLatam => 'Mercado Pago (LATAM)';

  @override
  String get mes => 'Month';

  @override
  String get mesAnterior => 'Last month';

  @override
  String get metodo => 'Method';

  @override
  String get metodoDePago => 'Payment method';

  @override
  String get metodoDePago2 => 'Payment Method';

  @override
  String get metodosDePagoPos => 'POS Payment Methods';

  @override
  String get metrica => 'Metric';

  @override
  String get miCuenta => 'My Account';

  @override
  String get miGps => 'My GPS';

  @override
  String get miMarca => 'My Brand';

  @override
  String get miNegocio => 'My Branch';

  @override
  String get miPlanYApariencia => 'My Plan & Appearance';

  @override
  String get miPlanYPermisos => 'My Plan & Permissions';

  @override
  String get miPlanPermisosYApariencia => 'My Plan, Permissions & Appearance';

  @override
  String get miSeguridadYActividad => 'My security & activity';

  @override
  String get miSistemaPermisosYApariencia =>
      'My System, Permissions & Appearance';

  @override
  String get miSuscripcionSaas => 'my SaaS subscription';

  @override
  String get minPuntosCanje => 'Min. redeem points';

  @override
  String get minimizar => 'Minimize';

  @override
  String get minimo6Caracteres => 'At least 6 characters';

  @override
  String get minimo8Caracteres => 'At least 8 characters';

  @override
  String misVar(String v0) {
    return 'My $v0';
  }

  @override
  String get misPermisosDelPlanDueno => 'My Plan Permissions (Owner)';

  @override
  String get misReportesGuardados => 'My Saved Reports';

  @override
  String get modelo => 'Model';

  @override
  String get modeloCompatible => 'Compatible model';

  @override
  String get modeloGroq => 'Groq Model';

  @override
  String get modificaLaFechaCategoriaDescripcionO =>
      'Edit expense date, category, description, or amount';

  @override
  String get modificacionesUpdate => 'Edits (UPDATE)';

  @override
  String get modificacionesHoy => 'Edits today';

  @override
  String get modo => 'Mode';

  @override
  String get modoAltoContraste => 'High Contrast Mode';

  @override
  String get modoColor => 'Color mode';

  @override
  String get modoDeColor => 'Color mode';

  @override
  String get modoDeConexion => 'Connection Mode';

  @override
  String get modoMantenimientoLocal => 'Local Maintenance Mode';

  @override
  String modoMasivoActivoLosCambiosSe(String v0) {
    return 'Bulk mode active · Changes will apply to $v0 branches at once';
  }

  @override
  String get modoOfflineActivo => 'Offline Mode Active';

  @override
  String get modoPosOfflineActivo => 'Offline POS Mode active';

  @override
  String get moduloNoHabilitado => 'Module not enabled';

  @override
  String get modulos => 'Modules';

  @override
  String modulosVarVar(String v0, String v1) {
    return 'Modules ($v0/$v1)';
  }

  @override
  String get modulosActivos => 'Active modules:';

  @override
  String get modulosHabilitados => 'Enabled modules';

  @override
  String get modulosPermitidosParaEmpleados =>
      'Allowed modules for employees (';

  @override
  String get moneda => 'Currency';

  @override
  String get monedaPrincipal => 'Primary currency';

  @override
  String get monitorDeDocumentos => 'Document Monitor';

  @override
  String monitorDeDocumentosVar(String v0) {
    return 'Document Monitor ($v0)';
  }

  @override
  String get monitorFiscal => 'Fiscal monitor';

  @override
  String get monitorGlobalDeWompiPseNequi =>
      'Global monitor for Wompi (PSE/Nequi/Bre-B), Mercado Pago, Stripe, QR links, and automatic online sales.';

  @override
  String get monitorOmnicanal => 'Omnichannel monitor';

  @override
  String get monto => 'Amount';

  @override
  String get montoSiEsLibre => 'Amount (if custom)';

  @override
  String get montoDelGasto => 'Expense Amount';

  @override
  String get montoTotal => 'Total Amount';

  @override
  String get mostrando => 'Showing';

  @override
  String mostrandoLasPrimeras25DeVar(String v0) {
    return 'Showing first 25 of $v0 rows...';
  }

  @override
  String get mostrarCampoDeDescuentoManualEn =>
      'Show manual discount field in POS';

  @override
  String get mostrarCampoDeNotasObservacionesEn =>
      'Show notes/remarks field in POS';

  @override
  String get mostrarCodigoSku => 'Show code / SKU';

  @override
  String get mostrarCopilotoIa => 'Show AI Copilot';

  @override
  String get mostrarDireccion => 'Show address';

  @override
  String get mostrarLogo => 'Show logo';

  @override
  String get mostrarLogoEnMiniatura => 'Show mini logo';

  @override
  String get mostrarMas => 'Show more';

  @override
  String get mostrarMenos => 'Show less';

  @override
  String get mostrarNitRuc => 'Show Tax ID';

  @override
  String get mostrarNombreMarca => 'Show brand name';

  @override
  String get mostrarNombreProducto => 'Show product name';

  @override
  String get mostrarPrecioVenta => 'Show selling price';

  @override
  String get mostrarPreciosDeVenta => 'Show selling prices';

  @override
  String get mostrarProductosAgotados => 'Show out-of-stock products';

  @override
  String get mostrarQr => 'Show QR';

  @override
  String get mostrarSoloProductosConStockDisponible =>
      'Show only in-stock products';

  @override
  String get mostrarSolo => 'Show only:';

  @override
  String get mostrarTarjetasInformativasEnLaPortada =>
      'Show info cards on cover';

  @override
  String get mostrarTelefono => 'Show phone';

  @override
  String get mostrarUOcultarEnMenuLateral => 'Show or hide in sidebar';

  @override
  String get mostrarUnidadesDisponibles => 'Show available units';

  @override
  String get motivo => 'Reason';

  @override
  String get motivoDeDevolucionOpcional => 'Return Reason (Optional)';

  @override
  String get motorDeFacturacionElectronica => 'Electronic Invoicing Engine';

  @override
  String get motorDeInteligenciaArtificialGroq => 'AI Engine — Groq';

  @override
  String get motorNativoSinCapaPesadaNi =>
      'Native engine with zero bloat or lag.';

  @override
  String get movil => 'MOBILE';

  @override
  String get movil2 => 'MOBILE';

  @override
  String get movimiento => 'Movement';

  @override
  String get movimientoReducido => 'Reduced motion';

  @override
  String get movimientoReducido2 => 'Reduced Motion';

  @override
  String get muestraLos3BloquesDeBeneficios =>
      'Shows the 3 benefit blocks (Multi-Warehouse, Payments/DIAN, Audit).';

  @override
  String get multiBodega => 'Multi-Warehouse';

  @override
  String get multiInventarioGlobal => 'Global multi-inventory';

  @override
  String get multiMoneda => 'Multi-Currency';

  @override
  String get municipioDane => 'DANE Municipality';

  @override
  String get mxnPesosMexicanos => 'MXN — Mexican Pesos';

  @override
  String get nResolucionDian => 'DIAN Resolution No.';

  @override
  String get navAccounting => 'Accounting Bridge';

  @override
  String get navAnalytics => 'BI Analytics';

  @override
  String get navAvailability => 'Global Stock';

  @override
  String get navBiBuilder => 'BI Builder';

  @override
  String get navBrands => 'Brands';

  @override
  String get navCategories => 'Categories';

  @override
  String get navConfig => 'Settings';

  @override
  String get navCustomers => 'Customers';

  @override
  String get navFiscal => 'E-Invoicing DIAN/Factus';

  @override
  String get navGeoMap => 'Branch Map';

  @override
  String get navHome => 'Home';

  @override
  String get navInventoryGroup => 'Inventory';

  @override
  String get navManagementGroup => 'Management';

  @override
  String get navMore => 'More';

  @override
  String get navMyPlan => 'My Plan & Branding';

  @override
  String get navPayments => 'Online Payments & QR';

  @override
  String get navPos => 'Point of Sale';

  @override
  String get navPurchases => 'Purchases & Expenses';

  @override
  String get navQuotes => 'Quotes & Orders';

  @override
  String get navReturns => 'Returns';

  @override
  String get navSessions => 'Sessions & Devices';

  @override
  String get navSettings => 'Settings';

  @override
  String get navShowLess => 'Show less';

  @override
  String get navSuppliers => 'Suppliers';

  @override
  String get necesitasConexionAInternetParaDescargar =>
      'Internet connection required to download the initial offline cache.';

  @override
  String get negocio => 'Branch';

  @override
  String get negocio2 => 'Branch';

  @override
  String get negocioPlural => 'Branch (plural)';

  @override
  String get negocioSingular => 'Branch (singular)';

  @override
  String negocioActivoVar(String v0) {
    return 'Active branch: $v0';
  }

  @override
  String get negocioActualizado => 'Branch updated';

  @override
  String negocioCreadoParaVar(String v0) {
    return 'Branch created for $v0';
  }

  @override
  String get negocioEliminado => 'Branch deleted';

  @override
  String get negocios => 'Branches';

  @override
  String get negociosPlural => 'Branches (plural)';

  @override
  String get negociosSedes => 'Branches / Stores';

  @override
  String get negociosSucursales => 'Branches / Locations';

  @override
  String get negociosActivos => 'Active branches';

  @override
  String get negociosActivos2 => 'Active branches';

  @override
  String get negociosConsultados => 'Branches queried';

  @override
  String get negociosDeEsteDueno => 'Branches of this owner';

  @override
  String get negociosYSedes => 'Branches & Stores';

  @override
  String negociosYSedesVar(String v0) {
    return 'Branches & Stores ($v0)';
  }

  @override
  String get nitDocumento => 'Tax ID / Document';

  @override
  String get nitRut => 'Tax ID / RUT';

  @override
  String get nitRutOpcional => 'NIT / RUT (Optional)';

  @override
  String get nitEmisorSinDv => 'Issuer Tax ID (no check digit)';

  @override
  String get noHayCamposPersonalizadosConfiguradosPara =>
      'No custom fields configured for this entity. Use \"Add Field\" or a quick preset.';

  @override
  String get noHayCategoriasRegistradas => 'No categories registered';

  @override
  String get noHayClientesRegistrados => 'No customers registered';

  @override
  String get noHayCreditosFinalizados => 'No completed credits';

  @override
  String get noHayDatosParaExportar => 'No data to export';

  @override
  String get noHayDeudasPendientes => 'No pending debts';

  @override
  String get noHayGastosRegistrados => 'No expenses recorded';

  @override
  String get noHayMarcasRegistradas => 'No brands registered';

  @override
  String get noHayMasStockDisponible => 'No more stock available';

  @override
  String get noHayMovimientosRegistrados => 'No movements recorded.';

  @override
  String get noHayNotificacionesRegistradasAun => 'No notifications yet.';

  @override
  String get noHayPasarelasConfiguradasPuedesCrear =>
      'No gateways configured. You can create Direct QR links or connect Wompi/Mercado Pago/Stripe.';

  @override
  String get noHayProveedoresRegistrados => 'No suppliers registered';

  @override
  String get noHayVentasQueCoincidanCon => 'No sales match your search';

  @override
  String get noHayVentasRegistradasEnEl =>
      'No sales recorded in the selected range.';

  @override
  String get noNecesitasCrearContrasenaManualmenteSe =>
      'No need to create a password manually: temporary password';

  @override
  String get noPudeCompletarTuSolicitudEn =>
      'Could not complete your request right now.';

  @override
  String get noSeEncontraronArticulosConEstos =>
      'No items found with these filters.';

  @override
  String get noSeEncontraronDuenosContratados => 'No contracted owners found';

  @override
  String get noSeEncontraronEventosDeAuditoria =>
      'No audit events match the applied filters.';

  @override
  String get noSeEncontraronFilasValidasVerifica =>
      'No valid rows found (make sure a \"Name\" column exists).';

  @override
  String get noSeEncontraronNegociosActivos => 'No active branches found';

  @override
  String get noSeEncontraronProductosConEse =>
      'No products found matching that search.';

  @override
  String get noSeEncontraronProductosConLos =>
      'No products found with applied filters';

  @override
  String get noSeEncontraronProductosDisponibles =>
      'No available products found';

  @override
  String get noSeEncontraronRegistrosDeSesiones =>
      'No session records found with these filters.';

  @override
  String get noSeEncontraronVentas => 'No sales found';

  @override
  String get noSeEncontraronVentasParaEste => 'No sales found for this filter';

  @override
  String get noSeEncontroStockGeolocalizadoEn =>
      'No geolocated stock found within that radius.';

  @override
  String get noSePudieronCargarLasSesiones => 'Could not load sessions.';

  @override
  String get noSePudieronCargarLosPermisos =>
      'Could not load employee permissions';

  @override
  String get noSePudieronEvaluarLasReglas => 'Could not evaluate rules.';

  @override
  String get noSePudieronGuardarLasEtapas => 'Could not save stages.';

  @override
  String get noSePudieronGuardarLosOverrides =>
      'Could not save branch overrides.';

  @override
  String get noSePudieronGuardarLosPermisos => 'Could not save permissions';

  @override
  String get noSePudieronSincronizarLosRangos =>
      'Could not sync Factus ranges.';

  @override
  String get noSePudoActualizarElEstado => 'Could not update status.';

  @override
  String get noSePudoActualizarLaContrasena => 'Could not update password.';

  @override
  String get noSePudoActualizarVisibilidad => 'Could not update visibility.';

  @override
  String get noSePudoCancelar => 'Could not cancel.';

  @override
  String get noSePudoCargarElResumen => 'Could not load accounting summary.';

  @override
  String get noSePudoCargarLaConfiguracion =>
      'Could not load operational settings.';

  @override
  String get noSePudoCargarLaInformacion => 'Could not load system information';

  @override
  String get noSePudoCerrarEsaSesion => 'Could not sign out that session.';

  @override
  String get noSePudoCompletarElAcceso => 'Could not complete sign-in';

  @override
  String get noSePudoConsultarStockCercano => 'Could not query nearby stock.';

  @override
  String get noSePudoConvertirEnVenta => 'Could not convert to sale.';

  @override
  String get noSePudoCrearElCombo => 'Could not create bundle.';

  @override
  String get noSePudoCrearElCupon => 'Could not create coupon.';

  @override
  String get noSePudoDescargarElXml => 'Could not download DIAN XML.';

  @override
  String get noSePudoEjecutarElReporte => 'Could not run BI report.';

  @override
  String get noSePudoEliminarLaPlantilla => 'Could not delete template';

  @override
  String get noSePudoEliminar => 'Could not delete.';

  @override
  String get noSePudoEmitirLaFactura => 'Could not issue electronic invoice.';

  @override
  String get noSePudoEnlazarLaSesion => 'Could not link session';

  @override
  String get noSePudoEnviarElCierre => 'Could not send daily closing.';

  @override
  String get noSePudoEnviarElCodigo => 'Could not send code.';

  @override
  String get noSePudoGenerarElArchivo => 'Could not generate CSV file.';

  @override
  String get noSePudoGenerarElLibro => 'Could not generate Excel workbook.';

  @override
  String get noSePudoGenerarElLink => 'Could not generate payment link.';

  @override
  String get noSePudoGuardarElDocumento => 'Could not save document.';

  @override
  String get noSePudoGuardarElPin => 'Could not save PIN.';

  @override
  String get noSePudoGuardarElReporte => 'Could not save report.';

  @override
  String get noSePudoGuardarLaEtiqueta => 'Could not save label.';

  @override
  String get noSePudoGuardarLaPersonalizacion => 'Could not save customization';

  @override
  String get noSePudoGuardarLaPlantilla => 'Could not save template';

  @override
  String get noSePudoGuardarLaUbicacion => 'Could not save branch location.';

  @override
  String get noSePudoGuardarLaUbicacion2 => 'Could not save branch location.';

  @override
  String get noSePudoIniciarElPago => 'Could not start online payment.';

  @override
  String get noSePudoLeerElArchivo =>
      'Could not read Excel file. Make sure it is .xlsx, .xls, or .csv.';

  @override
  String get noSePudoObtenerLaUbicacion => 'Could not obtain location.';

  @override
  String get noSePudoRegistrarElWebhook => 'Could not register webhook.';

  @override
  String get noSePudoRestablecerElMenu => 'Could not reset menu.';

  @override
  String get noSePudoSincronizarLaApariencia => 'Could not sync appearance';

  @override
  String get noSePudoSubirElLogo => 'Could not upload logo.';

  @override
  String get noSePudoSubirLaImagen => 'Could not upload image.';

  @override
  String get noSePudoValidarLaConexion =>
      'Could not validate fiscal connection.';

  @override
  String get noTienesAccesoAEsaSede =>
      'You do not have access to that branch or the link does not exist.';

  @override
  String get noTienesOrdenesOCotizacionesActivas =>
      'You have no active orders or quotes.';

  @override
  String get nombre => 'Name';

  @override
  String get nombreEjBotWhatsappN8n => 'Name (ej. Bot WhatsApp n8n)';

  @override
  String get nombre2 => 'First Name *';

  @override
  String get nombreCliente => 'Customer name *';

  @override
  String get nombreComercial => 'Brand name';

  @override
  String get nombreCompleto => 'Full Name';

  @override
  String get nombreDeLaEmpresa => 'Company Name';

  @override
  String get nombreDeLaPlantilla => 'Template name *';

  @override
  String get nombreDelComboEjKitCambio => 'Bundle Name (e.g. Oil Change Kit)';

  @override
  String get nombreDelImpuesto => 'Tax name';

  @override
  String get nombreDelNegocio => 'Branch name';

  @override
  String get nombreDelNegocio2 => 'Branch name *';

  @override
  String get nombreDelProducto => 'Product Name';

  @override
  String get nombreDelVendedor => 'Seller name';

  @override
  String get nombrePagador => 'Payer name';

  @override
  String get nombreRemitente => 'Sender Name';

  @override
  String get nombreTarifa => 'Price list name';

  @override
  String get nombreVisible => 'Display name';

  @override
  String get nombreVisibleDeLaPlataforma => 'Platform display name';

  @override
  String get nominaEmpleados => 'Payroll / Staff';

  @override
  String get normal => 'Normal';

  @override
  String get notaCredito => 'Credit Note';

  @override
  String notaCreditoVarEmitidaVar(String v0, String v1) {
    return 'Credit Note $v0 issued ($v1).';
  }

  @override
  String get notaDebito => 'Debit Note';

  @override
  String get notas => 'Notes';

  @override
  String get notasOpcional => 'Notes (Optional)';

  @override
  String get notasDiagnosticoDetalle => 'Notes / Diagnosis / Details';

  @override
  String get notasCreditoEmitidas => 'credit notes issued';

  @override
  String get notasYConfirmacion => 'Notes & confirmation';

  @override
  String get notificacionesYAlertas => 'Notifications & alerts';

  @override
  String get notificarAlAprobarsePagosOnlineWompi =>
      'Notify when online payments are approved (Wompi / MP / Stripe / QR)';

  @override
  String get nuevaCategoria => 'New Category';

  @override
  String get nuevaClavePersonal => 'new personal password.';

  @override
  String get nuevaContrasena => 'New password';

  @override
  String get nuevaContrasenaOpcional => 'New password (optional)';

  @override
  String get nuevaContrasenaPersonal => 'New personal password';

  @override
  String get nuevaContrasenaSegura => 'New Secure Password';

  @override
  String get nuevaContrasenaTemporalOpcional =>
      'New temporary password (optional)';

  @override
  String get nuevaEtapa => 'New Stage';

  @override
  String get nuevaLista => 'New List';

  @override
  String get nuevaMarca => 'New Brand';

  @override
  String get nuevaResolucionRango => 'New Resolution / Range';

  @override
  String get nuevaSucursal => 'New branch';

  @override
  String get nuevaSucursalOBodega => 'New branch or warehouse';

  @override
  String get nuevoCampo => 'New Field';

  @override
  String get nuevoCliente => 'New Customer';

  @override
  String get nuevoCorreo => 'New email';

  @override
  String get nuevoCosto => 'New Cost (\$)';

  @override
  String get nuevoDocumento => 'New Document';

  @override
  String get nuevoDocumentoComercial => 'New Commercial Document';

  @override
  String get nuevoDueno => 'New Owner';

  @override
  String get nuevoDuenoRegistradoConContrasenaTemporal =>
      'New owner registered with generic temporary password';

  @override
  String get nuevoEncargado => 'New Staff Member';

  @override
  String get nuevoLinkQrDePago => 'New Payment Link / QR';

  @override
  String get nuevoNegocio => 'New Branch';

  @override
  String get nuevoPVenta => 'New Selling Price (\$)';

  @override
  String get nuevoPin48Digitos => 'New PIN (4-8 digits)';

  @override
  String get nuevoPinOpcional => 'New PIN (optional)';

  @override
  String get nuevoProducto => 'New Product';

  @override
  String get nuevoProveedor => 'New Supplier';

  @override
  String get numeracionAtomicaSinSaltosNiDuplicados =>
      'Atomic gap-free numbering under concurrency.';

  @override
  String get numero => 'Number';

  @override
  String get numeroTipo => 'Number / Type';

  @override
  String get oPegaUrlDirectaDeUna =>
      'Or paste a direct photo URL (optional)...';

  @override
  String get oPegaUrlDirectaDelLogo => 'Or paste direct logo URL...';

  @override
  String get obligatorio => 'Required';

  @override
  String get ocultarAvisoTemporalmente => 'Dismiss notice temporarily';

  @override
  String get ocultarBotonFlotante => 'Hide floating button';

  @override
  String get ocultarCopilotoIa => 'Hide AI Copilot';

  @override
  String get ocultarCostosDeCompraYMargenes =>
      'Hide purchase costs & margins from employees';

  @override
  String get ocurrioUnInconvenienteVisual => 'A visual issue occurred';

  @override
  String get offlineListo => 'Offline ready';

  @override
  String get offlineFirst => 'Offline-First';

  @override
  String get olvidar => 'Forget';

  @override
  String get operaVentasInventarioClientesGastosCreditos =>
      'Operate sales, inventory, customers, expenses, credits, and dashboard.';

  @override
  String get operacion => 'Operations';

  @override
  String get operacionComercialYAnalitica =>
      'Commercial operations & analytics';

  @override
  String get operacionCompletada => 'Operation completed.';

  @override
  String get operacionGlobalYEntorno => 'Global operations & environment';

  @override
  String get operandoConCatalogoLocalEnCache =>
      'Operating on local cached catalog. You can keep selling normally.';

  @override
  String get ordenActual => 'Current Order';

  @override
  String get ordenDeServicio => 'Work Order';

  @override
  String get ordenes => 'Orders';

  @override
  String get origenIpDispositivo => 'Origin (IP / Device)';

  @override
  String get oscuro => 'Dark';

  @override
  String get otrosGastos => 'Other Expenses';

  @override
  String get overridesPorSede => 'Branch Overrides';

  @override
  String get pagado => 'Paid';

  @override
  String get pagado2 => 'PAID';

  @override
  String get pagadoOriginal => 'PAID / ORIGINAL';

  @override
  String pagadoVar(String v0) {
    return 'Paid: \$$v0';
  }

  @override
  String get pagarAhoraCon => 'Pay now with';

  @override
  String get pagarEnLineaWompiPseNequi =>
      'Pay online (Wompi / PSE / Nequi / Card)';

  @override
  String get pagarEnLineaAhoraWompiPse =>
      'Pay Online Now (Wompi / PSE / Nequi)';

  @override
  String get pagarOnline => 'Pay Online';

  @override
  String get pagina => 'Page';

  @override
  String get paginaAnterior => 'Previous page';

  @override
  String get paginaSiguiente => 'Next page';

  @override
  String get pago => 'Payment';

  @override
  String get pagoAProveedorCreaCompraAutomatica =>
      'Supplier payment (auto-creates Purchase)';

  @override
  String pagoConfirmadoCompraVarRegistradaAutomaticamente(String v0) {
    return 'Payment confirmed · Purchase $v0 recorded automatically.';
  }

  @override
  String pagoConfirmadoVentaVarRegistradaAutomaticamente(String v0) {
    return 'Payment confirmed · Sale $v0 recorded automatically.';
  }

  @override
  String get pagoConfirmadoYConciliado => 'Payment confirmed and reconciled.';

  @override
  String get pagosEnLineaYPasarelasOmnicanales =>
      'Online Payments & Omnichannel Gateways';

  @override
  String get pagosOnlineYLinksQr => 'Online Payments & QR Links';

  @override
  String get pagosYComercio => 'Payments & Commerce';

  @override
  String get pagosYDian => 'Payments & DIAN';

  @override
  String get pagosYPasarelas => 'Payments & Gateways';

  @override
  String get paisBase => 'Base country';

  @override
  String get paisEImpuestos => 'Country & Taxes';

  @override
  String get paisMonedaEImpuestos => 'Country, Currency & Taxes';

  @override
  String get paletaCompletaDelSistemaContrasteY =>
      'Full system palette, contrast, and font size';

  @override
  String get paletasDeSistemaPredefinidas => 'Predefined system palettes';

  @override
  String get paletasDelSistema => 'System Palettes';

  @override
  String get panelConColorCorporativo => 'Corporate color panel';

  @override
  String get panelPrincipalConMetricasFinancierasGraficos =>
      'Main dashboard with financial metrics, charts, and alerts';

  @override
  String get paraContinuarRegistrandoVentasAnteInterrupciones =>
      'to keep recording sales during temporary internet outages at the client\'s store.';

  @override
  String get paraQueEsteDuenoVeaAl =>
      'For this owner to see AI Copilot, they must have module';

  @override
  String get paraTenerTuEnlace => 'to get your link';

  @override
  String get parametrizacion => 'Configuration';

  @override
  String get parametrizacionGuardadaYAplicadaEnTodo =>
      'Configuration saved and applied system-wide.';

  @override
  String get parametrizacionOperativa => 'Operational Settings';

  @override
  String get parametrizacionOperativaDelSistema =>
      'Operational System Configuration';

  @override
  String get participacion2 => 'Share';

  @override
  String get pasarela => 'Gateway';

  @override
  String pasarelaVarGuardadaConCredencialesCifradas(String v0) {
    return 'Gateway $v0 saved with encrypted credentials.';
  }

  @override
  String get pasarelaMetodo => 'Gateway / Method';

  @override
  String get pasarelaEliminada => 'Gateway deleted';

  @override
  String get pasarelaOmnicanal => 'Omnichannel gateway';

  @override
  String get pasarelas => 'Gateways';

  @override
  String get pasarelasActivas => 'Active Gateways';

  @override
  String get pasarelasOmnicanalesYLinks => 'Omnichannel Gateways & Links';

  @override
  String get pasarelasYLinksDePagoOnline => 'Online Payment Gateways & Links';

  @override
  String get pasarelasYPagosOnline => 'Gateways & Online Payments';

  @override
  String get pasosDelProceso => 'Process steps';

  @override
  String get pcWindows => 'WINDOWS PC';

  @override
  String get pcWindows2 => 'WINDOWS PC';

  @override
  String get pdfNoDisponible => 'PDF unavailable.';

  @override
  String get pedido => 'Ordered';

  @override
  String pedidoVar(String v0) {
    return 'Ordered ($v0)';
  }

  @override
  String get pedirPorWhatsapp => 'Order via WhatsApp';

  @override
  String get pegaAquiTuNuevaGroqApi =>
      'Paste your new GROQ API Key (e.g. gsk_...)';

  @override
  String get penSolesPeruanos => 'PEN — Peruvian Soles';

  @override
  String get pendiente => 'Pending';

  @override
  String get pendienteApiKey => 'API Key Pending';

  @override
  String get pendienteApiKey2 => 'API KEY PENDING';

  @override
  String get pendienteDeActivacion => 'Pending activation';

  @override
  String pendienteParaProduccionVar(String v0) {
    return 'Pending for production: $v0';
  }

  @override
  String get pendingBalance => 'Pending Balance';

  @override
  String perfilVarAplicado(String v0) {
    return 'Profile \"$v0\" applied';
  }

  @override
  String get perfilesRapidosYPlantillasDeRol =>
      'Quick profiles & custom role templates';

  @override
  String get perfilesRapidosYPlantillasPropias1 =>
      'Quick profiles & custom templates (1 click)';

  @override
  String get periodo => 'Period';

  @override
  String periodoDeGraciaActivoVarDias(String v0, String v1) {
    return 'Grace period active ($v0 days remaining) to renew $v1.';
  }

  @override
  String get periodo2 => 'Period:';

  @override
  String get periodo3 => 'Period...';

  @override
  String get permisos2 => 'Permissions';

  @override
  String get permisosEditar => 'Permissions / Edit';

  @override
  String permisosActualizadosSoloParaVar(String v0) {
    return 'Permissions updated only for $v0.';
  }

  @override
  String get permisosDeMisEmpleadosEditable =>
      'My Employees Permissions (Editable)';

  @override
  String get permisosParaEmpleados => 'Employee permissions';

  @override
  String get permisosParametrizados => 'Configured permissions';

  @override
  String get permiteAnotarReferenciasDeDespachoVehiculo =>
      'Allows adding dispatch, vehicle, or warranty notes on the invoice.';

  @override
  String get permitirPagarOnlineWompiQr => 'Allow online checkout (Wompi/QR)';

  @override
  String get permitirSuperarElTopeDeDescuento =>
      'Allow exceeding POS discount cap with supervisor PIN';

  @override
  String get permitirTodo => 'Allow all';

  @override
  String get permitirVentasConStockNegativo =>
      'Allow sales with negative stock';

  @override
  String get personaDeContacto => 'Contact Person';

  @override
  String get personalizaElTonoYTextoDe =>
      'Customize the tone and text of your WhatsApp messages and brand email signature.';

  @override
  String get personalizaLaDistribucionEstiloFondoY =>
      'Customize layout, theme, background, and text for the Login screen seen by your team and partners.';

  @override
  String get personalizaLaIdentidadVisualHabilitaBloquea =>
      'Customize visual identity, enable/lock modules, and set the granular permissions matrix';

  @override
  String get personalizaLosPasosDeSeguimientoVisual =>
      'Customize the visual tracking stages shown in Supplier Purchases and Returns.';

  @override
  String get personalizaTuExperienciaDeLecturaY =>
      'Customize your reading and theme preferences without changing the corporate logo or identity of';

  @override
  String get personalizacion => 'Customization';

  @override
  String get personalizacionDeFormulariosExistentes =>
      'Existing Form Customization';

  @override
  String get personalizacionExclusivaDeSede => 'Branch-Specific Customization:';

  @override
  String get personalizacionVisual => 'Visual Customization';

  @override
  String get personalizarColumnasVisibles => 'Customize visible columns';

  @override
  String get personalizarEtapas => 'Customize Stages';

  @override
  String get personalizarEtapasDelPipelineKanban =>
      'Customize Kanban Pipeline Stages';

  @override
  String get personalizarMiSistema => 'Customize my system';

  @override
  String get pieDeFirmaParaCorreosElectronicos => 'Email signature footer';

  @override
  String get pieDePagina => 'Footer text';

  @override
  String get pin6Digitos => 'PIN (6 digits)';

  @override
  String get pinDe5Digitos => '5-digit PIN';

  @override
  String get pinDeAprobacionGuardadoDeForma =>
      'Approval PIN saved with encryption.';

  @override
  String get pinDeSupervisorInvalido => 'Invalid supervisor PIN.';

  @override
  String get pinDeSupervisorParaAutorizar => 'Supervisor PIN to authorize';

  @override
  String get pinDelSupervisorDueno => 'Supervisor / Owner PIN';

  @override
  String get pinSupervisor48Digitos => 'Supervisor PIN (4–8 digits)';

  @override
  String get pipelineKanbanDeCotizacionesOrdenesDe =>
      'Kanban pipeline for quotes, service orders, delivery notes, and warranties with 1-click POS conversion';

  @override
  String get placaOrdenDeTrabajo => 'Plate / Work order';

  @override
  String get placaVehiculo => 'Vehicle plate';

  @override
  String planIaVar(String v0) {
    return 'AI Plan: $v0';
  }

  @override
  String get planSaasGestionadoEnLaNube =>
      'Cloud-managed SaaS plan with daily backups and continuous updates.';

  @override
  String get planesActivos => 'active plans';

  @override
  String get planesSaas => 'SaaS Plans';

  @override
  String get planesSaasReutilizables => 'Reusable SaaS Plans';

  @override
  String get planesYLicencias => 'Plans & Licenses';

  @override
  String plantillaVarCargadaRecuerdaGuardarLos(String v0) {
    return 'Template \"$v0\" loaded. Remember to save changes.';
  }

  @override
  String plantillaVarEliminada(String v0) {
    return 'Template \"$v0\" deleted';
  }

  @override
  String plantillaVarGuardada(String v0) {
    return 'Template \"$v0\" saved';
  }

  @override
  String plantillaDeCamposVarCargadaRecuerda(String v0) {
    return 'Field template \"$v0\" loaded. Remember to save.';
  }

  @override
  String get plantillaDeComprobantePosYPdf => 'POS Receipt & PDF Template';

  @override
  String get plantillaDeRolCreada => 'Role template created.';

  @override
  String get plantillaEliminada => 'Template deleted.';

  @override
  String get plantillaExcelDescargada => 'Excel template downloaded.';

  @override
  String get plantillaPersonalizada => 'Custom template';

  @override
  String get plantillaPersonalizadaDelDueno => 'Owner custom template';

  @override
  String get plantillaRapidaPorIndustria => 'Quick industry preset';

  @override
  String get plantillaVisualDelCatalogoPublico =>
      'Public Catalog visual template';

  @override
  String get plantillasDeMensajesWhatsappYCorreos =>
      'Message Templates (WhatsApp & White-Label Emails)';

  @override
  String get plantillasDeRoles => 'Role Templates';

  @override
  String get plantillasDeRolesDeEquipo => 'Team Role Templates';

  @override
  String get plataformaSaas => 'SaaS Platform';

  @override
  String get plusJakarta => 'Plus Jakarta';

  @override
  String get politicaBaseGlobalDeEmpleados => 'Base / Global Employee Policy';

  @override
  String get politicaDeDatosLey1581 => 'Data Privacy Policy (Law 1581)';

  @override
  String get politicaDeGarantiaDevolucion => 'Warranty / return policy';

  @override
  String get politicaDePermisosYControlOperativo =>
      'Permissions policy and operational controls saved successfully.';

  @override
  String get politicaDePrivacidadYTratamientoDe =>
      'Privacy Policy & Personal Data Processing';

  @override
  String get politicaDeTratamientoDeDatosPersonales =>
      'Personal Data Processing Policy (Law 1581 of 2012)';

  @override
  String politicaGuardadaYAplicadaAVar(String v0) {
    return 'Policy saved and applied to $v0 employee(s).';
  }

  @override
  String get porCada => 'For every (\$)';

  @override
  String get porFavorDefineElPrecioSugerido =>
      'Please set the suggested selling price';

  @override
  String get porFavorIngresaElNombreDel => 'Please enter the product name';

  @override
  String get porFavorSeleccionaUnaCategoria => 'Please select a category';

  @override
  String get porFavorSeleccionaUnaMarca => 'Please select a brand';

  @override
  String get porPagar => 'Payable';

  @override
  String get porSeguridadEnTuPrimerIngreso =>
      'For security, on your first sign-in you must replace the temporary password with a unique personal password.';

  @override
  String get porValorDe => 'for';

  @override
  String get portableExe => 'Portable .exe';

  @override
  String get portalB2bNoHabilitado => 'B2B Portal not enabled';

  @override
  String get portalDeAutogestionParaClientesFrecuentes =>
      'Self-service portal for frequent customers: invoices, DIAN XML, points, orders, and balance payments';

  @override
  String get portalDeClientesB2bMiCuenta => 'B2B Customer Portal (/mi-cuenta)';

  @override
  String get portalDeClientesB2bFacturasXml =>
      'B2B Customer Portal (Invoices, DIAN XML, Points, Orders & Payments)';

  @override
  String get portalLogout => 'Sign out';

  @override
  String get portalRequestPin => 'Send access code';

  @override
  String get portalSubtitle =>
      'View invoices, e-invoice XML, loyalty points, order tracking, and pay balances online.';

  @override
  String get portalTitle => 'B2B Customer Portal';

  @override
  String get portalVerifyPin => 'Sign in to my account';

  @override
  String get precio => 'Price';

  @override
  String get precioBaseEjemplo => 'Sample base price';

  @override
  String get precioDeVenta => 'Selling Price';

  @override
  String get precioEspecialDelCombo => 'Special Bundle Price (\$)';

  @override
  String get precioSugeridoDeVenta => 'Suggested Selling Price (\$)';

  @override
  String get preciosFijosPorListaOpcional => 'Fixed Prices per List (Optional)';

  @override
  String get preciosYStock => 'Pricing & Stock';

  @override
  String get precision => 'Precision';

  @override
  String get precision10px => 'Precision (10px)';

  @override
  String get predet => 'Default';

  @override
  String get predeterminada => 'Default';

  @override
  String get preferenciasPersonalesRestauradas =>
      'Personal preferences restored';

  @override
  String get preferenciasRestauradasALaConfiguracionDe =>
      'Preferences restored to company defaults';

  @override
  String get preferenciasVisualesYAccesibilidadPersonal =>
      'Personal Visual & Accessibility Preferences';

  @override
  String get prefijo2 => 'Prefix';

  @override
  String get prefijoDelPrecioOpcional => 'Price prefix (optional)';

  @override
  String get preguntaSobreTusNegociosOInventario =>
      'Ask about your branches or inventory...';

  @override
  String get preguntame => 'Ask me';

  @override
  String prepararVarParaModoOfflineVar(String v0, String v1) {
    return 'Prepare \"$v0\" for Offline mode ($v1 cached)';
  }

  @override
  String presetVar(String v0) {
    return 'Preset $v0';
  }

  @override
  String get presetDeClientesCargadoRecuerdaGuardar =>
      'Customer preset loaded. Remember to save.';

  @override
  String get presetDeVentasCargadoRecuerdaGuardar =>
      'Sales preset loaded. Remember to save.';

  @override
  String get presetOrdenDeServicio => 'Work Order Preset';

  @override
  String get presetTallerRepuestos => 'Workshop / Parts Preset';

  @override
  String get primerNegocioInicialOpcional => 'Initial branch (optional)';

  @override
  String get primeraSedeDelDuenoAutomatico => 'Owner first branch (automatic)';

  @override
  String get principal => 'Core';

  @override
  String get principioActivo => 'Active ingredient';

  @override
  String get probando => 'Testing...';

  @override
  String get probar => 'Test';

  @override
  String get probarConexion => 'Test connection';

  @override
  String get probarConexionSmtp => 'Test SMTP connection';

  @override
  String get procesandoVenta => 'Processing sale...';

  @override
  String get procesando => 'Processing...';

  @override
  String get procesarDevolucionSeleccionada => 'Process Selected Return';

  @override
  String get produccionReal => 'Production (Live)';

  @override
  String get produccionReal2 => 'Live Production';

  @override
  String get producto => 'Product';

  @override
  String get productoActualizadoExitosamente => 'Product updated successfully';

  @override
  String get productoCreadoExitosamente => 'Product created successfully';

  @override
  String get productoDeEjemplo => 'Sample product';

  @override
  String get productoDelCatalogoOpcional => 'Catalog product (optional)';

  @override
  String get productoEliminado => 'Product deleted';

  @override
  String get productoOLoteAgotado => 'Product or batch out of stock';

  @override
  String get productoSkuOCodigo => 'Product, SKU, or code...';

  @override
  String get productos => 'Products';

  @override
  String get productosInventario => 'Products / Inventory';

  @override
  String get productosAgrupados => 'grouped products';

  @override
  String get productosDeLaFactura => 'Invoice items';

  @override
  String get productosDisponibles => 'Available products';

  @override
  String get productosMultiInventario => 'Multi-inventory products';

  @override
  String get productosOServicios => 'Products or services';

  @override
  String get productosPorDebajoDelMinimo => 'Products below minimum stock';

  @override
  String get programaDePuntosDeFidelizacion => 'Loyalty Points Program';

  @override
  String get promedio => 'Average';

  @override
  String get promo10 => 'PROMO10';

  @override
  String get propietario => 'Owner';

  @override
  String propietarioVar(String v0) {
    return 'Owner · $v0';
  }

  @override
  String get proteccionTls13Ley1581 => 'TLS 1.3 Protection · Law 1581';

  @override
  String get protegeTuCajaExigiendoPinDe =>
      'Protect your register by requiring supervisor PIN when expenses, discounts, or returns exceed your thresholds.';

  @override
  String get proveedor => 'Supplier';

  @override
  String get proveedorContacto => 'Supplier / Contact';

  @override
  String get proveedorActualizado => 'Supplier updated';

  @override
  String get proveedorEliminado => 'Supplier deleted';

  @override
  String get proveedorRegistrado => 'Supplier registered';

  @override
  String get proveedores => 'Suppliers';

  @override
  String get proveedoresEnSede => 'suppliers in branch';

  @override
  String proximaRenovacionVarvar(String v0, String v1) {
    return 'Next renewal: $v0$v1.';
  }

  @override
  String get pruebaTrial => 'Trial';

  @override
  String get prvAppUsr => 'prv_... / APP_USR-...';

  @override
  String get pubTestPk => 'pub_test_... / pk_...';

  @override
  String get publicKey => 'Public Key';

  @override
  String get puenteContableSiigoAlegraWorldOffice =>
      'Accounting Bridge (Siigo / Alegra / World Office)';

  @override
  String get puenteContableYExportacion => 'Accounting Bridge & Export';

  @override
  String get puenteContableYExportacionParaContadores =>
      'Accounting Bridge & Export for Accountants';

  @override
  String get puerto465Ssl587Tls => 'Port (465 SSL / 587 TLS)';

  @override
  String get puntoDeVenta => 'Point of Sale';

  @override
  String get puntoDeVentaPos => 'Point of Sale (POS)';

  @override
  String get puntoDeVentaVentas => 'Point of Sale (Sales)';

  @override
  String get puntoDeVentaYFacturacion => 'Point of Sale & Billing';

  @override
  String get puntosAcumulados => 'Earned points';

  @override
  String get puntosGanados => 'Points earned';

  @override
  String get pwaWhiteLabelActiva => 'White-Label PWA Active';

  @override
  String get qrDirectoBreB => 'Direct QR / Bre-B';

  @override
  String get qrDirectoBreBTransferencia => 'Direct QR / Bre-B / Transfer';

  @override
  String get quitar => 'Remove';

  @override
  String get quitarArchivo => 'Remove file';

  @override
  String get quitarArticulo => 'Remove item';

  @override
  String get quitarCanje => 'Remove redemption';

  @override
  String get quitarDeFavoritosPos => 'Remove from POS favorites';

  @override
  String get quitarPin => 'Remove PIN';

  @override
  String get quitarTodos => 'Clear all';

  @override
  String get radioDeCoberturaKm => 'Coverage radius (km)';

  @override
  String get radioKm => 'Radius km';

  @override
  String get rangoPersonalizado => 'Custom range...';

  @override
  String get rapido => 'Quick';

  @override
  String get razonSocialLegal => 'Legal Company Name';

  @override
  String get recalcular => 'Recalculate';

  @override
  String get recargarAplicacion => 'Reload application';

  @override
  String get recibida => 'Received';

  @override
  String get recibidoEnBodega => 'Received in Warehouse';

  @override
  String get reciente => 'just now';

  @override
  String get reconectando => 'Reconnecting...';

  @override
  String get reconectar => 'Reconnect';

  @override
  String get recordatorioDeCartera => 'Payment reminder';

  @override
  String get recto4px => 'Sharp (4px)';

  @override
  String get rectoIndustrial4px => 'Industrial Sharp (4px)';

  @override
  String get rectos => 'Sharp';

  @override
  String get recuerdaQueMiMargenMinimoObjetivo =>
      'Remember my target minimum margin is 25%';

  @override
  String get recuperaElAccesoATu => 'Recover access to your';

  @override
  String get recuperacionSegura => 'Secure Recovery';

  @override
  String get recuperarContrasena => 'Recover Password';

  @override
  String get recurso => 'Resource';

  @override
  String get recursoModulo => 'Resource / Module';

  @override
  String get redesSocialesWhatsappEnPieDe =>
      'Social media / WhatsApp in receipt footer';

  @override
  String get redirigiendoATuPortal => 'Redirecting to your portal...';

  @override
  String get reducirTransparencia => 'Reduce Transparency';

  @override
  String get reducirTransparenciaLiquidGlass =>
      'Reduce transparency (Liquid Glass)';

  @override
  String get reembolsada => 'Refunded';

  @override
  String get reembolsada2 => 'REFUNDED';

  @override
  String get ref => 'items ·';

  @override
  String get referencia => 'Reference';

  @override
  String get referenciaTx => 'TX Reference';

  @override
  String get referencias => 'Items';

  @override
  String get referencias2 => 'items ·';

  @override
  String get referenciasUnd => 'Items / Units';

  @override
  String get refuerzaContrasteYBordesParaLectura =>
      'Boosts contrast and borders for high-precision readability.';

  @override
  String get regimenGeneralDeProteccionDeDatos =>
      'General Personal Data Protection Regime · Republic of Colombia';

  @override
  String get registraComprasAProveedoresEgresosOperativos =>
      'Record supplier purchases, operating expenses, cash sessions, and accounts receivable/payable.';

  @override
  String get registraNuevosClientesAdministradoresDesdeLa =>
      'Register new owner accounts from the SuperAdmin Console.';

  @override
  String get registraUnClienteParaFacturacion =>
      'Register a customer for invoicing';

  @override
  String get registraUnProveedorParaTusCompras =>
      'Register a supplier for purchases and credits';

  @override
  String get registraUnaCategoriaEnUnoO =>
      'Register a category in one or more branches';

  @override
  String get registraUnaEntradaDeInventarioY =>
      'Record stock intake and update cost or selling price';

  @override
  String get registraUnaMarcaEnUnoO =>
      'Register a brand in one or more branches';

  @override
  String get registraUnaVentaEnElPos =>
      'Record a sale in POS to issue its electronic invoice.';

  @override
  String get registrado => 'registered';

  @override
  String get registradosEnSede => 'Registered in branch';

  @override
  String get registrando => 'Registering...';

  @override
  String get registrarAbono => 'Record Payment';

  @override
  String get registrarDueno => 'Register Owner';

  @override
  String get registrarGasto => 'Record Expense';

  @override
  String get registrarGastoCreditoConProveedor =>
      'Record Supplier Purchase/Credit';

  @override
  String get registrarNuevoDueno => 'Register New Owner';

  @override
  String get registrarNuevoDuenoTenant => 'Register New Owner (Tenant)';

  @override
  String get registrarNuevoProducto => 'Register New Product';

  @override
  String get registro => 'record';

  @override
  String get registroDeCreditoEliminadoExitosamente =>
      'Credit record deleted successfully';

  @override
  String get registroDeGastosGeneralesSesionesDe =>
      'Track general expenses, cash register sessions, and purchases';

  @override
  String get registroDeVentas => 'Sales Log';

  @override
  String get registroInvima => 'Regulatory ID';

  @override
  String get registros => 'RECORDS';

  @override
  String get registros2 => 'Records';

  @override
  String get reglasAutomaticasOperativas => 'Automated Operational Rules';

  @override
  String get reglasDeAprobacionYControlPor => 'Approval Rules & PIN Control';

  @override
  String get reglasDeNotificacionesEnTiempoReal =>
      'Real-Time Notification Rules';

  @override
  String get reglasDeSeguridadYControlOperativo =>
      'Security & Operational Control Rules for Employees';

  @override
  String get reglasDeStockYPrecios => 'Stock & Pricing Rules';

  @override
  String reglasEvaluadasVarAlertaSGenerada(String v0) {
    return 'Rules evaluated: $v0 alert(s) triggered.';
  }

  @override
  String get reglasFiscalesListas => 'Fiscal rules ready';

  @override
  String reglasIndependientesGuardadasParaVar(String v0) {
    return 'Independent rules saved for $v0.';
  }

  @override
  String get reglasMargenesYHabitosQueEl =>
      'Rules, margins, and habits the copilot remembers across sessions.';

  @override
  String get reintentar => 'Retry';

  @override
  String reintentoProcesadoVarVar(String v0, String v1) {
    return 'Retry processed: $v0 ($v1).';
  }

  @override
  String get remision => 'Delivery Note';

  @override
  String get remisiones => 'Delivery Notes';

  @override
  String get remota => 'remote';

  @override
  String get renovar => 'Renew';

  @override
  String get renovarAhora => 'Renew now';

  @override
  String get renovarModulosAddOn => 'Renew Add-on Modules';

  @override
  String get renovarSuscripcion360partes => 'Renew 360PARTES Subscription';

  @override
  String get repiteTuNuevaContrasena => 'Repeat your new password';

  @override
  String get reporteBiGuardadoEnTuBiblioteca =>
      'BI report saved to your library.';

  @override
  String get reporteConsolidadoMultiNegocioConExportacion =>
      'Multi-branch consolidated report with Excel/PDF export';

  @override
  String get reporteEliminado => 'Report deleted';

  @override
  String get reportes => 'Reports';

  @override
  String get reportesGlobales => 'Global reports';

  @override
  String repuestosADevolverVarUnidades(String v0) {
    return 'Items to return ($v0 units)';
  }

  @override
  String repuestosARestaurarVarUn(String v0) {
    return 'Items to restore ($v0 ea.)';
  }

  @override
  String get repuestosAutomotricesMotos => 'Automotive / Motorcycle Parts';

  @override
  String get requeridoParaFirmaXadesBesEn =>
      'Required for XAdES-BES signing in';

  @override
  String get resolucionFiscalCreada => 'Fiscal resolution created.';

  @override
  String resolucionVarRangoVarVarActual(
    String v0,
    String v1,
    String v2,
    String v3,
  ) {
    return 'Resolution: $v0 · Range $v1 – $v2 (Current: $v3)';
  }

  @override
  String get resolucionesActivas => 'Active Resolutions';

  @override
  String resolucionesActivasVar(String v0) {
    return 'Active Resolutions ($v0)';
  }

  @override
  String get resolucionesYRangos => 'Resolutions & Ranges';

  @override
  String get respaldoDeBaseDeDatos => 'Database Backup';

  @override
  String get respaldosAutomaticosDiariosDeBaseDe =>
      'daily automatic database backups with 30-day retention';

  @override
  String get respetarPrecioMinimoDeVentaConfigurado =>
      'Enforce minimum selling price per product';

  @override
  String get restaPorPagar => 'Remaining balance';

  @override
  String restaVar(String v0) {
    return 'Remaining: \$$v0';
  }

  @override
  String get restablecer => 'Reset';

  @override
  String get restablecerContrasena => 'Reset password';

  @override
  String get restablecerFiltros => 'Reset filters';

  @override
  String get restablecerMenu => 'Reset menu';

  @override
  String get restablecimiento => 'Password Reset';

  @override
  String get restaurar => 'Restore';

  @override
  String get restaurarBase => 'Restore default';

  @override
  String get restaurarValoresDeEmpresa => 'Restore company defaults';

  @override
  String get restringirAccesoPorHorarioLaboral =>
      'Restrict access by working hours';

  @override
  String get resumenDe => 'Summary of';

  @override
  String resumenDeVar(String v0) {
    return 'Summary of $v0';
  }

  @override
  String get resumenDeIvaUtilidadYExportacion =>
      'VAT/profit summary and accounting ledger export in Excel/CSV compatible with accounting software';

  @override
  String get resumenDeProductos => 'Summary of Productos (';

  @override
  String get resumenDelDocumento => 'Document summary';

  @override
  String get resumenFinancieroKpis => 'Financial Summary (KPIs)';

  @override
  String get resumenTributarioDeVentasIvaCompras =>
      'Tax summary of sales, VAT, purchases, and expenses ready to import into Siigo, Alegra, or World Office.';

  @override
  String get resumenYPlan => 'Summary & Plan';

  @override
  String get reversaParcialOTotalDeVentas =>
      'Partial or full sales reversal with automatic stock restoration and audit trail.';

  @override
  String get reversaVentasYRestauraStock => 'Reverse sales and restore stock';

  @override
  String get reversionParcialOTotalDeVentas =>
      'Partial or full sales reversal with automatic stock return';

  @override
  String get revisaElDetalleYCierralasSi =>
      'Review details and sign them out if unrecognized';

  @override
  String get revisarEstado => 'Check Status';

  @override
  String get revocar => 'Revoke';

  @override
  String get riesgoAlto => 'High risk';

  @override
  String get riesgoBajo => 'Low risk';

  @override
  String get riesgoMedio => 'Medium risk';

  @override
  String get rojoAutomotriz => 'Automotive Crimson';

  @override
  String get ropaCalzadoYModa => 'Apparel, Footwear & Fashion';

  @override
  String get sabado => 'Saturday';

  @override
  String get saldoPendiente => 'Pending Balance';

  @override
  String get sandboxPruebas => 'Sandbox (Testing)';

  @override
  String get seActualizaSolaSinReinstalarArchivos =>
      'Auto-updates without reinstalling files.';

  @override
  String seCerraronVarSesionesRemotas(String v0) {
    return 'Signed out $v0 remote sessions.';
  }

  @override
  String get seEliminaraElCreditoDe => 'This will delete the credit for';

  @override
  String get seEliminaraElGasto => 'This will delete the expense';

  @override
  String get seHaEnviadoUnPinDe => 'A 6-digit PIN has been sent to your email';

  @override
  String get seReembolsaranLosProductosIndicadosY =>
      'Selected items will be refunded and units will automatically return to inventory.';

  @override
  String get secretKeyAccessToken => 'Secret Key / Access Token';

  @override
  String get secretoDeFirmaHmacX360partes =>
      'HMAC Signing Secret (`X-360Partes-Signature`):';

  @override
  String get sede => 'Branch';

  @override
  String get sede2 => 'Branch';

  @override
  String get sedeNegocio => 'Branch / Store';

  @override
  String get sedeActiva => 'Active branch';

  @override
  String get sedeDelInventarioAMostrar => 'Branch inventory to display';

  @override
  String sedeVar(String v0) {
    return 'Branch: $v0';
  }

  @override
  String get sedeSGeolocalizadasDe => 'geolocated branch(es) of';

  @override
  String get sedes => 'Branches';

  @override
  String get sedes2 => 'Branches';

  @override
  String get sedesDelCliente => 'Client branches';

  @override
  String get sedesEnPlataforma => 'Branches on platform';

  @override
  String get seguridadDeLaCuenta => 'Account Security';

  @override
  String get seguridadYAcceso => 'Security & Access';

  @override
  String get seleccionaAlMenosUnNegocioO =>
      'Select at least one branch or check \"All my branches\"';

  @override
  String seleccionaElVarQueDeseasOperar(String v0) {
    return 'Select the $v0 you want to manage or administer your global workspace.';
  }

  @override
  String get seleccionaElArchivoP12PfxE =>
      'Select the .p12/.pfx file and enter its password.';

  @override
  String get seleccionaLaVentaYLosRepuestos =>
      'Select the sale and items to return to inventory';

  @override
  String get seleccionaProductoComponente => 'Select component product...';

  @override
  String get seleccionaProductoDelInventario => 'Select inventory product...';

  @override
  String get seleccionaSede => 'Select branch';

  @override
  String get seleccionaUnaSedeActivaParaConfigurar =>
      'Select an active branch to configure independent overrides.';

  @override
  String get seleccionaUnaSedeActivaParaVer =>
      'Select an active branch to view the live daily summary.';

  @override
  String get seleccionar => 'Select →';

  @override
  String get seleccionarCategoria => 'Select category...';

  @override
  String get seleccionarCertificado => 'Select certificate';

  @override
  String get seleccionarLote => 'Select Batch';

  @override
  String get seleccionarMarca => 'Select brand...';

  @override
  String get seleccionar2 => 'Select...';

  @override
  String get seleccioneProveedor => 'Select supplier...';

  @override
  String get seleccioneUnProveedor => 'Select a supplier';

  @override
  String get selectorOperativo => 'Operations selector';

  @override
  String get serialImei => 'Serial / IMEI';

  @override
  String get serviciosLuzAguaInternet => 'Utilities (Power, Water, Internet)';

  @override
  String get servidorHostSmtp => 'SMTP Host Server';

  @override
  String get sesionCuentaAuth => 'Session / Account (Auth)';

  @override
  String get sesionActual => 'Current session';

  @override
  String get sesionCerradaRemotamente => 'Session signed out remotely.';

  @override
  String get sesionFinalizada => 'Session ended';

  @override
  String get sesionIniciadaCorrectamente => 'Signed in successfully';

  @override
  String get sesionReiniciadaSigoRecordandoTusReglas =>
      'Session reset. I still remember your business rules. What shall we analyze?';

  @override
  String get sesionesActivas => 'Active sessions';

  @override
  String get sesionesDeRiesgoAlto => 'High-risk sessions';

  @override
  String get sesionesEHistorialDeTodaLa => 'Platform-wide sessions & history';

  @override
  String get sesionesYDispositivos => 'Sessions & Devices';

  @override
  String get sesionesDispositivosEHistorial => 'Sessions, devices & history';

  @override
  String get settingsCatChannels => 'Channels & Automation';

  @override
  String get settingsCatCompany => 'Company & Branches';

  @override
  String get settingsCatSales => 'Sales, Pricing & Docs';

  @override
  String get settingsCatSecurity => 'Security & Integrations';

  @override
  String get settingsSave => 'Save Changes';

  @override
  String get settingsSaving => 'Saving...';

  @override
  String get settingsSearchPlaceholder =>
      'Search settings (tax, receipt, SMTP, coupon...)';

  @override
  String get setupExe => 'Setup .exe';

  @override
  String get siDejasUnCampoVacioSe =>
      'Leave blank to auto-calculate using the price list discount %.';

  @override
  String get siEliminar => 'Yes, Delete';

  @override
  String get siEliminarVenta => 'Yes, Void Sale';

  @override
  String get siempreAlDia => 'Always up to date';

  @override
  String get siempreClaro => 'Always Light';

  @override
  String get siempreOscuro => 'Always Dark';

  @override
  String get siguiente => 'Next';

  @override
  String get siguientePaso => 'Next step';

  @override
  String get siguiente2 => 'Next:';

  @override
  String get simbolo => 'Symbol';

  @override
  String sinAjustesParaVar(String v0) {
    return 'No settings matching \"$v0\"';
  }

  @override
  String get sinCategoria => 'No category';

  @override
  String get sinCoincidencias => 'No matches found';

  @override
  String get sinConexionAInternetLasVentas =>
      'No internet connection. Sales will be saved on your device.';

  @override
  String get sinConexionAunPuedesSeguirOperando =>
      'Still offline. You can keep working in local offline mode.';

  @override
  String get sinConfigurar => 'Not configured';

  @override
  String get sinCreditosProximosAVencer => 'No credits due soon.';

  @override
  String get sinDatosParaEsteCriterio => 'No data for this criterion.';

  @override
  String get sinDescripcion => 'No description';

  @override
  String get sinDocumentosAqui => 'No documents here';

  @override
  String get sinEventosRecientesRegistrados => 'No recent events recorded.';

  @override
  String get sinFacturasRegistradas => 'No invoices recorded.';

  @override
  String get sinFecha => 'No date';

  @override
  String get sinImagen => 'No image';

  @override
  String get sinInternetPosOperandoEnModo =>
      'No internet: POS running in Offline mode. Sales will be saved locally.';

  @override
  String get sinMarca => 'No brand';

  @override
  String get sinMovimientosRecientesEnEstaSede =>
      'No recent activity in this branch.';

  @override
  String get sinMovimientosRecientes => 'No recent movements.';

  @override
  String get sinNegociosRegistradosAun => 'No branches registered yet';

  @override
  String get sinSedeActiva => 'No active branch';

  @override
  String get sinStock => 'Out of stock';

  @override
  String get sinVentasRegistradasEnElPeriodo =>
      'No sales recorded in this period.';

  @override
  String get sincronizadas => 'synced';

  @override
  String get sincronizadoEntreWebAppEscritorioWindows =>
      'Synced across Web, Windows Desktop App, and Android';

  @override
  String sincronizadosVarRangosDeNumeracionDesde(String v0) {
    return 'Synced $v0 numbering ranges from Factus.';
  }

  @override
  String sincronizadosVarRangosFactusEnVar(String v0, String v1) {
    return 'Synced $v0 Factus ranges across $v1 branches.';
  }

  @override
  String get sincronizandoIndicadores => 'Syncing indicators...';

  @override
  String get sincronizandoPendientes => 'Syncing pending items';

  @override
  String get sincronizandoTuSesion => 'Syncing your session...';

  @override
  String get sincronizando => 'Syncing...';

  @override
  String sincronizarVar(String v0) {
    return 'Sync ($v0)';
  }

  @override
  String get sincronizarAhora => 'Sync now';

  @override
  String sincronizarCopiaLocalParaModoOffline(String v0) {
    return 'Sync local copy for Offline mode ($v0 cached)';
  }

  @override
  String sincronizarRangosVarSedes(String v0) {
    return 'Sync Ranges ($v0 branches)';
  }

  @override
  String get sincronizarRangosFactus => 'Sync Factus Ranges';

  @override
  String get sistema => 'System';

  @override
  String get sistemaManual => 'System / Manual';

  @override
  String get sistemaEIa => 'System & AI';

  @override
  String get skuCodigo => 'SKU / Code';

  @override
  String get sku0001 => 'SKU-0001';

  @override
  String get sku001 => 'SKU-001';

  @override
  String skuVar(String v0) {
    return 'SKU: $v0';
  }

  @override
  String get slugWhiteLabel => 'White-Label Slug';

  @override
  String get slugWhiteLabelLoginPropio => 'White-Label Slug (Custom Login)';

  @override
  String get smtpGmailComSmtpZohoCom => 'smtp.gmail.com / smtp.zoho.com';

  @override
  String get sobrescribirImpuestoParaEstaSede => 'Override tax for this branch';

  @override
  String get sobrescribirTextosYColorDeRecibo =>
      'Override receipt text & color for this branch';

  @override
  String get softwareIdDian => 'Software ID (DIAN)';

  @override
  String get softwarePin => 'Software PIN';

  @override
  String get solido => 'Solid';

  @override
  String get soloCatalogoStock => 'Catalog / Stock Only';

  @override
  String get soloConsulta2 => 'Read-only';

  @override
  String get soloConsultaDeStock => 'Stock Lookup Only';

  @override
  String get soloLectura => 'Read-only';

  @override
  String get soloTablaCruzada => 'Cross-Table Only';

  @override
  String get soporteYAdministracionComercialAlfredojoseperezmeza124Gmail =>
      'Support & commercial management: alfredojoseperezmeza124@gmail.com · +57 310 369 0094';

  @override
  String get staff => 'Staff';

  @override
  String get stock3 => 'Stock';

  @override
  String get stockActualizado => 'Stock updated';

  @override
  String get stockBajo => 'Low Stock';

  @override
  String get stockCritico => 'Critical Stock';

  @override
  String get stockCritico2 => 'Critical stock (';

  @override
  String stockCriticoVar(String v0) {
    return 'Critical stock ($v0)';
  }

  @override
  String get stockDisponible => 'Available Stock';

  @override
  String get stockInicial => 'Initial Stock';

  @override
  String get stockMaximoAlcanzadoParaEsteLote =>
      'Max stock reached for this batch';

  @override
  String get stockTotal => 'Total Stock';

  @override
  String get stockUnidades => 'Stock Units';

  @override
  String get stockYLotesEnVivo => 'Live stock & batches';

  @override
  String get stripeGlobalTarjetasApplePay =>
      'Stripe (Global · Cards / Apple Pay)';

  @override
  String get suave => 'Soft';

  @override
  String get suave16px => 'Soft (16px)';

  @override
  String get suaves => 'Soft';

  @override
  String subdominioCopiadoVar(String v0) {
    return 'Subdomain copied: $v0';
  }

  @override
  String get subdominioPropioDelCliente => 'Customer custom subdomain';

  @override
  String get subiendoFoto => 'Uploading photo...';

  @override
  String get subiendoLogo => 'Uploading logo...';

  @override
  String get subiendo => 'Uploading...';

  @override
  String get subir => 'Move up';

  @override
  String subirP12AVarSedes(String v0) {
    return 'Upload .p12 to $v0 branches';
  }

  @override
  String get subirArchivoDeLogo => 'Upload logo file';

  @override
  String get subirFirmaPng => 'Upload Signature PNG';

  @override
  String get subirFotoDelRepuesto => 'Upload item photo';

  @override
  String get subirImagenPropia => 'Upload custom image';

  @override
  String get subirLogo => 'Upload logo';

  @override
  String get subirLogo2 => 'Upload Logo';

  @override
  String get subirLogoDeSede => 'Upload branch logo';

  @override
  String get subirSelloPng => 'Upload Stamp PNG';

  @override
  String get subirYVerificarP12 => 'Upload & Verify .p12';

  @override
  String get subtitulo => 'Subtitle';

  @override
  String get subtituloDescripcionDePortada => 'Cover subtitle / description';

  @override
  String get subtituloDelFormulario => 'Form subtitle';

  @override
  String get sueltaEnEsquina => 'Drop in corner';

  @override
  String get sumaTotalValor => 'Total Sum (\$ / Value)';

  @override
  String get superadmin => 'SuperAdmin';

  @override
  String get superadministradorDePlataforma => 'Platform SuperAdmin';

  @override
  String get suscripcionMensualCopilotoIaMunequitoFlotante =>
      'Monthly Subscription — AI Copilot (Floating Assistant)';

  @override
  String get suscripcionSaasActiva => 'Active SaaS Subscription';

  @override
  String get suscripcionSaasCompletaMensualOAnual =>
      'Full SaaS Subscription (Monthly or Annual):';

  @override
  String get suspendido => 'Suspended';

  @override
  String get tableroOperativo => 'OPERATIONAL DASHBOARD';

  @override
  String get talla => 'Size';

  @override
  String get tamanoDeEtiqueta => 'Label size';

  @override
  String get tamanoDeLetraDelSistema => 'System font size';

  @override
  String get tamanoDelRolloTermico => 'Thermal roll size';

  @override
  String get tamanoLetra => 'Font size';

  @override
  String get tambienAgregarALosSiguientesNegocios =>
      'Also add to these branches';

  @override
  String get tarifa => 'Price List';

  @override
  String get tarifa2 => 'Price List (%)';

  @override
  String tarifaAplicadaAutomaticamenteVar(String v0) {
    return 'Price list auto-applied: $v0';
  }

  @override
  String get tarifaAplicada => 'Applied price list:';

  @override
  String get tarifaCliente => 'Customer tier';

  @override
  String get tarifaPorDefecto => 'Default rate (%)';

  @override
  String get tarifaPorDefectoDelNegocio => 'Default branch price list';

  @override
  String get tarjeta => 'Card';

  @override
  String get tarjetasClaro => 'Cards (Light)';

  @override
  String get tarjetasOscuro => 'Cards (Dark)';

  @override
  String get tarjetasClaro2 => 'Light cards';

  @override
  String get tarjetasDeOperacionComercialYModulos =>
      'Commercial operations & module cards';

  @override
  String get tarjetasOscuro2 => 'Dark cards';

  @override
  String get tecnicoMecanicoAsignado => 'Assigned Technician / Mechanic';

  @override
  String get tecnologiaYElectronica => 'Technology & Electronics';

  @override
  String get telefono => 'Phone';

  @override
  String get telefonoOpcional => 'Phone (Optional)';

  @override
  String get telefonoWhatsapp => 'Phone / WhatsApp';

  @override
  String get temaAccesibilidad => 'Theme & Accessibility';

  @override
  String get temaPersonalizacion => 'Theme & Customization';

  @override
  String get temaYAcceso => 'Theme & Access';

  @override
  String get temaYPersonalizacionDelSistema => 'System theme & customization';

  @override
  String get temaLiquidGlassYAccesibilidad =>
      'Theme, Liquid Glass & accessibility';

  @override
  String get tenantsConIa => 'AI-enabled tenants';

  @override
  String get tendenciasEnLaVistaDeAnalitica => 'Trends in BI Analytics view';

  @override
  String get terminosDeServicioSaas => 'SaaS Terms of Service';

  @override
  String get terminosDelServicio => 'Terms of Service';

  @override
  String get terminosYCondicionesDeUso360partes =>
      'Terms & Conditions of Use — 360PARTES Cloud ERP';

  @override
  String get terminosYCondicionesDelDocumento => 'Document terms & conditions';

  @override
  String get testsetidHabilitacion => 'TestSetId (Staging)';

  @override
  String get texto => 'Text';

  @override
  String get textoClaro => 'Text (Light)';

  @override
  String get textoOscuro => 'Text (Dark)';

  @override
  String get textoClaro2 => 'Light text';

  @override
  String get textoDeCabecera => 'Header text';

  @override
  String get textoDeMarcaDeAgua => 'Watermark text';

  @override
  String get textoDelBoton => 'Button text';

  @override
  String get textoDelBotonPrincipal => 'Primary button text';

  @override
  String get textoOscuro2 => 'Dark text';

  @override
  String get ticketPdfFirmaYSello => 'Receipt, PDF, Signature & Stamp';

  @override
  String get tiempoReal => 'Real time';

  @override
  String get tipo => 'Type';

  @override
  String get tipoClienteTallerFinal => 'Customer type (Workshop / Retail)';

  @override
  String get tipoDeFondo => 'Background type';

  @override
  String get tipoDeOperacion => 'Operation type';

  @override
  String get tipoDocumento => 'Document Type';

  @override
  String get tipoYCliente => 'Type & Customer';

  @override
  String get tipografiaCorporativa => 'Corporate typography';

  @override
  String get titular => 'Account holder';

  @override
  String get titularDeBienvenida => 'Welcome headline';

  @override
  String get tituloDelCatalogo => 'Catalog title';

  @override
  String get tituloDelFormulario => 'Form title';

  @override
  String todasVar(String v0) {
    return 'All ($v0)';
  }

  @override
  String get todasLasAcciones => 'All actions';

  @override
  String todasLasCategoriasVar(String v0) {
    return 'All categories ($v0)';
  }

  @override
  String get todasLasEntidades => 'All entities';

  @override
  String todasLasMarcasVar(String v0) {
    return 'All brands ($v0)';
  }

  @override
  String get todasLasVentas => 'All sales';

  @override
  String get todasTusSedes => 'All your branches';

  @override
  String get todoAlDia => 'All caught up';

  @override
  String get todoElHistorico => 'All history';

  @override
  String get todoElTiempo => 'All time';

  @override
  String get todoTuInventarioEstaPorEncima =>
      'All inventory is above minimum stock.';

  @override
  String get todos => 'All';

  @override
  String todosVar(String v0) {
    return 'All ($v0)';
  }

  @override
  String get todosLosDuenos => 'All owners';

  @override
  String get todosLosDuenosYEmpleados => 'All owners & staff';

  @override
  String get todosLosNegocios => 'All branches';

  @override
  String get todosTusProductosClientesFacturasE =>
      'All your products, customers, invoices, and history remain 100% intact';

  @override
  String get tomaAutomaticamenteTuMarcaColoresY =>
      'automatically adopts your brand, colors, and logo.';

  @override
  String get topProductos => 'Top Products';

  @override
  String get topVentas => 'Top Sales';

  @override
  String get topeDescuentoEncargados => 'Staff discount cap (%)';

  @override
  String get topeMaximoDeDescuentoPos => 'Max POS discount cap (%)';

  @override
  String get topeUsos => 'Usage limit';

  @override
  String get total => 'Total';

  @override
  String get totalACobrar => 'Total Due';

  @override
  String get totalACobrar2 => 'Total Due';

  @override
  String get totalAPagar => 'Total to pay';

  @override
  String get totalAReembolsar => 'Total Refund';

  @override
  String get totalDeLaVenta => 'Sale Total';

  @override
  String get totalDescuentos => 'Total Discounts';

  @override
  String get totalEstimado => 'Estimated total';

  @override
  String get totalVendido => 'Total sold';

  @override
  String get total2 => 'Total:';

  @override
  String totalVar(String v0) {
    return 'Total: $v0';
  }

  @override
  String get totalesConsolidados => 'CONSOLIDATED TOTALS';

  @override
  String get totales => 'total.';

  @override
  String trabajandoConDatosLocalesVarVistas(String v0, String v1) {
    return 'Working with local data ($v0 cached views)$v1';
  }

  @override
  String get transacciones => 'Transactions';

  @override
  String get transf => 'Transfer';

  @override
  String tuComprobanteQuedoRegistradoAutomaticamenteEn(String v0) {
    return 'Your receipt was automatically recorded in $v0.';
  }

  @override
  String get tuConfiguracionExigeQueElCliente =>
      'Your settings require the customer to have a registered Tax ID / National ID.';

  @override
  String get tuConfiguracionExigeSeleccionarUnCliente =>
      'Your settings require selecting a registered customer before checkout.';

  @override
  String get tuNegocio => 'Your Branch';

  @override
  String get tuNombre => 'Your name *';

  @override
  String get tuOrdenEstaVacia => 'Your order is empty';

  @override
  String tuPedidoVar(String v0) {
    return 'Your Order ($v0)';
  }

  @override
  String get tuPedidoEstaVacioAgregaProductos =>
      'Your order is empty. Add catalog items.';

  @override
  String get tuSuscripcionDe360partesRequiereRenovacion =>
      'Your 360PARTES subscription requires renewal';

  @override
  String get tuSuscripcionSaas => 'your SaaS subscription';

  @override
  String get tuSuscripcionSaasVence => 'Your SaaS subscription expires';

  @override
  String get tuWhatsappTelefono => 'Your WhatsApp / Phone';

  @override
  String get tusDatosSiemprePermanecen100Seguros =>
      'Your data always remains 100% safe.';

  @override
  String get tusModulosAddOn => 'your Add-on modules';

  @override
  String get tusModulosAddOnVencen => 'Your Add-on modules expire';

  @override
  String get ubicaEstaSedeEnOpenstreetmapPara =>
      'Pin this branch on OpenStreetMap for nearby stock lookup and DIAN/Factus e-invoicing.';

  @override
  String get ubicaTusSedesEnOpenstreetmapY =>
      'Locate branches on OpenStreetMap and find available stock sorted by real distance.';

  @override
  String get ubicacion => 'Location';

  @override
  String get ubicacionAproximadaDetectadaPuedesHacerClic =>
      'Approximate location detected. Click the map to adjust the pin.';

  @override
  String get ubicacionAproximadaPorRed => 'approximate network location';

  @override
  String get ubicacionAproximadaPorRed2 => 'Approximate network location';

  @override
  String get ubicacionDeSede => 'Branch Location';

  @override
  String ubicacionDetectadaPorRedVarPuedes(String v0) {
    return 'Network location detected: $v0. You can fine-tune the pin by clicking on the map.';
  }

  @override
  String get ubicacionGeograficaDeLaSedeGuardada =>
      'Branch geographic location saved.';

  @override
  String get ubicacionGpsRealDetectada => 'Real GPS location detected.';

  @override
  String ubicacionGuardadaParaLaSedeVar(String v0) {
    return 'Location saved for branch \"$v0\".';
  }

  @override
  String get ubicando => 'Locating...';

  @override
  String get ubicar => 'Locate';

  @override
  String get ultimoAno => 'Last year';

  @override
  String get ultimos15Dias => 'Last 15 days';

  @override
  String get ultimos30Dias => 'Last 30 days';

  @override
  String get ultimos7Dias => 'Last 7 days';

  @override
  String get ultimos90Dias => 'Last 90 days';

  @override
  String get ultimosMovimientosYVentasEnVivo => 'Latest activity & live sales';

  @override
  String get umbral => 'Threshold (%):';

  @override
  String get umbralStockBajo => 'Low stock threshold';

  @override
  String get un => 'ea';

  @override
  String get unicamenteATusEmpleados => 'only to your employees';

  @override
  String get unicamenteConsultaDisponibilidadYPreciosDe =>
      'View-only access to stock availability and selling prices across branches.';

  @override
  String get unidad => 'Unit';

  @override
  String get unidades => 'Units';

  @override
  String get unidadesDeMedida => 'Units of Measure';

  @override
  String get unidadesEnStock => 'Units in Stock';

  @override
  String get unidadesEnStock2 => 'Units in Stock';

  @override
  String get urlDeAccesoPersonalizadoParaTu =>
      'Custom access URL for your team:';

  @override
  String get urlDeWebhookCopiada => 'Webhook URL copied';

  @override
  String get urlDirectaDelLogo => 'Direct logo URL...';

  @override
  String get usaColorDeMarca => 'Uses brand color';

  @override
  String get usaTuCorreoRegistrado => 'Use your registered email';

  @override
  String get usaTuNombreComercialPorDefecto =>
      'Uses your brand name by default';

  @override
  String get usarComoPasarelaPredeterminada => 'Use as default gateway';

  @override
  String get usarLogoGlobal => 'Use global logo';

  @override
  String get usarMiGps => 'Use my GPS';

  @override
  String get usarMiLogoYColorCorporativo =>
      'Use my corporate logo and color in system emails (password resets & alerts)';

  @override
  String get usarMiSmtpPropio => 'Use my own SMTP';

  @override
  String get usarOtroCorreoODocumento => 'Use another email or ID';

  @override
  String get usdDolarEstadounidense => 'USD — US Dollar (\$)';

  @override
  String get usdDolares => 'USD — Dollars';

  @override
  String get usdDolaresEstadounidenses => 'USD — US Dollars';

  @override
  String get useAnotherEmailId => 'Use another email / ID';

  @override
  String get usuario => 'User';

  @override
  String get usuarioFactusEmail => 'Factus Username (Email)';

  @override
  String get usuarioSmtp => 'SMTP Username';

  @override
  String get usuarioYEmpresa => 'User & Company';

  @override
  String get utilidadSobreVentas => 'Sales Profit';

  @override
  String utilidadVar(String v0) {
    return 'Profit: $v0';
  }

  @override
  String get vaciar => 'Clear cart';

  @override
  String get validaHastaOpcional => 'Valid until (optional)';

  @override
  String get validaQueElClienteElegidoTenga =>
      'Validates that the selected customer has a registered ID before completing the sale.';

  @override
  String get valor => 'Value';

  @override
  String get valor1Punto => '1 point value (\$)';

  @override
  String get valorAntes => 'BEFORE Value';

  @override
  String get valorComercial => 'Commercial Value';

  @override
  String get valorComercialInventario => 'Commercial inventory value';

  @override
  String valorComercialVar(String v0) {
    return 'Commercial value: $v0';
  }

  @override
  String get valorDespues => 'AFTER Value';

  @override
  String get valorInv => 'Inv. Value';

  @override
  String get valorInventario => 'Inventory Value';

  @override
  String valorMensualActualVarCop(String v0) {
    return 'Current monthly fee: \$$v0 COP';
  }

  @override
  String get valoracionDeInventarioPorSede => 'Inventory Valuation by Branch';

  @override
  String get vehiculoModeloCompatible => 'Compatible Vehicle / Model';

  @override
  String venceVar(String v0) {
    return 'Due $v0';
  }

  @override
  String get vence => 'Due:';

  @override
  String venceVar2(String v0) {
    return 'Due: $v0';
  }

  @override
  String get vencida => 'Overdue';

  @override
  String get vencido => 'EXPIRED';

  @override
  String get vendeEnPosConsultaDisponibilidadY =>
      'Sell at POS, check availability, and manage customers.';

  @override
  String get vendeEnPosConsultaInventarioY =>
      'Sells in POS, views inventory and customers';

  @override
  String get vender => 'Sell';

  @override
  String get venta => 'Sale';

  @override
  String ventaVarGuardadaEnModoOffline(String v0) {
    return 'Sale $v0 saved in Offline mode. It will sync automatically once internet returns.';
  }

  @override
  String get venta2 => 'Sale #';

  @override
  String get ventaDeProductosCreaVentaAutomatica =>
      'Product sale (auto-creates Sale)';

  @override
  String get ventaEliminadaYStockRestauradoAl =>
      'Sale voided and stock restored to inventory';

  @override
  String get ventaGlobal => 'Global Sales';

  @override
  String get ventaOnline => 'Online Sale';

  @override
  String get ventaRegistradaConExito => 'Sale recorded successfully';

  @override
  String get ventas => 'Sales';

  @override
  String get ventasPos => 'Sales / POS';

  @override
  String get ventasAcumuladas => 'Cumulative sales';

  @override
  String get ventasDelMes => 'Monthly sales';

  @override
  String get ventasGlobales => 'Global Sales';

  @override
  String get ventasHoy => 'Sales today';

  @override
  String get ventasOfflineListasParaSincronizar =>
      'Offline sales ready to sync';

  @override
  String get ventasPos2 => 'POS Sales';

  @override
  String get ventasTotales => 'Total Sales';

  @override
  String get ventasTotalesGastosTotales => 'Total Sales - Total Expenses';

  @override
  String get ventasTotales2 => 'Total sales (';

  @override
  String get ventasTotalesGastosTotales2 => 'Total Sales − Total Expenses';

  @override
  String get ventasYDevoluciones => 'Sales & Returns';

  @override
  String get ventasGastosBalanceEInventarioDel =>
      'Monthly sales, expenses, balance & inventory';

  @override
  String get ver => 'View';

  @override
  String get verAbonos => 'View Payments';

  @override
  String get verAnaliticaBi => 'View BI Analytics';

  @override
  String get verAsistente => 'View assistant';

  @override
  String get verDetalle => 'View details';

  @override
  String get verDetalleDeMiPlan => 'View my plan details';

  @override
  String get verDuenos => 'View owners';

  @override
  String get verHistorialCompleto => 'View full history';

  @override
  String get verInventario => 'View inventory';

  @override
  String get verPlanActivo => 'View active plan';

  @override
  String get verProductosDeLaVenta => 'View sale items';

  @override
  String get verQr => 'View QR';

  @override
  String get verRegistro => 'View record';

  @override
  String verSedesDelClienteVar(String v0) {
    return 'View client branches ($v0)';
  }

  @override
  String get verTerminos => 'View Terms';

  @override
  String get verTerminosDeServicioYSla => 'View Terms of Service & SLA →';

  @override
  String get verTienda => 'View Store';

  @override
  String get verTodo => 'View all';

  @override
  String verTodosLosVar(String v0) {
    return 'View all $v0';
  }

  @override
  String get verificaCadaRequisitoAntesDePasar =>
      'Verify each requirement before moving your e-invoicing to production.';

  @override
  String get verificaElClienteMetodoDePago =>
      'Verify customer, payment method, and line items before issuing';

  @override
  String get verificaLosDatosAntesDeContabilizar =>
      'Verify details before recording this expense';

  @override
  String get verificacionPin => 'PIN Verification';

  @override
  String get verificacionPorPinDeUnSolo => 'One-time PIN verification';

  @override
  String get verificandoAcceso => 'Verifying access...';

  @override
  String get verificandoSesion => 'Verifying session...';

  @override
  String get version20261 => 'Version 2026.1';

  @override
  String get version20261CumplimientoHabeasData =>
      'Version 2026.1 · Habeas Data Compliance';

  @override
  String get versionB2b20261Colombia => 'B2B Version · 2026.1 · Colombia';

  @override
  String get visible => 'Visible';

  @override
  String get vistaCompleta => 'Full view';

  @override
  String get vistaGlobal => 'Global View';

  @override
  String get vistaPreviaEnTiempoReal => 'Real-time preview';

  @override
  String get vistaPreviaEnVivo => 'Live Preview (';

  @override
  String get vistaPreviaEnWhatsapp => 'WhatsApp preview';

  @override
  String vistaPreviaEtiquetaVar(String v0) {
    return 'Label preview ($v0)';
  }

  @override
  String get vistaPreviaRecibo => 'Receipt preview';

  @override
  String get vistaPreviaWebYMovil => 'Web & Mobile preview';

  @override
  String get vistaTabla => 'Table view';

  @override
  String get vistaTarjetas => 'Cards view';

  @override
  String get vistasYCatalogosGuardadosLocalmentePara =>
      'views and catalogs stored locally so you can keep selling even if internet goes down.';

  @override
  String get visual => 'Visual';

  @override
  String get visualizaLosAdministradoresPropietariosContratadosE =>
      'View contracted owner accounts and inspect their branches.';

  @override
  String get visualizaTodasLasSedesActivasSu =>
      'View all active branches, product volume and stock, and jump in with 1 click.';

  @override
  String get visualizaYUbicaTodasLasSedes =>
      'View and locate all branches across all owners on OpenStreetMap + countries & DANE municipalities.';

  @override
  String get visualizacion => 'Visualization';

  @override
  String get volver => 'Back';

  @override
  String get volverA360partes => 'Back to 360PARTES';

  @override
  String get volverAEdicionIndividual => 'Back to single edit';

  @override
  String get volverAMisSedes => 'Back to my branches';

  @override
  String get volverAlChat => 'Back to chat';

  @override
  String get volverAlInicio => 'Back to home';

  @override
  String get volverAlInicioDeSesion2 => 'Back to sign in';

  @override
  String get volverAlLogin => 'Back to login';

  @override
  String get webEscritorioAndroid => 'Web · Desktop · Android';

  @override
  String get webYAndroidSincronizados => 'Web & Android synced';

  @override
  String get webEscritorioYAndroidSincronizados =>
      'Web, Desktop & Android synced';

  @override
  String get webhookEventsSecret => 'Webhook / Events Secret';

  @override
  String get webhookEliminado => 'Webhook deleted.';

  @override
  String get webhookRegistradoCorrectamente =>
      'Webhook registered successfully.';

  @override
  String webhookVarVar(String v0, String v1) {
    return 'Webhook: $v0 $v1';
  }

  @override
  String get webhooksSalientesFirmadosHmacSha256 =>
      'Outgoing Webhooks (HMAC-SHA256 Signed)';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get whatsapp57 => 'WhatsApp (+57...)';

  @override
  String get whatsappTelefono => 'WhatsApp / Phone';

  @override
  String get whatsappExclusivoDeEstaSedeOpcional =>
      'Exclusive WhatsApp for this branch (optional)';

  @override
  String get whatsappParaRecibirPedidos => 'WhatsApp to receive orders';

  @override
  String get whatsapp573000000000Miempresa =>
      'WhatsApp: +57 300 000 0000 · @mycompany';

  @override
  String get widgetsDelInicioDashboardYApp =>
      'Home / Dashboard Widgets & Installable App (PWA)';

  @override
  String get windowsDesktop => 'Windows Desktop';

  @override
  String get wompiColombiaPseNequiQrBre =>
      'Wompi (Colombia · PSE, Nequi, QR, Bre-B, Cards)';

  @override
  String get wompiBreBUbl21 => 'Wompi, Bre-B, UBL 2.1';

  @override
  String get xmlDian => 'DIAN XML';

  @override
  String get xmlNoDisponible => 'XML unavailable.';

  @override
  String yVarMas(String v0) {
    return 'and $v0 more';
  }

  @override
  String get yModoOfflineCompletoSinDescargar =>
      'and full offline mode — no 90 MB download or Windows SmartScreen warnings.';

  @override
  String get ySeReactivaranAlInstanteApenas =>
      'and will reactivate instantly once your renewal is confirmed.';

  @override
  String get ySusAbonosAsociados => 'and its associated payments.';

  @override
  String get yaPague => 'I already paid';

  @override
  String get yaTengoUnPin => 'I already have a PIN →';

  @override
  String get zonaHorariaIana => 'Timezone (IANA)';

  @override
  String get msg1Seleccionado => '1 Selected';

  @override
  String get msg1Cuenta => '1. Account';

  @override
  String get msg2Visual => '2. Visual';

  @override
  String get msg3Modulos => '3. Modules';

  @override
  String get msg4Permisos => '4. Permissions';

  @override
  String get aProveedores => 'To Suppliers';

  @override
  String get abrirPuntoDeVentaPos => 'Open Point of Sale (POS)';

  @override
  String get accesosHabilitadosParaTuPlanY =>
      'Access enabled for your plan and role';

  @override
  String get activaElBluetoothDelCelularAntes =>
      'Turn on your phone Bluetooth before printing.';

  @override
  String get activarTodos => 'Enable all';

  @override
  String get actualizaTuClaveDeAcceso => 'Update your password';

  @override
  String get actualizarAhora => 'Refresh now';

  @override
  String get administraTusProveedores => 'Manage your suppliers';

  @override
  String get agregarNegocio2 => 'Add branch';

  @override
  String get agregarProductoDelInventario => 'Add product from inventory';

  @override
  String get agregarUnRepuestoAlInventario => 'Add an item to inventory';

  @override
  String get aliadosYAbastecimiento => 'Partners & supply';

  @override
  String get alto => 'High';

  @override
  String get anchoPapel => 'Paper width:';

  @override
  String get apariencia => 'Appearance';

  @override
  String get aparienciaGuardadaYAplicada => 'Appearance saved & applied';

  @override
  String get apellido2 => 'Last name';

  @override
  String get articulosLotesYStock => 'Items, batches & stock';

  @override
  String get auditoria => 'Audit';

  @override
  String get anadir => 'Add';

  @override
  String get anadirStock => 'Add Stock';

  @override
  String get aunNoHayFacturasElectronicasEmitidas =>
      'No electronic invoices issued in this branch yet.';

  @override
  String get borrarFiltros => 'Clear filters';

  @override
  String get buscarDuenoMarcaONegocio => 'Search owner, brand, or branch...';

  @override
  String get buscarImpresoras => 'Search printers';

  @override
  String get buscarPorIdDeVenta => 'Search by sale ID...';

  @override
  String get buscarProductoCercano => 'Search nearby product...';

  @override
  String get buscarRepuestoSkuMarcaOReferencia =>
      'Search item, SKU, brand, or reference...';

  @override
  String get buscarRepuesto => 'Search item...';

  @override
  String get basicoPosInv => 'Basic (POS + Inv.)';

  @override
  String get cambiosRealizadosAntesDespues => 'CHANGES MADE (BEFORE → AFTER)';

  @override
  String get cufeCopiado => 'CUFE copied';

  @override
  String get cambiarDeSedeNegocio => 'Switch branch / store';

  @override
  String get cambiarNegocio => 'Switch branch';

  @override
  String get cantidadAAbonar2 => 'Amount to pay';

  @override
  String get cantidadInvalida => 'Invalid quantity';

  @override
  String get centroOfflineYSincronizacion => 'Offline Center & Sync';

  @override
  String get cerrarSesionDeTodasFormas => 'Sign out anyway';

  @override
  String get coloresPrincipales => 'Primary colors';

  @override
  String get comparar => 'Compare';

  @override
  String get completaNombreApellidoYCorreo =>
      'Fill in first name, last name, and email';

  @override
  String get completaNombreApellidoYCorreoEn =>
      'Fill in first name, last name, and email in the Account tab';

  @override
  String get comprasYCaja => 'Purchases & Cash';

  @override
  String get conceptoProducto => 'Concept / Product';

  @override
  String get configuracionDeGroqGuardada => 'Groq configuration saved';

  @override
  String get confirmarEliminacion => 'Confirm Deletion';

  @override
  String get consultaEnTodasLasSedes => 'Check across all branches';

  @override
  String get consultaInventarioVentasOPideUna =>
      'Ask about inventory, sales, or request an action...';

  @override
  String get consultaModulosPermisosYPersonalizaColores =>
      'View modules, permissions, and customize colors/font';

  @override
  String get consultaStockEnTodosLosNegocios =>
      'Check stock across all branches';

  @override
  String get consultaVentasRealizadas => 'View completed sales';

  @override
  String get consultandoSistemaConGroq => 'Querying system with Groq...';

  @override
  String get continuarVendiendo => 'Keep selling';

  @override
  String get contrasenaActualizadaCorrectamenteBienvenido =>
      'Password updated successfully. Welcome!';

  @override
  String get controlGlobalSaasMultiNegocio =>
      'Global multi-branch SaaS control';

  @override
  String get controlarInventario => 'Manage inventory';

  @override
  String get copiarCufe => 'Copy CUFE';

  @override
  String get copiarAOtrosNegociosOpcional =>
      'Copy to other branches (Optional)';

  @override
  String get copiarEnlaceDePago => 'Copy payment link';

  @override
  String get copiarEnlaceYCompartir => 'Copy link & share';

  @override
  String get costoUnitario => 'Unit Cost';

  @override
  String get cotizacionesOrdenesRemisionesYFacturarEn =>
      'Quotes, orders, delivery notes & 1-click invoicing';

  @override
  String get cotizacionOrdenDeServicioRemisionO2 =>
      'Quote, Work Order, Delivery Note, or Warranty';

  @override
  String get crearNuevoNegocio => 'Create new branch';

  @override
  String get creditoConProveedorRegistrado => 'Supplier credit recorded';

  @override
  String get cuenta => 'Account';

  @override
  String get descartar => 'Discard';

  @override
  String get descuento3 => 'Discount (\$)';

  @override
  String get detalle => 'Detail';

  @override
  String get directorioYCartera => 'Directory & receivables';

  @override
  String get disponibilidad => 'Availability';

  @override
  String get disponibilidadGlobal2 => 'Global availability';

  @override
  String get duenoRegistrado => 'Owner registered';

  @override
  String get duenosModulosPermisosYBrandingGlobal =>
      'Owners, modules, permissions & global branding';

  @override
  String get editarPrecioSugerido => 'Edit Suggested Price';

  @override
  String get editarPrecioUnitario => 'Edit unit price';

  @override
  String get egresosComprasYDeudas => 'Expenses, purchases & debts';

  @override
  String get ejFrenosMotorElectrico => 'e.g. Brakes, Engine, Electrical...';

  @override
  String get ejToyotaBoschNgk => 'e.g. Toyota, Bosch, NGK...';

  @override
  String get elCarritoEstaVacio => 'Cart is empty';

  @override
  String get elPrecioSugeridoNoPuedeSer =>
      'Suggested price cannot be lower than cost';

  @override
  String get eliminarNegocio => 'Delete Branch';

  @override
  String get emisionElectronicaNotasCreditoYCufe =>
      'Electronic emission, Credit Notes & CUFE';

  @override
  String get emitirNotaCredito => 'Issue Credit Note';

  @override
  String get enlaceCopiado2 => 'Link copied';

  @override
  String get enlaceDePagoCopiado => 'Payment link copied';

  @override
  String get enviarPin => 'Send PIN';

  @override
  String get errorAlEliminarSoloDueno => 'Error deleting (owner only)';

  @override
  String get escanearCodigo => 'Scan barcode';

  @override
  String get escanearCodigoDeBarras => 'Scan barcode';

  @override
  String get escanerDeCodigoDeBarrasProximamente =>
      'Barcode scanner coming soon';

  @override
  String get estadoActualizado => 'Status updated';

  @override
  String get estadisticas => 'Statistics';

  @override
  String get evolucionDeVentas => 'Sales Trend';

  @override
  String get facturaElectronicaUbl21 => 'UBL 2.1 Electronic Invoice';

  @override
  String get fechaCredito => 'Credit Date';

  @override
  String get fechaLimiteOpcional => 'Due Date (Optional)';

  @override
  String get fotoRetiradaGuardaElProductoPara =>
      'Photo removed. Save product to confirm.';

  @override
  String get gastoRegistrado => 'Expense recorded';

  @override
  String get generandoArchivoExcel => 'Generating Excel file...';

  @override
  String get geolocalizacionYStockCercano => 'Geolocation & nearby stock';

  @override
  String get georreferenciacionYBusquedaPorKm =>
      'Geolocation & distance search (km)';

  @override
  String get gestionaLasMarcas => 'Manage brands';

  @override
  String get gestionaTuCarteraDeClientes => 'Manage your customer portfolio';

  @override
  String get graficasMargenesYFinanzas => 'Charts, margins & finance';

  @override
  String get graficasMargenesYFinanzasDelNegocio =>
      'Business charts, margins & finance';

  @override
  String get guardarYAplicarApariencia => 'Save & apply appearance';

  @override
  String get historialDeAbonos => 'Payment History';

  @override
  String get historialDeVentas2 => 'Sales history';

  @override
  String get ivaUtilidadYExportacionSiigoAlegra =>
      'VAT, profit & Siigo / Alegra / World Office export';

  @override
  String get idiomaDeLaAplicacion => 'App Language';

  @override
  String get imprimirBt => 'Print BT';

  @override
  String get imprimirTicketTermicoBt => 'Print Thermal Receipt (BT)';

  @override
  String get indicaClienteYAlMenos1 => 'Select customer and at least 1 product';

  @override
  String get informacionBasica => 'Basic Information';

  @override
  String get ingresaElPinDe6Digitos =>
      'Enter the 6-digit PIN sent to your email.';

  @override
  String get ingresaTuCorreoParaRecibirUn =>
      'Enter your email to receive a security PIN.';

  @override
  String get iniciaSesion => 'Sign in';

  @override
  String get laContrasenaDebeTenerMinimo6 =>
      'Password must be at least 6 characters';

  @override
  String get laImpresoraNoConfirmoLaRecepcion =>
      'Printer did not confirm receipt printing.';

  @override
  String get linkQr => 'QR Link';

  @override
  String get listo => 'Done';

  @override
  String get limiteMensualDeConsultasIa => 'Monthly AI queries limit';

  @override
  String get mapaGlobal => 'Global Map';

  @override
  String get marcarTodas => 'Select all';

  @override
  String get miSistemaYApariencia => 'My System & Appearance';

  @override
  String get motorGroqIa => 'Groq AI Engine';

  @override
  String get maxEncargados => 'Max staff';

  @override
  String get maxNegocios => 'Max branches';

  @override
  String get negocioSing => 'Branch (sing.)';

  @override
  String get negocioCreado => 'Branch created';

  @override
  String get negociosPlur => 'Branches (plur.)';

  @override
  String get noHayAbonosRegistrados => 'No payments recorded';

  @override
  String get noHayDatosSuficientes => 'Not enough data';

  @override
  String get noHayDocumentosComercialesRegistrados =>
      'No commercial documents recorded';

  @override
  String get noHaySuficienteStockDisponible => 'Not enough stock available';

  @override
  String get noSeEncontraronProductos => 'No products found';

  @override
  String get noSePudoCargarLaDisponibilidad => 'Could not load availability';

  @override
  String get noTienesOtrosNegocios => 'You have no other branches.';

  @override
  String get nombreClienteProveedorOpcional =>
      'Customer / supplier name (optional)';

  @override
  String get nombreDeLaMarca => 'Brand name';

  @override
  String get notasObservaciones => 'Notes / Remarks';

  @override
  String get nuevoLink => 'New Link';

  @override
  String get nomina => 'Payroll';

  @override
  String get organizaTusProductos => 'Organize your products';

  @override
  String get pinDeSeguridad => 'Security PIN';

  @override
  String get precioVenta => 'SELLING PRICE';

  @override
  String get pagoAProveedorCreaCompra => 'Supplier payment (creates Purchase)';

  @override
  String get paletasCompletasPredefinidas => 'Predefined full palettes';

  @override
  String get parametrizaModulosYAccionesPorColaborador =>
      'Configure modules and actions per team member';

  @override
  String get parametrizaNegociosModulosHabilitadosYPermisos =>
      'Configure branches, enabled modules & action permissions';

  @override
  String get perfilesRapidos1Toque => 'Quick profiles (1 tap)';

  @override
  String get plantillaDeIndustria => 'Industry template';

  @override
  String get porFavorSeleccionaUnaCategoria2 => 'Please select a category';

  @override
  String get porFavorSeleccionaUnaMarca2 => 'Please select a brand';

  @override
  String get precioSugerido => 'Suggested Price';

  @override
  String get preciosEInventario => 'Pricing & Inventory';

  @override
  String get registroAntes => 'RECORD BEFORE';

  @override
  String get registroDespues => 'RECORD AFTER';

  @override
  String get recordar => 'Remember';

  @override
  String get recuperarAcceso => 'Recover access';

  @override
  String get registrarCredito => 'Record credit';

  @override
  String get reintentarEnvio => 'Retry submission';

  @override
  String get reintentoEnviado => 'Retry sent';

  @override
  String get resumenDeVenta => 'Sale Summary';

  @override
  String get resumenFinanciero => 'Financial summary';

  @override
  String get reversaVentasYStock => 'Reverse sales & stock';

  @override
  String get reversionDeVentasYStock => 'Sales & stock reversal';

  @override
  String get revisaLosDatos => 'Review details';

  @override
  String get sedesGeorreferenciadas => 'GEOLOCATED BRANCHES';

  @override
  String get stockOrdenadoPorCercania => 'STOCK SORTED BY DISTANCE';

  @override
  String get sedesActivas => 'Active branches';

  @override
  String get sedesYStockCercano => 'Branches & Nearby Stock';

  @override
  String get seleccionaAlMenos1RepuestoPara =>
      'Select at least 1 item to return';

  @override
  String get seleccionaAlMenosUnNegocio => 'Select at least one branch';

  @override
  String get seleccionarProveedor => 'Select Supplier';

  @override
  String get siEscribesUnaContrasenaManualDebe =>
      'If entering a manual password, it must be at least 6 characters';

  @override
  String get sinRegistrosDeAuditoriaAun => 'No audit records yet';

  @override
  String get soloCatalogo => 'Catalog Only';

  @override
  String get soloElPropietarioDeLaCuenta =>
      'Only the account owner can modify global appearance.';

  @override
  String get soloEnStock => 'In stock only';

  @override
  String get stockGlobal => 'Global Stock';

  @override
  String get stockAnadidoExitosamente => 'Stock added successfully';

  @override
  String get suscripcionMensualCopilotoIa =>
      'Monthly Subscription — AI Copilot';

  @override
  String get tamanoDeLetra => 'Font size';

  @override
  String get ticketEnviadoALaImpresoraTermica =>
      'Receipt sent to thermal printer.';

  @override
  String get todoElInventarioEstaEnNiveles =>
      'All inventory is at optimal levels.';

  @override
  String get urlDeLogoOpcional => 'Logo URL (optional)';

  @override
  String get urlDelLogoOpcional => 'Logo URL (optional)';

  @override
  String get ventaOnlineCreaVentaAutomatica =>
      'Online sale (auto-creates Sale)';

  @override
  String get ventasTotalesDelPeriodo => 'Total sales for the period';

  @override
  String get verCompraFinal => 'View final order';

  @override
  String get verTodas => 'View all';

  @override
  String get volverAlSelectorDeNegocios => 'Back to branch selector';

  @override
  String get wompiPseNequiQrBreB => 'Wompi (PSE / Nequi / QR / Bre-B)';

  @override
  String get wompiMpStripeYBreB => 'Wompi, MP, Stripe & Bre-B';

  @override
  String get wompiMercadoPagoStripeYQr =>
      'Wompi, Mercado Pago, Stripe & QR with your logo';

  @override
  String get estasSeguroDeQueDeseasCerrar =>
      'Are you sure you want to sign out?';

  @override
  String get estasSeguroDeQueDeseasEliminar =>
      'Are you sure you want to delete this record?';

  @override
  String get nuevoEn360partes => 'New to 360PARTES?';

  @override
  String get queDeseasCrear => 'What would you like to create?';

  @override
  String get queNegocioQuieresAdministrar =>
      'Which branch do you want to manage?';

  @override
  String get itemSing => 'Item (sing.)';

  @override
  String get itemsPlur => 'Items (plur.)';

  @override
  String get reportes2 => 'REPORTS';

  @override
  String get contactos => 'CONTACTS';

  @override
  String get catalogo => 'CATALOG';

  @override
  String get pagosDianYContabilidad => 'PAYMENTS, DIAN & ACCOUNTING';

  @override
  String get equipoOfflineYSeguridad => 'TEAM, OFFLINE & SECURITY';

  @override
  String get enLineaTodoSincronizado => 'Online · All synced';

  @override
  String get sinConexionModoLocalActivo => 'Offline · Local mode active';

  @override
  String get superadminGlobal => 'Global SuperAdmin';
}
