// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get lecturaAcciones => ' · Lectura + Acciones';

  @override
  String get soloConsulta => ' · Solo consulta';

  @override
  String get vol => ' · Vol.';

  @override
  String get incl => ' incl.';

  @override
  String get clienteLibreNuevo => '-- Cliente libre / nuevo --';

  @override
  String get montoLibreSinProductoEspecifico =>
      '-- Monto libre / Sin producto específico --';

  @override
  String varAuto(String v0) {
    return '-$v0% auto';
  }

  @override
  String get elSistemaAbriraDirectamenteElAcceso =>
      ', el sistema abrirá directamente el acceso con el logo y colores de esta empresa.';

  @override
  String get msg360partesInstaladaComoAppDeEscritorio =>
      '¡360PARTES instalada como App de Escritorio! Ya aparece en tu Escritorio y Menú Inicio.';

  @override
  String get contrasenaPersonalConfiguradaYaPuedesOperar =>
      '¡Contraseña personal configurada! Ya puedes operar el sistema.';

  @override
  String get estasAlDiaNoTienesSaldos =>
      '¡Estás al día! No tienes saldos pendientes.';

  @override
  String get graciasPorSuCompra => '¡Gracias por su compra!';

  @override
  String get pagoAprobadoYRegistrado => '¡Pago aprobado y registrado!';

  @override
  String get estaAccionEsIrreversibleYEliminara =>
      '? Esta acción es irreversible y eliminará todos sus registros asociados.';

  @override
  String get perderaAccesoInmediatoALaPlataforma =>
      '? Perderá acceso inmediato a la plataforma.';

  @override
  String get aQuienDeseasPersonalizarLosPermisos =>
      '¿A quién deseas personalizar los permisos?';

  @override
  String get eliminarCategoria => '¿Eliminar categoría?';

  @override
  String get eliminarCliente => '¿Eliminar cliente?';

  @override
  String get eliminarEsteProductoDelInventario =>
      '¿Eliminar este producto del inventario?';

  @override
  String get eliminarMarca => '¿Eliminar marca?';

  @override
  String get eliminarProveedor => '¿Eliminar proveedor?';

  @override
  String get estasSeguroDeEliminar => '¿Estás seguro de eliminar';

  @override
  String get olvidasteTuContrasena => '¿Olvidaste tu contraseña?';

  @override
  String get prefieresInstaladorClasicoExe =>
      '¿Prefieres instalador clásico (.exe)?';

  @override
  String get queFaltantesPuedoCubrirTrasladandoStock =>
      '¿Qué faltantes puedo cubrir trasladando stock desde otra sede?';

  @override
  String get seguroQueDeseasEliminarA => '¿Seguro que deseas eliminar a';

  @override
  String get tienesCuponDeDescuento => '¿Tienes cupón de descuento?';

  @override
  String get adicionalmenteElPuntoDeVentaCuenta =>
      '. Adicionalmente, el Punto de Venta cuenta con modo';

  @override
  String get alEntrarPorPrimeraVezEl =>
      '. Al entrar por primera vez, el sistema le pedirá crear su propia clave personal.';

  @override
  String get seValidaCriptograficamenteYSeAlmacena =>
      '. Se valida criptográficamente y se almacena cifrado en reposo con Fernet.';

  @override
  String get tusPermisosComoDuenoPermanecenIntactos =>
      '. Tus permisos como Dueño permanecen intactos y ningún empleado podrá exceder lo que tu plan habilita.';

  @override
  String get p12Pfx => '.p12 / .pfx';

  @override
  String varEncargados(String v0) {
    return '· $v0 encargados';
  }

  @override
  String get abonado => '· Abonado:';

  @override
  String autoXvar(String v0) {
    return '· auto x$v0+';
  }

  @override
  String get catalogoEnTiempoReal => '· Catálogo en tiempo real';

  @override
  String get permisos => '· Permisos:';

  @override
  String get prefijo => '· Prefijo';

  @override
  String puntoActualVar(String v0) {
    return '· Punto actual: $v0';
  }

  @override
  String get stock => '· Stock:';

  @override
  String get usos => '· Usos:';

  @override
  String get verDiff => '· Ver diff';

  @override
  String get actual => '(actual)';

  @override
  String factusVar(String v0) {
    return '(Factus #$v0)';
  }

  @override
  String get opcional => '(Opcional)';

  @override
  String varVarStockVar(String v0, String v1, String v2) {
    return '$v0 · $v1 (Stock: $v2)';
  }

  @override
  String varAcceso(String v0) {
    return '$v0 · Acceso';
  }

  @override
  String varCloudErp(String v0) {
    return '$v0 · CLOUD ERP';
  }

  @override
  String varConsolaSaasMultiTenantVar(String v0, String v1) {
    return '$v0 · Consola SaaS Multi-Tenant · $v1';
  }

  @override
  String varPortalB2b(String v0) {
    return '$v0 · Portal B2B';
  }

  @override
  String varSoftwareComercial(String v0) {
    return '$v0 · Software Comercial';
  }

  @override
  String varVarDesc(String v0, String v1) {
    return '$v0 ($v1% desc.)';
  }

  @override
  String varVarConElServidor(String v0, String v1) {
    return '$v0 $v1 con el servidor.';
  }

  @override
  String varVarPorSubirAlServidor(String v0, String v1) {
    return '$v0 $v1 por subir al servidor.';
  }

  @override
  String varVarSincronizadas(String v0, String v1) {
    return '$v0 $v1 sincronizadas';
  }

  @override
  String varVarConsultas(String v0, String v1) {
    return '$v0 / $v1 consultas';
  }

  @override
  String varVarConsultasEsteMes(String v0, String v1) {
    return '$v0 / $v1 consultas este mes';
  }

  @override
  String varUn(String v0) {
    return '$v0 / UN';
  }

  @override
  String varAsociadosVar(String v0, String v1) {
    return '$v0 asociados ($v1)';
  }

  @override
  String varClientes(String v0) {
    return '$v0 clientes';
  }

  @override
  String varConsultasIlimitado(String v0) {
    return '$v0 consultas (ilimitado)';
  }

  @override
  String varConsultasEsteMes(String v0) {
    return '$v0 consultas este mes';
  }

  @override
  String varConvertidaEnVentaPosE(String v0) {
    return '$v0 convertida en venta POS e inventario descontado.';
  }

  @override
  String varCreadaCorrectamente(String v0) {
    return '$v0 creada correctamente.';
  }

  @override
  String varCreadoExitosamente(String v0) {
    return '$v0 creado exitosamente';
  }

  @override
  String varDisp(String v0) {
    return '$v0 disp.';
  }

  @override
  String varEnVarDiasRenuevaA(String v0, String v1) {
    return '$v0 en $v1 días. Renueva a tiempo para evitar interrupciones.';
  }

  @override
  String varEnCola(String v0) {
    return '$v0 en cola';
  }

  @override
  String varEnPedido(String v0) {
    return '$v0 en pedido';
  }

  @override
  String varEsteMes(String v0) {
    return '$v0 este mes';
  }

  @override
  String varEtiquetas(String v0) {
    return '$v0 etiquetas';
  }

  @override
  String varEventosRegistrados(String v0) {
    return '$v0 eventos registrados';
  }

  @override
  String varItemS(String v0) {
    return '$v0 ítem(s)';
  }

  @override
  String varKbListoParaVerificar(String v0) {
    return '$v0 KB · Listo para verificar';
  }

  @override
  String varKm(String v0) {
    return '$v0 km';
  }

  @override
  String varModulos(String v0) {
    return '$v0 módulos';
  }

  @override
  String varMovidaAVar(String v0, String v1) {
    return '$v0 movida a «$v1».';
  }

  @override
  String varMovimientovarRegistrados(String v0, String v1) {
    return '$v0 movimiento$v1 registrados';
  }

  @override
  String varNegocioS(String v0) {
    return '$v0 negocio(s)';
  }

  @override
  String varNegocios(String v0) {
    return '$v0 negocios';
  }

  @override
  String varNegociosRegistrados(String v0) {
    return '$v0 Negocios Registrados';
  }

  @override
  String varPasarelasVarLinks(String v0, String v1) {
    return '$v0 pasarelas · $v1 links';
  }

  @override
  String varProductos(String v0) {
    return '$v0 productos';
  }

  @override
  String varProductosVar(String v0, String v1) {
    return '$v0 productos · $v1';
  }

  @override
  String varProductosDetectados(String v0) {
    return '$v0 productos detectados';
  }

  @override
  String varProductosListosParaPrevisualizarE(String v0) {
    return '$v0 productos listos para previsualizar e importar.';
  }

  @override
  String varProveedores(String v0) {
    return '$v0 proveedores';
  }

  @override
  String varProveedoresEnSede(String v0) {
    return '$v0 proveedores en sede';
  }

  @override
  String varPts(String v0) {
    return '$v0 pts';
  }

  @override
  String varPtsDisponiblesVar(String v0, String v1) {
    return '$v0 pts disponibles ($v1)';
  }

  @override
  String varReferenciasVarEnStockCritico(String v0, String v1) {
    return '$v0 referencias · $v1 en stock crítico';
  }

  @override
  String varRefs(String v0) {
    return '$v0 refs';
  }

  @override
  String varRegistros(String v0) {
    return '$v0 registros';
  }

  @override
  String varSedes(String v0) {
    return '$v0 sedes';
  }

  @override
  String varSedesVarDocs(String v0, String v1) {
    return '$v0 sedes · $v1 docs';
  }

  @override
  String varSeleccionados(String v0) {
    return '$v0 seleccionados';
  }

  @override
  String varSinLeer(String v0) {
    return '$v0 sin leer';
  }

  @override
  String varUn2(String v0) {
    return '$v0 un';
  }

  @override
  String varUnDisp(String v0) {
    return '$v0 UN disp.';
  }

  @override
  String varUnVar(String v0, String v1) {
    return '$v0 un. × \$$v1';
  }

  @override
  String varUndVarLineas(String v0, String v1) {
    return '$v0 und. · $v1 líneas';
  }

  @override
  String varUnids(String v0) {
    return '$v0 unids.';
  }

  @override
  String varVentavarPosEsperandoSubidaAutomatica(String v0, String v1) {
    return '$v0 venta$v1 POS esperando subida automática';
  }

  @override
  String varVentas(String v0) {
    return '$v0 ventas';
  }

  @override
  String varVentasEnTotal(String v0) {
    return '$v0 ventas en total';
  }

  @override
  String varVentasPendientesRequierenRevision(String v0) {
    return '$v0 ventas pendientes requieren revisión.';
  }

  @override
  String var360partesCloud(String v0) {
    return '$v0.360partes.cloud';
  }

  @override
  String varVarSedesEnMapaVar(String v0, String v1, String v2) {
    return '$v0/$v1 sedes en mapa · $v2 países';
  }

  @override
  String varLoginOrgVar(String v0, String v1) {
    return '$v0/login?org=$v1';
  }

  @override
  String varCompletado(String v0) {
    return '$v0% completado';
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
  String get minegocioO3001234567 => '@minegocio o 3001234567';

  @override
  String get gananciasDespuesDeGastosVentasTotales =>
      '* Ganancias después de gastos = Ventas Totales − Gastos Totales';

  @override
  String get participacion => '% Participación';

  @override
  String get porcentaje => '% Porcentaje';

  @override
  String get superaTuTope => '%) supera tu tope (';

  @override
  String get dejarVacioParaMantener => '•••••••• (dejar vacío para mantener)';

  @override
  String get volverAlInicioDeSesion => '← Volver al inicio de sesión';

  @override
  String get agregar => '+ Agregar';

  @override
  String get agregarNegocio => '+ Agregar negocio';

  @override
  String get crear => '+ Crear';

  @override
  String get crearCupon => '+ Crear Cupón';

  @override
  String get generarApiKey => '+ Generar API Key';

  @override
  String get stock2 => '+ Stock';

  @override
  String varUn3(String v0) {
    return '+$v0 un.';
  }

  @override
  String varEnOrden(String v0) {
    return '×$v0 en orden';
  }

  @override
  String get certificadoActivo => '✓ Certificado activo:';

  @override
  String get configurada => '✓ Configurada';

  @override
  String get defaultLabel => '✓ Default';

  @override
  String get guardadaCifrada => '✓ Guardada cifrada';

  @override
  String get montoFijo => '\$ Monto Fijo';

  @override
  String get msg0Ej45000 => '0 (ej. \$45.000)';

  @override
  String get msg0DesactivadoEj500000ExigePin =>
      '0 = desactivado. Ej. 500000 exige PIN desde \$500.000.';

  @override
  String get msg0SinLimiteEj7Exige =>
      '0 = sin límite. Ej. 7 exige PIN si la venta supera 7 días.';

  @override
  String get msg1UsuarioContadorGratisIncluido =>
      '1 Usuario Contador Gratis incluido';

  @override
  String get msg1CuentaYLimites => '1. Cuenta y Límites';

  @override
  String get msg1DescargarPlantillaExcel => '1. Descargar Plantilla Excel';

  @override
  String get msg1ModalidadesDeLicenciamientoYFacturacion =>
      '1. Modalidades de Licenciamiento y Facturación';

  @override
  String get msg1TratamientoYCustodiaDeDatos =>
      '1. Tratamiento y Custodia de Datos Personales y Comerciales';

  @override
  String get msg100SinLimiteEj15Exige =>
      '100 = sin límite. Ej. 15 exige PIN si descuentan más del 15%.';

  @override
  String get msg100AlClientePropietario => '100% al cliente propietario';

  @override
  String get msg100Offline => '100% Offline';

  @override
  String get msg2Ej4500000 => '2 (ej. \$45.000,00)';

  @override
  String get msg2DisponibilidadSla995Y =>
      '2. Disponibilidad (SLA 99.5%) y Respaldos Automáticos';

  @override
  String get msg2FinalidadDelTratamiento => '2. Finalidad del Tratamiento';

  @override
  String get msg2PersonalizacionVisual => '2. Personalización Visual';

  @override
  String get msg2SeleccionarArchivoExcel => '2. Seleccionar Archivo Excel';

  @override
  String get msg3DerechosDelTitularHabeasData =>
      '3. Derechos del Titular (Habeas Data)';

  @override
  String get msg3MatrizDeModulos => '3. Matriz de Módulos';

  @override
  String get msg3PropiedadDeLosDatosY =>
      '3. Propiedad de los Datos y Portabilidad';

  @override
  String get msg360partesSeguridad => '360PARTES · SEGURIDAD';

  @override
  String get msg360partesEscritorioPwaOffline =>
      '360PARTES Escritorio (PWA Offline)';

  @override
  String get msg360partesOfreceDosModalidadesComercialesClaramente =>
      '360PARTES ofrece dos modalidades comerciales claramente diferenciadas y visibles en el panel';

  @override
  String get msg360partesCloud => '360partes.cloud';

  @override
  String get msg4FacturacionElectronicaDianFactusY =>
      '4. Facturación Electrónica DIAN / Factus y Pasarelas de Pago';

  @override
  String get msg4MatrizDePermisos => '4. Matriz de Permisos';

  @override
  String get msg4SeguridadHistorialDeAccesosY =>
      '4. Seguridad, Historial de Accesos y Responsable de Datos';

  @override
  String get msg5SeguridadAuditoriaYProteccionDe =>
      '5. Seguridad, Auditoría y Protección de Datos (Ley 1581 de 2012)';

  @override
  String get msg5025MmEstandar => '50 × 25 mm (Estándar)';

  @override
  String get msg500VacioIlimitado => '500 (vacío = ilimitado)';

  @override
  String get abonar => 'Abonar';

  @override
  String get abonarACredito => 'Abonar a Crédito';

  @override
  String get abonarDinero => 'Abonar Dinero';

  @override
  String get abono => 'Abono #';

  @override
  String get abonoRegistrado => 'Abono registrado';

  @override
  String get abonosACreditosPayment => 'Abonos a créditos (PAYMENT)';

  @override
  String get abreSinWiFiYSincroniza =>
      'Abre sin Wi-Fi y sincroniza ventas POS al volver.';

  @override
  String get abreUnaNuevaSedeCon => 'Abre una nueva sede con';

  @override
  String get abrir => 'Abrir';

  @override
  String get abrirPanelCompletoDeParametrizacion =>
      'Abrir panel completo de parametrización';

  @override
  String get abrirPortal => 'Abrir Portal';

  @override
  String get abrirVistaPreviaDelLogin => 'Abrir vista previa del Login';

  @override
  String get accesibilidadContrasteYTipografia =>
      'Accesibilidad, Contraste y Tipografía';

  @override
  String get accesoATodosMisNegociosActuales =>
      'Acceso a todos mis negocios actuales y futuros';

  @override
  String get accesoVerificadoPorCodigoUnico360partes =>
      'Acceso verificado por código único · 360PARTES';

  @override
  String get acceso => 'Acceso:';

  @override
  String get accesosDirectosAConsultaMultiSede =>
      'Accesos directos a consulta multi-sede, operación de negocios y personalización visual.';

  @override
  String accesosPrincipalesParaVenderAnalizarEl(String v0) {
    return 'Accesos principales para vender, analizar el rendimiento BI, controlar stock e inspeccionar tus $v0.';
  }

  @override
  String get accesosRapidos => 'Accesos Rápidos';

  @override
  String get accion => 'Acción';

  @override
  String get acciones => 'Acciones';

  @override
  String get accionesGranularesPorRecursoVerCrear =>
      'Acciones granulares por recurso (Ver, Crear, Editar, Eliminar, Exportar)';

  @override
  String get accionesHabilitadasRestringidas =>
      'Acciones habilitadas / restringidas';

  @override
  String get accionesPermitidas => 'Acciones Permitidas';

  @override
  String get aceptaXlsxXlsOCsvMax =>
      'Acepta .xlsx, .xls o .csv (máx. 2.000 filas)';

  @override
  String get aceptadas => 'aceptadas';

  @override
  String get aceroIndustrialBase => 'Acero Industrial (Base)';

  @override
  String get activa => 'Activa';

  @override
  String get activaEsteEquipo => 'Activa · Este equipo';

  @override
  String get activaMensual => 'Activa (Mensual)';

  @override
  String get activaOBloqueaModulosCompletosPara =>
      'Activa o bloquea módulos completos para este dueño (Web y Móvil):';

  @override
  String get activaODesactivaLosModulosDel =>
      'Activa o desactiva los módulos del menú que podrá ver este perfil de empleado.';

  @override
  String get activaYLista => 'Activa y lista';

  @override
  String get activandoOffline => 'Activando offline...';

  @override
  String get activarCalculoDeImpuestosEnVentas =>
      'Activar cálculo de impuestos en ventas y links de pago';

  @override
  String get activarCatalogoPublico => 'Activar Catálogo Público';

  @override
  String get activarComoTopeMaximoObligatorioPara =>
      'Activar como tope máximo obligatorio para todos mis empleados';

  @override
  String get activarMantenimiento => 'Activar Mantenimiento';

  @override
  String get activarProgramaDePuntos => 'Activar programa de puntos';

  @override
  String activasVar(String v0) {
    return 'Activas ($v0)';
  }

  @override
  String get actividadReciente => 'Actividad reciente';

  @override
  String get actividadReciente2 => 'Actividad Reciente';

  @override
  String get activo => 'Activo';

  @override
  String get activo2 => 'ACTIVO';

  @override
  String activoVarTenants(String v0) {
    return 'Activo · $v0 tenants';
  }

  @override
  String get activoEnEstaSede => 'Activo en esta sede';

  @override
  String get activoYUnaSuscripcionMensualVigente =>
      'activo y una suscripción mensual vigente.';

  @override
  String get activos => 'activos';

  @override
  String get activosEnPlataforma => 'Activos en plataforma';

  @override
  String get actual2 => 'Actual';

  @override
  String get actual3 => 'ACTUAL';

  @override
  String get actualizaElNombreODescripcionDe =>
      'Actualiza el nombre o descripción de la categoría';

  @override
  String get actualizaElNombreODescripcionDe2 =>
      'Actualiza el nombre o descripción de la marca';

  @override
  String get actualizaElNombreYLaMoneda =>
      'Actualiza el nombre y la moneda operativa de la sede';

  @override
  String get actualizaEspecificacionesPreciosCategoriaOFotografia =>
      'Actualiza especificaciones, precios, categoría o fotografía';

  @override
  String get actualizaLaInformacionDelProveedor =>
      'Actualiza la información del proveedor';

  @override
  String get actualizaLosDatosDeContactoDel =>
      'Actualiza los datos de contacto del cliente';

  @override
  String get actualizaProveedorConceptoMontoOFechas =>
      'Actualiza proveedor, concepto, monto o fechas de vencimiento';

  @override
  String get actualizaTusCredencialesDeAcceso =>
      'Actualiza tus credenciales de acceso';

  @override
  String get actualizaTusCredencialesDeAccesoDe =>
      'Actualiza tus credenciales de acceso de forma segura';

  @override
  String get actualizandoClave => 'Actualizando clave...';

  @override
  String get actualizar => 'Actualizar';

  @override
  String get actualizarContrasena => 'Actualizar Contraseña';

  @override
  String get actualizarCorreo => 'Actualizar Correo';

  @override
  String get actualizarDatosDePlataforma => 'Actualizar datos de plataforma';

  @override
  String get actualizarSiElSkuYaExiste => 'Actualizar si el SKU ya existe';

  @override
  String get actualizarStockAhora => 'Actualizar stock ahora';

  @override
  String get adaptaElFlujoDeEstadosA =>
      'Adapta el flujo de estados a tu negocio (ej. Taller, Distribuidora, Ferretería)';

  @override
  String get administraCuentasPropietariasBrandingCorporativoLimites =>
      'Administra cuentas propietarias, branding corporativo, límites de sedes, módulos y permisos granulares.';

  @override
  String get administraTuPlanPermisosAparienciaEquipo =>
      'Administra tu plan, permisos, apariencia, equipo de encargados y seguridad.';

  @override
  String get administracionYPlataforma => 'Administración y plataforma';

  @override
  String get administracionCanalesYConfiguracion =>
      'Administración, canales y configuración';

  @override
  String get administradorDeSucursal => 'Administrador de Sucursal';

  @override
  String get administrar => 'Administrar';

  @override
  String get agotado => 'Agotado';

  @override
  String get agotados => 'Agotados';

  @override
  String get agregaAlMenosUnProductoO =>
      'Agrega al menos un producto o servicio al documento.';

  @override
  String get agregaAlMenosUnProductoO2 =>
      'Agrega al menos un producto o servicio para continuar.';

  @override
  String get agregaDatosClaveDeTuOperacion =>
      'Agrega datos clave de tu operación (ej. Placa, Kilometraje, Técnico, Chasis, Talla) sin tocar código.';

  @override
  String get agregaProductosAlCarritoParaGenerar =>
      'Agrega productos al carrito para generar un link de pago.';

  @override
  String get agregaUnNombreYAlMenos =>
      'Agrega un nombre y al menos 1 producto al combo.';

  @override
  String get agregaUnaReferenciaAlCatalogoPaso =>
      'Agrega una referencia al catálogo paso a paso';

  @override
  String get agregar2 => 'Agregar';

  @override
  String get agregarAlPedido => 'Agregar al pedido';

  @override
  String get agregarItem => 'Agregar ítem';

  @override
  String get agruparPorDimension => 'Agrupar por (Dimensión)';

  @override
  String get ajustaCadaColorDelModoClaro =>
      'Ajusta cada color del modo claro y oscuro. Los cambios se aplican y guardan automáticamente.';

  @override
  String get ajustaPaletasIdentidadTipografiaContrasteY =>
      'Ajusta paletas, identidad, tipografía, contraste y preferencias del portal.';

  @override
  String get ajustesDeStockStock => 'Ajustes de stock (+ Stock)';

  @override
  String get alEntrarA => 'Al entrar a';

  @override
  String get alMenosUnCaracterEspecial =>
      'Al menos un carácter especial (@#\$!*...)';

  @override
  String get alMenosUnNumero09 => 'Al menos un número (0-9)';

  @override
  String get alMenosUnaMayusculaAZ => 'Al menos una mayúscula (A-Z)';

  @override
  String get alMenosUnaMinusculaAZ => 'Al menos una minúscula (a-z)';

  @override
  String get alertarAlDuenoCadaVezQue =>
      'Alertar al dueño cada vez que se anule o elimine una venta';

  @override
  String get alertarAutomaticamenteCuandoUnProductoLlegue =>
      'Alertar automáticamente cuando un producto llegue a stock crítico';

  @override
  String get alertarCuandoUnDescuentoEnPos =>
      'Alertar cuando un descuento en POS supere el umbral';

  @override
  String get alertarVentasDestacadasMayoresAOpcional =>
      'Alertar ventas destacadas mayores a (opcional)';

  @override
  String get alertasDeStockCritico => 'Alertas de Stock Crítico';

  @override
  String get alineacionDeCabeceraYLogo => 'Alineación de cabecera y logo';

  @override
  String alistamientoDeProduccionVarVar(String v0, String v1) {
    return 'Alistamiento de Producción ($v0 · $v1)';
  }

  @override
  String get almacenadaDirectamenteEnElServidorPuedes =>
      'Almacenada directamente en el servidor. Puedes reemplazarla o eliminarla cuando lo necesites.';

  @override
  String get almacenadoConCifradoBcryptUsadoPara =>
      'Almacenado con cifrado bcrypt. Usado para autorizar operaciones sensibles.';

  @override
  String get altoContraste => 'Alto contraste';

  @override
  String get ambiente => 'Ambiente';

  @override
  String get amplia => 'Amplia';

  @override
  String get analisisMultiSede => 'Análisis Multi-Sede';

  @override
  String get analiticaBiYFinanzas => 'Analítica BI y Finanzas';

  @override
  String get analizaSedesPideTrasladosOEjecuta =>
      'Analiza sedes, pide traslados o ejecuta un cambio...';

  @override
  String get analizandoSedesYEjecutandoHerramientas =>
      'Analizando sedes y ejecutando herramientas...';

  @override
  String get anterior => 'Anterior';

  @override
  String get antesDespues => 'Antes / Después';

  @override
  String get anular => 'Anular';

  @override
  String get anularYEliminarVenta => 'Anular y Eliminar Venta';

  @override
  String get anadirANegocios => 'Añadir a negocios';

  @override
  String get anadirCampo => 'Añadir Campo';

  @override
  String get anadirEtapa => 'Añadir etapa';

  @override
  String get anadirEtapaAEsteProceso => 'Añadir etapa a este proceso';

  @override
  String get anadirTambienAEstosNegocios => 'Añadir también a estos negocios';

  @override
  String get anoActual => 'Año actual';

  @override
  String get aparienciaBaseRestaurada => 'Apariencia base restaurada';

  @override
  String get aparienciaPersonal => 'Apariencia Personal';

  @override
  String get apellido => 'Apellido *';

  @override
  String get apiBackend => 'API Backend';

  @override
  String get apiKeyActiva => 'API KEY ACTIVA';

  @override
  String get apiKeyCopiada => 'API Key copiada.';

  @override
  String get apiKeyDeGroqPendiente => 'API Key de Groq pendiente';

  @override
  String get apiKeyGeneradaCopialaAhoraNo =>
      'API Key generada. Cópiala ahora (no volverá a mostrarse).';

  @override
  String get apiKeyPropiaDeGroqByok =>
      'API Key propia de Groq (BYOK opcional · cifrada con Fernet)';

  @override
  String get apiKeyRevocada => 'API Key revocada.';

  @override
  String get apiKeysCorporativasN8nZapierMake =>
      'API Keys Corporativas (n8n · Zapier · Make · Integraciones)';

  @override
  String get apiKeysYWebhooks => 'API Keys y Webhooks';

  @override
  String get aplicacionYNegociosGuardadosParaTrabajar =>
      'Aplicación y negocios guardados para trabajar sin internet.';

  @override
  String get aplicando => 'Aplicando...';

  @override
  String get aplicar => 'Aplicar';

  @override
  String get appDeEscritorioActivaHazClic =>
      'App de Escritorio activa · Haz clic para gestionar caché Offline';

  @override
  String get appDeEscritorioActivaEnEste =>
      'App de Escritorio activa en este equipo';

  @override
  String get appMovil => 'App Móvil';

  @override
  String get appOffline => 'App Offline';

  @override
  String get appPc => 'App PC';

  @override
  String aprobacionRequeridaElMontoSuperaVar(String v0) {
    return 'Aprobación requerida: el monto supera \$$v0';
  }

  @override
  String aprobacionRequeridaHanPasadoVarDias(String v0, String v1) {
    return 'Aprobación requerida: han pasado $v0 días desde la venta (máx. sin PIN: $v1 días)';
  }

  @override
  String get aprobada => 'Aprobada';

  @override
  String get aprobar => 'Aprobar';

  @override
  String get aprovisionaUnNuevoTenantConMarca =>
      'Aprovisiona un nuevo tenant con marca, industria, negocio inicial y matriz de acceso.';

  @override
  String archivoCsvVarDescargado(String v0) {
    return 'Archivo CSV ($v0) descargado.';
  }

  @override
  String get archivoExportadoCorrectamente => 'Archivo exportado correctamente';

  @override
  String get arriendo => 'Arriendo';

  @override
  String get articulo => 'ARTÍCULO';

  @override
  String get articulos => 'Artículos';

  @override
  String get articulosMasVendidosEnAnaliticaBi =>
      'Artículos más vendidos en Analítica BI';

  @override
  String get asignaNegociosSeleccionaUnPerfilRapido =>
      'Asigna negocios, selecciona un perfil rápido o personaliza cada módulo y acción';

  @override
  String get asistenteIaFlotanteConGroqPara =>
      'Asistente IA flotante con Groq para consultar y operar el sistema en lenguaje natural';

  @override
  String get atributosPersonalizadosDeIndustria =>
      'Atributos Personalizados de Industria';

  @override
  String get auditoria360 => 'Auditoría 360';

  @override
  String get auditoriaDeLaPlataforma => 'Auditoría de la plataforma';

  @override
  String get auditoriaYTrazabilidad => 'Auditoría y Trazabilidad';

  @override
  String get aunNoHasCreadoNingunEncargado =>
      'Aún no has creado ningún encargado';

  @override
  String get aunNoHasGeneradoLinksDe =>
      'Aún no has generado links de pago en esta sede. Haz clic en';

  @override
  String get aunNoHayDuenosContratadosRegistrados =>
      'Aún no hay dueños contratados registrados.';

  @override
  String get aunNoHayReglasGuardadasDile =>
      'Aún no hay reglas guardadas. Dile al copiloto algo como:';

  @override
  String get aunNoHayResolucionesORangos =>
      'Aún no hay resoluciones o rangos sincronizados para esta sede.';

  @override
  String get aunNoHayTransaccionesOmnicanalesRegistradas =>
      'Aún no hay transacciones omnicanales registradas.';

  @override
  String get aunNoSeHanEmitidoDocumentos =>
      'Aún no se han emitido documentos electrónicos en esta sede.';

  @override
  String get aunNoSeHanRegistradoAbonos => 'Aún no se han registrado abonos';

  @override
  String get aunNoTienesNegociosCreados => 'Aún no tienes negocios creados.';

  @override
  String get aunSinConexionAInternetLas =>
      'Aún sin conexión a internet. Las ventas siguen seguras en cola.';

  @override
  String get auto => 'Auto';

  @override
  String get autoDesdeUn => 'Auto desde (UN)';

  @override
  String get autoGenerarDesdeMarca => 'Auto-generar desde marca';

  @override
  String get automatico => 'Automático';

  @override
  String get automaticoManual => 'Automático / Manual';

  @override
  String get automaticoDelProducto => 'Automático del producto';

  @override
  String get automatizacionesYSmtp => 'Automatizaciones y SMTP';

  @override
  String get automax => 'automax';

  @override
  String get avisarPorWhatsapp => 'Avisar por WhatsApp';

  @override
  String get ayer => 'Ayer';

  @override
  String get backupBd => 'Backup BD';

  @override
  String get backupDescargadoCorrectamente => 'Backup descargado correctamente';

  @override
  String get backupsDeBd => 'Backups de BD';

  @override
  String get bajar => 'Bajar';

  @override
  String get balanceNeto => 'Balance neto';

  @override
  String get balanceNeto2 => 'Balance Neto';

  @override
  String balanceNetoIvaVar(String v0) {
    return 'Balance neto IVA: $v0';
  }

  @override
  String get barraLateral => 'Barra lateral';

  @override
  String get barraLateral2 => 'Barra Lateral';

  @override
  String get base => 'Base';

  @override
  String get baseSinVencimiento => 'BASE SIN VENCIMIENTO';

  @override
  String baseVar(String v0) {
    return 'Base: $v0';
  }

  @override
  String get basicoPosInventario => 'Básico (POS + Inventario)';

  @override
  String get biRun => 'Ejecutar Reporte';

  @override
  String get biSave => 'Guardar Reporte';

  @override
  String get biSubtitle =>
      'Crea gráficas y tablas cruzadas personalizadas, guárdalas y expórtalas a Excel.';

  @override
  String get biTitle => 'Constructor Visual de Reportes BI';

  @override
  String get bitacoraInmutableDeAccesosCreacionesEdiciones =>
      'Bitácora inmutable de accesos, creaciones, ediciones y eliminaciones con comparativo antes/después.';

  @override
  String get bloqueaAutomaticamenteElIngresoYSesiones =>
      'Bloquea automáticamente el ingreso y sesiones de empleados fuera de los días y horas autorizadas.';

  @override
  String get bloqueaCobrarAConsumidorFinalSi =>
      'Bloquea cobrar a \"Consumidor Final\" si necesitas fidelización o facturación nominal.';

  @override
  String get bloqueaTemporalmenteEstaTerminalWeb =>
      'Bloquea temporalmente esta terminal web';

  @override
  String get bloqueado => 'Bloqueado';

  @override
  String get bloquearVentasPorDebajoDelPrecio =>
      'Bloquear ventas por debajo del precio de costo';

  @override
  String get bodegaIndependiente => 'Bodega independiente';

  @override
  String get bodegueroInventario => 'Bodeguero / Inventario';

  @override
  String get bordes => 'Bordes';

  @override
  String get borradorCotizacion => 'Borrador / Cotización';

  @override
  String get botoneraRapidaDeFavoritos => 'Botonera Rápida de Favoritos (';

  @override
  String get buscando => 'Buscando...';

  @override
  String buscarVar(String v0) {
    return 'Buscar $v0...';
  }

  @override
  String get buscarAccion => 'Buscar acción...';

  @override
  String get buscarCategoria => 'Buscar categoría...';

  @override
  String get buscarClienteDocumentoOTelefono =>
      'Buscar cliente, documento o teléfono...';

  @override
  String get buscarCliente => 'Buscar cliente...';

  @override
  String get buscarDireccionOCiudadEnOpenstreetmap =>
      'Buscar dirección o ciudad en OpenStreetMap...';

  @override
  String get buscarDuenoOMarca => 'Buscar dueño o marca...';

  @override
  String get buscarDuenoMarcaIndustriaOCorreo =>
      'Buscar dueño, marca, industria o correo...';

  @override
  String get buscarDueno => 'Buscar dueño...';

  @override
  String get buscarEntidad => 'Buscar entidad...';

  @override
  String get buscarEstado => 'Buscar estado...';

  @override
  String get buscarEstilo => 'Buscar estilo...';

  @override
  String get buscarFolioClienteONotas => 'Buscar folio, cliente o notas...';

  @override
  String get buscarMarca => 'Buscar marca...';

  @override
  String get buscarModelo => 'Buscar modelo...';

  @override
  String get buscarModo => 'Buscar modo...';

  @override
  String get buscarModuloODueno => 'Buscar módulo o dueño...';

  @override
  String get buscarMoneda => 'Buscar moneda...';

  @override
  String get buscarNegocioODueno => 'Buscar negocio o dueño...';

  @override
  String get buscarNegocio => 'Buscar negocio...';

  @override
  String get buscarOpcion => 'Buscar opción...';

  @override
  String get buscarPeriodo => 'Buscar período...';

  @override
  String get buscarPorIdDeVentaO => 'Buscar por ID de venta o factura...';

  @override
  String get buscarPorNombreDelRepuestoSku =>
      'Buscar por nombre del repuesto, SKU, código, referencia o modelo...';

  @override
  String get buscarPorNombreOSku => 'Buscar por nombre o SKU...';

  @override
  String get buscarPorNombreSkuOEscanear =>
      'Buscar por nombre, SKU o escanear código de barras... (F2)';

  @override
  String get buscarPorUsuarioCorreoIpCiudad =>
      'Buscar por usuario, correo, IP, ciudad o departamento...';

  @override
  String get buscarProductoReferenciaOMarca =>
      'Buscar producto, referencia o marca...';

  @override
  String get buscarProveedorNitOContacto =>
      'Buscar proveedor, NIT o contacto...';

  @override
  String get buscarProveedor => 'Buscar proveedor...';

  @override
  String get buscarSede => 'Buscar sede...';

  @override
  String get buscarStockCercano => 'Buscar Stock Cercano';

  @override
  String get buscarStockMasCercano => 'Buscar Stock Más Cercano';

  @override
  String get buscarTextoEnAccionProductoFactura =>
      'Buscar texto en acción, producto, factura, IP o cambios (presiona Enter)...';

  @override
  String get cabeceraPropiaDeSede => 'Cabecera propia de sede';

  @override
  String get cadaCambioSeAplicaYGuarda =>
      'Cada cambio se aplica y guarda en tiempo real sin necesidad de confirmar.';

  @override
  String get cadaSedeQuedaConectadaATus =>
      'Cada sede queda conectada a tus marcas, categorías, permisos de equipo y reportes consolidados en tiempo real.';

  @override
  String get cajaYStock => 'Caja y Stock';

  @override
  String get cajeroPuntoDeVenta => 'Cajero / Punto de Venta';

  @override
  String get calculandoDistancias => 'Calculando distancias...';

  @override
  String get calculandoMetricasConsolidadas =>
      'Calculando métricas consolidadas...';

  @override
  String get calculando => 'Calculando...';

  @override
  String get calle102030Ciudad => 'Calle 10 # 20-30, Ciudad';

  @override
  String get cambiaTuContrasenaInicial => 'Cambia tu Contraseña Inicial';

  @override
  String cambiarVar(String v0) {
    return 'Cambiar $v0';
  }

  @override
  String get cambiarAEspanol => 'Cambiar a Español';

  @override
  String get cambiarContrasena => 'Cambiar contraseña';

  @override
  String get cambiarContrasena2 => 'Cambiar Contraseña';

  @override
  String get cambiarCorreo => 'Cambiar Correo';

  @override
  String get cambiarFoto => 'Cambiar foto';

  @override
  String get cambio => 'cambio';

  @override
  String get cambioDeContrasena => 'Cambio de contraseña';

  @override
  String get cambiosHoy => 'Cambios hoy';

  @override
  String get cambiosInstantaneos => 'Cambios instantáneos';

  @override
  String get campo => 'Campo';

  @override
  String get camposDeRepuestosOemModelo => 'Campos de Repuestos (OEM/Modelo)';

  @override
  String get camposEImpresionEtiquetas => 'Campos e Impresión Etiquetas';

  @override
  String get camposEspecializadosDeRepuestosAutomotricesMoto =>
      'Campos especializados de repuestos automotrices/moto';

  @override
  String get camposModificadosAntesVsDespues =>
      'Campos modificados (Antes vs Después)';

  @override
  String get camposPersonalizadosDeCliente =>
      'Campos personalizados de cliente';

  @override
  String get camposPersonalizadosPorIndustriaProductosClientes =>
      'Campos Personalizados por Industria (Productos, Clientes y Ventas)';

  @override
  String get canalesConectados => 'Canales conectados';

  @override
  String get cancelar => 'Cancelar';

  @override
  String get cancelarLink => 'Cancelar link';

  @override
  String canjeandoVarPuntosVar(String v0, String v1) {
    return 'Canjeando $v0 puntos (-$v1).';
  }

  @override
  String get canjear => 'Canjear';

  @override
  String get cant => 'Cant.';

  @override
  String get cantADevolver => 'Cant. a devolver:';

  @override
  String get cantidadAAbonar => 'Cantidad a abonar (\$)';

  @override
  String get cantidadAIngresar => 'Cantidad a Ingresar';

  @override
  String get cantidadDeCopias => 'Cantidad de copias';

  @override
  String get cantidadDeRegistros => 'Cantidad de Registros';

  @override
  String get cantidadEnCarrito => 'Cantidad en carrito';

  @override
  String get capitalInvertido => 'Capital invertido';

  @override
  String get capitalInvertidoACostoFrenteA =>
      'Capital invertido a costo frente a valor comercial disponible en cada negocio';

  @override
  String get cargandoCatalogoEnLinea => 'Cargando catálogo en línea...';

  @override
  String get cargandoClientesYAdministradoresContratados =>
      'Cargando clientes y administradores contratados...';

  @override
  String get cargandoContextoDeLaSede => 'Cargando contexto de la sede...';

  @override
  String get cargandoDisponibilidadDeInventario =>
      'Cargando disponibilidad de inventario...';

  @override
  String get cargandoDocumentos => 'Cargando documentos...';

  @override
  String get cargandoEncargados => 'Cargando encargados...';

  @override
  String get cargandoEnlaces => 'Cargando enlaces...';

  @override
  String get cargandoGestorDePermisosDeEmpleados =>
      'Cargando gestor de permisos de empleados...';

  @override
  String get cargandoHistorialDeSesiones => 'Cargando historial de sesiones...';

  @override
  String get cargandoInformacionDePlataforma =>
      'Cargando información de plataforma...';

  @override
  String get cargandoInventario => 'Cargando inventario...';

  @override
  String get cargandoParametrizacionOperativa =>
      'Cargando parametrización operativa...';

  @override
  String get cargandoPasarelaDePagoSegura =>
      'Cargando pasarela de pago segura...';

  @override
  String get cargandoPerfilDelSistema => 'Cargando perfil del sistema...';

  @override
  String get cargandoRegistrosDeAuditoria =>
      'Cargando registros de auditoría...';

  @override
  String get cargandoSedesYPermisos => 'Cargando sedes y permisos...';

  @override
  String get cargandoVentas => 'Cargando ventas...';

  @override
  String get cargando => 'Cargando...';

  @override
  String get carritoDeVentasFacturacionCobroE =>
      'Carrito de ventas, facturación, cobro e historial de ventas';

  @override
  String get catalogoNoDisponible => 'Catálogo no disponible';

  @override
  String get catalogoPublicoActivo => 'Catálogo Público Activo';

  @override
  String get catalogoPublicoYMiniTiendaOnline =>
      'Catálogo Público y Mini-Tienda Online';

  @override
  String get catalogoPublicoYPortalB2b => 'Catálogo Público y Portal B2B';

  @override
  String get catalogosPagosGastos => 'Catálogos (Pagos / Gastos)';

  @override
  String get categoria => 'Categoría';

  @override
  String get categoriaMarca => 'Categoría / Marca';

  @override
  String get categoriaActualizadaExitosamente =>
      'Categoría actualizada exitosamente';

  @override
  String get categoriaCreadaExitosamente => 'Categoría creada exitosamente';

  @override
  String get categoriaDeGasto => 'Categoría de Gasto';

  @override
  String get categoriaDeProducto => 'Categoría de Producto';

  @override
  String get categoriaEliminada => 'Categoría eliminada';

  @override
  String get categorias => 'Categorías';

  @override
  String get categoriasDeGastos => 'Categorías de Gastos';

  @override
  String get cedulaNit => 'Cédula / NIT';

  @override
  String get centrado => 'Centrado';

  @override
  String get centradoMinimalista => 'Centrado Minimalista';

  @override
  String get centralizacionDePaisesCiudadesDaneUbicacion =>
      'Centralización de países, ciudades DANE, ubicación exacta de sedes y stock por cercanía';

  @override
  String get centroDeAlertas => 'Centro de Alertas';

  @override
  String cerradaVar(String v0) {
    return 'Cerrada · $v0';
  }

  @override
  String cerradaVar2(String v0) {
    return 'Cerrada $v0';
  }

  @override
  String get cerrando => 'Cerrando...';

  @override
  String get cerrar => 'Cerrar';

  @override
  String get cerrarEsc => 'Cerrar (Esc)';

  @override
  String cerrarLasDemasSesionesVar(String v0) {
    return 'Cerrar las demás sesiones ($v0)';
  }

  @override
  String get cerrarMenu => 'Cerrar menú';

  @override
  String get cerrarSesion => 'Cerrar sesión';

  @override
  String certificadoVarAplicadoYCifradoEn(String v0, String v1) {
    return 'Certificado $v0 aplicado y cifrado en $v1 sedes.';
  }

  @override
  String certificadoVarVerificadoYCifradoCorrectamente(String v0) {
    return 'Certificado $v0 verificado y cifrado correctamente.';
  }

  @override
  String get certificadoDigitalP12Pfx => 'Certificado Digital (.p12 / .pfx)';

  @override
  String get cierreDiarioEnVivo => 'Cierre Diario en Vivo (';

  @override
  String cierreDiarioEnviadoAVar(String v0) {
    return 'Cierre diario enviado a $v0.';
  }

  @override
  String get cierreDiarioProgramadoPorCorreo =>
      'Cierre diario programado por correo';

  @override
  String get ciudad => 'Ciudad';

  @override
  String get ciudadMunicipioDane => 'Ciudad / Municipio DANE';

  @override
  String get claro => 'Claro';

  @override
  String get clasico => 'Clásico';

  @override
  String get clasificacion => 'Clasificación';

  @override
  String get clasificacionDeProductosPorCategorias =>
      'Clasificación de productos por categorías';

  @override
  String get claveTecnicaDianParaCufeDirecto =>
      'Clave Técnica DIAN (para CUFE Directo)';

  @override
  String get claveTemporal => 'Clave temporal:';

  @override
  String get clicParaAbrirArrastraACualquier =>
      'Clic para abrir · Arrastra a cualquier esquina';

  @override
  String get clicParaCopiarElEnlaceDel =>
      'Clic para copiar el enlace del subdominio';

  @override
  String get clientId => 'Client ID';

  @override
  String get clientIdOauth2Factus => 'Client ID OAuth2 Factus';

  @override
  String get clientSecret => 'Client Secret';

  @override
  String get clientSecretFactus => 'Client Secret Factus';

  @override
  String get cliente => 'cliente';

  @override
  String get cliente2 => 'Cliente';

  @override
  String get clientePago => 'Cliente / Pago';

  @override
  String get clienteActualizado => 'Cliente actualizado';

  @override
  String get clienteEliminado => 'Cliente eliminado';

  @override
  String get clienteGeneral => 'Cliente General';

  @override
  String get clienteRegistradoOpcional => 'Cliente registrado (opcional)';

  @override
  String clienteRegistradoEnVarNegocioS(String v0) {
    return 'Cliente registrado en $v0 negocio(s)';
  }

  @override
  String get clienteEmpresaComO900123456 => 'cliente@empresa.com o 900123456';

  @override
  String get clientes => 'clientes';

  @override
  String get clientes2 => 'Clientes';

  @override
  String get clientesDuenos => 'Clientes (Dueños)';

  @override
  String get clientesYProveedores => 'Clientes y Proveedores';

  @override
  String get clientesYPuntos => 'Clientes y Puntos';

  @override
  String get cloudErpGestionComercial => 'Cloud ERP · Gestión Comercial';

  @override
  String get clpPesosChilenos => 'CLP — Pesos Chilenos';

  @override
  String get cobaltoEjecutivo => 'Cobalto Ejecutivo';

  @override
  String get cobraPorWompiPseNequiBre =>
      'Cobra por Wompi (PSE, Nequi, Bre-B), Mercado Pago o Stripe con registro automático de ventas.';

  @override
  String get cobrar => 'Cobrar';

  @override
  String cobrarVar(String v0) {
    return 'Cobrar · \$$v0';
  }

  @override
  String get cobrarImpuesto => 'Cobrar impuesto';

  @override
  String get cobroCartera => 'Cobro Cartera';

  @override
  String get cobroDeCarteraDeuda => 'Cobro de cartera / deuda';

  @override
  String get cobroOmnicanalWompiMercadoPagoStripe =>
      'Cobro omnicanal (Wompi, Mercado Pago, Stripe, PSE, Nequi, Bre-B) y auto-registro de ventas/compras';

  @override
  String get codigo => 'Código *';

  @override
  String get codigoConcepto => 'Código / Concepto';

  @override
  String get codigoSku => 'Código / SKU';

  @override
  String get codigoEnviadoATuCorreo => 'Código enviado a tu correo.';

  @override
  String get codigoInvalidoOExpirado => 'Código inválido o expirado.';

  @override
  String get codigoMonedaIso => 'Código Moneda (ISO)';

  @override
  String get codigoOem => 'Código OEM';

  @override
  String get codigoOtp => 'Código OTP';

  @override
  String get codigoPin6Digitos => 'Código PIN (6 dígitos)';

  @override
  String get codigoSkuPorItem => 'Código SKU por ítem';

  @override
  String get colombiaCo => 'Colombia (CO)';

  @override
  String get color => 'Color';

  @override
  String get colorAcento => 'Color Acento';

  @override
  String get colorAcentoPdf => 'Color acento PDF';

  @override
  String get colorDeAcento => 'Color de Acento';

  @override
  String get colorDeCabeceraAcentoPdf => 'Color de cabecera / acento PDF';

  @override
  String get colorPrimario => 'Color Primario';

  @override
  String get colorPrincipal => 'Color Principal';

  @override
  String get colores => 'Colores';

  @override
  String get coloresCompletosDelSistemaModoClaro =>
      'Colores completos del sistema (Modo Claro y Modo Oscuro)';

  @override
  String coloresDeVar(String v0) {
    return 'Colores de $v0';
  }

  @override
  String columnasVarVar(String v0, String v1) {
    return 'Columnas ($v0/$v1)';
  }

  @override
  String get columnasDeFacturasDeVentaFacturas =>
      'Columnas de facturas de venta, facturas de proveedor, IVA, estado y medio de pago.';

  @override
  String get columnasVisibles => 'Columnas visibles';

  @override
  String comboVarAgregadoAlCarrito(String v0) {
    return 'Combo «$v0» agregado al carrito.';
  }

  @override
  String get comboKitCreado => 'Combo / Kit creado.';

  @override
  String get comboEliminado => 'Combo eliminado';

  @override
  String get combosYKitsDescuentoAutomaticoDe =>
      'Combos y Kits (Descuento automático de componentes)';

  @override
  String get combos => 'Combos:';

  @override
  String get comercioGeneralMultiInventario =>
      'Comercio General / Multi-Inventario';

  @override
  String get commonCancel => 'Cancelar';

  @override
  String get commonDelete => 'Eliminar';

  @override
  String get commonLoading => 'Cargando...';

  @override
  String get commonSave => 'Guardar';

  @override
  String get comoQuedoElRegistroDespues => 'Cómo quedó el registro DESPUÉS';

  @override
  String get comoSeVeiaElRegistroAntes => 'Cómo se veía el registro ANTES';

  @override
  String get compacta => 'Compacta';

  @override
  String get compacto => 'Compacto';

  @override
  String get comparaElRendimientoDeTodosMis =>
      'Compara el rendimiento de todos mis negocios este mes';

  @override
  String get compararPorProducto => 'Comparar por producto';

  @override
  String get comparativaDiariaDeFacturacionFrenteA =>
      'Comparativa diaria de facturación frente a utilidad bruta';

  @override
  String get comparteEstasCredencialesTemporalesCon =>
      'Comparte estas credenciales temporales con';

  @override
  String get comparteTuInventarioEnVivoCon =>
      'Comparte tu inventario en vivo con tus clientes para recibir pedidos por WhatsApp o pago online directo.';

  @override
  String get compartirPorWhatsapp => 'Compartir por WhatsApp';

  @override
  String get compatibleAlegra => 'Compatible Alegra';

  @override
  String get compatibleSiigoNube => 'Compatible Siigo Nube';

  @override
  String get compatibleWorldOffice => 'Compatible World Office';

  @override
  String get compraDeMercancia => 'Compra de mercancía';

  @override
  String get compraMin => 'Compra mín. (\$)';

  @override
  String get compraProveedor => 'Compra Proveedor';

  @override
  String compradosVarPrecioCUVar(String v0, String v1) {
    return 'Comprados: $v0 | Precio c/u: \$$v1';
  }

  @override
  String get compras => 'compras ·';

  @override
  String get comprasAProveedores => 'Compras a Proveedores';

  @override
  String get comprasYGastos => 'Compras y Gastos';

  @override
  String get comprasCajaYGastos => 'Compras, Caja y Gastos';

  @override
  String get comprobando => 'COMPROBANDO...';

  @override
  String get comprobanteDeVenta => 'Comprobante de venta';

  @override
  String get conPrecioVenta0 => 'con precio venta \$0';

  @override
  String get concepto => 'Concepto';

  @override
  String get conceptoTitulo => 'Concepto / Título';

  @override
  String get condiciones => 'Condiciones';

  @override
  String get conectadoNuevamenteA360partesCloud =>
      'Conectado nuevamente a 360PARTES Cloud.';

  @override
  String get conectando360partesEscritorioConTuCuenta =>
      'Conectando 360PARTES Escritorio con tu cuenta en la nube.';

  @override
  String get conectarPasarelaOmnicanal => 'Conectar Pasarela Omnicanal';

  @override
  String get conectividadApiYAlmacenamientoNvme =>
      'Conectividad API y almacenamiento NVMe';

  @override
  String conexionActivaViaVarVarEmisor(
    String v0,
    String v1,
    String v2,
    String v3,
  ) {
    return 'Conexión activa vía $v0 ($v1) · Emisor NIT $v2$v3. Ya puedes emitir facturas con un clic.';
  }

  @override
  String get conexionCifradaTls => 'Conexión cifrada TLS';

  @override
  String get conexionDianFactus => 'Conexión DIAN / Factus';

  @override
  String get conexionDirectaDian => 'Conexión Directa DIAN';

  @override
  String get conexionDirectaDianUbl21 =>
      'Conexión Directa DIAN (UBL 2.1 + .p12)';

  @override
  String get conexionDirectaDianUbl212 =>
      'Conexión Directa DIAN (UBL 2.1 + XAdES-BES .p12) y Factus API Colombia en todas las sedes.';

  @override
  String get conexionFiscalVerificadaConExito =>
      'Conexión fiscal verificada con éxito.';

  @override
  String get conexionPerdida => 'Conexión Perdida';

  @override
  String conexionRestablecidaVarVentavarOfflineSincronizadavar(
    String v0,
    String v1,
    String v2,
  ) {
    return 'Conexión restablecida: $v0 venta$v1 offline sincronizada$v2 con la nube.';
  }

  @override
  String get configuraDianDirectoOFactusPrimero =>
      'Configura DIAN Directo o Factus primero en Facturación Electrónica.';

  @override
  String get configuraElFormatoPorDefectoPara =>
      'Configura el formato por defecto para imprimir etiquetas Code128 directamente desde tu Inventario.';

  @override
  String get configuraLaApiKeyDeGroq =>
      'Configura la API Key de Groq y el modelo para el Copiloto IA flotante (Web y Móvil).';

  @override
  String get configuraLaLlaveGlobalDeGroq =>
      'Configura la llave global de Groq, selecciona el modelo LLM y controla las suscripciones IA por dueño.';

  @override
  String get configuraPrimeroTu => 'Configura primero tu';

  @override
  String get configuracion => 'Configuración';

  @override
  String get configuracionDeGroqIaGuardada =>
      'Configuración de Groq IA guardada';

  @override
  String get configuracionDelDuenoActualizada =>
      'Configuración del dueño actualizada';

  @override
  String configuracionDianFactusVar(String v0) {
    return 'Configuración DIAN / Factus · $v0';
  }

  @override
  String configuracionFiscalAplicadaAVarSedes(String v0) {
    return 'Configuración fiscal aplicada a $v0 sedes con cifrado Fernet.';
  }

  @override
  String get configuracionFiscalGuardadaConCifradoFernet =>
      'Configuración fiscal guardada con cifrado Fernet.';

  @override
  String configuracionMasivaDianFactusVarSedes(String v0) {
    return 'Configuración Masiva DIAN / Factus ($v0 sedes)';
  }

  @override
  String get configuracionYEntorno => 'Configuración y Entorno';

  @override
  String get configuracionYParametrizacion => 'Configuración y Parametrización';

  @override
  String get configuracionYSeguridad => 'Configuración y Seguridad';

  @override
  String get configuracionYSistema => 'Configuración y Sistema';

  @override
  String get configurado => 'Configurado';

  @override
  String get configurar => 'Configurar';

  @override
  String get configurarClienteEnConsolaSuperadmin =>
      'Configurar cliente en Consola SuperAdmin';

  @override
  String get configurarDueno => 'Configurar dueño';

  @override
  String get configurarDueno2 => 'Configurar Dueño';

  @override
  String get configurarEnConsolaSuperadmin =>
      'Configurar en Consola SuperAdmin';

  @override
  String get confirmacionDeAccionPermanente =>
      'Confirmación de acción permanente';

  @override
  String get confirmacionDeEliminacionPermanente =>
      'Confirmación de eliminación permanente';

  @override
  String get confirmacionDeRevocacionDeAcceso =>
      'Confirmación de revocación de acceso';

  @override
  String get confirmacionDeVenta => 'Confirmación de Venta';

  @override
  String get confirmarDevolucion => 'Confirmar Devolución';

  @override
  String get confirmarNuevaContrasena => 'Confirmar nueva contraseña';

  @override
  String get confirmarPagoRecibidoRegistraVentaCompra =>
      'Confirmar pago recibido (registra Venta/Compra automáticamente)';

  @override
  String get confirmarRegistroDeGasto => 'Confirmar Registro de Gasto';

  @override
  String get confirmarYCrearVenta => 'Confirmar y Crear Venta';

  @override
  String get confirmarYGuardar => 'Confirmar y Guardar';

  @override
  String consecutivoVarActualizadoVar(String v0, String v1) {
    return 'Consecutivo $v0 actualizado ($v1).';
  }

  @override
  String get consecutivos => 'Consecutivos';

  @override
  String get consecutivosSecuencialesPorSede =>
      'Consecutivos Secuenciales por Sede (';

  @override
  String get consola => 'Consola';

  @override
  String get consolaSuperadmin => 'Consola SuperAdmin';

  @override
  String get consolidado => 'Consolidado';

  @override
  String consolidadoMultinegocioVarSedesVar(String v0, String v1) {
    return 'Consolidado multinegocio · $v0 sedes · $v1';
  }

  @override
  String get constructorVisualDeReportesBi =>
      'Constructor Visual de Reportes BI';

  @override
  String get consultaConsolidadaDeStockEnTiempo =>
      'Consulta consolidada de stock en tiempo real entre negocios';

  @override
  String get consultaDeDisponibilidad => 'Consulta de Disponibilidad';

  @override
  String get consultaLosModulosContratadosPaletaDe =>
      'Consulta los módulos contratados, paleta de colores, tipografía y accesibilidad de tu cuenta.';

  @override
  String get consultaStockEnTiempoRealY =>
      'Consulta stock en tiempo real y precios entre todas las bodegas y sedes.';

  @override
  String consultaStockYPreciosEnTiempo(String v0) {
    return 'Consulta stock y precios en tiempo real entre todas tus $v0 activas en un solo buscador.';
  }

  @override
  String get consultaTuPlanActivoModulosPermisos =>
      'Consulta tu plan activo, módulos, permisos asignados y personaliza el entorno visual de tu empresa.';

  @override
  String get consultar => 'Consultar';

  @override
  String get consultarDatos => 'Consultar datos';

  @override
  String get consultarPrecio => 'Consultar precio';

  @override
  String get consultasEstrategicas => 'Consultas estratégicas';

  @override
  String get consumidorFinal => 'Consumidor Final';

  @override
  String get contacto => 'Contacto';

  @override
  String get contadorSoloLecturaGratis => 'Contador · Solo Lectura (Gratis)';

  @override
  String get contraerMenu => 'Contraer menú';

  @override
  String get contraerVenta => 'Contraer venta';

  @override
  String get contrasena => 'Contraseña';

  @override
  String get contrasena2 => 'Contraseña *';

  @override
  String get contrasenaAppPassword => 'Contraseña / App Password';

  @override
  String get contrasenaActual => 'Contraseña actual';

  @override
  String get contrasenaActualizadaCorrectamente =>
      'Contraseña actualizada correctamente';

  @override
  String get contrasenaDelCertificadoP12 => 'Contraseña del certificado .p12';

  @override
  String get contrasenaFactus => 'Contraseña Factus';

  @override
  String get contrasenaRestablecidaCorrectamente =>
      'Contraseña restablecida correctamente';

  @override
  String get contrasenaTemporalActual => 'Contraseña temporal actual';

  @override
  String get contrasenaTemporalGenericaAutomatica =>
      'Contraseña temporal genérica automática';

  @override
  String get contraste => 'Contraste';

  @override
  String get contrasteLetra => 'Contraste / Letra';

  @override
  String get contrasteDeLaAplicacion => 'Contraste de la aplicación';

  @override
  String get contratoDeServiciosSaasYAcuerdo =>
      'Contrato de Servicios SaaS y Acuerdo de Nivel de Servicio (SLA)';

  @override
  String get controlDeRetornos => 'Control de retornos';

  @override
  String get controlDesdeElPrimerDia => 'control desde el primer día.';

  @override
  String get controlExclusivoParaTusEmpleadosEncargados =>
      'Control exclusivo para tus empleados / encargados';

  @override
  String get controlPorLotes => 'Control por Lotes';

  @override
  String get convierteLasCapasCristalinasEnSuperficies =>
      'Convierte las capas cristalinas en superficies sólidas de máxima opacidad.';

  @override
  String get convierteLasCapasCristalinasEnSuperficies2 =>
      'Convierte las capas cristalinas en superficies sólidas opacas.';

  @override
  String get convierteLasCapasLiquidGlassEn =>
      'Convierte las capas Liquid Glass en superficies sólidas opacas.';

  @override
  String get copPesosColombianos => 'COP — Pesos Colombianos';

  @override
  String get copiado => 'Copiado';

  @override
  String get copiar => 'Copiar';

  @override
  String get copiarAOtrosDeMisNegocios =>
      'Copiar a otros de mis negocios (Opcional)';

  @override
  String get copiarCredenciales => 'Copiar credenciales';

  @override
  String get copiarEnlace => 'Copiar enlace';

  @override
  String get copiasDeSeguridadDump => 'Copias de Seguridad (.dump)';

  @override
  String get copilotoIa => 'Copiloto IA';

  @override
  String get copilotoIaGroq => 'Copiloto IA (Groq)';

  @override
  String get copilotoIaPromptPropioByok => 'Copiloto IA (Prompt Propio + BYOK)';

  @override
  String get copilotoIaSuscripcionMensual =>
      'Copiloto IA (Suscripción Mensual)';

  @override
  String get copilotoOperativo => 'Copiloto Operativo';

  @override
  String get correo => 'Correo';

  @override
  String get correoActualizadoCorrectamente =>
      'Correo actualizado correctamente';

  @override
  String get correoDestino => 'Correo destino';

  @override
  String get correoElectronico => 'Correo electrónico';

  @override
  String get correoElectronico2 => 'Correo Electrónico';

  @override
  String get correoElectronico3 => 'Correo electrónico *';

  @override
  String get correoElectronicoODocumentoNit =>
      'Correo electrónico o Documento / NIT';

  @override
  String get correoFiscal => 'Correo Fiscal';

  @override
  String get correoInvalido => 'Correo inválido';

  @override
  String get correoRemitenteFrom => 'Correo remitente (From)';

  @override
  String get correoRemitentePropioSmtpCorporativoOpcional =>
      'Correo Remitente Propio (SMTP Corporativo Opcional)';

  @override
  String get correo2 => 'Correo:';

  @override
  String get costo => 'Costo';

  @override
  String get costo2 => 'Costo (\$)';

  @override
  String get costoDeCompra => 'Costo de Compra (\$)';

  @override
  String get costoGlobal => 'Costo Global';

  @override
  String get costoInv => 'Costo Inv.';

  @override
  String get costoInventario => 'Costo Inventario';

  @override
  String get costoInvertido => 'Costo invertido';

  @override
  String get costoStock => 'Costo Stock';

  @override
  String get costoVentaYTarifas => 'Costo, venta y tarifas';

  @override
  String costoVar(String v0) {
    return 'Costo: \$$v0';
  }

  @override
  String get cotizacion => 'Cotización';

  @override
  String get cotizacionOrdenDeServicioRemisionO =>
      'Cotización, Orden de Servicio, Remisión o Certificado de Garantía';

  @override
  String get cotizaciones => 'Cotizaciones';

  @override
  String get cotizacionesOrdenesYGarantias =>
      'Cotizaciones, Órdenes y Garantías';

  @override
  String get cotizacionesOrdenesYRemisiones =>
      'Cotizaciones, Órdenes y Remisiones';

  @override
  String get cotizacionesOrdenesRemisionesYGarantias =>
      'Cotizaciones, Órdenes, Remisiones y Garantías';

  @override
  String get creaGraficasYTablasCruzadasPersonalizadas =>
      'Crea gráficas y tablas cruzadas personalizadas, guárdalas y expórtalas a Excel';

  @override
  String get creaPlanesComercialesStarterProEnterprise =>
      'Crea planes comerciales (Starter, Pro, Enterprise) con límites de sedes/IA y asígnalos en un clic.';

  @override
  String get creaUnUsuarioConElPerfil => 'Crea un usuario con el perfil';

  @override
  String get creaUnaContrasenaSegura => 'Crea una contraseña segura';

  @override
  String get creaEditaYParametrizaLosModulos =>
      'Crea, edita y parametriza los módulos y permisos de tus ayudantes';

  @override
  String get creacionYParametrizacionDeModulosY =>
      'Creación y parametrización de módulos y permisos para encargados';

  @override
  String get creacionesCreate => 'Creaciones (CREATE)';

  @override
  String get creandoSede => 'Creando sede...';

  @override
  String get creando => 'Creando...';

  @override
  String get crear2 => 'Crear';

  @override
  String crearVar(String v0) {
    return 'Crear $v0';
  }

  @override
  String get crearCuentaTenant => 'Crear cuenta tenant';

  @override
  String get crearDocumento => 'Crear Documento';

  @override
  String get crearEncargado => 'Crear encargado';

  @override
  String get crearLinkQrDePago => 'Crear Link / QR de Pago';

  @override
  String get crearNegocio => 'Crear Negocio';

  @override
  String crearNuevoVar(String v0) {
    return 'Crear Nuevo $v0';
  }

  @override
  String get crearPlantilla => 'Crear Plantilla';

  @override
  String get crearRegistro => 'Crear Registro';

  @override
  String get crearUsuarioContadorEnConfiguracion =>
      'Crear usuario Contador en Configuración';

  @override
  String get credencialesConexionDirectaDianAnexoTecnico =>
      'Credenciales Conexión Directa DIAN (Anexo Técnico 1.9)';

  @override
  String get credencialesCopiadasAlPortapapeles =>
      'Credenciales copiadas al portapapeles';

  @override
  String get credencialesFactusApiColombiaOauth2 =>
      'Credenciales Factus API Colombia (OAuth2)';

  @override
  String get creditoActualizadoExitosamente =>
      'Crédito actualizado exitosamente';

  @override
  String get creditoRegistradoExitosamente => 'Crédito registrado exitosamente';

  @override
  String creditoVar(String v0) {
    return 'Crédito: $v0';
  }

  @override
  String get creditosDeudas => 'Créditos / Deudas';

  @override
  String get creditosFinalizados => 'Créditos Finalizados';

  @override
  String get creditosPendientes => 'Créditos Pendientes';

  @override
  String get creditosPorVencer => 'Créditos por Vencer';

  @override
  String get creditosYDeudas => 'Créditos y Deudas';

  @override
  String get cualquierRestriccionOPermisoQueConfigures =>
      'Cualquier restricción o permiso que configures aquí aplica';

  @override
  String get cuentaActiva => 'Cuenta activa';

  @override
  String get cuentaActivaPermitirAcceso => 'Cuenta activa (permitir acceso)';

  @override
  String get cuentaConMultiplesLotesDisponiblesA =>
      'cuenta con múltiples lotes disponibles a distintos precios. Selecciona de cuál deseas facturar:';

  @override
  String get cuentaCorporativa => 'cuenta corporativa.';

  @override
  String get cuentaYServidor => 'Cuenta y Servidor';

  @override
  String get cuentasPorPagar => 'Cuentas por pagar';

  @override
  String get cuentasPorPagar2 => 'Cuentas por Pagar';

  @override
  String get cuentasPorPagarAProveedoresY =>
      'Cuentas por pagar a proveedores y por cobrar a clientes';

  @override
  String get cufeCude => 'CUFE / CUDE';

  @override
  String get cumpleTodosLosRequisitosDeSeguridad =>
      'Cumple todos los requisitos de seguridad antes de continuar.';

  @override
  String cuponVar(String v0) {
    return 'Cupón $v0';
  }

  @override
  String cuponVarAplicadoVar(String v0, String v1) {
    return 'Cupón $v0 aplicado (-$v1).';
  }

  @override
  String get cuponEliminado => 'Cupón eliminado';

  @override
  String get cuponInvalido => 'Cupón inválido.';

  @override
  String get cuponNoValido => 'Cupón no válido.';

  @override
  String get cuponPromoEjPromo10 => 'Cupón promo (ej. PROMO10)';

  @override
  String get cuponPromocionalCreado => 'Cupón promocional creado.';

  @override
  String get cuponesPromocionalesPosYCatalogoPublico =>
      'Cupones Promocionales (POS y Catálogo Público)';

  @override
  String get cuponesCombosYPuntos => 'Cupones, Combos y Puntos';

  @override
  String get daleAccesoDeSoloLecturaA =>
      'Dale acceso de solo lectura a tu contador';

  @override
  String get dashboard => 'Dashboard';

  @override
  String get dashboardYEstadisticas => 'Dashboard y Estadísticas';

  @override
  String get dashboardYReportes => 'Dashboard y Reportes';

  @override
  String get datosAdicionalesDeLaVenta => 'Datos adicionales de la venta';

  @override
  String get datosDeLaCuenta => 'Datos de la cuenta';

  @override
  String get datosImportadosCorrectamente => 'Datos importados correctamente';

  @override
  String get datosYNegocios => 'Datos y Negocios';

  @override
  String get de => 'de';

  @override
  String get deCadaPropietario => 'de cada propietario:';

  @override
  String get deInmediato => 'de inmediato.';

  @override
  String get decimales => 'Decimales';

  @override
  String get defaultLabel2 => 'Default';

  @override
  String get defineElPrecioSugeridoDeVenta =>
      'Define el precio sugerido de venta para continuar.';

  @override
  String get defineExactamenteQueModulosAccionesY =>
      'Define exactamente qué módulos, acciones y negocios puede usar cada colaborador.';

  @override
  String get defineQueCamposSonVisiblesObligatorios =>
      'Define qué campos son visibles, obligatorios y en qué orden aparecen en Productos, Clientes y POS.';

  @override
  String get defineTarifasPorTipoDeCliente =>
      'Define tarifas por tipo de cliente (Público, Taller, Mayorista, VIP) y descuentos automáticos por cantidad.';

  @override
  String get dejaVacioSiSoloDeseasCambiar =>
      'Deja vacío si solo deseas cambiar el modelo sin sobreescribir la API Key actual.';

  @override
  String get dejarVacioParaMantener2 => 'Dejar vacío para mantener';

  @override
  String get dejarVacioParaMantenerForzaraCambio =>
      'Dejar vacío para mantener (forzará cambio al entrar)';

  @override
  String get densidadDeTablasYTarjetas => 'Densidad de tablas y tarjetas';

  @override
  String get desactivaAnimacionesYTransicionesEnTodo =>
      'Desactiva animaciones y transiciones en todo el portal.';

  @override
  String get desactivaAnimacionesYTransicionesEnTodo2 =>
      'Desactiva animaciones y transiciones en todo el sistema.';

  @override
  String get desactivado => 'Desactivado';

  @override
  String get desactivaloSiSoloPermitesPreciosDe =>
      'Desactívalo si solo permites precios de lista o cupones automáticos.';

  @override
  String get desactivarMantenimiento => 'Desactivar Mantenimiento';

  @override
  String get descargaUnaCopiaDeSeguridadIntegra =>
      'Descarga una copia de seguridad íntegra en formato comprimido para resguardo local.';

  @override
  String get descargandoCatalogoYDatosParaModo =>
      'Descargando catálogo y datos para modo Offline...';

  @override
  String get descargarEnFormatoExcelXlsx =>
      'Descargar en formato Excel (.xlsx)';

  @override
  String get descargarEnFormatoPdfPdf => 'Descargar en formato PDF (.pdf)';

  @override
  String get descargarExcelXlsx => 'Descargar Excel (.xlsx)';

  @override
  String get descargarQrPng => 'Descargar QR PNG';

  @override
  String get descripcion => 'Descripción';

  @override
  String get descripcionOpcional => 'Descripción (opcional)';

  @override
  String get descripcionBreve => 'Descripción breve';

  @override
  String get descripcionDePortada => 'Descripción de portada';

  @override
  String get descripcionOpcional2 => 'Descripción opcional';

  @override
  String get descuento => 'Descuento (';

  @override
  String get descuento2 => 'Descuento (%)';

  @override
  String get descuentoF8 => 'Descuento (\$) · F8';

  @override
  String get descuentoMaximoSinPin => 'Descuento máximo sin PIN (%)';

  @override
  String get descuentosMargenesYCredito => 'Descuentos, Márgenes y Crédito';

  @override
  String get desde => 'Desde';

  @override
  String get desgloseDetalladoPorNegocio => 'Desglose Detallado por Negocio';

  @override
  String get desgloseImpuesto => 'Desglose impuesto';

  @override
  String get detalleCambios => 'Detalle / Cambios';

  @override
  String get detalleDeAbonos => 'Detalle de Abonos';

  @override
  String get detalleDelProducto => 'Detalle del producto';

  @override
  String get detalles => 'Detalles';

  @override
  String get detectaInventarioEstancadoSinVentasEn =>
      'Detecta inventario estancado sin ventas en 30 días';

  @override
  String get devolucionProcesadaConExito => 'Devolución procesada con éxito';

  @override
  String get devolucionSinPinHastaDias => 'Devolución sin PIN hasta (días)';

  @override
  String get devoluciones => 'Devoluciones';

  @override
  String get devolucionesReturn => 'Devoluciones (RETURN)';

  @override
  String get devolucionesGarantias => 'Devoluciones / Garantías';

  @override
  String get devolver => 'Devolver';

  @override
  String get devuelto => 'Devuelto';

  @override
  String get dia => 'Día';

  @override
  String get dianFactus => 'DIAN / Factus';

  @override
  String get dianXml => 'DIAN / XML';

  @override
  String get diasDeCreditoEstandar => 'Días de crédito estándar';

  @override
  String get diasDeGarantia => 'Días de garantía';

  @override
  String get diasPermitidos => 'Días permitidos';

  @override
  String get digitoVerificacionDv => 'Dígito Verificación (DV)';

  @override
  String get digitos => 'Dígitos';

  @override
  String get dimension => 'Dimensión';

  @override
  String get direccionFisicaOpcional => 'Dirección física (Opcional)';

  @override
  String get direccionFormateada => 'Dirección formateada';

  @override
  String get directorioComercialConDatosFiscalesDian =>
      'Directorio comercial con datos fiscales DIAN, cupos de crédito e historial de contacto.';

  @override
  String get directorioDeClientes => 'Directorio de Clientes';

  @override
  String get directorioDeProveedores => 'Directorio de Proveedores';

  @override
  String get directorioYGestionDeClientes => 'Directorio y gestión de clientes';

  @override
  String get directorioYGestionDeProveedores =>
      'Directorio y gestión de proveedores';

  @override
  String get disenadorDeEtiquetasDeCodigoDe =>
      'Diseñador de Etiquetas de Código de Barras (Impresora Térmica)';

  @override
  String get disenoDeLaPantallaDeInicio =>
      'Diseño de la Pantalla de Inicio de Sesión (Login)';

  @override
  String get disponibilidadGlobal => 'Disponibilidad Global';

  @override
  String get disponibilidadGlobalMultiSede =>
      'Disponibilidad Global Multi-Sede';

  @override
  String disponibilidadPorLotesVar(String v0) {
    return 'Disponibilidad por lotes ($v0)';
  }

  @override
  String get disponible => 'Disponible';

  @override
  String get disponibles => 'Disponibles';

  @override
  String get dispositivo => 'Dispositivo';

  @override
  String get dispositivoIdentificado => 'Dispositivo identificado';

  @override
  String get distribucion => 'Distribución';

  @override
  String get divididoConFotoDifuminada => 'Dividido con foto difuminada';

  @override
  String get documento => 'Documento';

  @override
  String documentoVarEmitidoVar(String v0, String v1) {
    return 'Documento $v0 emitido ($v1).';
  }

  @override
  String get documentoRut => 'Documento / RUT';

  @override
  String get documentoDelCliente => 'Documento del cliente';

  @override
  String get documentoSoporte => 'Documento Soporte';

  @override
  String get documentoYDestinatario => 'Documento y destinatario';

  @override
  String get documentosDian => 'Documentos DIAN';

  @override
  String get domingo => 'Domingo';

  @override
  String get drogueriaFarmacia => 'Droguería / Farmacia';

  @override
  String get dueno => 'Dueño';

  @override
  String get duenoContratado => 'DUEÑO CONTRATADO';

  @override
  String get duenoCreadoCorrectamente => 'Dueño creado correctamente';

  @override
  String get duenos => 'Dueños';

  @override
  String get duenos2 => 'dueños ·';

  @override
  String duenosAdminsContratadosVar(String v0) {
    return 'Dueños / Admins contratados ($v0)';
  }

  @override
  String get duenosPermisos => 'Dueños / Permisos';

  @override
  String get duenosActivos => 'Dueños activos';

  @override
  String get duenosContratados => 'Dueños contratados';

  @override
  String get duenosContratados2 => 'Dueños Contratados';

  @override
  String get duenosContratados3 => 'DUEÑOS CONTRATADOS';

  @override
  String get duenosYClientesContratados => 'Dueños y Clientes Contratados';

  @override
  String get duenosYTenants => 'Dueños y Tenants';

  @override
  String duenosYTenantsVar(String v0) {
    return 'Dueños y Tenants ($v0)';
  }

  @override
  String get editandoPermisosIndividualesDe =>
      'Editando permisos individuales de';

  @override
  String get editar => 'Editar';

  @override
  String editarVar(String v0) {
    return 'Editar $v0';
  }

  @override
  String get editarCategoria => 'Editar Categoría';

  @override
  String get editarCliente => 'Editar Cliente';

  @override
  String get editarCredito => 'Editar crédito';

  @override
  String get editarCreditoAProveedor => 'Editar Crédito a Proveedor';

  @override
  String get editarDatosYPermisos => 'Editar datos y permisos';

  @override
  String get editarGasto => 'Editar gasto';

  @override
  String get editarGasto2 => 'Editar Gasto';

  @override
  String get editarMarca => 'Editar Marca';

  @override
  String get editarPrecio => 'Editar precio';

  @override
  String get editarProducto => 'Editar Producto';

  @override
  String get editarProveedor => 'Editar Proveedor';

  @override
  String get editorialClaro => 'Editorial Claro';

  @override
  String get efectivo => 'Efectivo';

  @override
  String get egresosEnTodasLasSedes => 'Egresos en todas las sedes';

  @override
  String get egresosOperativosRegistrados => 'Egresos operativos registrados';

  @override
  String get ejProductoDanadoClienteCambioDe =>
      'Ej: Producto dañado, cliente cambió de opinión...';

  @override
  String get ej1000000 => 'Ej. 1000000';

  @override
  String get ej150000 => 'Ej. 150000';

  @override
  String get ej573001234567 => 'Ej. 573001234567';

  @override
  String get ej8 => 'Ej. 8';

  @override
  String get ejAtentamenteElEquipoDeMi =>
      'Ej. Atentamente, el equipo de Mi Empresa · +57 300 000 0000';

  @override
  String get ejAutomaxFacturacion => 'Ej. AutoMax Facturación';

  @override
  String get ejCajeroNocturnoBodegueroContador =>
      'Ej. Cajero Nocturno, Bodeguero, Contador...';

  @override
  String get ejCajeroTurnoTarde => 'Ej. Cajero Turno Tarde';

  @override
  String get ejClientesFrecuentes => 'Ej. Clientes frecuentes';

  @override
  String get ejConectorN8nInventario => 'Ej. Conector n8n Inventario';

  @override
  String get ejHondaAktYamaha => 'Ej. HONDA, AKT, YAMAHA';

  @override
  String get ejKitArrastreAkt125 => 'Ej. KIT ARRASTRE AKT 125';

  @override
  String get ejPedido450 => 'Ej. Pedido #450';

  @override
  String get ejPistonesFrenosValvulas => 'Ej. PISTONES, FRENOS, VÁLVULAS';

  @override
  String get ejPriorizaAlertasDeAltaRotacion =>
      'Ej. Prioriza alertas de alta rotación, sugiere compras cuando queden menos de 5 días de stock...';

  @override
  String get ejPvp => 'Ej. PVP';

  @override
  String get ejRegimenComunFacturaPos => 'Ej. Régimen Común · Factura POS';

  @override
  String get ejSedeNorte => 'Ej. Sede Norte';

  @override
  String get ejSedeNorteRepuestos => 'Ej. Sede Norte · Repuestos';

  @override
  String get ejSedePrincipal => 'Ej. Sede Principal';

  @override
  String get ejSucursalNorteRegimenComun =>
      'Ej. Sucursal Norte · Régimen Común';

  @override
  String get ejVentasPorCategoriaMes => 'Ej. Ventas por Categoría (Mes)';

  @override
  String get ejecutarReglasAhora => 'Ejecutar reglas ahora';

  @override
  String get ejecutivoOscuro => 'Ejecutivo Oscuro';

  @override
  String get elArchivoNoContieneDatosValidos =>
      'El archivo no contiene datos válidos';

  @override
  String get elCarritoDeComprasEstaVacio => 'El carrito de compras está vacío';

  @override
  String get elCodigoSkuEsObligatorioSegun =>
      'El Código / SKU es obligatorio según tu configuración';

  @override
  String get elCostoDeCompraEsObligatorio =>
      'El costo de compra es obligatorio según tu configuración';

  @override
  String elDescuentoVarSuperaTuLimite(String v0, String v1) {
    return 'El descuento ($v0%) supera tu límite sin PIN ($v1%). Ingresa el PIN del supervisor en la confirmación.';
  }

  @override
  String get elEnlaceDeAccesoExpiroO =>
      'El enlace de acceso expiró o ya fue utilizado. Inicia sesión normalmente.';

  @override
  String get elEnlaceRapidoExpiroOYa =>
      'El enlace rápido expiró o ya fue utilizado. Inicia sesión normalmente.';

  @override
  String get elIncidenteYaFueReportadoAutomaticamente =>
      'El incidente ya fue reportado automáticamente al equipo técnico. Tus datos y ventas están seguros.';

  @override
  String get elPeriodoDeVigenciaYLos =>
      'El período de vigencia y los días de gracia finalizaron.';

  @override
  String get elPinDebeTenerAlMenos => 'El PIN debe tener al menos 4 dígitos.';

  @override
  String get elPinDebeTenerExactamente6 =>
      'El PIN debe tener exactamente 6 dígitos';

  @override
  String get elPortalDeClientesB2bNo =>
      'El Portal de Clientes B2B no está habilitado para este negocio.';

  @override
  String get elProducto => 'El producto';

  @override
  String get elSistemaGuardaUnHistorialCifrado =>
      'El sistema guarda un historial cifrado de contraseñas: no podrás reutilizar claves usadas anteriormente.';

  @override
  String get elStockDeTodosLosArticulos =>
      'El stock de todos los artículos vendidos será restaurado automáticamente';

  @override
  String get eligeQueBloquesOperativosAparecenEn =>
      'Elige qué bloques operativos aparecen en tu pantalla de inicio. Tu PWA instalada en';

  @override
  String get eligeTuMetodoPreferidoParaRenovar =>
      'Elige tu método preferido para renovar tu servicio al instante.';

  @override
  String get eliminacionesDelete => 'Eliminaciones (DELETE)';

  @override
  String get eliminacionesHoy => 'Eliminaciones hoy';

  @override
  String get eliminando => 'Eliminando...';

  @override
  String get eliminar => 'Eliminar';

  @override
  String eliminarVar(String v0) {
    return 'Eliminar $v0';
  }

  @override
  String get eliminarCategoria2 => 'Eliminar categoría';

  @override
  String get eliminarCliente2 => 'Eliminar cliente';

  @override
  String get eliminarContrasenaGuardada => 'Eliminar contraseña guardada';

  @override
  String get eliminarCredito => 'Eliminar crédito';

  @override
  String get eliminarCredito2 => 'Eliminar Crédito';

  @override
  String get eliminarDefinitivamente => 'Eliminar definitivamente';

  @override
  String get eliminarEncargado => 'Eliminar encargado';

  @override
  String get eliminarFoto => 'Eliminar foto';

  @override
  String get eliminarGasto => 'Eliminar gasto';

  @override
  String get eliminarGasto2 => 'Eliminar Gasto';

  @override
  String get eliminarMarca2 => 'Eliminar marca';

  @override
  String get eliminarPlantilla => 'Eliminar plantilla';

  @override
  String get eliminarProducto => 'Eliminar producto';

  @override
  String get eliminarProveedor2 => 'Eliminar proveedor';

  @override
  String get eliminarVentaHechaPorError => 'Eliminar Venta (Hecha por error)';

  @override
  String get email => 'Email';

  @override
  String get emailOrTaxIdDocument => 'Email or Tax ID / Document';

  @override
  String get emisionDeFacturasElectronicasNotasCredito =>
      'Emisión de facturas electrónicas, notas crédito y documentos soporte (DIAN Directo UBL 2.1 o Factus API)';

  @override
  String get emisionElectronicaUbl21Directa =>
      'Emisión electrónica UBL 2.1 directa (.p12) o vía Factus API con CUFE, XML y notas crédito.';

  @override
  String get emisionFiscal => 'Emisión fiscal';

  @override
  String get emisionRapidaDesdeVentasRecientes =>
      'Emisión Rápida desde Ventas Recientes';

  @override
  String get emitirAutomaticamenteAlVender =>
      'Emitir automáticamente al vender';

  @override
  String get emitirFacturaElectronicaDianFactus =>
      'Emitir Factura Electrónica (DIAN / Factus)';

  @override
  String get emitirFe => 'Emitir FE';

  @override
  String get empleado => 'empleado';

  @override
  String get empresa => 'Empresa';

  @override
  String get enAlistamientoProceso => 'En Alistamiento / Proceso';

  @override
  String get enCatalogo => 'en catálogo';

  @override
  String get enLaBarraDeDireccionesArriba =>
      'en la barra de direcciones arriba a la derecha (o en';

  @override
  String get enLaPestana => 'en la pestaña';

  @override
  String get enLinea => 'EN LÍNEA';

  @override
  String get enRevision => 'En Revisión';

  @override
  String get enStock => 'En stock';

  @override
  String get enStockCritico => 'en stock crítico';

  @override
  String get enTransito => 'En Tránsito';

  @override
  String get enWompiParaActivacionAutomaticaAl =>
      'en Wompi para activación automática al instante.';

  @override
  String get encargado => 'Encargado';

  @override
  String encargadoVar(String v0) {
    return 'Encargado · $v0';
  }

  @override
  String get encargadoSoloLectura => 'Encargado · Solo lectura';

  @override
  String get encargadoCreadoConPermisosPersonalizados =>
      'Encargado creado con permisos personalizados';

  @override
  String get encargadoEliminado => 'Encargado eliminado';

  @override
  String get encargadoYPermisosActualizados =>
      'Encargado y permisos actualizados';

  @override
  String get encargados => 'Encargados';

  @override
  String get encargadosActivos => 'Encargados activos';

  @override
  String get encargadosYParametrizacionDePermisos =>
      'Encargados y Parametrización de Permisos';

  @override
  String get encargadosYPermisos => 'Encargados y Permisos';

  @override
  String get enfocadoSoloEnElAcceso => 'Enfocado solo en el acceso';

  @override
  String get enlaceCopiado => 'Enlace copiado.';

  @override
  String get enlaceDePagoCopiadoAlPortapapeles =>
      'Enlace de pago copiado al portapapeles.';

  @override
  String get enlaceDePagoNoEncontradoO =>
      'Enlace de pago no encontrado o vencido.';

  @override
  String get enlaceDeTuTiendaPublica => 'Enlace de tu tienda pública';

  @override
  String get enlaceDelPortalB2bCopiado => 'Enlace del Portal B2B copiado.';

  @override
  String get enlaceNoDisponible => 'Enlace no disponible';

  @override
  String get entendidoYAceptado => 'Entendido y Aceptado';

  @override
  String enterThe6DigitCodeSent(String v0) {
    return 'Enter the 6-digit code sent to $v0.';
  }

  @override
  String get entrar => 'Entrar';

  @override
  String get entrarAAdministrarEsteNegocio =>
      'Entrar a administrar este negocio';

  @override
  String get entrarAAdministrarEsteNegocioComo =>
      'Entrar a administrar este negocio como SuperAdmin';

  @override
  String get entregada => 'Entregada';

  @override
  String get enviandoPin => 'Enviando PIN...';

  @override
  String get enviando => 'Enviando...';

  @override
  String get enviar => 'Enviar';

  @override
  String get enviarCierrePorCorreo => 'Enviar Cierre por Correo';

  @override
  String get enviarCodigoPin => 'Enviar código PIN';

  @override
  String get enviarComprobanteRenovarPorWhatsapp =>
      'Enviar comprobante / Renovar por WhatsApp';

  @override
  String get enviarComprobantePorWhatsapp => 'Enviar comprobante por WhatsApp';

  @override
  String get enviarMensajePorWhatsapp => 'Enviar mensaje por WhatsApp';

  @override
  String get enviarPorWhatsapp => 'Enviar por WhatsApp';

  @override
  String get equipo => 'Equipo';

  @override
  String get error => 'Error';

  @override
  String get errorAlActualizarContrasena => 'Error al actualizar contraseña';

  @override
  String get errorAlActualizarElCredito => 'Error al actualizar el crédito';

  @override
  String get errorAlActualizarGasto => 'Error al actualizar gasto';

  @override
  String get errorAlActualizarNegocioSoloEl =>
      'Error al actualizar negocio (solo el dueño puede)';

  @override
  String get errorAlActualizarStock => 'Error al actualizar stock';

  @override
  String get errorAlCambiarContrasena => 'Error al cambiar contraseña';

  @override
  String get errorAlCambiarCorreo => 'Error al cambiar correo';

  @override
  String get errorAlCargarAuditoria => 'Error al cargar auditoría';

  @override
  String get errorAlCargarCategorias => 'Error al cargar categorías';

  @override
  String get errorAlCargarClientes => 'Error al cargar clientes';

  @override
  String get errorAlCargarDatos => 'Error al cargar datos';

  @override
  String get errorAlCargarDisponibilidadDeProductos =>
      'Error al cargar disponibilidad de productos';

  @override
  String get errorAlCargarDocumentosComerciales =>
      'Error al cargar documentos comerciales.';

  @override
  String get errorAlCargarDuenosContratados =>
      'Error al cargar dueños contratados';

  @override
  String get errorAlCargarEncargados => 'Error al cargar encargados';

  @override
  String get errorAlCargarHistorial => 'Error al cargar historial';

  @override
  String get errorAlCargarHistorialDeVentas =>
      'Error al cargar historial de ventas';

  @override
  String get errorAlCargarInformeConsolidado =>
      'Error al cargar informe consolidado';

  @override
  String get errorAlCargarMarcas => 'Error al cargar marcas';

  @override
  String get errorAlCargarMetricasDelDashboard =>
      'Error al cargar métricas del dashboard';

  @override
  String get errorAlCargarNegocios => 'Error al cargar negocios';

  @override
  String get errorAlCargarPanelSuperadmin => 'Error al cargar panel SuperAdmin';

  @override
  String get errorAlCargarProveedores => 'Error al cargar proveedores';

  @override
  String get errorAlCargarVentas => 'Error al cargar ventas';

  @override
  String get errorAlCrearElNegocio => 'Error al crear el negocio';

  @override
  String get errorAlCrearNegocio => 'Error al crear negocio';

  @override
  String get errorAlEliminarCategoria => 'Error al eliminar categoría';

  @override
  String get errorAlEliminarCliente => 'Error al eliminar cliente';

  @override
  String get errorAlEliminarElCredito => 'Error al eliminar el crédito';

  @override
  String get errorAlEliminarElLogo => 'Error al eliminar el logo';

  @override
  String get errorAlEliminarEncargado => 'Error al eliminar encargado';

  @override
  String get errorAlEliminarGasto => 'Error al eliminar gasto';

  @override
  String get errorAlEliminarLaFoto => 'Error al eliminar la foto';

  @override
  String get errorAlEliminarLaVenta => 'Error al eliminar la venta';

  @override
  String get errorAlEliminarMarca => 'Error al eliminar marca';

  @override
  String get errorAlEliminarNegocioSoloEl =>
      'Error al eliminar negocio (solo el dueño puede)';

  @override
  String get errorAlEliminarProducto => 'Error al eliminar producto';

  @override
  String get errorAlEliminarProveedor => 'Error al eliminar proveedor';

  @override
  String get errorAlEnviarElCodigoPin => 'Error al enviar el código PIN';

  @override
  String get errorAlGenerarElArchivoExcel =>
      'Error al generar el archivo Excel';

  @override
  String get errorAlGenerarElArchivoPdf => 'Error al generar el archivo PDF';

  @override
  String get errorAlGenerarElBackup => 'Error al generar el backup';

  @override
  String get errorAlGuardar => 'Error al guardar';

  @override
  String get errorAlGuardarCategoria => 'Error al guardar categoría';

  @override
  String get errorAlGuardarCliente => 'Error al guardar cliente';

  @override
  String get errorAlGuardarConfiguracionIa =>
      'Error al guardar configuración IA';

  @override
  String get errorAlGuardarConfiguracion => 'Error al guardar configuración.';

  @override
  String get errorAlGuardarDueno => 'Error al guardar dueño';

  @override
  String get errorAlGuardarEncargado => 'Error al guardar encargado';

  @override
  String get errorAlGuardarMarca => 'Error al guardar marca';

  @override
  String get errorAlGuardarProducto => 'Error al guardar producto';

  @override
  String get errorAlGuardarProveedor => 'Error al guardar proveedor';

  @override
  String get errorAlImportarElArchivoExcel =>
      'Error al importar el archivo Excel';

  @override
  String get errorAlIniciarSesion => 'Error al iniciar sesión';

  @override
  String get errorAlProcesarDevolucion => 'Error al procesar devolución';

  @override
  String get errorAlProcesarLaVenta => 'Error al procesar la venta';

  @override
  String get errorAlRegistrarElAbono => 'Error al registrar el abono';

  @override
  String get errorAlRegistrarGasto => 'Error al registrar gasto';

  @override
  String get errorAlRegistrarLaDeuda => 'Error al registrar la deuda';

  @override
  String get errorAlRestablecerLaContrasena =>
      'Error al restablecer la contraseña';

  @override
  String get errorAlSincronizarVentaOffline =>
      'Error al sincronizar venta offline';

  @override
  String get errorAlSubirElLogo => 'Error al subir el logo';

  @override
  String get errorAlSubirImagen => 'Error al subir imagen';

  @override
  String get errorAlSubirLaImagenDe => 'Error al subir la imagen de fondo';

  @override
  String get errorCerrandoLasDemasSesiones =>
      'Error cerrando las demás sesiones.';

  @override
  String get errorConfirmandoPago => 'Error confirmando pago.';

  @override
  String get errorCreandoPlantillaDeRol => 'Error creando plantilla de rol.';

  @override
  String get errorCreandoResolucion => 'Error creando resolución.';

  @override
  String get errorDuranteLaImportacionMasiva =>
      'Error durante la importación masiva.';

  @override
  String get errorEmitiendoNotaCredito => 'Error emitiendo Nota Crédito.';

  @override
  String get errorEnviandoPrueba => 'Error enviando prueba.';

  @override
  String get errorGenerandoApiKey => 'Error generando API Key.';

  @override
  String get errorGuardandoConfiguracionFiscal =>
      'Error guardando configuración fiscal.';

  @override
  String get errorGuardandoConsecutivo => 'Error guardando consecutivo.';

  @override
  String get errorGuardandoPasarela => 'Error guardando pasarela.';

  @override
  String get errorProbandoConexionConLaPasarela =>
      'Error probando conexión con la pasarela.';

  @override
  String get errorReintentandoEnvio => 'Error reintentando envío.';

  @override
  String get errorValidandoCertificadoP12 =>
      'Error validando certificado .p12.';

  @override
  String get escalaVolumenAutomatica => 'Escala volumen automática';

  @override
  String get escaladoTipografico => 'Escalado Tipográfico';

  @override
  String get escaneaCodigoDeBarrasOSku =>
      'Escanea código de barras o SKU y presiona Enter para agregar al instante...';

  @override
  String get escaneaElQrOTransfiereA =>
      'Escanea el QR o transfiere a la llave Bre-B y envía el comprobante.';

  @override
  String get escaneaEsteCodigoQrOTransfiere =>
      'Escanea este código QR o transfiere usando la llave Bre-B / Nequi indicada:';

  @override
  String get escaner => 'Escáner';

  @override
  String get escribeElNombreOSkuDe =>
      'Escribe el nombre o SKU de un producto para buscar stock cercano.';

  @override
  String get escribeUnNombreParaLaPlantilla =>
      'Escribe un nombre para la plantilla de rol';

  @override
  String get esmeraldaPrecision => 'Esmeralda Precisión';

  @override
  String get esquemaDeColor => 'Esquema de color';

  @override
  String get esquemaDeColorAmbiental => 'Esquema de Color Ambiental';

  @override
  String get estaAccionEsPermanenteYEliminara =>
      'Esta acción es permanente y eliminará la referencia junto con sus lotes asociados.';

  @override
  String get estaAccionEsPermanenteYNo =>
      'Esta acción es permanente y no se puede deshacer.';

  @override
  String get estaAccionRestauraraElStockDe =>
      'Esta acción restaurará el stock de los artículos seleccionados';

  @override
  String get estaFuncionalidadNoEstaHabilitadaPara =>
      'Esta funcionalidad no está habilitada para tu cuenta. Contacta al administrador si deseas activarla.';

  @override
  String get estaSemana => 'Esta semana';

  @override
  String get estaVentaSeraEliminadaDelHistorial =>
      'Esta venta será eliminada del historial y';

  @override
  String estaVentaTieneVarDiasLimite(String v0, String v1) {
    return 'Esta venta tiene $v0 días (límite sin PIN: $v1 días). Ingresa el PIN del supervisor.';
  }

  @override
  String get estableceTu => 'Establece tu';

  @override
  String get establecerMiContrasena => 'Establecer mi Contraseña';

  @override
  String get estableciendoSesionSeguraIndependienteParaEste =>
      'Estableciendo sesión segura independiente para este subdominio.';

  @override
  String get estado => 'Estado';

  @override
  String get estadoApi => 'Estado API';

  @override
  String get estadoDePago => 'Estado de Pago';

  @override
  String get estadoDePuntos => 'Estado de Puntos';

  @override
  String get estadoDeStock => 'Estado de Stock';

  @override
  String get estadoDelServidor => 'Estado del Servidor';

  @override
  String get estadoSuscripcion => 'Estado suscripción';

  @override
  String estadoVar(String v0) {
    return 'Estado: $v0';
  }

  @override
  String get estamosEnMantenimiento => 'Estamos en Mantenimiento';

  @override
  String get estandar => 'Estándar';

  @override
  String get estanteUbicacion => 'Estante / Ubicación';

  @override
  String get estasUsando360partesEnModoAplicacion =>
      'Estás usando 360PARTES en modo aplicación de escritorio con aceleración nativa. Tienes';

  @override
  String get esteAno => 'Este año';

  @override
  String get esteCatalogoPublicoNoSeEncuentra =>
      'Este catálogo público no se encuentra disponible actualmente.';

  @override
  String get esteDuenoAunNoTieneSedes =>
      'Este dueño aún no tiene sedes registradas.';

  @override
  String get esteEnlaceYaNoSeEncuentra =>
      'Este enlace ya no se encuentra activo para pagos.';

  @override
  String get esteGastoImpactaraElBalanceNeto =>
      'Este gasto impactará el balance neto y los gastos totales del negocio.';

  @override
  String esteGastoSuperaVarIngresaEl(String v0) {
    return 'Este gasto supera \$$v0. Ingresa el PIN del supervisor.';
  }

  @override
  String get esteMes => 'Este mes';

  @override
  String esteRepuestoEnOtrosNegociosVar(String v0) {
    return 'Este repuesto en otros negocios ($v0)';
  }

  @override
  String get esteSemestre => 'Este semestre';

  @override
  String get esteTrimestre => 'Este trimestre';

  @override
  String get estiloDePlantillaDeReciboPdf =>
      'Estilo de plantilla de recibo/PDF en esta sede';

  @override
  String get estiloVisual => 'Estilo visual';

  @override
  String get estiloVisualDePlantilla4Disenos =>
      'Estilo visual de plantilla (4 diseños)';

  @override
  String get estiloVisualDelCodigoQr => 'Estilo visual del código QR';

  @override
  String get estrategiaDeDescuentoDeLotes => 'Estrategia de descuento de lotes';

  @override
  String get estructuraListaParaImportarComprobantesFv =>
      'Estructura lista para importar comprobantes FV (ventas), FC (compras) y CE (egresos).';

  @override
  String get etapasConfigurablesPorProceso =>
      'Etapas Configurables por Proceso';

  @override
  String get etapasDelPipelineGuardadas => 'Etapas del pipeline guardadas.';

  @override
  String get etiqueta => 'etiqueta';

  @override
  String get etiquetaBajoLaFirma => 'Etiqueta bajo la firma';

  @override
  String get etiquetaDeMenuActualizada => 'Etiqueta de menú actualizada';

  @override
  String get etiquetaSuperior => 'Etiqueta superior';

  @override
  String get etiquetaVisible => 'Etiqueta visible';

  @override
  String get eurEuros => 'EUR — Euros';

  @override
  String get evaluando => 'Evaluando...';

  @override
  String get eventosFiltrados => 'Eventos filtrados';

  @override
  String get eventosRegistrados => 'Eventos registrados';

  @override
  String eventosVar(String v0) {
    return 'Eventos: $v0';
  }

  @override
  String get eventos => 'eventos)';

  @override
  String get evolucionDeVentasYGanancias => 'Evolución de Ventas y Ganancias';

  @override
  String get excel => 'Excel';

  @override
  String get exigirCedulaNitDelClientePara =>
      'Exigir Cédula / NIT del cliente para facturar';

  @override
  String get exigirPinDeSupervisorParaAnulaciones =>
      'Exigir PIN de supervisor para anulaciones o devoluciones críticas';

  @override
  String get exigirPinEnGastosDesde => 'Exigir PIN en gastos desde (\$)';

  @override
  String get exigirSeleccionarClienteRegistradoEnCada =>
      'Exigir seleccionar cliente registrado en cada venta';

  @override
  String get expandirMenu => 'Expandir menú';

  @override
  String get exploraNuestroCatalogoActualizadoYHaz =>
      'Explora nuestro catálogo actualizado y haz tu pedido directo.';

  @override
  String get exploraTransaccionesRecientesEmiteFacturasElectronicas =>
      'Explora transacciones recientes, emite facturas electrónicas e imprime comprobantes.';

  @override
  String get exportacionManualPostgresqlDump =>
      'Exportación manual PostgreSQL (.dump)';

  @override
  String get exportar => 'Exportar';

  @override
  String get exportarAExcel => 'Exportar a Excel';

  @override
  String get extenderVigencia => 'Extender vigencia';

  @override
  String get extra => 'Extra';

  @override
  String get extraGrande => 'Extra grande';

  @override
  String get f12Cobrar => 'F12 Cobrar';

  @override
  String get f2Buscar => 'F2 Buscar';

  @override
  String get f8Desc => 'F8 Desc.';

  @override
  String get factura => 'Factura';

  @override
  String get facturaVenta => 'Factura / Venta';

  @override
  String get facturaElectronica => 'Factura Electrónica';

  @override
  String facturaElectronicaVarEmitidaVar(String v0, String v1) {
    return 'Factura electrónica $v0 emitida ($v1).';
  }

  @override
  String get facturacionBrutaDelPeriodo => 'Facturación bruta del periodo';

  @override
  String get facturacionDianFactus => 'Facturación DIAN / Factus';

  @override
  String get facturacionElectronicaDianFactus =>
      'Facturación Electrónica (DIAN / Factus)';

  @override
  String get facturacionElectronicaDianDirectoFactus =>
      'Facturación Electrónica (DIAN Directo & Factus)';

  @override
  String get facturada => 'Facturada';

  @override
  String get facturadaPos => 'Facturada (POS)';

  @override
  String get facturar => 'Facturar';

  @override
  String get facturasRegistradas => 'Facturas registradas';

  @override
  String get factusApiColombiaOauth2 => 'Factus API Colombia (OAuth2)';

  @override
  String get falloLaPruebaSmtpRecuerdaGuardar =>
      'Falló la prueba SMTP. Recuerda guardar primero.';

  @override
  String get favoritos => 'Favoritos';

  @override
  String get fecha => 'Fecha';

  @override
  String get fechaDeCredito => 'Fecha de Crédito';

  @override
  String get fechaDeVenta => 'Fecha de Venta';

  @override
  String get fechaDelAbono => 'Fecha del Abono';

  @override
  String get fechaLimite => 'Fecha Límite';

  @override
  String get fechaVencimiento => 'Fecha vencimiento';

  @override
  String get fechaYHora => 'Fecha y Hora';

  @override
  String get fechaYMonto => 'Fecha y Monto';

  @override
  String get fefoPrimeroEnVencerPrimeroEn =>
      'FEFO (Primero en vencer, primero en salir)';

  @override
  String get ferreteriaYConstruccion => 'Ferretería y Construcción';

  @override
  String get fifoPrimeroEnEntrarPrimeroEn =>
      'FIFO (Primero en entrar, primero en salir)';

  @override
  String get fijarEnFavoritosPos => 'Fijar en favoritos POS';

  @override
  String get fila => 'Fila';

  @override
  String get filtrarPorDispositivoIpCiudadO =>
      'Filtrar por dispositivo, IP, ciudad o departamento...';

  @override
  String get filtrarPorFecha => 'Filtrar por fecha';

  @override
  String get filtrarPorNegocio => 'Filtrar por negocio';

  @override
  String get fintechYGobierno => 'Fintech y Gobierno';

  @override
  String get fintechGeorreferenciacionGobiernoYParametrizacion =>
      'Fintech, Georreferenciación, Gobierno y Parametrización';

  @override
  String get firmaAutorizadaGerencia => 'Firma Autorizada / Gerencia';

  @override
  String get fluidez60120Fps => 'Fluidez 60/120 fps';

  @override
  String get fluidezNativa60120FpsVentana =>
      'Fluidez nativa 60/120 fps · Ventana propia en Windows · Funciona sin internet';

  @override
  String get fluidezNativaDeTuNavegador => 'fluidez nativa de tu navegador';

  @override
  String get flujo => 'Flujo';

  @override
  String get folio => 'Folio';

  @override
  String get fondoClaro => 'Fondo (Claro)';

  @override
  String get fondoOscuro => 'Fondo (Oscuro)';

  @override
  String get fondoClaro2 => 'Fondo claro';

  @override
  String get fondoOscuro2 => 'Fondo oscuro';

  @override
  String get fondoOscuroGradienteDeMarca => 'Fondo oscuro + gradiente de marca';

  @override
  String get formatoDePapel => 'Formato de papel';

  @override
  String get formatoListoConEjemplosYColumnas =>
      'Formato listo con ejemplos y columnas estándar';

  @override
  String get formatoTabularFvFcEgCon =>
      'Formato tabular FV / FC / EG con NIT/CC de terceros, base, IVA y notas.';

  @override
  String get formulariosPinYProcesos => 'Formularios, PIN y Procesos';

  @override
  String get foto => 'Foto';

  @override
  String get fotoEliminadaCorrectamente => 'Foto eliminada correctamente';

  @override
  String get fotoRetirada => 'Foto retirada';

  @override
  String get fotoNombreYSku => 'Foto, nombre y SKU';

  @override
  String get fotografiaDelProducto => 'Fotografía del Producto';

  @override
  String get fuenteDeDatos => 'Fuente de datos';

  @override
  String get fueraDeLinea => 'FUERA DE LÍNEA';

  @override
  String get ganancia => 'Ganancia';

  @override
  String get gananciaBruta => 'Ganancia Bruta';

  @override
  String get gananciaBrutaMargen => 'Ganancia Bruta (Margen)';

  @override
  String get gananciaDGastos => 'Ganancia d. Gastos';

  @override
  String get ganancias => 'Ganancias';

  @override
  String get gananciasDGastos => 'Ganancias d. Gastos';

  @override
  String get gananciasDespuesDeGastos => 'Ganancias Después de Gastos';

  @override
  String get garantia => 'Garantía';

  @override
  String get garantiaMeses => 'Garantía (meses)';

  @override
  String get garantiaDe30DiasPresentandoEste =>
      'Garantía de 30 días presentando este comprobante...';

  @override
  String get garantiaPropiaDeSede => 'Garantía propia de sede';

  @override
  String get garantias => 'Garantías';

  @override
  String get gastoActualizadoExitosamente => 'Gasto actualizado exitosamente';

  @override
  String get gastoEliminadoExitosamente => 'Gasto eliminado exitosamente';

  @override
  String get gastoRegistradoExitosamente => 'Gasto registrado exitosamente';

  @override
  String get gastos => 'gastos';

  @override
  String get gastos2 => 'Gastos';

  @override
  String get gastosAProveedores => 'Gastos a Proveedores';

  @override
  String get gastosDelMes => 'Gastos del mes';

  @override
  String get gastosGenerales => 'Gastos Generales';

  @override
  String get gastosHoy => 'Gastos hoy';

  @override
  String gastosMesVar(String v0) {
    return 'Gastos mes: $v0';
  }

  @override
  String get gastosTotales => 'Gastos Totales';

  @override
  String get gastosYCaja => 'Gastos y Caja';

  @override
  String get generaLlavesConPermisosAcotadosPara =>
      'Genera llaves con permisos acotados para conectar sistemas externos sin compartir tu contraseña.';

  @override
  String get generacionYDescargaManualDeRespaldos =>
      'Generación y descarga manual de respaldos de base de datos';

  @override
  String get generandoPago => 'Generando pago...';

  @override
  String get generando => 'Generando...';

  @override
  String get generarBackupDump => 'Generar Backup (.dump)';

  @override
  String get generarLinkQrDePagoOnline => 'Generar Link / QR de Pago Online';

  @override
  String get generarLinkYQr => 'Generar Link y QR';

  @override
  String get geometriaDeBordes => 'Geometría de bordes';

  @override
  String get geometriaDeBordes2 => 'Geometría de Bordes';

  @override
  String get georreferenciacion => 'Georreferenciación';

  @override
  String get georreferenciacionDeLaSede => 'Georreferenciación de la Sede:';

  @override
  String get georreferenciacionEnOpenstreetmapLeafletHazClic =>
      'Georreferenciación en OpenStreetMap (Leaflet) · Haz clic en el mapa o usa tu GPS real para fijar coordenadas.';

  @override
  String get georreferenciacionYMapaDeSedes =>
      'Georreferenciación y Mapa de Sedes';

  @override
  String get gestion => 'Gestión';

  @override
  String get gestionDeCatalogoDeProductosPrecios =>
      'Gestión de catálogo de productos, precios, imágenes y stock';

  @override
  String get gestionDeEncargados => 'Gestión de Encargados';

  @override
  String get gestionDeMarcasDelCatalogo => 'Gestión de marcas del catálogo';

  @override
  String get gestionMultiSede => 'Gestión Multi-Sede';

  @override
  String get gestionMultiTenantDuenosMatrizDe =>
      'Gestión multi-tenant, dueños, matriz de módulos, auditoría global e inteligencia artificial.';

  @override
  String get gestionaCatalogoLotesFifoFefoPrecios =>
      'Gestiona catálogo, lotes FIFO/FEFO, precios de costo/venta, atributos de industria y entradas de stock.';

  @override
  String get gestionaProductosLotesEntradasDeStock =>
      'Gestiona productos, lotes, entradas de stock, marcas y categorías.';

  @override
  String get gestionar => 'Gestionar';

  @override
  String get gestionarDuenos => 'Gestionar Dueños';

  @override
  String get global => 'Global';

  @override
  String get globalSinNegocio => 'Global / Sin negocio';

  @override
  String get gobiernoYFiscal => 'Gobierno y Fiscal';

  @override
  String get gradiente => 'Gradiente';

  @override
  String get graficaCircularPie => 'Gráfica Circular (Pie)';

  @override
  String get graficaDeBarras => 'Gráfica de Barras';

  @override
  String get graficaDeLinea => 'Gráfica de Línea';

  @override
  String get graficasDeVentas => 'Gráficas de Ventas';

  @override
  String get grafitoAmbar => 'Grafito & Ámbar';

  @override
  String get grande => 'Grande';

  @override
  String get groqApiKeyGsk => 'Groq API Key (gsk_...)';

  @override
  String get gskDejarVacioParaUsarLa =>
      'gsk_... (dejar vacío para usar la global)';

  @override
  String get guardaCombinacionesFrecuentesParaAbrirlasEn =>
      'Guarda combinaciones frecuentes para abrirlas en 1 clic.';

  @override
  String get guardaTuNuevaApiKeySolo =>
      'Guarda tu nueva API Key (solo se muestra esta vez):';

  @override
  String get guardadoAutomaticamente => 'Guardado automáticamente';

  @override
  String get guardando => 'Guardando';

  @override
  String get guardando2 => 'Guardando...';

  @override
  String get guardar => 'Guardar';

  @override
  String get guardarCambios => 'Guardar cambios';

  @override
  String get guardarCambios2 => 'Guardar Cambios';

  @override
  String get guardarCombo => 'Guardar Combo';

  @override
  String get guardarConfiguracion => 'Guardar Configuración';

  @override
  String get guardarConfiguracionFiscal => 'Guardar Configuración Fiscal';

  @override
  String guardarConfiguracionFiscalEnVarSedes(String v0) {
    return 'Guardar Configuración Fiscal en $v0 sedes';
  }

  @override
  String get guardarConfiguracionGroq => 'Guardar configuración Groq';

  @override
  String get guardarEntrada => 'Guardar entrada';

  @override
  String get guardarEtapas => 'Guardar Etapas';

  @override
  String get guardarGasto => 'Guardar Gasto';

  @override
  String get guardarMatrizActualComoPlantilla =>
      'Guardar matriz actual como plantilla';

  @override
  String get guardarPasarelaCifradoFernet =>
      'Guardar Pasarela (Cifrado Fernet)';

  @override
  String guardarPermisosDeVar(String v0) {
    return 'Guardar permisos de $v0';
  }

  @override
  String get guardarPin => 'Guardar PIN';

  @override
  String get guardarPoliticaBaseDeEmpleados =>
      'Guardar política base de empleados';

  @override
  String get guardarProducto => 'Guardar Producto';

  @override
  String get guardarResolucion => 'Guardar Resolución';

  @override
  String get guardarSede => 'Guardar Sede';

  @override
  String get guardarUbicacion => 'Guardar Ubicación';

  @override
  String guardarUbicacionEnVar(String v0) {
    return 'Guardar ubicación en $v0';
  }

  @override
  String guardarYAplicarATodosLos(String v0) {
    return 'Guardar y aplicar a todos los empleados ($v0)';
  }

  @override
  String get guiaDeLecturaDeRegistros => 'Guía de lectura de registros';

  @override
  String get guiaDeLecturaDeRegistros2 => 'Guía de Lectura de Registros';

  @override
  String get habilitacionSandbox => 'Habilitación / Sandbox';

  @override
  String get habilitarTodos => 'Habilitar todos';

  @override
  String haceVarDias(String v0) {
    return 'hace $v0 días';
  }

  @override
  String haceVarH(String v0) {
    return 'hace $v0 h';
  }

  @override
  String haceVarMin(String v0) {
    return 'hace $v0 min';
  }

  @override
  String get hace1Dia => 'hace 1 día';

  @override
  String get haceUnosSegundos => 'hace unos segundos';

  @override
  String get hasta => 'Hasta';

  @override
  String get hazClicAquiOArrastraEl =>
      'Haz clic aquí o arrastra el archivo (máx. 2 MB)';

  @override
  String get hazClicEnCadaPermisoPara =>
      'Haz clic en cada permiso para habilitarlo o restringirlo a tus empleados.';

  @override
  String get hazClicEnCualquierArticuloDel =>
      'Haz clic en cualquier artículo del catálogo o escanea su código para empezar a cobrar.';

  @override
  String get hazClicEnElIconoDe =>
      'Haz clic en el ícono de Instalar (pantalla con flecha) en la barra de direcciones arriba a la derecha.';

  @override
  String get hazClicEnElMapaOpenstreetmap =>
      'Haz clic en el mapa OpenStreetMap para fijar las coordenadas exactas de la sede.';

  @override
  String get hazClicParaInsertarVariableDinamica =>
      'Haz clic para insertar variable dinámica:';

  @override
  String get hazClicParaSubirOReemplazar =>
      'Haz clic para subir o reemplazar la foto';

  @override
  String get heredado => 'Heredado';

  @override
  String get heredarTarifaDefaultDelDueno => 'Heredar tarifa default del Dueño';

  @override
  String get historial => 'Historial';

  @override
  String get historialAntesDespues => 'Historial antes/después';

  @override
  String get historialDeGastos => 'Historial de Gastos';

  @override
  String get historialDeStock => 'Historial de Stock';

  @override
  String get historialDeVentas => 'Historial de Ventas';

  @override
  String get historialProtegidoContraReutilizacion =>
      'Historial protegido contra reutilización';

  @override
  String get historicoAcumulado => 'Histórico acumulado';

  @override
  String holaVar(String v0) {
    return 'Hola, $v0';
  }

  @override
  String holaQuieroRenovarVarDe360partes(String v0, String v1) {
    return 'Hola, quiero renovar $v0 de 360PARTES para $v1.';
  }

  @override
  String get horaDeCierre => 'Hora de cierre';

  @override
  String get horaDeInicio => 'Hora de inicio';

  @override
  String get hoy => 'Hoy';

  @override
  String get ibmPlex => 'IBM Plex';

  @override
  String get idRangoFactusOpcional => 'ID Rango Factus (opcional)';

  @override
  String get idVenta => 'ID Venta';

  @override
  String get identidad => 'Identidad';

  @override
  String get identidadDeMarca => 'Identidad de Marca';

  @override
  String get identidadYLogo => 'Identidad y Logo';

  @override
  String get identificacion => 'Identificación';

  @override
  String get ilimitado => 'Ilimitado';

  @override
  String get imagen => 'Imagen';

  @override
  String get imagenCargadaRecuerdaGuardarLosCambios =>
      'Imagen cargada. Recuerda guardar los cambios.';

  @override
  String get imagenDeFondoDelLogin => 'Imagen de fondo del Login';

  @override
  String get imagenDeFondoDelLoginActualizada =>
      'Imagen de fondo del Login actualizada';

  @override
  String get imagenDelProducto => 'Imagen del Producto';

  @override
  String get imagenSubidaCorrectamente => 'Imagen subida correctamente';

  @override
  String get img => 'Img';

  @override
  String importacionListaVarCreadosVarActualizadosvar(
    String v0,
    String v1,
    String v2,
  ) {
    return 'Importación lista: $v0 creados, $v1 actualizados$v2.';
  }

  @override
  String get importacionMasivaDeProductosOnboardingExpress =>
      'Importación Masiva de Productos (Onboarding Express)';

  @override
  String get importando => 'Importando...';

  @override
  String get importar => 'Importar';

  @override
  String get importarCatalogoMasivoDesdeExcel =>
      'Importar catálogo masivo desde Excel';

  @override
  String get importarExcel => 'Importar Excel';

  @override
  String get imprimir => 'Imprimir';

  @override
  String get imprimirEtiquetaCodigoDeBarras =>
      'Imprimir etiqueta código de barras';

  @override
  String get imprimirEtiquetaTermica => 'Imprimir Etiqueta Térmica';

  @override
  String get imprimirPdf => 'Imprimir PDF';

  @override
  String get imprimirRecibo => 'Imprimir Recibo';

  @override
  String get impuestos => 'Impuestos';

  @override
  String get impuestosIvaIgvItbis => 'Impuestos (IVA / IGV / ITBIS)';

  @override
  String get impuestosTicketsConsecutivosEncargadosPermisosMarca =>
      'Impuestos, tickets, consecutivos, encargados, permisos, marca visual y reglas del negocio.';

  @override
  String get impulsadoPor => 'Impulsado por';

  @override
  String get inactiva => 'inactiva';

  @override
  String get inactiva2 => 'Inactiva';

  @override
  String inactivasVar(String v0) {
    return 'Inactivas ($v0)';
  }

  @override
  String get inactivo => 'Inactivo';

  @override
  String get inactivo2 => 'INACTIVO';

  @override
  String get incluirFirmaAutorizadaYOSello =>
      'Incluir firma autorizada y/o sello comercial';

  @override
  String get incrementarStock => 'Incrementar Stock';

  @override
  String get indicaElNombreDelClientePara =>
      'Indica el nombre del cliente para continuar.';

  @override
  String get indicadoresFinancierosValoracionDeStockY =>
      'Indicadores financieros, valoración de stock y control multi-sede en tiempo real';

  @override
  String get industria => 'Industria';

  @override
  String get informeExcelDescargadoCorrectamente =>
      'Informe Excel descargado correctamente';

  @override
  String get informeGeneral => 'Informe General';

  @override
  String get informeGeneralConsolidado => 'Informe General Consolidado';

  @override
  String get informeGeneralDeNegocios => 'Informe General de Negocios';

  @override
  String get informePdfDescargadoCorrectamente =>
      'Informe PDF descargado correctamente';

  @override
  String get ingresaAlMenos1CantidadA =>
      'Ingresa al menos 1 cantidad a devolver';

  @override
  String get ingresaAlMenos2Caracteres => 'Ingresa al menos 2 caracteres';

  @override
  String ingresaElCodigoDe6Digitos(String v0) {
    return 'Ingresa el código de 6 dígitos enviado a $v0.';
  }

  @override
  String get ingresaElCodigoDe6Digitos2 => 'Ingresa el código de 6 dígitos.';

  @override
  String get ingresaElNombreDelProductoPara =>
      'Ingresa el nombre del producto para continuar.';

  @override
  String get ingresaElPinDelSupervisorDueno =>
      'Ingresa el PIN del supervisor / dueño';

  @override
  String get ingresaLaContrasenaTemporal => 'Ingresa la contraseña temporal';

  @override
  String get ingresaTuCorreoElectronicoYTe =>
      'Ingresa tu correo electrónico y te enviaremos un PIN de verificación.';

  @override
  String get ingresaTuNombreParaGenerarEl =>
      'Ingresa tu nombre para generar el enlace de pago.';

  @override
  String get ingresaUnCorreoElectronicoValido =>
      'Ingresa un correo electrónico válido';

  @override
  String get ingresaUnProductoYPresionaBuscar =>
      'Ingresa un producto y presiona buscar para ordenar sedes por cercanía (km).';

  @override
  String get ingresandoATuPortalAislado => 'Ingresando a tu portal aislado...';

  @override
  String get ingreseUnMontoValido => 'Ingrese un monto válido';

  @override
  String get ingreseUnaCantidadValida => 'Ingrese una cantidad válida';

  @override
  String get ingreseUnaDescripcion => 'Ingrese una descripción';

  @override
  String get ingresosPorMedioDePagoEn =>
      'Ingresos por medio de pago en el período';

  @override
  String iniciadoVarFinalizadoVar(String v0, String v1) {
    return 'Iniciado: $v0 | Finalizado: $v1';
  }

  @override
  String get iniciandoCopiaDeSeguridad => 'Iniciando copia de seguridad...';

  @override
  String get iniciarSesion => 'Iniciar Sesión';

  @override
  String get inicio => 'Inicio';

  @override
  String get inicioUltimaActividad => 'Inicio · Última actividad';

  @override
  String get iniciosDeSesionLogin => 'Inicios de sesión (LOGIN)';

  @override
  String get iniciosDeSesionHoy => 'inicios de sesión hoy';

  @override
  String get inspectorDeAuditoria => 'Inspector de Auditoría';

  @override
  String get instalando => 'Instalando...';

  @override
  String get instalar360partes => 'Instalar 360PARTES';

  @override
  String get instalar360partesComoAppDeEscritorio =>
      'Instalar 360PARTES como App de Escritorio Windows (60/120fps · Modo Offline)';

  @override
  String get instalarAppDeEscritorioAhora => 'Instalar App de Escritorio ahora';

  @override
  String get instalarEnWindowsEn2Segundos =>
      'Instalar en Windows en 2 segundos (Recomendado)';

  @override
  String get instruccionesDeNegocioParaElCopiloto =>
      'Instrucciones de negocio para el Copiloto IA';

  @override
  String get instruccionesParaElCliente => 'Instrucciones para el cliente';

  @override
  String get integracionFiscalAdministradaPor360partes =>
      'Integración Fiscal Administrada por 360PARTES';

  @override
  String get integritySecretWompi => 'Integrity Secret (Wompi)';

  @override
  String get inteligenciaArtificial => 'Inteligencia Artificial';

  @override
  String get inventario => 'Inventario';

  @override
  String get inventarioProductos => 'Inventario / Productos';

  @override
  String get inventarioDeProductos => 'Inventario de Productos';

  @override
  String get inventarioSinAlertasCriticas => 'Inventario sin alertas críticas.';

  @override
  String inventarioYVar(String v0) {
    return 'Inventario y $v0';
  }

  @override
  String get inventarioYCatalogo => 'Inventario y Catálogo';

  @override
  String get inventarioYLotes => 'Inventario y Lotes';

  @override
  String get inventarioYProductos => 'Inventario y Productos';

  @override
  String get inversionEnInventario => 'Inversión en Inventario';

  @override
  String get invertido => 'Invertido';

  @override
  String get invoices => 'Invoices';

  @override
  String get ipYUbicacion => 'IP y Ubicación';

  @override
  String get irAlInicioDeSesion => 'Ir al inicio de sesión';

  @override
  String get irAlInicioDeSesion2 => 'Ir al inicio de sesión →';

  @override
  String get item => 'ítem';

  @override
  String get itemPlural => 'Ítem (plural)';

  @override
  String get itemSingular => 'Ítem (singular)';

  @override
  String get items => 'Ítems';

  @override
  String get itemsPlural => 'Ítems (plural)';

  @override
  String get itemsDelDocumento => 'Ítems del documento';

  @override
  String get itemsYPrecios => 'Ítems y Precios';

  @override
  String get ivaGeneradoNeto => 'IVA Generado / Neto';

  @override
  String get jpgPngOWebpOptimizado => 'JPG, PNG o WebP optimizado';

  @override
  String get kanban => 'Kanban';

  @override
  String get kilometraje => 'Kilometraje';

  @override
  String get laContrasenaDebeTenerAlMenos =>
      'La contraseña debe tener al menos 6 caracteres';

  @override
  String get laFotografiaDelProductoEsObligatoria =>
      'La fotografía del producto es obligatoria según tu configuración';

  @override
  String get laNuevaContrasenaDebeTenerAl =>
      'La nueva contraseña debe tener al menos 6 caracteres';

  @override
  String get lasContrasenasNoCoinciden => 'Las contraseñas no coinciden';

  @override
  String get lasContrasenasNoCoinciden2 => 'Las contraseñas no coinciden.';

  @override
  String get lasContrasenasNuevasNoCoinciden =>
      'Las contraseñas nuevas no coinciden.';

  @override
  String get lasCredencialesSensiblesTokensFactusLlaves =>
      'Las credenciales sensibles (tokens Factus, llaves de pasarelas, certificados digitales';

  @override
  String get lasUnidadesVendidasRegresaranAlInventario =>
      'las unidades vendidas regresarán al inventario';

  @override
  String get lat => 'Lat';

  @override
  String get leyEstatutaria1581De2012Decreto =>
      'Ley Estatutaria 1581 de 2012 · Decreto 1377 de 2013 · 360PARTES Cloud ERP';

  @override
  String get libroCompletoDeVentasComprasGastos =>
      'Libro completo de ventas, compras, gastos, IVA y CUFE en 3 hojas Excel o CSV.';

  @override
  String get libroContableEstandar => 'Libro Contable Estándar';

  @override
  String libroExcelVarDescargado(String v0) {
    return 'Libro Excel ($v0) descargado.';
  }

  @override
  String get licenciaBasePerpetuaClienteFundador =>
      'Licencia Base Perpetua (Cliente Fundador)';

  @override
  String get licenciaBasePerpetuaModulosAddOn =>
      'Licencia Base Perpetua + Módulos Add-on (Clientes Fundadores):';

  @override
  String get limiteMaximoDeEncargadosVacioIlimitado =>
      'Límite máximo de encargados (vacío = ilimitado)';

  @override
  String get limiteMaximoDeNegociosVacioIlimitado =>
      'Límite máximo de negocios (vacío = ilimitado)';

  @override
  String limiteMensualVarUsadas(String v0) {
    return 'Límite mensual ($v0 usadas)';
  }

  @override
  String get limpiar => 'Limpiar';

  @override
  String get limpiarBusqueda => 'Limpiar búsqueda';

  @override
  String get limpiarChat => 'Limpiar chat';

  @override
  String get limpiarFechas => 'Limpiar fechas';

  @override
  String get limpiarFiltros => 'Limpiar filtros';

  @override
  String get limpiarRango => 'Limpiar rango';

  @override
  String get limpiarRangoDeFechas => 'Limpiar rango de fechas';

  @override
  String get limpiarSeleccion => 'Limpiar selección';

  @override
  String get lineaGuiaHorizontalQueSigueEl =>
      'Línea guía horizontal que sigue el cursor para revisar tablas e inventarios.';

  @override
  String get lineaGuiaHorizontalQueSigueEl2 =>
      'Línea guía horizontal que sigue el cursor para revisar tablas.';

  @override
  String get linkCanceladoYReservasLiberadas =>
      'Link cancelado y reservas liberadas.';

  @override
  String get linkDePago => 'Link de pago';

  @override
  String linkDePagoVarCreadoY(String v0, String v1) {
    return 'Link de pago $v0 creado y copiado: $v1';
  }

  @override
  String linkDePagoVarCreado(String v0) {
    return 'Link de pago $v0 creado.';
  }

  @override
  String get linksYQr => 'Links y QR';

  @override
  String get lista => 'Lista';

  @override
  String get listaDePrecios => 'Lista de Precios';

  @override
  String get listaDePreciosAsignadaPos => 'Lista de Precios Asignada (POS)';

  @override
  String get listaDePreciosPredeterminadaEnPos =>
      'Lista de precios predeterminada en POS para esta sede';

  @override
  String get listaDesplegable => 'Lista desplegable';

  @override
  String get listaDetallada => 'Lista detallada';

  @override
  String get listaParaEntrega => 'Lista para Entrega';

  @override
  String get listasDePrecios => 'Listas de Precios';

  @override
  String get listasDePreciosYTarifasPor =>
      'Listas de Precios y Tarifas por Volumen';

  @override
  String get listoParaEmitir => 'Listo para emitir';

  @override
  String get llaveActualConfigurada => 'Llave actual configurada:';

  @override
  String get llaveBreBNequiCuenta => 'Llave Bre-B / Nequi / Cuenta';

  @override
  String get llaveBreBNequiTransferencia =>
      'Llave Bre-B / Nequi / Transferencia';

  @override
  String llaveVar(String v0) {
    return 'Llave: $v0';
  }

  @override
  String get lng => 'Lng';

  @override
  String get loQueDesactivesAquiSeHereda =>
      'Lo que desactives aquí se hereda automáticamente de tu configuración general de Dueño.';

  @override
  String get localizacionMonedaYPortalWhiteLabel =>
      'Localización, Moneda y Portal White-Label';

  @override
  String get loginsHoy => 'Logins hoy';

  @override
  String get logoActualizado => 'Logo actualizado';

  @override
  String get logoAplicado => 'Logo aplicado';

  @override
  String get logoDeLaPlataformaOpcional => 'Logo de la plataforma (opcional)';

  @override
  String get logoDeSedeCargadoPulsaGuardar =>
      'Logo de sede cargado. Pulsa Guardar Sede.';

  @override
  String get logoEliminado => 'Logo eliminado';

  @override
  String get logoEliminadoCorrectamente => 'Logo eliminado correctamente';

  @override
  String get logoEnElQrEstiloMarca => 'Logo en el QR (estilo marca)';

  @override
  String get logoPropioWhatsappYHorariosDe =>
      'Logo propio, WhatsApp y Horarios de esta sede';

  @override
  String get logoRetiradoGuardaParaAplicarCambios =>
      'Logo retirado. Guarda para aplicar cambios.';

  @override
  String get logoSede => 'Logo sede';

  @override
  String get logoSubidoCorrectamente => 'Logo subido correctamente';

  @override
  String get losModulosAddOn => 'los módulos Add-on';

  @override
  String get losPreciosDeLosProductosYa =>
      'Los precios de los productos ya incluyen impuesto (IVA incluido)';

  @override
  String get losProductosDeEsteComboNo =>
      'Los productos de este combo no tienen stock disponible.';

  @override
  String get lote => 'LOTE';

  @override
  String get lote2 => 'Lote #';

  @override
  String loteVar(String v0) {
    return 'Lote #$v0';
  }

  @override
  String lotesVar(String v0) {
    return 'Lotes: $v0';
  }

  @override
  String get loyaltyPoints => 'Loyalty Points';

  @override
  String get lunVie => 'Lun - Vie';

  @override
  String get manejoDeLotesDiferenciadosPorCosto =>
      'Manejo de lotes diferenciados por costo y precio de venta';

  @override
  String get manipularRegistros => 'Manipular registros';

  @override
  String get manual => 'Manual';

  @override
  String get mapaDeSedes => 'Mapa de Sedes';

  @override
  String get mapaDeSedesYStockCercano => 'Mapa de Sedes y Stock Cercano';

  @override
  String get mapaDeSedesYStockPor => 'Mapa de Sedes y Stock por Cercanía';

  @override
  String get mapaGlobalDeSedesYPaises => 'Mapa Global de Sedes y Países';

  @override
  String get mapaGlobalYPaises => 'Mapa Global y Países';

  @override
  String get marca => 'Marca';

  @override
  String get marcaActualizadaExitosamente => 'Marca actualizada exitosamente';

  @override
  String get marcaConfigurada => 'Marca configurada';

  @override
  String get marcaCreadaExitosamente => 'Marca creada exitosamente';

  @override
  String get marcaDeAguaDeFondo => 'Marca de agua de fondo';

  @override
  String get marcaEliminada => 'Marca eliminada';

  @override
  String get marcaCategoriaYSedes => 'Marca, categoría y sedes';

  @override
  String marcaVar(String v0) {
    return 'Marca: $v0';
  }

  @override
  String get marcarComoLeida => 'Marcar como leída';

  @override
  String get marcarTodo => 'Marcar todo';

  @override
  String get marcarTodos => 'Marcar todos';

  @override
  String get marcas => 'Marcas';

  @override
  String get margenEst => 'Margen Est.';

  @override
  String get margenPotencialInventario => 'Margen Potencial Inventario';

  @override
  String get margenProyectado => 'Margen proyectado';

  @override
  String get margenProyectado2 => 'Margen Proyectado';

  @override
  String get margenRealSobreCostoDeLote => 'Margen real sobre costo de lote';

  @override
  String get margenSugerido => 'Margen sugerido (%)';

  @override
  String get mas => 'más';

  @override
  String get mas2 => 'Más';

  @override
  String get matrizDePermisos => 'Matriz de Permisos';

  @override
  String get matrizGranularDePermisosRecursoAccion =>
      'Matriz Granular de Permisos (Recurso × Acción) — aplicada en API, Web y Móvil:';

  @override
  String get maxVentaEnPts => 'Máx. venta en pts (%)';

  @override
  String mayoristaVar(String v0) {
    return 'Mayorista: $v0';
  }

  @override
  String memoriaAprendidaVar(String v0) {
    return 'Memoria aprendida ($v0)';
  }

  @override
  String get memoriaAprendidaDeTusNegocios =>
      'Memoria aprendida de tus negocios';

  @override
  String get menuGuardarYCompartirInstalar =>
      'Menú ☰ → Guardar y compartir → Instalar';

  @override
  String get menuLateralSidebarYVocabularioDel =>
      'Menú Lateral (Sidebar) y Vocabulario del Negocio';

  @override
  String get menuLateralRestablecidoANombresPor =>
      'Menú lateral restablecido a nombres por defecto.';

  @override
  String get mercadoPagoLatam => 'Mercado Pago (LATAM)';

  @override
  String get mes => 'Mes';

  @override
  String get mesAnterior => 'Mes anterior';

  @override
  String get metodo => 'Método';

  @override
  String get metodoDePago => 'Método de pago';

  @override
  String get metodoDePago2 => 'Método de Pago';

  @override
  String get metodosDePagoPos => 'Métodos de Pago POS';

  @override
  String get metrica => 'Métrica';

  @override
  String get miCuenta => 'Mi Cuenta';

  @override
  String get miGps => 'Mi GPS';

  @override
  String get miMarca => 'Mi Marca';

  @override
  String get miNegocio => 'Mi Negocio';

  @override
  String get miPlanYApariencia => 'Mi Plan y Apariencia';

  @override
  String get miPlanYPermisos => 'Mi Plan y Permisos';

  @override
  String get miPlanPermisosYApariencia => 'Mi Plan, Permisos y Apariencia';

  @override
  String get miSeguridadYActividad => 'Mi seguridad y actividad';

  @override
  String get miSistemaPermisosYApariencia =>
      'Mi Sistema, Permisos y Apariencia';

  @override
  String get miSuscripcionSaas => 'mi suscripción SaaS';

  @override
  String get minPuntosCanje => 'Mín. puntos canje';

  @override
  String get minimizar => 'Minimizar';

  @override
  String get minimo6Caracteres => 'Mínimo 6 caracteres';

  @override
  String get minimo8Caracteres => 'Mínimo 8 caracteres';

  @override
  String misVar(String v0) {
    return 'Mis $v0';
  }

  @override
  String get misPermisosDelPlanDueno => 'Mis Permisos del Plan (Dueño)';

  @override
  String get misReportesGuardados => 'Mis Reportes Guardados';

  @override
  String get modelo => 'Modelo';

  @override
  String get modeloCompatible => 'Modelo compatible';

  @override
  String get modeloGroq => 'Modelo Groq';

  @override
  String get modificaLaFechaCategoriaDescripcionO =>
      'Modifica la fecha, categoría, descripción o monto del gasto';

  @override
  String get modificacionesUpdate => 'Modificaciones (UPDATE)';

  @override
  String get modificacionesHoy => 'Modificaciones hoy';

  @override
  String get modo => 'Modo';

  @override
  String get modoAltoContraste => 'Modo Alto Contraste';

  @override
  String get modoColor => 'Modo color';

  @override
  String get modoDeColor => 'Modo de color';

  @override
  String get modoDeConexion => 'Modo de Conexión';

  @override
  String get modoMantenimientoLocal => 'Modo Mantenimiento Local';

  @override
  String modoMasivoActivoLosCambiosSe(String v0) {
    return 'Modo masivo activo · Los cambios se aplicarán a $v0 sedes a la vez';
  }

  @override
  String get modoOfflineActivo => 'Modo Offline Activo';

  @override
  String get modoPosOfflineActivo => 'Modo POS Offline activo';

  @override
  String get moduloNoHabilitado => 'Módulo no habilitado';

  @override
  String get modulos => 'Módulos';

  @override
  String modulosVarVar(String v0, String v1) {
    return 'Módulos ($v0/$v1)';
  }

  @override
  String get modulosActivos => 'Módulos activos:';

  @override
  String get modulosHabilitados => 'Módulos habilitados';

  @override
  String get modulosPermitidosParaEmpleados =>
      'Módulos permitidos para empleados (';

  @override
  String get moneda => 'Moneda';

  @override
  String get monedaPrincipal => 'Moneda principal';

  @override
  String get monitorDeDocumentos => 'Monitor de Documentos';

  @override
  String monitorDeDocumentosVar(String v0) {
    return 'Monitor de Documentos ($v0)';
  }

  @override
  String get monitorFiscal => 'Monitor fiscal';

  @override
  String get monitorGlobalDeWompiPseNequi =>
      'Monitor global de Wompi (PSE/Nequi/Bre-B), Mercado Pago, Stripe, links QR y ventas automáticas online.';

  @override
  String get monitorOmnicanal => 'Monitor omnicanal';

  @override
  String get monto => 'Monto';

  @override
  String get montoSiEsLibre => 'Monto (si es libre)';

  @override
  String get montoDelGasto => 'Monto del Gasto';

  @override
  String get montoTotal => 'Monto Total';

  @override
  String get mostrando => 'Mostrando';

  @override
  String mostrandoLasPrimeras25DeVar(String v0) {
    return 'Mostrando las primeras 25 de $v0 filas...';
  }

  @override
  String get mostrarCampoDeDescuentoManualEn =>
      'Mostrar campo de descuento manual en POS';

  @override
  String get mostrarCampoDeNotasObservacionesEn =>
      'Mostrar campo de notas/observaciones en POS';

  @override
  String get mostrarCodigoSku => 'Mostrar código / SKU';

  @override
  String get mostrarCopilotoIa => 'Mostrar Copiloto IA';

  @override
  String get mostrarDireccion => 'Mostrar dirección';

  @override
  String get mostrarLogo => 'Mostrar logo';

  @override
  String get mostrarLogoEnMiniatura => 'Mostrar logo en miniatura';

  @override
  String get mostrarMas => 'Mostrar más';

  @override
  String get mostrarMenos => 'Mostrar menos';

  @override
  String get mostrarNitRuc => 'Mostrar NIT/RUC';

  @override
  String get mostrarNombreMarca => 'Mostrar nombre marca';

  @override
  String get mostrarNombreProducto => 'Mostrar nombre producto';

  @override
  String get mostrarPrecioVenta => 'Mostrar precio venta';

  @override
  String get mostrarPreciosDeVenta => 'Mostrar precios de venta';

  @override
  String get mostrarProductosAgotados => 'Mostrar productos agotados';

  @override
  String get mostrarQr => 'Mostrar QR';

  @override
  String get mostrarSoloProductosConStockDisponible =>
      'Mostrar solo productos con stock disponible';

  @override
  String get mostrarSolo => 'Mostrar solo:';

  @override
  String get mostrarTarjetasInformativasEnLaPortada =>
      'Mostrar tarjetas informativas en la portada';

  @override
  String get mostrarTelefono => 'Mostrar teléfono';

  @override
  String get mostrarUOcultarEnMenuLateral =>
      'Mostrar u ocultar en menú lateral';

  @override
  String get mostrarUnidadesDisponibles => 'Mostrar unidades disponibles';

  @override
  String get motivo => 'Motivo';

  @override
  String get motivoDeDevolucionOpcional => 'Motivo de Devolución (Opcional)';

  @override
  String get motorDeFacturacionElectronica =>
      'Motor de Facturación Electrónica';

  @override
  String get motorDeInteligenciaArtificialGroq =>
      'Motor de Inteligencia Artificial — Groq';

  @override
  String get motorNativoSinCapaPesadaNi =>
      'Motor nativo sin capa pesada ni lag.';

  @override
  String get movil => 'Móvil';

  @override
  String get movil2 => 'MÓVIL';

  @override
  String get movimiento => 'Movimiento';

  @override
  String get movimientoReducido => 'Movimiento reducido';

  @override
  String get movimientoReducido2 => 'Movimiento Reducido';

  @override
  String get muestraLos3BloquesDeBeneficios =>
      'Muestra los 3 bloques de beneficios (Multi-Bodega, Pagos/DIAN, Auditoría).';

  @override
  String get multiBodega => 'Multi-Bodega';

  @override
  String get multiInventarioGlobal => 'Multi-inventario global';

  @override
  String get multiMoneda => 'Multi-Moneda';

  @override
  String get municipioDane => 'Municipio DANE';

  @override
  String get mxnPesosMexicanos => 'MXN — Pesos Mexicanos';

  @override
  String get nResolucionDian => 'N° Resolución DIAN';

  @override
  String get navAccounting => 'Puente Contable';

  @override
  String get navAnalytics => 'Analítica BI';

  @override
  String get navAvailability => 'Disponibilidad Global';

  @override
  String get navBiBuilder => 'Constructor BI';

  @override
  String get navBrands => 'Marcas';

  @override
  String get navCategories => 'Categorías';

  @override
  String get navConfig => 'Configuración';

  @override
  String get navCustomers => 'Clientes';

  @override
  String get navFiscal => 'Facturación DIAN/Factus';

  @override
  String get navGeoMap => 'Mapa de Sedes';

  @override
  String get navHome => 'Principal';

  @override
  String get navInventoryGroup => 'Inventario';

  @override
  String get navManagementGroup => 'Administración';

  @override
  String get navMore => 'Más';

  @override
  String get navMyPlan => 'Mi Plan y Apariencia';

  @override
  String get navPayments => 'Pagos Online y QR';

  @override
  String get navPos => 'Punto de Venta';

  @override
  String get navPurchases => 'Compras y Gastos';

  @override
  String get navQuotes => 'Cotizaciones y Órdenes';

  @override
  String get navReturns => 'Devoluciones';

  @override
  String get navSessions => 'Sesiones y Dispositivos';

  @override
  String get navSettings => 'Configuración';

  @override
  String get navShowLess => 'Mostrar menos';

  @override
  String get navSuppliers => 'Proveedores';

  @override
  String get necesitasConexionAInternetParaDescargar =>
      'Necesitas conexión a internet para descargar la copia offline inicial.';

  @override
  String get negocio => 'negocio';

  @override
  String get negocio2 => 'Negocio';

  @override
  String get negocioPlural => 'Negocio (plural)';

  @override
  String get negocioSingular => 'Negocio (singular)';

  @override
  String negocioActivoVar(String v0) {
    return 'Negocio activo: $v0';
  }

  @override
  String get negocioActualizado => 'Negocio actualizado';

  @override
  String negocioCreadoParaVar(String v0) {
    return 'Negocio creado para $v0';
  }

  @override
  String get negocioEliminado => 'Negocio eliminado';

  @override
  String get negocios => 'Negocios';

  @override
  String get negociosPlural => 'Negocios (plural)';

  @override
  String get negociosSedes => 'Negocios / Sedes';

  @override
  String get negociosSucursales => 'Negocios / Sucursales';

  @override
  String get negociosActivos => 'negocios activos';

  @override
  String get negociosActivos2 => 'Negocios activos';

  @override
  String get negociosConsultados => 'Negocios consultados';

  @override
  String get negociosDeEsteDueno => 'Negocios de este dueño';

  @override
  String get negociosYSedes => 'Negocios y Sedes';

  @override
  String negociosYSedesVar(String v0) {
    return 'Negocios y Sedes ($v0)';
  }

  @override
  String get nitDocumento => 'NIT / Documento';

  @override
  String get nitRut => 'NIT / RUT';

  @override
  String get nitRutOpcional => 'NIT / RUT (Opcional)';

  @override
  String get nitEmisorSinDv => 'NIT Emisor (sin DV)';

  @override
  String get noHayCamposPersonalizadosConfiguradosPara =>
      'No hay campos personalizados configurados para esta entidad. Usa «Añadir Campo» o un preset rápido.';

  @override
  String get noHayCategoriasRegistradas => 'No hay categorías registradas';

  @override
  String get noHayClientesRegistrados => 'No hay clientes registrados';

  @override
  String get noHayCreditosFinalizados => 'No hay créditos finalizados';

  @override
  String get noHayDatosParaExportar => 'No hay datos para exportar';

  @override
  String get noHayDeudasPendientes => 'No hay deudas pendientes';

  @override
  String get noHayGastosRegistrados => 'No hay gastos registrados';

  @override
  String get noHayMarcasRegistradas => 'No hay marcas registradas';

  @override
  String get noHayMasStockDisponible => 'No hay más stock disponible';

  @override
  String get noHayMovimientosRegistrados => 'No hay movimientos registrados.';

  @override
  String get noHayNotificacionesRegistradasAun =>
      'No hay notificaciones registradas aún.';

  @override
  String get noHayPasarelasConfiguradasPuedesCrear =>
      'No hay pasarelas configuradas. Puedes crear links en modo QR Directo o conectar Wompi/Mercado Pago/Stripe.';

  @override
  String get noHayProveedoresRegistrados => 'No hay proveedores registrados';

  @override
  String get noHayVentasQueCoincidanCon =>
      'No hay ventas que coincidan con la búsqueda';

  @override
  String get noHayVentasRegistradasEnEl =>
      'No hay ventas registradas en el rango seleccionado.';

  @override
  String get noNecesitasCrearContrasenaManualmenteSe =>
      'No necesitas crear contraseña manualmente: se asignará la clave temporal';

  @override
  String get noPudeCompletarTuSolicitudEn =>
      'No pude completar tu solicitud en este momento.';

  @override
  String get noSeEncontraronArticulosConEstos =>
      'No se encontraron artículos con estos filtros.';

  @override
  String get noSeEncontraronDuenosContratados =>
      'No se encontraron dueños contratados';

  @override
  String get noSeEncontraronEventosDeAuditoria =>
      'No se encontraron eventos de auditoría con los filtros aplicados.';

  @override
  String get noSeEncontraronFilasValidasVerifica =>
      'No se encontraron filas válidas (verifica que exista la columna \"Nombre\").';

  @override
  String get noSeEncontraronNegociosActivos =>
      'No se encontraron negocios activos';

  @override
  String get noSeEncontraronProductosConEse =>
      'No se encontraron productos con ese criterio.';

  @override
  String get noSeEncontraronProductosConLos =>
      'No se encontraron productos con los filtros aplicados';

  @override
  String get noSeEncontraronProductosDisponibles =>
      'No se encontraron productos disponibles';

  @override
  String get noSeEncontraronRegistrosDeSesiones =>
      'No se encontraron registros de sesiones con estos filtros.';

  @override
  String get noSeEncontraronVentas => 'No se encontraron ventas';

  @override
  String get noSeEncontraronVentasParaEste =>
      'No se encontraron ventas para este filtro';

  @override
  String get noSeEncontroStockGeolocalizadoEn =>
      'No se encontró stock geolocalizado en ese radio.';

  @override
  String get noSePudieronCargarLasSesiones =>
      'No se pudieron cargar las sesiones.';

  @override
  String get noSePudieronCargarLosPermisos =>
      'No se pudieron cargar los permisos de empleados';

  @override
  String get noSePudieronEvaluarLasReglas =>
      'No se pudieron evaluar las reglas.';

  @override
  String get noSePudieronGuardarLasEtapas =>
      'No se pudieron guardar las etapas.';

  @override
  String get noSePudieronGuardarLosOverrides =>
      'No se pudieron guardar los overrides de sede.';

  @override
  String get noSePudieronGuardarLosPermisos =>
      'No se pudieron guardar los permisos';

  @override
  String get noSePudieronSincronizarLosRangos =>
      'No se pudieron sincronizar los rangos de Factus.';

  @override
  String get noSePudoActualizarElEstado => 'No se pudo actualizar el estado.';

  @override
  String get noSePudoActualizarLaContrasena =>
      'No se pudo actualizar la contraseña.';

  @override
  String get noSePudoActualizarVisibilidad =>
      'No se pudo actualizar visibilidad.';

  @override
  String get noSePudoCancelar => 'No se pudo cancelar.';

  @override
  String get noSePudoCargarElResumen =>
      'No se pudo cargar el resumen contable.';

  @override
  String get noSePudoCargarLaConfiguracion =>
      'No se pudo cargar la configuración operativa.';

  @override
  String get noSePudoCargarLaInformacion =>
      'No se pudo cargar la información del sistema';

  @override
  String get noSePudoCerrarEsaSesion => 'No se pudo cerrar esa sesión.';

  @override
  String get noSePudoCompletarElAcceso => 'No se pudo completar el acceso';

  @override
  String get noSePudoConsultarStockCercano =>
      'No se pudo consultar stock cercano.';

  @override
  String get noSePudoConvertirEnVenta => 'No se pudo convertir en venta.';

  @override
  String get noSePudoCrearElCombo => 'No se pudo crear el combo.';

  @override
  String get noSePudoCrearElCupon => 'No se pudo crear el cupón.';

  @override
  String get noSePudoDescargarElXml => 'No se pudo descargar el XML DIAN.';

  @override
  String get noSePudoEjecutarElReporte => 'No se pudo ejecutar el reporte BI.';

  @override
  String get noSePudoEliminarLaPlantilla => 'No se pudo eliminar la plantilla';

  @override
  String get noSePudoEliminar => 'No se pudo eliminar.';

  @override
  String get noSePudoEmitirLaFactura =>
      'No se pudo emitir la factura electrónica.';

  @override
  String get noSePudoEnlazarLaSesion => 'No se pudo enlazar la sesión';

  @override
  String get noSePudoEnviarElCierre => 'No se pudo enviar el cierre diario.';

  @override
  String get noSePudoEnviarElCodigo => 'No se pudo enviar el código.';

  @override
  String get noSePudoGenerarElArchivo => 'No se pudo generar el archivo CSV.';

  @override
  String get noSePudoGenerarElLibro => 'No se pudo generar el libro Excel.';

  @override
  String get noSePudoGenerarElLink => 'No se pudo generar el link de pago.';

  @override
  String get noSePudoGuardarElDocumento => 'No se pudo guardar el documento.';

  @override
  String get noSePudoGuardarElPin => 'No se pudo guardar el PIN.';

  @override
  String get noSePudoGuardarElReporte => 'No se pudo guardar el reporte.';

  @override
  String get noSePudoGuardarLaEtiqueta => 'No se pudo guardar la etiqueta.';

  @override
  String get noSePudoGuardarLaPersonalizacion =>
      'No se pudo guardar la personalización';

  @override
  String get noSePudoGuardarLaPlantilla => 'No se pudo guardar la plantilla';

  @override
  String get noSePudoGuardarLaUbicacion =>
      'No se pudo guardar la ubicación de la sede.';

  @override
  String get noSePudoGuardarLaUbicacion2 =>
      'No se pudo guardar la ubicación en la sede.';

  @override
  String get noSePudoIniciarElPago => 'No se pudo iniciar el pago en línea.';

  @override
  String get noSePudoLeerElArchivo =>
      'No se pudo leer el archivo Excel. Verifica que sea .xlsx, .xls o .csv.';

  @override
  String get noSePudoObtenerLaUbicacion => 'No se pudo obtener la ubicación.';

  @override
  String get noSePudoRegistrarElWebhook => 'No se pudo registrar el webhook.';

  @override
  String get noSePudoRestablecerElMenu => 'No se pudo restablecer el menú.';

  @override
  String get noSePudoSincronizarLaApariencia =>
      'No se pudo sincronizar la apariencia';

  @override
  String get noSePudoSubirElLogo => 'No se pudo subir el logo.';

  @override
  String get noSePudoSubirLaImagen => 'No se pudo subir la imagen.';

  @override
  String get noSePudoValidarLaConexion =>
      'No se pudo validar la conexión fiscal.';

  @override
  String get noTienesAccesoAEsaSede =>
      'No tienes acceso a esa sede o el enlace no existe.';

  @override
  String get noTienesOrdenesOCotizacionesActivas =>
      'No tienes órdenes o cotizaciones activas.';

  @override
  String get nombre => 'Nombre';

  @override
  String get nombreEjBotWhatsappN8n => 'Nombre (ej. Bot WhatsApp n8n)';

  @override
  String get nombre2 => 'Nombre *';

  @override
  String get nombreCliente => 'Nombre cliente *';

  @override
  String get nombreComercial => 'Nombre comercial';

  @override
  String get nombreCompleto => 'Nombre Completo';

  @override
  String get nombreDeLaEmpresa => 'Nombre de la Empresa';

  @override
  String get nombreDeLaPlantilla => 'Nombre de la plantilla *';

  @override
  String get nombreDelComboEjKitCambio =>
      'Nombre del Combo (ej. Kit Cambio de Aceite)';

  @override
  String get nombreDelImpuesto => 'Nombre del impuesto';

  @override
  String get nombreDelNegocio => 'Nombre del negocio';

  @override
  String get nombreDelNegocio2 => 'Nombre del negocio *';

  @override
  String get nombreDelProducto => 'Nombre del Producto';

  @override
  String get nombreDelVendedor => 'Nombre del vendedor';

  @override
  String get nombrePagador => 'Nombre pagador';

  @override
  String get nombreRemitente => 'Nombre remitente';

  @override
  String get nombreTarifa => 'Nombre tarifa';

  @override
  String get nombreVisible => 'Nombre visible';

  @override
  String get nombreVisibleDeLaPlataforma => 'Nombre visible de la plataforma';

  @override
  String get nominaEmpleados => 'Nómina / Empleados';

  @override
  String get normal => 'Normal';

  @override
  String get notaCredito => 'Nota Crédito';

  @override
  String notaCreditoVarEmitidaVar(String v0, String v1) {
    return 'Nota Crédito $v0 emitida ($v1).';
  }

  @override
  String get notaDebito => 'Nota Débito';

  @override
  String get notas => 'Notas';

  @override
  String get notasOpcional => 'Notas (Opcional)';

  @override
  String get notasDiagnosticoDetalle => 'Notas / Diagnóstico / Detalle';

  @override
  String get notasCreditoEmitidas => 'notas crédito emitidas';

  @override
  String get notasYConfirmacion => 'Notas y confirmación';

  @override
  String get notificacionesYAlertas => 'Notificaciones y alertas';

  @override
  String get notificarAlAprobarsePagosOnlineWompi =>
      'Notificar al aprobarse pagos online (Wompi / MP / Stripe / QR)';

  @override
  String get nuevaCategoria => 'Nueva Categoría';

  @override
  String get nuevaClavePersonal => 'nueva clave personal.';

  @override
  String get nuevaContrasena => 'Nueva contraseña';

  @override
  String get nuevaContrasenaOpcional => 'Nueva contraseña (opcional)';

  @override
  String get nuevaContrasenaPersonal => 'Nueva contraseña personal';

  @override
  String get nuevaContrasenaSegura => 'Nueva Contraseña Segura';

  @override
  String get nuevaContrasenaTemporalOpcional =>
      'Nueva contraseña temporal (opcional)';

  @override
  String get nuevaEtapa => 'Nueva Etapa';

  @override
  String get nuevaLista => 'Nueva Lista';

  @override
  String get nuevaMarca => 'Nueva Marca';

  @override
  String get nuevaResolucionRango => 'Nueva Resolución / Rango';

  @override
  String get nuevaSucursal => 'Nueva sucursal';

  @override
  String get nuevaSucursalOBodega => 'Nueva sucursal o bodega';

  @override
  String get nuevoCampo => 'Nuevo Campo';

  @override
  String get nuevoCliente => 'Nuevo Cliente';

  @override
  String get nuevoCorreo => 'Nuevo correo';

  @override
  String get nuevoCosto => 'Nuevo Costo (\$)';

  @override
  String get nuevoDocumento => 'Nuevo Documento';

  @override
  String get nuevoDocumentoComercial => 'Nuevo Documento Comercial';

  @override
  String get nuevoDueno => 'Nuevo Dueño';

  @override
  String get nuevoDuenoRegistradoConContrasenaTemporal =>
      'Nuevo dueño registrado con contraseña temporal genérica';

  @override
  String get nuevoEncargado => 'Nuevo Encargado';

  @override
  String get nuevoLinkQrDePago => 'Nuevo Link / QR de Pago';

  @override
  String get nuevoNegocio => 'Nuevo Negocio';

  @override
  String get nuevoPVenta => 'Nuevo P. Venta (\$)';

  @override
  String get nuevoPin48Digitos => 'Nuevo PIN (4-8 dígitos)';

  @override
  String get nuevoPinOpcional => 'Nuevo PIN (opcional)';

  @override
  String get nuevoProducto => 'Nuevo Producto';

  @override
  String get nuevoProveedor => 'Nuevo Proveedor';

  @override
  String get numeracionAtomicaSinSaltosNiDuplicados =>
      'Numeración atómica sin saltos ni duplicados bajo concurrencia (`SELECT ... FOR UPDATE`).';

  @override
  String get numero => 'Número';

  @override
  String get numeroTipo => 'Número / Tipo';

  @override
  String get oPegaUrlDirectaDeUna =>
      'O pega URL directa de una fotografía (opcional)...';

  @override
  String get oPegaUrlDirectaDelLogo => 'O pega URL directa del logo...';

  @override
  String get obligatorio => 'Obligatorio';

  @override
  String get ocultarAvisoTemporalmente => 'Ocultar aviso temporalmente';

  @override
  String get ocultarBotonFlotante => 'Ocultar botón flotante';

  @override
  String get ocultarCopilotoIa => 'Ocultar Copiloto IA';

  @override
  String get ocultarCostosDeCompraYMargenes =>
      'Ocultar costos de compra y márgenes a empleados';

  @override
  String get ocurrioUnInconvenienteVisual => 'Ocurrió un inconveniente visual';

  @override
  String get offlineListo => 'Offline listo';

  @override
  String get offlineFirst => 'Offline-First';

  @override
  String get olvidar => 'Olvidar';

  @override
  String get operaVentasInventarioClientesGastosCreditos =>
      'Opera ventas, inventario, clientes, gastos, créditos y dashboard.';

  @override
  String get operacion => 'Operación';

  @override
  String get operacionComercialYAnalitica => 'Operación comercial y analítica';

  @override
  String get operacionCompletada => 'Operación completada.';

  @override
  String get operacionGlobalYEntorno => 'Operación global y entorno';

  @override
  String get operandoConCatalogoLocalEnCache =>
      'Operando con catálogo local en caché. Puedes seguir vendiendo con normalidad.';

  @override
  String get ordenActual => 'Orden Actual';

  @override
  String get ordenDeServicio => 'Orden de Servicio';

  @override
  String get ordenes => 'Órdenes';

  @override
  String get origenIpDispositivo => 'Origen (IP / Dispositivo)';

  @override
  String get oscuro => 'Oscuro';

  @override
  String get otrosGastos => 'Otros Gastos';

  @override
  String get overridesPorSede => 'Overrides por Sede';

  @override
  String get pagado => 'Pagado';

  @override
  String get pagado2 => 'PAGADO';

  @override
  String get pagadoOriginal => 'PAGADO / ORIGINAL';

  @override
  String pagadoVar(String v0) {
    return 'Pagado: \$$v0';
  }

  @override
  String get pagarAhoraCon => 'Pagar ahora con';

  @override
  String get pagarEnLineaWompiPseNequi =>
      'Pagar en línea (Wompi / PSE / Nequi / Tarjeta)';

  @override
  String get pagarEnLineaAhoraWompiPse =>
      'Pagar en Línea Ahora (Wompi / PSE / Nequi)';

  @override
  String get pagarOnline => 'Pagar Online';

  @override
  String get pagina => 'Página';

  @override
  String get paginaAnterior => 'Página anterior';

  @override
  String get paginaSiguiente => 'Página siguiente';

  @override
  String get pago => 'Pago';

  @override
  String get pagoAProveedorCreaCompraAutomatica =>
      'Pago a proveedor (crea Compra automática)';

  @override
  String pagoConfirmadoCompraVarRegistradaAutomaticamente(String v0) {
    return 'Pago confirmado · Compra $v0 registrada automáticamente.';
  }

  @override
  String pagoConfirmadoVentaVarRegistradaAutomaticamente(String v0) {
    return 'Pago confirmado · Venta $v0 registrada automáticamente.';
  }

  @override
  String get pagoConfirmadoYConciliado => 'Pago confirmado y conciliado.';

  @override
  String get pagosEnLineaYPasarelasOmnicanales =>
      'Pagos en Línea y Pasarelas Omnicanales';

  @override
  String get pagosOnlineYLinksQr => 'Pagos Online y Links QR';

  @override
  String get pagosYComercio => 'Pagos y Comercio';

  @override
  String get pagosYDian => 'Pagos y DIAN';

  @override
  String get pagosYPasarelas => 'Pagos y Pasarelas';

  @override
  String get paisBase => 'País base';

  @override
  String get paisEImpuestos => 'País e Impuestos';

  @override
  String get paisMonedaEImpuestos => 'País, Moneda e Impuestos';

  @override
  String get paletaCompletaDelSistemaContrasteY =>
      'Paleta completa del sistema, contraste y tamaño de letra';

  @override
  String get paletasDeSistemaPredefinidas => 'Paletas de sistema predefinidas';

  @override
  String get paletasDelSistema => 'Paletas del Sistema';

  @override
  String get panelConColorCorporativo => 'Panel con color corporativo';

  @override
  String get panelPrincipalConMetricasFinancierasGraficos =>
      'Panel principal con métricas financieras, gráficos y alertas';

  @override
  String get paraContinuarRegistrandoVentasAnteInterrupciones =>
      'para continuar registrando ventas ante interrupciones temporales de internet en el local del cliente.';

  @override
  String get paraQueEsteDuenoVeaAl =>
      'Para que este dueño vea al Copiloto IA debe tener el módulo';

  @override
  String get paraTenerTuEnlace => 'para tener tu enlace';

  @override
  String get parametrizacion => 'Parametrización';

  @override
  String get parametrizacionGuardadaYAplicadaEnTodo =>
      'Parametrización guardada y aplicada en todo el sistema.';

  @override
  String get parametrizacionOperativa => 'Parametrización Operativa';

  @override
  String get parametrizacionOperativaDelSistema =>
      'Parametrización Operativa del Sistema';

  @override
  String get participacion2 => 'Participación';

  @override
  String get pasarela => 'Pasarela';

  @override
  String pasarelaVarGuardadaConCredencialesCifradas(String v0) {
    return 'Pasarela $v0 guardada con credenciales cifradas.';
  }

  @override
  String get pasarelaMetodo => 'Pasarela / Método';

  @override
  String get pasarelaEliminada => 'Pasarela eliminada';

  @override
  String get pasarelaOmnicanal => 'Pasarela omnicanal';

  @override
  String get pasarelas => 'Pasarelas';

  @override
  String get pasarelasActivas => 'Pasarelas Activas';

  @override
  String get pasarelasOmnicanalesYLinks => 'Pasarelas Omnicanales y Links';

  @override
  String get pasarelasYLinksDePagoOnline => 'Pasarelas y Links de Pago Online';

  @override
  String get pasarelasYPagosOnline => 'Pasarelas y Pagos Online';

  @override
  String get pasosDelProceso => 'Pasos del proceso';

  @override
  String get pcWindows => 'PC Windows';

  @override
  String get pcWindows2 => 'PC WINDOWS';

  @override
  String get pdfNoDisponible => 'PDF no disponible.';

  @override
  String get pedido => 'Pedido';

  @override
  String pedidoVar(String v0) {
    return 'Pedido ($v0)';
  }

  @override
  String get pedirPorWhatsapp => 'Pedir por WhatsApp';

  @override
  String get pegaAquiTuNuevaGroqApi =>
      'Pega aquí tu nueva GROQ API Key (ej. gsk_...)';

  @override
  String get penSolesPeruanos => 'PEN — Soles Peruanos';

  @override
  String get pendiente => 'Pendiente';

  @override
  String get pendienteApiKey => 'Pendiente API Key';

  @override
  String get pendienteApiKey2 => 'PENDIENTE API KEY';

  @override
  String get pendienteDeActivacion => 'Pendiente de activación';

  @override
  String pendienteParaProduccionVar(String v0) {
    return 'Pendiente para producción: $v0';
  }

  @override
  String get pendingBalance => 'Pending Balance';

  @override
  String perfilVarAplicado(String v0) {
    return 'Perfil \"$v0\" aplicado';
  }

  @override
  String get perfilesRapidosYPlantillasDeRol =>
      'Perfiles rápidos y plantillas de rol propias';

  @override
  String get perfilesRapidosYPlantillasPropias1 =>
      'Perfiles rápidos y plantillas propias (1 clic)';

  @override
  String get periodo => 'Período';

  @override
  String periodoDeGraciaActivoVarDias(String v0, String v1) {
    return 'Período de gracia activo ($v0 días restantes) para renovar $v1.';
  }

  @override
  String get periodo2 => 'Período:';

  @override
  String get periodo3 => 'Periodo...';

  @override
  String get permisos2 => 'Permisos';

  @override
  String get permisosEditar => 'Permisos / Editar';

  @override
  String permisosActualizadosSoloParaVar(String v0) {
    return 'Permisos actualizados solo para $v0.';
  }

  @override
  String get permisosDeMisEmpleadosEditable =>
      'Permisos de mis Empleados (Editable)';

  @override
  String get permisosParaEmpleados => 'Permisos para empleados';

  @override
  String get permisosParametrizados => 'Permisos parametrizados';

  @override
  String get permiteAnotarReferenciasDeDespachoVehiculo =>
      'Permite anotar referencias de despacho, vehículo o garantías en la factura.';

  @override
  String get permitirPagarOnlineWompiQr => 'Permitir pagar online (Wompi/QR)';

  @override
  String get permitirSuperarElTopeDeDescuento =>
      'Permitir superar el tope de descuento en POS con PIN de supervisor';

  @override
  String get permitirTodo => 'Permitir todo';

  @override
  String get permitirVentasConStockNegativo =>
      'Permitir ventas con stock negativo';

  @override
  String get personaDeContacto => 'Persona de Contacto';

  @override
  String get personalizaElTonoYTextoDe =>
      'Personaliza el tono y texto de tus mensajes enviados por WhatsApp y la firma de los correos de tu marca.';

  @override
  String get personalizaLaDistribucionEstiloFondoY =>
      'Personaliza la distribución, estilo, fondo y textos del Login que verán tus empleados y socios en tu portal.';

  @override
  String get personalizaLaIdentidadVisualHabilitaBloquea =>
      'Personaliza la identidad visual, habilita/bloquea módulos y define la matriz granular de permisos';

  @override
  String get personalizaLosPasosDeSeguimientoVisual =>
      'Personaliza los pasos de seguimiento visual que ven tus usuarios en Compras a Proveedores y Devoluciones.';

  @override
  String get personalizaTuExperienciaDeLecturaY =>
      'Personaliza tu experiencia de lectura y tema sin modificar el logo ni la identidad corporativa de';

  @override
  String get personalizacion => 'Personalización';

  @override
  String get personalizacionDeFormulariosExistentes =>
      'Personalización de Formularios Existentes';

  @override
  String get personalizacionExclusivaDeSede =>
      'Personalización Exclusiva de Sede:';

  @override
  String get personalizacionVisual => 'Personalización Visual';

  @override
  String get personalizarColumnasVisibles => 'Personalizar columnas visibles';

  @override
  String get personalizarEtapas => 'Personalizar Etapas';

  @override
  String get personalizarEtapasDelPipelineKanban =>
      'Personalizar Etapas del Pipeline Kanban';

  @override
  String get personalizarMiSistema => 'Personalizar mi sistema';

  @override
  String get pieDeFirmaParaCorreosElectronicos =>
      'Pie de firma para correos electrónicos';

  @override
  String get pieDePagina => 'Pie de página';

  @override
  String get pin6Digitos => 'PIN (6 dígitos)';

  @override
  String get pinDe5Digitos => 'PIN de 5 dígitos';

  @override
  String get pinDeAprobacionGuardadoDeForma =>
      'PIN de aprobación guardado de forma cifrada.';

  @override
  String get pinDeSupervisorInvalido => 'PIN de supervisor inválido.';

  @override
  String get pinDeSupervisorParaAutorizar => 'PIN de supervisor para autorizar';

  @override
  String get pinDelSupervisorDueno => 'PIN del Supervisor / Dueño';

  @override
  String get pinSupervisor48Digitos => 'PIN Supervisor (4–8 dígitos)';

  @override
  String get pipelineKanbanDeCotizacionesOrdenesDe =>
      'Pipeline Kanban de cotizaciones, órdenes de servicio, remisiones y garantías con conversión 1 clic a POS';

  @override
  String get placaOrdenDeTrabajo => 'Placa / Orden de trabajo';

  @override
  String get placaVehiculo => 'Placa vehículo';

  @override
  String planIaVar(String v0) {
    return 'Plan IA: $v0';
  }

  @override
  String get planSaasGestionadoEnLaNube =>
      'Plan SaaS gestionado en la nube con respaldos diarios y actualizaciones continuas.';

  @override
  String get planesActivos => 'planes activos';

  @override
  String get planesSaas => 'Planes SaaS';

  @override
  String get planesSaasReutilizables => 'Planes SaaS Reutilizables';

  @override
  String get planesYLicencias => 'Planes y Licencias';

  @override
  String plantillaVarCargadaRecuerdaGuardarLos(String v0) {
    return 'Plantilla \"$v0\" cargada. Recuerda guardar los cambios.';
  }

  @override
  String plantillaVarEliminada(String v0) {
    return 'Plantilla \"$v0\" eliminada';
  }

  @override
  String plantillaVarGuardada(String v0) {
    return 'Plantilla \"$v0\" guardada';
  }

  @override
  String plantillaDeCamposVarCargadaRecuerda(String v0) {
    return 'Plantilla de campos \"$v0\" cargada. Recuerda guardar.';
  }

  @override
  String get plantillaDeComprobantePosYPdf =>
      'Plantilla de Comprobante POS y PDF';

  @override
  String get plantillaDeRolCreada => 'Plantilla de rol creada.';

  @override
  String get plantillaEliminada => 'Plantilla eliminada.';

  @override
  String get plantillaExcelDescargada => 'Plantilla Excel descargada.';

  @override
  String get plantillaPersonalizada => 'Plantilla personalizada';

  @override
  String get plantillaPersonalizadaDelDueno =>
      'Plantilla personalizada del dueño';

  @override
  String get plantillaRapidaPorIndustria => 'Plantilla rápida por industria';

  @override
  String get plantillaVisualDelCatalogoPublico =>
      'Plantilla visual del Catálogo Público';

  @override
  String get plantillasDeMensajesWhatsappYCorreos =>
      'Plantillas de Mensajes (WhatsApp y Correos White-Label)';

  @override
  String get plantillasDeRoles => 'Plantillas de Roles';

  @override
  String get plantillasDeRolesDeEquipo => 'Plantillas de Roles de Equipo';

  @override
  String get plataformaSaas => 'Plataforma SaaS';

  @override
  String get plusJakarta => 'Plus Jakarta';

  @override
  String get politicaBaseGlobalDeEmpleados =>
      'Política Base / Global de Empleados';

  @override
  String get politicaDeDatosLey1581 => 'Política de Datos (Ley 1581)';

  @override
  String get politicaDeGarantiaDevolucion =>
      'Política de garantía / devolución';

  @override
  String get politicaDePermisosYControlOperativo =>
      'Política de permisos y control operativo guardada correctamente.';

  @override
  String get politicaDePrivacidadYTratamientoDe =>
      'Política de Privacidad y Tratamiento de Datos Personales';

  @override
  String get politicaDeTratamientoDeDatosPersonales =>
      'Política de Tratamiento de Datos Personales (Ley 1581 de 2012)';

  @override
  String politicaGuardadaYAplicadaAVar(String v0) {
    return 'Política guardada y aplicada a $v0 empleado(s).';
  }

  @override
  String get porCada => 'Por cada (\$)';

  @override
  String get porFavorDefineElPrecioSugerido =>
      'Por favor define el precio sugerido de venta';

  @override
  String get porFavorIngresaElNombreDel =>
      'Por favor ingresa el nombre del producto';

  @override
  String get porFavorSeleccionaUnaCategoria =>
      'Por favor selecciona una categoría';

  @override
  String get porFavorSeleccionaUnaMarca => 'Por favor selecciona una marca';

  @override
  String get porPagar => 'Por Pagar';

  @override
  String get porSeguridadEnTuPrimerIngreso =>
      'Por seguridad, en tu primer ingreso debes reemplazar la contraseña temporal por una clave personal única.';

  @override
  String get porValorDe => 'por valor de';

  @override
  String get portableExe => 'Portable .exe';

  @override
  String get portalB2bNoHabilitado => 'Portal B2B no habilitado';

  @override
  String get portalDeAutogestionParaClientesFrecuentes =>
      'Portal de autogestión para clientes frecuentes: facturas, XML DIAN, puntos, órdenes y pago de saldos';

  @override
  String get portalDeClientesB2bMiCuenta =>
      'Portal de Clientes B2B (/mi-cuenta)';

  @override
  String get portalDeClientesB2bFacturasXml =>
      'Portal de Clientes B2B (Facturas, XML DIAN, Puntos, Órdenes y Pagos)';

  @override
  String get portalLogout => 'Cerrar sesión';

  @override
  String get portalRequestPin => 'Enviar código de acceso';

  @override
  String get portalSubtitle =>
      'Consulta tus facturas, XML DIAN, puntos acumulados, estado de órdenes y paga tus saldos en línea.';

  @override
  String get portalTitle => 'Portal de Clientes B2B';

  @override
  String get portalVerifyPin => 'Ingresar a mi cuenta';

  @override
  String get precio => 'Precio';

  @override
  String get precioBaseEjemplo => 'Precio base ejemplo';

  @override
  String get precioDeVenta => 'Precio de Venta';

  @override
  String get precioEspecialDelCombo => 'Precio especial del Combo (\$)';

  @override
  String get precioSugeridoDeVenta => 'Precio Sugerido de Venta (\$)';

  @override
  String get preciosFijosPorListaOpcional =>
      'Precios fijos por Lista (Opcional)';

  @override
  String get preciosYStock => 'Precios y Stock';

  @override
  String get precision => 'Precisión';

  @override
  String get precision10px => 'Precisión (10px)';

  @override
  String get predet => 'Predet.';

  @override
  String get predeterminada => 'Predeterminada';

  @override
  String get preferenciasPersonalesRestauradas =>
      'Preferencias personales restauradas';

  @override
  String get preferenciasRestauradasALaConfiguracionDe =>
      'Preferencias restauradas a la configuración de la empresa';

  @override
  String get preferenciasVisualesYAccesibilidadPersonal =>
      'Preferencias Visuales y Accesibilidad Personal';

  @override
  String get prefijo2 => 'Prefijo';

  @override
  String get prefijoDelPrecioOpcional => 'Prefijo del precio (opcional)';

  @override
  String get preguntaSobreTusNegociosOInventario =>
      'Pregunta sobre tus negocios o inventario...';

  @override
  String get preguntame => 'Pregúntame';

  @override
  String prepararVarParaModoOfflineVar(String v0, String v1) {
    return 'Preparar \"$v0\" para modo Offline ($v1 en caché)';
  }

  @override
  String presetVar(String v0) {
    return 'Preset $v0';
  }

  @override
  String get presetDeClientesCargadoRecuerdaGuardar =>
      'Preset de clientes cargado. Recuerda guardar.';

  @override
  String get presetDeVentasCargadoRecuerdaGuardar =>
      'Preset de ventas cargado. Recuerda guardar.';

  @override
  String get presetOrdenDeServicio => 'Preset Orden de Servicio';

  @override
  String get presetTallerRepuestos => 'Preset Taller / Repuestos';

  @override
  String get primerNegocioInicialOpcional =>
      'Primer negocio inicial (opcional)';

  @override
  String get primeraSedeDelDuenoAutomatico =>
      'Primera sede del dueño (automático)';

  @override
  String get principal => 'Principal';

  @override
  String get principioActivo => 'Principio activo';

  @override
  String get probando => 'Probando...';

  @override
  String get probar => 'Probar';

  @override
  String get probarConexion => 'Probar conexión';

  @override
  String get probarConexionSmtp => 'Probar conexión SMTP';

  @override
  String get procesandoVenta => 'Procesando venta...';

  @override
  String get procesando => 'Procesando...';

  @override
  String get procesarDevolucionSeleccionada =>
      'Procesar Devolución Seleccionada';

  @override
  String get produccionReal => 'Producción (Real)';

  @override
  String get produccionReal2 => 'Producción Real';

  @override
  String get producto => 'Producto';

  @override
  String get productoActualizadoExitosamente =>
      'Producto actualizado exitosamente';

  @override
  String get productoCreadoExitosamente => 'Producto creado exitosamente';

  @override
  String get productoDeEjemplo => 'Producto de ejemplo';

  @override
  String get productoDelCatalogoOpcional => 'Producto del catálogo (opcional)';

  @override
  String get productoEliminado => 'Producto eliminado';

  @override
  String get productoOLoteAgotado => 'Producto o lote agotado';

  @override
  String get productoSkuOCodigo => 'Producto, SKU o código...';

  @override
  String get productos => 'Productos';

  @override
  String get productosInventario => 'Productos / Inventario';

  @override
  String get productosAgrupados => 'productos agrupados';

  @override
  String get productosDeLaFactura => 'Productos de la factura';

  @override
  String get productosDisponibles => 'Productos disponibles';

  @override
  String get productosMultiInventario => 'Productos multi-inventario';

  @override
  String get productosOServicios => 'Productos o servicios';

  @override
  String get productosPorDebajoDelMinimo => 'Productos por debajo del mínimo';

  @override
  String get programaDePuntosDeFidelizacion =>
      'Programa de Puntos de Fidelización';

  @override
  String get promedio => 'Promedio';

  @override
  String get promo10 => 'PROMO10';

  @override
  String get propietario => 'Propietario';

  @override
  String propietarioVar(String v0) {
    return 'Propietario · $v0';
  }

  @override
  String get proteccionTls13Ley1581 => 'Protección TLS 1.3 · Ley 1581';

  @override
  String get protegeTuCajaExigiendoPinDe =>
      'Protege tu caja exigiendo PIN de supervisor cuando un gasto, descuento o devolución supere tus umbrales.';

  @override
  String get proveedor => 'Proveedor';

  @override
  String get proveedorContacto => 'Proveedor / Contacto';

  @override
  String get proveedorActualizado => 'Proveedor actualizado';

  @override
  String get proveedorEliminado => 'Proveedor eliminado';

  @override
  String get proveedorRegistrado => 'Proveedor registrado';

  @override
  String get proveedores => 'Proveedores';

  @override
  String get proveedoresEnSede => 'proveedores en sede';

  @override
  String proximaRenovacionVarvar(String v0, String v1) {
    return 'Próxima renovación: $v0$v1.';
  }

  @override
  String get pruebaTrial => 'Prueba (Trial)';

  @override
  String get prvAppUsr => 'prv_... / APP_USR-...';

  @override
  String get pubTestPk => 'pub_test_... / pk_...';

  @override
  String get publicKey => 'Public Key';

  @override
  String get puenteContableSiigoAlegraWorldOffice =>
      'Puente Contable (Siigo / Alegra / World Office)';

  @override
  String get puenteContableYExportacion => 'Puente Contable y Exportación';

  @override
  String get puenteContableYExportacionParaContadores =>
      'Puente Contable y Exportación para Contadores';

  @override
  String get puerto465Ssl587Tls => 'Puerto (465 SSL / 587 TLS)';

  @override
  String get puntoDeVenta => 'Punto de Venta';

  @override
  String get puntoDeVentaPos => 'Punto de Venta (POS)';

  @override
  String get puntoDeVentaVentas => 'Punto de Venta (Ventas)';

  @override
  String get puntoDeVentaYFacturacion => 'Punto de Venta y Facturación';

  @override
  String get puntosAcumulados => 'Puntos acumulados';

  @override
  String get puntosGanados => 'Puntos ganados';

  @override
  String get pwaWhiteLabelActiva => 'PWA White-Label Activa';

  @override
  String get qrDirectoBreB => 'QR Directo / Bre-B';

  @override
  String get qrDirectoBreBTransferencia => 'QR Directo / Bre-B / Transferencia';

  @override
  String get quitar => 'Quitar';

  @override
  String get quitarArchivo => 'Quitar archivo';

  @override
  String get quitarArticulo => 'Quitar artículo';

  @override
  String get quitarCanje => 'Quitar canje';

  @override
  String get quitarDeFavoritosPos => 'Quitar de favoritos POS';

  @override
  String get quitarPin => 'Quitar PIN';

  @override
  String get quitarTodos => 'Quitar todos';

  @override
  String get radioDeCoberturaKm => 'Radio de cobertura (km)';

  @override
  String get radioKm => 'Radio km';

  @override
  String get rangoPersonalizado => 'Rango personalizado...';

  @override
  String get rapido => 'Rápido';

  @override
  String get razonSocialLegal => 'Razón Social Legal';

  @override
  String get recalcular => 'Recalcular';

  @override
  String get recargarAplicacion => 'Recargar aplicación';

  @override
  String get recibida => 'Recibida';

  @override
  String get recibidoEnBodega => 'Recibido en Bodega';

  @override
  String get reciente => 'reciente';

  @override
  String get reconectando => 'Reconectando...';

  @override
  String get reconectar => 'Reconectar';

  @override
  String get recordatorioDeCartera => 'Recordatorio de cartera';

  @override
  String get recto4px => 'Recto (4px)';

  @override
  String get rectoIndustrial4px => 'Recto Industrial (4px)';

  @override
  String get rectos => 'Rectos';

  @override
  String get recuerdaQueMiMargenMinimoObjetivo =>
      'Recuerda que mi margen mínimo objetivo es 25%';

  @override
  String get recuperaElAccesoATu => 'Recupera el acceso a tu';

  @override
  String get recuperacionSegura => 'Recuperación Segura';

  @override
  String get recuperarContrasena => 'Recuperar contraseña';

  @override
  String get recurso => 'Recurso';

  @override
  String get recursoModulo => 'Recurso / Módulo';

  @override
  String get redesSocialesWhatsappEnPieDe =>
      'Redes sociales / WhatsApp en pie de recibo';

  @override
  String get redirigiendoATuPortal => 'Redirigiendo a tu portal...';

  @override
  String get reducirTransparencia => 'Reducir Transparencia';

  @override
  String get reducirTransparenciaLiquidGlass =>
      'Reducir transparencia (Liquid Glass)';

  @override
  String get reembolsada => 'Reembolsada';

  @override
  String get reembolsada2 => 'REEMBOLSADA';

  @override
  String get ref => 'ref ·';

  @override
  String get referencia => 'Referencia';

  @override
  String get referenciaTx => 'Referencia TX';

  @override
  String get referencias => 'Referencias';

  @override
  String get referencias2 => 'referencias ·';

  @override
  String get referenciasUnd => 'Referencias / Und.';

  @override
  String get refuerzaContrasteYBordesParaLectura =>
      'Refuerza contraste y bordes para lectura de alta precisión.';

  @override
  String get regimenGeneralDeProteccionDeDatos =>
      'Régimen General de Protección de Datos Personales · República de Colombia';

  @override
  String get registraComprasAProveedoresEgresosOperativos =>
      'Registra compras a proveedores, egresos operativos, sesiones de caja y cuentas por cobrar/pagar.';

  @override
  String get registraNuevosClientesAdministradoresDesdeLa =>
      'Registra nuevos clientes administradores desde la Consola SuperAdmin.';

  @override
  String get registraUnClienteParaFacturacion =>
      'Registra un cliente para facturación';

  @override
  String get registraUnProveedorParaTusCompras =>
      'Registra un proveedor para tus compras y créditos';

  @override
  String get registraUnaCategoriaEnUnoO =>
      'Registra una categoría en uno o varios negocios';

  @override
  String get registraUnaEntradaDeInventarioY =>
      'Registra una entrada de inventario y actualiza costos o precio de venta';

  @override
  String get registraUnaMarcaEnUnoO =>
      'Registra una marca en uno o varios negocios';

  @override
  String get registraUnaVentaEnElPos =>
      'Registra una venta en el POS para emitir su factura electrónica.';

  @override
  String get registrado => 'registrado';

  @override
  String get registradosEnSede => 'Registrados en sede';

  @override
  String get registrando => 'Registrando...';

  @override
  String get registrarAbono => 'Registrar Abono';

  @override
  String get registrarDueno => 'Registrar Dueño';

  @override
  String get registrarGasto => 'Registrar Gasto';

  @override
  String get registrarGastoCreditoConProveedor =>
      'Registrar Gasto/Crédito con Proveedor';

  @override
  String get registrarNuevoDueno => 'Registrar Nuevo Dueño';

  @override
  String get registrarNuevoDuenoTenant => 'Registrar Nuevo Dueño (Tenant)';

  @override
  String get registrarNuevoProducto => 'Registrar Nuevo Producto';

  @override
  String get registro => 'registro';

  @override
  String get registroDeCreditoEliminadoExitosamente =>
      'Registro de crédito eliminado exitosamente';

  @override
  String get registroDeGastosGeneralesSesionesDe =>
      'Registro de gastos generales, sesiones de caja y compras';

  @override
  String get registroDeVentas => 'Registro de Ventas';

  @override
  String get registroInvima => 'Registro INVIMA';

  @override
  String get registros => 'registros';

  @override
  String get registros2 => 'Registros';

  @override
  String get reglasAutomaticasOperativas => 'Reglas Automáticas Operativas';

  @override
  String get reglasDeAprobacionYControlPor =>
      'Reglas de Aprobación y Control por PIN';

  @override
  String get reglasDeNotificacionesEnTiempoReal =>
      'Reglas de Notificaciones en Tiempo Real';

  @override
  String get reglasDeSeguridadYControlOperativo =>
      'Reglas de Seguridad y Control Operativo para Empleados';

  @override
  String get reglasDeStockYPrecios => 'Reglas de Stock y Precios';

  @override
  String reglasEvaluadasVarAlertaSGenerada(String v0) {
    return 'Reglas evaluadas: $v0 alerta(s) generada(s).';
  }

  @override
  String get reglasFiscalesListas => 'Reglas fiscales listas';

  @override
  String reglasIndependientesGuardadasParaVar(String v0) {
    return 'Reglas independientes guardadas para $v0.';
  }

  @override
  String get reglasMargenesYHabitosQueEl =>
      'Reglas, márgenes y hábitos que el copiloto recuerda entre sesiones.';

  @override
  String get reintentar => 'Reintentar';

  @override
  String reintentoProcesadoVarVar(String v0, String v1) {
    return 'Reintento procesado: $v0 ($v1).';
  }

  @override
  String get remision => 'Remisión';

  @override
  String get remisiones => 'Remisiones';

  @override
  String get remota => 'remota';

  @override
  String get renovar => 'Renovar';

  @override
  String get renovarAhora => 'Renovar ahora';

  @override
  String get renovarModulosAddOn => 'Renovar Módulos Add-on';

  @override
  String get renovarSuscripcion360partes => 'Renovar Suscripción 360PARTES';

  @override
  String get repiteTuNuevaContrasena => 'Repite tu nueva contraseña';

  @override
  String get reporteBiGuardadoEnTuBiblioteca =>
      'Reporte BI guardado en tu biblioteca.';

  @override
  String get reporteConsolidadoMultiNegocioConExportacion =>
      'Reporte consolidado multi-negocio con exportación Excel/PDF';

  @override
  String get reporteEliminado => 'Reporte eliminado';

  @override
  String get reportes => 'Reportes';

  @override
  String get reportesGlobales => 'Reportes globales';

  @override
  String repuestosADevolverVarUnidades(String v0) {
    return 'Repuestos a devolver ($v0 unidades)';
  }

  @override
  String repuestosARestaurarVarUn(String v0) {
    return 'Repuestos a restaurar ($v0 un.)';
  }

  @override
  String get repuestosAutomotricesMotos => 'Repuestos Automotrices / Motos';

  @override
  String get requeridoParaFirmaXadesBesEn =>
      'Requerido para firma XAdES-BES en';

  @override
  String get resolucionFiscalCreada => 'Resolución fiscal creada.';

  @override
  String resolucionVarRangoVarVarActual(
    String v0,
    String v1,
    String v2,
    String v3,
  ) {
    return 'Resolución: $v0 · Rango $v1 – $v2 (Actual: $v3)';
  }

  @override
  String get resolucionesActivas => 'Resoluciones Activas';

  @override
  String resolucionesActivasVar(String v0) {
    return 'Resoluciones Activas ($v0)';
  }

  @override
  String get resolucionesYRangos => 'Resoluciones y Rangos';

  @override
  String get respaldoDeBaseDeDatos => 'Respaldo de Base de Datos';

  @override
  String get respaldosAutomaticosDiariosDeBaseDe =>
      'respaldos automáticos diarios de base de datos con retención de 30 días';

  @override
  String get respetarPrecioMinimoDeVentaConfigurado =>
      'Respetar precio mínimo de venta configurado por producto';

  @override
  String get restaPorPagar => 'Resta por pagar';

  @override
  String restaVar(String v0) {
    return 'Resta: \$$v0';
  }

  @override
  String get restablecer => 'Restablecer';

  @override
  String get restablecerContrasena => 'Restablecer contraseña';

  @override
  String get restablecerFiltros => 'Restablecer filtros';

  @override
  String get restablecerMenu => 'Restablecer menú';

  @override
  String get restablecimiento => 'Restablecimiento';

  @override
  String get restaurar => 'Restaurar';

  @override
  String get restaurarBase => 'Restaurar base';

  @override
  String get restaurarValoresDeEmpresa => 'Restaurar valores de empresa';

  @override
  String get restringirAccesoPorHorarioLaboral =>
      'Restringir acceso por horario laboral';

  @override
  String get resumenDe => 'Resumen de';

  @override
  String resumenDeVar(String v0) {
    return 'Resumen de $v0';
  }

  @override
  String get resumenDeIvaUtilidadYExportacion =>
      'Resumen de IVA/utilidad y exportación de libros contables en Excel/CSV compatibles con software contable';

  @override
  String get resumenDeProductos => 'Resumen de Productos (';

  @override
  String get resumenDelDocumento => 'Resumen del documento';

  @override
  String get resumenFinancieroKpis => 'Resumen Financiero (KPIs)';

  @override
  String get resumenTributarioDeVentasIvaCompras =>
      'Resumen tributario de ventas, IVA, compras y gastos listo para importar en Siigo, Alegra o World Office.';

  @override
  String get resumenYPlan => 'Resumen y Plan';

  @override
  String get reversaParcialOTotalDeVentas =>
      'Reversa parcial o total de ventas con retorno automático al inventario y trazabilidad.';

  @override
  String get reversaVentasYRestauraStock => 'Reversa ventas y restaura stock';

  @override
  String get reversionParcialOTotalDeVentas =>
      'Reversión parcial o total de ventas con retorno al stock';

  @override
  String get revisaElDetalleYCierralasSi =>
      'Revisa el detalle y ciérralas si no las reconoces';

  @override
  String get revisarEstado => 'Revisar Estado';

  @override
  String get revocar => 'Revocar';

  @override
  String get riesgoAlto => 'Riesgo alto';

  @override
  String get riesgoBajo => 'Riesgo bajo';

  @override
  String get riesgoMedio => 'Riesgo medio';

  @override
  String get rojoAutomotriz => 'Rojo Automotriz';

  @override
  String get ropaCalzadoYModa => 'Ropa, Calzado y Moda';

  @override
  String get sabado => 'Sábado';

  @override
  String get saldoPendiente => 'Saldo pendiente';

  @override
  String get sandboxPruebas => 'Sandbox (Pruebas)';

  @override
  String get seActualizaSolaSinReinstalarArchivos =>
      'Se actualiza sola sin reinstalar archivos.';

  @override
  String seCerraronVarSesionesRemotas(String v0) {
    return 'Se cerraron $v0 sesiones remotas.';
  }

  @override
  String get seEliminaraElCreditoDe => 'Se eliminará el crédito de';

  @override
  String get seEliminaraElGasto => 'Se eliminará el gasto';

  @override
  String get seHaEnviadoUnPinDe =>
      'Se ha enviado un PIN de 6 dígitos a tu correo';

  @override
  String get seReembolsaranLosProductosIndicadosY =>
      'Se reembolsarán los productos indicados y sus unidades reingresarán automáticamente al inventario.';

  @override
  String get secretKeyAccessToken => 'Secret Key / Access Token';

  @override
  String get secretoDeFirmaHmacX360partes =>
      'Secreto de firma HMAC (`X-360Partes-Signature`):';

  @override
  String get sede => 'sede';

  @override
  String get sede2 => 'Sede';

  @override
  String get sedeNegocio => 'Sede / Negocio';

  @override
  String get sedeActiva => 'Sede activa';

  @override
  String get sedeDelInventarioAMostrar => 'Sede del inventario a mostrar';

  @override
  String sedeVar(String v0) {
    return 'Sede: $v0';
  }

  @override
  String get sedeSGeolocalizadasDe => 'sede(s) geolocalizadas de';

  @override
  String get sedes => 'sedes';

  @override
  String get sedes2 => 'Sedes';

  @override
  String get sedesDelCliente => 'Sedes del cliente';

  @override
  String get sedesEnPlataforma => 'Sedes en plataforma';

  @override
  String get seguridadDeLaCuenta => 'Seguridad de la Cuenta';

  @override
  String get seguridadYAcceso => 'Seguridad y Acceso';

  @override
  String get seleccionaAlMenosUnNegocioO =>
      'Selecciona al menos un negocio o marca \"Todos mis negocios\"';

  @override
  String seleccionaElVarQueDeseasOperar(String v0) {
    return 'Selecciona el $v0 que deseas operar o gestiona tu entorno global.';
  }

  @override
  String get seleccionaElArchivoP12PfxE =>
      'Selecciona el archivo .p12/.pfx e ingresa su contraseña.';

  @override
  String get seleccionaLaVentaYLosRepuestos =>
      'Selecciona la venta y los repuestos a devolver al inventario';

  @override
  String get seleccionaProductoComponente =>
      'Selecciona producto componente...';

  @override
  String get seleccionaProductoDelInventario =>
      'Selecciona producto del inventario...';

  @override
  String get seleccionaSede => 'Selecciona sede';

  @override
  String get seleccionaUnaSedeActivaParaConfigurar =>
      'Selecciona una sede activa para configurar sobrescrituras independientes.';

  @override
  String get seleccionaUnaSedeActivaParaVer =>
      'Selecciona una sede activa para ver el cierre diario en vivo.';

  @override
  String get seleccionar => 'Seleccionar →';

  @override
  String get seleccionarCategoria => 'Seleccionar categoría...';

  @override
  String get seleccionarCertificado => 'Seleccionar certificado';

  @override
  String get seleccionarLote => 'Seleccionar Lote';

  @override
  String get seleccionarMarca => 'Seleccionar marca...';

  @override
  String get seleccionar2 => 'Seleccionar...';

  @override
  String get seleccioneProveedor => 'Seleccione proveedor...';

  @override
  String get seleccioneUnProveedor => 'Seleccione un proveedor';

  @override
  String get selectorOperativo => 'Selector operativo';

  @override
  String get serialImei => 'Serial / IMEI';

  @override
  String get serviciosLuzAguaInternet => 'Servicios (Luz, Agua, Internet)';

  @override
  String get servidorHostSmtp => 'Servidor Host SMTP';

  @override
  String get sesionCuentaAuth => 'Sesión / Cuenta (Auth)';

  @override
  String get sesionActual => 'Sesión actual';

  @override
  String get sesionCerradaRemotamente => 'Sesión cerrada remotamente.';

  @override
  String get sesionFinalizada => 'Sesión finalizada';

  @override
  String get sesionIniciadaCorrectamente => 'Sesión iniciada correctamente';

  @override
  String get sesionReiniciadaSigoRecordandoTusReglas =>
      'Sesión reiniciada. Sigo recordando tus reglas de negocio. ¿Qué analizamos?';

  @override
  String get sesionesActivas => 'Sesiones activas';

  @override
  String get sesionesDeRiesgoAlto => 'Sesiones de riesgo alto';

  @override
  String get sesionesEHistorialDeTodaLa =>
      'Sesiones e historial de toda la plataforma';

  @override
  String get sesionesYDispositivos => 'Sesiones y Dispositivos';

  @override
  String get sesionesDispositivosEHistorial =>
      'Sesiones, dispositivos e historial';

  @override
  String get settingsCatChannels => 'Canales y Automatización';

  @override
  String get settingsCatCompany => 'Empresa y Sedes';

  @override
  String get settingsCatSales => 'Ventas, Precios y Documentos';

  @override
  String get settingsCatSecurity => 'Seguridad e Integraciones';

  @override
  String get settingsSave => 'Guardar Cambios';

  @override
  String get settingsSaving => 'Guardando...';

  @override
  String get settingsSearchPlaceholder =>
      'Buscar ajuste (IVA, ticket, SMTP, cupón...)';

  @override
  String get setupExe => 'Setup .exe';

  @override
  String get siDejasUnCampoVacioSe =>
      'Si dejas un campo vacío, se calcula automáticamente con el % de descuento de la lista.';

  @override
  String get siEliminar => 'Sí, Eliminar';

  @override
  String get siEliminarVenta => 'Sí, Eliminar Venta';

  @override
  String get siempreAlDia => 'Siempre al día';

  @override
  String get siempreClaro => 'Siempre Claro';

  @override
  String get siempreOscuro => 'Siempre Oscuro';

  @override
  String get siguiente => 'Siguiente';

  @override
  String get siguientePaso => 'Siguiente paso';

  @override
  String get siguiente2 => 'Siguiente:';

  @override
  String get simbolo => 'Símbolo';

  @override
  String sinAjustesParaVar(String v0) {
    return 'Sin ajustes para «$v0»';
  }

  @override
  String get sinCategoria => 'Sin categoría';

  @override
  String get sinCoincidencias => 'Sin coincidencias';

  @override
  String get sinConexionAInternetLasVentas =>
      'Sin conexión a internet. Las ventas se guardarán en tu dispositivo.';

  @override
  String get sinConexionAunPuedesSeguirOperando =>
      'Sin conexión aún. Puedes seguir operando en modo local offline.';

  @override
  String get sinConfigurar => 'Sin configurar';

  @override
  String get sinCreditosProximosAVencer => 'Sin créditos próximos a vencer.';

  @override
  String get sinDatosParaEsteCriterio => 'Sin datos para este criterio.';

  @override
  String get sinDescripcion => 'Sin descripción';

  @override
  String get sinDocumentosAqui => 'Sin documentos aquí';

  @override
  String get sinEventosRecientesRegistrados =>
      'Sin eventos recientes registrados.';

  @override
  String get sinFacturasRegistradas => 'Sin facturas registradas.';

  @override
  String get sinFecha => 'Sin fecha';

  @override
  String get sinImagen => 'Sin imagen';

  @override
  String get sinInternetPosOperandoEnModo =>
      'Sin internet: POS operando en modo Offline. Tus ventas se guardarán localmente.';

  @override
  String get sinMarca => 'Sin marca';

  @override
  String get sinMovimientosRecientesEnEstaSede =>
      'Sin movimientos recientes en esta sede.';

  @override
  String get sinMovimientosRecientes => 'Sin movimientos recientes.';

  @override
  String get sinNegociosRegistradosAun => 'Sin negocios registrados aún';

  @override
  String get sinSedeActiva => 'Sin sede activa';

  @override
  String get sinStock => 'Sin stock';

  @override
  String get sinVentasRegistradasEnElPeriodo =>
      'Sin ventas registradas en el periodo.';

  @override
  String get sincronizadas => 'sincronizadas';

  @override
  String get sincronizadoEntreWebAppEscritorioWindows =>
      'Sincronizado entre Web, App Escritorio Windows y Android';

  @override
  String sincronizadosVarRangosDeNumeracionDesde(String v0) {
    return 'Sincronizados $v0 rangos de numeración desde Factus.';
  }

  @override
  String sincronizadosVarRangosFactusEnVar(String v0, String v1) {
    return 'Sincronizados $v0 rangos Factus en $v1 sedes.';
  }

  @override
  String get sincronizandoIndicadores => 'Sincronizando indicadores...';

  @override
  String get sincronizandoPendientes => 'Sincronizando pendientes';

  @override
  String get sincronizandoTuSesion => 'Sincronizando tu sesión...';

  @override
  String get sincronizando => 'Sincronizando...';

  @override
  String sincronizarVar(String v0) {
    return 'Sincronizar ($v0)';
  }

  @override
  String get sincronizarAhora => 'Sincronizar ahora';

  @override
  String sincronizarCopiaLocalParaModoOffline(String v0) {
    return 'Sincronizar copia local para modo Offline ($v0 en caché)';
  }

  @override
  String sincronizarRangosVarSedes(String v0) {
    return 'Sincronizar Rangos ($v0 sedes)';
  }

  @override
  String get sincronizarRangosFactus => 'Sincronizar Rangos Factus';

  @override
  String get sistema => 'Sistema';

  @override
  String get sistemaManual => 'Sistema / Manual';

  @override
  String get sistemaEIa => 'Sistema e IA';

  @override
  String get skuCodigo => 'SKU / Código';

  @override
  String get sku0001 => 'SKU-0001';

  @override
  String get sku001 => 'SKU-001';

  @override
  String skuVar(String v0) {
    return 'SKU: $v0';
  }

  @override
  String get slugWhiteLabel => 'Slug White-Label';

  @override
  String get slugWhiteLabelLoginPropio => 'Slug White-Label (Login propio)';

  @override
  String get smtpGmailComSmtpZohoCom => 'smtp.gmail.com / smtp.zoho.com';

  @override
  String get sobrescribirImpuestoParaEstaSede =>
      'Sobrescribir impuesto para esta sede';

  @override
  String get sobrescribirTextosYColorDeRecibo =>
      'Sobrescribir textos y color de recibo en esta sede';

  @override
  String get softwareIdDian => 'Software ID (DIAN)';

  @override
  String get softwarePin => 'Software PIN';

  @override
  String get solido => 'Sólido';

  @override
  String get soloCatalogoStock => 'Solo Catálogo / Stock';

  @override
  String get soloConsulta2 => 'Solo consulta';

  @override
  String get soloConsultaDeStock => 'Solo Consulta de Stock';

  @override
  String get soloLectura => 'Solo lectura';

  @override
  String get soloTablaCruzada => 'Solo Tabla Cruzada';

  @override
  String get soporteYAdministracionComercialAlfredojoseperezmeza124Gmail =>
      'Soporte y administración comercial: alfredojoseperezmeza124@gmail.com · +57 310 369 0094';

  @override
  String get staff => 'Staff';

  @override
  String get stock3 => 'Stock';

  @override
  String get stockActualizado => 'Stock actualizado';

  @override
  String get stockBajo => 'Stock bajo';

  @override
  String get stockCritico => 'Stock Crítico';

  @override
  String get stockCritico2 => 'Stock crítico (';

  @override
  String stockCriticoVar(String v0) {
    return 'Stock crítico ($v0)';
  }

  @override
  String get stockDisponible => 'Stock Disponible';

  @override
  String get stockInicial => 'Stock Inicial';

  @override
  String get stockMaximoAlcanzadoParaEsteLote =>
      'Stock máximo alcanzado para este lote';

  @override
  String get stockTotal => 'Stock Total';

  @override
  String get stockUnidades => 'Stock Unidades';

  @override
  String get stockYLotesEnVivo => 'Stock y lotes en vivo';

  @override
  String get stripeGlobalTarjetasApplePay =>
      'Stripe (Global · Tarjetas / Apple Pay)';

  @override
  String get suave => 'Suave';

  @override
  String get suave16px => 'Suave (16px)';

  @override
  String get suaves => 'Suaves';

  @override
  String subdominioCopiadoVar(String v0) {
    return 'Subdominio copiado: $v0';
  }

  @override
  String get subdominioPropioDelCliente => 'Subdominio propio del cliente';

  @override
  String get subiendoFoto => 'Subiendo foto...';

  @override
  String get subiendoLogo => 'Subiendo logo...';

  @override
  String get subiendo => 'Subiendo...';

  @override
  String get subir => 'Subir';

  @override
  String subirP12AVarSedes(String v0) {
    return 'Subir .p12 a $v0 sedes';
  }

  @override
  String get subirArchivoDeLogo => 'Subir archivo de logo';

  @override
  String get subirFirmaPng => 'Subir Firma PNG';

  @override
  String get subirFotoDelRepuesto => 'Subir foto del repuesto';

  @override
  String get subirImagenPropia => 'Subir imagen propia';

  @override
  String get subirLogo => 'Subir logo';

  @override
  String get subirLogo2 => 'Subir Logo';

  @override
  String get subirLogoDeSede => 'Subir logo de sede';

  @override
  String get subirSelloPng => 'Subir Sello PNG';

  @override
  String get subirYVerificarP12 => 'Subir y Verificar .p12';

  @override
  String get subtitulo => 'Subtítulo';

  @override
  String get subtituloDescripcionDePortada =>
      'Subtítulo / descripción de portada';

  @override
  String get subtituloDelFormulario => 'Subtítulo del formulario';

  @override
  String get sueltaEnEsquina => 'Suelta en esquina';

  @override
  String get sumaTotalValor => 'Suma Total (\$ / Valor)';

  @override
  String get superadmin => 'SuperAdmin';

  @override
  String get superadministradorDePlataforma =>
      'Superadministrador de Plataforma';

  @override
  String get suscripcionMensualCopilotoIaMunequitoFlotante =>
      'Suscripción Mensual — Copiloto IA (Muñequito Flotante)';

  @override
  String get suscripcionSaasActiva => 'Suscripción SaaS Activa';

  @override
  String get suscripcionSaasCompletaMensualOAnual =>
      'Suscripción SaaS Completa (Mensual o Anual):';

  @override
  String get suspendido => 'Suspendido';

  @override
  String get tableroOperativo => 'TABLERO OPERATIVO';

  @override
  String get talla => 'Talla';

  @override
  String get tamanoDeEtiqueta => 'Tamaño de etiqueta';

  @override
  String get tamanoDeLetraDelSistema => 'Tamaño de letra del sistema';

  @override
  String get tamanoDelRolloTermico => 'Tamaño del rollo térmico';

  @override
  String get tamanoLetra => 'Tamaño letra';

  @override
  String get tambienAgregarALosSiguientesNegocios =>
      'También agregar a los siguientes negocios';

  @override
  String get tarifa => 'Tarifa';

  @override
  String get tarifa2 => 'Tarifa (%)';

  @override
  String tarifaAplicadaAutomaticamenteVar(String v0) {
    return 'Tarifa aplicada automáticamente: $v0';
  }

  @override
  String get tarifaAplicada => 'Tarifa aplicada:';

  @override
  String get tarifaCliente => 'Tarifa cliente';

  @override
  String get tarifaPorDefecto => 'Tarifa por defecto (%)';

  @override
  String get tarifaPorDefectoDelNegocio => 'Tarifa por defecto del negocio';

  @override
  String get tarjeta => 'Tarjeta';

  @override
  String get tarjetasClaro => 'Tarjetas (Claro)';

  @override
  String get tarjetasOscuro => 'Tarjetas (Oscuro)';

  @override
  String get tarjetasClaro2 => 'Tarjetas claro';

  @override
  String get tarjetasDeOperacionComercialYModulos =>
      'Tarjetas de operación comercial y módulos';

  @override
  String get tarjetasOscuro2 => 'Tarjetas oscuro';

  @override
  String get tecnicoMecanicoAsignado => 'Técnico / Mecánico asignado';

  @override
  String get tecnologiaYElectronica => 'Tecnología y Electrónica';

  @override
  String get telefono => 'Teléfono';

  @override
  String get telefonoOpcional => 'Teléfono (Opcional)';

  @override
  String get telefonoWhatsapp => 'Teléfono / WhatsApp';

  @override
  String get temaAccesibilidad => 'Tema & Accesibilidad';

  @override
  String get temaPersonalizacion => 'Tema & Personalización';

  @override
  String get temaYAcceso => 'Tema y Acceso';

  @override
  String get temaYPersonalizacionDelSistema =>
      'Tema y personalización del sistema';

  @override
  String get temaLiquidGlassYAccesibilidad =>
      'Tema, Liquid Glass y accesibilidad';

  @override
  String get tenantsConIa => 'Tenants con IA';

  @override
  String get tendenciasEnLaVistaDeAnalitica =>
      'Tendencias en la vista de Analítica BI';

  @override
  String get terminosDeServicioSaas => 'Términos de Servicio SaaS';

  @override
  String get terminosDelServicio => 'Términos del servicio';

  @override
  String get terminosYCondicionesDeUso360partes =>
      'Términos y Condiciones de Uso — 360PARTES Cloud ERP';

  @override
  String get terminosYCondicionesDelDocumento =>
      'Términos y condiciones del documento';

  @override
  String get testsetidHabilitacion => 'TestSetId (Habilitación)';

  @override
  String get texto => 'Texto';

  @override
  String get textoClaro => 'Texto (Claro)';

  @override
  String get textoOscuro => 'Texto (Oscuro)';

  @override
  String get textoClaro2 => 'Texto claro';

  @override
  String get textoDeCabecera => 'Texto de cabecera';

  @override
  String get textoDeMarcaDeAgua => 'Texto de marca de agua';

  @override
  String get textoDelBoton => 'Texto del botón';

  @override
  String get textoDelBotonPrincipal => 'Texto del botón principal';

  @override
  String get textoOscuro2 => 'Texto oscuro';

  @override
  String get ticketPdfFirmaYSello => 'Ticket, PDF, Firma y Sello';

  @override
  String get tiempoReal => 'Tiempo real';

  @override
  String get tipo => 'Tipo';

  @override
  String get tipoClienteTallerFinal => 'Tipo cliente (Taller / Final)';

  @override
  String get tipoDeFondo => 'Tipo de fondo';

  @override
  String get tipoDeOperacion => 'Tipo de operación';

  @override
  String get tipoDocumento => 'Tipo Documento';

  @override
  String get tipoYCliente => 'Tipo y Cliente';

  @override
  String get tipografiaCorporativa => 'Tipografía corporativa';

  @override
  String get titular => 'Titular';

  @override
  String get titularDeBienvenida => 'Titular de bienvenida';

  @override
  String get tituloDelCatalogo => 'Título del catálogo';

  @override
  String get tituloDelFormulario => 'Título del formulario';

  @override
  String todasVar(String v0) {
    return 'Todas ($v0)';
  }

  @override
  String get todasLasAcciones => 'Todas las acciones';

  @override
  String todasLasCategoriasVar(String v0) {
    return 'Todas las categorías ($v0)';
  }

  @override
  String get todasLasEntidades => 'Todas las entidades';

  @override
  String todasLasMarcasVar(String v0) {
    return 'Todas las marcas ($v0)';
  }

  @override
  String get todasLasVentas => 'Todas las ventas';

  @override
  String get todasTusSedes => 'Todas tus sedes';

  @override
  String get todoAlDia => 'Todo al día';

  @override
  String get todoElHistorico => 'Todo el histórico';

  @override
  String get todoElTiempo => 'Todo el tiempo';

  @override
  String get todoTuInventarioEstaPorEncima =>
      'Todo tu inventario está por encima del mínimo.';

  @override
  String get todos => 'Todos';

  @override
  String todosVar(String v0) {
    return 'Todos ($v0)';
  }

  @override
  String get todosLosDuenos => 'Todos los dueños';

  @override
  String get todosLosDuenosYEmpleados => 'Todos los dueños y empleados';

  @override
  String get todosLosNegocios => 'Todos los negocios';

  @override
  String get todosTusProductosClientesFacturasE =>
      'Todos tus productos, clientes, facturas e historial siguen 100% intactos';

  @override
  String get tomaAutomaticamenteTuMarcaColoresY =>
      'toma automáticamente tu marca, colores y logo.';

  @override
  String get topProductos => 'Top Productos';

  @override
  String get topVentas => 'Top Ventas';

  @override
  String get topeDescuentoEncargados => 'Tope descuento encargados (%)';

  @override
  String get topeMaximoDeDescuentoPos => 'Tope máximo de descuento POS (%)';

  @override
  String get topeUsos => 'Tope usos';

  @override
  String get total => 'Total';

  @override
  String get totalACobrar => 'Total a cobrar';

  @override
  String get totalACobrar2 => 'Total a Cobrar';

  @override
  String get totalAPagar => 'Total a pagar';

  @override
  String get totalAReembolsar => 'Total a Reembolsar';

  @override
  String get totalDeLaVenta => 'Total de la Venta';

  @override
  String get totalDescuentos => 'Total Descuentos';

  @override
  String get totalEstimado => 'Total estimado';

  @override
  String get totalVendido => 'Total vendido';

  @override
  String get total2 => 'Total:';

  @override
  String totalVar(String v0) {
    return 'Total: $v0';
  }

  @override
  String get totalesConsolidados => 'TOTALES CONSOLIDADOS';

  @override
  String get totales => 'totales.';

  @override
  String trabajandoConDatosLocalesVarVistas(String v0, String v1) {
    return 'Trabajando con datos locales ($v0 vistas en caché)$v1';
  }

  @override
  String get transacciones => 'Transacciones';

  @override
  String get transf => 'Transf.';

  @override
  String tuComprobanteQuedoRegistradoAutomaticamenteEn(String v0) {
    return 'Tu comprobante quedó registrado automáticamente en $v0.';
  }

  @override
  String get tuConfiguracionExigeQueElCliente =>
      'Tu configuración exige que el cliente tenga Cédula / NIT registrado.';

  @override
  String get tuConfiguracionExigeSeleccionarUnCliente =>
      'Tu configuración exige seleccionar un cliente registrado antes de cobrar.';

  @override
  String get tuNegocio => 'Tu Negocio';

  @override
  String get tuNombre => 'Tu nombre *';

  @override
  String get tuOrdenEstaVacia => 'Tu orden está vacía';

  @override
  String tuPedidoVar(String v0) {
    return 'Tu Pedido ($v0)';
  }

  @override
  String get tuPedidoEstaVacioAgregaProductos =>
      'Tu pedido está vacío. Agrega productos del catálogo.';

  @override
  String get tuSuscripcionDe360partesRequiereRenovacion =>
      'Tu suscripción de 360PARTES requiere renovación';

  @override
  String get tuSuscripcionSaas => 'tu suscripción SaaS';

  @override
  String get tuSuscripcionSaasVence => 'Tu suscripción SaaS vence';

  @override
  String get tuWhatsappTelefono => 'Tu WhatsApp / Teléfono';

  @override
  String get tusDatosSiemprePermanecen100Seguros =>
      'Tus datos siempre permanecen 100% seguros.';

  @override
  String get tusModulosAddOn => 'tus módulos Add-on';

  @override
  String get tusModulosAddOnVencen => 'Tus módulos Add-on vencen';

  @override
  String get ubicaEstaSedeEnOpenstreetmapPara =>
      'Ubica esta sede en OpenStreetMap para búsquedas de stock cercano y facturación DIAN/Factus.';

  @override
  String get ubicaTusSedesEnOpenstreetmapY =>
      'Ubica tus sedes en OpenStreetMap y encuentra stock disponible ordenado por distancia real.';

  @override
  String get ubicacion => 'Ubicación';

  @override
  String get ubicacionAproximadaDetectadaPuedesHacerClic =>
      'Ubicación aproximada detectada. Puedes hacer clic en el mapa para ajustar el pin.';

  @override
  String get ubicacionAproximadaPorRed => 'ubicación aproximada por red';

  @override
  String get ubicacionAproximadaPorRed2 => 'Ubicación aproximada por red';

  @override
  String get ubicacionDeSede => 'Ubicación de Sede';

  @override
  String ubicacionDetectadaPorRedVarPuedes(String v0) {
    return 'Ubicación detectada por red: $v0. Puedes afinar el pin haciendo clic en el mapa.';
  }

  @override
  String get ubicacionGeograficaDeLaSedeGuardada =>
      'Ubicación geográfica de la sede guardada.';

  @override
  String get ubicacionGpsRealDetectada => 'Ubicación GPS real detectada.';

  @override
  String ubicacionGuardadaParaLaSedeVar(String v0) {
    return 'Ubicación guardada para la sede \"$v0\".';
  }

  @override
  String get ubicando => 'Ubicando...';

  @override
  String get ubicar => 'Ubicar';

  @override
  String get ultimoAno => 'Último año';

  @override
  String get ultimos15Dias => 'Últimos 15 días';

  @override
  String get ultimos30Dias => 'Últimos 30 días';

  @override
  String get ultimos7Dias => 'Últimos 7 días';

  @override
  String get ultimos90Dias => 'Últimos 90 días';

  @override
  String get ultimosMovimientosYVentasEnVivo =>
      'Últimos movimientos y ventas en vivo';

  @override
  String get umbral => 'Umbral (%):';

  @override
  String get umbralStockBajo => 'Umbral stock bajo';

  @override
  String get un => 'un';

  @override
  String get unicamenteATusEmpleados => 'únicamente a tus empleados';

  @override
  String get unicamenteConsultaDisponibilidadYPreciosDe =>
      'Únicamente consulta disponibilidad y precios de venta entre negocios.';

  @override
  String get unidad => 'unidad';

  @override
  String get unidades => 'unidades';

  @override
  String get unidadesDeMedida => 'Unidades de Medida';

  @override
  String get unidadesEnStock => 'Unidades en stock';

  @override
  String get unidadesEnStock2 => 'Unidades en Stock';

  @override
  String get urlDeAccesoPersonalizadoParaTu =>
      'URL de acceso personalizado para tu equipo:';

  @override
  String get urlDeWebhookCopiada => 'URL de Webhook copiada';

  @override
  String get urlDirectaDelLogo => 'URL directa del logo...';

  @override
  String get usaColorDeMarca => 'Usa color de marca';

  @override
  String get usaTuCorreoRegistrado => 'Usa tu correo registrado';

  @override
  String get usaTuNombreComercialPorDefecto =>
      'Usa tu nombre comercial por defecto';

  @override
  String get usarComoPasarelaPredeterminada =>
      'Usar como pasarela predeterminada';

  @override
  String get usarLogoGlobal => 'Usar logo global';

  @override
  String get usarMiGps => 'Usar mi GPS';

  @override
  String get usarMiLogoYColorCorporativo =>
      'Usar mi logo y color corporativo en correos del sistema (recuperación y avisos)';

  @override
  String get usarMiSmtpPropio => 'Usar mi SMTP propio';

  @override
  String get usarOtroCorreoODocumento => 'Usar otro correo o documento';

  @override
  String get usdDolarEstadounidense => 'USD — Dólar Estadounidense (\$)';

  @override
  String get usdDolares => 'USD — Dólares';

  @override
  String get usdDolaresEstadounidenses => 'USD — Dólares Estadounidenses';

  @override
  String get useAnotherEmailId => 'Use another email / ID';

  @override
  String get usuario => 'Usuario';

  @override
  String get usuarioFactusEmail => 'Usuario Factus (Email)';

  @override
  String get usuarioSmtp => 'Usuario SMTP';

  @override
  String get usuarioYEmpresa => 'Usuario y Empresa';

  @override
  String get utilidadSobreVentas => 'Utilidad sobre Ventas';

  @override
  String utilidadVar(String v0) {
    return 'Utilidad: $v0';
  }

  @override
  String get vaciar => 'Vaciar';

  @override
  String get validaHastaOpcional => 'Válida hasta (opcional)';

  @override
  String get validaQueElClienteElegidoTenga =>
      'Valida que el cliente elegido tenga documento registrado antes de emitir la venta.';

  @override
  String get valor => 'Valor';

  @override
  String get valor1Punto => 'Valor 1 punto (\$)';

  @override
  String get valorAntes => 'Valor ANTES';

  @override
  String get valorComercial => 'Valor Comercial';

  @override
  String get valorComercialInventario => 'Valor comercial inventario';

  @override
  String valorComercialVar(String v0) {
    return 'Valor comercial: $v0';
  }

  @override
  String get valorDespues => 'Valor DESPUÉS';

  @override
  String get valorInv => 'Valor Inv.';

  @override
  String get valorInventario => 'Valor Inventario';

  @override
  String valorMensualActualVarCop(String v0) {
    return 'Valor mensual actual: \$$v0 COP';
  }

  @override
  String get valoracionDeInventarioPorSede =>
      'Valoración de Inventario por Sede';

  @override
  String get vehiculoModeloCompatible => 'Vehículo / Modelo compatible';

  @override
  String venceVar(String v0) {
    return 'Vence $v0';
  }

  @override
  String get vence => 'Vence:';

  @override
  String venceVar2(String v0) {
    return 'Vence: $v0';
  }

  @override
  String get vencida => 'Vencida';

  @override
  String get vencido => 'VENCIDO';

  @override
  String get vendeEnPosConsultaDisponibilidadY =>
      'Vende en POS, consulta disponibilidad y gestiona clientes.';

  @override
  String get vendeEnPosConsultaInventarioY =>
      'Vende en POS, consulta inventario y clientes';

  @override
  String get vender => 'Vender';

  @override
  String get venta => 'Venta';

  @override
  String ventaVarGuardadaEnModoOffline(String v0) {
    return 'Venta $v0 guardada en modo Offline. Se sincronizará automáticamente al volver internet.';
  }

  @override
  String get venta2 => 'Venta #';

  @override
  String get ventaDeProductosCreaVentaAutomatica =>
      'Venta de productos (crea Venta automática)';

  @override
  String get ventaEliminadaYStockRestauradoAl =>
      'Venta eliminada y stock restaurado al inventario';

  @override
  String get ventaGlobal => 'Venta Global';

  @override
  String get ventaOnline => 'Venta Online';

  @override
  String get ventaRegistradaConExito => 'Venta registrada con éxito';

  @override
  String get ventas => 'Ventas';

  @override
  String get ventasPos => 'Ventas / POS';

  @override
  String get ventasAcumuladas => 'Ventas acumuladas';

  @override
  String get ventasDelMes => 'Ventas del mes';

  @override
  String get ventasGlobales => 'Ventas Globales';

  @override
  String get ventasHoy => 'Ventas hoy';

  @override
  String get ventasOfflineListasParaSincronizar =>
      'Ventas offline listas para sincronizar';

  @override
  String get ventasPos2 => 'Ventas POS';

  @override
  String get ventasTotales => 'Ventas Totales';

  @override
  String get ventasTotalesGastosTotales => 'Ventas Totales - Gastos Totales';

  @override
  String get ventasTotales2 => 'Ventas totales (';

  @override
  String get ventasTotalesGastosTotales2 => 'Ventas Totales − Gastos Totales';

  @override
  String get ventasYDevoluciones => 'Ventas y Devoluciones';

  @override
  String get ventasGastosBalanceEInventarioDel =>
      'Ventas, gastos, balance e inventario del mes';

  @override
  String get ver => 'Ver';

  @override
  String get verAbonos => 'Ver Abonos';

  @override
  String get verAnaliticaBi => 'Ver Analítica BI';

  @override
  String get verAsistente => 'Ver asistente';

  @override
  String get verDetalle => 'Ver detalle';

  @override
  String get verDetalleDeMiPlan => 'Ver detalle de mi plan';

  @override
  String get verDuenos => 'Ver dueños';

  @override
  String get verHistorialCompleto => 'Ver historial completo';

  @override
  String get verInventario => 'Ver inventario';

  @override
  String get verPlanActivo => 'Ver plan activo';

  @override
  String get verProductosDeLaVenta => 'Ver productos de la venta';

  @override
  String get verQr => 'Ver QR';

  @override
  String get verRegistro => 'Ver registro';

  @override
  String verSedesDelClienteVar(String v0) {
    return 'Ver sedes del cliente ($v0)';
  }

  @override
  String get verTerminos => 'Ver Términos';

  @override
  String get verTerminosDeServicioYSla => 'Ver Términos de Servicio y SLA →';

  @override
  String get verTienda => 'Ver Tienda';

  @override
  String get verTodo => 'Ver todo';

  @override
  String verTodosLosVar(String v0) {
    return 'Ver todos los $v0';
  }

  @override
  String get verificaCadaRequisitoAntesDePasar =>
      'Verifica cada requisito antes de pasar tu facturación electrónica a producción.';

  @override
  String get verificaElClienteMetodoDePago =>
      'Verifica el cliente, método de pago y detalle de ítems antes de emitir';

  @override
  String get verificaLosDatosAntesDeContabilizar =>
      'Verifica los datos antes de contabilizar este egreso';

  @override
  String get verificacionPin => 'Verificación PIN';

  @override
  String get verificacionPorPinDeUnSolo =>
      'Verificación por PIN de un solo uso';

  @override
  String get verificandoAcceso => 'Verificando acceso...';

  @override
  String get verificandoSesion => 'Verificando sesión...';

  @override
  String get version20261 => 'Versión 2026.1';

  @override
  String get version20261CumplimientoHabeasData =>
      'Versión 2026.1 · Cumplimiento Habeas Data';

  @override
  String get versionB2b20261Colombia => 'Versión B2B · 2026.1 · Colombia';

  @override
  String get visible => 'Visible';

  @override
  String get vistaCompleta => 'Vista completa';

  @override
  String get vistaGlobal => 'Vista Global';

  @override
  String get vistaPreviaEnTiempoReal => 'Vista previa en tiempo real';

  @override
  String get vistaPreviaEnVivo => 'Vista Previa en Vivo (';

  @override
  String get vistaPreviaEnWhatsapp => 'Vista previa en WhatsApp';

  @override
  String vistaPreviaEtiquetaVar(String v0) {
    return 'Vista previa etiqueta ($v0)';
  }

  @override
  String get vistaPreviaRecibo => 'Vista previa recibo';

  @override
  String get vistaPreviaWebYMovil => 'Vista previa Web y Móvil';

  @override
  String get vistaTabla => 'Vista tabla';

  @override
  String get vistaTarjetas => 'Vista tarjetas';

  @override
  String get vistasYCatalogosGuardadosLocalmentePara =>
      'vistas y catálogos guardados localmente para seguir vendiendo aunque se caiga el internet.';

  @override
  String get visual => 'Visual';

  @override
  String get visualizaLosAdministradoresPropietariosContratadosE =>
      'Visualiza los administradores propietarios contratados e inspecciona sus sedes.';

  @override
  String get visualizaTodasLasSedesActivasSu =>
      'Visualiza todas las sedes activas, su volumen de productos y stock, y entra a operarlas en un clic.';

  @override
  String get visualizaYUbicaTodasLasSedes =>
      'Visualiza y ubica todas las sedes de todos los dueños en OpenStreetMap + catálogo de países y municipios DANE.';

  @override
  String get visualizacion => 'Visualización';

  @override
  String get volver => 'Volver';

  @override
  String get volverA360partes => 'Volver a 360PARTES';

  @override
  String get volverAEdicionIndividual => 'Volver a edición individual';

  @override
  String get volverAMisSedes => 'Volver a mis sedes';

  @override
  String get volverAlChat => 'Volver al chat';

  @override
  String get volverAlInicio => 'Volver al inicio';

  @override
  String get volverAlInicioDeSesion2 => 'Volver al inicio de sesión';

  @override
  String get volverAlLogin => 'Volver al login';

  @override
  String get webEscritorioAndroid => 'Web · Escritorio · Android';

  @override
  String get webYAndroidSincronizados => 'Web y Android sincronizados';

  @override
  String get webEscritorioYAndroidSincronizados =>
      'Web, Escritorio y Android sincronizados';

  @override
  String get webhookEventsSecret => 'Webhook / Events Secret';

  @override
  String get webhookEliminado => 'Webhook eliminado.';

  @override
  String get webhookRegistradoCorrectamente =>
      'Webhook registrado correctamente.';

  @override
  String webhookVarVar(String v0, String v1) {
    return 'Webhook: $v0 $v1';
  }

  @override
  String get webhooksSalientesFirmadosHmacSha256 =>
      'Webhooks Salientes (Firmados HMAC-SHA256)';

  @override
  String get whatsapp => 'WhatsApp';

  @override
  String get whatsapp57 => 'WhatsApp (+57...)';

  @override
  String get whatsappTelefono => 'WhatsApp / Teléfono';

  @override
  String get whatsappExclusivoDeEstaSedeOpcional =>
      'WhatsApp exclusivo de esta sede (opcional)';

  @override
  String get whatsappParaRecibirPedidos => 'WhatsApp para recibir pedidos';

  @override
  String get whatsapp573000000000Miempresa =>
      'WhatsApp: +57 300 000 0000 · @miempresa';

  @override
  String get widgetsDelInicioDashboardYApp =>
      'Widgets del Inicio / Dashboard y App Instalable (PWA)';

  @override
  String get windowsDesktop => 'Windows Desktop';

  @override
  String get wompiColombiaPseNequiQrBre =>
      'Wompi (Colombia · PSE, Nequi, QR, Bre-B, Tarjetas)';

  @override
  String get wompiBreBUbl21 => 'Wompi, Bre-B, UBL 2.1';

  @override
  String get xmlDian => 'XML DIAN';

  @override
  String get xmlNoDisponible => 'XML no disponible.';

  @override
  String yVarMas(String v0) {
    return 'y $v0 más';
  }

  @override
  String get yModoOfflineCompletoSinDescargar =>
      'y modo offline completo — sin descargar 90 MB ni bloqueos de Windows.';

  @override
  String get ySeReactivaranAlInstanteApenas =>
      'y se reactivarán al instante apenas confirmes tu renovación.';

  @override
  String get ySusAbonosAsociados => 'y sus abonos asociados.';

  @override
  String get yaPague => 'Ya pagué';

  @override
  String get yaTengoUnPin => 'Ya tengo un PIN →';

  @override
  String get zonaHorariaIana => 'Zona Horaria (IANA)';

  @override
  String get msg1Seleccionado => '1 Seleccionado';

  @override
  String get msg1Cuenta => '1. Cuenta';

  @override
  String get msg2Visual => '2. Visual';

  @override
  String get msg3Modulos => '3. Módulos';

  @override
  String get msg4Permisos => '4. Permisos';

  @override
  String get aProveedores => 'A Proveedores';

  @override
  String get abrirPuntoDeVentaPos => 'Abrir Punto de Venta (POS)';

  @override
  String get accesosHabilitadosParaTuPlanY =>
      'Accesos habilitados para tu plan y rol';

  @override
  String get activaElBluetoothDelCelularAntes =>
      'Activa el Bluetooth del celular antes de imprimir.';

  @override
  String get activarTodos => 'Activar todos';

  @override
  String get actualizaTuClaveDeAcceso => 'Actualiza tu clave de acceso';

  @override
  String get actualizarAhora => 'Actualizar ahora';

  @override
  String get administraTusProveedores => 'Administra tus proveedores';

  @override
  String get agregarNegocio2 => 'Agregar negocio';

  @override
  String get agregarProductoDelInventario => 'Agregar producto del inventario';

  @override
  String get agregarUnRepuestoAlInventario =>
      'Agregar un repuesto al inventario';

  @override
  String get aliadosYAbastecimiento => 'Aliados y abastecimiento';

  @override
  String get alto => 'Alto';

  @override
  String get anchoPapel => 'Ancho papel:';

  @override
  String get apariencia => 'Apariencia';

  @override
  String get aparienciaGuardadaYAplicada => 'Apariencia guardada y aplicada';

  @override
  String get apellido2 => 'Apellido';

  @override
  String get articulosLotesYStock => 'Artículos, lotes y stock';

  @override
  String get auditoria => 'Auditoría';

  @override
  String get anadir => 'Añadir';

  @override
  String get anadirStock => 'Añadir Stock';

  @override
  String get aunNoHayFacturasElectronicasEmitidas =>
      'Aún no hay facturas electrónicas emitidas en esta sede.';

  @override
  String get borrarFiltros => 'Borrar filtros';

  @override
  String get buscarDuenoMarcaONegocio => 'Buscar dueño, marca o negocio...';

  @override
  String get buscarImpresoras => 'Buscar impresoras';

  @override
  String get buscarPorIdDeVenta => 'Buscar por ID de venta...';

  @override
  String get buscarProductoCercano => 'Buscar producto cercano...';

  @override
  String get buscarRepuestoSkuMarcaOReferencia =>
      'Buscar repuesto, SKU, marca o referencia...';

  @override
  String get buscarRepuesto => 'Buscar repuesto...';

  @override
  String get basicoPosInv => 'Básico (POS + Inv.)';

  @override
  String get cambiosRealizadosAntesDespues =>
      'CAMBIOS REALIZADOS (ANTES → DESPUÉS)';

  @override
  String get cufeCopiado => 'CUFE copiado';

  @override
  String get cambiarDeSedeNegocio => 'Cambiar de sede / negocio';

  @override
  String get cambiarNegocio => 'Cambiar negocio';

  @override
  String get cantidadAAbonar2 => 'Cantidad a abonar';

  @override
  String get cantidadInvalida => 'Cantidad inválida';

  @override
  String get centroOfflineYSincronizacion => 'Centro Offline y Sincronización';

  @override
  String get cerrarSesionDeTodasFormas => 'Cerrar sesión de todas formas';

  @override
  String get coloresPrincipales => 'Colores principales';

  @override
  String get comparar => 'Comparar';

  @override
  String get completaNombreApellidoYCorreo =>
      'Completa nombre, apellido y correo';

  @override
  String get completaNombreApellidoYCorreoEn =>
      'Completa nombre, apellido y correo en la pestaña Cuenta';

  @override
  String get comprasYCaja => 'Compras y Caja';

  @override
  String get conceptoProducto => 'Concepto / Producto';

  @override
  String get configuracionDeGroqGuardada => 'Configuración de Groq guardada';

  @override
  String get confirmarEliminacion => 'Confirmar Eliminación';

  @override
  String get consultaEnTodasLasSedes => 'Consulta en todas las sedes';

  @override
  String get consultaInventarioVentasOPideUna =>
      'Consulta inventario, ventas o pide una acción...';

  @override
  String get consultaModulosPermisosYPersonalizaColores =>
      'Consulta módulos, permisos y personaliza colores/letra';

  @override
  String get consultaStockEnTodosLosNegocios =>
      'Consulta stock en todos los negocios';

  @override
  String get consultaVentasRealizadas => 'Consulta ventas realizadas';

  @override
  String get consultandoSistemaConGroq => 'Consultando sistema con Groq...';

  @override
  String get continuarVendiendo => 'Continuar vendiendo';

  @override
  String get contrasenaActualizadaCorrectamenteBienvenido =>
      'Contraseña actualizada correctamente. ¡Bienvenido!';

  @override
  String get controlGlobalSaasMultiNegocio =>
      'Control global SaaS multi-negocio';

  @override
  String get controlarInventario => 'Controlar inventario';

  @override
  String get copiarCufe => 'Copiar CUFE';

  @override
  String get copiarAOtrosNegociosOpcional =>
      'Copiar a otros negocios (Opcional)';

  @override
  String get copiarEnlaceDePago => 'Copiar enlace de pago';

  @override
  String get copiarEnlaceYCompartir => 'Copiar enlace y compartir';

  @override
  String get costoUnitario => 'Costo Unitario';

  @override
  String get cotizacionesOrdenesRemisionesYFacturarEn =>
      'Cotizaciones, órdenes, remisiones y facturar en 1 clic';

  @override
  String get cotizacionOrdenDeServicioRemisionO2 =>
      'Cotización, Orden de Servicio, Remisión o Garantía';

  @override
  String get crearNuevoNegocio => 'Crear nuevo negocio';

  @override
  String get creditoConProveedorRegistrado =>
      'Crédito con proveedor registrado';

  @override
  String get cuenta => 'Cuenta';

  @override
  String get descartar => 'Descartar';

  @override
  String get descuento3 => 'Descuento (\$)';

  @override
  String get detalle => 'Detalle';

  @override
  String get directorioYCartera => 'Directorio y cartera';

  @override
  String get disponibilidad => 'Disponibilidad';

  @override
  String get disponibilidadGlobal2 => 'Disponibilidad global';

  @override
  String get duenoRegistrado => 'Dueño registrado';

  @override
  String get duenosModulosPermisosYBrandingGlobal =>
      'Dueños, módulos, permisos y branding global';

  @override
  String get editarPrecioSugerido => 'Editar Precio Sugerido';

  @override
  String get editarPrecioUnitario => 'Editar precio unitario';

  @override
  String get egresosComprasYDeudas => 'Egresos, compras y deudas';

  @override
  String get ejFrenosMotorElectrico => 'Ej: Frenos, Motor, Eléctrico...';

  @override
  String get ejToyotaBoschNgk => 'Ej: Toyota, Bosch, NGK...';

  @override
  String get elCarritoEstaVacio => 'El carrito está vacío';

  @override
  String get elPrecioSugeridoNoPuedeSer =>
      'El precio sugerido no puede ser menor al costo';

  @override
  String get eliminarNegocio => 'Eliminar Negocio';

  @override
  String get emisionElectronicaNotasCreditoYCufe =>
      'Emisión electrónica, Notas Crédito y CUFE';

  @override
  String get emitirNotaCredito => 'Emitir Nota Crédito';

  @override
  String get enlaceCopiado2 => 'Enlace copiado';

  @override
  String get enlaceDePagoCopiado => 'Enlace de pago copiado';

  @override
  String get enviarPin => 'Enviar PIN';

  @override
  String get errorAlEliminarSoloDueno => 'Error al eliminar (solo dueño)';

  @override
  String get escanearCodigo => 'Escanear código';

  @override
  String get escanearCodigoDeBarras => 'Escanear código de barras';

  @override
  String get escanerDeCodigoDeBarrasProximamente =>
      'Escáner de código de barras próximamente';

  @override
  String get estadoActualizado => 'Estado actualizado';

  @override
  String get estadisticas => 'Estadísticas';

  @override
  String get evolucionDeVentas => 'Evolución de Ventas';

  @override
  String get facturaElectronicaUbl21 => 'Factura electrónica UBL 2.1';

  @override
  String get fechaCredito => 'Fecha Crédito';

  @override
  String get fechaLimiteOpcional => 'Fecha Límite (Opcional)';

  @override
  String get fotoRetiradaGuardaElProductoPara =>
      'Foto retirada. Guarda el producto para confirmar.';

  @override
  String get gastoRegistrado => 'Gasto registrado';

  @override
  String get generandoArchivoExcel => 'Generando archivo Excel...';

  @override
  String get geolocalizacionYStockCercano => 'Geolocalización y stock cercano';

  @override
  String get georreferenciacionYBusquedaPorKm =>
      'Georreferenciación y búsqueda por km';

  @override
  String get gestionaLasMarcas => 'Gestiona las marcas';

  @override
  String get gestionaTuCarteraDeClientes => 'Gestiona tu cartera de clientes';

  @override
  String get graficasMargenesYFinanzas => 'Gráficas, márgenes y finanzas';

  @override
  String get graficasMargenesYFinanzasDelNegocio =>
      'Gráficas, márgenes y finanzas del negocio';

  @override
  String get guardarYAplicarApariencia => 'Guardar y aplicar apariencia';

  @override
  String get historialDeAbonos => 'Historial de Abonos';

  @override
  String get historialDeVentas2 => 'Historial de ventas';

  @override
  String get ivaUtilidadYExportacionSiigoAlegra =>
      'IVA, utilidad y exportación Siigo / Alegra / World Office';

  @override
  String get idiomaDeLaAplicacion => 'Idioma de la aplicación';

  @override
  String get imprimirBt => 'Imprimir BT';

  @override
  String get imprimirTicketTermicoBt => 'Imprimir Ticket Térmico (BT)';

  @override
  String get indicaClienteYAlMenos1 => 'Indica cliente y al menos 1 producto';

  @override
  String get informacionBasica => 'Información Básica';

  @override
  String get ingresaElPinDe6Digitos =>
      'Ingresa el PIN de 6 dígitos que enviamos a tu correo.';

  @override
  String get ingresaTuCorreoParaRecibirUn =>
      'Ingresa tu correo para recibir un PIN de seguridad.';

  @override
  String get iniciaSesion => 'Inicia sesión';

  @override
  String get laContrasenaDebeTenerMinimo6 =>
      'La contraseña debe tener mínimo 6 caracteres';

  @override
  String get laImpresoraNoConfirmoLaRecepcion =>
      'La impresora no confirmó la recepción del ticket.';

  @override
  String get linkQr => 'Link QR';

  @override
  String get listo => 'Listo';

  @override
  String get limiteMensualDeConsultasIa => 'Límite mensual de consultas IA';

  @override
  String get mapaGlobal => 'Mapa Global';

  @override
  String get marcarTodas => 'Marcar todas';

  @override
  String get miSistemaYApariencia => 'Mi Sistema y Apariencia';

  @override
  String get motorGroqIa => 'Motor Groq IA';

  @override
  String get maxEncargados => 'Máx. encargados';

  @override
  String get maxNegocios => 'Máx. negocios';

  @override
  String get negocioSing => 'Negocio (sing.)';

  @override
  String get negocioCreado => 'Negocio creado';

  @override
  String get negociosPlur => 'Negocios (plur.)';

  @override
  String get noHayAbonosRegistrados => 'No hay abonos registrados';

  @override
  String get noHayDatosSuficientes => 'No hay datos suficientes';

  @override
  String get noHayDocumentosComercialesRegistrados =>
      'No hay documentos comerciales registrados';

  @override
  String get noHaySuficienteStockDisponible =>
      'No hay suficiente stock disponible';

  @override
  String get noSeEncontraronProductos => 'No se encontraron productos';

  @override
  String get noSePudoCargarLaDisponibilidad =>
      'No se pudo cargar la disponibilidad';

  @override
  String get noTienesOtrosNegocios => 'No tienes otros negocios.';

  @override
  String get nombreClienteProveedorOpcional =>
      'Nombre cliente / proveedor (opcional)';

  @override
  String get nombreDeLaMarca => 'Nombre de la marca';

  @override
  String get notasObservaciones => 'Notas / Observaciones';

  @override
  String get nuevoLink => 'Nuevo Link';

  @override
  String get nomina => 'Nómina';

  @override
  String get organizaTusProductos => 'Organiza tus productos';

  @override
  String get pinDeSeguridad => 'PIN de seguridad';

  @override
  String get precioVenta => 'PRECIO VENTA';

  @override
  String get pagoAProveedorCreaCompra => 'Pago a proveedor (crea Compra)';

  @override
  String get paletasCompletasPredefinidas => 'Paletas completas predefinidas';

  @override
  String get parametrizaModulosYAccionesPorColaborador =>
      'Parametriza módulos y acciones por colaborador';

  @override
  String get parametrizaNegociosModulosHabilitadosYPermisos =>
      'Parametriza negocios, módulos habilitados y permisos por acción';

  @override
  String get perfilesRapidos1Toque => 'Perfiles rápidos (1 toque)';

  @override
  String get plantillaDeIndustria => 'Plantilla de industria';

  @override
  String get porFavorSeleccionaUnaCategoria2 =>
      'Por favor, selecciona una categoría';

  @override
  String get porFavorSeleccionaUnaMarca2 => 'Por favor, selecciona una marca';

  @override
  String get precioSugerido => 'Precio Sugerido';

  @override
  String get preciosEInventario => 'Precios e Inventario';

  @override
  String get registroAntes => 'REGISTRO ANTES';

  @override
  String get registroDespues => 'REGISTRO DESPUÉS';

  @override
  String get recordar => 'Recordar';

  @override
  String get recuperarAcceso => 'Recuperar acceso';

  @override
  String get registrarCredito => 'Registrar crédito';

  @override
  String get reintentarEnvio => 'Reintentar envío';

  @override
  String get reintentoEnviado => 'Reintento enviado';

  @override
  String get resumenDeVenta => 'Resumen de Venta';

  @override
  String get resumenFinanciero => 'Resumen financiero';

  @override
  String get reversaVentasYStock => 'Reversa ventas y stock';

  @override
  String get reversionDeVentasYStock => 'Reversión de ventas y stock';

  @override
  String get revisaLosDatos => 'Revisa los datos';

  @override
  String get sedesGeorreferenciadas => 'SEDES GEORREFERENCIADAS';

  @override
  String get stockOrdenadoPorCercania => 'STOCK ORDENADO POR CERCANÍA';

  @override
  String get sedesActivas => 'Sedes activas';

  @override
  String get sedesYStockCercano => 'Sedes y Stock Cercano';

  @override
  String get seleccionaAlMenos1RepuestoPara =>
      'Selecciona al menos 1 repuesto para devolver';

  @override
  String get seleccionaAlMenosUnNegocio => 'Selecciona al menos un negocio';

  @override
  String get seleccionarProveedor => 'Seleccionar Proveedor';

  @override
  String get siEscribesUnaContrasenaManualDebe =>
      'Si escribes una contraseña manual, debe tener al menos 6 caracteres';

  @override
  String get sinRegistrosDeAuditoriaAun => 'Sin registros de auditoría aún';

  @override
  String get soloCatalogo => 'Solo Catálogo';

  @override
  String get soloElPropietarioDeLaCuenta =>
      'Solo el propietario de la cuenta puede modificar la apariencia global.';

  @override
  String get soloEnStock => 'Solo en stock';

  @override
  String get stockGlobal => 'Stock Global';

  @override
  String get stockAnadidoExitosamente => 'Stock añadido exitosamente';

  @override
  String get suscripcionMensualCopilotoIa =>
      'Suscripción Mensual — Copiloto IA';

  @override
  String get tamanoDeLetra => 'Tamaño de letra';

  @override
  String get ticketEnviadoALaImpresoraTermica =>
      'Ticket enviado a la impresora térmica.';

  @override
  String get todoElInventarioEstaEnNiveles =>
      'Todo el inventario está en niveles óptimos.';

  @override
  String get urlDeLogoOpcional => 'URL de logo (opcional)';

  @override
  String get urlDelLogoOpcional => 'URL del Logo (opcional)';

  @override
  String get ventaOnlineCreaVentaAutomatica =>
      'Venta online (crea Venta automática)';

  @override
  String get ventasTotalesDelPeriodo => 'Ventas totales del periodo';

  @override
  String get verCompraFinal => 'Ver compra final';

  @override
  String get verTodas => 'Ver todas';

  @override
  String get volverAlSelectorDeNegocios => 'Volver al selector de negocios';

  @override
  String get wompiPseNequiQrBreB => 'Wompi (PSE / Nequi / QR / Bre-B)';

  @override
  String get wompiMpStripeYBreB => 'Wompi, MP, Stripe y Bre-B';

  @override
  String get wompiMercadoPagoStripeYQr =>
      'Wompi, Mercado Pago, Stripe y QR con tu logo';

  @override
  String get estasSeguroDeQueDeseasCerrar =>
      '¿Estás seguro de que deseas cerrar sesión?';

  @override
  String get estasSeguroDeQueDeseasEliminar =>
      '¿Estás seguro de que deseas eliminar este registro?';

  @override
  String get nuevoEn360partes => '¿Nuevo en 360PARTES?';

  @override
  String get queDeseasCrear => '¿Qué deseas crear?';

  @override
  String get queNegocioQuieresAdministrar =>
      '¿Qué negocio quieres administrar?';

  @override
  String get itemSing => 'Ítem (sing.)';

  @override
  String get itemsPlur => 'Ítems (plur.)';

  @override
  String get reportes2 => 'REPORTES';

  @override
  String get contactos => 'CONTACTOS';

  @override
  String get catalogo => 'CATÁLOGO';

  @override
  String get pagosDianYContabilidad => 'PAGOS, DIAN Y CONTABILIDAD';

  @override
  String get equipoOfflineYSeguridad => 'EQUIPO, OFFLINE Y SEGURIDAD';

  @override
  String get enLineaTodoSincronizado => 'En línea · Todo sincronizado';

  @override
  String get sinConexionModoLocalActivo => 'Sin conexión · Modo local activo';

  @override
  String get superadminGlobal => 'SuperAdmin Global';
}
