import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_es.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('es'),
  ];

  /// No description provided for @lecturaAcciones.
  ///
  /// In es, this message translates to:
  /// **' · Lectura + Acciones'**
  String get lecturaAcciones;

  /// No description provided for @soloConsulta.
  ///
  /// In es, this message translates to:
  /// **' · Solo consulta'**
  String get soloConsulta;

  /// No description provided for @vol.
  ///
  /// In es, this message translates to:
  /// **' · Vol.'**
  String get vol;

  /// No description provided for @incl.
  ///
  /// In es, this message translates to:
  /// **' incl.'**
  String get incl;

  /// No description provided for @clienteLibreNuevo.
  ///
  /// In es, this message translates to:
  /// **'-- Cliente libre / nuevo --'**
  String get clienteLibreNuevo;

  /// No description provided for @montoLibreSinProductoEspecifico.
  ///
  /// In es, this message translates to:
  /// **'-- Monto libre / Sin producto específico --'**
  String get montoLibreSinProductoEspecifico;

  /// No description provided for @varAuto.
  ///
  /// In es, this message translates to:
  /// **'-{v0}% auto'**
  String varAuto(String v0);

  /// No description provided for @elSistemaAbriraDirectamenteElAcceso.
  ///
  /// In es, this message translates to:
  /// **', el sistema abrirá directamente el acceso con el logo y colores de esta empresa.'**
  String get elSistemaAbriraDirectamenteElAcceso;

  /// No description provided for @msg360partesInstaladaComoAppDeEscritorio.
  ///
  /// In es, this message translates to:
  /// **'¡360PARTES instalada como App de Escritorio! Ya aparece en tu Escritorio y Menú Inicio.'**
  String get msg360partesInstaladaComoAppDeEscritorio;

  /// No description provided for @contrasenaPersonalConfiguradaYaPuedesOperar.
  ///
  /// In es, this message translates to:
  /// **'¡Contraseña personal configurada! Ya puedes operar el sistema.'**
  String get contrasenaPersonalConfiguradaYaPuedesOperar;

  /// No description provided for @estasAlDiaNoTienesSaldos.
  ///
  /// In es, this message translates to:
  /// **'¡Estás al día! No tienes saldos pendientes.'**
  String get estasAlDiaNoTienesSaldos;

  /// No description provided for @graciasPorSuCompra.
  ///
  /// In es, this message translates to:
  /// **'¡Gracias por su compra!'**
  String get graciasPorSuCompra;

  /// No description provided for @pagoAprobadoYRegistrado.
  ///
  /// In es, this message translates to:
  /// **'¡Pago aprobado y registrado!'**
  String get pagoAprobadoYRegistrado;

  /// No description provided for @estaAccionEsIrreversibleYEliminara.
  ///
  /// In es, this message translates to:
  /// **'? Esta acción es irreversible y eliminará todos sus registros asociados.'**
  String get estaAccionEsIrreversibleYEliminara;

  /// No description provided for @perderaAccesoInmediatoALaPlataforma.
  ///
  /// In es, this message translates to:
  /// **'? Perderá acceso inmediato a la plataforma.'**
  String get perderaAccesoInmediatoALaPlataforma;

  /// No description provided for @aQuienDeseasPersonalizarLosPermisos.
  ///
  /// In es, this message translates to:
  /// **'¿A quién deseas personalizar los permisos?'**
  String get aQuienDeseasPersonalizarLosPermisos;

  /// No description provided for @eliminarCategoria.
  ///
  /// In es, this message translates to:
  /// **'¿Eliminar categoría?'**
  String get eliminarCategoria;

  /// No description provided for @eliminarCliente.
  ///
  /// In es, this message translates to:
  /// **'¿Eliminar cliente?'**
  String get eliminarCliente;

  /// No description provided for @eliminarEsteProductoDelInventario.
  ///
  /// In es, this message translates to:
  /// **'¿Eliminar este producto del inventario?'**
  String get eliminarEsteProductoDelInventario;

  /// No description provided for @eliminarMarca.
  ///
  /// In es, this message translates to:
  /// **'¿Eliminar marca?'**
  String get eliminarMarca;

  /// No description provided for @eliminarProveedor.
  ///
  /// In es, this message translates to:
  /// **'¿Eliminar proveedor?'**
  String get eliminarProveedor;

  /// No description provided for @estasSeguroDeEliminar.
  ///
  /// In es, this message translates to:
  /// **'¿Estás seguro de eliminar'**
  String get estasSeguroDeEliminar;

  /// No description provided for @olvidasteTuContrasena.
  ///
  /// In es, this message translates to:
  /// **'¿Olvidaste tu contraseña?'**
  String get olvidasteTuContrasena;

  /// No description provided for @prefieresInstaladorClasicoExe.
  ///
  /// In es, this message translates to:
  /// **'¿Prefieres instalador clásico (.exe)?'**
  String get prefieresInstaladorClasicoExe;

  /// No description provided for @queFaltantesPuedoCubrirTrasladandoStock.
  ///
  /// In es, this message translates to:
  /// **'¿Qué faltantes puedo cubrir trasladando stock desde otra sede?'**
  String get queFaltantesPuedoCubrirTrasladandoStock;

  /// No description provided for @seguroQueDeseasEliminarA.
  ///
  /// In es, this message translates to:
  /// **'¿Seguro que deseas eliminar a'**
  String get seguroQueDeseasEliminarA;

  /// No description provided for @tienesCuponDeDescuento.
  ///
  /// In es, this message translates to:
  /// **'¿Tienes cupón de descuento?'**
  String get tienesCuponDeDescuento;

  /// No description provided for @adicionalmenteElPuntoDeVentaCuenta.
  ///
  /// In es, this message translates to:
  /// **'. Adicionalmente, el Punto de Venta cuenta con modo'**
  String get adicionalmenteElPuntoDeVentaCuenta;

  /// No description provided for @alEntrarPorPrimeraVezEl.
  ///
  /// In es, this message translates to:
  /// **'. Al entrar por primera vez, el sistema le pedirá crear su propia clave personal.'**
  String get alEntrarPorPrimeraVezEl;

  /// No description provided for @seValidaCriptograficamenteYSeAlmacena.
  ///
  /// In es, this message translates to:
  /// **'. Se valida criptográficamente y se almacena cifrado en reposo con Fernet.'**
  String get seValidaCriptograficamenteYSeAlmacena;

  /// No description provided for @tusPermisosComoDuenoPermanecenIntactos.
  ///
  /// In es, this message translates to:
  /// **'. Tus permisos como Dueño permanecen intactos y ningún empleado podrá exceder lo que tu plan habilita.'**
  String get tusPermisosComoDuenoPermanecenIntactos;

  /// No description provided for @p12Pfx.
  ///
  /// In es, this message translates to:
  /// **'.p12 / .pfx'**
  String get p12Pfx;

  /// No description provided for @varEncargados.
  ///
  /// In es, this message translates to:
  /// **'· {v0} encargados'**
  String varEncargados(String v0);

  /// No description provided for @abonado.
  ///
  /// In es, this message translates to:
  /// **'· Abonado:'**
  String get abonado;

  /// No description provided for @autoXvar.
  ///
  /// In es, this message translates to:
  /// **'· auto x{v0}+'**
  String autoXvar(String v0);

  /// No description provided for @catalogoEnTiempoReal.
  ///
  /// In es, this message translates to:
  /// **'· Catálogo en tiempo real'**
  String get catalogoEnTiempoReal;

  /// No description provided for @permisos.
  ///
  /// In es, this message translates to:
  /// **'· Permisos:'**
  String get permisos;

  /// No description provided for @prefijo.
  ///
  /// In es, this message translates to:
  /// **'· Prefijo'**
  String get prefijo;

  /// No description provided for @puntoActualVar.
  ///
  /// In es, this message translates to:
  /// **'· Punto actual: {v0}'**
  String puntoActualVar(String v0);

  /// No description provided for @stock.
  ///
  /// In es, this message translates to:
  /// **'· Stock:'**
  String get stock;

  /// No description provided for @usos.
  ///
  /// In es, this message translates to:
  /// **'· Usos:'**
  String get usos;

  /// No description provided for @verDiff.
  ///
  /// In es, this message translates to:
  /// **'· Ver diff'**
  String get verDiff;

  /// No description provided for @actual.
  ///
  /// In es, this message translates to:
  /// **'(actual)'**
  String get actual;

  /// No description provided for @factusVar.
  ///
  /// In es, this message translates to:
  /// **'(Factus #{v0})'**
  String factusVar(String v0);

  /// No description provided for @opcional.
  ///
  /// In es, this message translates to:
  /// **'(Opcional)'**
  String get opcional;

  /// No description provided for @varVarStockVar.
  ///
  /// In es, this message translates to:
  /// **'{v0} · {v1} (Stock: {v2})'**
  String varVarStockVar(String v0, String v1, String v2);

  /// No description provided for @varAcceso.
  ///
  /// In es, this message translates to:
  /// **'{v0} · Acceso'**
  String varAcceso(String v0);

  /// No description provided for @varCloudErp.
  ///
  /// In es, this message translates to:
  /// **'{v0} · CLOUD ERP'**
  String varCloudErp(String v0);

  /// No description provided for @varConsolaSaasMultiTenantVar.
  ///
  /// In es, this message translates to:
  /// **'{v0} · Consola SaaS Multi-Tenant · {v1}'**
  String varConsolaSaasMultiTenantVar(String v0, String v1);

  /// No description provided for @varPortalB2b.
  ///
  /// In es, this message translates to:
  /// **'{v0} · Portal B2B'**
  String varPortalB2b(String v0);

  /// No description provided for @varSoftwareComercial.
  ///
  /// In es, this message translates to:
  /// **'{v0} · Software Comercial'**
  String varSoftwareComercial(String v0);

  /// No description provided for @varVarDesc.
  ///
  /// In es, this message translates to:
  /// **'{v0} ({v1}% desc.)'**
  String varVarDesc(String v0, String v1);

  /// No description provided for @varVarConElServidor.
  ///
  /// In es, this message translates to:
  /// **'{v0} {v1} con el servidor.'**
  String varVarConElServidor(String v0, String v1);

  /// No description provided for @varVarPorSubirAlServidor.
  ///
  /// In es, this message translates to:
  /// **'{v0} {v1} por subir al servidor.'**
  String varVarPorSubirAlServidor(String v0, String v1);

  /// No description provided for @varVarSincronizadas.
  ///
  /// In es, this message translates to:
  /// **'{v0} {v1} sincronizadas'**
  String varVarSincronizadas(String v0, String v1);

  /// No description provided for @varVarConsultas.
  ///
  /// In es, this message translates to:
  /// **'{v0} / {v1} consultas'**
  String varVarConsultas(String v0, String v1);

  /// No description provided for @varVarConsultasEsteMes.
  ///
  /// In es, this message translates to:
  /// **'{v0} / {v1} consultas este mes'**
  String varVarConsultasEsteMes(String v0, String v1);

  /// No description provided for @varUn.
  ///
  /// In es, this message translates to:
  /// **'{v0} / UN'**
  String varUn(String v0);

  /// No description provided for @varAsociadosVar.
  ///
  /// In es, this message translates to:
  /// **'{v0} asociados ({v1})'**
  String varAsociadosVar(String v0, String v1);

  /// No description provided for @varClientes.
  ///
  /// In es, this message translates to:
  /// **'{v0} clientes'**
  String varClientes(String v0);

  /// No description provided for @varConsultasIlimitado.
  ///
  /// In es, this message translates to:
  /// **'{v0} consultas (ilimitado)'**
  String varConsultasIlimitado(String v0);

  /// No description provided for @varConsultasEsteMes.
  ///
  /// In es, this message translates to:
  /// **'{v0} consultas este mes'**
  String varConsultasEsteMes(String v0);

  /// No description provided for @varConvertidaEnVentaPosE.
  ///
  /// In es, this message translates to:
  /// **'{v0} convertida en venta POS e inventario descontado.'**
  String varConvertidaEnVentaPosE(String v0);

  /// No description provided for @varCreadaCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'{v0} creada correctamente.'**
  String varCreadaCorrectamente(String v0);

  /// No description provided for @varCreadoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'{v0} creado exitosamente'**
  String varCreadoExitosamente(String v0);

  /// No description provided for @varDisp.
  ///
  /// In es, this message translates to:
  /// **'{v0} disp.'**
  String varDisp(String v0);

  /// No description provided for @varEnVarDiasRenuevaA.
  ///
  /// In es, this message translates to:
  /// **'{v0} en {v1} días. Renueva a tiempo para evitar interrupciones.'**
  String varEnVarDiasRenuevaA(String v0, String v1);

  /// No description provided for @varEnCola.
  ///
  /// In es, this message translates to:
  /// **'{v0} en cola'**
  String varEnCola(String v0);

  /// No description provided for @varEnPedido.
  ///
  /// In es, this message translates to:
  /// **'{v0} en pedido'**
  String varEnPedido(String v0);

  /// No description provided for @varEsteMes.
  ///
  /// In es, this message translates to:
  /// **'{v0} este mes'**
  String varEsteMes(String v0);

  /// No description provided for @varEtiquetas.
  ///
  /// In es, this message translates to:
  /// **'{v0} etiquetas'**
  String varEtiquetas(String v0);

  /// No description provided for @varEventosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'{v0} eventos registrados'**
  String varEventosRegistrados(String v0);

  /// No description provided for @varItemS.
  ///
  /// In es, this message translates to:
  /// **'{v0} ítem(s)'**
  String varItemS(String v0);

  /// No description provided for @varKbListoParaVerificar.
  ///
  /// In es, this message translates to:
  /// **'{v0} KB · Listo para verificar'**
  String varKbListoParaVerificar(String v0);

  /// No description provided for @varKm.
  ///
  /// In es, this message translates to:
  /// **'{v0} km'**
  String varKm(String v0);

  /// No description provided for @varModulos.
  ///
  /// In es, this message translates to:
  /// **'{v0} módulos'**
  String varModulos(String v0);

  /// No description provided for @varMovidaAVar.
  ///
  /// In es, this message translates to:
  /// **'{v0} movida a «{v1}».'**
  String varMovidaAVar(String v0, String v1);

  /// No description provided for @varMovimientovarRegistrados.
  ///
  /// In es, this message translates to:
  /// **'{v0} movimiento{v1} registrados'**
  String varMovimientovarRegistrados(String v0, String v1);

  /// No description provided for @varNegocioS.
  ///
  /// In es, this message translates to:
  /// **'{v0} negocio(s)'**
  String varNegocioS(String v0);

  /// No description provided for @varNegocios.
  ///
  /// In es, this message translates to:
  /// **'{v0} negocios'**
  String varNegocios(String v0);

  /// No description provided for @varNegociosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'{v0} Negocios Registrados'**
  String varNegociosRegistrados(String v0);

  /// No description provided for @varPasarelasVarLinks.
  ///
  /// In es, this message translates to:
  /// **'{v0} pasarelas · {v1} links'**
  String varPasarelasVarLinks(String v0, String v1);

  /// No description provided for @varProductos.
  ///
  /// In es, this message translates to:
  /// **'{v0} productos'**
  String varProductos(String v0);

  /// No description provided for @varProductosVar.
  ///
  /// In es, this message translates to:
  /// **'{v0} productos · {v1}'**
  String varProductosVar(String v0, String v1);

  /// No description provided for @varProductosDetectados.
  ///
  /// In es, this message translates to:
  /// **'{v0} productos detectados'**
  String varProductosDetectados(String v0);

  /// No description provided for @varProductosListosParaPrevisualizarE.
  ///
  /// In es, this message translates to:
  /// **'{v0} productos listos para previsualizar e importar.'**
  String varProductosListosParaPrevisualizarE(String v0);

  /// No description provided for @varProveedores.
  ///
  /// In es, this message translates to:
  /// **'{v0} proveedores'**
  String varProveedores(String v0);

  /// No description provided for @varProveedoresEnSede.
  ///
  /// In es, this message translates to:
  /// **'{v0} proveedores en sede'**
  String varProveedoresEnSede(String v0);

  /// No description provided for @varPts.
  ///
  /// In es, this message translates to:
  /// **'{v0} pts'**
  String varPts(String v0);

  /// No description provided for @varPtsDisponiblesVar.
  ///
  /// In es, this message translates to:
  /// **'{v0} pts disponibles ({v1})'**
  String varPtsDisponiblesVar(String v0, String v1);

  /// No description provided for @varReferenciasVarEnStockCritico.
  ///
  /// In es, this message translates to:
  /// **'{v0} referencias · {v1} en stock crítico'**
  String varReferenciasVarEnStockCritico(String v0, String v1);

  /// No description provided for @varRefs.
  ///
  /// In es, this message translates to:
  /// **'{v0} refs'**
  String varRefs(String v0);

  /// No description provided for @varRegistros.
  ///
  /// In es, this message translates to:
  /// **'{v0} registros'**
  String varRegistros(String v0);

  /// No description provided for @varSedes.
  ///
  /// In es, this message translates to:
  /// **'{v0} sedes'**
  String varSedes(String v0);

  /// No description provided for @varSedesVarDocs.
  ///
  /// In es, this message translates to:
  /// **'{v0} sedes · {v1} docs'**
  String varSedesVarDocs(String v0, String v1);

  /// No description provided for @varSeleccionados.
  ///
  /// In es, this message translates to:
  /// **'{v0} seleccionados'**
  String varSeleccionados(String v0);

  /// No description provided for @varSinLeer.
  ///
  /// In es, this message translates to:
  /// **'{v0} sin leer'**
  String varSinLeer(String v0);

  /// No description provided for @varUn2.
  ///
  /// In es, this message translates to:
  /// **'{v0} un'**
  String varUn2(String v0);

  /// No description provided for @varUnDisp.
  ///
  /// In es, this message translates to:
  /// **'{v0} UN disp.'**
  String varUnDisp(String v0);

  /// No description provided for @varUnVar.
  ///
  /// In es, this message translates to:
  /// **'{v0} un. × \${v1}'**
  String varUnVar(String v0, String v1);

  /// No description provided for @varUndVarLineas.
  ///
  /// In es, this message translates to:
  /// **'{v0} und. · {v1} líneas'**
  String varUndVarLineas(String v0, String v1);

  /// No description provided for @varUnids.
  ///
  /// In es, this message translates to:
  /// **'{v0} unids.'**
  String varUnids(String v0);

  /// No description provided for @varVentavarPosEsperandoSubidaAutomatica.
  ///
  /// In es, this message translates to:
  /// **'{v0} venta{v1} POS esperando subida automática'**
  String varVentavarPosEsperandoSubidaAutomatica(String v0, String v1);

  /// No description provided for @varVentas.
  ///
  /// In es, this message translates to:
  /// **'{v0} ventas'**
  String varVentas(String v0);

  /// No description provided for @varVentasEnTotal.
  ///
  /// In es, this message translates to:
  /// **'{v0} ventas en total'**
  String varVentasEnTotal(String v0);

  /// No description provided for @varVentasPendientesRequierenRevision.
  ///
  /// In es, this message translates to:
  /// **'{v0} ventas pendientes requieren revisión.'**
  String varVentasPendientesRequierenRevision(String v0);

  /// No description provided for @var360partesCloud.
  ///
  /// In es, this message translates to:
  /// **'{v0}.360partes.cloud'**
  String var360partesCloud(String v0);

  /// No description provided for @varVarSedesEnMapaVar.
  ///
  /// In es, this message translates to:
  /// **'{v0}/{v1} sedes en mapa · {v2} países'**
  String varVarSedesEnMapaVar(String v0, String v1, String v2);

  /// No description provided for @varLoginOrgVar.
  ///
  /// In es, this message translates to:
  /// **'{v0}/login?org={v1}'**
  String varLoginOrgVar(String v0, String v1);

  /// No description provided for @varCompletado.
  ///
  /// In es, this message translates to:
  /// **'{v0}% completado'**
  String varCompletado(String v0);

  /// No description provided for @varOff.
  ///
  /// In es, this message translates to:
  /// **'{v0}% OFF'**
  String varOff(String v0);

  /// No description provided for @varScopesVar.
  ///
  /// In es, this message translates to:
  /// **'{v0}•••••••• · Scopes: {v1}'**
  String varScopesVar(String v0, String v1);

  /// No description provided for @minegocioO3001234567.
  ///
  /// In es, this message translates to:
  /// **'@minegocio o 3001234567'**
  String get minegocioO3001234567;

  /// No description provided for @gananciasDespuesDeGastosVentasTotales.
  ///
  /// In es, this message translates to:
  /// **'* Ganancias después de gastos = Ventas Totales − Gastos Totales'**
  String get gananciasDespuesDeGastosVentasTotales;

  /// No description provided for @participacion.
  ///
  /// In es, this message translates to:
  /// **'% Participación'**
  String get participacion;

  /// No description provided for @porcentaje.
  ///
  /// In es, this message translates to:
  /// **'% Porcentaje'**
  String get porcentaje;

  /// No description provided for @superaTuTope.
  ///
  /// In es, this message translates to:
  /// **'%) supera tu tope ('**
  String get superaTuTope;

  /// No description provided for @dejarVacioParaMantener.
  ///
  /// In es, this message translates to:
  /// **'•••••••• (dejar vacío para mantener)'**
  String get dejarVacioParaMantener;

  /// No description provided for @volverAlInicioDeSesion.
  ///
  /// In es, this message translates to:
  /// **'← Volver al inicio de sesión'**
  String get volverAlInicioDeSesion;

  /// No description provided for @agregar.
  ///
  /// In es, this message translates to:
  /// **'+ Agregar'**
  String get agregar;

  /// No description provided for @agregarNegocio.
  ///
  /// In es, this message translates to:
  /// **'+ Agregar negocio'**
  String get agregarNegocio;

  /// No description provided for @crear.
  ///
  /// In es, this message translates to:
  /// **'+ Crear'**
  String get crear;

  /// No description provided for @crearCupon.
  ///
  /// In es, this message translates to:
  /// **'+ Crear Cupón'**
  String get crearCupon;

  /// No description provided for @generarApiKey.
  ///
  /// In es, this message translates to:
  /// **'+ Generar API Key'**
  String get generarApiKey;

  /// No description provided for @stock2.
  ///
  /// In es, this message translates to:
  /// **'+ Stock'**
  String get stock2;

  /// No description provided for @varUn3.
  ///
  /// In es, this message translates to:
  /// **'+{v0} un.'**
  String varUn3(String v0);

  /// No description provided for @varEnOrden.
  ///
  /// In es, this message translates to:
  /// **'×{v0} en orden'**
  String varEnOrden(String v0);

  /// No description provided for @certificadoActivo.
  ///
  /// In es, this message translates to:
  /// **'✓ Certificado activo:'**
  String get certificadoActivo;

  /// No description provided for @configurada.
  ///
  /// In es, this message translates to:
  /// **'✓ Configurada'**
  String get configurada;

  /// No description provided for @defaultLabel.
  ///
  /// In es, this message translates to:
  /// **'✓ Default'**
  String get defaultLabel;

  /// No description provided for @guardadaCifrada.
  ///
  /// In es, this message translates to:
  /// **'✓ Guardada cifrada'**
  String get guardadaCifrada;

  /// No description provided for @montoFijo.
  ///
  /// In es, this message translates to:
  /// **'\$ Monto Fijo'**
  String get montoFijo;

  /// No description provided for @msg0Ej45000.
  ///
  /// In es, this message translates to:
  /// **'0 (ej. \$45.000)'**
  String get msg0Ej45000;

  /// No description provided for @msg0DesactivadoEj500000ExigePin.
  ///
  /// In es, this message translates to:
  /// **'0 = desactivado. Ej. 500000 exige PIN desde \$500.000.'**
  String get msg0DesactivadoEj500000ExigePin;

  /// No description provided for @msg0SinLimiteEj7Exige.
  ///
  /// In es, this message translates to:
  /// **'0 = sin límite. Ej. 7 exige PIN si la venta supera 7 días.'**
  String get msg0SinLimiteEj7Exige;

  /// No description provided for @msg1UsuarioContadorGratisIncluido.
  ///
  /// In es, this message translates to:
  /// **'1 Usuario Contador Gratis incluido'**
  String get msg1UsuarioContadorGratisIncluido;

  /// No description provided for @msg1CuentaYLimites.
  ///
  /// In es, this message translates to:
  /// **'1. Cuenta y Límites'**
  String get msg1CuentaYLimites;

  /// No description provided for @msg1DescargarPlantillaExcel.
  ///
  /// In es, this message translates to:
  /// **'1. Descargar Plantilla Excel'**
  String get msg1DescargarPlantillaExcel;

  /// No description provided for @msg1ModalidadesDeLicenciamientoYFacturacion.
  ///
  /// In es, this message translates to:
  /// **'1. Modalidades de Licenciamiento y Facturación'**
  String get msg1ModalidadesDeLicenciamientoYFacturacion;

  /// No description provided for @msg1TratamientoYCustodiaDeDatos.
  ///
  /// In es, this message translates to:
  /// **'1. Tratamiento y Custodia de Datos Personales y Comerciales'**
  String get msg1TratamientoYCustodiaDeDatos;

  /// No description provided for @msg100SinLimiteEj15Exige.
  ///
  /// In es, this message translates to:
  /// **'100 = sin límite. Ej. 15 exige PIN si descuentan más del 15%.'**
  String get msg100SinLimiteEj15Exige;

  /// No description provided for @msg100AlClientePropietario.
  ///
  /// In es, this message translates to:
  /// **'100% al cliente propietario'**
  String get msg100AlClientePropietario;

  /// No description provided for @msg100Offline.
  ///
  /// In es, this message translates to:
  /// **'100% Offline'**
  String get msg100Offline;

  /// No description provided for @msg2Ej4500000.
  ///
  /// In es, this message translates to:
  /// **'2 (ej. \$45.000,00)'**
  String get msg2Ej4500000;

  /// No description provided for @msg2DisponibilidadSla995Y.
  ///
  /// In es, this message translates to:
  /// **'2. Disponibilidad (SLA 99.5%) y Respaldos Automáticos'**
  String get msg2DisponibilidadSla995Y;

  /// No description provided for @msg2FinalidadDelTratamiento.
  ///
  /// In es, this message translates to:
  /// **'2. Finalidad del Tratamiento'**
  String get msg2FinalidadDelTratamiento;

  /// No description provided for @msg2PersonalizacionVisual.
  ///
  /// In es, this message translates to:
  /// **'2. Personalización Visual'**
  String get msg2PersonalizacionVisual;

  /// No description provided for @msg2SeleccionarArchivoExcel.
  ///
  /// In es, this message translates to:
  /// **'2. Seleccionar Archivo Excel'**
  String get msg2SeleccionarArchivoExcel;

  /// No description provided for @msg3DerechosDelTitularHabeasData.
  ///
  /// In es, this message translates to:
  /// **'3. Derechos del Titular (Habeas Data)'**
  String get msg3DerechosDelTitularHabeasData;

  /// No description provided for @msg3MatrizDeModulos.
  ///
  /// In es, this message translates to:
  /// **'3. Matriz de Módulos'**
  String get msg3MatrizDeModulos;

  /// No description provided for @msg3PropiedadDeLosDatosY.
  ///
  /// In es, this message translates to:
  /// **'3. Propiedad de los Datos y Portabilidad'**
  String get msg3PropiedadDeLosDatosY;

  /// No description provided for @msg360partesSeguridad.
  ///
  /// In es, this message translates to:
  /// **'360PARTES · SEGURIDAD'**
  String get msg360partesSeguridad;

  /// No description provided for @msg360partesEscritorioPwaOffline.
  ///
  /// In es, this message translates to:
  /// **'360PARTES Escritorio (PWA Offline)'**
  String get msg360partesEscritorioPwaOffline;

  /// No description provided for @msg360partesOfreceDosModalidadesComercialesClaramente.
  ///
  /// In es, this message translates to:
  /// **'360PARTES ofrece dos modalidades comerciales claramente diferenciadas y visibles en el panel'**
  String get msg360partesOfreceDosModalidadesComercialesClaramente;

  /// No description provided for @msg360partesCloud.
  ///
  /// In es, this message translates to:
  /// **'360partes.cloud'**
  String get msg360partesCloud;

  /// No description provided for @msg4FacturacionElectronicaDianFactusY.
  ///
  /// In es, this message translates to:
  /// **'4. Facturación Electrónica DIAN / Factus y Pasarelas de Pago'**
  String get msg4FacturacionElectronicaDianFactusY;

  /// No description provided for @msg4MatrizDePermisos.
  ///
  /// In es, this message translates to:
  /// **'4. Matriz de Permisos'**
  String get msg4MatrizDePermisos;

  /// No description provided for @msg4SeguridadHistorialDeAccesosY.
  ///
  /// In es, this message translates to:
  /// **'4. Seguridad, Historial de Accesos y Responsable de Datos'**
  String get msg4SeguridadHistorialDeAccesosY;

  /// No description provided for @msg5SeguridadAuditoriaYProteccionDe.
  ///
  /// In es, this message translates to:
  /// **'5. Seguridad, Auditoría y Protección de Datos (Ley 1581 de 2012)'**
  String get msg5SeguridadAuditoriaYProteccionDe;

  /// No description provided for @msg5025MmEstandar.
  ///
  /// In es, this message translates to:
  /// **'50 × 25 mm (Estándar)'**
  String get msg5025MmEstandar;

  /// No description provided for @msg500VacioIlimitado.
  ///
  /// In es, this message translates to:
  /// **'500 (vacío = ilimitado)'**
  String get msg500VacioIlimitado;

  /// No description provided for @abonar.
  ///
  /// In es, this message translates to:
  /// **'Abonar'**
  String get abonar;

  /// No description provided for @abonarACredito.
  ///
  /// In es, this message translates to:
  /// **'Abonar a Crédito'**
  String get abonarACredito;

  /// No description provided for @abonarDinero.
  ///
  /// In es, this message translates to:
  /// **'Abonar Dinero'**
  String get abonarDinero;

  /// No description provided for @abono.
  ///
  /// In es, this message translates to:
  /// **'Abono #'**
  String get abono;

  /// No description provided for @abonoRegistrado.
  ///
  /// In es, this message translates to:
  /// **'Abono registrado'**
  String get abonoRegistrado;

  /// No description provided for @abonosACreditosPayment.
  ///
  /// In es, this message translates to:
  /// **'Abonos a créditos (PAYMENT)'**
  String get abonosACreditosPayment;

  /// No description provided for @abreSinWiFiYSincroniza.
  ///
  /// In es, this message translates to:
  /// **'Abre sin Wi-Fi y sincroniza ventas POS al volver.'**
  String get abreSinWiFiYSincroniza;

  /// No description provided for @abreUnaNuevaSedeCon.
  ///
  /// In es, this message translates to:
  /// **'Abre una nueva sede con'**
  String get abreUnaNuevaSedeCon;

  /// No description provided for @abrir.
  ///
  /// In es, this message translates to:
  /// **'Abrir'**
  String get abrir;

  /// No description provided for @abrirPanelCompletoDeParametrizacion.
  ///
  /// In es, this message translates to:
  /// **'Abrir panel completo de parametrización'**
  String get abrirPanelCompletoDeParametrizacion;

  /// No description provided for @abrirPortal.
  ///
  /// In es, this message translates to:
  /// **'Abrir Portal'**
  String get abrirPortal;

  /// No description provided for @abrirVistaPreviaDelLogin.
  ///
  /// In es, this message translates to:
  /// **'Abrir vista previa del Login'**
  String get abrirVistaPreviaDelLogin;

  /// No description provided for @accesibilidadContrasteYTipografia.
  ///
  /// In es, this message translates to:
  /// **'Accesibilidad, Contraste y Tipografía'**
  String get accesibilidadContrasteYTipografia;

  /// No description provided for @accesoATodosMisNegociosActuales.
  ///
  /// In es, this message translates to:
  /// **'Acceso a todos mis negocios actuales y futuros'**
  String get accesoATodosMisNegociosActuales;

  /// No description provided for @accesoVerificadoPorCodigoUnico360partes.
  ///
  /// In es, this message translates to:
  /// **'Acceso verificado por código único · 360PARTES'**
  String get accesoVerificadoPorCodigoUnico360partes;

  /// No description provided for @acceso.
  ///
  /// In es, this message translates to:
  /// **'Acceso:'**
  String get acceso;

  /// No description provided for @accesosDirectosAConsultaMultiSede.
  ///
  /// In es, this message translates to:
  /// **'Accesos directos a consulta multi-sede, operación de negocios y personalización visual.'**
  String get accesosDirectosAConsultaMultiSede;

  /// No description provided for @accesosPrincipalesParaVenderAnalizarEl.
  ///
  /// In es, this message translates to:
  /// **'Accesos principales para vender, analizar el rendimiento BI, controlar stock e inspeccionar tus {v0}.'**
  String accesosPrincipalesParaVenderAnalizarEl(String v0);

  /// No description provided for @accesosRapidos.
  ///
  /// In es, this message translates to:
  /// **'Accesos Rápidos'**
  String get accesosRapidos;

  /// No description provided for @accion.
  ///
  /// In es, this message translates to:
  /// **'Acción'**
  String get accion;

  /// No description provided for @acciones.
  ///
  /// In es, this message translates to:
  /// **'Acciones'**
  String get acciones;

  /// No description provided for @accionesGranularesPorRecursoVerCrear.
  ///
  /// In es, this message translates to:
  /// **'Acciones granulares por recurso (Ver, Crear, Editar, Eliminar, Exportar)'**
  String get accionesGranularesPorRecursoVerCrear;

  /// No description provided for @accionesHabilitadasRestringidas.
  ///
  /// In es, this message translates to:
  /// **'Acciones habilitadas / restringidas'**
  String get accionesHabilitadasRestringidas;

  /// No description provided for @accionesPermitidas.
  ///
  /// In es, this message translates to:
  /// **'Acciones Permitidas'**
  String get accionesPermitidas;

  /// No description provided for @aceptaXlsxXlsOCsvMax.
  ///
  /// In es, this message translates to:
  /// **'Acepta .xlsx, .xls o .csv (máx. 2.000 filas)'**
  String get aceptaXlsxXlsOCsvMax;

  /// No description provided for @aceptadas.
  ///
  /// In es, this message translates to:
  /// **'aceptadas'**
  String get aceptadas;

  /// No description provided for @aceroIndustrialBase.
  ///
  /// In es, this message translates to:
  /// **'Acero Industrial (Base)'**
  String get aceroIndustrialBase;

  /// No description provided for @activa.
  ///
  /// In es, this message translates to:
  /// **'Activa'**
  String get activa;

  /// No description provided for @activaEsteEquipo.
  ///
  /// In es, this message translates to:
  /// **'Activa · Este equipo'**
  String get activaEsteEquipo;

  /// No description provided for @activaMensual.
  ///
  /// In es, this message translates to:
  /// **'Activa (Mensual)'**
  String get activaMensual;

  /// No description provided for @activaOBloqueaModulosCompletosPara.
  ///
  /// In es, this message translates to:
  /// **'Activa o bloquea módulos completos para este dueño (Web y Móvil):'**
  String get activaOBloqueaModulosCompletosPara;

  /// No description provided for @activaODesactivaLosModulosDel.
  ///
  /// In es, this message translates to:
  /// **'Activa o desactiva los módulos del menú que podrá ver este perfil de empleado.'**
  String get activaODesactivaLosModulosDel;

  /// No description provided for @activaYLista.
  ///
  /// In es, this message translates to:
  /// **'Activa y lista'**
  String get activaYLista;

  /// No description provided for @activandoOffline.
  ///
  /// In es, this message translates to:
  /// **'Activando offline...'**
  String get activandoOffline;

  /// No description provided for @activarCalculoDeImpuestosEnVentas.
  ///
  /// In es, this message translates to:
  /// **'Activar cálculo de impuestos en ventas y links de pago'**
  String get activarCalculoDeImpuestosEnVentas;

  /// No description provided for @activarCatalogoPublico.
  ///
  /// In es, this message translates to:
  /// **'Activar Catálogo Público'**
  String get activarCatalogoPublico;

  /// No description provided for @activarComoTopeMaximoObligatorioPara.
  ///
  /// In es, this message translates to:
  /// **'Activar como tope máximo obligatorio para todos mis empleados'**
  String get activarComoTopeMaximoObligatorioPara;

  /// No description provided for @activarMantenimiento.
  ///
  /// In es, this message translates to:
  /// **'Activar Mantenimiento'**
  String get activarMantenimiento;

  /// No description provided for @activarProgramaDePuntos.
  ///
  /// In es, this message translates to:
  /// **'Activar programa de puntos'**
  String get activarProgramaDePuntos;

  /// No description provided for @activasVar.
  ///
  /// In es, this message translates to:
  /// **'Activas ({v0})'**
  String activasVar(String v0);

  /// No description provided for @actividadReciente.
  ///
  /// In es, this message translates to:
  /// **'Actividad reciente'**
  String get actividadReciente;

  /// No description provided for @actividadReciente2.
  ///
  /// In es, this message translates to:
  /// **'Actividad Reciente'**
  String get actividadReciente2;

  /// No description provided for @activo.
  ///
  /// In es, this message translates to:
  /// **'Activo'**
  String get activo;

  /// No description provided for @activo2.
  ///
  /// In es, this message translates to:
  /// **'ACTIVO'**
  String get activo2;

  /// No description provided for @activoVarTenants.
  ///
  /// In es, this message translates to:
  /// **'Activo · {v0} tenants'**
  String activoVarTenants(String v0);

  /// No description provided for @activoEnEstaSede.
  ///
  /// In es, this message translates to:
  /// **'Activo en esta sede'**
  String get activoEnEstaSede;

  /// No description provided for @activoYUnaSuscripcionMensualVigente.
  ///
  /// In es, this message translates to:
  /// **'activo y una suscripción mensual vigente.'**
  String get activoYUnaSuscripcionMensualVigente;

  /// No description provided for @activos.
  ///
  /// In es, this message translates to:
  /// **'activos'**
  String get activos;

  /// No description provided for @activosEnPlataforma.
  ///
  /// In es, this message translates to:
  /// **'Activos en plataforma'**
  String get activosEnPlataforma;

  /// No description provided for @actual2.
  ///
  /// In es, this message translates to:
  /// **'Actual'**
  String get actual2;

  /// No description provided for @actual3.
  ///
  /// In es, this message translates to:
  /// **'ACTUAL'**
  String get actual3;

  /// No description provided for @actualizaElNombreODescripcionDe.
  ///
  /// In es, this message translates to:
  /// **'Actualiza el nombre o descripción de la categoría'**
  String get actualizaElNombreODescripcionDe;

  /// No description provided for @actualizaElNombreODescripcionDe2.
  ///
  /// In es, this message translates to:
  /// **'Actualiza el nombre o descripción de la marca'**
  String get actualizaElNombreODescripcionDe2;

  /// No description provided for @actualizaElNombreYLaMoneda.
  ///
  /// In es, this message translates to:
  /// **'Actualiza el nombre y la moneda operativa de la sede'**
  String get actualizaElNombreYLaMoneda;

  /// No description provided for @actualizaEspecificacionesPreciosCategoriaOFotografia.
  ///
  /// In es, this message translates to:
  /// **'Actualiza especificaciones, precios, categoría o fotografía'**
  String get actualizaEspecificacionesPreciosCategoriaOFotografia;

  /// No description provided for @actualizaLaInformacionDelProveedor.
  ///
  /// In es, this message translates to:
  /// **'Actualiza la información del proveedor'**
  String get actualizaLaInformacionDelProveedor;

  /// No description provided for @actualizaLosDatosDeContactoDel.
  ///
  /// In es, this message translates to:
  /// **'Actualiza los datos de contacto del cliente'**
  String get actualizaLosDatosDeContactoDel;

  /// No description provided for @actualizaProveedorConceptoMontoOFechas.
  ///
  /// In es, this message translates to:
  /// **'Actualiza proveedor, concepto, monto o fechas de vencimiento'**
  String get actualizaProveedorConceptoMontoOFechas;

  /// No description provided for @actualizaTusCredencialesDeAcceso.
  ///
  /// In es, this message translates to:
  /// **'Actualiza tus credenciales de acceso'**
  String get actualizaTusCredencialesDeAcceso;

  /// No description provided for @actualizaTusCredencialesDeAccesoDe.
  ///
  /// In es, this message translates to:
  /// **'Actualiza tus credenciales de acceso de forma segura'**
  String get actualizaTusCredencialesDeAccesoDe;

  /// No description provided for @actualizandoClave.
  ///
  /// In es, this message translates to:
  /// **'Actualizando clave...'**
  String get actualizandoClave;

  /// No description provided for @actualizar.
  ///
  /// In es, this message translates to:
  /// **'Actualizar'**
  String get actualizar;

  /// No description provided for @actualizarContrasena.
  ///
  /// In es, this message translates to:
  /// **'Actualizar Contraseña'**
  String get actualizarContrasena;

  /// No description provided for @actualizarCorreo.
  ///
  /// In es, this message translates to:
  /// **'Actualizar Correo'**
  String get actualizarCorreo;

  /// No description provided for @actualizarDatosDePlataforma.
  ///
  /// In es, this message translates to:
  /// **'Actualizar datos de plataforma'**
  String get actualizarDatosDePlataforma;

  /// No description provided for @actualizarSiElSkuYaExiste.
  ///
  /// In es, this message translates to:
  /// **'Actualizar si el SKU ya existe'**
  String get actualizarSiElSkuYaExiste;

  /// No description provided for @actualizarStockAhora.
  ///
  /// In es, this message translates to:
  /// **'Actualizar stock ahora'**
  String get actualizarStockAhora;

  /// No description provided for @adaptaElFlujoDeEstadosA.
  ///
  /// In es, this message translates to:
  /// **'Adapta el flujo de estados a tu negocio (ej. Taller, Distribuidora, Ferretería)'**
  String get adaptaElFlujoDeEstadosA;

  /// No description provided for @administraCuentasPropietariasBrandingCorporativoLimites.
  ///
  /// In es, this message translates to:
  /// **'Administra cuentas propietarias, branding corporativo, límites de sedes, módulos y permisos granulares.'**
  String get administraCuentasPropietariasBrandingCorporativoLimites;

  /// No description provided for @administraTuPlanPermisosAparienciaEquipo.
  ///
  /// In es, this message translates to:
  /// **'Administra tu plan, permisos, apariencia, equipo de encargados y seguridad.'**
  String get administraTuPlanPermisosAparienciaEquipo;

  /// No description provided for @administracionYPlataforma.
  ///
  /// In es, this message translates to:
  /// **'Administración y plataforma'**
  String get administracionYPlataforma;

  /// No description provided for @administracionCanalesYConfiguracion.
  ///
  /// In es, this message translates to:
  /// **'Administración, canales y configuración'**
  String get administracionCanalesYConfiguracion;

  /// No description provided for @administradorDeSucursal.
  ///
  /// In es, this message translates to:
  /// **'Administrador de Sucursal'**
  String get administradorDeSucursal;

  /// No description provided for @administrar.
  ///
  /// In es, this message translates to:
  /// **'Administrar'**
  String get administrar;

  /// No description provided for @agotado.
  ///
  /// In es, this message translates to:
  /// **'Agotado'**
  String get agotado;

  /// No description provided for @agotados.
  ///
  /// In es, this message translates to:
  /// **'Agotados'**
  String get agotados;

  /// No description provided for @agregaAlMenosUnProductoO.
  ///
  /// In es, this message translates to:
  /// **'Agrega al menos un producto o servicio al documento.'**
  String get agregaAlMenosUnProductoO;

  /// No description provided for @agregaAlMenosUnProductoO2.
  ///
  /// In es, this message translates to:
  /// **'Agrega al menos un producto o servicio para continuar.'**
  String get agregaAlMenosUnProductoO2;

  /// No description provided for @agregaDatosClaveDeTuOperacion.
  ///
  /// In es, this message translates to:
  /// **'Agrega datos clave de tu operación (ej. Placa, Kilometraje, Técnico, Chasis, Talla) sin tocar código.'**
  String get agregaDatosClaveDeTuOperacion;

  /// No description provided for @agregaProductosAlCarritoParaGenerar.
  ///
  /// In es, this message translates to:
  /// **'Agrega productos al carrito para generar un link de pago.'**
  String get agregaProductosAlCarritoParaGenerar;

  /// No description provided for @agregaUnNombreYAlMenos.
  ///
  /// In es, this message translates to:
  /// **'Agrega un nombre y al menos 1 producto al combo.'**
  String get agregaUnNombreYAlMenos;

  /// No description provided for @agregaUnaReferenciaAlCatalogoPaso.
  ///
  /// In es, this message translates to:
  /// **'Agrega una referencia al catálogo paso a paso'**
  String get agregaUnaReferenciaAlCatalogoPaso;

  /// No description provided for @agregar2.
  ///
  /// In es, this message translates to:
  /// **'Agregar'**
  String get agregar2;

  /// No description provided for @agregarAlPedido.
  ///
  /// In es, this message translates to:
  /// **'Agregar al pedido'**
  String get agregarAlPedido;

  /// No description provided for @agregarItem.
  ///
  /// In es, this message translates to:
  /// **'Agregar ítem'**
  String get agregarItem;

  /// No description provided for @agruparPorDimension.
  ///
  /// In es, this message translates to:
  /// **'Agrupar por (Dimensión)'**
  String get agruparPorDimension;

  /// No description provided for @ajustaCadaColorDelModoClaro.
  ///
  /// In es, this message translates to:
  /// **'Ajusta cada color del modo claro y oscuro. Los cambios se aplican y guardan automáticamente.'**
  String get ajustaCadaColorDelModoClaro;

  /// No description provided for @ajustaPaletasIdentidadTipografiaContrasteY.
  ///
  /// In es, this message translates to:
  /// **'Ajusta paletas, identidad, tipografía, contraste y preferencias del portal.'**
  String get ajustaPaletasIdentidadTipografiaContrasteY;

  /// No description provided for @ajustesDeStockStock.
  ///
  /// In es, this message translates to:
  /// **'Ajustes de stock (+ Stock)'**
  String get ajustesDeStockStock;

  /// No description provided for @alEntrarA.
  ///
  /// In es, this message translates to:
  /// **'Al entrar a'**
  String get alEntrarA;

  /// No description provided for @alMenosUnCaracterEspecial.
  ///
  /// In es, this message translates to:
  /// **'Al menos un carácter especial (@#\$!*...)'**
  String get alMenosUnCaracterEspecial;

  /// No description provided for @alMenosUnNumero09.
  ///
  /// In es, this message translates to:
  /// **'Al menos un número (0-9)'**
  String get alMenosUnNumero09;

  /// No description provided for @alMenosUnaMayusculaAZ.
  ///
  /// In es, this message translates to:
  /// **'Al menos una mayúscula (A-Z)'**
  String get alMenosUnaMayusculaAZ;

  /// No description provided for @alMenosUnaMinusculaAZ.
  ///
  /// In es, this message translates to:
  /// **'Al menos una minúscula (a-z)'**
  String get alMenosUnaMinusculaAZ;

  /// No description provided for @alertarAlDuenoCadaVezQue.
  ///
  /// In es, this message translates to:
  /// **'Alertar al dueño cada vez que se anule o elimine una venta'**
  String get alertarAlDuenoCadaVezQue;

  /// No description provided for @alertarAutomaticamenteCuandoUnProductoLlegue.
  ///
  /// In es, this message translates to:
  /// **'Alertar automáticamente cuando un producto llegue a stock crítico'**
  String get alertarAutomaticamenteCuandoUnProductoLlegue;

  /// No description provided for @alertarCuandoUnDescuentoEnPos.
  ///
  /// In es, this message translates to:
  /// **'Alertar cuando un descuento en POS supere el umbral'**
  String get alertarCuandoUnDescuentoEnPos;

  /// No description provided for @alertarVentasDestacadasMayoresAOpcional.
  ///
  /// In es, this message translates to:
  /// **'Alertar ventas destacadas mayores a (opcional)'**
  String get alertarVentasDestacadasMayoresAOpcional;

  /// No description provided for @alertasDeStockCritico.
  ///
  /// In es, this message translates to:
  /// **'Alertas de Stock Crítico'**
  String get alertasDeStockCritico;

  /// No description provided for @alineacionDeCabeceraYLogo.
  ///
  /// In es, this message translates to:
  /// **'Alineación de cabecera y logo'**
  String get alineacionDeCabeceraYLogo;

  /// No description provided for @alistamientoDeProduccionVarVar.
  ///
  /// In es, this message translates to:
  /// **'Alistamiento de Producción ({v0} · {v1})'**
  String alistamientoDeProduccionVarVar(String v0, String v1);

  /// No description provided for @almacenadaDirectamenteEnElServidorPuedes.
  ///
  /// In es, this message translates to:
  /// **'Almacenada directamente en el servidor. Puedes reemplazarla o eliminarla cuando lo necesites.'**
  String get almacenadaDirectamenteEnElServidorPuedes;

  /// No description provided for @almacenadoConCifradoBcryptUsadoPara.
  ///
  /// In es, this message translates to:
  /// **'Almacenado con cifrado bcrypt. Usado para autorizar operaciones sensibles.'**
  String get almacenadoConCifradoBcryptUsadoPara;

  /// No description provided for @altoContraste.
  ///
  /// In es, this message translates to:
  /// **'Alto contraste'**
  String get altoContraste;

  /// No description provided for @ambiente.
  ///
  /// In es, this message translates to:
  /// **'Ambiente'**
  String get ambiente;

  /// No description provided for @amplia.
  ///
  /// In es, this message translates to:
  /// **'Amplia'**
  String get amplia;

  /// No description provided for @analisisMultiSede.
  ///
  /// In es, this message translates to:
  /// **'Análisis Multi-Sede'**
  String get analisisMultiSede;

  /// No description provided for @analiticaBiYFinanzas.
  ///
  /// In es, this message translates to:
  /// **'Analítica BI y Finanzas'**
  String get analiticaBiYFinanzas;

  /// No description provided for @analizaSedesPideTrasladosOEjecuta.
  ///
  /// In es, this message translates to:
  /// **'Analiza sedes, pide traslados o ejecuta un cambio...'**
  String get analizaSedesPideTrasladosOEjecuta;

  /// No description provided for @analizandoSedesYEjecutandoHerramientas.
  ///
  /// In es, this message translates to:
  /// **'Analizando sedes y ejecutando herramientas...'**
  String get analizandoSedesYEjecutandoHerramientas;

  /// No description provided for @anterior.
  ///
  /// In es, this message translates to:
  /// **'Anterior'**
  String get anterior;

  /// No description provided for @antesDespues.
  ///
  /// In es, this message translates to:
  /// **'Antes / Después'**
  String get antesDespues;

  /// No description provided for @anular.
  ///
  /// In es, this message translates to:
  /// **'Anular'**
  String get anular;

  /// No description provided for @anularYEliminarVenta.
  ///
  /// In es, this message translates to:
  /// **'Anular y Eliminar Venta'**
  String get anularYEliminarVenta;

  /// No description provided for @anadirANegocios.
  ///
  /// In es, this message translates to:
  /// **'Añadir a negocios'**
  String get anadirANegocios;

  /// No description provided for @anadirCampo.
  ///
  /// In es, this message translates to:
  /// **'Añadir Campo'**
  String get anadirCampo;

  /// No description provided for @anadirEtapa.
  ///
  /// In es, this message translates to:
  /// **'Añadir etapa'**
  String get anadirEtapa;

  /// No description provided for @anadirEtapaAEsteProceso.
  ///
  /// In es, this message translates to:
  /// **'Añadir etapa a este proceso'**
  String get anadirEtapaAEsteProceso;

  /// No description provided for @anadirTambienAEstosNegocios.
  ///
  /// In es, this message translates to:
  /// **'Añadir también a estos negocios'**
  String get anadirTambienAEstosNegocios;

  /// No description provided for @anoActual.
  ///
  /// In es, this message translates to:
  /// **'Año actual'**
  String get anoActual;

  /// No description provided for @aparienciaBaseRestaurada.
  ///
  /// In es, this message translates to:
  /// **'Apariencia base restaurada'**
  String get aparienciaBaseRestaurada;

  /// No description provided for @aparienciaPersonal.
  ///
  /// In es, this message translates to:
  /// **'Apariencia Personal'**
  String get aparienciaPersonal;

  /// No description provided for @apellido.
  ///
  /// In es, this message translates to:
  /// **'Apellido *'**
  String get apellido;

  /// No description provided for @apiBackend.
  ///
  /// In es, this message translates to:
  /// **'API Backend'**
  String get apiBackend;

  /// No description provided for @apiKeyActiva.
  ///
  /// In es, this message translates to:
  /// **'API KEY ACTIVA'**
  String get apiKeyActiva;

  /// No description provided for @apiKeyCopiada.
  ///
  /// In es, this message translates to:
  /// **'API Key copiada.'**
  String get apiKeyCopiada;

  /// No description provided for @apiKeyDeGroqPendiente.
  ///
  /// In es, this message translates to:
  /// **'API Key de Groq pendiente'**
  String get apiKeyDeGroqPendiente;

  /// No description provided for @apiKeyGeneradaCopialaAhoraNo.
  ///
  /// In es, this message translates to:
  /// **'API Key generada. Cópiala ahora (no volverá a mostrarse).'**
  String get apiKeyGeneradaCopialaAhoraNo;

  /// No description provided for @apiKeyPropiaDeGroqByok.
  ///
  /// In es, this message translates to:
  /// **'API Key propia de Groq (BYOK opcional · cifrada con Fernet)'**
  String get apiKeyPropiaDeGroqByok;

  /// No description provided for @apiKeyRevocada.
  ///
  /// In es, this message translates to:
  /// **'API Key revocada.'**
  String get apiKeyRevocada;

  /// No description provided for @apiKeysCorporativasN8nZapierMake.
  ///
  /// In es, this message translates to:
  /// **'API Keys Corporativas (n8n · Zapier · Make · Integraciones)'**
  String get apiKeysCorporativasN8nZapierMake;

  /// No description provided for @apiKeysYWebhooks.
  ///
  /// In es, this message translates to:
  /// **'API Keys y Webhooks'**
  String get apiKeysYWebhooks;

  /// No description provided for @aplicacionYNegociosGuardadosParaTrabajar.
  ///
  /// In es, this message translates to:
  /// **'Aplicación y negocios guardados para trabajar sin internet.'**
  String get aplicacionYNegociosGuardadosParaTrabajar;

  /// No description provided for @aplicando.
  ///
  /// In es, this message translates to:
  /// **'Aplicando...'**
  String get aplicando;

  /// No description provided for @aplicar.
  ///
  /// In es, this message translates to:
  /// **'Aplicar'**
  String get aplicar;

  /// No description provided for @appDeEscritorioActivaHazClic.
  ///
  /// In es, this message translates to:
  /// **'App de Escritorio activa · Haz clic para gestionar caché Offline'**
  String get appDeEscritorioActivaHazClic;

  /// No description provided for @appDeEscritorioActivaEnEste.
  ///
  /// In es, this message translates to:
  /// **'App de Escritorio activa en este equipo'**
  String get appDeEscritorioActivaEnEste;

  /// No description provided for @appMovil.
  ///
  /// In es, this message translates to:
  /// **'App Móvil'**
  String get appMovil;

  /// No description provided for @appOffline.
  ///
  /// In es, this message translates to:
  /// **'App Offline'**
  String get appOffline;

  /// No description provided for @appPc.
  ///
  /// In es, this message translates to:
  /// **'App PC'**
  String get appPc;

  /// No description provided for @aprobacionRequeridaElMontoSuperaVar.
  ///
  /// In es, this message translates to:
  /// **'Aprobación requerida: el monto supera \${v0}'**
  String aprobacionRequeridaElMontoSuperaVar(String v0);

  /// No description provided for @aprobacionRequeridaHanPasadoVarDias.
  ///
  /// In es, this message translates to:
  /// **'Aprobación requerida: han pasado {v0} días desde la venta (máx. sin PIN: {v1} días)'**
  String aprobacionRequeridaHanPasadoVarDias(String v0, String v1);

  /// No description provided for @aprobada.
  ///
  /// In es, this message translates to:
  /// **'Aprobada'**
  String get aprobada;

  /// No description provided for @aprobar.
  ///
  /// In es, this message translates to:
  /// **'Aprobar'**
  String get aprobar;

  /// No description provided for @aprovisionaUnNuevoTenantConMarca.
  ///
  /// In es, this message translates to:
  /// **'Aprovisiona un nuevo tenant con marca, industria, negocio inicial y matriz de acceso.'**
  String get aprovisionaUnNuevoTenantConMarca;

  /// No description provided for @archivoCsvVarDescargado.
  ///
  /// In es, this message translates to:
  /// **'Archivo CSV ({v0}) descargado.'**
  String archivoCsvVarDescargado(String v0);

  /// No description provided for @archivoExportadoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Archivo exportado correctamente'**
  String get archivoExportadoCorrectamente;

  /// No description provided for @arriendo.
  ///
  /// In es, this message translates to:
  /// **'Arriendo'**
  String get arriendo;

  /// No description provided for @articulo.
  ///
  /// In es, this message translates to:
  /// **'ARTÍCULO'**
  String get articulo;

  /// No description provided for @articulos.
  ///
  /// In es, this message translates to:
  /// **'Artículos'**
  String get articulos;

  /// No description provided for @articulosMasVendidosEnAnaliticaBi.
  ///
  /// In es, this message translates to:
  /// **'Artículos más vendidos en Analítica BI'**
  String get articulosMasVendidosEnAnaliticaBi;

  /// No description provided for @asignaNegociosSeleccionaUnPerfilRapido.
  ///
  /// In es, this message translates to:
  /// **'Asigna negocios, selecciona un perfil rápido o personaliza cada módulo y acción'**
  String get asignaNegociosSeleccionaUnPerfilRapido;

  /// No description provided for @asistenteIaFlotanteConGroqPara.
  ///
  /// In es, this message translates to:
  /// **'Asistente IA flotante con Groq para consultar y operar el sistema en lenguaje natural'**
  String get asistenteIaFlotanteConGroqPara;

  /// No description provided for @atributosPersonalizadosDeIndustria.
  ///
  /// In es, this message translates to:
  /// **'Atributos Personalizados de Industria'**
  String get atributosPersonalizadosDeIndustria;

  /// No description provided for @auditoria360.
  ///
  /// In es, this message translates to:
  /// **'Auditoría 360'**
  String get auditoria360;

  /// No description provided for @auditoriaDeLaPlataforma.
  ///
  /// In es, this message translates to:
  /// **'Auditoría de la plataforma'**
  String get auditoriaDeLaPlataforma;

  /// No description provided for @auditoriaYTrazabilidad.
  ///
  /// In es, this message translates to:
  /// **'Auditoría y Trazabilidad'**
  String get auditoriaYTrazabilidad;

  /// No description provided for @aunNoHasCreadoNingunEncargado.
  ///
  /// In es, this message translates to:
  /// **'Aún no has creado ningún encargado'**
  String get aunNoHasCreadoNingunEncargado;

  /// No description provided for @aunNoHasGeneradoLinksDe.
  ///
  /// In es, this message translates to:
  /// **'Aún no has generado links de pago en esta sede. Haz clic en'**
  String get aunNoHasGeneradoLinksDe;

  /// No description provided for @aunNoHayDuenosContratadosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'Aún no hay dueños contratados registrados.'**
  String get aunNoHayDuenosContratadosRegistrados;

  /// No description provided for @aunNoHayReglasGuardadasDile.
  ///
  /// In es, this message translates to:
  /// **'Aún no hay reglas guardadas. Dile al copiloto algo como:'**
  String get aunNoHayReglasGuardadasDile;

  /// No description provided for @aunNoHayResolucionesORangos.
  ///
  /// In es, this message translates to:
  /// **'Aún no hay resoluciones o rangos sincronizados para esta sede.'**
  String get aunNoHayResolucionesORangos;

  /// No description provided for @aunNoHayTransaccionesOmnicanalesRegistradas.
  ///
  /// In es, this message translates to:
  /// **'Aún no hay transacciones omnicanales registradas.'**
  String get aunNoHayTransaccionesOmnicanalesRegistradas;

  /// No description provided for @aunNoSeHanEmitidoDocumentos.
  ///
  /// In es, this message translates to:
  /// **'Aún no se han emitido documentos electrónicos en esta sede.'**
  String get aunNoSeHanEmitidoDocumentos;

  /// No description provided for @aunNoSeHanRegistradoAbonos.
  ///
  /// In es, this message translates to:
  /// **'Aún no se han registrado abonos'**
  String get aunNoSeHanRegistradoAbonos;

  /// No description provided for @aunNoTienesNegociosCreados.
  ///
  /// In es, this message translates to:
  /// **'Aún no tienes negocios creados.'**
  String get aunNoTienesNegociosCreados;

  /// No description provided for @aunSinConexionAInternetLas.
  ///
  /// In es, this message translates to:
  /// **'Aún sin conexión a internet. Las ventas siguen seguras en cola.'**
  String get aunSinConexionAInternetLas;

  /// No description provided for @auto.
  ///
  /// In es, this message translates to:
  /// **'Auto'**
  String get auto;

  /// No description provided for @autoDesdeUn.
  ///
  /// In es, this message translates to:
  /// **'Auto desde (UN)'**
  String get autoDesdeUn;

  /// No description provided for @autoGenerarDesdeMarca.
  ///
  /// In es, this message translates to:
  /// **'Auto-generar desde marca'**
  String get autoGenerarDesdeMarca;

  /// No description provided for @automatico.
  ///
  /// In es, this message translates to:
  /// **'Automático'**
  String get automatico;

  /// No description provided for @automaticoManual.
  ///
  /// In es, this message translates to:
  /// **'Automático / Manual'**
  String get automaticoManual;

  /// No description provided for @automaticoDelProducto.
  ///
  /// In es, this message translates to:
  /// **'Automático del producto'**
  String get automaticoDelProducto;

  /// No description provided for @automatizacionesYSmtp.
  ///
  /// In es, this message translates to:
  /// **'Automatizaciones y SMTP'**
  String get automatizacionesYSmtp;

  /// No description provided for @automax.
  ///
  /// In es, this message translates to:
  /// **'automax'**
  String get automax;

  /// No description provided for @avisarPorWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Avisar por WhatsApp'**
  String get avisarPorWhatsapp;

  /// No description provided for @ayer.
  ///
  /// In es, this message translates to:
  /// **'Ayer'**
  String get ayer;

  /// No description provided for @backupBd.
  ///
  /// In es, this message translates to:
  /// **'Backup BD'**
  String get backupBd;

  /// No description provided for @backupDescargadoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Backup descargado correctamente'**
  String get backupDescargadoCorrectamente;

  /// No description provided for @backupsDeBd.
  ///
  /// In es, this message translates to:
  /// **'Backups de BD'**
  String get backupsDeBd;

  /// No description provided for @bajar.
  ///
  /// In es, this message translates to:
  /// **'Bajar'**
  String get bajar;

  /// No description provided for @balanceNeto.
  ///
  /// In es, this message translates to:
  /// **'Balance neto'**
  String get balanceNeto;

  /// No description provided for @balanceNeto2.
  ///
  /// In es, this message translates to:
  /// **'Balance Neto'**
  String get balanceNeto2;

  /// No description provided for @balanceNetoIvaVar.
  ///
  /// In es, this message translates to:
  /// **'Balance neto IVA: {v0}'**
  String balanceNetoIvaVar(String v0);

  /// No description provided for @barraLateral.
  ///
  /// In es, this message translates to:
  /// **'Barra lateral'**
  String get barraLateral;

  /// No description provided for @barraLateral2.
  ///
  /// In es, this message translates to:
  /// **'Barra Lateral'**
  String get barraLateral2;

  /// No description provided for @base.
  ///
  /// In es, this message translates to:
  /// **'Base'**
  String get base;

  /// No description provided for @baseSinVencimiento.
  ///
  /// In es, this message translates to:
  /// **'BASE SIN VENCIMIENTO'**
  String get baseSinVencimiento;

  /// No description provided for @baseVar.
  ///
  /// In es, this message translates to:
  /// **'Base: {v0}'**
  String baseVar(String v0);

  /// No description provided for @basicoPosInventario.
  ///
  /// In es, this message translates to:
  /// **'Básico (POS + Inventario)'**
  String get basicoPosInventario;

  /// No description provided for @biRun.
  ///
  /// In es, this message translates to:
  /// **'Ejecutar Reporte'**
  String get biRun;

  /// No description provided for @biSave.
  ///
  /// In es, this message translates to:
  /// **'Guardar Reporte'**
  String get biSave;

  /// No description provided for @biSubtitle.
  ///
  /// In es, this message translates to:
  /// **'Crea gráficas y tablas cruzadas personalizadas, guárdalas y expórtalas a Excel.'**
  String get biSubtitle;

  /// No description provided for @biTitle.
  ///
  /// In es, this message translates to:
  /// **'Constructor Visual de Reportes BI'**
  String get biTitle;

  /// No description provided for @bitacoraInmutableDeAccesosCreacionesEdiciones.
  ///
  /// In es, this message translates to:
  /// **'Bitácora inmutable de accesos, creaciones, ediciones y eliminaciones con comparativo antes/después.'**
  String get bitacoraInmutableDeAccesosCreacionesEdiciones;

  /// No description provided for @bloqueaAutomaticamenteElIngresoYSesiones.
  ///
  /// In es, this message translates to:
  /// **'Bloquea automáticamente el ingreso y sesiones de empleados fuera de los días y horas autorizadas.'**
  String get bloqueaAutomaticamenteElIngresoYSesiones;

  /// No description provided for @bloqueaCobrarAConsumidorFinalSi.
  ///
  /// In es, this message translates to:
  /// **'Bloquea cobrar a \"Consumidor Final\" si necesitas fidelización o facturación nominal.'**
  String get bloqueaCobrarAConsumidorFinalSi;

  /// No description provided for @bloqueaTemporalmenteEstaTerminalWeb.
  ///
  /// In es, this message translates to:
  /// **'Bloquea temporalmente esta terminal web'**
  String get bloqueaTemporalmenteEstaTerminalWeb;

  /// No description provided for @bloqueado.
  ///
  /// In es, this message translates to:
  /// **'Bloqueado'**
  String get bloqueado;

  /// No description provided for @bloquearVentasPorDebajoDelPrecio.
  ///
  /// In es, this message translates to:
  /// **'Bloquear ventas por debajo del precio de costo'**
  String get bloquearVentasPorDebajoDelPrecio;

  /// No description provided for @bodegaIndependiente.
  ///
  /// In es, this message translates to:
  /// **'Bodega independiente'**
  String get bodegaIndependiente;

  /// No description provided for @bodegueroInventario.
  ///
  /// In es, this message translates to:
  /// **'Bodeguero / Inventario'**
  String get bodegueroInventario;

  /// No description provided for @bordes.
  ///
  /// In es, this message translates to:
  /// **'Bordes'**
  String get bordes;

  /// No description provided for @borradorCotizacion.
  ///
  /// In es, this message translates to:
  /// **'Borrador / Cotización'**
  String get borradorCotizacion;

  /// No description provided for @botoneraRapidaDeFavoritos.
  ///
  /// In es, this message translates to:
  /// **'Botonera Rápida de Favoritos ('**
  String get botoneraRapidaDeFavoritos;

  /// No description provided for @buscando.
  ///
  /// In es, this message translates to:
  /// **'Buscando...'**
  String get buscando;

  /// No description provided for @buscarVar.
  ///
  /// In es, this message translates to:
  /// **'Buscar {v0}...'**
  String buscarVar(String v0);

  /// No description provided for @buscarAccion.
  ///
  /// In es, this message translates to:
  /// **'Buscar acción...'**
  String get buscarAccion;

  /// No description provided for @buscarCategoria.
  ///
  /// In es, this message translates to:
  /// **'Buscar categoría...'**
  String get buscarCategoria;

  /// No description provided for @buscarClienteDocumentoOTelefono.
  ///
  /// In es, this message translates to:
  /// **'Buscar cliente, documento o teléfono...'**
  String get buscarClienteDocumentoOTelefono;

  /// No description provided for @buscarCliente.
  ///
  /// In es, this message translates to:
  /// **'Buscar cliente...'**
  String get buscarCliente;

  /// No description provided for @buscarDireccionOCiudadEnOpenstreetmap.
  ///
  /// In es, this message translates to:
  /// **'Buscar dirección o ciudad en OpenStreetMap...'**
  String get buscarDireccionOCiudadEnOpenstreetmap;

  /// No description provided for @buscarDuenoOMarca.
  ///
  /// In es, this message translates to:
  /// **'Buscar dueño o marca...'**
  String get buscarDuenoOMarca;

  /// No description provided for @buscarDuenoMarcaIndustriaOCorreo.
  ///
  /// In es, this message translates to:
  /// **'Buscar dueño, marca, industria o correo...'**
  String get buscarDuenoMarcaIndustriaOCorreo;

  /// No description provided for @buscarDueno.
  ///
  /// In es, this message translates to:
  /// **'Buscar dueño...'**
  String get buscarDueno;

  /// No description provided for @buscarEntidad.
  ///
  /// In es, this message translates to:
  /// **'Buscar entidad...'**
  String get buscarEntidad;

  /// No description provided for @buscarEstado.
  ///
  /// In es, this message translates to:
  /// **'Buscar estado...'**
  String get buscarEstado;

  /// No description provided for @buscarEstilo.
  ///
  /// In es, this message translates to:
  /// **'Buscar estilo...'**
  String get buscarEstilo;

  /// No description provided for @buscarFolioClienteONotas.
  ///
  /// In es, this message translates to:
  /// **'Buscar folio, cliente o notas...'**
  String get buscarFolioClienteONotas;

  /// No description provided for @buscarMarca.
  ///
  /// In es, this message translates to:
  /// **'Buscar marca...'**
  String get buscarMarca;

  /// No description provided for @buscarModelo.
  ///
  /// In es, this message translates to:
  /// **'Buscar modelo...'**
  String get buscarModelo;

  /// No description provided for @buscarModo.
  ///
  /// In es, this message translates to:
  /// **'Buscar modo...'**
  String get buscarModo;

  /// No description provided for @buscarModuloODueno.
  ///
  /// In es, this message translates to:
  /// **'Buscar módulo o dueño...'**
  String get buscarModuloODueno;

  /// No description provided for @buscarMoneda.
  ///
  /// In es, this message translates to:
  /// **'Buscar moneda...'**
  String get buscarMoneda;

  /// No description provided for @buscarNegocioODueno.
  ///
  /// In es, this message translates to:
  /// **'Buscar negocio o dueño...'**
  String get buscarNegocioODueno;

  /// No description provided for @buscarNegocio.
  ///
  /// In es, this message translates to:
  /// **'Buscar negocio...'**
  String get buscarNegocio;

  /// No description provided for @buscarOpcion.
  ///
  /// In es, this message translates to:
  /// **'Buscar opción...'**
  String get buscarOpcion;

  /// No description provided for @buscarPeriodo.
  ///
  /// In es, this message translates to:
  /// **'Buscar período...'**
  String get buscarPeriodo;

  /// No description provided for @buscarPorIdDeVentaO.
  ///
  /// In es, this message translates to:
  /// **'Buscar por ID de venta o factura...'**
  String get buscarPorIdDeVentaO;

  /// No description provided for @buscarPorNombreDelRepuestoSku.
  ///
  /// In es, this message translates to:
  /// **'Buscar por nombre del repuesto, SKU, código, referencia o modelo...'**
  String get buscarPorNombreDelRepuestoSku;

  /// No description provided for @buscarPorNombreOSku.
  ///
  /// In es, this message translates to:
  /// **'Buscar por nombre o SKU...'**
  String get buscarPorNombreOSku;

  /// No description provided for @buscarPorNombreSkuOEscanear.
  ///
  /// In es, this message translates to:
  /// **'Buscar por nombre, SKU o escanear código de barras... (F2)'**
  String get buscarPorNombreSkuOEscanear;

  /// No description provided for @buscarPorUsuarioCorreoIpCiudad.
  ///
  /// In es, this message translates to:
  /// **'Buscar por usuario, correo, IP, ciudad o departamento...'**
  String get buscarPorUsuarioCorreoIpCiudad;

  /// No description provided for @buscarProductoReferenciaOMarca.
  ///
  /// In es, this message translates to:
  /// **'Buscar producto, referencia o marca...'**
  String get buscarProductoReferenciaOMarca;

  /// No description provided for @buscarProveedorNitOContacto.
  ///
  /// In es, this message translates to:
  /// **'Buscar proveedor, NIT o contacto...'**
  String get buscarProveedorNitOContacto;

  /// No description provided for @buscarProveedor.
  ///
  /// In es, this message translates to:
  /// **'Buscar proveedor...'**
  String get buscarProveedor;

  /// No description provided for @buscarSede.
  ///
  /// In es, this message translates to:
  /// **'Buscar sede...'**
  String get buscarSede;

  /// No description provided for @buscarStockCercano.
  ///
  /// In es, this message translates to:
  /// **'Buscar Stock Cercano'**
  String get buscarStockCercano;

  /// No description provided for @buscarStockMasCercano.
  ///
  /// In es, this message translates to:
  /// **'Buscar Stock Más Cercano'**
  String get buscarStockMasCercano;

  /// No description provided for @buscarTextoEnAccionProductoFactura.
  ///
  /// In es, this message translates to:
  /// **'Buscar texto en acción, producto, factura, IP o cambios (presiona Enter)...'**
  String get buscarTextoEnAccionProductoFactura;

  /// No description provided for @cabeceraPropiaDeSede.
  ///
  /// In es, this message translates to:
  /// **'Cabecera propia de sede'**
  String get cabeceraPropiaDeSede;

  /// No description provided for @cadaCambioSeAplicaYGuarda.
  ///
  /// In es, this message translates to:
  /// **'Cada cambio se aplica y guarda en tiempo real sin necesidad de confirmar.'**
  String get cadaCambioSeAplicaYGuarda;

  /// No description provided for @cadaSedeQuedaConectadaATus.
  ///
  /// In es, this message translates to:
  /// **'Cada sede queda conectada a tus marcas, categorías, permisos de equipo y reportes consolidados en tiempo real.'**
  String get cadaSedeQuedaConectadaATus;

  /// No description provided for @cajaYStock.
  ///
  /// In es, this message translates to:
  /// **'Caja y Stock'**
  String get cajaYStock;

  /// No description provided for @cajeroPuntoDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Cajero / Punto de Venta'**
  String get cajeroPuntoDeVenta;

  /// No description provided for @calculandoDistancias.
  ///
  /// In es, this message translates to:
  /// **'Calculando distancias...'**
  String get calculandoDistancias;

  /// No description provided for @calculandoMetricasConsolidadas.
  ///
  /// In es, this message translates to:
  /// **'Calculando métricas consolidadas...'**
  String get calculandoMetricasConsolidadas;

  /// No description provided for @calculando.
  ///
  /// In es, this message translates to:
  /// **'Calculando...'**
  String get calculando;

  /// No description provided for @calle102030Ciudad.
  ///
  /// In es, this message translates to:
  /// **'Calle 10 # 20-30, Ciudad'**
  String get calle102030Ciudad;

  /// No description provided for @cambiaTuContrasenaInicial.
  ///
  /// In es, this message translates to:
  /// **'Cambia tu Contraseña Inicial'**
  String get cambiaTuContrasenaInicial;

  /// No description provided for @cambiarVar.
  ///
  /// In es, this message translates to:
  /// **'Cambiar {v0}'**
  String cambiarVar(String v0);

  /// No description provided for @cambiarAEspanol.
  ///
  /// In es, this message translates to:
  /// **'Cambiar a Español'**
  String get cambiarAEspanol;

  /// No description provided for @cambiarContrasena.
  ///
  /// In es, this message translates to:
  /// **'Cambiar contraseña'**
  String get cambiarContrasena;

  /// No description provided for @cambiarContrasena2.
  ///
  /// In es, this message translates to:
  /// **'Cambiar Contraseña'**
  String get cambiarContrasena2;

  /// No description provided for @cambiarCorreo.
  ///
  /// In es, this message translates to:
  /// **'Cambiar Correo'**
  String get cambiarCorreo;

  /// No description provided for @cambiarFoto.
  ///
  /// In es, this message translates to:
  /// **'Cambiar foto'**
  String get cambiarFoto;

  /// No description provided for @cambio.
  ///
  /// In es, this message translates to:
  /// **'cambio'**
  String get cambio;

  /// No description provided for @cambioDeContrasena.
  ///
  /// In es, this message translates to:
  /// **'Cambio de contraseña'**
  String get cambioDeContrasena;

  /// No description provided for @cambiosHoy.
  ///
  /// In es, this message translates to:
  /// **'Cambios hoy'**
  String get cambiosHoy;

  /// No description provided for @cambiosInstantaneos.
  ///
  /// In es, this message translates to:
  /// **'Cambios instantáneos'**
  String get cambiosInstantaneos;

  /// No description provided for @campo.
  ///
  /// In es, this message translates to:
  /// **'Campo'**
  String get campo;

  /// No description provided for @camposDeRepuestosOemModelo.
  ///
  /// In es, this message translates to:
  /// **'Campos de Repuestos (OEM/Modelo)'**
  String get camposDeRepuestosOemModelo;

  /// No description provided for @camposEImpresionEtiquetas.
  ///
  /// In es, this message translates to:
  /// **'Campos e Impresión Etiquetas'**
  String get camposEImpresionEtiquetas;

  /// No description provided for @camposEspecializadosDeRepuestosAutomotricesMoto.
  ///
  /// In es, this message translates to:
  /// **'Campos especializados de repuestos automotrices/moto'**
  String get camposEspecializadosDeRepuestosAutomotricesMoto;

  /// No description provided for @camposModificadosAntesVsDespues.
  ///
  /// In es, this message translates to:
  /// **'Campos modificados (Antes vs Después)'**
  String get camposModificadosAntesVsDespues;

  /// No description provided for @camposPersonalizadosDeCliente.
  ///
  /// In es, this message translates to:
  /// **'Campos personalizados de cliente'**
  String get camposPersonalizadosDeCliente;

  /// No description provided for @camposPersonalizadosPorIndustriaProductosClientes.
  ///
  /// In es, this message translates to:
  /// **'Campos Personalizados por Industria (Productos, Clientes y Ventas)'**
  String get camposPersonalizadosPorIndustriaProductosClientes;

  /// No description provided for @canalesConectados.
  ///
  /// In es, this message translates to:
  /// **'Canales conectados'**
  String get canalesConectados;

  /// No description provided for @cancelar.
  ///
  /// In es, this message translates to:
  /// **'Cancelar'**
  String get cancelar;

  /// No description provided for @cancelarLink.
  ///
  /// In es, this message translates to:
  /// **'Cancelar link'**
  String get cancelarLink;

  /// No description provided for @canjeandoVarPuntosVar.
  ///
  /// In es, this message translates to:
  /// **'Canjeando {v0} puntos (-{v1}).'**
  String canjeandoVarPuntosVar(String v0, String v1);

  /// No description provided for @canjear.
  ///
  /// In es, this message translates to:
  /// **'Canjear'**
  String get canjear;

  /// No description provided for @cant.
  ///
  /// In es, this message translates to:
  /// **'Cant.'**
  String get cant;

  /// No description provided for @cantADevolver.
  ///
  /// In es, this message translates to:
  /// **'Cant. a devolver:'**
  String get cantADevolver;

  /// No description provided for @cantidadAAbonar.
  ///
  /// In es, this message translates to:
  /// **'Cantidad a abonar (\$)'**
  String get cantidadAAbonar;

  /// No description provided for @cantidadAIngresar.
  ///
  /// In es, this message translates to:
  /// **'Cantidad a Ingresar'**
  String get cantidadAIngresar;

  /// No description provided for @cantidadDeCopias.
  ///
  /// In es, this message translates to:
  /// **'Cantidad de copias'**
  String get cantidadDeCopias;

  /// No description provided for @cantidadDeRegistros.
  ///
  /// In es, this message translates to:
  /// **'Cantidad de Registros'**
  String get cantidadDeRegistros;

  /// No description provided for @cantidadEnCarrito.
  ///
  /// In es, this message translates to:
  /// **'Cantidad en carrito'**
  String get cantidadEnCarrito;

  /// No description provided for @capitalInvertido.
  ///
  /// In es, this message translates to:
  /// **'Capital invertido'**
  String get capitalInvertido;

  /// No description provided for @capitalInvertidoACostoFrenteA.
  ///
  /// In es, this message translates to:
  /// **'Capital invertido a costo frente a valor comercial disponible en cada negocio'**
  String get capitalInvertidoACostoFrenteA;

  /// No description provided for @cargandoCatalogoEnLinea.
  ///
  /// In es, this message translates to:
  /// **'Cargando catálogo en línea...'**
  String get cargandoCatalogoEnLinea;

  /// No description provided for @cargandoClientesYAdministradoresContratados.
  ///
  /// In es, this message translates to:
  /// **'Cargando clientes y administradores contratados...'**
  String get cargandoClientesYAdministradoresContratados;

  /// No description provided for @cargandoContextoDeLaSede.
  ///
  /// In es, this message translates to:
  /// **'Cargando contexto de la sede...'**
  String get cargandoContextoDeLaSede;

  /// No description provided for @cargandoDisponibilidadDeInventario.
  ///
  /// In es, this message translates to:
  /// **'Cargando disponibilidad de inventario...'**
  String get cargandoDisponibilidadDeInventario;

  /// No description provided for @cargandoDocumentos.
  ///
  /// In es, this message translates to:
  /// **'Cargando documentos...'**
  String get cargandoDocumentos;

  /// No description provided for @cargandoEncargados.
  ///
  /// In es, this message translates to:
  /// **'Cargando encargados...'**
  String get cargandoEncargados;

  /// No description provided for @cargandoEnlaces.
  ///
  /// In es, this message translates to:
  /// **'Cargando enlaces...'**
  String get cargandoEnlaces;

  /// No description provided for @cargandoGestorDePermisosDeEmpleados.
  ///
  /// In es, this message translates to:
  /// **'Cargando gestor de permisos de empleados...'**
  String get cargandoGestorDePermisosDeEmpleados;

  /// No description provided for @cargandoHistorialDeSesiones.
  ///
  /// In es, this message translates to:
  /// **'Cargando historial de sesiones...'**
  String get cargandoHistorialDeSesiones;

  /// No description provided for @cargandoInformacionDePlataforma.
  ///
  /// In es, this message translates to:
  /// **'Cargando información de plataforma...'**
  String get cargandoInformacionDePlataforma;

  /// No description provided for @cargandoInventario.
  ///
  /// In es, this message translates to:
  /// **'Cargando inventario...'**
  String get cargandoInventario;

  /// No description provided for @cargandoParametrizacionOperativa.
  ///
  /// In es, this message translates to:
  /// **'Cargando parametrización operativa...'**
  String get cargandoParametrizacionOperativa;

  /// No description provided for @cargandoPasarelaDePagoSegura.
  ///
  /// In es, this message translates to:
  /// **'Cargando pasarela de pago segura...'**
  String get cargandoPasarelaDePagoSegura;

  /// No description provided for @cargandoPerfilDelSistema.
  ///
  /// In es, this message translates to:
  /// **'Cargando perfil del sistema...'**
  String get cargandoPerfilDelSistema;

  /// No description provided for @cargandoRegistrosDeAuditoria.
  ///
  /// In es, this message translates to:
  /// **'Cargando registros de auditoría...'**
  String get cargandoRegistrosDeAuditoria;

  /// No description provided for @cargandoSedesYPermisos.
  ///
  /// In es, this message translates to:
  /// **'Cargando sedes y permisos...'**
  String get cargandoSedesYPermisos;

  /// No description provided for @cargandoVentas.
  ///
  /// In es, this message translates to:
  /// **'Cargando ventas...'**
  String get cargandoVentas;

  /// No description provided for @cargando.
  ///
  /// In es, this message translates to:
  /// **'Cargando...'**
  String get cargando;

  /// No description provided for @carritoDeVentasFacturacionCobroE.
  ///
  /// In es, this message translates to:
  /// **'Carrito de ventas, facturación, cobro e historial de ventas'**
  String get carritoDeVentasFacturacionCobroE;

  /// No description provided for @catalogoNoDisponible.
  ///
  /// In es, this message translates to:
  /// **'Catálogo no disponible'**
  String get catalogoNoDisponible;

  /// No description provided for @catalogoPublicoActivo.
  ///
  /// In es, this message translates to:
  /// **'Catálogo Público Activo'**
  String get catalogoPublicoActivo;

  /// No description provided for @catalogoPublicoYMiniTiendaOnline.
  ///
  /// In es, this message translates to:
  /// **'Catálogo Público y Mini-Tienda Online'**
  String get catalogoPublicoYMiniTiendaOnline;

  /// No description provided for @catalogoPublicoYPortalB2b.
  ///
  /// In es, this message translates to:
  /// **'Catálogo Público y Portal B2B'**
  String get catalogoPublicoYPortalB2b;

  /// No description provided for @catalogosPagosGastos.
  ///
  /// In es, this message translates to:
  /// **'Catálogos (Pagos / Gastos)'**
  String get catalogosPagosGastos;

  /// No description provided for @categoria.
  ///
  /// In es, this message translates to:
  /// **'Categoría'**
  String get categoria;

  /// No description provided for @categoriaMarca.
  ///
  /// In es, this message translates to:
  /// **'Categoría / Marca'**
  String get categoriaMarca;

  /// No description provided for @categoriaActualizadaExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Categoría actualizada exitosamente'**
  String get categoriaActualizadaExitosamente;

  /// No description provided for @categoriaCreadaExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Categoría creada exitosamente'**
  String get categoriaCreadaExitosamente;

  /// No description provided for @categoriaDeGasto.
  ///
  /// In es, this message translates to:
  /// **'Categoría de Gasto'**
  String get categoriaDeGasto;

  /// No description provided for @categoriaDeProducto.
  ///
  /// In es, this message translates to:
  /// **'Categoría de Producto'**
  String get categoriaDeProducto;

  /// No description provided for @categoriaEliminada.
  ///
  /// In es, this message translates to:
  /// **'Categoría eliminada'**
  String get categoriaEliminada;

  /// No description provided for @categorias.
  ///
  /// In es, this message translates to:
  /// **'Categorías'**
  String get categorias;

  /// No description provided for @categoriasDeGastos.
  ///
  /// In es, this message translates to:
  /// **'Categorías de Gastos'**
  String get categoriasDeGastos;

  /// No description provided for @cedulaNit.
  ///
  /// In es, this message translates to:
  /// **'Cédula / NIT'**
  String get cedulaNit;

  /// No description provided for @centrado.
  ///
  /// In es, this message translates to:
  /// **'Centrado'**
  String get centrado;

  /// No description provided for @centradoMinimalista.
  ///
  /// In es, this message translates to:
  /// **'Centrado Minimalista'**
  String get centradoMinimalista;

  /// No description provided for @centralizacionDePaisesCiudadesDaneUbicacion.
  ///
  /// In es, this message translates to:
  /// **'Centralización de países, ciudades DANE, ubicación exacta de sedes y stock por cercanía'**
  String get centralizacionDePaisesCiudadesDaneUbicacion;

  /// No description provided for @centroDeAlertas.
  ///
  /// In es, this message translates to:
  /// **'Centro de Alertas'**
  String get centroDeAlertas;

  /// No description provided for @cerradaVar.
  ///
  /// In es, this message translates to:
  /// **'Cerrada · {v0}'**
  String cerradaVar(String v0);

  /// No description provided for @cerradaVar2.
  ///
  /// In es, this message translates to:
  /// **'Cerrada {v0}'**
  String cerradaVar2(String v0);

  /// No description provided for @cerrando.
  ///
  /// In es, this message translates to:
  /// **'Cerrando...'**
  String get cerrando;

  /// No description provided for @cerrar.
  ///
  /// In es, this message translates to:
  /// **'Cerrar'**
  String get cerrar;

  /// No description provided for @cerrarEsc.
  ///
  /// In es, this message translates to:
  /// **'Cerrar (Esc)'**
  String get cerrarEsc;

  /// No description provided for @cerrarLasDemasSesionesVar.
  ///
  /// In es, this message translates to:
  /// **'Cerrar las demás sesiones ({v0})'**
  String cerrarLasDemasSesionesVar(String v0);

  /// No description provided for @cerrarMenu.
  ///
  /// In es, this message translates to:
  /// **'Cerrar menú'**
  String get cerrarMenu;

  /// No description provided for @cerrarSesion.
  ///
  /// In es, this message translates to:
  /// **'Cerrar sesión'**
  String get cerrarSesion;

  /// No description provided for @certificadoVarAplicadoYCifradoEn.
  ///
  /// In es, this message translates to:
  /// **'Certificado {v0} aplicado y cifrado en {v1} sedes.'**
  String certificadoVarAplicadoYCifradoEn(String v0, String v1);

  /// No description provided for @certificadoVarVerificadoYCifradoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Certificado {v0} verificado y cifrado correctamente.'**
  String certificadoVarVerificadoYCifradoCorrectamente(String v0);

  /// No description provided for @certificadoDigitalP12Pfx.
  ///
  /// In es, this message translates to:
  /// **'Certificado Digital (.p12 / .pfx)'**
  String get certificadoDigitalP12Pfx;

  /// No description provided for @cierreDiarioEnVivo.
  ///
  /// In es, this message translates to:
  /// **'Cierre Diario en Vivo ('**
  String get cierreDiarioEnVivo;

  /// No description provided for @cierreDiarioEnviadoAVar.
  ///
  /// In es, this message translates to:
  /// **'Cierre diario enviado a {v0}.'**
  String cierreDiarioEnviadoAVar(String v0);

  /// No description provided for @cierreDiarioProgramadoPorCorreo.
  ///
  /// In es, this message translates to:
  /// **'Cierre diario programado por correo'**
  String get cierreDiarioProgramadoPorCorreo;

  /// No description provided for @ciudad.
  ///
  /// In es, this message translates to:
  /// **'Ciudad'**
  String get ciudad;

  /// No description provided for @ciudadMunicipioDane.
  ///
  /// In es, this message translates to:
  /// **'Ciudad / Municipio DANE'**
  String get ciudadMunicipioDane;

  /// No description provided for @claro.
  ///
  /// In es, this message translates to:
  /// **'Claro'**
  String get claro;

  /// No description provided for @clasico.
  ///
  /// In es, this message translates to:
  /// **'Clásico'**
  String get clasico;

  /// No description provided for @clasificacion.
  ///
  /// In es, this message translates to:
  /// **'Clasificación'**
  String get clasificacion;

  /// No description provided for @clasificacionDeProductosPorCategorias.
  ///
  /// In es, this message translates to:
  /// **'Clasificación de productos por categorías'**
  String get clasificacionDeProductosPorCategorias;

  /// No description provided for @claveTecnicaDianParaCufeDirecto.
  ///
  /// In es, this message translates to:
  /// **'Clave Técnica DIAN (para CUFE Directo)'**
  String get claveTecnicaDianParaCufeDirecto;

  /// No description provided for @claveTemporal.
  ///
  /// In es, this message translates to:
  /// **'Clave temporal:'**
  String get claveTemporal;

  /// No description provided for @clicParaAbrirArrastraACualquier.
  ///
  /// In es, this message translates to:
  /// **'Clic para abrir · Arrastra a cualquier esquina'**
  String get clicParaAbrirArrastraACualquier;

  /// No description provided for @clicParaCopiarElEnlaceDel.
  ///
  /// In es, this message translates to:
  /// **'Clic para copiar el enlace del subdominio'**
  String get clicParaCopiarElEnlaceDel;

  /// No description provided for @clientId.
  ///
  /// In es, this message translates to:
  /// **'Client ID'**
  String get clientId;

  /// No description provided for @clientIdOauth2Factus.
  ///
  /// In es, this message translates to:
  /// **'Client ID OAuth2 Factus'**
  String get clientIdOauth2Factus;

  /// No description provided for @clientSecret.
  ///
  /// In es, this message translates to:
  /// **'Client Secret'**
  String get clientSecret;

  /// No description provided for @clientSecretFactus.
  ///
  /// In es, this message translates to:
  /// **'Client Secret Factus'**
  String get clientSecretFactus;

  /// No description provided for @cliente.
  ///
  /// In es, this message translates to:
  /// **'cliente'**
  String get cliente;

  /// No description provided for @cliente2.
  ///
  /// In es, this message translates to:
  /// **'Cliente'**
  String get cliente2;

  /// No description provided for @clientePago.
  ///
  /// In es, this message translates to:
  /// **'Cliente / Pago'**
  String get clientePago;

  /// No description provided for @clienteActualizado.
  ///
  /// In es, this message translates to:
  /// **'Cliente actualizado'**
  String get clienteActualizado;

  /// No description provided for @clienteEliminado.
  ///
  /// In es, this message translates to:
  /// **'Cliente eliminado'**
  String get clienteEliminado;

  /// No description provided for @clienteGeneral.
  ///
  /// In es, this message translates to:
  /// **'Cliente General'**
  String get clienteGeneral;

  /// No description provided for @clienteRegistradoOpcional.
  ///
  /// In es, this message translates to:
  /// **'Cliente registrado (opcional)'**
  String get clienteRegistradoOpcional;

  /// No description provided for @clienteRegistradoEnVarNegocioS.
  ///
  /// In es, this message translates to:
  /// **'Cliente registrado en {v0} negocio(s)'**
  String clienteRegistradoEnVarNegocioS(String v0);

  /// No description provided for @clienteEmpresaComO900123456.
  ///
  /// In es, this message translates to:
  /// **'cliente@empresa.com o 900123456'**
  String get clienteEmpresaComO900123456;

  /// No description provided for @clientes.
  ///
  /// In es, this message translates to:
  /// **'clientes'**
  String get clientes;

  /// No description provided for @clientes2.
  ///
  /// In es, this message translates to:
  /// **'Clientes'**
  String get clientes2;

  /// No description provided for @clientesDuenos.
  ///
  /// In es, this message translates to:
  /// **'Clientes (Dueños)'**
  String get clientesDuenos;

  /// No description provided for @clientesYProveedores.
  ///
  /// In es, this message translates to:
  /// **'Clientes y Proveedores'**
  String get clientesYProveedores;

  /// No description provided for @clientesYPuntos.
  ///
  /// In es, this message translates to:
  /// **'Clientes y Puntos'**
  String get clientesYPuntos;

  /// No description provided for @cloudErpGestionComercial.
  ///
  /// In es, this message translates to:
  /// **'Cloud ERP · Gestión Comercial'**
  String get cloudErpGestionComercial;

  /// No description provided for @clpPesosChilenos.
  ///
  /// In es, this message translates to:
  /// **'CLP — Pesos Chilenos'**
  String get clpPesosChilenos;

  /// No description provided for @cobaltoEjecutivo.
  ///
  /// In es, this message translates to:
  /// **'Cobalto Ejecutivo'**
  String get cobaltoEjecutivo;

  /// No description provided for @cobraPorWompiPseNequiBre.
  ///
  /// In es, this message translates to:
  /// **'Cobra por Wompi (PSE, Nequi, Bre-B), Mercado Pago o Stripe con registro automático de ventas.'**
  String get cobraPorWompiPseNequiBre;

  /// No description provided for @cobrar.
  ///
  /// In es, this message translates to:
  /// **'Cobrar'**
  String get cobrar;

  /// No description provided for @cobrarVar.
  ///
  /// In es, this message translates to:
  /// **'Cobrar · \${v0}'**
  String cobrarVar(String v0);

  /// No description provided for @cobrarImpuesto.
  ///
  /// In es, this message translates to:
  /// **'Cobrar impuesto'**
  String get cobrarImpuesto;

  /// No description provided for @cobroCartera.
  ///
  /// In es, this message translates to:
  /// **'Cobro Cartera'**
  String get cobroCartera;

  /// No description provided for @cobroDeCarteraDeuda.
  ///
  /// In es, this message translates to:
  /// **'Cobro de cartera / deuda'**
  String get cobroDeCarteraDeuda;

  /// No description provided for @cobroOmnicanalWompiMercadoPagoStripe.
  ///
  /// In es, this message translates to:
  /// **'Cobro omnicanal (Wompi, Mercado Pago, Stripe, PSE, Nequi, Bre-B) y auto-registro de ventas/compras'**
  String get cobroOmnicanalWompiMercadoPagoStripe;

  /// No description provided for @codigo.
  ///
  /// In es, this message translates to:
  /// **'Código *'**
  String get codigo;

  /// No description provided for @codigoConcepto.
  ///
  /// In es, this message translates to:
  /// **'Código / Concepto'**
  String get codigoConcepto;

  /// No description provided for @codigoSku.
  ///
  /// In es, this message translates to:
  /// **'Código / SKU'**
  String get codigoSku;

  /// No description provided for @codigoEnviadoATuCorreo.
  ///
  /// In es, this message translates to:
  /// **'Código enviado a tu correo.'**
  String get codigoEnviadoATuCorreo;

  /// No description provided for @codigoInvalidoOExpirado.
  ///
  /// In es, this message translates to:
  /// **'Código inválido o expirado.'**
  String get codigoInvalidoOExpirado;

  /// No description provided for @codigoMonedaIso.
  ///
  /// In es, this message translates to:
  /// **'Código Moneda (ISO)'**
  String get codigoMonedaIso;

  /// No description provided for @codigoOem.
  ///
  /// In es, this message translates to:
  /// **'Código OEM'**
  String get codigoOem;

  /// No description provided for @codigoOtp.
  ///
  /// In es, this message translates to:
  /// **'Código OTP'**
  String get codigoOtp;

  /// No description provided for @codigoPin6Digitos.
  ///
  /// In es, this message translates to:
  /// **'Código PIN (6 dígitos)'**
  String get codigoPin6Digitos;

  /// No description provided for @codigoSkuPorItem.
  ///
  /// In es, this message translates to:
  /// **'Código SKU por ítem'**
  String get codigoSkuPorItem;

  /// No description provided for @colombiaCo.
  ///
  /// In es, this message translates to:
  /// **'Colombia (CO)'**
  String get colombiaCo;

  /// No description provided for @color.
  ///
  /// In es, this message translates to:
  /// **'Color'**
  String get color;

  /// No description provided for @colorAcento.
  ///
  /// In es, this message translates to:
  /// **'Color Acento'**
  String get colorAcento;

  /// No description provided for @colorAcentoPdf.
  ///
  /// In es, this message translates to:
  /// **'Color acento PDF'**
  String get colorAcentoPdf;

  /// No description provided for @colorDeAcento.
  ///
  /// In es, this message translates to:
  /// **'Color de Acento'**
  String get colorDeAcento;

  /// No description provided for @colorDeCabeceraAcentoPdf.
  ///
  /// In es, this message translates to:
  /// **'Color de cabecera / acento PDF'**
  String get colorDeCabeceraAcentoPdf;

  /// No description provided for @colorPrimario.
  ///
  /// In es, this message translates to:
  /// **'Color Primario'**
  String get colorPrimario;

  /// No description provided for @colorPrincipal.
  ///
  /// In es, this message translates to:
  /// **'Color Principal'**
  String get colorPrincipal;

  /// No description provided for @colores.
  ///
  /// In es, this message translates to:
  /// **'Colores'**
  String get colores;

  /// No description provided for @coloresCompletosDelSistemaModoClaro.
  ///
  /// In es, this message translates to:
  /// **'Colores completos del sistema (Modo Claro y Modo Oscuro)'**
  String get coloresCompletosDelSistemaModoClaro;

  /// No description provided for @coloresDeVar.
  ///
  /// In es, this message translates to:
  /// **'Colores de {v0}'**
  String coloresDeVar(String v0);

  /// No description provided for @columnasVarVar.
  ///
  /// In es, this message translates to:
  /// **'Columnas ({v0}/{v1})'**
  String columnasVarVar(String v0, String v1);

  /// No description provided for @columnasDeFacturasDeVentaFacturas.
  ///
  /// In es, this message translates to:
  /// **'Columnas de facturas de venta, facturas de proveedor, IVA, estado y medio de pago.'**
  String get columnasDeFacturasDeVentaFacturas;

  /// No description provided for @columnasVisibles.
  ///
  /// In es, this message translates to:
  /// **'Columnas visibles'**
  String get columnasVisibles;

  /// No description provided for @comboVarAgregadoAlCarrito.
  ///
  /// In es, this message translates to:
  /// **'Combo «{v0}» agregado al carrito.'**
  String comboVarAgregadoAlCarrito(String v0);

  /// No description provided for @comboKitCreado.
  ///
  /// In es, this message translates to:
  /// **'Combo / Kit creado.'**
  String get comboKitCreado;

  /// No description provided for @comboEliminado.
  ///
  /// In es, this message translates to:
  /// **'Combo eliminado'**
  String get comboEliminado;

  /// No description provided for @combosYKitsDescuentoAutomaticoDe.
  ///
  /// In es, this message translates to:
  /// **'Combos y Kits (Descuento automático de componentes)'**
  String get combosYKitsDescuentoAutomaticoDe;

  /// No description provided for @combos.
  ///
  /// In es, this message translates to:
  /// **'Combos:'**
  String get combos;

  /// No description provided for @comercioGeneralMultiInventario.
  ///
  /// In es, this message translates to:
  /// **'Comercio General / Multi-Inventario'**
  String get comercioGeneralMultiInventario;

  /// No description provided for @commonCancel.
  ///
  /// In es, this message translates to:
  /// **'Cancelar'**
  String get commonCancel;

  /// No description provided for @commonDelete.
  ///
  /// In es, this message translates to:
  /// **'Eliminar'**
  String get commonDelete;

  /// No description provided for @commonLoading.
  ///
  /// In es, this message translates to:
  /// **'Cargando...'**
  String get commonLoading;

  /// No description provided for @commonSave.
  ///
  /// In es, this message translates to:
  /// **'Guardar'**
  String get commonSave;

  /// No description provided for @comoQuedoElRegistroDespues.
  ///
  /// In es, this message translates to:
  /// **'Cómo quedó el registro DESPUÉS'**
  String get comoQuedoElRegistroDespues;

  /// No description provided for @comoSeVeiaElRegistroAntes.
  ///
  /// In es, this message translates to:
  /// **'Cómo se veía el registro ANTES'**
  String get comoSeVeiaElRegistroAntes;

  /// No description provided for @compacta.
  ///
  /// In es, this message translates to:
  /// **'Compacta'**
  String get compacta;

  /// No description provided for @compacto.
  ///
  /// In es, this message translates to:
  /// **'Compacto'**
  String get compacto;

  /// No description provided for @comparaElRendimientoDeTodosMis.
  ///
  /// In es, this message translates to:
  /// **'Compara el rendimiento de todos mis negocios este mes'**
  String get comparaElRendimientoDeTodosMis;

  /// No description provided for @compararPorProducto.
  ///
  /// In es, this message translates to:
  /// **'Comparar por producto'**
  String get compararPorProducto;

  /// No description provided for @comparativaDiariaDeFacturacionFrenteA.
  ///
  /// In es, this message translates to:
  /// **'Comparativa diaria de facturación frente a utilidad bruta'**
  String get comparativaDiariaDeFacturacionFrenteA;

  /// No description provided for @comparteEstasCredencialesTemporalesCon.
  ///
  /// In es, this message translates to:
  /// **'Comparte estas credenciales temporales con'**
  String get comparteEstasCredencialesTemporalesCon;

  /// No description provided for @comparteTuInventarioEnVivoCon.
  ///
  /// In es, this message translates to:
  /// **'Comparte tu inventario en vivo con tus clientes para recibir pedidos por WhatsApp o pago online directo.'**
  String get comparteTuInventarioEnVivoCon;

  /// No description provided for @compartirPorWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Compartir por WhatsApp'**
  String get compartirPorWhatsapp;

  /// No description provided for @compatibleAlegra.
  ///
  /// In es, this message translates to:
  /// **'Compatible Alegra'**
  String get compatibleAlegra;

  /// No description provided for @compatibleSiigoNube.
  ///
  /// In es, this message translates to:
  /// **'Compatible Siigo Nube'**
  String get compatibleSiigoNube;

  /// No description provided for @compatibleWorldOffice.
  ///
  /// In es, this message translates to:
  /// **'Compatible World Office'**
  String get compatibleWorldOffice;

  /// No description provided for @compraDeMercancia.
  ///
  /// In es, this message translates to:
  /// **'Compra de mercancía'**
  String get compraDeMercancia;

  /// No description provided for @compraMin.
  ///
  /// In es, this message translates to:
  /// **'Compra mín. (\$)'**
  String get compraMin;

  /// No description provided for @compraProveedor.
  ///
  /// In es, this message translates to:
  /// **'Compra Proveedor'**
  String get compraProveedor;

  /// No description provided for @compradosVarPrecioCUVar.
  ///
  /// In es, this message translates to:
  /// **'Comprados: {v0} | Precio c/u: \${v1}'**
  String compradosVarPrecioCUVar(String v0, String v1);

  /// No description provided for @compras.
  ///
  /// In es, this message translates to:
  /// **'compras ·'**
  String get compras;

  /// No description provided for @comprasAProveedores.
  ///
  /// In es, this message translates to:
  /// **'Compras a Proveedores'**
  String get comprasAProveedores;

  /// No description provided for @comprasYGastos.
  ///
  /// In es, this message translates to:
  /// **'Compras y Gastos'**
  String get comprasYGastos;

  /// No description provided for @comprasCajaYGastos.
  ///
  /// In es, this message translates to:
  /// **'Compras, Caja y Gastos'**
  String get comprasCajaYGastos;

  /// No description provided for @comprobando.
  ///
  /// In es, this message translates to:
  /// **'COMPROBANDO...'**
  String get comprobando;

  /// No description provided for @comprobanteDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Comprobante de venta'**
  String get comprobanteDeVenta;

  /// No description provided for @conPrecioVenta0.
  ///
  /// In es, this message translates to:
  /// **'con precio venta \$0'**
  String get conPrecioVenta0;

  /// No description provided for @concepto.
  ///
  /// In es, this message translates to:
  /// **'Concepto'**
  String get concepto;

  /// No description provided for @conceptoTitulo.
  ///
  /// In es, this message translates to:
  /// **'Concepto / Título'**
  String get conceptoTitulo;

  /// No description provided for @condiciones.
  ///
  /// In es, this message translates to:
  /// **'Condiciones'**
  String get condiciones;

  /// No description provided for @conectadoNuevamenteA360partesCloud.
  ///
  /// In es, this message translates to:
  /// **'Conectado nuevamente a 360PARTES Cloud.'**
  String get conectadoNuevamenteA360partesCloud;

  /// No description provided for @conectando360partesEscritorioConTuCuenta.
  ///
  /// In es, this message translates to:
  /// **'Conectando 360PARTES Escritorio con tu cuenta en la nube.'**
  String get conectando360partesEscritorioConTuCuenta;

  /// No description provided for @conectarPasarelaOmnicanal.
  ///
  /// In es, this message translates to:
  /// **'Conectar Pasarela Omnicanal'**
  String get conectarPasarelaOmnicanal;

  /// No description provided for @conectividadApiYAlmacenamientoNvme.
  ///
  /// In es, this message translates to:
  /// **'Conectividad API y almacenamiento NVMe'**
  String get conectividadApiYAlmacenamientoNvme;

  /// No description provided for @conexionActivaViaVarVarEmisor.
  ///
  /// In es, this message translates to:
  /// **'Conexión activa vía {v0} ({v1}) · Emisor NIT {v2}{v3}. Ya puedes emitir facturas con un clic.'**
  String conexionActivaViaVarVarEmisor(
    String v0,
    String v1,
    String v2,
    String v3,
  );

  /// No description provided for @conexionCifradaTls.
  ///
  /// In es, this message translates to:
  /// **'Conexión cifrada TLS'**
  String get conexionCifradaTls;

  /// No description provided for @conexionDianFactus.
  ///
  /// In es, this message translates to:
  /// **'Conexión DIAN / Factus'**
  String get conexionDianFactus;

  /// No description provided for @conexionDirectaDian.
  ///
  /// In es, this message translates to:
  /// **'Conexión Directa DIAN'**
  String get conexionDirectaDian;

  /// No description provided for @conexionDirectaDianUbl21.
  ///
  /// In es, this message translates to:
  /// **'Conexión Directa DIAN (UBL 2.1 + .p12)'**
  String get conexionDirectaDianUbl21;

  /// No description provided for @conexionDirectaDianUbl212.
  ///
  /// In es, this message translates to:
  /// **'Conexión Directa DIAN (UBL 2.1 + XAdES-BES .p12) y Factus API Colombia en todas las sedes.'**
  String get conexionDirectaDianUbl212;

  /// No description provided for @conexionFiscalVerificadaConExito.
  ///
  /// In es, this message translates to:
  /// **'Conexión fiscal verificada con éxito.'**
  String get conexionFiscalVerificadaConExito;

  /// No description provided for @conexionPerdida.
  ///
  /// In es, this message translates to:
  /// **'Conexión Perdida'**
  String get conexionPerdida;

  /// No description provided for @conexionRestablecidaVarVentavarOfflineSincronizadavar.
  ///
  /// In es, this message translates to:
  /// **'Conexión restablecida: {v0} venta{v1} offline sincronizada{v2} con la nube.'**
  String conexionRestablecidaVarVentavarOfflineSincronizadavar(
    String v0,
    String v1,
    String v2,
  );

  /// No description provided for @configuraDianDirectoOFactusPrimero.
  ///
  /// In es, this message translates to:
  /// **'Configura DIAN Directo o Factus primero en Facturación Electrónica.'**
  String get configuraDianDirectoOFactusPrimero;

  /// No description provided for @configuraElFormatoPorDefectoPara.
  ///
  /// In es, this message translates to:
  /// **'Configura el formato por defecto para imprimir etiquetas Code128 directamente desde tu Inventario.'**
  String get configuraElFormatoPorDefectoPara;

  /// No description provided for @configuraLaApiKeyDeGroq.
  ///
  /// In es, this message translates to:
  /// **'Configura la API Key de Groq y el modelo para el Copiloto IA flotante (Web y Móvil).'**
  String get configuraLaApiKeyDeGroq;

  /// No description provided for @configuraLaLlaveGlobalDeGroq.
  ///
  /// In es, this message translates to:
  /// **'Configura la llave global de Groq, selecciona el modelo LLM y controla las suscripciones IA por dueño.'**
  String get configuraLaLlaveGlobalDeGroq;

  /// No description provided for @configuraPrimeroTu.
  ///
  /// In es, this message translates to:
  /// **'Configura primero tu'**
  String get configuraPrimeroTu;

  /// No description provided for @configuracion.
  ///
  /// In es, this message translates to:
  /// **'Configuración'**
  String get configuracion;

  /// No description provided for @configuracionDeGroqIaGuardada.
  ///
  /// In es, this message translates to:
  /// **'Configuración de Groq IA guardada'**
  String get configuracionDeGroqIaGuardada;

  /// No description provided for @configuracionDelDuenoActualizada.
  ///
  /// In es, this message translates to:
  /// **'Configuración del dueño actualizada'**
  String get configuracionDelDuenoActualizada;

  /// No description provided for @configuracionDianFactusVar.
  ///
  /// In es, this message translates to:
  /// **'Configuración DIAN / Factus · {v0}'**
  String configuracionDianFactusVar(String v0);

  /// No description provided for @configuracionFiscalAplicadaAVarSedes.
  ///
  /// In es, this message translates to:
  /// **'Configuración fiscal aplicada a {v0} sedes con cifrado Fernet.'**
  String configuracionFiscalAplicadaAVarSedes(String v0);

  /// No description provided for @configuracionFiscalGuardadaConCifradoFernet.
  ///
  /// In es, this message translates to:
  /// **'Configuración fiscal guardada con cifrado Fernet.'**
  String get configuracionFiscalGuardadaConCifradoFernet;

  /// No description provided for @configuracionMasivaDianFactusVarSedes.
  ///
  /// In es, this message translates to:
  /// **'Configuración Masiva DIAN / Factus ({v0} sedes)'**
  String configuracionMasivaDianFactusVarSedes(String v0);

  /// No description provided for @configuracionYEntorno.
  ///
  /// In es, this message translates to:
  /// **'Configuración y Entorno'**
  String get configuracionYEntorno;

  /// No description provided for @configuracionYParametrizacion.
  ///
  /// In es, this message translates to:
  /// **'Configuración y Parametrización'**
  String get configuracionYParametrizacion;

  /// No description provided for @configuracionYSeguridad.
  ///
  /// In es, this message translates to:
  /// **'Configuración y Seguridad'**
  String get configuracionYSeguridad;

  /// No description provided for @configuracionYSistema.
  ///
  /// In es, this message translates to:
  /// **'Configuración y Sistema'**
  String get configuracionYSistema;

  /// No description provided for @configurado.
  ///
  /// In es, this message translates to:
  /// **'Configurado'**
  String get configurado;

  /// No description provided for @configurar.
  ///
  /// In es, this message translates to:
  /// **'Configurar'**
  String get configurar;

  /// No description provided for @configurarClienteEnConsolaSuperadmin.
  ///
  /// In es, this message translates to:
  /// **'Configurar cliente en Consola SuperAdmin'**
  String get configurarClienteEnConsolaSuperadmin;

  /// No description provided for @configurarDueno.
  ///
  /// In es, this message translates to:
  /// **'Configurar dueño'**
  String get configurarDueno;

  /// No description provided for @configurarDueno2.
  ///
  /// In es, this message translates to:
  /// **'Configurar Dueño'**
  String get configurarDueno2;

  /// No description provided for @configurarEnConsolaSuperadmin.
  ///
  /// In es, this message translates to:
  /// **'Configurar en Consola SuperAdmin'**
  String get configurarEnConsolaSuperadmin;

  /// No description provided for @confirmacionDeAccionPermanente.
  ///
  /// In es, this message translates to:
  /// **'Confirmación de acción permanente'**
  String get confirmacionDeAccionPermanente;

  /// No description provided for @confirmacionDeEliminacionPermanente.
  ///
  /// In es, this message translates to:
  /// **'Confirmación de eliminación permanente'**
  String get confirmacionDeEliminacionPermanente;

  /// No description provided for @confirmacionDeRevocacionDeAcceso.
  ///
  /// In es, this message translates to:
  /// **'Confirmación de revocación de acceso'**
  String get confirmacionDeRevocacionDeAcceso;

  /// No description provided for @confirmacionDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Confirmación de Venta'**
  String get confirmacionDeVenta;

  /// No description provided for @confirmarDevolucion.
  ///
  /// In es, this message translates to:
  /// **'Confirmar Devolución'**
  String get confirmarDevolucion;

  /// No description provided for @confirmarNuevaContrasena.
  ///
  /// In es, this message translates to:
  /// **'Confirmar nueva contraseña'**
  String get confirmarNuevaContrasena;

  /// No description provided for @confirmarPagoRecibidoRegistraVentaCompra.
  ///
  /// In es, this message translates to:
  /// **'Confirmar pago recibido (registra Venta/Compra automáticamente)'**
  String get confirmarPagoRecibidoRegistraVentaCompra;

  /// No description provided for @confirmarRegistroDeGasto.
  ///
  /// In es, this message translates to:
  /// **'Confirmar Registro de Gasto'**
  String get confirmarRegistroDeGasto;

  /// No description provided for @confirmarYCrearVenta.
  ///
  /// In es, this message translates to:
  /// **'Confirmar y Crear Venta'**
  String get confirmarYCrearVenta;

  /// No description provided for @confirmarYGuardar.
  ///
  /// In es, this message translates to:
  /// **'Confirmar y Guardar'**
  String get confirmarYGuardar;

  /// No description provided for @consecutivoVarActualizadoVar.
  ///
  /// In es, this message translates to:
  /// **'Consecutivo {v0} actualizado ({v1}).'**
  String consecutivoVarActualizadoVar(String v0, String v1);

  /// No description provided for @consecutivos.
  ///
  /// In es, this message translates to:
  /// **'Consecutivos'**
  String get consecutivos;

  /// No description provided for @consecutivosSecuencialesPorSede.
  ///
  /// In es, this message translates to:
  /// **'Consecutivos Secuenciales por Sede ('**
  String get consecutivosSecuencialesPorSede;

  /// No description provided for @consola.
  ///
  /// In es, this message translates to:
  /// **'Consola'**
  String get consola;

  /// No description provided for @consolaSuperadmin.
  ///
  /// In es, this message translates to:
  /// **'Consola SuperAdmin'**
  String get consolaSuperadmin;

  /// No description provided for @consolidado.
  ///
  /// In es, this message translates to:
  /// **'Consolidado'**
  String get consolidado;

  /// No description provided for @consolidadoMultinegocioVarSedesVar.
  ///
  /// In es, this message translates to:
  /// **'Consolidado multinegocio · {v0} sedes · {v1}'**
  String consolidadoMultinegocioVarSedesVar(String v0, String v1);

  /// No description provided for @constructorVisualDeReportesBi.
  ///
  /// In es, this message translates to:
  /// **'Constructor Visual de Reportes BI'**
  String get constructorVisualDeReportesBi;

  /// No description provided for @consultaConsolidadaDeStockEnTiempo.
  ///
  /// In es, this message translates to:
  /// **'Consulta consolidada de stock en tiempo real entre negocios'**
  String get consultaConsolidadaDeStockEnTiempo;

  /// No description provided for @consultaDeDisponibilidad.
  ///
  /// In es, this message translates to:
  /// **'Consulta de Disponibilidad'**
  String get consultaDeDisponibilidad;

  /// No description provided for @consultaLosModulosContratadosPaletaDe.
  ///
  /// In es, this message translates to:
  /// **'Consulta los módulos contratados, paleta de colores, tipografía y accesibilidad de tu cuenta.'**
  String get consultaLosModulosContratadosPaletaDe;

  /// No description provided for @consultaStockEnTiempoRealY.
  ///
  /// In es, this message translates to:
  /// **'Consulta stock en tiempo real y precios entre todas las bodegas y sedes.'**
  String get consultaStockEnTiempoRealY;

  /// No description provided for @consultaStockYPreciosEnTiempo.
  ///
  /// In es, this message translates to:
  /// **'Consulta stock y precios en tiempo real entre todas tus {v0} activas en un solo buscador.'**
  String consultaStockYPreciosEnTiempo(String v0);

  /// No description provided for @consultaTuPlanActivoModulosPermisos.
  ///
  /// In es, this message translates to:
  /// **'Consulta tu plan activo, módulos, permisos asignados y personaliza el entorno visual de tu empresa.'**
  String get consultaTuPlanActivoModulosPermisos;

  /// No description provided for @consultar.
  ///
  /// In es, this message translates to:
  /// **'Consultar'**
  String get consultar;

  /// No description provided for @consultarDatos.
  ///
  /// In es, this message translates to:
  /// **'Consultar datos'**
  String get consultarDatos;

  /// No description provided for @consultarPrecio.
  ///
  /// In es, this message translates to:
  /// **'Consultar precio'**
  String get consultarPrecio;

  /// No description provided for @consultasEstrategicas.
  ///
  /// In es, this message translates to:
  /// **'Consultas estratégicas'**
  String get consultasEstrategicas;

  /// No description provided for @consumidorFinal.
  ///
  /// In es, this message translates to:
  /// **'Consumidor Final'**
  String get consumidorFinal;

  /// No description provided for @contacto.
  ///
  /// In es, this message translates to:
  /// **'Contacto'**
  String get contacto;

  /// No description provided for @contadorSoloLecturaGratis.
  ///
  /// In es, this message translates to:
  /// **'Contador · Solo Lectura (Gratis)'**
  String get contadorSoloLecturaGratis;

  /// No description provided for @contraerMenu.
  ///
  /// In es, this message translates to:
  /// **'Contraer menú'**
  String get contraerMenu;

  /// No description provided for @contraerVenta.
  ///
  /// In es, this message translates to:
  /// **'Contraer venta'**
  String get contraerVenta;

  /// No description provided for @contrasena.
  ///
  /// In es, this message translates to:
  /// **'Contraseña'**
  String get contrasena;

  /// No description provided for @contrasena2.
  ///
  /// In es, this message translates to:
  /// **'Contraseña *'**
  String get contrasena2;

  /// No description provided for @contrasenaAppPassword.
  ///
  /// In es, this message translates to:
  /// **'Contraseña / App Password'**
  String get contrasenaAppPassword;

  /// No description provided for @contrasenaActual.
  ///
  /// In es, this message translates to:
  /// **'Contraseña actual'**
  String get contrasenaActual;

  /// No description provided for @contrasenaActualizadaCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Contraseña actualizada correctamente'**
  String get contrasenaActualizadaCorrectamente;

  /// No description provided for @contrasenaDelCertificadoP12.
  ///
  /// In es, this message translates to:
  /// **'Contraseña del certificado .p12'**
  String get contrasenaDelCertificadoP12;

  /// No description provided for @contrasenaFactus.
  ///
  /// In es, this message translates to:
  /// **'Contraseña Factus'**
  String get contrasenaFactus;

  /// No description provided for @contrasenaRestablecidaCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Contraseña restablecida correctamente'**
  String get contrasenaRestablecidaCorrectamente;

  /// No description provided for @contrasenaTemporalActual.
  ///
  /// In es, this message translates to:
  /// **'Contraseña temporal actual'**
  String get contrasenaTemporalActual;

  /// No description provided for @contrasenaTemporalGenericaAutomatica.
  ///
  /// In es, this message translates to:
  /// **'Contraseña temporal genérica automática'**
  String get contrasenaTemporalGenericaAutomatica;

  /// No description provided for @contraste.
  ///
  /// In es, this message translates to:
  /// **'Contraste'**
  String get contraste;

  /// No description provided for @contrasteLetra.
  ///
  /// In es, this message translates to:
  /// **'Contraste / Letra'**
  String get contrasteLetra;

  /// No description provided for @contrasteDeLaAplicacion.
  ///
  /// In es, this message translates to:
  /// **'Contraste de la aplicación'**
  String get contrasteDeLaAplicacion;

  /// No description provided for @contratoDeServiciosSaasYAcuerdo.
  ///
  /// In es, this message translates to:
  /// **'Contrato de Servicios SaaS y Acuerdo de Nivel de Servicio (SLA)'**
  String get contratoDeServiciosSaasYAcuerdo;

  /// No description provided for @controlDeRetornos.
  ///
  /// In es, this message translates to:
  /// **'Control de retornos'**
  String get controlDeRetornos;

  /// No description provided for @controlDesdeElPrimerDia.
  ///
  /// In es, this message translates to:
  /// **'control desde el primer día.'**
  String get controlDesdeElPrimerDia;

  /// No description provided for @controlExclusivoParaTusEmpleadosEncargados.
  ///
  /// In es, this message translates to:
  /// **'Control exclusivo para tus empleados / encargados'**
  String get controlExclusivoParaTusEmpleadosEncargados;

  /// No description provided for @controlPorLotes.
  ///
  /// In es, this message translates to:
  /// **'Control por Lotes'**
  String get controlPorLotes;

  /// No description provided for @convierteLasCapasCristalinasEnSuperficies.
  ///
  /// In es, this message translates to:
  /// **'Convierte las capas cristalinas en superficies sólidas de máxima opacidad.'**
  String get convierteLasCapasCristalinasEnSuperficies;

  /// No description provided for @convierteLasCapasCristalinasEnSuperficies2.
  ///
  /// In es, this message translates to:
  /// **'Convierte las capas cristalinas en superficies sólidas opacas.'**
  String get convierteLasCapasCristalinasEnSuperficies2;

  /// No description provided for @convierteLasCapasLiquidGlassEn.
  ///
  /// In es, this message translates to:
  /// **'Convierte las capas Liquid Glass en superficies sólidas opacas.'**
  String get convierteLasCapasLiquidGlassEn;

  /// No description provided for @copPesosColombianos.
  ///
  /// In es, this message translates to:
  /// **'COP — Pesos Colombianos'**
  String get copPesosColombianos;

  /// No description provided for @copiado.
  ///
  /// In es, this message translates to:
  /// **'Copiado'**
  String get copiado;

  /// No description provided for @copiar.
  ///
  /// In es, this message translates to:
  /// **'Copiar'**
  String get copiar;

  /// No description provided for @copiarAOtrosDeMisNegocios.
  ///
  /// In es, this message translates to:
  /// **'Copiar a otros de mis negocios (Opcional)'**
  String get copiarAOtrosDeMisNegocios;

  /// No description provided for @copiarCredenciales.
  ///
  /// In es, this message translates to:
  /// **'Copiar credenciales'**
  String get copiarCredenciales;

  /// No description provided for @copiarEnlace.
  ///
  /// In es, this message translates to:
  /// **'Copiar enlace'**
  String get copiarEnlace;

  /// No description provided for @copiasDeSeguridadDump.
  ///
  /// In es, this message translates to:
  /// **'Copias de Seguridad (.dump)'**
  String get copiasDeSeguridadDump;

  /// No description provided for @copilotoIa.
  ///
  /// In es, this message translates to:
  /// **'Copiloto IA'**
  String get copilotoIa;

  /// No description provided for @copilotoIaGroq.
  ///
  /// In es, this message translates to:
  /// **'Copiloto IA (Groq)'**
  String get copilotoIaGroq;

  /// No description provided for @copilotoIaPromptPropioByok.
  ///
  /// In es, this message translates to:
  /// **'Copiloto IA (Prompt Propio + BYOK)'**
  String get copilotoIaPromptPropioByok;

  /// No description provided for @copilotoIaSuscripcionMensual.
  ///
  /// In es, this message translates to:
  /// **'Copiloto IA (Suscripción Mensual)'**
  String get copilotoIaSuscripcionMensual;

  /// No description provided for @copilotoOperativo.
  ///
  /// In es, this message translates to:
  /// **'Copiloto Operativo'**
  String get copilotoOperativo;

  /// No description provided for @correo.
  ///
  /// In es, this message translates to:
  /// **'Correo'**
  String get correo;

  /// No description provided for @correoActualizadoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Correo actualizado correctamente'**
  String get correoActualizadoCorrectamente;

  /// No description provided for @correoDestino.
  ///
  /// In es, this message translates to:
  /// **'Correo destino'**
  String get correoDestino;

  /// No description provided for @correoElectronico.
  ///
  /// In es, this message translates to:
  /// **'Correo electrónico'**
  String get correoElectronico;

  /// No description provided for @correoElectronico2.
  ///
  /// In es, this message translates to:
  /// **'Correo Electrónico'**
  String get correoElectronico2;

  /// No description provided for @correoElectronico3.
  ///
  /// In es, this message translates to:
  /// **'Correo electrónico *'**
  String get correoElectronico3;

  /// No description provided for @correoElectronicoODocumentoNit.
  ///
  /// In es, this message translates to:
  /// **'Correo electrónico o Documento / NIT'**
  String get correoElectronicoODocumentoNit;

  /// No description provided for @correoFiscal.
  ///
  /// In es, this message translates to:
  /// **'Correo Fiscal'**
  String get correoFiscal;

  /// No description provided for @correoInvalido.
  ///
  /// In es, this message translates to:
  /// **'Correo inválido'**
  String get correoInvalido;

  /// No description provided for @correoRemitenteFrom.
  ///
  /// In es, this message translates to:
  /// **'Correo remitente (From)'**
  String get correoRemitenteFrom;

  /// No description provided for @correoRemitentePropioSmtpCorporativoOpcional.
  ///
  /// In es, this message translates to:
  /// **'Correo Remitente Propio (SMTP Corporativo Opcional)'**
  String get correoRemitentePropioSmtpCorporativoOpcional;

  /// No description provided for @correo2.
  ///
  /// In es, this message translates to:
  /// **'Correo:'**
  String get correo2;

  /// No description provided for @costo.
  ///
  /// In es, this message translates to:
  /// **'Costo'**
  String get costo;

  /// No description provided for @costo2.
  ///
  /// In es, this message translates to:
  /// **'Costo (\$)'**
  String get costo2;

  /// No description provided for @costoDeCompra.
  ///
  /// In es, this message translates to:
  /// **'Costo de Compra (\$)'**
  String get costoDeCompra;

  /// No description provided for @costoGlobal.
  ///
  /// In es, this message translates to:
  /// **'Costo Global'**
  String get costoGlobal;

  /// No description provided for @costoInv.
  ///
  /// In es, this message translates to:
  /// **'Costo Inv.'**
  String get costoInv;

  /// No description provided for @costoInventario.
  ///
  /// In es, this message translates to:
  /// **'Costo Inventario'**
  String get costoInventario;

  /// No description provided for @costoInvertido.
  ///
  /// In es, this message translates to:
  /// **'Costo invertido'**
  String get costoInvertido;

  /// No description provided for @costoStock.
  ///
  /// In es, this message translates to:
  /// **'Costo Stock'**
  String get costoStock;

  /// No description provided for @costoVentaYTarifas.
  ///
  /// In es, this message translates to:
  /// **'Costo, venta y tarifas'**
  String get costoVentaYTarifas;

  /// No description provided for @costoVar.
  ///
  /// In es, this message translates to:
  /// **'Costo: \${v0}'**
  String costoVar(String v0);

  /// No description provided for @cotizacion.
  ///
  /// In es, this message translates to:
  /// **'Cotización'**
  String get cotizacion;

  /// No description provided for @cotizacionOrdenDeServicioRemisionO.
  ///
  /// In es, this message translates to:
  /// **'Cotización, Orden de Servicio, Remisión o Certificado de Garantía'**
  String get cotizacionOrdenDeServicioRemisionO;

  /// No description provided for @cotizaciones.
  ///
  /// In es, this message translates to:
  /// **'Cotizaciones'**
  String get cotizaciones;

  /// No description provided for @cotizacionesOrdenesYGarantias.
  ///
  /// In es, this message translates to:
  /// **'Cotizaciones, Órdenes y Garantías'**
  String get cotizacionesOrdenesYGarantias;

  /// No description provided for @cotizacionesOrdenesYRemisiones.
  ///
  /// In es, this message translates to:
  /// **'Cotizaciones, Órdenes y Remisiones'**
  String get cotizacionesOrdenesYRemisiones;

  /// No description provided for @cotizacionesOrdenesRemisionesYGarantias.
  ///
  /// In es, this message translates to:
  /// **'Cotizaciones, Órdenes, Remisiones y Garantías'**
  String get cotizacionesOrdenesRemisionesYGarantias;

  /// No description provided for @creaGraficasYTablasCruzadasPersonalizadas.
  ///
  /// In es, this message translates to:
  /// **'Crea gráficas y tablas cruzadas personalizadas, guárdalas y expórtalas a Excel'**
  String get creaGraficasYTablasCruzadasPersonalizadas;

  /// No description provided for @creaPlanesComercialesStarterProEnterprise.
  ///
  /// In es, this message translates to:
  /// **'Crea planes comerciales (Starter, Pro, Enterprise) con límites de sedes/IA y asígnalos en un clic.'**
  String get creaPlanesComercialesStarterProEnterprise;

  /// No description provided for @creaUnUsuarioConElPerfil.
  ///
  /// In es, this message translates to:
  /// **'Crea un usuario con el perfil'**
  String get creaUnUsuarioConElPerfil;

  /// No description provided for @creaUnaContrasenaSegura.
  ///
  /// In es, this message translates to:
  /// **'Crea una contraseña segura'**
  String get creaUnaContrasenaSegura;

  /// No description provided for @creaEditaYParametrizaLosModulos.
  ///
  /// In es, this message translates to:
  /// **'Crea, edita y parametriza los módulos y permisos de tus ayudantes'**
  String get creaEditaYParametrizaLosModulos;

  /// No description provided for @creacionYParametrizacionDeModulosY.
  ///
  /// In es, this message translates to:
  /// **'Creación y parametrización de módulos y permisos para encargados'**
  String get creacionYParametrizacionDeModulosY;

  /// No description provided for @creacionesCreate.
  ///
  /// In es, this message translates to:
  /// **'Creaciones (CREATE)'**
  String get creacionesCreate;

  /// No description provided for @creandoSede.
  ///
  /// In es, this message translates to:
  /// **'Creando sede...'**
  String get creandoSede;

  /// No description provided for @creando.
  ///
  /// In es, this message translates to:
  /// **'Creando...'**
  String get creando;

  /// No description provided for @crear2.
  ///
  /// In es, this message translates to:
  /// **'Crear'**
  String get crear2;

  /// No description provided for @crearVar.
  ///
  /// In es, this message translates to:
  /// **'Crear {v0}'**
  String crearVar(String v0);

  /// No description provided for @crearCuentaTenant.
  ///
  /// In es, this message translates to:
  /// **'Crear cuenta tenant'**
  String get crearCuentaTenant;

  /// No description provided for @crearDocumento.
  ///
  /// In es, this message translates to:
  /// **'Crear Documento'**
  String get crearDocumento;

  /// No description provided for @crearEncargado.
  ///
  /// In es, this message translates to:
  /// **'Crear encargado'**
  String get crearEncargado;

  /// No description provided for @crearLinkQrDePago.
  ///
  /// In es, this message translates to:
  /// **'Crear Link / QR de Pago'**
  String get crearLinkQrDePago;

  /// No description provided for @crearNegocio.
  ///
  /// In es, this message translates to:
  /// **'Crear Negocio'**
  String get crearNegocio;

  /// No description provided for @crearNuevoVar.
  ///
  /// In es, this message translates to:
  /// **'Crear Nuevo {v0}'**
  String crearNuevoVar(String v0);

  /// No description provided for @crearPlantilla.
  ///
  /// In es, this message translates to:
  /// **'Crear Plantilla'**
  String get crearPlantilla;

  /// No description provided for @crearRegistro.
  ///
  /// In es, this message translates to:
  /// **'Crear Registro'**
  String get crearRegistro;

  /// No description provided for @crearUsuarioContadorEnConfiguracion.
  ///
  /// In es, this message translates to:
  /// **'Crear usuario Contador en Configuración'**
  String get crearUsuarioContadorEnConfiguracion;

  /// No description provided for @credencialesConexionDirectaDianAnexoTecnico.
  ///
  /// In es, this message translates to:
  /// **'Credenciales Conexión Directa DIAN (Anexo Técnico 1.9)'**
  String get credencialesConexionDirectaDianAnexoTecnico;

  /// No description provided for @credencialesCopiadasAlPortapapeles.
  ///
  /// In es, this message translates to:
  /// **'Credenciales copiadas al portapapeles'**
  String get credencialesCopiadasAlPortapapeles;

  /// No description provided for @credencialesFactusApiColombiaOauth2.
  ///
  /// In es, this message translates to:
  /// **'Credenciales Factus API Colombia (OAuth2)'**
  String get credencialesFactusApiColombiaOauth2;

  /// No description provided for @creditoActualizadoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Crédito actualizado exitosamente'**
  String get creditoActualizadoExitosamente;

  /// No description provided for @creditoRegistradoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Crédito registrado exitosamente'**
  String get creditoRegistradoExitosamente;

  /// No description provided for @creditoVar.
  ///
  /// In es, this message translates to:
  /// **'Crédito: {v0}'**
  String creditoVar(String v0);

  /// No description provided for @creditosDeudas.
  ///
  /// In es, this message translates to:
  /// **'Créditos / Deudas'**
  String get creditosDeudas;

  /// No description provided for @creditosFinalizados.
  ///
  /// In es, this message translates to:
  /// **'Créditos Finalizados'**
  String get creditosFinalizados;

  /// No description provided for @creditosPendientes.
  ///
  /// In es, this message translates to:
  /// **'Créditos Pendientes'**
  String get creditosPendientes;

  /// No description provided for @creditosPorVencer.
  ///
  /// In es, this message translates to:
  /// **'Créditos por Vencer'**
  String get creditosPorVencer;

  /// No description provided for @creditosYDeudas.
  ///
  /// In es, this message translates to:
  /// **'Créditos y Deudas'**
  String get creditosYDeudas;

  /// No description provided for @cualquierRestriccionOPermisoQueConfigures.
  ///
  /// In es, this message translates to:
  /// **'Cualquier restricción o permiso que configures aquí aplica'**
  String get cualquierRestriccionOPermisoQueConfigures;

  /// No description provided for @cuentaActiva.
  ///
  /// In es, this message translates to:
  /// **'Cuenta activa'**
  String get cuentaActiva;

  /// No description provided for @cuentaActivaPermitirAcceso.
  ///
  /// In es, this message translates to:
  /// **'Cuenta activa (permitir acceso)'**
  String get cuentaActivaPermitirAcceso;

  /// No description provided for @cuentaConMultiplesLotesDisponiblesA.
  ///
  /// In es, this message translates to:
  /// **'cuenta con múltiples lotes disponibles a distintos precios. Selecciona de cuál deseas facturar:'**
  String get cuentaConMultiplesLotesDisponiblesA;

  /// No description provided for @cuentaCorporativa.
  ///
  /// In es, this message translates to:
  /// **'cuenta corporativa.'**
  String get cuentaCorporativa;

  /// No description provided for @cuentaYServidor.
  ///
  /// In es, this message translates to:
  /// **'Cuenta y Servidor'**
  String get cuentaYServidor;

  /// No description provided for @cuentasPorPagar.
  ///
  /// In es, this message translates to:
  /// **'Cuentas por pagar'**
  String get cuentasPorPagar;

  /// No description provided for @cuentasPorPagar2.
  ///
  /// In es, this message translates to:
  /// **'Cuentas por Pagar'**
  String get cuentasPorPagar2;

  /// No description provided for @cuentasPorPagarAProveedoresY.
  ///
  /// In es, this message translates to:
  /// **'Cuentas por pagar a proveedores y por cobrar a clientes'**
  String get cuentasPorPagarAProveedoresY;

  /// No description provided for @cufeCude.
  ///
  /// In es, this message translates to:
  /// **'CUFE / CUDE'**
  String get cufeCude;

  /// No description provided for @cumpleTodosLosRequisitosDeSeguridad.
  ///
  /// In es, this message translates to:
  /// **'Cumple todos los requisitos de seguridad antes de continuar.'**
  String get cumpleTodosLosRequisitosDeSeguridad;

  /// No description provided for @cuponVar.
  ///
  /// In es, this message translates to:
  /// **'Cupón {v0}'**
  String cuponVar(String v0);

  /// No description provided for @cuponVarAplicadoVar.
  ///
  /// In es, this message translates to:
  /// **'Cupón {v0} aplicado (-{v1}).'**
  String cuponVarAplicadoVar(String v0, String v1);

  /// No description provided for @cuponEliminado.
  ///
  /// In es, this message translates to:
  /// **'Cupón eliminado'**
  String get cuponEliminado;

  /// No description provided for @cuponInvalido.
  ///
  /// In es, this message translates to:
  /// **'Cupón inválido.'**
  String get cuponInvalido;

  /// No description provided for @cuponNoValido.
  ///
  /// In es, this message translates to:
  /// **'Cupón no válido.'**
  String get cuponNoValido;

  /// No description provided for @cuponPromoEjPromo10.
  ///
  /// In es, this message translates to:
  /// **'Cupón promo (ej. PROMO10)'**
  String get cuponPromoEjPromo10;

  /// No description provided for @cuponPromocionalCreado.
  ///
  /// In es, this message translates to:
  /// **'Cupón promocional creado.'**
  String get cuponPromocionalCreado;

  /// No description provided for @cuponesPromocionalesPosYCatalogoPublico.
  ///
  /// In es, this message translates to:
  /// **'Cupones Promocionales (POS y Catálogo Público)'**
  String get cuponesPromocionalesPosYCatalogoPublico;

  /// No description provided for @cuponesCombosYPuntos.
  ///
  /// In es, this message translates to:
  /// **'Cupones, Combos y Puntos'**
  String get cuponesCombosYPuntos;

  /// No description provided for @daleAccesoDeSoloLecturaA.
  ///
  /// In es, this message translates to:
  /// **'Dale acceso de solo lectura a tu contador'**
  String get daleAccesoDeSoloLecturaA;

  /// No description provided for @dashboard.
  ///
  /// In es, this message translates to:
  /// **'Dashboard'**
  String get dashboard;

  /// No description provided for @dashboardYEstadisticas.
  ///
  /// In es, this message translates to:
  /// **'Dashboard y Estadísticas'**
  String get dashboardYEstadisticas;

  /// No description provided for @dashboardYReportes.
  ///
  /// In es, this message translates to:
  /// **'Dashboard y Reportes'**
  String get dashboardYReportes;

  /// No description provided for @datosAdicionalesDeLaVenta.
  ///
  /// In es, this message translates to:
  /// **'Datos adicionales de la venta'**
  String get datosAdicionalesDeLaVenta;

  /// No description provided for @datosDeLaCuenta.
  ///
  /// In es, this message translates to:
  /// **'Datos de la cuenta'**
  String get datosDeLaCuenta;

  /// No description provided for @datosImportadosCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Datos importados correctamente'**
  String get datosImportadosCorrectamente;

  /// No description provided for @datosYNegocios.
  ///
  /// In es, this message translates to:
  /// **'Datos y Negocios'**
  String get datosYNegocios;

  /// No description provided for @de.
  ///
  /// In es, this message translates to:
  /// **'de'**
  String get de;

  /// No description provided for @deCadaPropietario.
  ///
  /// In es, this message translates to:
  /// **'de cada propietario:'**
  String get deCadaPropietario;

  /// No description provided for @deInmediato.
  ///
  /// In es, this message translates to:
  /// **'de inmediato.'**
  String get deInmediato;

  /// No description provided for @decimales.
  ///
  /// In es, this message translates to:
  /// **'Decimales'**
  String get decimales;

  /// No description provided for @defaultLabel2.
  ///
  /// In es, this message translates to:
  /// **'Default'**
  String get defaultLabel2;

  /// No description provided for @defineElPrecioSugeridoDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Define el precio sugerido de venta para continuar.'**
  String get defineElPrecioSugeridoDeVenta;

  /// No description provided for @defineExactamenteQueModulosAccionesY.
  ///
  /// In es, this message translates to:
  /// **'Define exactamente qué módulos, acciones y negocios puede usar cada colaborador.'**
  String get defineExactamenteQueModulosAccionesY;

  /// No description provided for @defineQueCamposSonVisiblesObligatorios.
  ///
  /// In es, this message translates to:
  /// **'Define qué campos son visibles, obligatorios y en qué orden aparecen en Productos, Clientes y POS.'**
  String get defineQueCamposSonVisiblesObligatorios;

  /// No description provided for @defineTarifasPorTipoDeCliente.
  ///
  /// In es, this message translates to:
  /// **'Define tarifas por tipo de cliente (Público, Taller, Mayorista, VIP) y descuentos automáticos por cantidad.'**
  String get defineTarifasPorTipoDeCliente;

  /// No description provided for @dejaVacioSiSoloDeseasCambiar.
  ///
  /// In es, this message translates to:
  /// **'Deja vacío si solo deseas cambiar el modelo sin sobreescribir la API Key actual.'**
  String get dejaVacioSiSoloDeseasCambiar;

  /// No description provided for @dejarVacioParaMantener2.
  ///
  /// In es, this message translates to:
  /// **'Dejar vacío para mantener'**
  String get dejarVacioParaMantener2;

  /// No description provided for @dejarVacioParaMantenerForzaraCambio.
  ///
  /// In es, this message translates to:
  /// **'Dejar vacío para mantener (forzará cambio al entrar)'**
  String get dejarVacioParaMantenerForzaraCambio;

  /// No description provided for @densidadDeTablasYTarjetas.
  ///
  /// In es, this message translates to:
  /// **'Densidad de tablas y tarjetas'**
  String get densidadDeTablasYTarjetas;

  /// No description provided for @desactivaAnimacionesYTransicionesEnTodo.
  ///
  /// In es, this message translates to:
  /// **'Desactiva animaciones y transiciones en todo el portal.'**
  String get desactivaAnimacionesYTransicionesEnTodo;

  /// No description provided for @desactivaAnimacionesYTransicionesEnTodo2.
  ///
  /// In es, this message translates to:
  /// **'Desactiva animaciones y transiciones en todo el sistema.'**
  String get desactivaAnimacionesYTransicionesEnTodo2;

  /// No description provided for @desactivado.
  ///
  /// In es, this message translates to:
  /// **'Desactivado'**
  String get desactivado;

  /// No description provided for @desactivaloSiSoloPermitesPreciosDe.
  ///
  /// In es, this message translates to:
  /// **'Desactívalo si solo permites precios de lista o cupones automáticos.'**
  String get desactivaloSiSoloPermitesPreciosDe;

  /// No description provided for @desactivarMantenimiento.
  ///
  /// In es, this message translates to:
  /// **'Desactivar Mantenimiento'**
  String get desactivarMantenimiento;

  /// No description provided for @descargaUnaCopiaDeSeguridadIntegra.
  ///
  /// In es, this message translates to:
  /// **'Descarga una copia de seguridad íntegra en formato comprimido para resguardo local.'**
  String get descargaUnaCopiaDeSeguridadIntegra;

  /// No description provided for @descargandoCatalogoYDatosParaModo.
  ///
  /// In es, this message translates to:
  /// **'Descargando catálogo y datos para modo Offline...'**
  String get descargandoCatalogoYDatosParaModo;

  /// No description provided for @descargarEnFormatoExcelXlsx.
  ///
  /// In es, this message translates to:
  /// **'Descargar en formato Excel (.xlsx)'**
  String get descargarEnFormatoExcelXlsx;

  /// No description provided for @descargarEnFormatoPdfPdf.
  ///
  /// In es, this message translates to:
  /// **'Descargar en formato PDF (.pdf)'**
  String get descargarEnFormatoPdfPdf;

  /// No description provided for @descargarExcelXlsx.
  ///
  /// In es, this message translates to:
  /// **'Descargar Excel (.xlsx)'**
  String get descargarExcelXlsx;

  /// No description provided for @descargarQrPng.
  ///
  /// In es, this message translates to:
  /// **'Descargar QR PNG'**
  String get descargarQrPng;

  /// No description provided for @descripcion.
  ///
  /// In es, this message translates to:
  /// **'Descripción'**
  String get descripcion;

  /// No description provided for @descripcionOpcional.
  ///
  /// In es, this message translates to:
  /// **'Descripción (opcional)'**
  String get descripcionOpcional;

  /// No description provided for @descripcionBreve.
  ///
  /// In es, this message translates to:
  /// **'Descripción breve'**
  String get descripcionBreve;

  /// No description provided for @descripcionDePortada.
  ///
  /// In es, this message translates to:
  /// **'Descripción de portada'**
  String get descripcionDePortada;

  /// No description provided for @descripcionOpcional2.
  ///
  /// In es, this message translates to:
  /// **'Descripción opcional'**
  String get descripcionOpcional2;

  /// No description provided for @descuento.
  ///
  /// In es, this message translates to:
  /// **'Descuento ('**
  String get descuento;

  /// No description provided for @descuento2.
  ///
  /// In es, this message translates to:
  /// **'Descuento (%)'**
  String get descuento2;

  /// No description provided for @descuentoF8.
  ///
  /// In es, this message translates to:
  /// **'Descuento (\$) · F8'**
  String get descuentoF8;

  /// No description provided for @descuentoMaximoSinPin.
  ///
  /// In es, this message translates to:
  /// **'Descuento máximo sin PIN (%)'**
  String get descuentoMaximoSinPin;

  /// No description provided for @descuentosMargenesYCredito.
  ///
  /// In es, this message translates to:
  /// **'Descuentos, Márgenes y Crédito'**
  String get descuentosMargenesYCredito;

  /// No description provided for @desde.
  ///
  /// In es, this message translates to:
  /// **'Desde'**
  String get desde;

  /// No description provided for @desgloseDetalladoPorNegocio.
  ///
  /// In es, this message translates to:
  /// **'Desglose Detallado por Negocio'**
  String get desgloseDetalladoPorNegocio;

  /// No description provided for @desgloseImpuesto.
  ///
  /// In es, this message translates to:
  /// **'Desglose impuesto'**
  String get desgloseImpuesto;

  /// No description provided for @detalleCambios.
  ///
  /// In es, this message translates to:
  /// **'Detalle / Cambios'**
  String get detalleCambios;

  /// No description provided for @detalleDeAbonos.
  ///
  /// In es, this message translates to:
  /// **'Detalle de Abonos'**
  String get detalleDeAbonos;

  /// No description provided for @detalleDelProducto.
  ///
  /// In es, this message translates to:
  /// **'Detalle del producto'**
  String get detalleDelProducto;

  /// No description provided for @detalles.
  ///
  /// In es, this message translates to:
  /// **'Detalles'**
  String get detalles;

  /// No description provided for @detectaInventarioEstancadoSinVentasEn.
  ///
  /// In es, this message translates to:
  /// **'Detecta inventario estancado sin ventas en 30 días'**
  String get detectaInventarioEstancadoSinVentasEn;

  /// No description provided for @devolucionProcesadaConExito.
  ///
  /// In es, this message translates to:
  /// **'Devolución procesada con éxito'**
  String get devolucionProcesadaConExito;

  /// No description provided for @devolucionSinPinHastaDias.
  ///
  /// In es, this message translates to:
  /// **'Devolución sin PIN hasta (días)'**
  String get devolucionSinPinHastaDias;

  /// No description provided for @devoluciones.
  ///
  /// In es, this message translates to:
  /// **'Devoluciones'**
  String get devoluciones;

  /// No description provided for @devolucionesReturn.
  ///
  /// In es, this message translates to:
  /// **'Devoluciones (RETURN)'**
  String get devolucionesReturn;

  /// No description provided for @devolucionesGarantias.
  ///
  /// In es, this message translates to:
  /// **'Devoluciones / Garantías'**
  String get devolucionesGarantias;

  /// No description provided for @devolver.
  ///
  /// In es, this message translates to:
  /// **'Devolver'**
  String get devolver;

  /// No description provided for @devuelto.
  ///
  /// In es, this message translates to:
  /// **'Devuelto'**
  String get devuelto;

  /// No description provided for @dia.
  ///
  /// In es, this message translates to:
  /// **'Día'**
  String get dia;

  /// No description provided for @dianFactus.
  ///
  /// In es, this message translates to:
  /// **'DIAN / Factus'**
  String get dianFactus;

  /// No description provided for @dianXml.
  ///
  /// In es, this message translates to:
  /// **'DIAN / XML'**
  String get dianXml;

  /// No description provided for @diasDeCreditoEstandar.
  ///
  /// In es, this message translates to:
  /// **'Días de crédito estándar'**
  String get diasDeCreditoEstandar;

  /// No description provided for @diasDeGarantia.
  ///
  /// In es, this message translates to:
  /// **'Días de garantía'**
  String get diasDeGarantia;

  /// No description provided for @diasPermitidos.
  ///
  /// In es, this message translates to:
  /// **'Días permitidos'**
  String get diasPermitidos;

  /// No description provided for @digitoVerificacionDv.
  ///
  /// In es, this message translates to:
  /// **'Dígito Verificación (DV)'**
  String get digitoVerificacionDv;

  /// No description provided for @digitos.
  ///
  /// In es, this message translates to:
  /// **'Dígitos'**
  String get digitos;

  /// No description provided for @dimension.
  ///
  /// In es, this message translates to:
  /// **'Dimensión'**
  String get dimension;

  /// No description provided for @direccionFisicaOpcional.
  ///
  /// In es, this message translates to:
  /// **'Dirección física (Opcional)'**
  String get direccionFisicaOpcional;

  /// No description provided for @direccionFormateada.
  ///
  /// In es, this message translates to:
  /// **'Dirección formateada'**
  String get direccionFormateada;

  /// No description provided for @directorioComercialConDatosFiscalesDian.
  ///
  /// In es, this message translates to:
  /// **'Directorio comercial con datos fiscales DIAN, cupos de crédito e historial de contacto.'**
  String get directorioComercialConDatosFiscalesDian;

  /// No description provided for @directorioDeClientes.
  ///
  /// In es, this message translates to:
  /// **'Directorio de Clientes'**
  String get directorioDeClientes;

  /// No description provided for @directorioDeProveedores.
  ///
  /// In es, this message translates to:
  /// **'Directorio de Proveedores'**
  String get directorioDeProveedores;

  /// No description provided for @directorioYGestionDeClientes.
  ///
  /// In es, this message translates to:
  /// **'Directorio y gestión de clientes'**
  String get directorioYGestionDeClientes;

  /// No description provided for @directorioYGestionDeProveedores.
  ///
  /// In es, this message translates to:
  /// **'Directorio y gestión de proveedores'**
  String get directorioYGestionDeProveedores;

  /// No description provided for @disenadorDeEtiquetasDeCodigoDe.
  ///
  /// In es, this message translates to:
  /// **'Diseñador de Etiquetas de Código de Barras (Impresora Térmica)'**
  String get disenadorDeEtiquetasDeCodigoDe;

  /// No description provided for @disenoDeLaPantallaDeInicio.
  ///
  /// In es, this message translates to:
  /// **'Diseño de la Pantalla de Inicio de Sesión (Login)'**
  String get disenoDeLaPantallaDeInicio;

  /// No description provided for @disponibilidadGlobal.
  ///
  /// In es, this message translates to:
  /// **'Disponibilidad Global'**
  String get disponibilidadGlobal;

  /// No description provided for @disponibilidadGlobalMultiSede.
  ///
  /// In es, this message translates to:
  /// **'Disponibilidad Global Multi-Sede'**
  String get disponibilidadGlobalMultiSede;

  /// No description provided for @disponibilidadPorLotesVar.
  ///
  /// In es, this message translates to:
  /// **'Disponibilidad por lotes ({v0})'**
  String disponibilidadPorLotesVar(String v0);

  /// No description provided for @disponible.
  ///
  /// In es, this message translates to:
  /// **'Disponible'**
  String get disponible;

  /// No description provided for @disponibles.
  ///
  /// In es, this message translates to:
  /// **'Disponibles'**
  String get disponibles;

  /// No description provided for @dispositivo.
  ///
  /// In es, this message translates to:
  /// **'Dispositivo'**
  String get dispositivo;

  /// No description provided for @dispositivoIdentificado.
  ///
  /// In es, this message translates to:
  /// **'Dispositivo identificado'**
  String get dispositivoIdentificado;

  /// No description provided for @distribucion.
  ///
  /// In es, this message translates to:
  /// **'Distribución'**
  String get distribucion;

  /// No description provided for @divididoConFotoDifuminada.
  ///
  /// In es, this message translates to:
  /// **'Dividido con foto difuminada'**
  String get divididoConFotoDifuminada;

  /// No description provided for @documento.
  ///
  /// In es, this message translates to:
  /// **'Documento'**
  String get documento;

  /// No description provided for @documentoVarEmitidoVar.
  ///
  /// In es, this message translates to:
  /// **'Documento {v0} emitido ({v1}).'**
  String documentoVarEmitidoVar(String v0, String v1);

  /// No description provided for @documentoRut.
  ///
  /// In es, this message translates to:
  /// **'Documento / RUT'**
  String get documentoRut;

  /// No description provided for @documentoDelCliente.
  ///
  /// In es, this message translates to:
  /// **'Documento del cliente'**
  String get documentoDelCliente;

  /// No description provided for @documentoSoporte.
  ///
  /// In es, this message translates to:
  /// **'Documento Soporte'**
  String get documentoSoporte;

  /// No description provided for @documentoYDestinatario.
  ///
  /// In es, this message translates to:
  /// **'Documento y destinatario'**
  String get documentoYDestinatario;

  /// No description provided for @documentosDian.
  ///
  /// In es, this message translates to:
  /// **'Documentos DIAN'**
  String get documentosDian;

  /// No description provided for @domingo.
  ///
  /// In es, this message translates to:
  /// **'Domingo'**
  String get domingo;

  /// No description provided for @drogueriaFarmacia.
  ///
  /// In es, this message translates to:
  /// **'Droguería / Farmacia'**
  String get drogueriaFarmacia;

  /// No description provided for @dueno.
  ///
  /// In es, this message translates to:
  /// **'Dueño'**
  String get dueno;

  /// No description provided for @duenoContratado.
  ///
  /// In es, this message translates to:
  /// **'DUEÑO CONTRATADO'**
  String get duenoContratado;

  /// No description provided for @duenoCreadoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Dueño creado correctamente'**
  String get duenoCreadoCorrectamente;

  /// No description provided for @duenos.
  ///
  /// In es, this message translates to:
  /// **'Dueños'**
  String get duenos;

  /// No description provided for @duenos2.
  ///
  /// In es, this message translates to:
  /// **'dueños ·'**
  String get duenos2;

  /// No description provided for @duenosAdminsContratadosVar.
  ///
  /// In es, this message translates to:
  /// **'Dueños / Admins contratados ({v0})'**
  String duenosAdminsContratadosVar(String v0);

  /// No description provided for @duenosPermisos.
  ///
  /// In es, this message translates to:
  /// **'Dueños / Permisos'**
  String get duenosPermisos;

  /// No description provided for @duenosActivos.
  ///
  /// In es, this message translates to:
  /// **'Dueños activos'**
  String get duenosActivos;

  /// No description provided for @duenosContratados.
  ///
  /// In es, this message translates to:
  /// **'Dueños contratados'**
  String get duenosContratados;

  /// No description provided for @duenosContratados2.
  ///
  /// In es, this message translates to:
  /// **'Dueños Contratados'**
  String get duenosContratados2;

  /// No description provided for @duenosContratados3.
  ///
  /// In es, this message translates to:
  /// **'DUEÑOS CONTRATADOS'**
  String get duenosContratados3;

  /// No description provided for @duenosYClientesContratados.
  ///
  /// In es, this message translates to:
  /// **'Dueños y Clientes Contratados'**
  String get duenosYClientesContratados;

  /// No description provided for @duenosYTenants.
  ///
  /// In es, this message translates to:
  /// **'Dueños y Tenants'**
  String get duenosYTenants;

  /// No description provided for @duenosYTenantsVar.
  ///
  /// In es, this message translates to:
  /// **'Dueños y Tenants ({v0})'**
  String duenosYTenantsVar(String v0);

  /// No description provided for @editandoPermisosIndividualesDe.
  ///
  /// In es, this message translates to:
  /// **'Editando permisos individuales de'**
  String get editandoPermisosIndividualesDe;

  /// No description provided for @editar.
  ///
  /// In es, this message translates to:
  /// **'Editar'**
  String get editar;

  /// No description provided for @editarVar.
  ///
  /// In es, this message translates to:
  /// **'Editar {v0}'**
  String editarVar(String v0);

  /// No description provided for @editarCategoria.
  ///
  /// In es, this message translates to:
  /// **'Editar Categoría'**
  String get editarCategoria;

  /// No description provided for @editarCliente.
  ///
  /// In es, this message translates to:
  /// **'Editar Cliente'**
  String get editarCliente;

  /// No description provided for @editarCredito.
  ///
  /// In es, this message translates to:
  /// **'Editar crédito'**
  String get editarCredito;

  /// No description provided for @editarCreditoAProveedor.
  ///
  /// In es, this message translates to:
  /// **'Editar Crédito a Proveedor'**
  String get editarCreditoAProveedor;

  /// No description provided for @editarDatosYPermisos.
  ///
  /// In es, this message translates to:
  /// **'Editar datos y permisos'**
  String get editarDatosYPermisos;

  /// No description provided for @editarGasto.
  ///
  /// In es, this message translates to:
  /// **'Editar gasto'**
  String get editarGasto;

  /// No description provided for @editarGasto2.
  ///
  /// In es, this message translates to:
  /// **'Editar Gasto'**
  String get editarGasto2;

  /// No description provided for @editarMarca.
  ///
  /// In es, this message translates to:
  /// **'Editar Marca'**
  String get editarMarca;

  /// No description provided for @editarPrecio.
  ///
  /// In es, this message translates to:
  /// **'Editar precio'**
  String get editarPrecio;

  /// No description provided for @editarProducto.
  ///
  /// In es, this message translates to:
  /// **'Editar Producto'**
  String get editarProducto;

  /// No description provided for @editarProveedor.
  ///
  /// In es, this message translates to:
  /// **'Editar Proveedor'**
  String get editarProveedor;

  /// No description provided for @editorialClaro.
  ///
  /// In es, this message translates to:
  /// **'Editorial Claro'**
  String get editorialClaro;

  /// No description provided for @efectivo.
  ///
  /// In es, this message translates to:
  /// **'Efectivo'**
  String get efectivo;

  /// No description provided for @egresosEnTodasLasSedes.
  ///
  /// In es, this message translates to:
  /// **'Egresos en todas las sedes'**
  String get egresosEnTodasLasSedes;

  /// No description provided for @egresosOperativosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'Egresos operativos registrados'**
  String get egresosOperativosRegistrados;

  /// No description provided for @ejProductoDanadoClienteCambioDe.
  ///
  /// In es, this message translates to:
  /// **'Ej: Producto dañado, cliente cambió de opinión...'**
  String get ejProductoDanadoClienteCambioDe;

  /// No description provided for @ej1000000.
  ///
  /// In es, this message translates to:
  /// **'Ej. 1000000'**
  String get ej1000000;

  /// No description provided for @ej150000.
  ///
  /// In es, this message translates to:
  /// **'Ej. 150000'**
  String get ej150000;

  /// No description provided for @ej573001234567.
  ///
  /// In es, this message translates to:
  /// **'Ej. 573001234567'**
  String get ej573001234567;

  /// No description provided for @ej8.
  ///
  /// In es, this message translates to:
  /// **'Ej. 8'**
  String get ej8;

  /// No description provided for @ejAtentamenteElEquipoDeMi.
  ///
  /// In es, this message translates to:
  /// **'Ej. Atentamente, el equipo de Mi Empresa · +57 300 000 0000'**
  String get ejAtentamenteElEquipoDeMi;

  /// No description provided for @ejAutomaxFacturacion.
  ///
  /// In es, this message translates to:
  /// **'Ej. AutoMax Facturación'**
  String get ejAutomaxFacturacion;

  /// No description provided for @ejCajeroNocturnoBodegueroContador.
  ///
  /// In es, this message translates to:
  /// **'Ej. Cajero Nocturno, Bodeguero, Contador...'**
  String get ejCajeroNocturnoBodegueroContador;

  /// No description provided for @ejCajeroTurnoTarde.
  ///
  /// In es, this message translates to:
  /// **'Ej. Cajero Turno Tarde'**
  String get ejCajeroTurnoTarde;

  /// No description provided for @ejClientesFrecuentes.
  ///
  /// In es, this message translates to:
  /// **'Ej. Clientes frecuentes'**
  String get ejClientesFrecuentes;

  /// No description provided for @ejConectorN8nInventario.
  ///
  /// In es, this message translates to:
  /// **'Ej. Conector n8n Inventario'**
  String get ejConectorN8nInventario;

  /// No description provided for @ejHondaAktYamaha.
  ///
  /// In es, this message translates to:
  /// **'Ej. HONDA, AKT, YAMAHA'**
  String get ejHondaAktYamaha;

  /// No description provided for @ejKitArrastreAkt125.
  ///
  /// In es, this message translates to:
  /// **'Ej. KIT ARRASTRE AKT 125'**
  String get ejKitArrastreAkt125;

  /// No description provided for @ejPedido450.
  ///
  /// In es, this message translates to:
  /// **'Ej. Pedido #450'**
  String get ejPedido450;

  /// No description provided for @ejPistonesFrenosValvulas.
  ///
  /// In es, this message translates to:
  /// **'Ej. PISTONES, FRENOS, VÁLVULAS'**
  String get ejPistonesFrenosValvulas;

  /// No description provided for @ejPriorizaAlertasDeAltaRotacion.
  ///
  /// In es, this message translates to:
  /// **'Ej. Prioriza alertas de alta rotación, sugiere compras cuando queden menos de 5 días de stock...'**
  String get ejPriorizaAlertasDeAltaRotacion;

  /// No description provided for @ejPvp.
  ///
  /// In es, this message translates to:
  /// **'Ej. PVP'**
  String get ejPvp;

  /// No description provided for @ejRegimenComunFacturaPos.
  ///
  /// In es, this message translates to:
  /// **'Ej. Régimen Común · Factura POS'**
  String get ejRegimenComunFacturaPos;

  /// No description provided for @ejSedeNorte.
  ///
  /// In es, this message translates to:
  /// **'Ej. Sede Norte'**
  String get ejSedeNorte;

  /// No description provided for @ejSedeNorteRepuestos.
  ///
  /// In es, this message translates to:
  /// **'Ej. Sede Norte · Repuestos'**
  String get ejSedeNorteRepuestos;

  /// No description provided for @ejSedePrincipal.
  ///
  /// In es, this message translates to:
  /// **'Ej. Sede Principal'**
  String get ejSedePrincipal;

  /// No description provided for @ejSucursalNorteRegimenComun.
  ///
  /// In es, this message translates to:
  /// **'Ej. Sucursal Norte · Régimen Común'**
  String get ejSucursalNorteRegimenComun;

  /// No description provided for @ejVentasPorCategoriaMes.
  ///
  /// In es, this message translates to:
  /// **'Ej. Ventas por Categoría (Mes)'**
  String get ejVentasPorCategoriaMes;

  /// No description provided for @ejecutarReglasAhora.
  ///
  /// In es, this message translates to:
  /// **'Ejecutar reglas ahora'**
  String get ejecutarReglasAhora;

  /// No description provided for @ejecutivoOscuro.
  ///
  /// In es, this message translates to:
  /// **'Ejecutivo Oscuro'**
  String get ejecutivoOscuro;

  /// No description provided for @elArchivoNoContieneDatosValidos.
  ///
  /// In es, this message translates to:
  /// **'El archivo no contiene datos válidos'**
  String get elArchivoNoContieneDatosValidos;

  /// No description provided for @elCarritoDeComprasEstaVacio.
  ///
  /// In es, this message translates to:
  /// **'El carrito de compras está vacío'**
  String get elCarritoDeComprasEstaVacio;

  /// No description provided for @elCodigoSkuEsObligatorioSegun.
  ///
  /// In es, this message translates to:
  /// **'El Código / SKU es obligatorio según tu configuración'**
  String get elCodigoSkuEsObligatorioSegun;

  /// No description provided for @elCostoDeCompraEsObligatorio.
  ///
  /// In es, this message translates to:
  /// **'El costo de compra es obligatorio según tu configuración'**
  String get elCostoDeCompraEsObligatorio;

  /// No description provided for @elDescuentoVarSuperaTuLimite.
  ///
  /// In es, this message translates to:
  /// **'El descuento ({v0}%) supera tu límite sin PIN ({v1}%). Ingresa el PIN del supervisor en la confirmación.'**
  String elDescuentoVarSuperaTuLimite(String v0, String v1);

  /// No description provided for @elEnlaceDeAccesoExpiroO.
  ///
  /// In es, this message translates to:
  /// **'El enlace de acceso expiró o ya fue utilizado. Inicia sesión normalmente.'**
  String get elEnlaceDeAccesoExpiroO;

  /// No description provided for @elEnlaceRapidoExpiroOYa.
  ///
  /// In es, this message translates to:
  /// **'El enlace rápido expiró o ya fue utilizado. Inicia sesión normalmente.'**
  String get elEnlaceRapidoExpiroOYa;

  /// No description provided for @elIncidenteYaFueReportadoAutomaticamente.
  ///
  /// In es, this message translates to:
  /// **'El incidente ya fue reportado automáticamente al equipo técnico. Tus datos y ventas están seguros.'**
  String get elIncidenteYaFueReportadoAutomaticamente;

  /// No description provided for @elPeriodoDeVigenciaYLos.
  ///
  /// In es, this message translates to:
  /// **'El período de vigencia y los días de gracia finalizaron.'**
  String get elPeriodoDeVigenciaYLos;

  /// No description provided for @elPinDebeTenerAlMenos.
  ///
  /// In es, this message translates to:
  /// **'El PIN debe tener al menos 4 dígitos.'**
  String get elPinDebeTenerAlMenos;

  /// No description provided for @elPinDebeTenerExactamente6.
  ///
  /// In es, this message translates to:
  /// **'El PIN debe tener exactamente 6 dígitos'**
  String get elPinDebeTenerExactamente6;

  /// No description provided for @elPortalDeClientesB2bNo.
  ///
  /// In es, this message translates to:
  /// **'El Portal de Clientes B2B no está habilitado para este negocio.'**
  String get elPortalDeClientesB2bNo;

  /// No description provided for @elProducto.
  ///
  /// In es, this message translates to:
  /// **'El producto'**
  String get elProducto;

  /// No description provided for @elSistemaGuardaUnHistorialCifrado.
  ///
  /// In es, this message translates to:
  /// **'El sistema guarda un historial cifrado de contraseñas: no podrás reutilizar claves usadas anteriormente.'**
  String get elSistemaGuardaUnHistorialCifrado;

  /// No description provided for @elStockDeTodosLosArticulos.
  ///
  /// In es, this message translates to:
  /// **'El stock de todos los artículos vendidos será restaurado automáticamente'**
  String get elStockDeTodosLosArticulos;

  /// No description provided for @eligeQueBloquesOperativosAparecenEn.
  ///
  /// In es, this message translates to:
  /// **'Elige qué bloques operativos aparecen en tu pantalla de inicio. Tu PWA instalada en'**
  String get eligeQueBloquesOperativosAparecenEn;

  /// No description provided for @eligeTuMetodoPreferidoParaRenovar.
  ///
  /// In es, this message translates to:
  /// **'Elige tu método preferido para renovar tu servicio al instante.'**
  String get eligeTuMetodoPreferidoParaRenovar;

  /// No description provided for @eliminacionesDelete.
  ///
  /// In es, this message translates to:
  /// **'Eliminaciones (DELETE)'**
  String get eliminacionesDelete;

  /// No description provided for @eliminacionesHoy.
  ///
  /// In es, this message translates to:
  /// **'Eliminaciones hoy'**
  String get eliminacionesHoy;

  /// No description provided for @eliminando.
  ///
  /// In es, this message translates to:
  /// **'Eliminando...'**
  String get eliminando;

  /// No description provided for @eliminar.
  ///
  /// In es, this message translates to:
  /// **'Eliminar'**
  String get eliminar;

  /// No description provided for @eliminarVar.
  ///
  /// In es, this message translates to:
  /// **'Eliminar {v0}'**
  String eliminarVar(String v0);

  /// No description provided for @eliminarCategoria2.
  ///
  /// In es, this message translates to:
  /// **'Eliminar categoría'**
  String get eliminarCategoria2;

  /// No description provided for @eliminarCliente2.
  ///
  /// In es, this message translates to:
  /// **'Eliminar cliente'**
  String get eliminarCliente2;

  /// No description provided for @eliminarContrasenaGuardada.
  ///
  /// In es, this message translates to:
  /// **'Eliminar contraseña guardada'**
  String get eliminarContrasenaGuardada;

  /// No description provided for @eliminarCredito.
  ///
  /// In es, this message translates to:
  /// **'Eliminar crédito'**
  String get eliminarCredito;

  /// No description provided for @eliminarCredito2.
  ///
  /// In es, this message translates to:
  /// **'Eliminar Crédito'**
  String get eliminarCredito2;

  /// No description provided for @eliminarDefinitivamente.
  ///
  /// In es, this message translates to:
  /// **'Eliminar definitivamente'**
  String get eliminarDefinitivamente;

  /// No description provided for @eliminarEncargado.
  ///
  /// In es, this message translates to:
  /// **'Eliminar encargado'**
  String get eliminarEncargado;

  /// No description provided for @eliminarFoto.
  ///
  /// In es, this message translates to:
  /// **'Eliminar foto'**
  String get eliminarFoto;

  /// No description provided for @eliminarGasto.
  ///
  /// In es, this message translates to:
  /// **'Eliminar gasto'**
  String get eliminarGasto;

  /// No description provided for @eliminarGasto2.
  ///
  /// In es, this message translates to:
  /// **'Eliminar Gasto'**
  String get eliminarGasto2;

  /// No description provided for @eliminarMarca2.
  ///
  /// In es, this message translates to:
  /// **'Eliminar marca'**
  String get eliminarMarca2;

  /// No description provided for @eliminarPlantilla.
  ///
  /// In es, this message translates to:
  /// **'Eliminar plantilla'**
  String get eliminarPlantilla;

  /// No description provided for @eliminarProducto.
  ///
  /// In es, this message translates to:
  /// **'Eliminar producto'**
  String get eliminarProducto;

  /// No description provided for @eliminarProveedor2.
  ///
  /// In es, this message translates to:
  /// **'Eliminar proveedor'**
  String get eliminarProveedor2;

  /// No description provided for @eliminarVentaHechaPorError.
  ///
  /// In es, this message translates to:
  /// **'Eliminar Venta (Hecha por error)'**
  String get eliminarVentaHechaPorError;

  /// No description provided for @email.
  ///
  /// In es, this message translates to:
  /// **'Email'**
  String get email;

  /// No description provided for @emailOrTaxIdDocument.
  ///
  /// In es, this message translates to:
  /// **'Email or Tax ID / Document'**
  String get emailOrTaxIdDocument;

  /// No description provided for @emisionDeFacturasElectronicasNotasCredito.
  ///
  /// In es, this message translates to:
  /// **'Emisión de facturas electrónicas, notas crédito y documentos soporte (DIAN Directo UBL 2.1 o Factus API)'**
  String get emisionDeFacturasElectronicasNotasCredito;

  /// No description provided for @emisionElectronicaUbl21Directa.
  ///
  /// In es, this message translates to:
  /// **'Emisión electrónica UBL 2.1 directa (.p12) o vía Factus API con CUFE, XML y notas crédito.'**
  String get emisionElectronicaUbl21Directa;

  /// No description provided for @emisionFiscal.
  ///
  /// In es, this message translates to:
  /// **'Emisión fiscal'**
  String get emisionFiscal;

  /// No description provided for @emisionRapidaDesdeVentasRecientes.
  ///
  /// In es, this message translates to:
  /// **'Emisión Rápida desde Ventas Recientes'**
  String get emisionRapidaDesdeVentasRecientes;

  /// No description provided for @emitirAutomaticamenteAlVender.
  ///
  /// In es, this message translates to:
  /// **'Emitir automáticamente al vender'**
  String get emitirAutomaticamenteAlVender;

  /// No description provided for @emitirFacturaElectronicaDianFactus.
  ///
  /// In es, this message translates to:
  /// **'Emitir Factura Electrónica (DIAN / Factus)'**
  String get emitirFacturaElectronicaDianFactus;

  /// No description provided for @emitirFe.
  ///
  /// In es, this message translates to:
  /// **'Emitir FE'**
  String get emitirFe;

  /// No description provided for @empleado.
  ///
  /// In es, this message translates to:
  /// **'empleado'**
  String get empleado;

  /// No description provided for @empresa.
  ///
  /// In es, this message translates to:
  /// **'Empresa'**
  String get empresa;

  /// No description provided for @enAlistamientoProceso.
  ///
  /// In es, this message translates to:
  /// **'En Alistamiento / Proceso'**
  String get enAlistamientoProceso;

  /// No description provided for @enCatalogo.
  ///
  /// In es, this message translates to:
  /// **'en catálogo'**
  String get enCatalogo;

  /// No description provided for @enLaBarraDeDireccionesArriba.
  ///
  /// In es, this message translates to:
  /// **'en la barra de direcciones arriba a la derecha (o en'**
  String get enLaBarraDeDireccionesArriba;

  /// No description provided for @enLaPestana.
  ///
  /// In es, this message translates to:
  /// **'en la pestaña'**
  String get enLaPestana;

  /// No description provided for @enLinea.
  ///
  /// In es, this message translates to:
  /// **'EN LÍNEA'**
  String get enLinea;

  /// No description provided for @enRevision.
  ///
  /// In es, this message translates to:
  /// **'En Revisión'**
  String get enRevision;

  /// No description provided for @enStock.
  ///
  /// In es, this message translates to:
  /// **'En stock'**
  String get enStock;

  /// No description provided for @enStockCritico.
  ///
  /// In es, this message translates to:
  /// **'en stock crítico'**
  String get enStockCritico;

  /// No description provided for @enTransito.
  ///
  /// In es, this message translates to:
  /// **'En Tránsito'**
  String get enTransito;

  /// No description provided for @enWompiParaActivacionAutomaticaAl.
  ///
  /// In es, this message translates to:
  /// **'en Wompi para activación automática al instante.'**
  String get enWompiParaActivacionAutomaticaAl;

  /// No description provided for @encargado.
  ///
  /// In es, this message translates to:
  /// **'Encargado'**
  String get encargado;

  /// No description provided for @encargadoVar.
  ///
  /// In es, this message translates to:
  /// **'Encargado · {v0}'**
  String encargadoVar(String v0);

  /// No description provided for @encargadoSoloLectura.
  ///
  /// In es, this message translates to:
  /// **'Encargado · Solo lectura'**
  String get encargadoSoloLectura;

  /// No description provided for @encargadoCreadoConPermisosPersonalizados.
  ///
  /// In es, this message translates to:
  /// **'Encargado creado con permisos personalizados'**
  String get encargadoCreadoConPermisosPersonalizados;

  /// No description provided for @encargadoEliminado.
  ///
  /// In es, this message translates to:
  /// **'Encargado eliminado'**
  String get encargadoEliminado;

  /// No description provided for @encargadoYPermisosActualizados.
  ///
  /// In es, this message translates to:
  /// **'Encargado y permisos actualizados'**
  String get encargadoYPermisosActualizados;

  /// No description provided for @encargados.
  ///
  /// In es, this message translates to:
  /// **'Encargados'**
  String get encargados;

  /// No description provided for @encargadosActivos.
  ///
  /// In es, this message translates to:
  /// **'Encargados activos'**
  String get encargadosActivos;

  /// No description provided for @encargadosYParametrizacionDePermisos.
  ///
  /// In es, this message translates to:
  /// **'Encargados y Parametrización de Permisos'**
  String get encargadosYParametrizacionDePermisos;

  /// No description provided for @encargadosYPermisos.
  ///
  /// In es, this message translates to:
  /// **'Encargados y Permisos'**
  String get encargadosYPermisos;

  /// No description provided for @enfocadoSoloEnElAcceso.
  ///
  /// In es, this message translates to:
  /// **'Enfocado solo en el acceso'**
  String get enfocadoSoloEnElAcceso;

  /// No description provided for @enlaceCopiado.
  ///
  /// In es, this message translates to:
  /// **'Enlace copiado.'**
  String get enlaceCopiado;

  /// No description provided for @enlaceDePagoCopiadoAlPortapapeles.
  ///
  /// In es, this message translates to:
  /// **'Enlace de pago copiado al portapapeles.'**
  String get enlaceDePagoCopiadoAlPortapapeles;

  /// No description provided for @enlaceDePagoNoEncontradoO.
  ///
  /// In es, this message translates to:
  /// **'Enlace de pago no encontrado o vencido.'**
  String get enlaceDePagoNoEncontradoO;

  /// No description provided for @enlaceDeTuTiendaPublica.
  ///
  /// In es, this message translates to:
  /// **'Enlace de tu tienda pública'**
  String get enlaceDeTuTiendaPublica;

  /// No description provided for @enlaceDelPortalB2bCopiado.
  ///
  /// In es, this message translates to:
  /// **'Enlace del Portal B2B copiado.'**
  String get enlaceDelPortalB2bCopiado;

  /// No description provided for @enlaceNoDisponible.
  ///
  /// In es, this message translates to:
  /// **'Enlace no disponible'**
  String get enlaceNoDisponible;

  /// No description provided for @entendidoYAceptado.
  ///
  /// In es, this message translates to:
  /// **'Entendido y Aceptado'**
  String get entendidoYAceptado;

  /// No description provided for @enterThe6DigitCodeSent.
  ///
  /// In es, this message translates to:
  /// **'Enter the 6-digit code sent to {v0}.'**
  String enterThe6DigitCodeSent(String v0);

  /// No description provided for @entrar.
  ///
  /// In es, this message translates to:
  /// **'Entrar'**
  String get entrar;

  /// No description provided for @entrarAAdministrarEsteNegocio.
  ///
  /// In es, this message translates to:
  /// **'Entrar a administrar este negocio'**
  String get entrarAAdministrarEsteNegocio;

  /// No description provided for @entrarAAdministrarEsteNegocioComo.
  ///
  /// In es, this message translates to:
  /// **'Entrar a administrar este negocio como SuperAdmin'**
  String get entrarAAdministrarEsteNegocioComo;

  /// No description provided for @entregada.
  ///
  /// In es, this message translates to:
  /// **'Entregada'**
  String get entregada;

  /// No description provided for @enviandoPin.
  ///
  /// In es, this message translates to:
  /// **'Enviando PIN...'**
  String get enviandoPin;

  /// No description provided for @enviando.
  ///
  /// In es, this message translates to:
  /// **'Enviando...'**
  String get enviando;

  /// No description provided for @enviar.
  ///
  /// In es, this message translates to:
  /// **'Enviar'**
  String get enviar;

  /// No description provided for @enviarCierrePorCorreo.
  ///
  /// In es, this message translates to:
  /// **'Enviar Cierre por Correo'**
  String get enviarCierrePorCorreo;

  /// No description provided for @enviarCodigoPin.
  ///
  /// In es, this message translates to:
  /// **'Enviar código PIN'**
  String get enviarCodigoPin;

  /// No description provided for @enviarComprobanteRenovarPorWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Enviar comprobante / Renovar por WhatsApp'**
  String get enviarComprobanteRenovarPorWhatsapp;

  /// No description provided for @enviarComprobantePorWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Enviar comprobante por WhatsApp'**
  String get enviarComprobantePorWhatsapp;

  /// No description provided for @enviarMensajePorWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Enviar mensaje por WhatsApp'**
  String get enviarMensajePorWhatsapp;

  /// No description provided for @enviarPorWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Enviar por WhatsApp'**
  String get enviarPorWhatsapp;

  /// No description provided for @equipo.
  ///
  /// In es, this message translates to:
  /// **'Equipo'**
  String get equipo;

  /// No description provided for @error.
  ///
  /// In es, this message translates to:
  /// **'Error'**
  String get error;

  /// No description provided for @errorAlActualizarContrasena.
  ///
  /// In es, this message translates to:
  /// **'Error al actualizar contraseña'**
  String get errorAlActualizarContrasena;

  /// No description provided for @errorAlActualizarElCredito.
  ///
  /// In es, this message translates to:
  /// **'Error al actualizar el crédito'**
  String get errorAlActualizarElCredito;

  /// No description provided for @errorAlActualizarGasto.
  ///
  /// In es, this message translates to:
  /// **'Error al actualizar gasto'**
  String get errorAlActualizarGasto;

  /// No description provided for @errorAlActualizarNegocioSoloEl.
  ///
  /// In es, this message translates to:
  /// **'Error al actualizar negocio (solo el dueño puede)'**
  String get errorAlActualizarNegocioSoloEl;

  /// No description provided for @errorAlActualizarStock.
  ///
  /// In es, this message translates to:
  /// **'Error al actualizar stock'**
  String get errorAlActualizarStock;

  /// No description provided for @errorAlCambiarContrasena.
  ///
  /// In es, this message translates to:
  /// **'Error al cambiar contraseña'**
  String get errorAlCambiarContrasena;

  /// No description provided for @errorAlCambiarCorreo.
  ///
  /// In es, this message translates to:
  /// **'Error al cambiar correo'**
  String get errorAlCambiarCorreo;

  /// No description provided for @errorAlCargarAuditoria.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar auditoría'**
  String get errorAlCargarAuditoria;

  /// No description provided for @errorAlCargarCategorias.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar categorías'**
  String get errorAlCargarCategorias;

  /// No description provided for @errorAlCargarClientes.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar clientes'**
  String get errorAlCargarClientes;

  /// No description provided for @errorAlCargarDatos.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar datos'**
  String get errorAlCargarDatos;

  /// No description provided for @errorAlCargarDisponibilidadDeProductos.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar disponibilidad de productos'**
  String get errorAlCargarDisponibilidadDeProductos;

  /// No description provided for @errorAlCargarDocumentosComerciales.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar documentos comerciales.'**
  String get errorAlCargarDocumentosComerciales;

  /// No description provided for @errorAlCargarDuenosContratados.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar dueños contratados'**
  String get errorAlCargarDuenosContratados;

  /// No description provided for @errorAlCargarEncargados.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar encargados'**
  String get errorAlCargarEncargados;

  /// No description provided for @errorAlCargarHistorial.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar historial'**
  String get errorAlCargarHistorial;

  /// No description provided for @errorAlCargarHistorialDeVentas.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar historial de ventas'**
  String get errorAlCargarHistorialDeVentas;

  /// No description provided for @errorAlCargarInformeConsolidado.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar informe consolidado'**
  String get errorAlCargarInformeConsolidado;

  /// No description provided for @errorAlCargarMarcas.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar marcas'**
  String get errorAlCargarMarcas;

  /// No description provided for @errorAlCargarMetricasDelDashboard.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar métricas del dashboard'**
  String get errorAlCargarMetricasDelDashboard;

  /// No description provided for @errorAlCargarNegocios.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar negocios'**
  String get errorAlCargarNegocios;

  /// No description provided for @errorAlCargarPanelSuperadmin.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar panel SuperAdmin'**
  String get errorAlCargarPanelSuperadmin;

  /// No description provided for @errorAlCargarProveedores.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar proveedores'**
  String get errorAlCargarProveedores;

  /// No description provided for @errorAlCargarVentas.
  ///
  /// In es, this message translates to:
  /// **'Error al cargar ventas'**
  String get errorAlCargarVentas;

  /// No description provided for @errorAlCrearElNegocio.
  ///
  /// In es, this message translates to:
  /// **'Error al crear el negocio'**
  String get errorAlCrearElNegocio;

  /// No description provided for @errorAlCrearNegocio.
  ///
  /// In es, this message translates to:
  /// **'Error al crear negocio'**
  String get errorAlCrearNegocio;

  /// No description provided for @errorAlEliminarCategoria.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar categoría'**
  String get errorAlEliminarCategoria;

  /// No description provided for @errorAlEliminarCliente.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar cliente'**
  String get errorAlEliminarCliente;

  /// No description provided for @errorAlEliminarElCredito.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar el crédito'**
  String get errorAlEliminarElCredito;

  /// No description provided for @errorAlEliminarElLogo.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar el logo'**
  String get errorAlEliminarElLogo;

  /// No description provided for @errorAlEliminarEncargado.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar encargado'**
  String get errorAlEliminarEncargado;

  /// No description provided for @errorAlEliminarGasto.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar gasto'**
  String get errorAlEliminarGasto;

  /// No description provided for @errorAlEliminarLaFoto.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar la foto'**
  String get errorAlEliminarLaFoto;

  /// No description provided for @errorAlEliminarLaVenta.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar la venta'**
  String get errorAlEliminarLaVenta;

  /// No description provided for @errorAlEliminarMarca.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar marca'**
  String get errorAlEliminarMarca;

  /// No description provided for @errorAlEliminarNegocioSoloEl.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar negocio (solo el dueño puede)'**
  String get errorAlEliminarNegocioSoloEl;

  /// No description provided for @errorAlEliminarProducto.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar producto'**
  String get errorAlEliminarProducto;

  /// No description provided for @errorAlEliminarProveedor.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar proveedor'**
  String get errorAlEliminarProveedor;

  /// No description provided for @errorAlEnviarElCodigoPin.
  ///
  /// In es, this message translates to:
  /// **'Error al enviar el código PIN'**
  String get errorAlEnviarElCodigoPin;

  /// No description provided for @errorAlGenerarElArchivoExcel.
  ///
  /// In es, this message translates to:
  /// **'Error al generar el archivo Excel'**
  String get errorAlGenerarElArchivoExcel;

  /// No description provided for @errorAlGenerarElArchivoPdf.
  ///
  /// In es, this message translates to:
  /// **'Error al generar el archivo PDF'**
  String get errorAlGenerarElArchivoPdf;

  /// No description provided for @errorAlGenerarElBackup.
  ///
  /// In es, this message translates to:
  /// **'Error al generar el backup'**
  String get errorAlGenerarElBackup;

  /// No description provided for @errorAlGuardar.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar'**
  String get errorAlGuardar;

  /// No description provided for @errorAlGuardarCategoria.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar categoría'**
  String get errorAlGuardarCategoria;

  /// No description provided for @errorAlGuardarCliente.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar cliente'**
  String get errorAlGuardarCliente;

  /// No description provided for @errorAlGuardarConfiguracionIa.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar configuración IA'**
  String get errorAlGuardarConfiguracionIa;

  /// No description provided for @errorAlGuardarConfiguracion.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar configuración.'**
  String get errorAlGuardarConfiguracion;

  /// No description provided for @errorAlGuardarDueno.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar dueño'**
  String get errorAlGuardarDueno;

  /// No description provided for @errorAlGuardarEncargado.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar encargado'**
  String get errorAlGuardarEncargado;

  /// No description provided for @errorAlGuardarMarca.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar marca'**
  String get errorAlGuardarMarca;

  /// No description provided for @errorAlGuardarProducto.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar producto'**
  String get errorAlGuardarProducto;

  /// No description provided for @errorAlGuardarProveedor.
  ///
  /// In es, this message translates to:
  /// **'Error al guardar proveedor'**
  String get errorAlGuardarProveedor;

  /// No description provided for @errorAlImportarElArchivoExcel.
  ///
  /// In es, this message translates to:
  /// **'Error al importar el archivo Excel'**
  String get errorAlImportarElArchivoExcel;

  /// No description provided for @errorAlIniciarSesion.
  ///
  /// In es, this message translates to:
  /// **'Error al iniciar sesión'**
  String get errorAlIniciarSesion;

  /// No description provided for @errorAlProcesarDevolucion.
  ///
  /// In es, this message translates to:
  /// **'Error al procesar devolución'**
  String get errorAlProcesarDevolucion;

  /// No description provided for @errorAlProcesarLaVenta.
  ///
  /// In es, this message translates to:
  /// **'Error al procesar la venta'**
  String get errorAlProcesarLaVenta;

  /// No description provided for @errorAlRegistrarElAbono.
  ///
  /// In es, this message translates to:
  /// **'Error al registrar el abono'**
  String get errorAlRegistrarElAbono;

  /// No description provided for @errorAlRegistrarGasto.
  ///
  /// In es, this message translates to:
  /// **'Error al registrar gasto'**
  String get errorAlRegistrarGasto;

  /// No description provided for @errorAlRegistrarLaDeuda.
  ///
  /// In es, this message translates to:
  /// **'Error al registrar la deuda'**
  String get errorAlRegistrarLaDeuda;

  /// No description provided for @errorAlRestablecerLaContrasena.
  ///
  /// In es, this message translates to:
  /// **'Error al restablecer la contraseña'**
  String get errorAlRestablecerLaContrasena;

  /// No description provided for @errorAlSincronizarVentaOffline.
  ///
  /// In es, this message translates to:
  /// **'Error al sincronizar venta offline'**
  String get errorAlSincronizarVentaOffline;

  /// No description provided for @errorAlSubirElLogo.
  ///
  /// In es, this message translates to:
  /// **'Error al subir el logo'**
  String get errorAlSubirElLogo;

  /// No description provided for @errorAlSubirImagen.
  ///
  /// In es, this message translates to:
  /// **'Error al subir imagen'**
  String get errorAlSubirImagen;

  /// No description provided for @errorAlSubirLaImagenDe.
  ///
  /// In es, this message translates to:
  /// **'Error al subir la imagen de fondo'**
  String get errorAlSubirLaImagenDe;

  /// No description provided for @errorCerrandoLasDemasSesiones.
  ///
  /// In es, this message translates to:
  /// **'Error cerrando las demás sesiones.'**
  String get errorCerrandoLasDemasSesiones;

  /// No description provided for @errorConfirmandoPago.
  ///
  /// In es, this message translates to:
  /// **'Error confirmando pago.'**
  String get errorConfirmandoPago;

  /// No description provided for @errorCreandoPlantillaDeRol.
  ///
  /// In es, this message translates to:
  /// **'Error creando plantilla de rol.'**
  String get errorCreandoPlantillaDeRol;

  /// No description provided for @errorCreandoResolucion.
  ///
  /// In es, this message translates to:
  /// **'Error creando resolución.'**
  String get errorCreandoResolucion;

  /// No description provided for @errorDuranteLaImportacionMasiva.
  ///
  /// In es, this message translates to:
  /// **'Error durante la importación masiva.'**
  String get errorDuranteLaImportacionMasiva;

  /// No description provided for @errorEmitiendoNotaCredito.
  ///
  /// In es, this message translates to:
  /// **'Error emitiendo Nota Crédito.'**
  String get errorEmitiendoNotaCredito;

  /// No description provided for @errorEnviandoPrueba.
  ///
  /// In es, this message translates to:
  /// **'Error enviando prueba.'**
  String get errorEnviandoPrueba;

  /// No description provided for @errorGenerandoApiKey.
  ///
  /// In es, this message translates to:
  /// **'Error generando API Key.'**
  String get errorGenerandoApiKey;

  /// No description provided for @errorGuardandoConfiguracionFiscal.
  ///
  /// In es, this message translates to:
  /// **'Error guardando configuración fiscal.'**
  String get errorGuardandoConfiguracionFiscal;

  /// No description provided for @errorGuardandoConsecutivo.
  ///
  /// In es, this message translates to:
  /// **'Error guardando consecutivo.'**
  String get errorGuardandoConsecutivo;

  /// No description provided for @errorGuardandoPasarela.
  ///
  /// In es, this message translates to:
  /// **'Error guardando pasarela.'**
  String get errorGuardandoPasarela;

  /// No description provided for @errorProbandoConexionConLaPasarela.
  ///
  /// In es, this message translates to:
  /// **'Error probando conexión con la pasarela.'**
  String get errorProbandoConexionConLaPasarela;

  /// No description provided for @errorReintentandoEnvio.
  ///
  /// In es, this message translates to:
  /// **'Error reintentando envío.'**
  String get errorReintentandoEnvio;

  /// No description provided for @errorValidandoCertificadoP12.
  ///
  /// In es, this message translates to:
  /// **'Error validando certificado .p12.'**
  String get errorValidandoCertificadoP12;

  /// No description provided for @escalaVolumenAutomatica.
  ///
  /// In es, this message translates to:
  /// **'Escala volumen automática'**
  String get escalaVolumenAutomatica;

  /// No description provided for @escaladoTipografico.
  ///
  /// In es, this message translates to:
  /// **'Escalado Tipográfico'**
  String get escaladoTipografico;

  /// No description provided for @escaneaCodigoDeBarrasOSku.
  ///
  /// In es, this message translates to:
  /// **'Escanea código de barras o SKU y presiona Enter para agregar al instante...'**
  String get escaneaCodigoDeBarrasOSku;

  /// No description provided for @escaneaElQrOTransfiereA.
  ///
  /// In es, this message translates to:
  /// **'Escanea el QR o transfiere a la llave Bre-B y envía el comprobante.'**
  String get escaneaElQrOTransfiereA;

  /// No description provided for @escaneaEsteCodigoQrOTransfiere.
  ///
  /// In es, this message translates to:
  /// **'Escanea este código QR o transfiere usando la llave Bre-B / Nequi indicada:'**
  String get escaneaEsteCodigoQrOTransfiere;

  /// No description provided for @escaner.
  ///
  /// In es, this message translates to:
  /// **'Escáner'**
  String get escaner;

  /// No description provided for @escribeElNombreOSkuDe.
  ///
  /// In es, this message translates to:
  /// **'Escribe el nombre o SKU de un producto para buscar stock cercano.'**
  String get escribeElNombreOSkuDe;

  /// No description provided for @escribeUnNombreParaLaPlantilla.
  ///
  /// In es, this message translates to:
  /// **'Escribe un nombre para la plantilla de rol'**
  String get escribeUnNombreParaLaPlantilla;

  /// No description provided for @esmeraldaPrecision.
  ///
  /// In es, this message translates to:
  /// **'Esmeralda Precisión'**
  String get esmeraldaPrecision;

  /// No description provided for @esquemaDeColor.
  ///
  /// In es, this message translates to:
  /// **'Esquema de color'**
  String get esquemaDeColor;

  /// No description provided for @esquemaDeColorAmbiental.
  ///
  /// In es, this message translates to:
  /// **'Esquema de Color Ambiental'**
  String get esquemaDeColorAmbiental;

  /// No description provided for @estaAccionEsPermanenteYEliminara.
  ///
  /// In es, this message translates to:
  /// **'Esta acción es permanente y eliminará la referencia junto con sus lotes asociados.'**
  String get estaAccionEsPermanenteYEliminara;

  /// No description provided for @estaAccionEsPermanenteYNo.
  ///
  /// In es, this message translates to:
  /// **'Esta acción es permanente y no se puede deshacer.'**
  String get estaAccionEsPermanenteYNo;

  /// No description provided for @estaAccionRestauraraElStockDe.
  ///
  /// In es, this message translates to:
  /// **'Esta acción restaurará el stock de los artículos seleccionados'**
  String get estaAccionRestauraraElStockDe;

  /// No description provided for @estaFuncionalidadNoEstaHabilitadaPara.
  ///
  /// In es, this message translates to:
  /// **'Esta funcionalidad no está habilitada para tu cuenta. Contacta al administrador si deseas activarla.'**
  String get estaFuncionalidadNoEstaHabilitadaPara;

  /// No description provided for @estaSemana.
  ///
  /// In es, this message translates to:
  /// **'Esta semana'**
  String get estaSemana;

  /// No description provided for @estaVentaSeraEliminadaDelHistorial.
  ///
  /// In es, this message translates to:
  /// **'Esta venta será eliminada del historial y'**
  String get estaVentaSeraEliminadaDelHistorial;

  /// No description provided for @estaVentaTieneVarDiasLimite.
  ///
  /// In es, this message translates to:
  /// **'Esta venta tiene {v0} días (límite sin PIN: {v1} días). Ingresa el PIN del supervisor.'**
  String estaVentaTieneVarDiasLimite(String v0, String v1);

  /// No description provided for @estableceTu.
  ///
  /// In es, this message translates to:
  /// **'Establece tu'**
  String get estableceTu;

  /// No description provided for @establecerMiContrasena.
  ///
  /// In es, this message translates to:
  /// **'Establecer mi Contraseña'**
  String get establecerMiContrasena;

  /// No description provided for @estableciendoSesionSeguraIndependienteParaEste.
  ///
  /// In es, this message translates to:
  /// **'Estableciendo sesión segura independiente para este subdominio.'**
  String get estableciendoSesionSeguraIndependienteParaEste;

  /// No description provided for @estado.
  ///
  /// In es, this message translates to:
  /// **'Estado'**
  String get estado;

  /// No description provided for @estadoApi.
  ///
  /// In es, this message translates to:
  /// **'Estado API'**
  String get estadoApi;

  /// No description provided for @estadoDePago.
  ///
  /// In es, this message translates to:
  /// **'Estado de Pago'**
  String get estadoDePago;

  /// No description provided for @estadoDePuntos.
  ///
  /// In es, this message translates to:
  /// **'Estado de Puntos'**
  String get estadoDePuntos;

  /// No description provided for @estadoDeStock.
  ///
  /// In es, this message translates to:
  /// **'Estado de Stock'**
  String get estadoDeStock;

  /// No description provided for @estadoDelServidor.
  ///
  /// In es, this message translates to:
  /// **'Estado del Servidor'**
  String get estadoDelServidor;

  /// No description provided for @estadoSuscripcion.
  ///
  /// In es, this message translates to:
  /// **'Estado suscripción'**
  String get estadoSuscripcion;

  /// No description provided for @estadoVar.
  ///
  /// In es, this message translates to:
  /// **'Estado: {v0}'**
  String estadoVar(String v0);

  /// No description provided for @estamosEnMantenimiento.
  ///
  /// In es, this message translates to:
  /// **'Estamos en Mantenimiento'**
  String get estamosEnMantenimiento;

  /// No description provided for @estandar.
  ///
  /// In es, this message translates to:
  /// **'Estándar'**
  String get estandar;

  /// No description provided for @estanteUbicacion.
  ///
  /// In es, this message translates to:
  /// **'Estante / Ubicación'**
  String get estanteUbicacion;

  /// No description provided for @estasUsando360partesEnModoAplicacion.
  ///
  /// In es, this message translates to:
  /// **'Estás usando 360PARTES en modo aplicación de escritorio con aceleración nativa. Tienes'**
  String get estasUsando360partesEnModoAplicacion;

  /// No description provided for @esteAno.
  ///
  /// In es, this message translates to:
  /// **'Este año'**
  String get esteAno;

  /// No description provided for @esteCatalogoPublicoNoSeEncuentra.
  ///
  /// In es, this message translates to:
  /// **'Este catálogo público no se encuentra disponible actualmente.'**
  String get esteCatalogoPublicoNoSeEncuentra;

  /// No description provided for @esteDuenoAunNoTieneSedes.
  ///
  /// In es, this message translates to:
  /// **'Este dueño aún no tiene sedes registradas.'**
  String get esteDuenoAunNoTieneSedes;

  /// No description provided for @esteEnlaceYaNoSeEncuentra.
  ///
  /// In es, this message translates to:
  /// **'Este enlace ya no se encuentra activo para pagos.'**
  String get esteEnlaceYaNoSeEncuentra;

  /// No description provided for @esteGastoImpactaraElBalanceNeto.
  ///
  /// In es, this message translates to:
  /// **'Este gasto impactará el balance neto y los gastos totales del negocio.'**
  String get esteGastoImpactaraElBalanceNeto;

  /// No description provided for @esteGastoSuperaVarIngresaEl.
  ///
  /// In es, this message translates to:
  /// **'Este gasto supera \${v0}. Ingresa el PIN del supervisor.'**
  String esteGastoSuperaVarIngresaEl(String v0);

  /// No description provided for @esteMes.
  ///
  /// In es, this message translates to:
  /// **'Este mes'**
  String get esteMes;

  /// No description provided for @esteRepuestoEnOtrosNegociosVar.
  ///
  /// In es, this message translates to:
  /// **'Este repuesto en otros negocios ({v0})'**
  String esteRepuestoEnOtrosNegociosVar(String v0);

  /// No description provided for @esteSemestre.
  ///
  /// In es, this message translates to:
  /// **'Este semestre'**
  String get esteSemestre;

  /// No description provided for @esteTrimestre.
  ///
  /// In es, this message translates to:
  /// **'Este trimestre'**
  String get esteTrimestre;

  /// No description provided for @estiloDePlantillaDeReciboPdf.
  ///
  /// In es, this message translates to:
  /// **'Estilo de plantilla de recibo/PDF en esta sede'**
  String get estiloDePlantillaDeReciboPdf;

  /// No description provided for @estiloVisual.
  ///
  /// In es, this message translates to:
  /// **'Estilo visual'**
  String get estiloVisual;

  /// No description provided for @estiloVisualDePlantilla4Disenos.
  ///
  /// In es, this message translates to:
  /// **'Estilo visual de plantilla (4 diseños)'**
  String get estiloVisualDePlantilla4Disenos;

  /// No description provided for @estiloVisualDelCodigoQr.
  ///
  /// In es, this message translates to:
  /// **'Estilo visual del código QR'**
  String get estiloVisualDelCodigoQr;

  /// No description provided for @estrategiaDeDescuentoDeLotes.
  ///
  /// In es, this message translates to:
  /// **'Estrategia de descuento de lotes'**
  String get estrategiaDeDescuentoDeLotes;

  /// No description provided for @estructuraListaParaImportarComprobantesFv.
  ///
  /// In es, this message translates to:
  /// **'Estructura lista para importar comprobantes FV (ventas), FC (compras) y CE (egresos).'**
  String get estructuraListaParaImportarComprobantesFv;

  /// No description provided for @etapasConfigurablesPorProceso.
  ///
  /// In es, this message translates to:
  /// **'Etapas Configurables por Proceso'**
  String get etapasConfigurablesPorProceso;

  /// No description provided for @etapasDelPipelineGuardadas.
  ///
  /// In es, this message translates to:
  /// **'Etapas del pipeline guardadas.'**
  String get etapasDelPipelineGuardadas;

  /// No description provided for @etiqueta.
  ///
  /// In es, this message translates to:
  /// **'etiqueta'**
  String get etiqueta;

  /// No description provided for @etiquetaBajoLaFirma.
  ///
  /// In es, this message translates to:
  /// **'Etiqueta bajo la firma'**
  String get etiquetaBajoLaFirma;

  /// No description provided for @etiquetaDeMenuActualizada.
  ///
  /// In es, this message translates to:
  /// **'Etiqueta de menú actualizada'**
  String get etiquetaDeMenuActualizada;

  /// No description provided for @etiquetaSuperior.
  ///
  /// In es, this message translates to:
  /// **'Etiqueta superior'**
  String get etiquetaSuperior;

  /// No description provided for @etiquetaVisible.
  ///
  /// In es, this message translates to:
  /// **'Etiqueta visible'**
  String get etiquetaVisible;

  /// No description provided for @eurEuros.
  ///
  /// In es, this message translates to:
  /// **'EUR — Euros'**
  String get eurEuros;

  /// No description provided for @evaluando.
  ///
  /// In es, this message translates to:
  /// **'Evaluando...'**
  String get evaluando;

  /// No description provided for @eventosFiltrados.
  ///
  /// In es, this message translates to:
  /// **'Eventos filtrados'**
  String get eventosFiltrados;

  /// No description provided for @eventosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'Eventos registrados'**
  String get eventosRegistrados;

  /// No description provided for @eventosVar.
  ///
  /// In es, this message translates to:
  /// **'Eventos: {v0}'**
  String eventosVar(String v0);

  /// No description provided for @eventos.
  ///
  /// In es, this message translates to:
  /// **'eventos)'**
  String get eventos;

  /// No description provided for @evolucionDeVentasYGanancias.
  ///
  /// In es, this message translates to:
  /// **'Evolución de Ventas y Ganancias'**
  String get evolucionDeVentasYGanancias;

  /// No description provided for @excel.
  ///
  /// In es, this message translates to:
  /// **'Excel'**
  String get excel;

  /// No description provided for @exigirCedulaNitDelClientePara.
  ///
  /// In es, this message translates to:
  /// **'Exigir Cédula / NIT del cliente para facturar'**
  String get exigirCedulaNitDelClientePara;

  /// No description provided for @exigirPinDeSupervisorParaAnulaciones.
  ///
  /// In es, this message translates to:
  /// **'Exigir PIN de supervisor para anulaciones o devoluciones críticas'**
  String get exigirPinDeSupervisorParaAnulaciones;

  /// No description provided for @exigirPinEnGastosDesde.
  ///
  /// In es, this message translates to:
  /// **'Exigir PIN en gastos desde (\$)'**
  String get exigirPinEnGastosDesde;

  /// No description provided for @exigirSeleccionarClienteRegistradoEnCada.
  ///
  /// In es, this message translates to:
  /// **'Exigir seleccionar cliente registrado en cada venta'**
  String get exigirSeleccionarClienteRegistradoEnCada;

  /// No description provided for @expandirMenu.
  ///
  /// In es, this message translates to:
  /// **'Expandir menú'**
  String get expandirMenu;

  /// No description provided for @exploraNuestroCatalogoActualizadoYHaz.
  ///
  /// In es, this message translates to:
  /// **'Explora nuestro catálogo actualizado y haz tu pedido directo.'**
  String get exploraNuestroCatalogoActualizadoYHaz;

  /// No description provided for @exploraTransaccionesRecientesEmiteFacturasElectronicas.
  ///
  /// In es, this message translates to:
  /// **'Explora transacciones recientes, emite facturas electrónicas e imprime comprobantes.'**
  String get exploraTransaccionesRecientesEmiteFacturasElectronicas;

  /// No description provided for @exportacionManualPostgresqlDump.
  ///
  /// In es, this message translates to:
  /// **'Exportación manual PostgreSQL (.dump)'**
  String get exportacionManualPostgresqlDump;

  /// No description provided for @exportar.
  ///
  /// In es, this message translates to:
  /// **'Exportar'**
  String get exportar;

  /// No description provided for @exportarAExcel.
  ///
  /// In es, this message translates to:
  /// **'Exportar a Excel'**
  String get exportarAExcel;

  /// No description provided for @extenderVigencia.
  ///
  /// In es, this message translates to:
  /// **'Extender vigencia'**
  String get extenderVigencia;

  /// No description provided for @extra.
  ///
  /// In es, this message translates to:
  /// **'Extra'**
  String get extra;

  /// No description provided for @extraGrande.
  ///
  /// In es, this message translates to:
  /// **'Extra grande'**
  String get extraGrande;

  /// No description provided for @f12Cobrar.
  ///
  /// In es, this message translates to:
  /// **'F12 Cobrar'**
  String get f12Cobrar;

  /// No description provided for @f2Buscar.
  ///
  /// In es, this message translates to:
  /// **'F2 Buscar'**
  String get f2Buscar;

  /// No description provided for @f8Desc.
  ///
  /// In es, this message translates to:
  /// **'F8 Desc.'**
  String get f8Desc;

  /// No description provided for @factura.
  ///
  /// In es, this message translates to:
  /// **'Factura'**
  String get factura;

  /// No description provided for @facturaVenta.
  ///
  /// In es, this message translates to:
  /// **'Factura / Venta'**
  String get facturaVenta;

  /// No description provided for @facturaElectronica.
  ///
  /// In es, this message translates to:
  /// **'Factura Electrónica'**
  String get facturaElectronica;

  /// No description provided for @facturaElectronicaVarEmitidaVar.
  ///
  /// In es, this message translates to:
  /// **'Factura electrónica {v0} emitida ({v1}).'**
  String facturaElectronicaVarEmitidaVar(String v0, String v1);

  /// No description provided for @facturacionBrutaDelPeriodo.
  ///
  /// In es, this message translates to:
  /// **'Facturación bruta del periodo'**
  String get facturacionBrutaDelPeriodo;

  /// No description provided for @facturacionDianFactus.
  ///
  /// In es, this message translates to:
  /// **'Facturación DIAN / Factus'**
  String get facturacionDianFactus;

  /// No description provided for @facturacionElectronicaDianFactus.
  ///
  /// In es, this message translates to:
  /// **'Facturación Electrónica (DIAN / Factus)'**
  String get facturacionElectronicaDianFactus;

  /// No description provided for @facturacionElectronicaDianDirectoFactus.
  ///
  /// In es, this message translates to:
  /// **'Facturación Electrónica (DIAN Directo & Factus)'**
  String get facturacionElectronicaDianDirectoFactus;

  /// No description provided for @facturada.
  ///
  /// In es, this message translates to:
  /// **'Facturada'**
  String get facturada;

  /// No description provided for @facturadaPos.
  ///
  /// In es, this message translates to:
  /// **'Facturada (POS)'**
  String get facturadaPos;

  /// No description provided for @facturar.
  ///
  /// In es, this message translates to:
  /// **'Facturar'**
  String get facturar;

  /// No description provided for @facturasRegistradas.
  ///
  /// In es, this message translates to:
  /// **'Facturas registradas'**
  String get facturasRegistradas;

  /// No description provided for @factusApiColombiaOauth2.
  ///
  /// In es, this message translates to:
  /// **'Factus API Colombia (OAuth2)'**
  String get factusApiColombiaOauth2;

  /// No description provided for @falloLaPruebaSmtpRecuerdaGuardar.
  ///
  /// In es, this message translates to:
  /// **'Falló la prueba SMTP. Recuerda guardar primero.'**
  String get falloLaPruebaSmtpRecuerdaGuardar;

  /// No description provided for @favoritos.
  ///
  /// In es, this message translates to:
  /// **'Favoritos'**
  String get favoritos;

  /// No description provided for @fecha.
  ///
  /// In es, this message translates to:
  /// **'Fecha'**
  String get fecha;

  /// No description provided for @fechaDeCredito.
  ///
  /// In es, this message translates to:
  /// **'Fecha de Crédito'**
  String get fechaDeCredito;

  /// No description provided for @fechaDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Fecha de Venta'**
  String get fechaDeVenta;

  /// No description provided for @fechaDelAbono.
  ///
  /// In es, this message translates to:
  /// **'Fecha del Abono'**
  String get fechaDelAbono;

  /// No description provided for @fechaLimite.
  ///
  /// In es, this message translates to:
  /// **'Fecha Límite'**
  String get fechaLimite;

  /// No description provided for @fechaVencimiento.
  ///
  /// In es, this message translates to:
  /// **'Fecha vencimiento'**
  String get fechaVencimiento;

  /// No description provided for @fechaYHora.
  ///
  /// In es, this message translates to:
  /// **'Fecha y Hora'**
  String get fechaYHora;

  /// No description provided for @fechaYMonto.
  ///
  /// In es, this message translates to:
  /// **'Fecha y Monto'**
  String get fechaYMonto;

  /// No description provided for @fefoPrimeroEnVencerPrimeroEn.
  ///
  /// In es, this message translates to:
  /// **'FEFO (Primero en vencer, primero en salir)'**
  String get fefoPrimeroEnVencerPrimeroEn;

  /// No description provided for @ferreteriaYConstruccion.
  ///
  /// In es, this message translates to:
  /// **'Ferretería y Construcción'**
  String get ferreteriaYConstruccion;

  /// No description provided for @fifoPrimeroEnEntrarPrimeroEn.
  ///
  /// In es, this message translates to:
  /// **'FIFO (Primero en entrar, primero en salir)'**
  String get fifoPrimeroEnEntrarPrimeroEn;

  /// No description provided for @fijarEnFavoritosPos.
  ///
  /// In es, this message translates to:
  /// **'Fijar en favoritos POS'**
  String get fijarEnFavoritosPos;

  /// No description provided for @fila.
  ///
  /// In es, this message translates to:
  /// **'Fila'**
  String get fila;

  /// No description provided for @filtrarPorDispositivoIpCiudadO.
  ///
  /// In es, this message translates to:
  /// **'Filtrar por dispositivo, IP, ciudad o departamento...'**
  String get filtrarPorDispositivoIpCiudadO;

  /// No description provided for @filtrarPorFecha.
  ///
  /// In es, this message translates to:
  /// **'Filtrar por fecha'**
  String get filtrarPorFecha;

  /// No description provided for @filtrarPorNegocio.
  ///
  /// In es, this message translates to:
  /// **'Filtrar por negocio'**
  String get filtrarPorNegocio;

  /// No description provided for @fintechYGobierno.
  ///
  /// In es, this message translates to:
  /// **'Fintech y Gobierno'**
  String get fintechYGobierno;

  /// No description provided for @fintechGeorreferenciacionGobiernoYParametrizacion.
  ///
  /// In es, this message translates to:
  /// **'Fintech, Georreferenciación, Gobierno y Parametrización'**
  String get fintechGeorreferenciacionGobiernoYParametrizacion;

  /// No description provided for @firmaAutorizadaGerencia.
  ///
  /// In es, this message translates to:
  /// **'Firma Autorizada / Gerencia'**
  String get firmaAutorizadaGerencia;

  /// No description provided for @fluidez60120Fps.
  ///
  /// In es, this message translates to:
  /// **'Fluidez 60/120 fps'**
  String get fluidez60120Fps;

  /// No description provided for @fluidezNativa60120FpsVentana.
  ///
  /// In es, this message translates to:
  /// **'Fluidez nativa 60/120 fps · Ventana propia en Windows · Funciona sin internet'**
  String get fluidezNativa60120FpsVentana;

  /// No description provided for @fluidezNativaDeTuNavegador.
  ///
  /// In es, this message translates to:
  /// **'fluidez nativa de tu navegador'**
  String get fluidezNativaDeTuNavegador;

  /// No description provided for @flujo.
  ///
  /// In es, this message translates to:
  /// **'Flujo'**
  String get flujo;

  /// No description provided for @folio.
  ///
  /// In es, this message translates to:
  /// **'Folio'**
  String get folio;

  /// No description provided for @fondoClaro.
  ///
  /// In es, this message translates to:
  /// **'Fondo (Claro)'**
  String get fondoClaro;

  /// No description provided for @fondoOscuro.
  ///
  /// In es, this message translates to:
  /// **'Fondo (Oscuro)'**
  String get fondoOscuro;

  /// No description provided for @fondoClaro2.
  ///
  /// In es, this message translates to:
  /// **'Fondo claro'**
  String get fondoClaro2;

  /// No description provided for @fondoOscuro2.
  ///
  /// In es, this message translates to:
  /// **'Fondo oscuro'**
  String get fondoOscuro2;

  /// No description provided for @fondoOscuroGradienteDeMarca.
  ///
  /// In es, this message translates to:
  /// **'Fondo oscuro + gradiente de marca'**
  String get fondoOscuroGradienteDeMarca;

  /// No description provided for @formatoDePapel.
  ///
  /// In es, this message translates to:
  /// **'Formato de papel'**
  String get formatoDePapel;

  /// No description provided for @formatoListoConEjemplosYColumnas.
  ///
  /// In es, this message translates to:
  /// **'Formato listo con ejemplos y columnas estándar'**
  String get formatoListoConEjemplosYColumnas;

  /// No description provided for @formatoTabularFvFcEgCon.
  ///
  /// In es, this message translates to:
  /// **'Formato tabular FV / FC / EG con NIT/CC de terceros, base, IVA y notas.'**
  String get formatoTabularFvFcEgCon;

  /// No description provided for @formulariosPinYProcesos.
  ///
  /// In es, this message translates to:
  /// **'Formularios, PIN y Procesos'**
  String get formulariosPinYProcesos;

  /// No description provided for @foto.
  ///
  /// In es, this message translates to:
  /// **'Foto'**
  String get foto;

  /// No description provided for @fotoEliminadaCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Foto eliminada correctamente'**
  String get fotoEliminadaCorrectamente;

  /// No description provided for @fotoRetirada.
  ///
  /// In es, this message translates to:
  /// **'Foto retirada'**
  String get fotoRetirada;

  /// No description provided for @fotoNombreYSku.
  ///
  /// In es, this message translates to:
  /// **'Foto, nombre y SKU'**
  String get fotoNombreYSku;

  /// No description provided for @fotografiaDelProducto.
  ///
  /// In es, this message translates to:
  /// **'Fotografía del Producto'**
  String get fotografiaDelProducto;

  /// No description provided for @fuenteDeDatos.
  ///
  /// In es, this message translates to:
  /// **'Fuente de datos'**
  String get fuenteDeDatos;

  /// No description provided for @fueraDeLinea.
  ///
  /// In es, this message translates to:
  /// **'FUERA DE LÍNEA'**
  String get fueraDeLinea;

  /// No description provided for @ganancia.
  ///
  /// In es, this message translates to:
  /// **'Ganancia'**
  String get ganancia;

  /// No description provided for @gananciaBruta.
  ///
  /// In es, this message translates to:
  /// **'Ganancia Bruta'**
  String get gananciaBruta;

  /// No description provided for @gananciaBrutaMargen.
  ///
  /// In es, this message translates to:
  /// **'Ganancia Bruta (Margen)'**
  String get gananciaBrutaMargen;

  /// No description provided for @gananciaDGastos.
  ///
  /// In es, this message translates to:
  /// **'Ganancia d. Gastos'**
  String get gananciaDGastos;

  /// No description provided for @ganancias.
  ///
  /// In es, this message translates to:
  /// **'Ganancias'**
  String get ganancias;

  /// No description provided for @gananciasDGastos.
  ///
  /// In es, this message translates to:
  /// **'Ganancias d. Gastos'**
  String get gananciasDGastos;

  /// No description provided for @gananciasDespuesDeGastos.
  ///
  /// In es, this message translates to:
  /// **'Ganancias Después de Gastos'**
  String get gananciasDespuesDeGastos;

  /// No description provided for @garantia.
  ///
  /// In es, this message translates to:
  /// **'Garantía'**
  String get garantia;

  /// No description provided for @garantiaMeses.
  ///
  /// In es, this message translates to:
  /// **'Garantía (meses)'**
  String get garantiaMeses;

  /// No description provided for @garantiaDe30DiasPresentandoEste.
  ///
  /// In es, this message translates to:
  /// **'Garantía de 30 días presentando este comprobante...'**
  String get garantiaDe30DiasPresentandoEste;

  /// No description provided for @garantiaPropiaDeSede.
  ///
  /// In es, this message translates to:
  /// **'Garantía propia de sede'**
  String get garantiaPropiaDeSede;

  /// No description provided for @garantias.
  ///
  /// In es, this message translates to:
  /// **'Garantías'**
  String get garantias;

  /// No description provided for @gastoActualizadoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Gasto actualizado exitosamente'**
  String get gastoActualizadoExitosamente;

  /// No description provided for @gastoEliminadoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Gasto eliminado exitosamente'**
  String get gastoEliminadoExitosamente;

  /// No description provided for @gastoRegistradoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Gasto registrado exitosamente'**
  String get gastoRegistradoExitosamente;

  /// No description provided for @gastos.
  ///
  /// In es, this message translates to:
  /// **'gastos'**
  String get gastos;

  /// No description provided for @gastos2.
  ///
  /// In es, this message translates to:
  /// **'Gastos'**
  String get gastos2;

  /// No description provided for @gastosAProveedores.
  ///
  /// In es, this message translates to:
  /// **'Gastos a Proveedores'**
  String get gastosAProveedores;

  /// No description provided for @gastosDelMes.
  ///
  /// In es, this message translates to:
  /// **'Gastos del mes'**
  String get gastosDelMes;

  /// No description provided for @gastosGenerales.
  ///
  /// In es, this message translates to:
  /// **'Gastos Generales'**
  String get gastosGenerales;

  /// No description provided for @gastosHoy.
  ///
  /// In es, this message translates to:
  /// **'Gastos hoy'**
  String get gastosHoy;

  /// No description provided for @gastosMesVar.
  ///
  /// In es, this message translates to:
  /// **'Gastos mes: {v0}'**
  String gastosMesVar(String v0);

  /// No description provided for @gastosTotales.
  ///
  /// In es, this message translates to:
  /// **'Gastos Totales'**
  String get gastosTotales;

  /// No description provided for @gastosYCaja.
  ///
  /// In es, this message translates to:
  /// **'Gastos y Caja'**
  String get gastosYCaja;

  /// No description provided for @generaLlavesConPermisosAcotadosPara.
  ///
  /// In es, this message translates to:
  /// **'Genera llaves con permisos acotados para conectar sistemas externos sin compartir tu contraseña.'**
  String get generaLlavesConPermisosAcotadosPara;

  /// No description provided for @generacionYDescargaManualDeRespaldos.
  ///
  /// In es, this message translates to:
  /// **'Generación y descarga manual de respaldos de base de datos'**
  String get generacionYDescargaManualDeRespaldos;

  /// No description provided for @generandoPago.
  ///
  /// In es, this message translates to:
  /// **'Generando pago...'**
  String get generandoPago;

  /// No description provided for @generando.
  ///
  /// In es, this message translates to:
  /// **'Generando...'**
  String get generando;

  /// No description provided for @generarBackupDump.
  ///
  /// In es, this message translates to:
  /// **'Generar Backup (.dump)'**
  String get generarBackupDump;

  /// No description provided for @generarLinkQrDePagoOnline.
  ///
  /// In es, this message translates to:
  /// **'Generar Link / QR de Pago Online'**
  String get generarLinkQrDePagoOnline;

  /// No description provided for @generarLinkYQr.
  ///
  /// In es, this message translates to:
  /// **'Generar Link y QR'**
  String get generarLinkYQr;

  /// No description provided for @geometriaDeBordes.
  ///
  /// In es, this message translates to:
  /// **'Geometría de bordes'**
  String get geometriaDeBordes;

  /// No description provided for @geometriaDeBordes2.
  ///
  /// In es, this message translates to:
  /// **'Geometría de Bordes'**
  String get geometriaDeBordes2;

  /// No description provided for @georreferenciacion.
  ///
  /// In es, this message translates to:
  /// **'Georreferenciación'**
  String get georreferenciacion;

  /// No description provided for @georreferenciacionDeLaSede.
  ///
  /// In es, this message translates to:
  /// **'Georreferenciación de la Sede:'**
  String get georreferenciacionDeLaSede;

  /// No description provided for @georreferenciacionEnOpenstreetmapLeafletHazClic.
  ///
  /// In es, this message translates to:
  /// **'Georreferenciación en OpenStreetMap (Leaflet) · Haz clic en el mapa o usa tu GPS real para fijar coordenadas.'**
  String get georreferenciacionEnOpenstreetmapLeafletHazClic;

  /// No description provided for @georreferenciacionYMapaDeSedes.
  ///
  /// In es, this message translates to:
  /// **'Georreferenciación y Mapa de Sedes'**
  String get georreferenciacionYMapaDeSedes;

  /// No description provided for @gestion.
  ///
  /// In es, this message translates to:
  /// **'Gestión'**
  String get gestion;

  /// No description provided for @gestionDeCatalogoDeProductosPrecios.
  ///
  /// In es, this message translates to:
  /// **'Gestión de catálogo de productos, precios, imágenes y stock'**
  String get gestionDeCatalogoDeProductosPrecios;

  /// No description provided for @gestionDeEncargados.
  ///
  /// In es, this message translates to:
  /// **'Gestión de Encargados'**
  String get gestionDeEncargados;

  /// No description provided for @gestionDeMarcasDelCatalogo.
  ///
  /// In es, this message translates to:
  /// **'Gestión de marcas del catálogo'**
  String get gestionDeMarcasDelCatalogo;

  /// No description provided for @gestionMultiSede.
  ///
  /// In es, this message translates to:
  /// **'Gestión Multi-Sede'**
  String get gestionMultiSede;

  /// No description provided for @gestionMultiTenantDuenosMatrizDe.
  ///
  /// In es, this message translates to:
  /// **'Gestión multi-tenant, dueños, matriz de módulos, auditoría global e inteligencia artificial.'**
  String get gestionMultiTenantDuenosMatrizDe;

  /// No description provided for @gestionaCatalogoLotesFifoFefoPrecios.
  ///
  /// In es, this message translates to:
  /// **'Gestiona catálogo, lotes FIFO/FEFO, precios de costo/venta, atributos de industria y entradas de stock.'**
  String get gestionaCatalogoLotesFifoFefoPrecios;

  /// No description provided for @gestionaProductosLotesEntradasDeStock.
  ///
  /// In es, this message translates to:
  /// **'Gestiona productos, lotes, entradas de stock, marcas y categorías.'**
  String get gestionaProductosLotesEntradasDeStock;

  /// No description provided for @gestionar.
  ///
  /// In es, this message translates to:
  /// **'Gestionar'**
  String get gestionar;

  /// No description provided for @gestionarDuenos.
  ///
  /// In es, this message translates to:
  /// **'Gestionar Dueños'**
  String get gestionarDuenos;

  /// No description provided for @global.
  ///
  /// In es, this message translates to:
  /// **'Global'**
  String get global;

  /// No description provided for @globalSinNegocio.
  ///
  /// In es, this message translates to:
  /// **'Global / Sin negocio'**
  String get globalSinNegocio;

  /// No description provided for @gobiernoYFiscal.
  ///
  /// In es, this message translates to:
  /// **'Gobierno y Fiscal'**
  String get gobiernoYFiscal;

  /// No description provided for @gradiente.
  ///
  /// In es, this message translates to:
  /// **'Gradiente'**
  String get gradiente;

  /// No description provided for @graficaCircularPie.
  ///
  /// In es, this message translates to:
  /// **'Gráfica Circular (Pie)'**
  String get graficaCircularPie;

  /// No description provided for @graficaDeBarras.
  ///
  /// In es, this message translates to:
  /// **'Gráfica de Barras'**
  String get graficaDeBarras;

  /// No description provided for @graficaDeLinea.
  ///
  /// In es, this message translates to:
  /// **'Gráfica de Línea'**
  String get graficaDeLinea;

  /// No description provided for @graficasDeVentas.
  ///
  /// In es, this message translates to:
  /// **'Gráficas de Ventas'**
  String get graficasDeVentas;

  /// No description provided for @grafitoAmbar.
  ///
  /// In es, this message translates to:
  /// **'Grafito & Ámbar'**
  String get grafitoAmbar;

  /// No description provided for @grande.
  ///
  /// In es, this message translates to:
  /// **'Grande'**
  String get grande;

  /// No description provided for @groqApiKeyGsk.
  ///
  /// In es, this message translates to:
  /// **'Groq API Key (gsk_...)'**
  String get groqApiKeyGsk;

  /// No description provided for @gskDejarVacioParaUsarLa.
  ///
  /// In es, this message translates to:
  /// **'gsk_... (dejar vacío para usar la global)'**
  String get gskDejarVacioParaUsarLa;

  /// No description provided for @guardaCombinacionesFrecuentesParaAbrirlasEn.
  ///
  /// In es, this message translates to:
  /// **'Guarda combinaciones frecuentes para abrirlas en 1 clic.'**
  String get guardaCombinacionesFrecuentesParaAbrirlasEn;

  /// No description provided for @guardaTuNuevaApiKeySolo.
  ///
  /// In es, this message translates to:
  /// **'Guarda tu nueva API Key (solo se muestra esta vez):'**
  String get guardaTuNuevaApiKeySolo;

  /// No description provided for @guardadoAutomaticamente.
  ///
  /// In es, this message translates to:
  /// **'Guardado automáticamente'**
  String get guardadoAutomaticamente;

  /// No description provided for @guardando.
  ///
  /// In es, this message translates to:
  /// **'Guardando'**
  String get guardando;

  /// No description provided for @guardando2.
  ///
  /// In es, this message translates to:
  /// **'Guardando...'**
  String get guardando2;

  /// No description provided for @guardar.
  ///
  /// In es, this message translates to:
  /// **'Guardar'**
  String get guardar;

  /// No description provided for @guardarCambios.
  ///
  /// In es, this message translates to:
  /// **'Guardar cambios'**
  String get guardarCambios;

  /// No description provided for @guardarCambios2.
  ///
  /// In es, this message translates to:
  /// **'Guardar Cambios'**
  String get guardarCambios2;

  /// No description provided for @guardarCombo.
  ///
  /// In es, this message translates to:
  /// **'Guardar Combo'**
  String get guardarCombo;

  /// No description provided for @guardarConfiguracion.
  ///
  /// In es, this message translates to:
  /// **'Guardar Configuración'**
  String get guardarConfiguracion;

  /// No description provided for @guardarConfiguracionFiscal.
  ///
  /// In es, this message translates to:
  /// **'Guardar Configuración Fiscal'**
  String get guardarConfiguracionFiscal;

  /// No description provided for @guardarConfiguracionFiscalEnVarSedes.
  ///
  /// In es, this message translates to:
  /// **'Guardar Configuración Fiscal en {v0} sedes'**
  String guardarConfiguracionFiscalEnVarSedes(String v0);

  /// No description provided for @guardarConfiguracionGroq.
  ///
  /// In es, this message translates to:
  /// **'Guardar configuración Groq'**
  String get guardarConfiguracionGroq;

  /// No description provided for @guardarEntrada.
  ///
  /// In es, this message translates to:
  /// **'Guardar entrada'**
  String get guardarEntrada;

  /// No description provided for @guardarEtapas.
  ///
  /// In es, this message translates to:
  /// **'Guardar Etapas'**
  String get guardarEtapas;

  /// No description provided for @guardarGasto.
  ///
  /// In es, this message translates to:
  /// **'Guardar Gasto'**
  String get guardarGasto;

  /// No description provided for @guardarMatrizActualComoPlantilla.
  ///
  /// In es, this message translates to:
  /// **'Guardar matriz actual como plantilla'**
  String get guardarMatrizActualComoPlantilla;

  /// No description provided for @guardarPasarelaCifradoFernet.
  ///
  /// In es, this message translates to:
  /// **'Guardar Pasarela (Cifrado Fernet)'**
  String get guardarPasarelaCifradoFernet;

  /// No description provided for @guardarPermisosDeVar.
  ///
  /// In es, this message translates to:
  /// **'Guardar permisos de {v0}'**
  String guardarPermisosDeVar(String v0);

  /// No description provided for @guardarPin.
  ///
  /// In es, this message translates to:
  /// **'Guardar PIN'**
  String get guardarPin;

  /// No description provided for @guardarPoliticaBaseDeEmpleados.
  ///
  /// In es, this message translates to:
  /// **'Guardar política base de empleados'**
  String get guardarPoliticaBaseDeEmpleados;

  /// No description provided for @guardarProducto.
  ///
  /// In es, this message translates to:
  /// **'Guardar Producto'**
  String get guardarProducto;

  /// No description provided for @guardarResolucion.
  ///
  /// In es, this message translates to:
  /// **'Guardar Resolución'**
  String get guardarResolucion;

  /// No description provided for @guardarSede.
  ///
  /// In es, this message translates to:
  /// **'Guardar Sede'**
  String get guardarSede;

  /// No description provided for @guardarUbicacion.
  ///
  /// In es, this message translates to:
  /// **'Guardar Ubicación'**
  String get guardarUbicacion;

  /// No description provided for @guardarUbicacionEnVar.
  ///
  /// In es, this message translates to:
  /// **'Guardar ubicación en {v0}'**
  String guardarUbicacionEnVar(String v0);

  /// No description provided for @guardarYAplicarATodosLos.
  ///
  /// In es, this message translates to:
  /// **'Guardar y aplicar a todos los empleados ({v0})'**
  String guardarYAplicarATodosLos(String v0);

  /// No description provided for @guiaDeLecturaDeRegistros.
  ///
  /// In es, this message translates to:
  /// **'Guía de lectura de registros'**
  String get guiaDeLecturaDeRegistros;

  /// No description provided for @guiaDeLecturaDeRegistros2.
  ///
  /// In es, this message translates to:
  /// **'Guía de Lectura de Registros'**
  String get guiaDeLecturaDeRegistros2;

  /// No description provided for @habilitacionSandbox.
  ///
  /// In es, this message translates to:
  /// **'Habilitación / Sandbox'**
  String get habilitacionSandbox;

  /// No description provided for @habilitarTodos.
  ///
  /// In es, this message translates to:
  /// **'Habilitar todos'**
  String get habilitarTodos;

  /// No description provided for @haceVarDias.
  ///
  /// In es, this message translates to:
  /// **'hace {v0} días'**
  String haceVarDias(String v0);

  /// No description provided for @haceVarH.
  ///
  /// In es, this message translates to:
  /// **'hace {v0} h'**
  String haceVarH(String v0);

  /// No description provided for @haceVarMin.
  ///
  /// In es, this message translates to:
  /// **'hace {v0} min'**
  String haceVarMin(String v0);

  /// No description provided for @hace1Dia.
  ///
  /// In es, this message translates to:
  /// **'hace 1 día'**
  String get hace1Dia;

  /// No description provided for @haceUnosSegundos.
  ///
  /// In es, this message translates to:
  /// **'hace unos segundos'**
  String get haceUnosSegundos;

  /// No description provided for @hasta.
  ///
  /// In es, this message translates to:
  /// **'Hasta'**
  String get hasta;

  /// No description provided for @hazClicAquiOArrastraEl.
  ///
  /// In es, this message translates to:
  /// **'Haz clic aquí o arrastra el archivo (máx. 2 MB)'**
  String get hazClicAquiOArrastraEl;

  /// No description provided for @hazClicEnCadaPermisoPara.
  ///
  /// In es, this message translates to:
  /// **'Haz clic en cada permiso para habilitarlo o restringirlo a tus empleados.'**
  String get hazClicEnCadaPermisoPara;

  /// No description provided for @hazClicEnCualquierArticuloDel.
  ///
  /// In es, this message translates to:
  /// **'Haz clic en cualquier artículo del catálogo o escanea su código para empezar a cobrar.'**
  String get hazClicEnCualquierArticuloDel;

  /// No description provided for @hazClicEnElIconoDe.
  ///
  /// In es, this message translates to:
  /// **'Haz clic en el ícono de Instalar (pantalla con flecha) en la barra de direcciones arriba a la derecha.'**
  String get hazClicEnElIconoDe;

  /// No description provided for @hazClicEnElMapaOpenstreetmap.
  ///
  /// In es, this message translates to:
  /// **'Haz clic en el mapa OpenStreetMap para fijar las coordenadas exactas de la sede.'**
  String get hazClicEnElMapaOpenstreetmap;

  /// No description provided for @hazClicParaInsertarVariableDinamica.
  ///
  /// In es, this message translates to:
  /// **'Haz clic para insertar variable dinámica:'**
  String get hazClicParaInsertarVariableDinamica;

  /// No description provided for @hazClicParaSubirOReemplazar.
  ///
  /// In es, this message translates to:
  /// **'Haz clic para subir o reemplazar la foto'**
  String get hazClicParaSubirOReemplazar;

  /// No description provided for @heredado.
  ///
  /// In es, this message translates to:
  /// **'Heredado'**
  String get heredado;

  /// No description provided for @heredarTarifaDefaultDelDueno.
  ///
  /// In es, this message translates to:
  /// **'Heredar tarifa default del Dueño'**
  String get heredarTarifaDefaultDelDueno;

  /// No description provided for @historial.
  ///
  /// In es, this message translates to:
  /// **'Historial'**
  String get historial;

  /// No description provided for @historialAntesDespues.
  ///
  /// In es, this message translates to:
  /// **'Historial antes/después'**
  String get historialAntesDespues;

  /// No description provided for @historialDeGastos.
  ///
  /// In es, this message translates to:
  /// **'Historial de Gastos'**
  String get historialDeGastos;

  /// No description provided for @historialDeStock.
  ///
  /// In es, this message translates to:
  /// **'Historial de Stock'**
  String get historialDeStock;

  /// No description provided for @historialDeVentas.
  ///
  /// In es, this message translates to:
  /// **'Historial de Ventas'**
  String get historialDeVentas;

  /// No description provided for @historialProtegidoContraReutilizacion.
  ///
  /// In es, this message translates to:
  /// **'Historial protegido contra reutilización'**
  String get historialProtegidoContraReutilizacion;

  /// No description provided for @historicoAcumulado.
  ///
  /// In es, this message translates to:
  /// **'Histórico acumulado'**
  String get historicoAcumulado;

  /// No description provided for @holaVar.
  ///
  /// In es, this message translates to:
  /// **'Hola, {v0}'**
  String holaVar(String v0);

  /// No description provided for @holaQuieroRenovarVarDe360partes.
  ///
  /// In es, this message translates to:
  /// **'Hola, quiero renovar {v0} de 360PARTES para {v1}.'**
  String holaQuieroRenovarVarDe360partes(String v0, String v1);

  /// No description provided for @horaDeCierre.
  ///
  /// In es, this message translates to:
  /// **'Hora de cierre'**
  String get horaDeCierre;

  /// No description provided for @horaDeInicio.
  ///
  /// In es, this message translates to:
  /// **'Hora de inicio'**
  String get horaDeInicio;

  /// No description provided for @hoy.
  ///
  /// In es, this message translates to:
  /// **'Hoy'**
  String get hoy;

  /// No description provided for @ibmPlex.
  ///
  /// In es, this message translates to:
  /// **'IBM Plex'**
  String get ibmPlex;

  /// No description provided for @idRangoFactusOpcional.
  ///
  /// In es, this message translates to:
  /// **'ID Rango Factus (opcional)'**
  String get idRangoFactusOpcional;

  /// No description provided for @idVenta.
  ///
  /// In es, this message translates to:
  /// **'ID Venta'**
  String get idVenta;

  /// No description provided for @identidad.
  ///
  /// In es, this message translates to:
  /// **'Identidad'**
  String get identidad;

  /// No description provided for @identidadDeMarca.
  ///
  /// In es, this message translates to:
  /// **'Identidad de Marca'**
  String get identidadDeMarca;

  /// No description provided for @identidadYLogo.
  ///
  /// In es, this message translates to:
  /// **'Identidad y Logo'**
  String get identidadYLogo;

  /// No description provided for @identificacion.
  ///
  /// In es, this message translates to:
  /// **'Identificación'**
  String get identificacion;

  /// No description provided for @ilimitado.
  ///
  /// In es, this message translates to:
  /// **'Ilimitado'**
  String get ilimitado;

  /// No description provided for @imagen.
  ///
  /// In es, this message translates to:
  /// **'Imagen'**
  String get imagen;

  /// No description provided for @imagenCargadaRecuerdaGuardarLosCambios.
  ///
  /// In es, this message translates to:
  /// **'Imagen cargada. Recuerda guardar los cambios.'**
  String get imagenCargadaRecuerdaGuardarLosCambios;

  /// No description provided for @imagenDeFondoDelLogin.
  ///
  /// In es, this message translates to:
  /// **'Imagen de fondo del Login'**
  String get imagenDeFondoDelLogin;

  /// No description provided for @imagenDeFondoDelLoginActualizada.
  ///
  /// In es, this message translates to:
  /// **'Imagen de fondo del Login actualizada'**
  String get imagenDeFondoDelLoginActualizada;

  /// No description provided for @imagenDelProducto.
  ///
  /// In es, this message translates to:
  /// **'Imagen del Producto'**
  String get imagenDelProducto;

  /// No description provided for @imagenSubidaCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Imagen subida correctamente'**
  String get imagenSubidaCorrectamente;

  /// No description provided for @img.
  ///
  /// In es, this message translates to:
  /// **'Img'**
  String get img;

  /// No description provided for @importacionListaVarCreadosVarActualizadosvar.
  ///
  /// In es, this message translates to:
  /// **'Importación lista: {v0} creados, {v1} actualizados{v2}.'**
  String importacionListaVarCreadosVarActualizadosvar(
    String v0,
    String v1,
    String v2,
  );

  /// No description provided for @importacionMasivaDeProductosOnboardingExpress.
  ///
  /// In es, this message translates to:
  /// **'Importación Masiva de Productos (Onboarding Express)'**
  String get importacionMasivaDeProductosOnboardingExpress;

  /// No description provided for @importando.
  ///
  /// In es, this message translates to:
  /// **'Importando...'**
  String get importando;

  /// No description provided for @importar.
  ///
  /// In es, this message translates to:
  /// **'Importar'**
  String get importar;

  /// No description provided for @importarCatalogoMasivoDesdeExcel.
  ///
  /// In es, this message translates to:
  /// **'Importar catálogo masivo desde Excel'**
  String get importarCatalogoMasivoDesdeExcel;

  /// No description provided for @importarExcel.
  ///
  /// In es, this message translates to:
  /// **'Importar Excel'**
  String get importarExcel;

  /// No description provided for @imprimir.
  ///
  /// In es, this message translates to:
  /// **'Imprimir'**
  String get imprimir;

  /// No description provided for @imprimirEtiquetaCodigoDeBarras.
  ///
  /// In es, this message translates to:
  /// **'Imprimir etiqueta código de barras'**
  String get imprimirEtiquetaCodigoDeBarras;

  /// No description provided for @imprimirEtiquetaTermica.
  ///
  /// In es, this message translates to:
  /// **'Imprimir Etiqueta Térmica'**
  String get imprimirEtiquetaTermica;

  /// No description provided for @imprimirPdf.
  ///
  /// In es, this message translates to:
  /// **'Imprimir PDF'**
  String get imprimirPdf;

  /// No description provided for @imprimirRecibo.
  ///
  /// In es, this message translates to:
  /// **'Imprimir Recibo'**
  String get imprimirRecibo;

  /// No description provided for @impuestos.
  ///
  /// In es, this message translates to:
  /// **'Impuestos'**
  String get impuestos;

  /// No description provided for @impuestosIvaIgvItbis.
  ///
  /// In es, this message translates to:
  /// **'Impuestos (IVA / IGV / ITBIS)'**
  String get impuestosIvaIgvItbis;

  /// No description provided for @impuestosTicketsConsecutivosEncargadosPermisosMarca.
  ///
  /// In es, this message translates to:
  /// **'Impuestos, tickets, consecutivos, encargados, permisos, marca visual y reglas del negocio.'**
  String get impuestosTicketsConsecutivosEncargadosPermisosMarca;

  /// No description provided for @impulsadoPor.
  ///
  /// In es, this message translates to:
  /// **'Impulsado por'**
  String get impulsadoPor;

  /// No description provided for @inactiva.
  ///
  /// In es, this message translates to:
  /// **'inactiva'**
  String get inactiva;

  /// No description provided for @inactiva2.
  ///
  /// In es, this message translates to:
  /// **'Inactiva'**
  String get inactiva2;

  /// No description provided for @inactivasVar.
  ///
  /// In es, this message translates to:
  /// **'Inactivas ({v0})'**
  String inactivasVar(String v0);

  /// No description provided for @inactivo.
  ///
  /// In es, this message translates to:
  /// **'Inactivo'**
  String get inactivo;

  /// No description provided for @inactivo2.
  ///
  /// In es, this message translates to:
  /// **'INACTIVO'**
  String get inactivo2;

  /// No description provided for @incluirFirmaAutorizadaYOSello.
  ///
  /// In es, this message translates to:
  /// **'Incluir firma autorizada y/o sello comercial'**
  String get incluirFirmaAutorizadaYOSello;

  /// No description provided for @incrementarStock.
  ///
  /// In es, this message translates to:
  /// **'Incrementar Stock'**
  String get incrementarStock;

  /// No description provided for @indicaElNombreDelClientePara.
  ///
  /// In es, this message translates to:
  /// **'Indica el nombre del cliente para continuar.'**
  String get indicaElNombreDelClientePara;

  /// No description provided for @indicadoresFinancierosValoracionDeStockY.
  ///
  /// In es, this message translates to:
  /// **'Indicadores financieros, valoración de stock y control multi-sede en tiempo real'**
  String get indicadoresFinancierosValoracionDeStockY;

  /// No description provided for @industria.
  ///
  /// In es, this message translates to:
  /// **'Industria'**
  String get industria;

  /// No description provided for @informeExcelDescargadoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Informe Excel descargado correctamente'**
  String get informeExcelDescargadoCorrectamente;

  /// No description provided for @informeGeneral.
  ///
  /// In es, this message translates to:
  /// **'Informe General'**
  String get informeGeneral;

  /// No description provided for @informeGeneralConsolidado.
  ///
  /// In es, this message translates to:
  /// **'Informe General Consolidado'**
  String get informeGeneralConsolidado;

  /// No description provided for @informeGeneralDeNegocios.
  ///
  /// In es, this message translates to:
  /// **'Informe General de Negocios'**
  String get informeGeneralDeNegocios;

  /// No description provided for @informePdfDescargadoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Informe PDF descargado correctamente'**
  String get informePdfDescargadoCorrectamente;

  /// No description provided for @ingresaAlMenos1CantidadA.
  ///
  /// In es, this message translates to:
  /// **'Ingresa al menos 1 cantidad a devolver'**
  String get ingresaAlMenos1CantidadA;

  /// No description provided for @ingresaAlMenos2Caracteres.
  ///
  /// In es, this message translates to:
  /// **'Ingresa al menos 2 caracteres'**
  String get ingresaAlMenos2Caracteres;

  /// No description provided for @ingresaElCodigoDe6Digitos.
  ///
  /// In es, this message translates to:
  /// **'Ingresa el código de 6 dígitos enviado a {v0}.'**
  String ingresaElCodigoDe6Digitos(String v0);

  /// No description provided for @ingresaElCodigoDe6Digitos2.
  ///
  /// In es, this message translates to:
  /// **'Ingresa el código de 6 dígitos.'**
  String get ingresaElCodigoDe6Digitos2;

  /// No description provided for @ingresaElNombreDelProductoPara.
  ///
  /// In es, this message translates to:
  /// **'Ingresa el nombre del producto para continuar.'**
  String get ingresaElNombreDelProductoPara;

  /// No description provided for @ingresaElPinDelSupervisorDueno.
  ///
  /// In es, this message translates to:
  /// **'Ingresa el PIN del supervisor / dueño'**
  String get ingresaElPinDelSupervisorDueno;

  /// No description provided for @ingresaLaContrasenaTemporal.
  ///
  /// In es, this message translates to:
  /// **'Ingresa la contraseña temporal'**
  String get ingresaLaContrasenaTemporal;

  /// No description provided for @ingresaTuCorreoElectronicoYTe.
  ///
  /// In es, this message translates to:
  /// **'Ingresa tu correo electrónico y te enviaremos un PIN de verificación.'**
  String get ingresaTuCorreoElectronicoYTe;

  /// No description provided for @ingresaTuNombreParaGenerarEl.
  ///
  /// In es, this message translates to:
  /// **'Ingresa tu nombre para generar el enlace de pago.'**
  String get ingresaTuNombreParaGenerarEl;

  /// No description provided for @ingresaUnCorreoElectronicoValido.
  ///
  /// In es, this message translates to:
  /// **'Ingresa un correo electrónico válido'**
  String get ingresaUnCorreoElectronicoValido;

  /// No description provided for @ingresaUnProductoYPresionaBuscar.
  ///
  /// In es, this message translates to:
  /// **'Ingresa un producto y presiona buscar para ordenar sedes por cercanía (km).'**
  String get ingresaUnProductoYPresionaBuscar;

  /// No description provided for @ingresandoATuPortalAislado.
  ///
  /// In es, this message translates to:
  /// **'Ingresando a tu portal aislado...'**
  String get ingresandoATuPortalAislado;

  /// No description provided for @ingreseUnMontoValido.
  ///
  /// In es, this message translates to:
  /// **'Ingrese un monto válido'**
  String get ingreseUnMontoValido;

  /// No description provided for @ingreseUnaCantidadValida.
  ///
  /// In es, this message translates to:
  /// **'Ingrese una cantidad válida'**
  String get ingreseUnaCantidadValida;

  /// No description provided for @ingreseUnaDescripcion.
  ///
  /// In es, this message translates to:
  /// **'Ingrese una descripción'**
  String get ingreseUnaDescripcion;

  /// No description provided for @ingresosPorMedioDePagoEn.
  ///
  /// In es, this message translates to:
  /// **'Ingresos por medio de pago en el período'**
  String get ingresosPorMedioDePagoEn;

  /// No description provided for @iniciadoVarFinalizadoVar.
  ///
  /// In es, this message translates to:
  /// **'Iniciado: {v0} | Finalizado: {v1}'**
  String iniciadoVarFinalizadoVar(String v0, String v1);

  /// No description provided for @iniciandoCopiaDeSeguridad.
  ///
  /// In es, this message translates to:
  /// **'Iniciando copia de seguridad...'**
  String get iniciandoCopiaDeSeguridad;

  /// No description provided for @iniciarSesion.
  ///
  /// In es, this message translates to:
  /// **'Iniciar Sesión'**
  String get iniciarSesion;

  /// No description provided for @inicio.
  ///
  /// In es, this message translates to:
  /// **'Inicio'**
  String get inicio;

  /// No description provided for @inicioUltimaActividad.
  ///
  /// In es, this message translates to:
  /// **'Inicio · Última actividad'**
  String get inicioUltimaActividad;

  /// No description provided for @iniciosDeSesionLogin.
  ///
  /// In es, this message translates to:
  /// **'Inicios de sesión (LOGIN)'**
  String get iniciosDeSesionLogin;

  /// No description provided for @iniciosDeSesionHoy.
  ///
  /// In es, this message translates to:
  /// **'inicios de sesión hoy'**
  String get iniciosDeSesionHoy;

  /// No description provided for @inspectorDeAuditoria.
  ///
  /// In es, this message translates to:
  /// **'Inspector de Auditoría'**
  String get inspectorDeAuditoria;

  /// No description provided for @instalando.
  ///
  /// In es, this message translates to:
  /// **'Instalando...'**
  String get instalando;

  /// No description provided for @instalar360partes.
  ///
  /// In es, this message translates to:
  /// **'Instalar 360PARTES'**
  String get instalar360partes;

  /// No description provided for @instalar360partesComoAppDeEscritorio.
  ///
  /// In es, this message translates to:
  /// **'Instalar 360PARTES como App de Escritorio Windows (60/120fps · Modo Offline)'**
  String get instalar360partesComoAppDeEscritorio;

  /// No description provided for @instalarAppDeEscritorioAhora.
  ///
  /// In es, this message translates to:
  /// **'Instalar App de Escritorio ahora'**
  String get instalarAppDeEscritorioAhora;

  /// No description provided for @instalarEnWindowsEn2Segundos.
  ///
  /// In es, this message translates to:
  /// **'Instalar en Windows en 2 segundos (Recomendado)'**
  String get instalarEnWindowsEn2Segundos;

  /// No description provided for @instruccionesDeNegocioParaElCopiloto.
  ///
  /// In es, this message translates to:
  /// **'Instrucciones de negocio para el Copiloto IA'**
  String get instruccionesDeNegocioParaElCopiloto;

  /// No description provided for @instruccionesParaElCliente.
  ///
  /// In es, this message translates to:
  /// **'Instrucciones para el cliente'**
  String get instruccionesParaElCliente;

  /// No description provided for @integracionFiscalAdministradaPor360partes.
  ///
  /// In es, this message translates to:
  /// **'Integración Fiscal Administrada por 360PARTES'**
  String get integracionFiscalAdministradaPor360partes;

  /// No description provided for @integritySecretWompi.
  ///
  /// In es, this message translates to:
  /// **'Integrity Secret (Wompi)'**
  String get integritySecretWompi;

  /// No description provided for @inteligenciaArtificial.
  ///
  /// In es, this message translates to:
  /// **'Inteligencia Artificial'**
  String get inteligenciaArtificial;

  /// No description provided for @inventario.
  ///
  /// In es, this message translates to:
  /// **'Inventario'**
  String get inventario;

  /// No description provided for @inventarioProductos.
  ///
  /// In es, this message translates to:
  /// **'Inventario / Productos'**
  String get inventarioProductos;

  /// No description provided for @inventarioDeProductos.
  ///
  /// In es, this message translates to:
  /// **'Inventario de Productos'**
  String get inventarioDeProductos;

  /// No description provided for @inventarioSinAlertasCriticas.
  ///
  /// In es, this message translates to:
  /// **'Inventario sin alertas críticas.'**
  String get inventarioSinAlertasCriticas;

  /// No description provided for @inventarioYVar.
  ///
  /// In es, this message translates to:
  /// **'Inventario y {v0}'**
  String inventarioYVar(String v0);

  /// No description provided for @inventarioYCatalogo.
  ///
  /// In es, this message translates to:
  /// **'Inventario y Catálogo'**
  String get inventarioYCatalogo;

  /// No description provided for @inventarioYLotes.
  ///
  /// In es, this message translates to:
  /// **'Inventario y Lotes'**
  String get inventarioYLotes;

  /// No description provided for @inventarioYProductos.
  ///
  /// In es, this message translates to:
  /// **'Inventario y Productos'**
  String get inventarioYProductos;

  /// No description provided for @inversionEnInventario.
  ///
  /// In es, this message translates to:
  /// **'Inversión en Inventario'**
  String get inversionEnInventario;

  /// No description provided for @invertido.
  ///
  /// In es, this message translates to:
  /// **'Invertido'**
  String get invertido;

  /// No description provided for @invoices.
  ///
  /// In es, this message translates to:
  /// **'Invoices'**
  String get invoices;

  /// No description provided for @ipYUbicacion.
  ///
  /// In es, this message translates to:
  /// **'IP y Ubicación'**
  String get ipYUbicacion;

  /// No description provided for @irAlInicioDeSesion.
  ///
  /// In es, this message translates to:
  /// **'Ir al inicio de sesión'**
  String get irAlInicioDeSesion;

  /// No description provided for @irAlInicioDeSesion2.
  ///
  /// In es, this message translates to:
  /// **'Ir al inicio de sesión →'**
  String get irAlInicioDeSesion2;

  /// No description provided for @item.
  ///
  /// In es, this message translates to:
  /// **'ítem'**
  String get item;

  /// No description provided for @itemPlural.
  ///
  /// In es, this message translates to:
  /// **'Ítem (plural)'**
  String get itemPlural;

  /// No description provided for @itemSingular.
  ///
  /// In es, this message translates to:
  /// **'Ítem (singular)'**
  String get itemSingular;

  /// No description provided for @items.
  ///
  /// In es, this message translates to:
  /// **'Ítems'**
  String get items;

  /// No description provided for @itemsPlural.
  ///
  /// In es, this message translates to:
  /// **'Ítems (plural)'**
  String get itemsPlural;

  /// No description provided for @itemsDelDocumento.
  ///
  /// In es, this message translates to:
  /// **'Ítems del documento'**
  String get itemsDelDocumento;

  /// No description provided for @itemsYPrecios.
  ///
  /// In es, this message translates to:
  /// **'Ítems y Precios'**
  String get itemsYPrecios;

  /// No description provided for @ivaGeneradoNeto.
  ///
  /// In es, this message translates to:
  /// **'IVA Generado / Neto'**
  String get ivaGeneradoNeto;

  /// No description provided for @jpgPngOWebpOptimizado.
  ///
  /// In es, this message translates to:
  /// **'JPG, PNG o WebP optimizado'**
  String get jpgPngOWebpOptimizado;

  /// No description provided for @kanban.
  ///
  /// In es, this message translates to:
  /// **'Kanban'**
  String get kanban;

  /// No description provided for @kilometraje.
  ///
  /// In es, this message translates to:
  /// **'Kilometraje'**
  String get kilometraje;

  /// No description provided for @laContrasenaDebeTenerAlMenos.
  ///
  /// In es, this message translates to:
  /// **'La contraseña debe tener al menos 6 caracteres'**
  String get laContrasenaDebeTenerAlMenos;

  /// No description provided for @laFotografiaDelProductoEsObligatoria.
  ///
  /// In es, this message translates to:
  /// **'La fotografía del producto es obligatoria según tu configuración'**
  String get laFotografiaDelProductoEsObligatoria;

  /// No description provided for @laNuevaContrasenaDebeTenerAl.
  ///
  /// In es, this message translates to:
  /// **'La nueva contraseña debe tener al menos 6 caracteres'**
  String get laNuevaContrasenaDebeTenerAl;

  /// No description provided for @lasContrasenasNoCoinciden.
  ///
  /// In es, this message translates to:
  /// **'Las contraseñas no coinciden'**
  String get lasContrasenasNoCoinciden;

  /// No description provided for @lasContrasenasNoCoinciden2.
  ///
  /// In es, this message translates to:
  /// **'Las contraseñas no coinciden.'**
  String get lasContrasenasNoCoinciden2;

  /// No description provided for @lasContrasenasNuevasNoCoinciden.
  ///
  /// In es, this message translates to:
  /// **'Las contraseñas nuevas no coinciden.'**
  String get lasContrasenasNuevasNoCoinciden;

  /// No description provided for @lasCredencialesSensiblesTokensFactusLlaves.
  ///
  /// In es, this message translates to:
  /// **'Las credenciales sensibles (tokens Factus, llaves de pasarelas, certificados digitales'**
  String get lasCredencialesSensiblesTokensFactusLlaves;

  /// No description provided for @lasUnidadesVendidasRegresaranAlInventario.
  ///
  /// In es, this message translates to:
  /// **'las unidades vendidas regresarán al inventario'**
  String get lasUnidadesVendidasRegresaranAlInventario;

  /// No description provided for @lat.
  ///
  /// In es, this message translates to:
  /// **'Lat'**
  String get lat;

  /// No description provided for @leyEstatutaria1581De2012Decreto.
  ///
  /// In es, this message translates to:
  /// **'Ley Estatutaria 1581 de 2012 · Decreto 1377 de 2013 · 360PARTES Cloud ERP'**
  String get leyEstatutaria1581De2012Decreto;

  /// No description provided for @libroCompletoDeVentasComprasGastos.
  ///
  /// In es, this message translates to:
  /// **'Libro completo de ventas, compras, gastos, IVA y CUFE en 3 hojas Excel o CSV.'**
  String get libroCompletoDeVentasComprasGastos;

  /// No description provided for @libroContableEstandar.
  ///
  /// In es, this message translates to:
  /// **'Libro Contable Estándar'**
  String get libroContableEstandar;

  /// No description provided for @libroExcelVarDescargado.
  ///
  /// In es, this message translates to:
  /// **'Libro Excel ({v0}) descargado.'**
  String libroExcelVarDescargado(String v0);

  /// No description provided for @licenciaBasePerpetuaClienteFundador.
  ///
  /// In es, this message translates to:
  /// **'Licencia Base Perpetua (Cliente Fundador)'**
  String get licenciaBasePerpetuaClienteFundador;

  /// No description provided for @licenciaBasePerpetuaModulosAddOn.
  ///
  /// In es, this message translates to:
  /// **'Licencia Base Perpetua + Módulos Add-on (Clientes Fundadores):'**
  String get licenciaBasePerpetuaModulosAddOn;

  /// No description provided for @limiteMaximoDeEncargadosVacioIlimitado.
  ///
  /// In es, this message translates to:
  /// **'Límite máximo de encargados (vacío = ilimitado)'**
  String get limiteMaximoDeEncargadosVacioIlimitado;

  /// No description provided for @limiteMaximoDeNegociosVacioIlimitado.
  ///
  /// In es, this message translates to:
  /// **'Límite máximo de negocios (vacío = ilimitado)'**
  String get limiteMaximoDeNegociosVacioIlimitado;

  /// No description provided for @limiteMensualVarUsadas.
  ///
  /// In es, this message translates to:
  /// **'Límite mensual ({v0} usadas)'**
  String limiteMensualVarUsadas(String v0);

  /// No description provided for @limpiar.
  ///
  /// In es, this message translates to:
  /// **'Limpiar'**
  String get limpiar;

  /// No description provided for @limpiarBusqueda.
  ///
  /// In es, this message translates to:
  /// **'Limpiar búsqueda'**
  String get limpiarBusqueda;

  /// No description provided for @limpiarChat.
  ///
  /// In es, this message translates to:
  /// **'Limpiar chat'**
  String get limpiarChat;

  /// No description provided for @limpiarFechas.
  ///
  /// In es, this message translates to:
  /// **'Limpiar fechas'**
  String get limpiarFechas;

  /// No description provided for @limpiarFiltros.
  ///
  /// In es, this message translates to:
  /// **'Limpiar filtros'**
  String get limpiarFiltros;

  /// No description provided for @limpiarRango.
  ///
  /// In es, this message translates to:
  /// **'Limpiar rango'**
  String get limpiarRango;

  /// No description provided for @limpiarRangoDeFechas.
  ///
  /// In es, this message translates to:
  /// **'Limpiar rango de fechas'**
  String get limpiarRangoDeFechas;

  /// No description provided for @limpiarSeleccion.
  ///
  /// In es, this message translates to:
  /// **'Limpiar selección'**
  String get limpiarSeleccion;

  /// No description provided for @lineaGuiaHorizontalQueSigueEl.
  ///
  /// In es, this message translates to:
  /// **'Línea guía horizontal que sigue el cursor para revisar tablas e inventarios.'**
  String get lineaGuiaHorizontalQueSigueEl;

  /// No description provided for @lineaGuiaHorizontalQueSigueEl2.
  ///
  /// In es, this message translates to:
  /// **'Línea guía horizontal que sigue el cursor para revisar tablas.'**
  String get lineaGuiaHorizontalQueSigueEl2;

  /// No description provided for @linkCanceladoYReservasLiberadas.
  ///
  /// In es, this message translates to:
  /// **'Link cancelado y reservas liberadas.'**
  String get linkCanceladoYReservasLiberadas;

  /// No description provided for @linkDePago.
  ///
  /// In es, this message translates to:
  /// **'Link de pago'**
  String get linkDePago;

  /// No description provided for @linkDePagoVarCreadoY.
  ///
  /// In es, this message translates to:
  /// **'Link de pago {v0} creado y copiado: {v1}'**
  String linkDePagoVarCreadoY(String v0, String v1);

  /// No description provided for @linkDePagoVarCreado.
  ///
  /// In es, this message translates to:
  /// **'Link de pago {v0} creado.'**
  String linkDePagoVarCreado(String v0);

  /// No description provided for @linksYQr.
  ///
  /// In es, this message translates to:
  /// **'Links y QR'**
  String get linksYQr;

  /// No description provided for @lista.
  ///
  /// In es, this message translates to:
  /// **'Lista'**
  String get lista;

  /// No description provided for @listaDePrecios.
  ///
  /// In es, this message translates to:
  /// **'Lista de Precios'**
  String get listaDePrecios;

  /// No description provided for @listaDePreciosAsignadaPos.
  ///
  /// In es, this message translates to:
  /// **'Lista de Precios Asignada (POS)'**
  String get listaDePreciosAsignadaPos;

  /// No description provided for @listaDePreciosPredeterminadaEnPos.
  ///
  /// In es, this message translates to:
  /// **'Lista de precios predeterminada en POS para esta sede'**
  String get listaDePreciosPredeterminadaEnPos;

  /// No description provided for @listaDesplegable.
  ///
  /// In es, this message translates to:
  /// **'Lista desplegable'**
  String get listaDesplegable;

  /// No description provided for @listaDetallada.
  ///
  /// In es, this message translates to:
  /// **'Lista detallada'**
  String get listaDetallada;

  /// No description provided for @listaParaEntrega.
  ///
  /// In es, this message translates to:
  /// **'Lista para Entrega'**
  String get listaParaEntrega;

  /// No description provided for @listasDePrecios.
  ///
  /// In es, this message translates to:
  /// **'Listas de Precios'**
  String get listasDePrecios;

  /// No description provided for @listasDePreciosYTarifasPor.
  ///
  /// In es, this message translates to:
  /// **'Listas de Precios y Tarifas por Volumen'**
  String get listasDePreciosYTarifasPor;

  /// No description provided for @listoParaEmitir.
  ///
  /// In es, this message translates to:
  /// **'Listo para emitir'**
  String get listoParaEmitir;

  /// No description provided for @llaveActualConfigurada.
  ///
  /// In es, this message translates to:
  /// **'Llave actual configurada:'**
  String get llaveActualConfigurada;

  /// No description provided for @llaveBreBNequiCuenta.
  ///
  /// In es, this message translates to:
  /// **'Llave Bre-B / Nequi / Cuenta'**
  String get llaveBreBNequiCuenta;

  /// No description provided for @llaveBreBNequiTransferencia.
  ///
  /// In es, this message translates to:
  /// **'Llave Bre-B / Nequi / Transferencia'**
  String get llaveBreBNequiTransferencia;

  /// No description provided for @llaveVar.
  ///
  /// In es, this message translates to:
  /// **'Llave: {v0}'**
  String llaveVar(String v0);

  /// No description provided for @lng.
  ///
  /// In es, this message translates to:
  /// **'Lng'**
  String get lng;

  /// No description provided for @loQueDesactivesAquiSeHereda.
  ///
  /// In es, this message translates to:
  /// **'Lo que desactives aquí se hereda automáticamente de tu configuración general de Dueño.'**
  String get loQueDesactivesAquiSeHereda;

  /// No description provided for @localizacionMonedaYPortalWhiteLabel.
  ///
  /// In es, this message translates to:
  /// **'Localización, Moneda y Portal White-Label'**
  String get localizacionMonedaYPortalWhiteLabel;

  /// No description provided for @loginsHoy.
  ///
  /// In es, this message translates to:
  /// **'Logins hoy'**
  String get loginsHoy;

  /// No description provided for @logoActualizado.
  ///
  /// In es, this message translates to:
  /// **'Logo actualizado'**
  String get logoActualizado;

  /// No description provided for @logoAplicado.
  ///
  /// In es, this message translates to:
  /// **'Logo aplicado'**
  String get logoAplicado;

  /// No description provided for @logoDeLaPlataformaOpcional.
  ///
  /// In es, this message translates to:
  /// **'Logo de la plataforma (opcional)'**
  String get logoDeLaPlataformaOpcional;

  /// No description provided for @logoDeSedeCargadoPulsaGuardar.
  ///
  /// In es, this message translates to:
  /// **'Logo de sede cargado. Pulsa Guardar Sede.'**
  String get logoDeSedeCargadoPulsaGuardar;

  /// No description provided for @logoEliminado.
  ///
  /// In es, this message translates to:
  /// **'Logo eliminado'**
  String get logoEliminado;

  /// No description provided for @logoEliminadoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Logo eliminado correctamente'**
  String get logoEliminadoCorrectamente;

  /// No description provided for @logoEnElQrEstiloMarca.
  ///
  /// In es, this message translates to:
  /// **'Logo en el QR (estilo marca)'**
  String get logoEnElQrEstiloMarca;

  /// No description provided for @logoPropioWhatsappYHorariosDe.
  ///
  /// In es, this message translates to:
  /// **'Logo propio, WhatsApp y Horarios de esta sede'**
  String get logoPropioWhatsappYHorariosDe;

  /// No description provided for @logoRetiradoGuardaParaAplicarCambios.
  ///
  /// In es, this message translates to:
  /// **'Logo retirado. Guarda para aplicar cambios.'**
  String get logoRetiradoGuardaParaAplicarCambios;

  /// No description provided for @logoSede.
  ///
  /// In es, this message translates to:
  /// **'Logo sede'**
  String get logoSede;

  /// No description provided for @logoSubidoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Logo subido correctamente'**
  String get logoSubidoCorrectamente;

  /// No description provided for @losModulosAddOn.
  ///
  /// In es, this message translates to:
  /// **'los módulos Add-on'**
  String get losModulosAddOn;

  /// No description provided for @losPreciosDeLosProductosYa.
  ///
  /// In es, this message translates to:
  /// **'Los precios de los productos ya incluyen impuesto (IVA incluido)'**
  String get losPreciosDeLosProductosYa;

  /// No description provided for @losProductosDeEsteComboNo.
  ///
  /// In es, this message translates to:
  /// **'Los productos de este combo no tienen stock disponible.'**
  String get losProductosDeEsteComboNo;

  /// No description provided for @lote.
  ///
  /// In es, this message translates to:
  /// **'LOTE'**
  String get lote;

  /// No description provided for @lote2.
  ///
  /// In es, this message translates to:
  /// **'Lote #'**
  String get lote2;

  /// No description provided for @loteVar.
  ///
  /// In es, this message translates to:
  /// **'Lote #{v0}'**
  String loteVar(String v0);

  /// No description provided for @lotesVar.
  ///
  /// In es, this message translates to:
  /// **'Lotes: {v0}'**
  String lotesVar(String v0);

  /// No description provided for @loyaltyPoints.
  ///
  /// In es, this message translates to:
  /// **'Loyalty Points'**
  String get loyaltyPoints;

  /// No description provided for @lunVie.
  ///
  /// In es, this message translates to:
  /// **'Lun - Vie'**
  String get lunVie;

  /// No description provided for @manejoDeLotesDiferenciadosPorCosto.
  ///
  /// In es, this message translates to:
  /// **'Manejo de lotes diferenciados por costo y precio de venta'**
  String get manejoDeLotesDiferenciadosPorCosto;

  /// No description provided for @manipularRegistros.
  ///
  /// In es, this message translates to:
  /// **'Manipular registros'**
  String get manipularRegistros;

  /// No description provided for @manual.
  ///
  /// In es, this message translates to:
  /// **'Manual'**
  String get manual;

  /// No description provided for @mapaDeSedes.
  ///
  /// In es, this message translates to:
  /// **'Mapa de Sedes'**
  String get mapaDeSedes;

  /// No description provided for @mapaDeSedesYStockCercano.
  ///
  /// In es, this message translates to:
  /// **'Mapa de Sedes y Stock Cercano'**
  String get mapaDeSedesYStockCercano;

  /// No description provided for @mapaDeSedesYStockPor.
  ///
  /// In es, this message translates to:
  /// **'Mapa de Sedes y Stock por Cercanía'**
  String get mapaDeSedesYStockPor;

  /// No description provided for @mapaGlobalDeSedesYPaises.
  ///
  /// In es, this message translates to:
  /// **'Mapa Global de Sedes y Países'**
  String get mapaGlobalDeSedesYPaises;

  /// No description provided for @mapaGlobalYPaises.
  ///
  /// In es, this message translates to:
  /// **'Mapa Global y Países'**
  String get mapaGlobalYPaises;

  /// No description provided for @marca.
  ///
  /// In es, this message translates to:
  /// **'Marca'**
  String get marca;

  /// No description provided for @marcaActualizadaExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Marca actualizada exitosamente'**
  String get marcaActualizadaExitosamente;

  /// No description provided for @marcaConfigurada.
  ///
  /// In es, this message translates to:
  /// **'Marca configurada'**
  String get marcaConfigurada;

  /// No description provided for @marcaCreadaExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Marca creada exitosamente'**
  String get marcaCreadaExitosamente;

  /// No description provided for @marcaDeAguaDeFondo.
  ///
  /// In es, this message translates to:
  /// **'Marca de agua de fondo'**
  String get marcaDeAguaDeFondo;

  /// No description provided for @marcaEliminada.
  ///
  /// In es, this message translates to:
  /// **'Marca eliminada'**
  String get marcaEliminada;

  /// No description provided for @marcaCategoriaYSedes.
  ///
  /// In es, this message translates to:
  /// **'Marca, categoría y sedes'**
  String get marcaCategoriaYSedes;

  /// No description provided for @marcaVar.
  ///
  /// In es, this message translates to:
  /// **'Marca: {v0}'**
  String marcaVar(String v0);

  /// No description provided for @marcarComoLeida.
  ///
  /// In es, this message translates to:
  /// **'Marcar como leída'**
  String get marcarComoLeida;

  /// No description provided for @marcarTodo.
  ///
  /// In es, this message translates to:
  /// **'Marcar todo'**
  String get marcarTodo;

  /// No description provided for @marcarTodos.
  ///
  /// In es, this message translates to:
  /// **'Marcar todos'**
  String get marcarTodos;

  /// No description provided for @marcas.
  ///
  /// In es, this message translates to:
  /// **'Marcas'**
  String get marcas;

  /// No description provided for @margenEst.
  ///
  /// In es, this message translates to:
  /// **'Margen Est.'**
  String get margenEst;

  /// No description provided for @margenPotencialInventario.
  ///
  /// In es, this message translates to:
  /// **'Margen Potencial Inventario'**
  String get margenPotencialInventario;

  /// No description provided for @margenProyectado.
  ///
  /// In es, this message translates to:
  /// **'Margen proyectado'**
  String get margenProyectado;

  /// No description provided for @margenProyectado2.
  ///
  /// In es, this message translates to:
  /// **'Margen Proyectado'**
  String get margenProyectado2;

  /// No description provided for @margenRealSobreCostoDeLote.
  ///
  /// In es, this message translates to:
  /// **'Margen real sobre costo de lote'**
  String get margenRealSobreCostoDeLote;

  /// No description provided for @margenSugerido.
  ///
  /// In es, this message translates to:
  /// **'Margen sugerido (%)'**
  String get margenSugerido;

  /// No description provided for @mas.
  ///
  /// In es, this message translates to:
  /// **'más'**
  String get mas;

  /// No description provided for @mas2.
  ///
  /// In es, this message translates to:
  /// **'Más'**
  String get mas2;

  /// No description provided for @matrizDePermisos.
  ///
  /// In es, this message translates to:
  /// **'Matriz de Permisos'**
  String get matrizDePermisos;

  /// No description provided for @matrizGranularDePermisosRecursoAccion.
  ///
  /// In es, this message translates to:
  /// **'Matriz Granular de Permisos (Recurso × Acción) — aplicada en API, Web y Móvil:'**
  String get matrizGranularDePermisosRecursoAccion;

  /// No description provided for @maxVentaEnPts.
  ///
  /// In es, this message translates to:
  /// **'Máx. venta en pts (%)'**
  String get maxVentaEnPts;

  /// No description provided for @mayoristaVar.
  ///
  /// In es, this message translates to:
  /// **'Mayorista: {v0}'**
  String mayoristaVar(String v0);

  /// No description provided for @memoriaAprendidaVar.
  ///
  /// In es, this message translates to:
  /// **'Memoria aprendida ({v0})'**
  String memoriaAprendidaVar(String v0);

  /// No description provided for @memoriaAprendidaDeTusNegocios.
  ///
  /// In es, this message translates to:
  /// **'Memoria aprendida de tus negocios'**
  String get memoriaAprendidaDeTusNegocios;

  /// No description provided for @menuGuardarYCompartirInstalar.
  ///
  /// In es, this message translates to:
  /// **'Menú ☰ → Guardar y compartir → Instalar'**
  String get menuGuardarYCompartirInstalar;

  /// No description provided for @menuLateralSidebarYVocabularioDel.
  ///
  /// In es, this message translates to:
  /// **'Menú Lateral (Sidebar) y Vocabulario del Negocio'**
  String get menuLateralSidebarYVocabularioDel;

  /// No description provided for @menuLateralRestablecidoANombresPor.
  ///
  /// In es, this message translates to:
  /// **'Menú lateral restablecido a nombres por defecto.'**
  String get menuLateralRestablecidoANombresPor;

  /// No description provided for @mercadoPagoLatam.
  ///
  /// In es, this message translates to:
  /// **'Mercado Pago (LATAM)'**
  String get mercadoPagoLatam;

  /// No description provided for @mes.
  ///
  /// In es, this message translates to:
  /// **'Mes'**
  String get mes;

  /// No description provided for @mesAnterior.
  ///
  /// In es, this message translates to:
  /// **'Mes anterior'**
  String get mesAnterior;

  /// No description provided for @metodo.
  ///
  /// In es, this message translates to:
  /// **'Método'**
  String get metodo;

  /// No description provided for @metodoDePago.
  ///
  /// In es, this message translates to:
  /// **'Método de pago'**
  String get metodoDePago;

  /// No description provided for @metodoDePago2.
  ///
  /// In es, this message translates to:
  /// **'Método de Pago'**
  String get metodoDePago2;

  /// No description provided for @metodosDePagoPos.
  ///
  /// In es, this message translates to:
  /// **'Métodos de Pago POS'**
  String get metodosDePagoPos;

  /// No description provided for @metrica.
  ///
  /// In es, this message translates to:
  /// **'Métrica'**
  String get metrica;

  /// No description provided for @miCuenta.
  ///
  /// In es, this message translates to:
  /// **'Mi Cuenta'**
  String get miCuenta;

  /// No description provided for @miGps.
  ///
  /// In es, this message translates to:
  /// **'Mi GPS'**
  String get miGps;

  /// No description provided for @miMarca.
  ///
  /// In es, this message translates to:
  /// **'Mi Marca'**
  String get miMarca;

  /// No description provided for @miNegocio.
  ///
  /// In es, this message translates to:
  /// **'Mi Negocio'**
  String get miNegocio;

  /// No description provided for @miPlanYApariencia.
  ///
  /// In es, this message translates to:
  /// **'Mi Plan y Apariencia'**
  String get miPlanYApariencia;

  /// No description provided for @miPlanYPermisos.
  ///
  /// In es, this message translates to:
  /// **'Mi Plan y Permisos'**
  String get miPlanYPermisos;

  /// No description provided for @miPlanPermisosYApariencia.
  ///
  /// In es, this message translates to:
  /// **'Mi Plan, Permisos y Apariencia'**
  String get miPlanPermisosYApariencia;

  /// No description provided for @miSeguridadYActividad.
  ///
  /// In es, this message translates to:
  /// **'Mi seguridad y actividad'**
  String get miSeguridadYActividad;

  /// No description provided for @miSistemaPermisosYApariencia.
  ///
  /// In es, this message translates to:
  /// **'Mi Sistema, Permisos y Apariencia'**
  String get miSistemaPermisosYApariencia;

  /// No description provided for @miSuscripcionSaas.
  ///
  /// In es, this message translates to:
  /// **'mi suscripción SaaS'**
  String get miSuscripcionSaas;

  /// No description provided for @minPuntosCanje.
  ///
  /// In es, this message translates to:
  /// **'Mín. puntos canje'**
  String get minPuntosCanje;

  /// No description provided for @minimizar.
  ///
  /// In es, this message translates to:
  /// **'Minimizar'**
  String get minimizar;

  /// No description provided for @minimo6Caracteres.
  ///
  /// In es, this message translates to:
  /// **'Mínimo 6 caracteres'**
  String get minimo6Caracteres;

  /// No description provided for @minimo8Caracteres.
  ///
  /// In es, this message translates to:
  /// **'Mínimo 8 caracteres'**
  String get minimo8Caracteres;

  /// No description provided for @misVar.
  ///
  /// In es, this message translates to:
  /// **'Mis {v0}'**
  String misVar(String v0);

  /// No description provided for @misPermisosDelPlanDueno.
  ///
  /// In es, this message translates to:
  /// **'Mis Permisos del Plan (Dueño)'**
  String get misPermisosDelPlanDueno;

  /// No description provided for @misReportesGuardados.
  ///
  /// In es, this message translates to:
  /// **'Mis Reportes Guardados'**
  String get misReportesGuardados;

  /// No description provided for @modelo.
  ///
  /// In es, this message translates to:
  /// **'Modelo'**
  String get modelo;

  /// No description provided for @modeloCompatible.
  ///
  /// In es, this message translates to:
  /// **'Modelo compatible'**
  String get modeloCompatible;

  /// No description provided for @modeloGroq.
  ///
  /// In es, this message translates to:
  /// **'Modelo Groq'**
  String get modeloGroq;

  /// No description provided for @modificaLaFechaCategoriaDescripcionO.
  ///
  /// In es, this message translates to:
  /// **'Modifica la fecha, categoría, descripción o monto del gasto'**
  String get modificaLaFechaCategoriaDescripcionO;

  /// No description provided for @modificacionesUpdate.
  ///
  /// In es, this message translates to:
  /// **'Modificaciones (UPDATE)'**
  String get modificacionesUpdate;

  /// No description provided for @modificacionesHoy.
  ///
  /// In es, this message translates to:
  /// **'Modificaciones hoy'**
  String get modificacionesHoy;

  /// No description provided for @modo.
  ///
  /// In es, this message translates to:
  /// **'Modo'**
  String get modo;

  /// No description provided for @modoAltoContraste.
  ///
  /// In es, this message translates to:
  /// **'Modo Alto Contraste'**
  String get modoAltoContraste;

  /// No description provided for @modoColor.
  ///
  /// In es, this message translates to:
  /// **'Modo color'**
  String get modoColor;

  /// No description provided for @modoDeColor.
  ///
  /// In es, this message translates to:
  /// **'Modo de color'**
  String get modoDeColor;

  /// No description provided for @modoDeConexion.
  ///
  /// In es, this message translates to:
  /// **'Modo de Conexión'**
  String get modoDeConexion;

  /// No description provided for @modoMantenimientoLocal.
  ///
  /// In es, this message translates to:
  /// **'Modo Mantenimiento Local'**
  String get modoMantenimientoLocal;

  /// No description provided for @modoMasivoActivoLosCambiosSe.
  ///
  /// In es, this message translates to:
  /// **'Modo masivo activo · Los cambios se aplicarán a {v0} sedes a la vez'**
  String modoMasivoActivoLosCambiosSe(String v0);

  /// No description provided for @modoOfflineActivo.
  ///
  /// In es, this message translates to:
  /// **'Modo Offline Activo'**
  String get modoOfflineActivo;

  /// No description provided for @modoPosOfflineActivo.
  ///
  /// In es, this message translates to:
  /// **'Modo POS Offline activo'**
  String get modoPosOfflineActivo;

  /// No description provided for @moduloNoHabilitado.
  ///
  /// In es, this message translates to:
  /// **'Módulo no habilitado'**
  String get moduloNoHabilitado;

  /// No description provided for @modulos.
  ///
  /// In es, this message translates to:
  /// **'Módulos'**
  String get modulos;

  /// No description provided for @modulosVarVar.
  ///
  /// In es, this message translates to:
  /// **'Módulos ({v0}/{v1})'**
  String modulosVarVar(String v0, String v1);

  /// No description provided for @modulosActivos.
  ///
  /// In es, this message translates to:
  /// **'Módulos activos:'**
  String get modulosActivos;

  /// No description provided for @modulosHabilitados.
  ///
  /// In es, this message translates to:
  /// **'Módulos habilitados'**
  String get modulosHabilitados;

  /// No description provided for @modulosPermitidosParaEmpleados.
  ///
  /// In es, this message translates to:
  /// **'Módulos permitidos para empleados ('**
  String get modulosPermitidosParaEmpleados;

  /// No description provided for @moneda.
  ///
  /// In es, this message translates to:
  /// **'Moneda'**
  String get moneda;

  /// No description provided for @monedaPrincipal.
  ///
  /// In es, this message translates to:
  /// **'Moneda principal'**
  String get monedaPrincipal;

  /// No description provided for @monitorDeDocumentos.
  ///
  /// In es, this message translates to:
  /// **'Monitor de Documentos'**
  String get monitorDeDocumentos;

  /// No description provided for @monitorDeDocumentosVar.
  ///
  /// In es, this message translates to:
  /// **'Monitor de Documentos ({v0})'**
  String monitorDeDocumentosVar(String v0);

  /// No description provided for @monitorFiscal.
  ///
  /// In es, this message translates to:
  /// **'Monitor fiscal'**
  String get monitorFiscal;

  /// No description provided for @monitorGlobalDeWompiPseNequi.
  ///
  /// In es, this message translates to:
  /// **'Monitor global de Wompi (PSE/Nequi/Bre-B), Mercado Pago, Stripe, links QR y ventas automáticas online.'**
  String get monitorGlobalDeWompiPseNequi;

  /// No description provided for @monitorOmnicanal.
  ///
  /// In es, this message translates to:
  /// **'Monitor omnicanal'**
  String get monitorOmnicanal;

  /// No description provided for @monto.
  ///
  /// In es, this message translates to:
  /// **'Monto'**
  String get monto;

  /// No description provided for @montoSiEsLibre.
  ///
  /// In es, this message translates to:
  /// **'Monto (si es libre)'**
  String get montoSiEsLibre;

  /// No description provided for @montoDelGasto.
  ///
  /// In es, this message translates to:
  /// **'Monto del Gasto'**
  String get montoDelGasto;

  /// No description provided for @montoTotal.
  ///
  /// In es, this message translates to:
  /// **'Monto Total'**
  String get montoTotal;

  /// No description provided for @mostrando.
  ///
  /// In es, this message translates to:
  /// **'Mostrando'**
  String get mostrando;

  /// No description provided for @mostrandoLasPrimeras25DeVar.
  ///
  /// In es, this message translates to:
  /// **'Mostrando las primeras 25 de {v0} filas...'**
  String mostrandoLasPrimeras25DeVar(String v0);

  /// No description provided for @mostrarCampoDeDescuentoManualEn.
  ///
  /// In es, this message translates to:
  /// **'Mostrar campo de descuento manual en POS'**
  String get mostrarCampoDeDescuentoManualEn;

  /// No description provided for @mostrarCampoDeNotasObservacionesEn.
  ///
  /// In es, this message translates to:
  /// **'Mostrar campo de notas/observaciones en POS'**
  String get mostrarCampoDeNotasObservacionesEn;

  /// No description provided for @mostrarCodigoSku.
  ///
  /// In es, this message translates to:
  /// **'Mostrar código / SKU'**
  String get mostrarCodigoSku;

  /// No description provided for @mostrarCopilotoIa.
  ///
  /// In es, this message translates to:
  /// **'Mostrar Copiloto IA'**
  String get mostrarCopilotoIa;

  /// No description provided for @mostrarDireccion.
  ///
  /// In es, this message translates to:
  /// **'Mostrar dirección'**
  String get mostrarDireccion;

  /// No description provided for @mostrarLogo.
  ///
  /// In es, this message translates to:
  /// **'Mostrar logo'**
  String get mostrarLogo;

  /// No description provided for @mostrarLogoEnMiniatura.
  ///
  /// In es, this message translates to:
  /// **'Mostrar logo en miniatura'**
  String get mostrarLogoEnMiniatura;

  /// No description provided for @mostrarMas.
  ///
  /// In es, this message translates to:
  /// **'Mostrar más'**
  String get mostrarMas;

  /// No description provided for @mostrarMenos.
  ///
  /// In es, this message translates to:
  /// **'Mostrar menos'**
  String get mostrarMenos;

  /// No description provided for @mostrarNitRuc.
  ///
  /// In es, this message translates to:
  /// **'Mostrar NIT/RUC'**
  String get mostrarNitRuc;

  /// No description provided for @mostrarNombreMarca.
  ///
  /// In es, this message translates to:
  /// **'Mostrar nombre marca'**
  String get mostrarNombreMarca;

  /// No description provided for @mostrarNombreProducto.
  ///
  /// In es, this message translates to:
  /// **'Mostrar nombre producto'**
  String get mostrarNombreProducto;

  /// No description provided for @mostrarPrecioVenta.
  ///
  /// In es, this message translates to:
  /// **'Mostrar precio venta'**
  String get mostrarPrecioVenta;

  /// No description provided for @mostrarPreciosDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Mostrar precios de venta'**
  String get mostrarPreciosDeVenta;

  /// No description provided for @mostrarProductosAgotados.
  ///
  /// In es, this message translates to:
  /// **'Mostrar productos agotados'**
  String get mostrarProductosAgotados;

  /// No description provided for @mostrarQr.
  ///
  /// In es, this message translates to:
  /// **'Mostrar QR'**
  String get mostrarQr;

  /// No description provided for @mostrarSoloProductosConStockDisponible.
  ///
  /// In es, this message translates to:
  /// **'Mostrar solo productos con stock disponible'**
  String get mostrarSoloProductosConStockDisponible;

  /// No description provided for @mostrarSolo.
  ///
  /// In es, this message translates to:
  /// **'Mostrar solo:'**
  String get mostrarSolo;

  /// No description provided for @mostrarTarjetasInformativasEnLaPortada.
  ///
  /// In es, this message translates to:
  /// **'Mostrar tarjetas informativas en la portada'**
  String get mostrarTarjetasInformativasEnLaPortada;

  /// No description provided for @mostrarTelefono.
  ///
  /// In es, this message translates to:
  /// **'Mostrar teléfono'**
  String get mostrarTelefono;

  /// No description provided for @mostrarUOcultarEnMenuLateral.
  ///
  /// In es, this message translates to:
  /// **'Mostrar u ocultar en menú lateral'**
  String get mostrarUOcultarEnMenuLateral;

  /// No description provided for @mostrarUnidadesDisponibles.
  ///
  /// In es, this message translates to:
  /// **'Mostrar unidades disponibles'**
  String get mostrarUnidadesDisponibles;

  /// No description provided for @motivo.
  ///
  /// In es, this message translates to:
  /// **'Motivo'**
  String get motivo;

  /// No description provided for @motivoDeDevolucionOpcional.
  ///
  /// In es, this message translates to:
  /// **'Motivo de Devolución (Opcional)'**
  String get motivoDeDevolucionOpcional;

  /// No description provided for @motorDeFacturacionElectronica.
  ///
  /// In es, this message translates to:
  /// **'Motor de Facturación Electrónica'**
  String get motorDeFacturacionElectronica;

  /// No description provided for @motorDeInteligenciaArtificialGroq.
  ///
  /// In es, this message translates to:
  /// **'Motor de Inteligencia Artificial — Groq'**
  String get motorDeInteligenciaArtificialGroq;

  /// No description provided for @motorNativoSinCapaPesadaNi.
  ///
  /// In es, this message translates to:
  /// **'Motor nativo sin capa pesada ni lag.'**
  String get motorNativoSinCapaPesadaNi;

  /// No description provided for @movil.
  ///
  /// In es, this message translates to:
  /// **'Móvil'**
  String get movil;

  /// No description provided for @movil2.
  ///
  /// In es, this message translates to:
  /// **'MÓVIL'**
  String get movil2;

  /// No description provided for @movimiento.
  ///
  /// In es, this message translates to:
  /// **'Movimiento'**
  String get movimiento;

  /// No description provided for @movimientoReducido.
  ///
  /// In es, this message translates to:
  /// **'Movimiento reducido'**
  String get movimientoReducido;

  /// No description provided for @movimientoReducido2.
  ///
  /// In es, this message translates to:
  /// **'Movimiento Reducido'**
  String get movimientoReducido2;

  /// No description provided for @muestraLos3BloquesDeBeneficios.
  ///
  /// In es, this message translates to:
  /// **'Muestra los 3 bloques de beneficios (Multi-Bodega, Pagos/DIAN, Auditoría).'**
  String get muestraLos3BloquesDeBeneficios;

  /// No description provided for @multiBodega.
  ///
  /// In es, this message translates to:
  /// **'Multi-Bodega'**
  String get multiBodega;

  /// No description provided for @multiInventarioGlobal.
  ///
  /// In es, this message translates to:
  /// **'Multi-inventario global'**
  String get multiInventarioGlobal;

  /// No description provided for @multiMoneda.
  ///
  /// In es, this message translates to:
  /// **'Multi-Moneda'**
  String get multiMoneda;

  /// No description provided for @municipioDane.
  ///
  /// In es, this message translates to:
  /// **'Municipio DANE'**
  String get municipioDane;

  /// No description provided for @mxnPesosMexicanos.
  ///
  /// In es, this message translates to:
  /// **'MXN — Pesos Mexicanos'**
  String get mxnPesosMexicanos;

  /// No description provided for @nResolucionDian.
  ///
  /// In es, this message translates to:
  /// **'N° Resolución DIAN'**
  String get nResolucionDian;

  /// No description provided for @navAccounting.
  ///
  /// In es, this message translates to:
  /// **'Puente Contable'**
  String get navAccounting;

  /// No description provided for @navAnalytics.
  ///
  /// In es, this message translates to:
  /// **'Analítica BI'**
  String get navAnalytics;

  /// No description provided for @navAvailability.
  ///
  /// In es, this message translates to:
  /// **'Disponibilidad Global'**
  String get navAvailability;

  /// No description provided for @navBiBuilder.
  ///
  /// In es, this message translates to:
  /// **'Constructor BI'**
  String get navBiBuilder;

  /// No description provided for @navBrands.
  ///
  /// In es, this message translates to:
  /// **'Marcas'**
  String get navBrands;

  /// No description provided for @navCategories.
  ///
  /// In es, this message translates to:
  /// **'Categorías'**
  String get navCategories;

  /// No description provided for @navConfig.
  ///
  /// In es, this message translates to:
  /// **'Configuración'**
  String get navConfig;

  /// No description provided for @navCustomers.
  ///
  /// In es, this message translates to:
  /// **'Clientes'**
  String get navCustomers;

  /// No description provided for @navFiscal.
  ///
  /// In es, this message translates to:
  /// **'Facturación DIAN/Factus'**
  String get navFiscal;

  /// No description provided for @navGeoMap.
  ///
  /// In es, this message translates to:
  /// **'Mapa de Sedes'**
  String get navGeoMap;

  /// No description provided for @navHome.
  ///
  /// In es, this message translates to:
  /// **'Principal'**
  String get navHome;

  /// No description provided for @navInventoryGroup.
  ///
  /// In es, this message translates to:
  /// **'Inventario'**
  String get navInventoryGroup;

  /// No description provided for @navManagementGroup.
  ///
  /// In es, this message translates to:
  /// **'Administración'**
  String get navManagementGroup;

  /// No description provided for @navMore.
  ///
  /// In es, this message translates to:
  /// **'Más'**
  String get navMore;

  /// No description provided for @navMyPlan.
  ///
  /// In es, this message translates to:
  /// **'Mi Plan y Apariencia'**
  String get navMyPlan;

  /// No description provided for @navPayments.
  ///
  /// In es, this message translates to:
  /// **'Pagos Online y QR'**
  String get navPayments;

  /// No description provided for @navPos.
  ///
  /// In es, this message translates to:
  /// **'Punto de Venta'**
  String get navPos;

  /// No description provided for @navPurchases.
  ///
  /// In es, this message translates to:
  /// **'Compras y Gastos'**
  String get navPurchases;

  /// No description provided for @navQuotes.
  ///
  /// In es, this message translates to:
  /// **'Cotizaciones y Órdenes'**
  String get navQuotes;

  /// No description provided for @navReturns.
  ///
  /// In es, this message translates to:
  /// **'Devoluciones'**
  String get navReturns;

  /// No description provided for @navSessions.
  ///
  /// In es, this message translates to:
  /// **'Sesiones y Dispositivos'**
  String get navSessions;

  /// No description provided for @navSettings.
  ///
  /// In es, this message translates to:
  /// **'Configuración'**
  String get navSettings;

  /// No description provided for @navShowLess.
  ///
  /// In es, this message translates to:
  /// **'Mostrar menos'**
  String get navShowLess;

  /// No description provided for @navSuppliers.
  ///
  /// In es, this message translates to:
  /// **'Proveedores'**
  String get navSuppliers;

  /// No description provided for @necesitasConexionAInternetParaDescargar.
  ///
  /// In es, this message translates to:
  /// **'Necesitas conexión a internet para descargar la copia offline inicial.'**
  String get necesitasConexionAInternetParaDescargar;

  /// No description provided for @negocio.
  ///
  /// In es, this message translates to:
  /// **'negocio'**
  String get negocio;

  /// No description provided for @negocio2.
  ///
  /// In es, this message translates to:
  /// **'Negocio'**
  String get negocio2;

  /// No description provided for @negocioPlural.
  ///
  /// In es, this message translates to:
  /// **'Negocio (plural)'**
  String get negocioPlural;

  /// No description provided for @negocioSingular.
  ///
  /// In es, this message translates to:
  /// **'Negocio (singular)'**
  String get negocioSingular;

  /// No description provided for @negocioActivoVar.
  ///
  /// In es, this message translates to:
  /// **'Negocio activo: {v0}'**
  String negocioActivoVar(String v0);

  /// No description provided for @negocioActualizado.
  ///
  /// In es, this message translates to:
  /// **'Negocio actualizado'**
  String get negocioActualizado;

  /// No description provided for @negocioCreadoParaVar.
  ///
  /// In es, this message translates to:
  /// **'Negocio creado para {v0}'**
  String negocioCreadoParaVar(String v0);

  /// No description provided for @negocioEliminado.
  ///
  /// In es, this message translates to:
  /// **'Negocio eliminado'**
  String get negocioEliminado;

  /// No description provided for @negocios.
  ///
  /// In es, this message translates to:
  /// **'Negocios'**
  String get negocios;

  /// No description provided for @negociosPlural.
  ///
  /// In es, this message translates to:
  /// **'Negocios (plural)'**
  String get negociosPlural;

  /// No description provided for @negociosSedes.
  ///
  /// In es, this message translates to:
  /// **'Negocios / Sedes'**
  String get negociosSedes;

  /// No description provided for @negociosSucursales.
  ///
  /// In es, this message translates to:
  /// **'Negocios / Sucursales'**
  String get negociosSucursales;

  /// No description provided for @negociosActivos.
  ///
  /// In es, this message translates to:
  /// **'negocios activos'**
  String get negociosActivos;

  /// No description provided for @negociosActivos2.
  ///
  /// In es, this message translates to:
  /// **'Negocios activos'**
  String get negociosActivos2;

  /// No description provided for @negociosConsultados.
  ///
  /// In es, this message translates to:
  /// **'Negocios consultados'**
  String get negociosConsultados;

  /// No description provided for @negociosDeEsteDueno.
  ///
  /// In es, this message translates to:
  /// **'Negocios de este dueño'**
  String get negociosDeEsteDueno;

  /// No description provided for @negociosYSedes.
  ///
  /// In es, this message translates to:
  /// **'Negocios y Sedes'**
  String get negociosYSedes;

  /// No description provided for @negociosYSedesVar.
  ///
  /// In es, this message translates to:
  /// **'Negocios y Sedes ({v0})'**
  String negociosYSedesVar(String v0);

  /// No description provided for @nitDocumento.
  ///
  /// In es, this message translates to:
  /// **'NIT / Documento'**
  String get nitDocumento;

  /// No description provided for @nitRut.
  ///
  /// In es, this message translates to:
  /// **'NIT / RUT'**
  String get nitRut;

  /// No description provided for @nitRutOpcional.
  ///
  /// In es, this message translates to:
  /// **'NIT / RUT (Opcional)'**
  String get nitRutOpcional;

  /// No description provided for @nitEmisorSinDv.
  ///
  /// In es, this message translates to:
  /// **'NIT Emisor (sin DV)'**
  String get nitEmisorSinDv;

  /// No description provided for @noHayCamposPersonalizadosConfiguradosPara.
  ///
  /// In es, this message translates to:
  /// **'No hay campos personalizados configurados para esta entidad. Usa «Añadir Campo» o un preset rápido.'**
  String get noHayCamposPersonalizadosConfiguradosPara;

  /// No description provided for @noHayCategoriasRegistradas.
  ///
  /// In es, this message translates to:
  /// **'No hay categorías registradas'**
  String get noHayCategoriasRegistradas;

  /// No description provided for @noHayClientesRegistrados.
  ///
  /// In es, this message translates to:
  /// **'No hay clientes registrados'**
  String get noHayClientesRegistrados;

  /// No description provided for @noHayCreditosFinalizados.
  ///
  /// In es, this message translates to:
  /// **'No hay créditos finalizados'**
  String get noHayCreditosFinalizados;

  /// No description provided for @noHayDatosParaExportar.
  ///
  /// In es, this message translates to:
  /// **'No hay datos para exportar'**
  String get noHayDatosParaExportar;

  /// No description provided for @noHayDeudasPendientes.
  ///
  /// In es, this message translates to:
  /// **'No hay deudas pendientes'**
  String get noHayDeudasPendientes;

  /// No description provided for @noHayGastosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'No hay gastos registrados'**
  String get noHayGastosRegistrados;

  /// No description provided for @noHayMarcasRegistradas.
  ///
  /// In es, this message translates to:
  /// **'No hay marcas registradas'**
  String get noHayMarcasRegistradas;

  /// No description provided for @noHayMasStockDisponible.
  ///
  /// In es, this message translates to:
  /// **'No hay más stock disponible'**
  String get noHayMasStockDisponible;

  /// No description provided for @noHayMovimientosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'No hay movimientos registrados.'**
  String get noHayMovimientosRegistrados;

  /// No description provided for @noHayNotificacionesRegistradasAun.
  ///
  /// In es, this message translates to:
  /// **'No hay notificaciones registradas aún.'**
  String get noHayNotificacionesRegistradasAun;

  /// No description provided for @noHayPasarelasConfiguradasPuedesCrear.
  ///
  /// In es, this message translates to:
  /// **'No hay pasarelas configuradas. Puedes crear links en modo QR Directo o conectar Wompi/Mercado Pago/Stripe.'**
  String get noHayPasarelasConfiguradasPuedesCrear;

  /// No description provided for @noHayProveedoresRegistrados.
  ///
  /// In es, this message translates to:
  /// **'No hay proveedores registrados'**
  String get noHayProveedoresRegistrados;

  /// No description provided for @noHayVentasQueCoincidanCon.
  ///
  /// In es, this message translates to:
  /// **'No hay ventas que coincidan con la búsqueda'**
  String get noHayVentasQueCoincidanCon;

  /// No description provided for @noHayVentasRegistradasEnEl.
  ///
  /// In es, this message translates to:
  /// **'No hay ventas registradas en el rango seleccionado.'**
  String get noHayVentasRegistradasEnEl;

  /// No description provided for @noNecesitasCrearContrasenaManualmenteSe.
  ///
  /// In es, this message translates to:
  /// **'No necesitas crear contraseña manualmente: se asignará la clave temporal'**
  String get noNecesitasCrearContrasenaManualmenteSe;

  /// No description provided for @noPudeCompletarTuSolicitudEn.
  ///
  /// In es, this message translates to:
  /// **'No pude completar tu solicitud en este momento.'**
  String get noPudeCompletarTuSolicitudEn;

  /// No description provided for @noSeEncontraronArticulosConEstos.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron artículos con estos filtros.'**
  String get noSeEncontraronArticulosConEstos;

  /// No description provided for @noSeEncontraronDuenosContratados.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron dueños contratados'**
  String get noSeEncontraronDuenosContratados;

  /// No description provided for @noSeEncontraronEventosDeAuditoria.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron eventos de auditoría con los filtros aplicados.'**
  String get noSeEncontraronEventosDeAuditoria;

  /// No description provided for @noSeEncontraronFilasValidasVerifica.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron filas válidas (verifica que exista la columna \"Nombre\").'**
  String get noSeEncontraronFilasValidasVerifica;

  /// No description provided for @noSeEncontraronNegociosActivos.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron negocios activos'**
  String get noSeEncontraronNegociosActivos;

  /// No description provided for @noSeEncontraronProductosConEse.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron productos con ese criterio.'**
  String get noSeEncontraronProductosConEse;

  /// No description provided for @noSeEncontraronProductosConLos.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron productos con los filtros aplicados'**
  String get noSeEncontraronProductosConLos;

  /// No description provided for @noSeEncontraronProductosDisponibles.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron productos disponibles'**
  String get noSeEncontraronProductosDisponibles;

  /// No description provided for @noSeEncontraronRegistrosDeSesiones.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron registros de sesiones con estos filtros.'**
  String get noSeEncontraronRegistrosDeSesiones;

  /// No description provided for @noSeEncontraronVentas.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron ventas'**
  String get noSeEncontraronVentas;

  /// No description provided for @noSeEncontraronVentasParaEste.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron ventas para este filtro'**
  String get noSeEncontraronVentasParaEste;

  /// No description provided for @noSeEncontroStockGeolocalizadoEn.
  ///
  /// In es, this message translates to:
  /// **'No se encontró stock geolocalizado en ese radio.'**
  String get noSeEncontroStockGeolocalizadoEn;

  /// No description provided for @noSePudieronCargarLasSesiones.
  ///
  /// In es, this message translates to:
  /// **'No se pudieron cargar las sesiones.'**
  String get noSePudieronCargarLasSesiones;

  /// No description provided for @noSePudieronCargarLosPermisos.
  ///
  /// In es, this message translates to:
  /// **'No se pudieron cargar los permisos de empleados'**
  String get noSePudieronCargarLosPermisos;

  /// No description provided for @noSePudieronEvaluarLasReglas.
  ///
  /// In es, this message translates to:
  /// **'No se pudieron evaluar las reglas.'**
  String get noSePudieronEvaluarLasReglas;

  /// No description provided for @noSePudieronGuardarLasEtapas.
  ///
  /// In es, this message translates to:
  /// **'No se pudieron guardar las etapas.'**
  String get noSePudieronGuardarLasEtapas;

  /// No description provided for @noSePudieronGuardarLosOverrides.
  ///
  /// In es, this message translates to:
  /// **'No se pudieron guardar los overrides de sede.'**
  String get noSePudieronGuardarLosOverrides;

  /// No description provided for @noSePudieronGuardarLosPermisos.
  ///
  /// In es, this message translates to:
  /// **'No se pudieron guardar los permisos'**
  String get noSePudieronGuardarLosPermisos;

  /// No description provided for @noSePudieronSincronizarLosRangos.
  ///
  /// In es, this message translates to:
  /// **'No se pudieron sincronizar los rangos de Factus.'**
  String get noSePudieronSincronizarLosRangos;

  /// No description provided for @noSePudoActualizarElEstado.
  ///
  /// In es, this message translates to:
  /// **'No se pudo actualizar el estado.'**
  String get noSePudoActualizarElEstado;

  /// No description provided for @noSePudoActualizarLaContrasena.
  ///
  /// In es, this message translates to:
  /// **'No se pudo actualizar la contraseña.'**
  String get noSePudoActualizarLaContrasena;

  /// No description provided for @noSePudoActualizarVisibilidad.
  ///
  /// In es, this message translates to:
  /// **'No se pudo actualizar visibilidad.'**
  String get noSePudoActualizarVisibilidad;

  /// No description provided for @noSePudoCancelar.
  ///
  /// In es, this message translates to:
  /// **'No se pudo cancelar.'**
  String get noSePudoCancelar;

  /// No description provided for @noSePudoCargarElResumen.
  ///
  /// In es, this message translates to:
  /// **'No se pudo cargar el resumen contable.'**
  String get noSePudoCargarElResumen;

  /// No description provided for @noSePudoCargarLaConfiguracion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo cargar la configuración operativa.'**
  String get noSePudoCargarLaConfiguracion;

  /// No description provided for @noSePudoCargarLaInformacion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo cargar la información del sistema'**
  String get noSePudoCargarLaInformacion;

  /// No description provided for @noSePudoCerrarEsaSesion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo cerrar esa sesión.'**
  String get noSePudoCerrarEsaSesion;

  /// No description provided for @noSePudoCompletarElAcceso.
  ///
  /// In es, this message translates to:
  /// **'No se pudo completar el acceso'**
  String get noSePudoCompletarElAcceso;

  /// No description provided for @noSePudoConsultarStockCercano.
  ///
  /// In es, this message translates to:
  /// **'No se pudo consultar stock cercano.'**
  String get noSePudoConsultarStockCercano;

  /// No description provided for @noSePudoConvertirEnVenta.
  ///
  /// In es, this message translates to:
  /// **'No se pudo convertir en venta.'**
  String get noSePudoConvertirEnVenta;

  /// No description provided for @noSePudoCrearElCombo.
  ///
  /// In es, this message translates to:
  /// **'No se pudo crear el combo.'**
  String get noSePudoCrearElCombo;

  /// No description provided for @noSePudoCrearElCupon.
  ///
  /// In es, this message translates to:
  /// **'No se pudo crear el cupón.'**
  String get noSePudoCrearElCupon;

  /// No description provided for @noSePudoDescargarElXml.
  ///
  /// In es, this message translates to:
  /// **'No se pudo descargar el XML DIAN.'**
  String get noSePudoDescargarElXml;

  /// No description provided for @noSePudoEjecutarElReporte.
  ///
  /// In es, this message translates to:
  /// **'No se pudo ejecutar el reporte BI.'**
  String get noSePudoEjecutarElReporte;

  /// No description provided for @noSePudoEliminarLaPlantilla.
  ///
  /// In es, this message translates to:
  /// **'No se pudo eliminar la plantilla'**
  String get noSePudoEliminarLaPlantilla;

  /// No description provided for @noSePudoEliminar.
  ///
  /// In es, this message translates to:
  /// **'No se pudo eliminar.'**
  String get noSePudoEliminar;

  /// No description provided for @noSePudoEmitirLaFactura.
  ///
  /// In es, this message translates to:
  /// **'No se pudo emitir la factura electrónica.'**
  String get noSePudoEmitirLaFactura;

  /// No description provided for @noSePudoEnlazarLaSesion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo enlazar la sesión'**
  String get noSePudoEnlazarLaSesion;

  /// No description provided for @noSePudoEnviarElCierre.
  ///
  /// In es, this message translates to:
  /// **'No se pudo enviar el cierre diario.'**
  String get noSePudoEnviarElCierre;

  /// No description provided for @noSePudoEnviarElCodigo.
  ///
  /// In es, this message translates to:
  /// **'No se pudo enviar el código.'**
  String get noSePudoEnviarElCodigo;

  /// No description provided for @noSePudoGenerarElArchivo.
  ///
  /// In es, this message translates to:
  /// **'No se pudo generar el archivo CSV.'**
  String get noSePudoGenerarElArchivo;

  /// No description provided for @noSePudoGenerarElLibro.
  ///
  /// In es, this message translates to:
  /// **'No se pudo generar el libro Excel.'**
  String get noSePudoGenerarElLibro;

  /// No description provided for @noSePudoGenerarElLink.
  ///
  /// In es, this message translates to:
  /// **'No se pudo generar el link de pago.'**
  String get noSePudoGenerarElLink;

  /// No description provided for @noSePudoGuardarElDocumento.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar el documento.'**
  String get noSePudoGuardarElDocumento;

  /// No description provided for @noSePudoGuardarElPin.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar el PIN.'**
  String get noSePudoGuardarElPin;

  /// No description provided for @noSePudoGuardarElReporte.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar el reporte.'**
  String get noSePudoGuardarElReporte;

  /// No description provided for @noSePudoGuardarLaEtiqueta.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar la etiqueta.'**
  String get noSePudoGuardarLaEtiqueta;

  /// No description provided for @noSePudoGuardarLaPersonalizacion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar la personalización'**
  String get noSePudoGuardarLaPersonalizacion;

  /// No description provided for @noSePudoGuardarLaPlantilla.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar la plantilla'**
  String get noSePudoGuardarLaPlantilla;

  /// No description provided for @noSePudoGuardarLaUbicacion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar la ubicación de la sede.'**
  String get noSePudoGuardarLaUbicacion;

  /// No description provided for @noSePudoGuardarLaUbicacion2.
  ///
  /// In es, this message translates to:
  /// **'No se pudo guardar la ubicación en la sede.'**
  String get noSePudoGuardarLaUbicacion2;

  /// No description provided for @noSePudoIniciarElPago.
  ///
  /// In es, this message translates to:
  /// **'No se pudo iniciar el pago en línea.'**
  String get noSePudoIniciarElPago;

  /// No description provided for @noSePudoLeerElArchivo.
  ///
  /// In es, this message translates to:
  /// **'No se pudo leer el archivo Excel. Verifica que sea .xlsx, .xls o .csv.'**
  String get noSePudoLeerElArchivo;

  /// No description provided for @noSePudoObtenerLaUbicacion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo obtener la ubicación.'**
  String get noSePudoObtenerLaUbicacion;

  /// No description provided for @noSePudoRegistrarElWebhook.
  ///
  /// In es, this message translates to:
  /// **'No se pudo registrar el webhook.'**
  String get noSePudoRegistrarElWebhook;

  /// No description provided for @noSePudoRestablecerElMenu.
  ///
  /// In es, this message translates to:
  /// **'No se pudo restablecer el menú.'**
  String get noSePudoRestablecerElMenu;

  /// No description provided for @noSePudoSincronizarLaApariencia.
  ///
  /// In es, this message translates to:
  /// **'No se pudo sincronizar la apariencia'**
  String get noSePudoSincronizarLaApariencia;

  /// No description provided for @noSePudoSubirElLogo.
  ///
  /// In es, this message translates to:
  /// **'No se pudo subir el logo.'**
  String get noSePudoSubirElLogo;

  /// No description provided for @noSePudoSubirLaImagen.
  ///
  /// In es, this message translates to:
  /// **'No se pudo subir la imagen.'**
  String get noSePudoSubirLaImagen;

  /// No description provided for @noSePudoValidarLaConexion.
  ///
  /// In es, this message translates to:
  /// **'No se pudo validar la conexión fiscal.'**
  String get noSePudoValidarLaConexion;

  /// No description provided for @noTienesAccesoAEsaSede.
  ///
  /// In es, this message translates to:
  /// **'No tienes acceso a esa sede o el enlace no existe.'**
  String get noTienesAccesoAEsaSede;

  /// No description provided for @noTienesOrdenesOCotizacionesActivas.
  ///
  /// In es, this message translates to:
  /// **'No tienes órdenes o cotizaciones activas.'**
  String get noTienesOrdenesOCotizacionesActivas;

  /// No description provided for @nombre.
  ///
  /// In es, this message translates to:
  /// **'Nombre'**
  String get nombre;

  /// No description provided for @nombreEjBotWhatsappN8n.
  ///
  /// In es, this message translates to:
  /// **'Nombre (ej. Bot WhatsApp n8n)'**
  String get nombreEjBotWhatsappN8n;

  /// No description provided for @nombre2.
  ///
  /// In es, this message translates to:
  /// **'Nombre *'**
  String get nombre2;

  /// No description provided for @nombreCliente.
  ///
  /// In es, this message translates to:
  /// **'Nombre cliente *'**
  String get nombreCliente;

  /// No description provided for @nombreComercial.
  ///
  /// In es, this message translates to:
  /// **'Nombre comercial'**
  String get nombreComercial;

  /// No description provided for @nombreCompleto.
  ///
  /// In es, this message translates to:
  /// **'Nombre Completo'**
  String get nombreCompleto;

  /// No description provided for @nombreDeLaEmpresa.
  ///
  /// In es, this message translates to:
  /// **'Nombre de la Empresa'**
  String get nombreDeLaEmpresa;

  /// No description provided for @nombreDeLaPlantilla.
  ///
  /// In es, this message translates to:
  /// **'Nombre de la plantilla *'**
  String get nombreDeLaPlantilla;

  /// No description provided for @nombreDelComboEjKitCambio.
  ///
  /// In es, this message translates to:
  /// **'Nombre del Combo (ej. Kit Cambio de Aceite)'**
  String get nombreDelComboEjKitCambio;

  /// No description provided for @nombreDelImpuesto.
  ///
  /// In es, this message translates to:
  /// **'Nombre del impuesto'**
  String get nombreDelImpuesto;

  /// No description provided for @nombreDelNegocio.
  ///
  /// In es, this message translates to:
  /// **'Nombre del negocio'**
  String get nombreDelNegocio;

  /// No description provided for @nombreDelNegocio2.
  ///
  /// In es, this message translates to:
  /// **'Nombre del negocio *'**
  String get nombreDelNegocio2;

  /// No description provided for @nombreDelProducto.
  ///
  /// In es, this message translates to:
  /// **'Nombre del Producto'**
  String get nombreDelProducto;

  /// No description provided for @nombreDelVendedor.
  ///
  /// In es, this message translates to:
  /// **'Nombre del vendedor'**
  String get nombreDelVendedor;

  /// No description provided for @nombrePagador.
  ///
  /// In es, this message translates to:
  /// **'Nombre pagador'**
  String get nombrePagador;

  /// No description provided for @nombreRemitente.
  ///
  /// In es, this message translates to:
  /// **'Nombre remitente'**
  String get nombreRemitente;

  /// No description provided for @nombreTarifa.
  ///
  /// In es, this message translates to:
  /// **'Nombre tarifa'**
  String get nombreTarifa;

  /// No description provided for @nombreVisible.
  ///
  /// In es, this message translates to:
  /// **'Nombre visible'**
  String get nombreVisible;

  /// No description provided for @nombreVisibleDeLaPlataforma.
  ///
  /// In es, this message translates to:
  /// **'Nombre visible de la plataforma'**
  String get nombreVisibleDeLaPlataforma;

  /// No description provided for @nominaEmpleados.
  ///
  /// In es, this message translates to:
  /// **'Nómina / Empleados'**
  String get nominaEmpleados;

  /// No description provided for @normal.
  ///
  /// In es, this message translates to:
  /// **'Normal'**
  String get normal;

  /// No description provided for @notaCredito.
  ///
  /// In es, this message translates to:
  /// **'Nota Crédito'**
  String get notaCredito;

  /// No description provided for @notaCreditoVarEmitidaVar.
  ///
  /// In es, this message translates to:
  /// **'Nota Crédito {v0} emitida ({v1}).'**
  String notaCreditoVarEmitidaVar(String v0, String v1);

  /// No description provided for @notaDebito.
  ///
  /// In es, this message translates to:
  /// **'Nota Débito'**
  String get notaDebito;

  /// No description provided for @notas.
  ///
  /// In es, this message translates to:
  /// **'Notas'**
  String get notas;

  /// No description provided for @notasOpcional.
  ///
  /// In es, this message translates to:
  /// **'Notas (Opcional)'**
  String get notasOpcional;

  /// No description provided for @notasDiagnosticoDetalle.
  ///
  /// In es, this message translates to:
  /// **'Notas / Diagnóstico / Detalle'**
  String get notasDiagnosticoDetalle;

  /// No description provided for @notasCreditoEmitidas.
  ///
  /// In es, this message translates to:
  /// **'notas crédito emitidas'**
  String get notasCreditoEmitidas;

  /// No description provided for @notasYConfirmacion.
  ///
  /// In es, this message translates to:
  /// **'Notas y confirmación'**
  String get notasYConfirmacion;

  /// No description provided for @notificacionesYAlertas.
  ///
  /// In es, this message translates to:
  /// **'Notificaciones y alertas'**
  String get notificacionesYAlertas;

  /// No description provided for @notificarAlAprobarsePagosOnlineWompi.
  ///
  /// In es, this message translates to:
  /// **'Notificar al aprobarse pagos online (Wompi / MP / Stripe / QR)'**
  String get notificarAlAprobarsePagosOnlineWompi;

  /// No description provided for @nuevaCategoria.
  ///
  /// In es, this message translates to:
  /// **'Nueva Categoría'**
  String get nuevaCategoria;

  /// No description provided for @nuevaClavePersonal.
  ///
  /// In es, this message translates to:
  /// **'nueva clave personal.'**
  String get nuevaClavePersonal;

  /// No description provided for @nuevaContrasena.
  ///
  /// In es, this message translates to:
  /// **'Nueva contraseña'**
  String get nuevaContrasena;

  /// No description provided for @nuevaContrasenaOpcional.
  ///
  /// In es, this message translates to:
  /// **'Nueva contraseña (opcional)'**
  String get nuevaContrasenaOpcional;

  /// No description provided for @nuevaContrasenaPersonal.
  ///
  /// In es, this message translates to:
  /// **'Nueva contraseña personal'**
  String get nuevaContrasenaPersonal;

  /// No description provided for @nuevaContrasenaSegura.
  ///
  /// In es, this message translates to:
  /// **'Nueva Contraseña Segura'**
  String get nuevaContrasenaSegura;

  /// No description provided for @nuevaContrasenaTemporalOpcional.
  ///
  /// In es, this message translates to:
  /// **'Nueva contraseña temporal (opcional)'**
  String get nuevaContrasenaTemporalOpcional;

  /// No description provided for @nuevaEtapa.
  ///
  /// In es, this message translates to:
  /// **'Nueva Etapa'**
  String get nuevaEtapa;

  /// No description provided for @nuevaLista.
  ///
  /// In es, this message translates to:
  /// **'Nueva Lista'**
  String get nuevaLista;

  /// No description provided for @nuevaMarca.
  ///
  /// In es, this message translates to:
  /// **'Nueva Marca'**
  String get nuevaMarca;

  /// No description provided for @nuevaResolucionRango.
  ///
  /// In es, this message translates to:
  /// **'Nueva Resolución / Rango'**
  String get nuevaResolucionRango;

  /// No description provided for @nuevaSucursal.
  ///
  /// In es, this message translates to:
  /// **'Nueva sucursal'**
  String get nuevaSucursal;

  /// No description provided for @nuevaSucursalOBodega.
  ///
  /// In es, this message translates to:
  /// **'Nueva sucursal o bodega'**
  String get nuevaSucursalOBodega;

  /// No description provided for @nuevoCampo.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Campo'**
  String get nuevoCampo;

  /// No description provided for @nuevoCliente.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Cliente'**
  String get nuevoCliente;

  /// No description provided for @nuevoCorreo.
  ///
  /// In es, this message translates to:
  /// **'Nuevo correo'**
  String get nuevoCorreo;

  /// No description provided for @nuevoCosto.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Costo (\$)'**
  String get nuevoCosto;

  /// No description provided for @nuevoDocumento.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Documento'**
  String get nuevoDocumento;

  /// No description provided for @nuevoDocumentoComercial.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Documento Comercial'**
  String get nuevoDocumentoComercial;

  /// No description provided for @nuevoDueno.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Dueño'**
  String get nuevoDueno;

  /// No description provided for @nuevoDuenoRegistradoConContrasenaTemporal.
  ///
  /// In es, this message translates to:
  /// **'Nuevo dueño registrado con contraseña temporal genérica'**
  String get nuevoDuenoRegistradoConContrasenaTemporal;

  /// No description provided for @nuevoEncargado.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Encargado'**
  String get nuevoEncargado;

  /// No description provided for @nuevoLinkQrDePago.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Link / QR de Pago'**
  String get nuevoLinkQrDePago;

  /// No description provided for @nuevoNegocio.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Negocio'**
  String get nuevoNegocio;

  /// No description provided for @nuevoPVenta.
  ///
  /// In es, this message translates to:
  /// **'Nuevo P. Venta (\$)'**
  String get nuevoPVenta;

  /// No description provided for @nuevoPin48Digitos.
  ///
  /// In es, this message translates to:
  /// **'Nuevo PIN (4-8 dígitos)'**
  String get nuevoPin48Digitos;

  /// No description provided for @nuevoPinOpcional.
  ///
  /// In es, this message translates to:
  /// **'Nuevo PIN (opcional)'**
  String get nuevoPinOpcional;

  /// No description provided for @nuevoProducto.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Producto'**
  String get nuevoProducto;

  /// No description provided for @nuevoProveedor.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Proveedor'**
  String get nuevoProveedor;

  /// No description provided for @numeracionAtomicaSinSaltosNiDuplicados.
  ///
  /// In es, this message translates to:
  /// **'Numeración atómica sin saltos ni duplicados bajo concurrencia (`SELECT ... FOR UPDATE`).'**
  String get numeracionAtomicaSinSaltosNiDuplicados;

  /// No description provided for @numero.
  ///
  /// In es, this message translates to:
  /// **'Número'**
  String get numero;

  /// No description provided for @numeroTipo.
  ///
  /// In es, this message translates to:
  /// **'Número / Tipo'**
  String get numeroTipo;

  /// No description provided for @oPegaUrlDirectaDeUna.
  ///
  /// In es, this message translates to:
  /// **'O pega URL directa de una fotografía (opcional)...'**
  String get oPegaUrlDirectaDeUna;

  /// No description provided for @oPegaUrlDirectaDelLogo.
  ///
  /// In es, this message translates to:
  /// **'O pega URL directa del logo...'**
  String get oPegaUrlDirectaDelLogo;

  /// No description provided for @obligatorio.
  ///
  /// In es, this message translates to:
  /// **'Obligatorio'**
  String get obligatorio;

  /// No description provided for @ocultarAvisoTemporalmente.
  ///
  /// In es, this message translates to:
  /// **'Ocultar aviso temporalmente'**
  String get ocultarAvisoTemporalmente;

  /// No description provided for @ocultarBotonFlotante.
  ///
  /// In es, this message translates to:
  /// **'Ocultar botón flotante'**
  String get ocultarBotonFlotante;

  /// No description provided for @ocultarCopilotoIa.
  ///
  /// In es, this message translates to:
  /// **'Ocultar Copiloto IA'**
  String get ocultarCopilotoIa;

  /// No description provided for @ocultarCostosDeCompraYMargenes.
  ///
  /// In es, this message translates to:
  /// **'Ocultar costos de compra y márgenes a empleados'**
  String get ocultarCostosDeCompraYMargenes;

  /// No description provided for @ocurrioUnInconvenienteVisual.
  ///
  /// In es, this message translates to:
  /// **'Ocurrió un inconveniente visual'**
  String get ocurrioUnInconvenienteVisual;

  /// No description provided for @offlineListo.
  ///
  /// In es, this message translates to:
  /// **'Offline listo'**
  String get offlineListo;

  /// No description provided for @offlineFirst.
  ///
  /// In es, this message translates to:
  /// **'Offline-First'**
  String get offlineFirst;

  /// No description provided for @olvidar.
  ///
  /// In es, this message translates to:
  /// **'Olvidar'**
  String get olvidar;

  /// No description provided for @operaVentasInventarioClientesGastosCreditos.
  ///
  /// In es, this message translates to:
  /// **'Opera ventas, inventario, clientes, gastos, créditos y dashboard.'**
  String get operaVentasInventarioClientesGastosCreditos;

  /// No description provided for @operacion.
  ///
  /// In es, this message translates to:
  /// **'Operación'**
  String get operacion;

  /// No description provided for @operacionComercialYAnalitica.
  ///
  /// In es, this message translates to:
  /// **'Operación comercial y analítica'**
  String get operacionComercialYAnalitica;

  /// No description provided for @operacionCompletada.
  ///
  /// In es, this message translates to:
  /// **'Operación completada.'**
  String get operacionCompletada;

  /// No description provided for @operacionGlobalYEntorno.
  ///
  /// In es, this message translates to:
  /// **'Operación global y entorno'**
  String get operacionGlobalYEntorno;

  /// No description provided for @operandoConCatalogoLocalEnCache.
  ///
  /// In es, this message translates to:
  /// **'Operando con catálogo local en caché. Puedes seguir vendiendo con normalidad.'**
  String get operandoConCatalogoLocalEnCache;

  /// No description provided for @ordenActual.
  ///
  /// In es, this message translates to:
  /// **'Orden Actual'**
  String get ordenActual;

  /// No description provided for @ordenDeServicio.
  ///
  /// In es, this message translates to:
  /// **'Orden de Servicio'**
  String get ordenDeServicio;

  /// No description provided for @ordenes.
  ///
  /// In es, this message translates to:
  /// **'Órdenes'**
  String get ordenes;

  /// No description provided for @origenIpDispositivo.
  ///
  /// In es, this message translates to:
  /// **'Origen (IP / Dispositivo)'**
  String get origenIpDispositivo;

  /// No description provided for @oscuro.
  ///
  /// In es, this message translates to:
  /// **'Oscuro'**
  String get oscuro;

  /// No description provided for @otrosGastos.
  ///
  /// In es, this message translates to:
  /// **'Otros Gastos'**
  String get otrosGastos;

  /// No description provided for @overridesPorSede.
  ///
  /// In es, this message translates to:
  /// **'Overrides por Sede'**
  String get overridesPorSede;

  /// No description provided for @pagado.
  ///
  /// In es, this message translates to:
  /// **'Pagado'**
  String get pagado;

  /// No description provided for @pagado2.
  ///
  /// In es, this message translates to:
  /// **'PAGADO'**
  String get pagado2;

  /// No description provided for @pagadoOriginal.
  ///
  /// In es, this message translates to:
  /// **'PAGADO / ORIGINAL'**
  String get pagadoOriginal;

  /// No description provided for @pagadoVar.
  ///
  /// In es, this message translates to:
  /// **'Pagado: \${v0}'**
  String pagadoVar(String v0);

  /// No description provided for @pagarAhoraCon.
  ///
  /// In es, this message translates to:
  /// **'Pagar ahora con'**
  String get pagarAhoraCon;

  /// No description provided for @pagarEnLineaWompiPseNequi.
  ///
  /// In es, this message translates to:
  /// **'Pagar en línea (Wompi / PSE / Nequi / Tarjeta)'**
  String get pagarEnLineaWompiPseNequi;

  /// No description provided for @pagarEnLineaAhoraWompiPse.
  ///
  /// In es, this message translates to:
  /// **'Pagar en Línea Ahora (Wompi / PSE / Nequi)'**
  String get pagarEnLineaAhoraWompiPse;

  /// No description provided for @pagarOnline.
  ///
  /// In es, this message translates to:
  /// **'Pagar Online'**
  String get pagarOnline;

  /// No description provided for @pagina.
  ///
  /// In es, this message translates to:
  /// **'Página'**
  String get pagina;

  /// No description provided for @paginaAnterior.
  ///
  /// In es, this message translates to:
  /// **'Página anterior'**
  String get paginaAnterior;

  /// No description provided for @paginaSiguiente.
  ///
  /// In es, this message translates to:
  /// **'Página siguiente'**
  String get paginaSiguiente;

  /// No description provided for @pago.
  ///
  /// In es, this message translates to:
  /// **'Pago'**
  String get pago;

  /// No description provided for @pagoAProveedorCreaCompraAutomatica.
  ///
  /// In es, this message translates to:
  /// **'Pago a proveedor (crea Compra automática)'**
  String get pagoAProveedorCreaCompraAutomatica;

  /// No description provided for @pagoConfirmadoCompraVarRegistradaAutomaticamente.
  ///
  /// In es, this message translates to:
  /// **'Pago confirmado · Compra {v0} registrada automáticamente.'**
  String pagoConfirmadoCompraVarRegistradaAutomaticamente(String v0);

  /// No description provided for @pagoConfirmadoVentaVarRegistradaAutomaticamente.
  ///
  /// In es, this message translates to:
  /// **'Pago confirmado · Venta {v0} registrada automáticamente.'**
  String pagoConfirmadoVentaVarRegistradaAutomaticamente(String v0);

  /// No description provided for @pagoConfirmadoYConciliado.
  ///
  /// In es, this message translates to:
  /// **'Pago confirmado y conciliado.'**
  String get pagoConfirmadoYConciliado;

  /// No description provided for @pagosEnLineaYPasarelasOmnicanales.
  ///
  /// In es, this message translates to:
  /// **'Pagos en Línea y Pasarelas Omnicanales'**
  String get pagosEnLineaYPasarelasOmnicanales;

  /// No description provided for @pagosOnlineYLinksQr.
  ///
  /// In es, this message translates to:
  /// **'Pagos Online y Links QR'**
  String get pagosOnlineYLinksQr;

  /// No description provided for @pagosYComercio.
  ///
  /// In es, this message translates to:
  /// **'Pagos y Comercio'**
  String get pagosYComercio;

  /// No description provided for @pagosYDian.
  ///
  /// In es, this message translates to:
  /// **'Pagos y DIAN'**
  String get pagosYDian;

  /// No description provided for @pagosYPasarelas.
  ///
  /// In es, this message translates to:
  /// **'Pagos y Pasarelas'**
  String get pagosYPasarelas;

  /// No description provided for @paisBase.
  ///
  /// In es, this message translates to:
  /// **'País base'**
  String get paisBase;

  /// No description provided for @paisEImpuestos.
  ///
  /// In es, this message translates to:
  /// **'País e Impuestos'**
  String get paisEImpuestos;

  /// No description provided for @paisMonedaEImpuestos.
  ///
  /// In es, this message translates to:
  /// **'País, Moneda e Impuestos'**
  String get paisMonedaEImpuestos;

  /// No description provided for @paletaCompletaDelSistemaContrasteY.
  ///
  /// In es, this message translates to:
  /// **'Paleta completa del sistema, contraste y tamaño de letra'**
  String get paletaCompletaDelSistemaContrasteY;

  /// No description provided for @paletasDeSistemaPredefinidas.
  ///
  /// In es, this message translates to:
  /// **'Paletas de sistema predefinidas'**
  String get paletasDeSistemaPredefinidas;

  /// No description provided for @paletasDelSistema.
  ///
  /// In es, this message translates to:
  /// **'Paletas del Sistema'**
  String get paletasDelSistema;

  /// No description provided for @panelConColorCorporativo.
  ///
  /// In es, this message translates to:
  /// **'Panel con color corporativo'**
  String get panelConColorCorporativo;

  /// No description provided for @panelPrincipalConMetricasFinancierasGraficos.
  ///
  /// In es, this message translates to:
  /// **'Panel principal con métricas financieras, gráficos y alertas'**
  String get panelPrincipalConMetricasFinancierasGraficos;

  /// No description provided for @paraContinuarRegistrandoVentasAnteInterrupciones.
  ///
  /// In es, this message translates to:
  /// **'para continuar registrando ventas ante interrupciones temporales de internet en el local del cliente.'**
  String get paraContinuarRegistrandoVentasAnteInterrupciones;

  /// No description provided for @paraQueEsteDuenoVeaAl.
  ///
  /// In es, this message translates to:
  /// **'Para que este dueño vea al Copiloto IA debe tener el módulo'**
  String get paraQueEsteDuenoVeaAl;

  /// No description provided for @paraTenerTuEnlace.
  ///
  /// In es, this message translates to:
  /// **'para tener tu enlace'**
  String get paraTenerTuEnlace;

  /// No description provided for @parametrizacion.
  ///
  /// In es, this message translates to:
  /// **'Parametrización'**
  String get parametrizacion;

  /// No description provided for @parametrizacionGuardadaYAplicadaEnTodo.
  ///
  /// In es, this message translates to:
  /// **'Parametrización guardada y aplicada en todo el sistema.'**
  String get parametrizacionGuardadaYAplicadaEnTodo;

  /// No description provided for @parametrizacionOperativa.
  ///
  /// In es, this message translates to:
  /// **'Parametrización Operativa'**
  String get parametrizacionOperativa;

  /// No description provided for @parametrizacionOperativaDelSistema.
  ///
  /// In es, this message translates to:
  /// **'Parametrización Operativa del Sistema'**
  String get parametrizacionOperativaDelSistema;

  /// No description provided for @participacion2.
  ///
  /// In es, this message translates to:
  /// **'Participación'**
  String get participacion2;

  /// No description provided for @pasarela.
  ///
  /// In es, this message translates to:
  /// **'Pasarela'**
  String get pasarela;

  /// No description provided for @pasarelaVarGuardadaConCredencialesCifradas.
  ///
  /// In es, this message translates to:
  /// **'Pasarela {v0} guardada con credenciales cifradas.'**
  String pasarelaVarGuardadaConCredencialesCifradas(String v0);

  /// No description provided for @pasarelaMetodo.
  ///
  /// In es, this message translates to:
  /// **'Pasarela / Método'**
  String get pasarelaMetodo;

  /// No description provided for @pasarelaEliminada.
  ///
  /// In es, this message translates to:
  /// **'Pasarela eliminada'**
  String get pasarelaEliminada;

  /// No description provided for @pasarelaOmnicanal.
  ///
  /// In es, this message translates to:
  /// **'Pasarela omnicanal'**
  String get pasarelaOmnicanal;

  /// No description provided for @pasarelas.
  ///
  /// In es, this message translates to:
  /// **'Pasarelas'**
  String get pasarelas;

  /// No description provided for @pasarelasActivas.
  ///
  /// In es, this message translates to:
  /// **'Pasarelas Activas'**
  String get pasarelasActivas;

  /// No description provided for @pasarelasOmnicanalesYLinks.
  ///
  /// In es, this message translates to:
  /// **'Pasarelas Omnicanales y Links'**
  String get pasarelasOmnicanalesYLinks;

  /// No description provided for @pasarelasYLinksDePagoOnline.
  ///
  /// In es, this message translates to:
  /// **'Pasarelas y Links de Pago Online'**
  String get pasarelasYLinksDePagoOnline;

  /// No description provided for @pasarelasYPagosOnline.
  ///
  /// In es, this message translates to:
  /// **'Pasarelas y Pagos Online'**
  String get pasarelasYPagosOnline;

  /// No description provided for @pasosDelProceso.
  ///
  /// In es, this message translates to:
  /// **'Pasos del proceso'**
  String get pasosDelProceso;

  /// No description provided for @pcWindows.
  ///
  /// In es, this message translates to:
  /// **'PC Windows'**
  String get pcWindows;

  /// No description provided for @pcWindows2.
  ///
  /// In es, this message translates to:
  /// **'PC WINDOWS'**
  String get pcWindows2;

  /// No description provided for @pdfNoDisponible.
  ///
  /// In es, this message translates to:
  /// **'PDF no disponible.'**
  String get pdfNoDisponible;

  /// No description provided for @pedido.
  ///
  /// In es, this message translates to:
  /// **'Pedido'**
  String get pedido;

  /// No description provided for @pedidoVar.
  ///
  /// In es, this message translates to:
  /// **'Pedido ({v0})'**
  String pedidoVar(String v0);

  /// No description provided for @pedirPorWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Pedir por WhatsApp'**
  String get pedirPorWhatsapp;

  /// No description provided for @pegaAquiTuNuevaGroqApi.
  ///
  /// In es, this message translates to:
  /// **'Pega aquí tu nueva GROQ API Key (ej. gsk_...)'**
  String get pegaAquiTuNuevaGroqApi;

  /// No description provided for @penSolesPeruanos.
  ///
  /// In es, this message translates to:
  /// **'PEN — Soles Peruanos'**
  String get penSolesPeruanos;

  /// No description provided for @pendiente.
  ///
  /// In es, this message translates to:
  /// **'Pendiente'**
  String get pendiente;

  /// No description provided for @pendienteApiKey.
  ///
  /// In es, this message translates to:
  /// **'Pendiente API Key'**
  String get pendienteApiKey;

  /// No description provided for @pendienteApiKey2.
  ///
  /// In es, this message translates to:
  /// **'PENDIENTE API KEY'**
  String get pendienteApiKey2;

  /// No description provided for @pendienteDeActivacion.
  ///
  /// In es, this message translates to:
  /// **'Pendiente de activación'**
  String get pendienteDeActivacion;

  /// No description provided for @pendienteParaProduccionVar.
  ///
  /// In es, this message translates to:
  /// **'Pendiente para producción: {v0}'**
  String pendienteParaProduccionVar(String v0);

  /// No description provided for @pendingBalance.
  ///
  /// In es, this message translates to:
  /// **'Pending Balance'**
  String get pendingBalance;

  /// No description provided for @perfilVarAplicado.
  ///
  /// In es, this message translates to:
  /// **'Perfil \"{v0}\" aplicado'**
  String perfilVarAplicado(String v0);

  /// No description provided for @perfilesRapidosYPlantillasDeRol.
  ///
  /// In es, this message translates to:
  /// **'Perfiles rápidos y plantillas de rol propias'**
  String get perfilesRapidosYPlantillasDeRol;

  /// No description provided for @perfilesRapidosYPlantillasPropias1.
  ///
  /// In es, this message translates to:
  /// **'Perfiles rápidos y plantillas propias (1 clic)'**
  String get perfilesRapidosYPlantillasPropias1;

  /// No description provided for @periodo.
  ///
  /// In es, this message translates to:
  /// **'Período'**
  String get periodo;

  /// No description provided for @periodoDeGraciaActivoVarDias.
  ///
  /// In es, this message translates to:
  /// **'Período de gracia activo ({v0} días restantes) para renovar {v1}.'**
  String periodoDeGraciaActivoVarDias(String v0, String v1);

  /// No description provided for @periodo2.
  ///
  /// In es, this message translates to:
  /// **'Período:'**
  String get periodo2;

  /// No description provided for @periodo3.
  ///
  /// In es, this message translates to:
  /// **'Periodo...'**
  String get periodo3;

  /// No description provided for @permisos2.
  ///
  /// In es, this message translates to:
  /// **'Permisos'**
  String get permisos2;

  /// No description provided for @permisosEditar.
  ///
  /// In es, this message translates to:
  /// **'Permisos / Editar'**
  String get permisosEditar;

  /// No description provided for @permisosActualizadosSoloParaVar.
  ///
  /// In es, this message translates to:
  /// **'Permisos actualizados solo para {v0}.'**
  String permisosActualizadosSoloParaVar(String v0);

  /// No description provided for @permisosDeMisEmpleadosEditable.
  ///
  /// In es, this message translates to:
  /// **'Permisos de mis Empleados (Editable)'**
  String get permisosDeMisEmpleadosEditable;

  /// No description provided for @permisosParaEmpleados.
  ///
  /// In es, this message translates to:
  /// **'Permisos para empleados'**
  String get permisosParaEmpleados;

  /// No description provided for @permisosParametrizados.
  ///
  /// In es, this message translates to:
  /// **'Permisos parametrizados'**
  String get permisosParametrizados;

  /// No description provided for @permiteAnotarReferenciasDeDespachoVehiculo.
  ///
  /// In es, this message translates to:
  /// **'Permite anotar referencias de despacho, vehículo o garantías en la factura.'**
  String get permiteAnotarReferenciasDeDespachoVehiculo;

  /// No description provided for @permitirPagarOnlineWompiQr.
  ///
  /// In es, this message translates to:
  /// **'Permitir pagar online (Wompi/QR)'**
  String get permitirPagarOnlineWompiQr;

  /// No description provided for @permitirSuperarElTopeDeDescuento.
  ///
  /// In es, this message translates to:
  /// **'Permitir superar el tope de descuento en POS con PIN de supervisor'**
  String get permitirSuperarElTopeDeDescuento;

  /// No description provided for @permitirTodo.
  ///
  /// In es, this message translates to:
  /// **'Permitir todo'**
  String get permitirTodo;

  /// No description provided for @permitirVentasConStockNegativo.
  ///
  /// In es, this message translates to:
  /// **'Permitir ventas con stock negativo'**
  String get permitirVentasConStockNegativo;

  /// No description provided for @personaDeContacto.
  ///
  /// In es, this message translates to:
  /// **'Persona de Contacto'**
  String get personaDeContacto;

  /// No description provided for @personalizaElTonoYTextoDe.
  ///
  /// In es, this message translates to:
  /// **'Personaliza el tono y texto de tus mensajes enviados por WhatsApp y la firma de los correos de tu marca.'**
  String get personalizaElTonoYTextoDe;

  /// No description provided for @personalizaLaDistribucionEstiloFondoY.
  ///
  /// In es, this message translates to:
  /// **'Personaliza la distribución, estilo, fondo y textos del Login que verán tus empleados y socios en tu portal.'**
  String get personalizaLaDistribucionEstiloFondoY;

  /// No description provided for @personalizaLaIdentidadVisualHabilitaBloquea.
  ///
  /// In es, this message translates to:
  /// **'Personaliza la identidad visual, habilita/bloquea módulos y define la matriz granular de permisos'**
  String get personalizaLaIdentidadVisualHabilitaBloquea;

  /// No description provided for @personalizaLosPasosDeSeguimientoVisual.
  ///
  /// In es, this message translates to:
  /// **'Personaliza los pasos de seguimiento visual que ven tus usuarios en Compras a Proveedores y Devoluciones.'**
  String get personalizaLosPasosDeSeguimientoVisual;

  /// No description provided for @personalizaTuExperienciaDeLecturaY.
  ///
  /// In es, this message translates to:
  /// **'Personaliza tu experiencia de lectura y tema sin modificar el logo ni la identidad corporativa de'**
  String get personalizaTuExperienciaDeLecturaY;

  /// No description provided for @personalizacion.
  ///
  /// In es, this message translates to:
  /// **'Personalización'**
  String get personalizacion;

  /// No description provided for @personalizacionDeFormulariosExistentes.
  ///
  /// In es, this message translates to:
  /// **'Personalización de Formularios Existentes'**
  String get personalizacionDeFormulariosExistentes;

  /// No description provided for @personalizacionExclusivaDeSede.
  ///
  /// In es, this message translates to:
  /// **'Personalización Exclusiva de Sede:'**
  String get personalizacionExclusivaDeSede;

  /// No description provided for @personalizacionVisual.
  ///
  /// In es, this message translates to:
  /// **'Personalización Visual'**
  String get personalizacionVisual;

  /// No description provided for @personalizarColumnasVisibles.
  ///
  /// In es, this message translates to:
  /// **'Personalizar columnas visibles'**
  String get personalizarColumnasVisibles;

  /// No description provided for @personalizarEtapas.
  ///
  /// In es, this message translates to:
  /// **'Personalizar Etapas'**
  String get personalizarEtapas;

  /// No description provided for @personalizarEtapasDelPipelineKanban.
  ///
  /// In es, this message translates to:
  /// **'Personalizar Etapas del Pipeline Kanban'**
  String get personalizarEtapasDelPipelineKanban;

  /// No description provided for @personalizarMiSistema.
  ///
  /// In es, this message translates to:
  /// **'Personalizar mi sistema'**
  String get personalizarMiSistema;

  /// No description provided for @pieDeFirmaParaCorreosElectronicos.
  ///
  /// In es, this message translates to:
  /// **'Pie de firma para correos electrónicos'**
  String get pieDeFirmaParaCorreosElectronicos;

  /// No description provided for @pieDePagina.
  ///
  /// In es, this message translates to:
  /// **'Pie de página'**
  String get pieDePagina;

  /// No description provided for @pin6Digitos.
  ///
  /// In es, this message translates to:
  /// **'PIN (6 dígitos)'**
  String get pin6Digitos;

  /// No description provided for @pinDe5Digitos.
  ///
  /// In es, this message translates to:
  /// **'PIN de 5 dígitos'**
  String get pinDe5Digitos;

  /// No description provided for @pinDeAprobacionGuardadoDeForma.
  ///
  /// In es, this message translates to:
  /// **'PIN de aprobación guardado de forma cifrada.'**
  String get pinDeAprobacionGuardadoDeForma;

  /// No description provided for @pinDeSupervisorInvalido.
  ///
  /// In es, this message translates to:
  /// **'PIN de supervisor inválido.'**
  String get pinDeSupervisorInvalido;

  /// No description provided for @pinDeSupervisorParaAutorizar.
  ///
  /// In es, this message translates to:
  /// **'PIN de supervisor para autorizar'**
  String get pinDeSupervisorParaAutorizar;

  /// No description provided for @pinDelSupervisorDueno.
  ///
  /// In es, this message translates to:
  /// **'PIN del Supervisor / Dueño'**
  String get pinDelSupervisorDueno;

  /// No description provided for @pinSupervisor48Digitos.
  ///
  /// In es, this message translates to:
  /// **'PIN Supervisor (4–8 dígitos)'**
  String get pinSupervisor48Digitos;

  /// No description provided for @pipelineKanbanDeCotizacionesOrdenesDe.
  ///
  /// In es, this message translates to:
  /// **'Pipeline Kanban de cotizaciones, órdenes de servicio, remisiones y garantías con conversión 1 clic a POS'**
  String get pipelineKanbanDeCotizacionesOrdenesDe;

  /// No description provided for @placaOrdenDeTrabajo.
  ///
  /// In es, this message translates to:
  /// **'Placa / Orden de trabajo'**
  String get placaOrdenDeTrabajo;

  /// No description provided for @placaVehiculo.
  ///
  /// In es, this message translates to:
  /// **'Placa vehículo'**
  String get placaVehiculo;

  /// No description provided for @planIaVar.
  ///
  /// In es, this message translates to:
  /// **'Plan IA: {v0}'**
  String planIaVar(String v0);

  /// No description provided for @planSaasGestionadoEnLaNube.
  ///
  /// In es, this message translates to:
  /// **'Plan SaaS gestionado en la nube con respaldos diarios y actualizaciones continuas.'**
  String get planSaasGestionadoEnLaNube;

  /// No description provided for @planesActivos.
  ///
  /// In es, this message translates to:
  /// **'planes activos'**
  String get planesActivos;

  /// No description provided for @planesSaas.
  ///
  /// In es, this message translates to:
  /// **'Planes SaaS'**
  String get planesSaas;

  /// No description provided for @planesSaasReutilizables.
  ///
  /// In es, this message translates to:
  /// **'Planes SaaS Reutilizables'**
  String get planesSaasReutilizables;

  /// No description provided for @planesYLicencias.
  ///
  /// In es, this message translates to:
  /// **'Planes y Licencias'**
  String get planesYLicencias;

  /// No description provided for @plantillaVarCargadaRecuerdaGuardarLos.
  ///
  /// In es, this message translates to:
  /// **'Plantilla \"{v0}\" cargada. Recuerda guardar los cambios.'**
  String plantillaVarCargadaRecuerdaGuardarLos(String v0);

  /// No description provided for @plantillaVarEliminada.
  ///
  /// In es, this message translates to:
  /// **'Plantilla \"{v0}\" eliminada'**
  String plantillaVarEliminada(String v0);

  /// No description provided for @plantillaVarGuardada.
  ///
  /// In es, this message translates to:
  /// **'Plantilla \"{v0}\" guardada'**
  String plantillaVarGuardada(String v0);

  /// No description provided for @plantillaDeCamposVarCargadaRecuerda.
  ///
  /// In es, this message translates to:
  /// **'Plantilla de campos \"{v0}\" cargada. Recuerda guardar.'**
  String plantillaDeCamposVarCargadaRecuerda(String v0);

  /// No description provided for @plantillaDeComprobantePosYPdf.
  ///
  /// In es, this message translates to:
  /// **'Plantilla de Comprobante POS y PDF'**
  String get plantillaDeComprobantePosYPdf;

  /// No description provided for @plantillaDeRolCreada.
  ///
  /// In es, this message translates to:
  /// **'Plantilla de rol creada.'**
  String get plantillaDeRolCreada;

  /// No description provided for @plantillaEliminada.
  ///
  /// In es, this message translates to:
  /// **'Plantilla eliminada.'**
  String get plantillaEliminada;

  /// No description provided for @plantillaExcelDescargada.
  ///
  /// In es, this message translates to:
  /// **'Plantilla Excel descargada.'**
  String get plantillaExcelDescargada;

  /// No description provided for @plantillaPersonalizada.
  ///
  /// In es, this message translates to:
  /// **'Plantilla personalizada'**
  String get plantillaPersonalizada;

  /// No description provided for @plantillaPersonalizadaDelDueno.
  ///
  /// In es, this message translates to:
  /// **'Plantilla personalizada del dueño'**
  String get plantillaPersonalizadaDelDueno;

  /// No description provided for @plantillaRapidaPorIndustria.
  ///
  /// In es, this message translates to:
  /// **'Plantilla rápida por industria'**
  String get plantillaRapidaPorIndustria;

  /// No description provided for @plantillaVisualDelCatalogoPublico.
  ///
  /// In es, this message translates to:
  /// **'Plantilla visual del Catálogo Público'**
  String get plantillaVisualDelCatalogoPublico;

  /// No description provided for @plantillasDeMensajesWhatsappYCorreos.
  ///
  /// In es, this message translates to:
  /// **'Plantillas de Mensajes (WhatsApp y Correos White-Label)'**
  String get plantillasDeMensajesWhatsappYCorreos;

  /// No description provided for @plantillasDeRoles.
  ///
  /// In es, this message translates to:
  /// **'Plantillas de Roles'**
  String get plantillasDeRoles;

  /// No description provided for @plantillasDeRolesDeEquipo.
  ///
  /// In es, this message translates to:
  /// **'Plantillas de Roles de Equipo'**
  String get plantillasDeRolesDeEquipo;

  /// No description provided for @plataformaSaas.
  ///
  /// In es, this message translates to:
  /// **'Plataforma SaaS'**
  String get plataformaSaas;

  /// No description provided for @plusJakarta.
  ///
  /// In es, this message translates to:
  /// **'Plus Jakarta'**
  String get plusJakarta;

  /// No description provided for @politicaBaseGlobalDeEmpleados.
  ///
  /// In es, this message translates to:
  /// **'Política Base / Global de Empleados'**
  String get politicaBaseGlobalDeEmpleados;

  /// No description provided for @politicaDeDatosLey1581.
  ///
  /// In es, this message translates to:
  /// **'Política de Datos (Ley 1581)'**
  String get politicaDeDatosLey1581;

  /// No description provided for @politicaDeGarantiaDevolucion.
  ///
  /// In es, this message translates to:
  /// **'Política de garantía / devolución'**
  String get politicaDeGarantiaDevolucion;

  /// No description provided for @politicaDePermisosYControlOperativo.
  ///
  /// In es, this message translates to:
  /// **'Política de permisos y control operativo guardada correctamente.'**
  String get politicaDePermisosYControlOperativo;

  /// No description provided for @politicaDePrivacidadYTratamientoDe.
  ///
  /// In es, this message translates to:
  /// **'Política de Privacidad y Tratamiento de Datos Personales'**
  String get politicaDePrivacidadYTratamientoDe;

  /// No description provided for @politicaDeTratamientoDeDatosPersonales.
  ///
  /// In es, this message translates to:
  /// **'Política de Tratamiento de Datos Personales (Ley 1581 de 2012)'**
  String get politicaDeTratamientoDeDatosPersonales;

  /// No description provided for @politicaGuardadaYAplicadaAVar.
  ///
  /// In es, this message translates to:
  /// **'Política guardada y aplicada a {v0} empleado(s).'**
  String politicaGuardadaYAplicadaAVar(String v0);

  /// No description provided for @porCada.
  ///
  /// In es, this message translates to:
  /// **'Por cada (\$)'**
  String get porCada;

  /// No description provided for @porFavorDefineElPrecioSugerido.
  ///
  /// In es, this message translates to:
  /// **'Por favor define el precio sugerido de venta'**
  String get porFavorDefineElPrecioSugerido;

  /// No description provided for @porFavorIngresaElNombreDel.
  ///
  /// In es, this message translates to:
  /// **'Por favor ingresa el nombre del producto'**
  String get porFavorIngresaElNombreDel;

  /// No description provided for @porFavorSeleccionaUnaCategoria.
  ///
  /// In es, this message translates to:
  /// **'Por favor selecciona una categoría'**
  String get porFavorSeleccionaUnaCategoria;

  /// No description provided for @porFavorSeleccionaUnaMarca.
  ///
  /// In es, this message translates to:
  /// **'Por favor selecciona una marca'**
  String get porFavorSeleccionaUnaMarca;

  /// No description provided for @porPagar.
  ///
  /// In es, this message translates to:
  /// **'Por Pagar'**
  String get porPagar;

  /// No description provided for @porSeguridadEnTuPrimerIngreso.
  ///
  /// In es, this message translates to:
  /// **'Por seguridad, en tu primer ingreso debes reemplazar la contraseña temporal por una clave personal única.'**
  String get porSeguridadEnTuPrimerIngreso;

  /// No description provided for @porValorDe.
  ///
  /// In es, this message translates to:
  /// **'por valor de'**
  String get porValorDe;

  /// No description provided for @portableExe.
  ///
  /// In es, this message translates to:
  /// **'Portable .exe'**
  String get portableExe;

  /// No description provided for @portalB2bNoHabilitado.
  ///
  /// In es, this message translates to:
  /// **'Portal B2B no habilitado'**
  String get portalB2bNoHabilitado;

  /// No description provided for @portalDeAutogestionParaClientesFrecuentes.
  ///
  /// In es, this message translates to:
  /// **'Portal de autogestión para clientes frecuentes: facturas, XML DIAN, puntos, órdenes y pago de saldos'**
  String get portalDeAutogestionParaClientesFrecuentes;

  /// No description provided for @portalDeClientesB2bMiCuenta.
  ///
  /// In es, this message translates to:
  /// **'Portal de Clientes B2B (/mi-cuenta)'**
  String get portalDeClientesB2bMiCuenta;

  /// No description provided for @portalDeClientesB2bFacturasXml.
  ///
  /// In es, this message translates to:
  /// **'Portal de Clientes B2B (Facturas, XML DIAN, Puntos, Órdenes y Pagos)'**
  String get portalDeClientesB2bFacturasXml;

  /// No description provided for @portalLogout.
  ///
  /// In es, this message translates to:
  /// **'Cerrar sesión'**
  String get portalLogout;

  /// No description provided for @portalRequestPin.
  ///
  /// In es, this message translates to:
  /// **'Enviar código de acceso'**
  String get portalRequestPin;

  /// No description provided for @portalSubtitle.
  ///
  /// In es, this message translates to:
  /// **'Consulta tus facturas, XML DIAN, puntos acumulados, estado de órdenes y paga tus saldos en línea.'**
  String get portalSubtitle;

  /// No description provided for @portalTitle.
  ///
  /// In es, this message translates to:
  /// **'Portal de Clientes B2B'**
  String get portalTitle;

  /// No description provided for @portalVerifyPin.
  ///
  /// In es, this message translates to:
  /// **'Ingresar a mi cuenta'**
  String get portalVerifyPin;

  /// No description provided for @precio.
  ///
  /// In es, this message translates to:
  /// **'Precio'**
  String get precio;

  /// No description provided for @precioBaseEjemplo.
  ///
  /// In es, this message translates to:
  /// **'Precio base ejemplo'**
  String get precioBaseEjemplo;

  /// No description provided for @precioDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Precio de Venta'**
  String get precioDeVenta;

  /// No description provided for @precioEspecialDelCombo.
  ///
  /// In es, this message translates to:
  /// **'Precio especial del Combo (\$)'**
  String get precioEspecialDelCombo;

  /// No description provided for @precioSugeridoDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Precio Sugerido de Venta (\$)'**
  String get precioSugeridoDeVenta;

  /// No description provided for @preciosFijosPorListaOpcional.
  ///
  /// In es, this message translates to:
  /// **'Precios fijos por Lista (Opcional)'**
  String get preciosFijosPorListaOpcional;

  /// No description provided for @preciosYStock.
  ///
  /// In es, this message translates to:
  /// **'Precios y Stock'**
  String get preciosYStock;

  /// No description provided for @precision.
  ///
  /// In es, this message translates to:
  /// **'Precisión'**
  String get precision;

  /// No description provided for @precision10px.
  ///
  /// In es, this message translates to:
  /// **'Precisión (10px)'**
  String get precision10px;

  /// No description provided for @predet.
  ///
  /// In es, this message translates to:
  /// **'Predet.'**
  String get predet;

  /// No description provided for @predeterminada.
  ///
  /// In es, this message translates to:
  /// **'Predeterminada'**
  String get predeterminada;

  /// No description provided for @preferenciasPersonalesRestauradas.
  ///
  /// In es, this message translates to:
  /// **'Preferencias personales restauradas'**
  String get preferenciasPersonalesRestauradas;

  /// No description provided for @preferenciasRestauradasALaConfiguracionDe.
  ///
  /// In es, this message translates to:
  /// **'Preferencias restauradas a la configuración de la empresa'**
  String get preferenciasRestauradasALaConfiguracionDe;

  /// No description provided for @preferenciasVisualesYAccesibilidadPersonal.
  ///
  /// In es, this message translates to:
  /// **'Preferencias Visuales y Accesibilidad Personal'**
  String get preferenciasVisualesYAccesibilidadPersonal;

  /// No description provided for @prefijo2.
  ///
  /// In es, this message translates to:
  /// **'Prefijo'**
  String get prefijo2;

  /// No description provided for @prefijoDelPrecioOpcional.
  ///
  /// In es, this message translates to:
  /// **'Prefijo del precio (opcional)'**
  String get prefijoDelPrecioOpcional;

  /// No description provided for @preguntaSobreTusNegociosOInventario.
  ///
  /// In es, this message translates to:
  /// **'Pregunta sobre tus negocios o inventario...'**
  String get preguntaSobreTusNegociosOInventario;

  /// No description provided for @preguntame.
  ///
  /// In es, this message translates to:
  /// **'Pregúntame'**
  String get preguntame;

  /// No description provided for @prepararVarParaModoOfflineVar.
  ///
  /// In es, this message translates to:
  /// **'Preparar \"{v0}\" para modo Offline ({v1} en caché)'**
  String prepararVarParaModoOfflineVar(String v0, String v1);

  /// No description provided for @presetVar.
  ///
  /// In es, this message translates to:
  /// **'Preset {v0}'**
  String presetVar(String v0);

  /// No description provided for @presetDeClientesCargadoRecuerdaGuardar.
  ///
  /// In es, this message translates to:
  /// **'Preset de clientes cargado. Recuerda guardar.'**
  String get presetDeClientesCargadoRecuerdaGuardar;

  /// No description provided for @presetDeVentasCargadoRecuerdaGuardar.
  ///
  /// In es, this message translates to:
  /// **'Preset de ventas cargado. Recuerda guardar.'**
  String get presetDeVentasCargadoRecuerdaGuardar;

  /// No description provided for @presetOrdenDeServicio.
  ///
  /// In es, this message translates to:
  /// **'Preset Orden de Servicio'**
  String get presetOrdenDeServicio;

  /// No description provided for @presetTallerRepuestos.
  ///
  /// In es, this message translates to:
  /// **'Preset Taller / Repuestos'**
  String get presetTallerRepuestos;

  /// No description provided for @primerNegocioInicialOpcional.
  ///
  /// In es, this message translates to:
  /// **'Primer negocio inicial (opcional)'**
  String get primerNegocioInicialOpcional;

  /// No description provided for @primeraSedeDelDuenoAutomatico.
  ///
  /// In es, this message translates to:
  /// **'Primera sede del dueño (automático)'**
  String get primeraSedeDelDuenoAutomatico;

  /// No description provided for @principal.
  ///
  /// In es, this message translates to:
  /// **'Principal'**
  String get principal;

  /// No description provided for @principioActivo.
  ///
  /// In es, this message translates to:
  /// **'Principio activo'**
  String get principioActivo;

  /// No description provided for @probando.
  ///
  /// In es, this message translates to:
  /// **'Probando...'**
  String get probando;

  /// No description provided for @probar.
  ///
  /// In es, this message translates to:
  /// **'Probar'**
  String get probar;

  /// No description provided for @probarConexion.
  ///
  /// In es, this message translates to:
  /// **'Probar conexión'**
  String get probarConexion;

  /// No description provided for @probarConexionSmtp.
  ///
  /// In es, this message translates to:
  /// **'Probar conexión SMTP'**
  String get probarConexionSmtp;

  /// No description provided for @procesandoVenta.
  ///
  /// In es, this message translates to:
  /// **'Procesando venta...'**
  String get procesandoVenta;

  /// No description provided for @procesando.
  ///
  /// In es, this message translates to:
  /// **'Procesando...'**
  String get procesando;

  /// No description provided for @procesarDevolucionSeleccionada.
  ///
  /// In es, this message translates to:
  /// **'Procesar Devolución Seleccionada'**
  String get procesarDevolucionSeleccionada;

  /// No description provided for @produccionReal.
  ///
  /// In es, this message translates to:
  /// **'Producción (Real)'**
  String get produccionReal;

  /// No description provided for @produccionReal2.
  ///
  /// In es, this message translates to:
  /// **'Producción Real'**
  String get produccionReal2;

  /// No description provided for @producto.
  ///
  /// In es, this message translates to:
  /// **'Producto'**
  String get producto;

  /// No description provided for @productoActualizadoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Producto actualizado exitosamente'**
  String get productoActualizadoExitosamente;

  /// No description provided for @productoCreadoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Producto creado exitosamente'**
  String get productoCreadoExitosamente;

  /// No description provided for @productoDeEjemplo.
  ///
  /// In es, this message translates to:
  /// **'Producto de ejemplo'**
  String get productoDeEjemplo;

  /// No description provided for @productoDelCatalogoOpcional.
  ///
  /// In es, this message translates to:
  /// **'Producto del catálogo (opcional)'**
  String get productoDelCatalogoOpcional;

  /// No description provided for @productoEliminado.
  ///
  /// In es, this message translates to:
  /// **'Producto eliminado'**
  String get productoEliminado;

  /// No description provided for @productoOLoteAgotado.
  ///
  /// In es, this message translates to:
  /// **'Producto o lote agotado'**
  String get productoOLoteAgotado;

  /// No description provided for @productoSkuOCodigo.
  ///
  /// In es, this message translates to:
  /// **'Producto, SKU o código...'**
  String get productoSkuOCodigo;

  /// No description provided for @productos.
  ///
  /// In es, this message translates to:
  /// **'Productos'**
  String get productos;

  /// No description provided for @productosInventario.
  ///
  /// In es, this message translates to:
  /// **'Productos / Inventario'**
  String get productosInventario;

  /// No description provided for @productosAgrupados.
  ///
  /// In es, this message translates to:
  /// **'productos agrupados'**
  String get productosAgrupados;

  /// No description provided for @productosDeLaFactura.
  ///
  /// In es, this message translates to:
  /// **'Productos de la factura'**
  String get productosDeLaFactura;

  /// No description provided for @productosDisponibles.
  ///
  /// In es, this message translates to:
  /// **'Productos disponibles'**
  String get productosDisponibles;

  /// No description provided for @productosMultiInventario.
  ///
  /// In es, this message translates to:
  /// **'Productos multi-inventario'**
  String get productosMultiInventario;

  /// No description provided for @productosOServicios.
  ///
  /// In es, this message translates to:
  /// **'Productos o servicios'**
  String get productosOServicios;

  /// No description provided for @productosPorDebajoDelMinimo.
  ///
  /// In es, this message translates to:
  /// **'Productos por debajo del mínimo'**
  String get productosPorDebajoDelMinimo;

  /// No description provided for @programaDePuntosDeFidelizacion.
  ///
  /// In es, this message translates to:
  /// **'Programa de Puntos de Fidelización'**
  String get programaDePuntosDeFidelizacion;

  /// No description provided for @promedio.
  ///
  /// In es, this message translates to:
  /// **'Promedio'**
  String get promedio;

  /// No description provided for @promo10.
  ///
  /// In es, this message translates to:
  /// **'PROMO10'**
  String get promo10;

  /// No description provided for @propietario.
  ///
  /// In es, this message translates to:
  /// **'Propietario'**
  String get propietario;

  /// No description provided for @propietarioVar.
  ///
  /// In es, this message translates to:
  /// **'Propietario · {v0}'**
  String propietarioVar(String v0);

  /// No description provided for @proteccionTls13Ley1581.
  ///
  /// In es, this message translates to:
  /// **'Protección TLS 1.3 · Ley 1581'**
  String get proteccionTls13Ley1581;

  /// No description provided for @protegeTuCajaExigiendoPinDe.
  ///
  /// In es, this message translates to:
  /// **'Protege tu caja exigiendo PIN de supervisor cuando un gasto, descuento o devolución supere tus umbrales.'**
  String get protegeTuCajaExigiendoPinDe;

  /// No description provided for @proveedor.
  ///
  /// In es, this message translates to:
  /// **'Proveedor'**
  String get proveedor;

  /// No description provided for @proveedorContacto.
  ///
  /// In es, this message translates to:
  /// **'Proveedor / Contacto'**
  String get proveedorContacto;

  /// No description provided for @proveedorActualizado.
  ///
  /// In es, this message translates to:
  /// **'Proveedor actualizado'**
  String get proveedorActualizado;

  /// No description provided for @proveedorEliminado.
  ///
  /// In es, this message translates to:
  /// **'Proveedor eliminado'**
  String get proveedorEliminado;

  /// No description provided for @proveedorRegistrado.
  ///
  /// In es, this message translates to:
  /// **'Proveedor registrado'**
  String get proveedorRegistrado;

  /// No description provided for @proveedores.
  ///
  /// In es, this message translates to:
  /// **'Proveedores'**
  String get proveedores;

  /// No description provided for @proveedoresEnSede.
  ///
  /// In es, this message translates to:
  /// **'proveedores en sede'**
  String get proveedoresEnSede;

  /// No description provided for @proximaRenovacionVarvar.
  ///
  /// In es, this message translates to:
  /// **'Próxima renovación: {v0}{v1}.'**
  String proximaRenovacionVarvar(String v0, String v1);

  /// No description provided for @pruebaTrial.
  ///
  /// In es, this message translates to:
  /// **'Prueba (Trial)'**
  String get pruebaTrial;

  /// No description provided for @prvAppUsr.
  ///
  /// In es, this message translates to:
  /// **'prv_... / APP_USR-...'**
  String get prvAppUsr;

  /// No description provided for @pubTestPk.
  ///
  /// In es, this message translates to:
  /// **'pub_test_... / pk_...'**
  String get pubTestPk;

  /// No description provided for @publicKey.
  ///
  /// In es, this message translates to:
  /// **'Public Key'**
  String get publicKey;

  /// No description provided for @puenteContableSiigoAlegraWorldOffice.
  ///
  /// In es, this message translates to:
  /// **'Puente Contable (Siigo / Alegra / World Office)'**
  String get puenteContableSiigoAlegraWorldOffice;

  /// No description provided for @puenteContableYExportacion.
  ///
  /// In es, this message translates to:
  /// **'Puente Contable y Exportación'**
  String get puenteContableYExportacion;

  /// No description provided for @puenteContableYExportacionParaContadores.
  ///
  /// In es, this message translates to:
  /// **'Puente Contable y Exportación para Contadores'**
  String get puenteContableYExportacionParaContadores;

  /// No description provided for @puerto465Ssl587Tls.
  ///
  /// In es, this message translates to:
  /// **'Puerto (465 SSL / 587 TLS)'**
  String get puerto465Ssl587Tls;

  /// No description provided for @puntoDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Punto de Venta'**
  String get puntoDeVenta;

  /// No description provided for @puntoDeVentaPos.
  ///
  /// In es, this message translates to:
  /// **'Punto de Venta (POS)'**
  String get puntoDeVentaPos;

  /// No description provided for @puntoDeVentaVentas.
  ///
  /// In es, this message translates to:
  /// **'Punto de Venta (Ventas)'**
  String get puntoDeVentaVentas;

  /// No description provided for @puntoDeVentaYFacturacion.
  ///
  /// In es, this message translates to:
  /// **'Punto de Venta y Facturación'**
  String get puntoDeVentaYFacturacion;

  /// No description provided for @puntosAcumulados.
  ///
  /// In es, this message translates to:
  /// **'Puntos acumulados'**
  String get puntosAcumulados;

  /// No description provided for @puntosGanados.
  ///
  /// In es, this message translates to:
  /// **'Puntos ganados'**
  String get puntosGanados;

  /// No description provided for @pwaWhiteLabelActiva.
  ///
  /// In es, this message translates to:
  /// **'PWA White-Label Activa'**
  String get pwaWhiteLabelActiva;

  /// No description provided for @qrDirectoBreB.
  ///
  /// In es, this message translates to:
  /// **'QR Directo / Bre-B'**
  String get qrDirectoBreB;

  /// No description provided for @qrDirectoBreBTransferencia.
  ///
  /// In es, this message translates to:
  /// **'QR Directo / Bre-B / Transferencia'**
  String get qrDirectoBreBTransferencia;

  /// No description provided for @quitar.
  ///
  /// In es, this message translates to:
  /// **'Quitar'**
  String get quitar;

  /// No description provided for @quitarArchivo.
  ///
  /// In es, this message translates to:
  /// **'Quitar archivo'**
  String get quitarArchivo;

  /// No description provided for @quitarArticulo.
  ///
  /// In es, this message translates to:
  /// **'Quitar artículo'**
  String get quitarArticulo;

  /// No description provided for @quitarCanje.
  ///
  /// In es, this message translates to:
  /// **'Quitar canje'**
  String get quitarCanje;

  /// No description provided for @quitarDeFavoritosPos.
  ///
  /// In es, this message translates to:
  /// **'Quitar de favoritos POS'**
  String get quitarDeFavoritosPos;

  /// No description provided for @quitarPin.
  ///
  /// In es, this message translates to:
  /// **'Quitar PIN'**
  String get quitarPin;

  /// No description provided for @quitarTodos.
  ///
  /// In es, this message translates to:
  /// **'Quitar todos'**
  String get quitarTodos;

  /// No description provided for @radioDeCoberturaKm.
  ///
  /// In es, this message translates to:
  /// **'Radio de cobertura (km)'**
  String get radioDeCoberturaKm;

  /// No description provided for @radioKm.
  ///
  /// In es, this message translates to:
  /// **'Radio km'**
  String get radioKm;

  /// No description provided for @rangoPersonalizado.
  ///
  /// In es, this message translates to:
  /// **'Rango personalizado...'**
  String get rangoPersonalizado;

  /// No description provided for @rapido.
  ///
  /// In es, this message translates to:
  /// **'Rápido'**
  String get rapido;

  /// No description provided for @razonSocialLegal.
  ///
  /// In es, this message translates to:
  /// **'Razón Social Legal'**
  String get razonSocialLegal;

  /// No description provided for @recalcular.
  ///
  /// In es, this message translates to:
  /// **'Recalcular'**
  String get recalcular;

  /// No description provided for @recargarAplicacion.
  ///
  /// In es, this message translates to:
  /// **'Recargar aplicación'**
  String get recargarAplicacion;

  /// No description provided for @recibida.
  ///
  /// In es, this message translates to:
  /// **'Recibida'**
  String get recibida;

  /// No description provided for @recibidoEnBodega.
  ///
  /// In es, this message translates to:
  /// **'Recibido en Bodega'**
  String get recibidoEnBodega;

  /// No description provided for @reciente.
  ///
  /// In es, this message translates to:
  /// **'reciente'**
  String get reciente;

  /// No description provided for @reconectando.
  ///
  /// In es, this message translates to:
  /// **'Reconectando...'**
  String get reconectando;

  /// No description provided for @reconectar.
  ///
  /// In es, this message translates to:
  /// **'Reconectar'**
  String get reconectar;

  /// No description provided for @recordatorioDeCartera.
  ///
  /// In es, this message translates to:
  /// **'Recordatorio de cartera'**
  String get recordatorioDeCartera;

  /// No description provided for @recto4px.
  ///
  /// In es, this message translates to:
  /// **'Recto (4px)'**
  String get recto4px;

  /// No description provided for @rectoIndustrial4px.
  ///
  /// In es, this message translates to:
  /// **'Recto Industrial (4px)'**
  String get rectoIndustrial4px;

  /// No description provided for @rectos.
  ///
  /// In es, this message translates to:
  /// **'Rectos'**
  String get rectos;

  /// No description provided for @recuerdaQueMiMargenMinimoObjetivo.
  ///
  /// In es, this message translates to:
  /// **'Recuerda que mi margen mínimo objetivo es 25%'**
  String get recuerdaQueMiMargenMinimoObjetivo;

  /// No description provided for @recuperaElAccesoATu.
  ///
  /// In es, this message translates to:
  /// **'Recupera el acceso a tu'**
  String get recuperaElAccesoATu;

  /// No description provided for @recuperacionSegura.
  ///
  /// In es, this message translates to:
  /// **'Recuperación Segura'**
  String get recuperacionSegura;

  /// No description provided for @recuperarContrasena.
  ///
  /// In es, this message translates to:
  /// **'Recuperar contraseña'**
  String get recuperarContrasena;

  /// No description provided for @recurso.
  ///
  /// In es, this message translates to:
  /// **'Recurso'**
  String get recurso;

  /// No description provided for @recursoModulo.
  ///
  /// In es, this message translates to:
  /// **'Recurso / Módulo'**
  String get recursoModulo;

  /// No description provided for @redesSocialesWhatsappEnPieDe.
  ///
  /// In es, this message translates to:
  /// **'Redes sociales / WhatsApp en pie de recibo'**
  String get redesSocialesWhatsappEnPieDe;

  /// No description provided for @redirigiendoATuPortal.
  ///
  /// In es, this message translates to:
  /// **'Redirigiendo a tu portal...'**
  String get redirigiendoATuPortal;

  /// No description provided for @reducirTransparencia.
  ///
  /// In es, this message translates to:
  /// **'Reducir Transparencia'**
  String get reducirTransparencia;

  /// No description provided for @reducirTransparenciaLiquidGlass.
  ///
  /// In es, this message translates to:
  /// **'Reducir transparencia (Liquid Glass)'**
  String get reducirTransparenciaLiquidGlass;

  /// No description provided for @reembolsada.
  ///
  /// In es, this message translates to:
  /// **'Reembolsada'**
  String get reembolsada;

  /// No description provided for @reembolsada2.
  ///
  /// In es, this message translates to:
  /// **'REEMBOLSADA'**
  String get reembolsada2;

  /// No description provided for @ref.
  ///
  /// In es, this message translates to:
  /// **'ref ·'**
  String get ref;

  /// No description provided for @referencia.
  ///
  /// In es, this message translates to:
  /// **'Referencia'**
  String get referencia;

  /// No description provided for @referenciaTx.
  ///
  /// In es, this message translates to:
  /// **'Referencia TX'**
  String get referenciaTx;

  /// No description provided for @referencias.
  ///
  /// In es, this message translates to:
  /// **'Referencias'**
  String get referencias;

  /// No description provided for @referencias2.
  ///
  /// In es, this message translates to:
  /// **'referencias ·'**
  String get referencias2;

  /// No description provided for @referenciasUnd.
  ///
  /// In es, this message translates to:
  /// **'Referencias / Und.'**
  String get referenciasUnd;

  /// No description provided for @refuerzaContrasteYBordesParaLectura.
  ///
  /// In es, this message translates to:
  /// **'Refuerza contraste y bordes para lectura de alta precisión.'**
  String get refuerzaContrasteYBordesParaLectura;

  /// No description provided for @regimenGeneralDeProteccionDeDatos.
  ///
  /// In es, this message translates to:
  /// **'Régimen General de Protección de Datos Personales · República de Colombia'**
  String get regimenGeneralDeProteccionDeDatos;

  /// No description provided for @registraComprasAProveedoresEgresosOperativos.
  ///
  /// In es, this message translates to:
  /// **'Registra compras a proveedores, egresos operativos, sesiones de caja y cuentas por cobrar/pagar.'**
  String get registraComprasAProveedoresEgresosOperativos;

  /// No description provided for @registraNuevosClientesAdministradoresDesdeLa.
  ///
  /// In es, this message translates to:
  /// **'Registra nuevos clientes administradores desde la Consola SuperAdmin.'**
  String get registraNuevosClientesAdministradoresDesdeLa;

  /// No description provided for @registraUnClienteParaFacturacion.
  ///
  /// In es, this message translates to:
  /// **'Registra un cliente para facturación'**
  String get registraUnClienteParaFacturacion;

  /// No description provided for @registraUnProveedorParaTusCompras.
  ///
  /// In es, this message translates to:
  /// **'Registra un proveedor para tus compras y créditos'**
  String get registraUnProveedorParaTusCompras;

  /// No description provided for @registraUnaCategoriaEnUnoO.
  ///
  /// In es, this message translates to:
  /// **'Registra una categoría en uno o varios negocios'**
  String get registraUnaCategoriaEnUnoO;

  /// No description provided for @registraUnaEntradaDeInventarioY.
  ///
  /// In es, this message translates to:
  /// **'Registra una entrada de inventario y actualiza costos o precio de venta'**
  String get registraUnaEntradaDeInventarioY;

  /// No description provided for @registraUnaMarcaEnUnoO.
  ///
  /// In es, this message translates to:
  /// **'Registra una marca en uno o varios negocios'**
  String get registraUnaMarcaEnUnoO;

  /// No description provided for @registraUnaVentaEnElPos.
  ///
  /// In es, this message translates to:
  /// **'Registra una venta en el POS para emitir su factura electrónica.'**
  String get registraUnaVentaEnElPos;

  /// No description provided for @registrado.
  ///
  /// In es, this message translates to:
  /// **'registrado'**
  String get registrado;

  /// No description provided for @registradosEnSede.
  ///
  /// In es, this message translates to:
  /// **'Registrados en sede'**
  String get registradosEnSede;

  /// No description provided for @registrando.
  ///
  /// In es, this message translates to:
  /// **'Registrando...'**
  String get registrando;

  /// No description provided for @registrarAbono.
  ///
  /// In es, this message translates to:
  /// **'Registrar Abono'**
  String get registrarAbono;

  /// No description provided for @registrarDueno.
  ///
  /// In es, this message translates to:
  /// **'Registrar Dueño'**
  String get registrarDueno;

  /// No description provided for @registrarGasto.
  ///
  /// In es, this message translates to:
  /// **'Registrar Gasto'**
  String get registrarGasto;

  /// No description provided for @registrarGastoCreditoConProveedor.
  ///
  /// In es, this message translates to:
  /// **'Registrar Gasto/Crédito con Proveedor'**
  String get registrarGastoCreditoConProveedor;

  /// No description provided for @registrarNuevoDueno.
  ///
  /// In es, this message translates to:
  /// **'Registrar Nuevo Dueño'**
  String get registrarNuevoDueno;

  /// No description provided for @registrarNuevoDuenoTenant.
  ///
  /// In es, this message translates to:
  /// **'Registrar Nuevo Dueño (Tenant)'**
  String get registrarNuevoDuenoTenant;

  /// No description provided for @registrarNuevoProducto.
  ///
  /// In es, this message translates to:
  /// **'Registrar Nuevo Producto'**
  String get registrarNuevoProducto;

  /// No description provided for @registro.
  ///
  /// In es, this message translates to:
  /// **'registro'**
  String get registro;

  /// No description provided for @registroDeCreditoEliminadoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Registro de crédito eliminado exitosamente'**
  String get registroDeCreditoEliminadoExitosamente;

  /// No description provided for @registroDeGastosGeneralesSesionesDe.
  ///
  /// In es, this message translates to:
  /// **'Registro de gastos generales, sesiones de caja y compras'**
  String get registroDeGastosGeneralesSesionesDe;

  /// No description provided for @registroDeVentas.
  ///
  /// In es, this message translates to:
  /// **'Registro de Ventas'**
  String get registroDeVentas;

  /// No description provided for @registroInvima.
  ///
  /// In es, this message translates to:
  /// **'Registro INVIMA'**
  String get registroInvima;

  /// No description provided for @registros.
  ///
  /// In es, this message translates to:
  /// **'registros'**
  String get registros;

  /// No description provided for @registros2.
  ///
  /// In es, this message translates to:
  /// **'Registros'**
  String get registros2;

  /// No description provided for @reglasAutomaticasOperativas.
  ///
  /// In es, this message translates to:
  /// **'Reglas Automáticas Operativas'**
  String get reglasAutomaticasOperativas;

  /// No description provided for @reglasDeAprobacionYControlPor.
  ///
  /// In es, this message translates to:
  /// **'Reglas de Aprobación y Control por PIN'**
  String get reglasDeAprobacionYControlPor;

  /// No description provided for @reglasDeNotificacionesEnTiempoReal.
  ///
  /// In es, this message translates to:
  /// **'Reglas de Notificaciones en Tiempo Real'**
  String get reglasDeNotificacionesEnTiempoReal;

  /// No description provided for @reglasDeSeguridadYControlOperativo.
  ///
  /// In es, this message translates to:
  /// **'Reglas de Seguridad y Control Operativo para Empleados'**
  String get reglasDeSeguridadYControlOperativo;

  /// No description provided for @reglasDeStockYPrecios.
  ///
  /// In es, this message translates to:
  /// **'Reglas de Stock y Precios'**
  String get reglasDeStockYPrecios;

  /// No description provided for @reglasEvaluadasVarAlertaSGenerada.
  ///
  /// In es, this message translates to:
  /// **'Reglas evaluadas: {v0} alerta(s) generada(s).'**
  String reglasEvaluadasVarAlertaSGenerada(String v0);

  /// No description provided for @reglasFiscalesListas.
  ///
  /// In es, this message translates to:
  /// **'Reglas fiscales listas'**
  String get reglasFiscalesListas;

  /// No description provided for @reglasIndependientesGuardadasParaVar.
  ///
  /// In es, this message translates to:
  /// **'Reglas independientes guardadas para {v0}.'**
  String reglasIndependientesGuardadasParaVar(String v0);

  /// No description provided for @reglasMargenesYHabitosQueEl.
  ///
  /// In es, this message translates to:
  /// **'Reglas, márgenes y hábitos que el copiloto recuerda entre sesiones.'**
  String get reglasMargenesYHabitosQueEl;

  /// No description provided for @reintentar.
  ///
  /// In es, this message translates to:
  /// **'Reintentar'**
  String get reintentar;

  /// No description provided for @reintentoProcesadoVarVar.
  ///
  /// In es, this message translates to:
  /// **'Reintento procesado: {v0} ({v1}).'**
  String reintentoProcesadoVarVar(String v0, String v1);

  /// No description provided for @remision.
  ///
  /// In es, this message translates to:
  /// **'Remisión'**
  String get remision;

  /// No description provided for @remisiones.
  ///
  /// In es, this message translates to:
  /// **'Remisiones'**
  String get remisiones;

  /// No description provided for @remota.
  ///
  /// In es, this message translates to:
  /// **'remota'**
  String get remota;

  /// No description provided for @renovar.
  ///
  /// In es, this message translates to:
  /// **'Renovar'**
  String get renovar;

  /// No description provided for @renovarAhora.
  ///
  /// In es, this message translates to:
  /// **'Renovar ahora'**
  String get renovarAhora;

  /// No description provided for @renovarModulosAddOn.
  ///
  /// In es, this message translates to:
  /// **'Renovar Módulos Add-on'**
  String get renovarModulosAddOn;

  /// No description provided for @renovarSuscripcion360partes.
  ///
  /// In es, this message translates to:
  /// **'Renovar Suscripción 360PARTES'**
  String get renovarSuscripcion360partes;

  /// No description provided for @repiteTuNuevaContrasena.
  ///
  /// In es, this message translates to:
  /// **'Repite tu nueva contraseña'**
  String get repiteTuNuevaContrasena;

  /// No description provided for @reporteBiGuardadoEnTuBiblioteca.
  ///
  /// In es, this message translates to:
  /// **'Reporte BI guardado en tu biblioteca.'**
  String get reporteBiGuardadoEnTuBiblioteca;

  /// No description provided for @reporteConsolidadoMultiNegocioConExportacion.
  ///
  /// In es, this message translates to:
  /// **'Reporte consolidado multi-negocio con exportación Excel/PDF'**
  String get reporteConsolidadoMultiNegocioConExportacion;

  /// No description provided for @reporteEliminado.
  ///
  /// In es, this message translates to:
  /// **'Reporte eliminado'**
  String get reporteEliminado;

  /// No description provided for @reportes.
  ///
  /// In es, this message translates to:
  /// **'Reportes'**
  String get reportes;

  /// No description provided for @reportesGlobales.
  ///
  /// In es, this message translates to:
  /// **'Reportes globales'**
  String get reportesGlobales;

  /// No description provided for @repuestosADevolverVarUnidades.
  ///
  /// In es, this message translates to:
  /// **'Repuestos a devolver ({v0} unidades)'**
  String repuestosADevolverVarUnidades(String v0);

  /// No description provided for @repuestosARestaurarVarUn.
  ///
  /// In es, this message translates to:
  /// **'Repuestos a restaurar ({v0} un.)'**
  String repuestosARestaurarVarUn(String v0);

  /// No description provided for @repuestosAutomotricesMotos.
  ///
  /// In es, this message translates to:
  /// **'Repuestos Automotrices / Motos'**
  String get repuestosAutomotricesMotos;

  /// No description provided for @requeridoParaFirmaXadesBesEn.
  ///
  /// In es, this message translates to:
  /// **'Requerido para firma XAdES-BES en'**
  String get requeridoParaFirmaXadesBesEn;

  /// No description provided for @resolucionFiscalCreada.
  ///
  /// In es, this message translates to:
  /// **'Resolución fiscal creada.'**
  String get resolucionFiscalCreada;

  /// No description provided for @resolucionVarRangoVarVarActual.
  ///
  /// In es, this message translates to:
  /// **'Resolución: {v0} · Rango {v1} – {v2} (Actual: {v3})'**
  String resolucionVarRangoVarVarActual(
    String v0,
    String v1,
    String v2,
    String v3,
  );

  /// No description provided for @resolucionesActivas.
  ///
  /// In es, this message translates to:
  /// **'Resoluciones Activas'**
  String get resolucionesActivas;

  /// No description provided for @resolucionesActivasVar.
  ///
  /// In es, this message translates to:
  /// **'Resoluciones Activas ({v0})'**
  String resolucionesActivasVar(String v0);

  /// No description provided for @resolucionesYRangos.
  ///
  /// In es, this message translates to:
  /// **'Resoluciones y Rangos'**
  String get resolucionesYRangos;

  /// No description provided for @respaldoDeBaseDeDatos.
  ///
  /// In es, this message translates to:
  /// **'Respaldo de Base de Datos'**
  String get respaldoDeBaseDeDatos;

  /// No description provided for @respaldosAutomaticosDiariosDeBaseDe.
  ///
  /// In es, this message translates to:
  /// **'respaldos automáticos diarios de base de datos con retención de 30 días'**
  String get respaldosAutomaticosDiariosDeBaseDe;

  /// No description provided for @respetarPrecioMinimoDeVentaConfigurado.
  ///
  /// In es, this message translates to:
  /// **'Respetar precio mínimo de venta configurado por producto'**
  String get respetarPrecioMinimoDeVentaConfigurado;

  /// No description provided for @restaPorPagar.
  ///
  /// In es, this message translates to:
  /// **'Resta por pagar'**
  String get restaPorPagar;

  /// No description provided for @restaVar.
  ///
  /// In es, this message translates to:
  /// **'Resta: \${v0}'**
  String restaVar(String v0);

  /// No description provided for @restablecer.
  ///
  /// In es, this message translates to:
  /// **'Restablecer'**
  String get restablecer;

  /// No description provided for @restablecerContrasena.
  ///
  /// In es, this message translates to:
  /// **'Restablecer contraseña'**
  String get restablecerContrasena;

  /// No description provided for @restablecerFiltros.
  ///
  /// In es, this message translates to:
  /// **'Restablecer filtros'**
  String get restablecerFiltros;

  /// No description provided for @restablecerMenu.
  ///
  /// In es, this message translates to:
  /// **'Restablecer menú'**
  String get restablecerMenu;

  /// No description provided for @restablecimiento.
  ///
  /// In es, this message translates to:
  /// **'Restablecimiento'**
  String get restablecimiento;

  /// No description provided for @restaurar.
  ///
  /// In es, this message translates to:
  /// **'Restaurar'**
  String get restaurar;

  /// No description provided for @restaurarBase.
  ///
  /// In es, this message translates to:
  /// **'Restaurar base'**
  String get restaurarBase;

  /// No description provided for @restaurarValoresDeEmpresa.
  ///
  /// In es, this message translates to:
  /// **'Restaurar valores de empresa'**
  String get restaurarValoresDeEmpresa;

  /// No description provided for @restringirAccesoPorHorarioLaboral.
  ///
  /// In es, this message translates to:
  /// **'Restringir acceso por horario laboral'**
  String get restringirAccesoPorHorarioLaboral;

  /// No description provided for @resumenDe.
  ///
  /// In es, this message translates to:
  /// **'Resumen de'**
  String get resumenDe;

  /// No description provided for @resumenDeVar.
  ///
  /// In es, this message translates to:
  /// **'Resumen de {v0}'**
  String resumenDeVar(String v0);

  /// No description provided for @resumenDeIvaUtilidadYExportacion.
  ///
  /// In es, this message translates to:
  /// **'Resumen de IVA/utilidad y exportación de libros contables en Excel/CSV compatibles con software contable'**
  String get resumenDeIvaUtilidadYExportacion;

  /// No description provided for @resumenDeProductos.
  ///
  /// In es, this message translates to:
  /// **'Resumen de Productos ('**
  String get resumenDeProductos;

  /// No description provided for @resumenDelDocumento.
  ///
  /// In es, this message translates to:
  /// **'Resumen del documento'**
  String get resumenDelDocumento;

  /// No description provided for @resumenFinancieroKpis.
  ///
  /// In es, this message translates to:
  /// **'Resumen Financiero (KPIs)'**
  String get resumenFinancieroKpis;

  /// No description provided for @resumenTributarioDeVentasIvaCompras.
  ///
  /// In es, this message translates to:
  /// **'Resumen tributario de ventas, IVA, compras y gastos listo para importar en Siigo, Alegra o World Office.'**
  String get resumenTributarioDeVentasIvaCompras;

  /// No description provided for @resumenYPlan.
  ///
  /// In es, this message translates to:
  /// **'Resumen y Plan'**
  String get resumenYPlan;

  /// No description provided for @reversaParcialOTotalDeVentas.
  ///
  /// In es, this message translates to:
  /// **'Reversa parcial o total de ventas con retorno automático al inventario y trazabilidad.'**
  String get reversaParcialOTotalDeVentas;

  /// No description provided for @reversaVentasYRestauraStock.
  ///
  /// In es, this message translates to:
  /// **'Reversa ventas y restaura stock'**
  String get reversaVentasYRestauraStock;

  /// No description provided for @reversionParcialOTotalDeVentas.
  ///
  /// In es, this message translates to:
  /// **'Reversión parcial o total de ventas con retorno al stock'**
  String get reversionParcialOTotalDeVentas;

  /// No description provided for @revisaElDetalleYCierralasSi.
  ///
  /// In es, this message translates to:
  /// **'Revisa el detalle y ciérralas si no las reconoces'**
  String get revisaElDetalleYCierralasSi;

  /// No description provided for @revisarEstado.
  ///
  /// In es, this message translates to:
  /// **'Revisar Estado'**
  String get revisarEstado;

  /// No description provided for @revocar.
  ///
  /// In es, this message translates to:
  /// **'Revocar'**
  String get revocar;

  /// No description provided for @riesgoAlto.
  ///
  /// In es, this message translates to:
  /// **'Riesgo alto'**
  String get riesgoAlto;

  /// No description provided for @riesgoBajo.
  ///
  /// In es, this message translates to:
  /// **'Riesgo bajo'**
  String get riesgoBajo;

  /// No description provided for @riesgoMedio.
  ///
  /// In es, this message translates to:
  /// **'Riesgo medio'**
  String get riesgoMedio;

  /// No description provided for @rojoAutomotriz.
  ///
  /// In es, this message translates to:
  /// **'Rojo Automotriz'**
  String get rojoAutomotriz;

  /// No description provided for @ropaCalzadoYModa.
  ///
  /// In es, this message translates to:
  /// **'Ropa, Calzado y Moda'**
  String get ropaCalzadoYModa;

  /// No description provided for @sabado.
  ///
  /// In es, this message translates to:
  /// **'Sábado'**
  String get sabado;

  /// No description provided for @saldoPendiente.
  ///
  /// In es, this message translates to:
  /// **'Saldo pendiente'**
  String get saldoPendiente;

  /// No description provided for @sandboxPruebas.
  ///
  /// In es, this message translates to:
  /// **'Sandbox (Pruebas)'**
  String get sandboxPruebas;

  /// No description provided for @seActualizaSolaSinReinstalarArchivos.
  ///
  /// In es, this message translates to:
  /// **'Se actualiza sola sin reinstalar archivos.'**
  String get seActualizaSolaSinReinstalarArchivos;

  /// No description provided for @seCerraronVarSesionesRemotas.
  ///
  /// In es, this message translates to:
  /// **'Se cerraron {v0} sesiones remotas.'**
  String seCerraronVarSesionesRemotas(String v0);

  /// No description provided for @seEliminaraElCreditoDe.
  ///
  /// In es, this message translates to:
  /// **'Se eliminará el crédito de'**
  String get seEliminaraElCreditoDe;

  /// No description provided for @seEliminaraElGasto.
  ///
  /// In es, this message translates to:
  /// **'Se eliminará el gasto'**
  String get seEliminaraElGasto;

  /// No description provided for @seHaEnviadoUnPinDe.
  ///
  /// In es, this message translates to:
  /// **'Se ha enviado un PIN de 6 dígitos a tu correo'**
  String get seHaEnviadoUnPinDe;

  /// No description provided for @seReembolsaranLosProductosIndicadosY.
  ///
  /// In es, this message translates to:
  /// **'Se reembolsarán los productos indicados y sus unidades reingresarán automáticamente al inventario.'**
  String get seReembolsaranLosProductosIndicadosY;

  /// No description provided for @secretKeyAccessToken.
  ///
  /// In es, this message translates to:
  /// **'Secret Key / Access Token'**
  String get secretKeyAccessToken;

  /// No description provided for @secretoDeFirmaHmacX360partes.
  ///
  /// In es, this message translates to:
  /// **'Secreto de firma HMAC (`X-360Partes-Signature`):'**
  String get secretoDeFirmaHmacX360partes;

  /// No description provided for @sede.
  ///
  /// In es, this message translates to:
  /// **'sede'**
  String get sede;

  /// No description provided for @sede2.
  ///
  /// In es, this message translates to:
  /// **'Sede'**
  String get sede2;

  /// No description provided for @sedeNegocio.
  ///
  /// In es, this message translates to:
  /// **'Sede / Negocio'**
  String get sedeNegocio;

  /// No description provided for @sedeActiva.
  ///
  /// In es, this message translates to:
  /// **'Sede activa'**
  String get sedeActiva;

  /// No description provided for @sedeDelInventarioAMostrar.
  ///
  /// In es, this message translates to:
  /// **'Sede del inventario a mostrar'**
  String get sedeDelInventarioAMostrar;

  /// No description provided for @sedeVar.
  ///
  /// In es, this message translates to:
  /// **'Sede: {v0}'**
  String sedeVar(String v0);

  /// No description provided for @sedeSGeolocalizadasDe.
  ///
  /// In es, this message translates to:
  /// **'sede(s) geolocalizadas de'**
  String get sedeSGeolocalizadasDe;

  /// No description provided for @sedes.
  ///
  /// In es, this message translates to:
  /// **'sedes'**
  String get sedes;

  /// No description provided for @sedes2.
  ///
  /// In es, this message translates to:
  /// **'Sedes'**
  String get sedes2;

  /// No description provided for @sedesDelCliente.
  ///
  /// In es, this message translates to:
  /// **'Sedes del cliente'**
  String get sedesDelCliente;

  /// No description provided for @sedesEnPlataforma.
  ///
  /// In es, this message translates to:
  /// **'Sedes en plataforma'**
  String get sedesEnPlataforma;

  /// No description provided for @seguridadDeLaCuenta.
  ///
  /// In es, this message translates to:
  /// **'Seguridad de la Cuenta'**
  String get seguridadDeLaCuenta;

  /// No description provided for @seguridadYAcceso.
  ///
  /// In es, this message translates to:
  /// **'Seguridad y Acceso'**
  String get seguridadYAcceso;

  /// No description provided for @seleccionaAlMenosUnNegocioO.
  ///
  /// In es, this message translates to:
  /// **'Selecciona al menos un negocio o marca \"Todos mis negocios\"'**
  String get seleccionaAlMenosUnNegocioO;

  /// No description provided for @seleccionaElVarQueDeseasOperar.
  ///
  /// In es, this message translates to:
  /// **'Selecciona el {v0} que deseas operar o gestiona tu entorno global.'**
  String seleccionaElVarQueDeseasOperar(String v0);

  /// No description provided for @seleccionaElArchivoP12PfxE.
  ///
  /// In es, this message translates to:
  /// **'Selecciona el archivo .p12/.pfx e ingresa su contraseña.'**
  String get seleccionaElArchivoP12PfxE;

  /// No description provided for @seleccionaLaVentaYLosRepuestos.
  ///
  /// In es, this message translates to:
  /// **'Selecciona la venta y los repuestos a devolver al inventario'**
  String get seleccionaLaVentaYLosRepuestos;

  /// No description provided for @seleccionaProductoComponente.
  ///
  /// In es, this message translates to:
  /// **'Selecciona producto componente...'**
  String get seleccionaProductoComponente;

  /// No description provided for @seleccionaProductoDelInventario.
  ///
  /// In es, this message translates to:
  /// **'Selecciona producto del inventario...'**
  String get seleccionaProductoDelInventario;

  /// No description provided for @seleccionaSede.
  ///
  /// In es, this message translates to:
  /// **'Selecciona sede'**
  String get seleccionaSede;

  /// No description provided for @seleccionaUnaSedeActivaParaConfigurar.
  ///
  /// In es, this message translates to:
  /// **'Selecciona una sede activa para configurar sobrescrituras independientes.'**
  String get seleccionaUnaSedeActivaParaConfigurar;

  /// No description provided for @seleccionaUnaSedeActivaParaVer.
  ///
  /// In es, this message translates to:
  /// **'Selecciona una sede activa para ver el cierre diario en vivo.'**
  String get seleccionaUnaSedeActivaParaVer;

  /// No description provided for @seleccionar.
  ///
  /// In es, this message translates to:
  /// **'Seleccionar →'**
  String get seleccionar;

  /// No description provided for @seleccionarCategoria.
  ///
  /// In es, this message translates to:
  /// **'Seleccionar categoría...'**
  String get seleccionarCategoria;

  /// No description provided for @seleccionarCertificado.
  ///
  /// In es, this message translates to:
  /// **'Seleccionar certificado'**
  String get seleccionarCertificado;

  /// No description provided for @seleccionarLote.
  ///
  /// In es, this message translates to:
  /// **'Seleccionar Lote'**
  String get seleccionarLote;

  /// No description provided for @seleccionarMarca.
  ///
  /// In es, this message translates to:
  /// **'Seleccionar marca...'**
  String get seleccionarMarca;

  /// No description provided for @seleccionar2.
  ///
  /// In es, this message translates to:
  /// **'Seleccionar...'**
  String get seleccionar2;

  /// No description provided for @seleccioneProveedor.
  ///
  /// In es, this message translates to:
  /// **'Seleccione proveedor...'**
  String get seleccioneProveedor;

  /// No description provided for @seleccioneUnProveedor.
  ///
  /// In es, this message translates to:
  /// **'Seleccione un proveedor'**
  String get seleccioneUnProveedor;

  /// No description provided for @selectorOperativo.
  ///
  /// In es, this message translates to:
  /// **'Selector operativo'**
  String get selectorOperativo;

  /// No description provided for @serialImei.
  ///
  /// In es, this message translates to:
  /// **'Serial / IMEI'**
  String get serialImei;

  /// No description provided for @serviciosLuzAguaInternet.
  ///
  /// In es, this message translates to:
  /// **'Servicios (Luz, Agua, Internet)'**
  String get serviciosLuzAguaInternet;

  /// No description provided for @servidorHostSmtp.
  ///
  /// In es, this message translates to:
  /// **'Servidor Host SMTP'**
  String get servidorHostSmtp;

  /// No description provided for @sesionCuentaAuth.
  ///
  /// In es, this message translates to:
  /// **'Sesión / Cuenta (Auth)'**
  String get sesionCuentaAuth;

  /// No description provided for @sesionActual.
  ///
  /// In es, this message translates to:
  /// **'Sesión actual'**
  String get sesionActual;

  /// No description provided for @sesionCerradaRemotamente.
  ///
  /// In es, this message translates to:
  /// **'Sesión cerrada remotamente.'**
  String get sesionCerradaRemotamente;

  /// No description provided for @sesionFinalizada.
  ///
  /// In es, this message translates to:
  /// **'Sesión finalizada'**
  String get sesionFinalizada;

  /// No description provided for @sesionIniciadaCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Sesión iniciada correctamente'**
  String get sesionIniciadaCorrectamente;

  /// No description provided for @sesionReiniciadaSigoRecordandoTusReglas.
  ///
  /// In es, this message translates to:
  /// **'Sesión reiniciada. Sigo recordando tus reglas de negocio. ¿Qué analizamos?'**
  String get sesionReiniciadaSigoRecordandoTusReglas;

  /// No description provided for @sesionesActivas.
  ///
  /// In es, this message translates to:
  /// **'Sesiones activas'**
  String get sesionesActivas;

  /// No description provided for @sesionesDeRiesgoAlto.
  ///
  /// In es, this message translates to:
  /// **'Sesiones de riesgo alto'**
  String get sesionesDeRiesgoAlto;

  /// No description provided for @sesionesEHistorialDeTodaLa.
  ///
  /// In es, this message translates to:
  /// **'Sesiones e historial de toda la plataforma'**
  String get sesionesEHistorialDeTodaLa;

  /// No description provided for @sesionesYDispositivos.
  ///
  /// In es, this message translates to:
  /// **'Sesiones y Dispositivos'**
  String get sesionesYDispositivos;

  /// No description provided for @sesionesDispositivosEHistorial.
  ///
  /// In es, this message translates to:
  /// **'Sesiones, dispositivos e historial'**
  String get sesionesDispositivosEHistorial;

  /// No description provided for @settingsCatChannels.
  ///
  /// In es, this message translates to:
  /// **'Canales y Automatización'**
  String get settingsCatChannels;

  /// No description provided for @settingsCatCompany.
  ///
  /// In es, this message translates to:
  /// **'Empresa y Sedes'**
  String get settingsCatCompany;

  /// No description provided for @settingsCatSales.
  ///
  /// In es, this message translates to:
  /// **'Ventas, Precios y Documentos'**
  String get settingsCatSales;

  /// No description provided for @settingsCatSecurity.
  ///
  /// In es, this message translates to:
  /// **'Seguridad e Integraciones'**
  String get settingsCatSecurity;

  /// No description provided for @settingsSave.
  ///
  /// In es, this message translates to:
  /// **'Guardar Cambios'**
  String get settingsSave;

  /// No description provided for @settingsSaving.
  ///
  /// In es, this message translates to:
  /// **'Guardando...'**
  String get settingsSaving;

  /// No description provided for @settingsSearchPlaceholder.
  ///
  /// In es, this message translates to:
  /// **'Buscar ajuste (IVA, ticket, SMTP, cupón...)'**
  String get settingsSearchPlaceholder;

  /// No description provided for @setupExe.
  ///
  /// In es, this message translates to:
  /// **'Setup .exe'**
  String get setupExe;

  /// No description provided for @siDejasUnCampoVacioSe.
  ///
  /// In es, this message translates to:
  /// **'Si dejas un campo vacío, se calcula automáticamente con el % de descuento de la lista.'**
  String get siDejasUnCampoVacioSe;

  /// No description provided for @siEliminar.
  ///
  /// In es, this message translates to:
  /// **'Sí, Eliminar'**
  String get siEliminar;

  /// No description provided for @siEliminarVenta.
  ///
  /// In es, this message translates to:
  /// **'Sí, Eliminar Venta'**
  String get siEliminarVenta;

  /// No description provided for @siempreAlDia.
  ///
  /// In es, this message translates to:
  /// **'Siempre al día'**
  String get siempreAlDia;

  /// No description provided for @siempreClaro.
  ///
  /// In es, this message translates to:
  /// **'Siempre Claro'**
  String get siempreClaro;

  /// No description provided for @siempreOscuro.
  ///
  /// In es, this message translates to:
  /// **'Siempre Oscuro'**
  String get siempreOscuro;

  /// No description provided for @siguiente.
  ///
  /// In es, this message translates to:
  /// **'Siguiente'**
  String get siguiente;

  /// No description provided for @siguientePaso.
  ///
  /// In es, this message translates to:
  /// **'Siguiente paso'**
  String get siguientePaso;

  /// No description provided for @siguiente2.
  ///
  /// In es, this message translates to:
  /// **'Siguiente:'**
  String get siguiente2;

  /// No description provided for @simbolo.
  ///
  /// In es, this message translates to:
  /// **'Símbolo'**
  String get simbolo;

  /// No description provided for @sinAjustesParaVar.
  ///
  /// In es, this message translates to:
  /// **'Sin ajustes para «{v0}»'**
  String sinAjustesParaVar(String v0);

  /// No description provided for @sinCategoria.
  ///
  /// In es, this message translates to:
  /// **'Sin categoría'**
  String get sinCategoria;

  /// No description provided for @sinCoincidencias.
  ///
  /// In es, this message translates to:
  /// **'Sin coincidencias'**
  String get sinCoincidencias;

  /// No description provided for @sinConexionAInternetLasVentas.
  ///
  /// In es, this message translates to:
  /// **'Sin conexión a internet. Las ventas se guardarán en tu dispositivo.'**
  String get sinConexionAInternetLasVentas;

  /// No description provided for @sinConexionAunPuedesSeguirOperando.
  ///
  /// In es, this message translates to:
  /// **'Sin conexión aún. Puedes seguir operando en modo local offline.'**
  String get sinConexionAunPuedesSeguirOperando;

  /// No description provided for @sinConfigurar.
  ///
  /// In es, this message translates to:
  /// **'Sin configurar'**
  String get sinConfigurar;

  /// No description provided for @sinCreditosProximosAVencer.
  ///
  /// In es, this message translates to:
  /// **'Sin créditos próximos a vencer.'**
  String get sinCreditosProximosAVencer;

  /// No description provided for @sinDatosParaEsteCriterio.
  ///
  /// In es, this message translates to:
  /// **'Sin datos para este criterio.'**
  String get sinDatosParaEsteCriterio;

  /// No description provided for @sinDescripcion.
  ///
  /// In es, this message translates to:
  /// **'Sin descripción'**
  String get sinDescripcion;

  /// No description provided for @sinDocumentosAqui.
  ///
  /// In es, this message translates to:
  /// **'Sin documentos aquí'**
  String get sinDocumentosAqui;

  /// No description provided for @sinEventosRecientesRegistrados.
  ///
  /// In es, this message translates to:
  /// **'Sin eventos recientes registrados.'**
  String get sinEventosRecientesRegistrados;

  /// No description provided for @sinFacturasRegistradas.
  ///
  /// In es, this message translates to:
  /// **'Sin facturas registradas.'**
  String get sinFacturasRegistradas;

  /// No description provided for @sinFecha.
  ///
  /// In es, this message translates to:
  /// **'Sin fecha'**
  String get sinFecha;

  /// No description provided for @sinImagen.
  ///
  /// In es, this message translates to:
  /// **'Sin imagen'**
  String get sinImagen;

  /// No description provided for @sinInternetPosOperandoEnModo.
  ///
  /// In es, this message translates to:
  /// **'Sin internet: POS operando en modo Offline. Tus ventas se guardarán localmente.'**
  String get sinInternetPosOperandoEnModo;

  /// No description provided for @sinMarca.
  ///
  /// In es, this message translates to:
  /// **'Sin marca'**
  String get sinMarca;

  /// No description provided for @sinMovimientosRecientesEnEstaSede.
  ///
  /// In es, this message translates to:
  /// **'Sin movimientos recientes en esta sede.'**
  String get sinMovimientosRecientesEnEstaSede;

  /// No description provided for @sinMovimientosRecientes.
  ///
  /// In es, this message translates to:
  /// **'Sin movimientos recientes.'**
  String get sinMovimientosRecientes;

  /// No description provided for @sinNegociosRegistradosAun.
  ///
  /// In es, this message translates to:
  /// **'Sin negocios registrados aún'**
  String get sinNegociosRegistradosAun;

  /// No description provided for @sinSedeActiva.
  ///
  /// In es, this message translates to:
  /// **'Sin sede activa'**
  String get sinSedeActiva;

  /// No description provided for @sinStock.
  ///
  /// In es, this message translates to:
  /// **'Sin stock'**
  String get sinStock;

  /// No description provided for @sinVentasRegistradasEnElPeriodo.
  ///
  /// In es, this message translates to:
  /// **'Sin ventas registradas en el periodo.'**
  String get sinVentasRegistradasEnElPeriodo;

  /// No description provided for @sincronizadas.
  ///
  /// In es, this message translates to:
  /// **'sincronizadas'**
  String get sincronizadas;

  /// No description provided for @sincronizadoEntreWebAppEscritorioWindows.
  ///
  /// In es, this message translates to:
  /// **'Sincronizado entre Web, App Escritorio Windows y Android'**
  String get sincronizadoEntreWebAppEscritorioWindows;

  /// No description provided for @sincronizadosVarRangosDeNumeracionDesde.
  ///
  /// In es, this message translates to:
  /// **'Sincronizados {v0} rangos de numeración desde Factus.'**
  String sincronizadosVarRangosDeNumeracionDesde(String v0);

  /// No description provided for @sincronizadosVarRangosFactusEnVar.
  ///
  /// In es, this message translates to:
  /// **'Sincronizados {v0} rangos Factus en {v1} sedes.'**
  String sincronizadosVarRangosFactusEnVar(String v0, String v1);

  /// No description provided for @sincronizandoIndicadores.
  ///
  /// In es, this message translates to:
  /// **'Sincronizando indicadores...'**
  String get sincronizandoIndicadores;

  /// No description provided for @sincronizandoPendientes.
  ///
  /// In es, this message translates to:
  /// **'Sincronizando pendientes'**
  String get sincronizandoPendientes;

  /// No description provided for @sincronizandoTuSesion.
  ///
  /// In es, this message translates to:
  /// **'Sincronizando tu sesión...'**
  String get sincronizandoTuSesion;

  /// No description provided for @sincronizando.
  ///
  /// In es, this message translates to:
  /// **'Sincronizando...'**
  String get sincronizando;

  /// No description provided for @sincronizarVar.
  ///
  /// In es, this message translates to:
  /// **'Sincronizar ({v0})'**
  String sincronizarVar(String v0);

  /// No description provided for @sincronizarAhora.
  ///
  /// In es, this message translates to:
  /// **'Sincronizar ahora'**
  String get sincronizarAhora;

  /// No description provided for @sincronizarCopiaLocalParaModoOffline.
  ///
  /// In es, this message translates to:
  /// **'Sincronizar copia local para modo Offline ({v0} en caché)'**
  String sincronizarCopiaLocalParaModoOffline(String v0);

  /// No description provided for @sincronizarRangosVarSedes.
  ///
  /// In es, this message translates to:
  /// **'Sincronizar Rangos ({v0} sedes)'**
  String sincronizarRangosVarSedes(String v0);

  /// No description provided for @sincronizarRangosFactus.
  ///
  /// In es, this message translates to:
  /// **'Sincronizar Rangos Factus'**
  String get sincronizarRangosFactus;

  /// No description provided for @sistema.
  ///
  /// In es, this message translates to:
  /// **'Sistema'**
  String get sistema;

  /// No description provided for @sistemaManual.
  ///
  /// In es, this message translates to:
  /// **'Sistema / Manual'**
  String get sistemaManual;

  /// No description provided for @sistemaEIa.
  ///
  /// In es, this message translates to:
  /// **'Sistema e IA'**
  String get sistemaEIa;

  /// No description provided for @skuCodigo.
  ///
  /// In es, this message translates to:
  /// **'SKU / Código'**
  String get skuCodigo;

  /// No description provided for @sku0001.
  ///
  /// In es, this message translates to:
  /// **'SKU-0001'**
  String get sku0001;

  /// No description provided for @sku001.
  ///
  /// In es, this message translates to:
  /// **'SKU-001'**
  String get sku001;

  /// No description provided for @skuVar.
  ///
  /// In es, this message translates to:
  /// **'SKU: {v0}'**
  String skuVar(String v0);

  /// No description provided for @slugWhiteLabel.
  ///
  /// In es, this message translates to:
  /// **'Slug White-Label'**
  String get slugWhiteLabel;

  /// No description provided for @slugWhiteLabelLoginPropio.
  ///
  /// In es, this message translates to:
  /// **'Slug White-Label (Login propio)'**
  String get slugWhiteLabelLoginPropio;

  /// No description provided for @smtpGmailComSmtpZohoCom.
  ///
  /// In es, this message translates to:
  /// **'smtp.gmail.com / smtp.zoho.com'**
  String get smtpGmailComSmtpZohoCom;

  /// No description provided for @sobrescribirImpuestoParaEstaSede.
  ///
  /// In es, this message translates to:
  /// **'Sobrescribir impuesto para esta sede'**
  String get sobrescribirImpuestoParaEstaSede;

  /// No description provided for @sobrescribirTextosYColorDeRecibo.
  ///
  /// In es, this message translates to:
  /// **'Sobrescribir textos y color de recibo en esta sede'**
  String get sobrescribirTextosYColorDeRecibo;

  /// No description provided for @softwareIdDian.
  ///
  /// In es, this message translates to:
  /// **'Software ID (DIAN)'**
  String get softwareIdDian;

  /// No description provided for @softwarePin.
  ///
  /// In es, this message translates to:
  /// **'Software PIN'**
  String get softwarePin;

  /// No description provided for @solido.
  ///
  /// In es, this message translates to:
  /// **'Sólido'**
  String get solido;

  /// No description provided for @soloCatalogoStock.
  ///
  /// In es, this message translates to:
  /// **'Solo Catálogo / Stock'**
  String get soloCatalogoStock;

  /// No description provided for @soloConsulta2.
  ///
  /// In es, this message translates to:
  /// **'Solo consulta'**
  String get soloConsulta2;

  /// No description provided for @soloConsultaDeStock.
  ///
  /// In es, this message translates to:
  /// **'Solo Consulta de Stock'**
  String get soloConsultaDeStock;

  /// No description provided for @soloLectura.
  ///
  /// In es, this message translates to:
  /// **'Solo lectura'**
  String get soloLectura;

  /// No description provided for @soloTablaCruzada.
  ///
  /// In es, this message translates to:
  /// **'Solo Tabla Cruzada'**
  String get soloTablaCruzada;

  /// No description provided for @soporteYAdministracionComercialAlfredojoseperezmeza124Gmail.
  ///
  /// In es, this message translates to:
  /// **'Soporte y administración comercial: alfredojoseperezmeza124@gmail.com · +57 310 369 0094'**
  String get soporteYAdministracionComercialAlfredojoseperezmeza124Gmail;

  /// No description provided for @staff.
  ///
  /// In es, this message translates to:
  /// **'Staff'**
  String get staff;

  /// No description provided for @stock3.
  ///
  /// In es, this message translates to:
  /// **'Stock'**
  String get stock3;

  /// No description provided for @stockActualizado.
  ///
  /// In es, this message translates to:
  /// **'Stock actualizado'**
  String get stockActualizado;

  /// No description provided for @stockBajo.
  ///
  /// In es, this message translates to:
  /// **'Stock bajo'**
  String get stockBajo;

  /// No description provided for @stockCritico.
  ///
  /// In es, this message translates to:
  /// **'Stock Crítico'**
  String get stockCritico;

  /// No description provided for @stockCritico2.
  ///
  /// In es, this message translates to:
  /// **'Stock crítico ('**
  String get stockCritico2;

  /// No description provided for @stockCriticoVar.
  ///
  /// In es, this message translates to:
  /// **'Stock crítico ({v0})'**
  String stockCriticoVar(String v0);

  /// No description provided for @stockDisponible.
  ///
  /// In es, this message translates to:
  /// **'Stock Disponible'**
  String get stockDisponible;

  /// No description provided for @stockInicial.
  ///
  /// In es, this message translates to:
  /// **'Stock Inicial'**
  String get stockInicial;

  /// No description provided for @stockMaximoAlcanzadoParaEsteLote.
  ///
  /// In es, this message translates to:
  /// **'Stock máximo alcanzado para este lote'**
  String get stockMaximoAlcanzadoParaEsteLote;

  /// No description provided for @stockTotal.
  ///
  /// In es, this message translates to:
  /// **'Stock Total'**
  String get stockTotal;

  /// No description provided for @stockUnidades.
  ///
  /// In es, this message translates to:
  /// **'Stock Unidades'**
  String get stockUnidades;

  /// No description provided for @stockYLotesEnVivo.
  ///
  /// In es, this message translates to:
  /// **'Stock y lotes en vivo'**
  String get stockYLotesEnVivo;

  /// No description provided for @stripeGlobalTarjetasApplePay.
  ///
  /// In es, this message translates to:
  /// **'Stripe (Global · Tarjetas / Apple Pay)'**
  String get stripeGlobalTarjetasApplePay;

  /// No description provided for @suave.
  ///
  /// In es, this message translates to:
  /// **'Suave'**
  String get suave;

  /// No description provided for @suave16px.
  ///
  /// In es, this message translates to:
  /// **'Suave (16px)'**
  String get suave16px;

  /// No description provided for @suaves.
  ///
  /// In es, this message translates to:
  /// **'Suaves'**
  String get suaves;

  /// No description provided for @subdominioCopiadoVar.
  ///
  /// In es, this message translates to:
  /// **'Subdominio copiado: {v0}'**
  String subdominioCopiadoVar(String v0);

  /// No description provided for @subdominioPropioDelCliente.
  ///
  /// In es, this message translates to:
  /// **'Subdominio propio del cliente'**
  String get subdominioPropioDelCliente;

  /// No description provided for @subiendoFoto.
  ///
  /// In es, this message translates to:
  /// **'Subiendo foto...'**
  String get subiendoFoto;

  /// No description provided for @subiendoLogo.
  ///
  /// In es, this message translates to:
  /// **'Subiendo logo...'**
  String get subiendoLogo;

  /// No description provided for @subiendo.
  ///
  /// In es, this message translates to:
  /// **'Subiendo...'**
  String get subiendo;

  /// No description provided for @subir.
  ///
  /// In es, this message translates to:
  /// **'Subir'**
  String get subir;

  /// No description provided for @subirP12AVarSedes.
  ///
  /// In es, this message translates to:
  /// **'Subir .p12 a {v0} sedes'**
  String subirP12AVarSedes(String v0);

  /// No description provided for @subirArchivoDeLogo.
  ///
  /// In es, this message translates to:
  /// **'Subir archivo de logo'**
  String get subirArchivoDeLogo;

  /// No description provided for @subirFirmaPng.
  ///
  /// In es, this message translates to:
  /// **'Subir Firma PNG'**
  String get subirFirmaPng;

  /// No description provided for @subirFotoDelRepuesto.
  ///
  /// In es, this message translates to:
  /// **'Subir foto del repuesto'**
  String get subirFotoDelRepuesto;

  /// No description provided for @subirImagenPropia.
  ///
  /// In es, this message translates to:
  /// **'Subir imagen propia'**
  String get subirImagenPropia;

  /// No description provided for @subirLogo.
  ///
  /// In es, this message translates to:
  /// **'Subir logo'**
  String get subirLogo;

  /// No description provided for @subirLogo2.
  ///
  /// In es, this message translates to:
  /// **'Subir Logo'**
  String get subirLogo2;

  /// No description provided for @subirLogoDeSede.
  ///
  /// In es, this message translates to:
  /// **'Subir logo de sede'**
  String get subirLogoDeSede;

  /// No description provided for @subirSelloPng.
  ///
  /// In es, this message translates to:
  /// **'Subir Sello PNG'**
  String get subirSelloPng;

  /// No description provided for @subirYVerificarP12.
  ///
  /// In es, this message translates to:
  /// **'Subir y Verificar .p12'**
  String get subirYVerificarP12;

  /// No description provided for @subtitulo.
  ///
  /// In es, this message translates to:
  /// **'Subtítulo'**
  String get subtitulo;

  /// No description provided for @subtituloDescripcionDePortada.
  ///
  /// In es, this message translates to:
  /// **'Subtítulo / descripción de portada'**
  String get subtituloDescripcionDePortada;

  /// No description provided for @subtituloDelFormulario.
  ///
  /// In es, this message translates to:
  /// **'Subtítulo del formulario'**
  String get subtituloDelFormulario;

  /// No description provided for @sueltaEnEsquina.
  ///
  /// In es, this message translates to:
  /// **'Suelta en esquina'**
  String get sueltaEnEsquina;

  /// No description provided for @sumaTotalValor.
  ///
  /// In es, this message translates to:
  /// **'Suma Total (\$ / Valor)'**
  String get sumaTotalValor;

  /// No description provided for @superadmin.
  ///
  /// In es, this message translates to:
  /// **'SuperAdmin'**
  String get superadmin;

  /// No description provided for @superadministradorDePlataforma.
  ///
  /// In es, this message translates to:
  /// **'Superadministrador de Plataforma'**
  String get superadministradorDePlataforma;

  /// No description provided for @suscripcionMensualCopilotoIaMunequitoFlotante.
  ///
  /// In es, this message translates to:
  /// **'Suscripción Mensual — Copiloto IA (Muñequito Flotante)'**
  String get suscripcionMensualCopilotoIaMunequitoFlotante;

  /// No description provided for @suscripcionSaasActiva.
  ///
  /// In es, this message translates to:
  /// **'Suscripción SaaS Activa'**
  String get suscripcionSaasActiva;

  /// No description provided for @suscripcionSaasCompletaMensualOAnual.
  ///
  /// In es, this message translates to:
  /// **'Suscripción SaaS Completa (Mensual o Anual):'**
  String get suscripcionSaasCompletaMensualOAnual;

  /// No description provided for @suspendido.
  ///
  /// In es, this message translates to:
  /// **'Suspendido'**
  String get suspendido;

  /// No description provided for @tableroOperativo.
  ///
  /// In es, this message translates to:
  /// **'TABLERO OPERATIVO'**
  String get tableroOperativo;

  /// No description provided for @talla.
  ///
  /// In es, this message translates to:
  /// **'Talla'**
  String get talla;

  /// No description provided for @tamanoDeEtiqueta.
  ///
  /// In es, this message translates to:
  /// **'Tamaño de etiqueta'**
  String get tamanoDeEtiqueta;

  /// No description provided for @tamanoDeLetraDelSistema.
  ///
  /// In es, this message translates to:
  /// **'Tamaño de letra del sistema'**
  String get tamanoDeLetraDelSistema;

  /// No description provided for @tamanoDelRolloTermico.
  ///
  /// In es, this message translates to:
  /// **'Tamaño del rollo térmico'**
  String get tamanoDelRolloTermico;

  /// No description provided for @tamanoLetra.
  ///
  /// In es, this message translates to:
  /// **'Tamaño letra'**
  String get tamanoLetra;

  /// No description provided for @tambienAgregarALosSiguientesNegocios.
  ///
  /// In es, this message translates to:
  /// **'También agregar a los siguientes negocios'**
  String get tambienAgregarALosSiguientesNegocios;

  /// No description provided for @tarifa.
  ///
  /// In es, this message translates to:
  /// **'Tarifa'**
  String get tarifa;

  /// No description provided for @tarifa2.
  ///
  /// In es, this message translates to:
  /// **'Tarifa (%)'**
  String get tarifa2;

  /// No description provided for @tarifaAplicadaAutomaticamenteVar.
  ///
  /// In es, this message translates to:
  /// **'Tarifa aplicada automáticamente: {v0}'**
  String tarifaAplicadaAutomaticamenteVar(String v0);

  /// No description provided for @tarifaAplicada.
  ///
  /// In es, this message translates to:
  /// **'Tarifa aplicada:'**
  String get tarifaAplicada;

  /// No description provided for @tarifaCliente.
  ///
  /// In es, this message translates to:
  /// **'Tarifa cliente'**
  String get tarifaCliente;

  /// No description provided for @tarifaPorDefecto.
  ///
  /// In es, this message translates to:
  /// **'Tarifa por defecto (%)'**
  String get tarifaPorDefecto;

  /// No description provided for @tarifaPorDefectoDelNegocio.
  ///
  /// In es, this message translates to:
  /// **'Tarifa por defecto del negocio'**
  String get tarifaPorDefectoDelNegocio;

  /// No description provided for @tarjeta.
  ///
  /// In es, this message translates to:
  /// **'Tarjeta'**
  String get tarjeta;

  /// No description provided for @tarjetasClaro.
  ///
  /// In es, this message translates to:
  /// **'Tarjetas (Claro)'**
  String get tarjetasClaro;

  /// No description provided for @tarjetasOscuro.
  ///
  /// In es, this message translates to:
  /// **'Tarjetas (Oscuro)'**
  String get tarjetasOscuro;

  /// No description provided for @tarjetasClaro2.
  ///
  /// In es, this message translates to:
  /// **'Tarjetas claro'**
  String get tarjetasClaro2;

  /// No description provided for @tarjetasDeOperacionComercialYModulos.
  ///
  /// In es, this message translates to:
  /// **'Tarjetas de operación comercial y módulos'**
  String get tarjetasDeOperacionComercialYModulos;

  /// No description provided for @tarjetasOscuro2.
  ///
  /// In es, this message translates to:
  /// **'Tarjetas oscuro'**
  String get tarjetasOscuro2;

  /// No description provided for @tecnicoMecanicoAsignado.
  ///
  /// In es, this message translates to:
  /// **'Técnico / Mecánico asignado'**
  String get tecnicoMecanicoAsignado;

  /// No description provided for @tecnologiaYElectronica.
  ///
  /// In es, this message translates to:
  /// **'Tecnología y Electrónica'**
  String get tecnologiaYElectronica;

  /// No description provided for @telefono.
  ///
  /// In es, this message translates to:
  /// **'Teléfono'**
  String get telefono;

  /// No description provided for @telefonoOpcional.
  ///
  /// In es, this message translates to:
  /// **'Teléfono (Opcional)'**
  String get telefonoOpcional;

  /// No description provided for @telefonoWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Teléfono / WhatsApp'**
  String get telefonoWhatsapp;

  /// No description provided for @temaAccesibilidad.
  ///
  /// In es, this message translates to:
  /// **'Tema & Accesibilidad'**
  String get temaAccesibilidad;

  /// No description provided for @temaPersonalizacion.
  ///
  /// In es, this message translates to:
  /// **'Tema & Personalización'**
  String get temaPersonalizacion;

  /// No description provided for @temaYAcceso.
  ///
  /// In es, this message translates to:
  /// **'Tema y Acceso'**
  String get temaYAcceso;

  /// No description provided for @temaYPersonalizacionDelSistema.
  ///
  /// In es, this message translates to:
  /// **'Tema y personalización del sistema'**
  String get temaYPersonalizacionDelSistema;

  /// No description provided for @temaLiquidGlassYAccesibilidad.
  ///
  /// In es, this message translates to:
  /// **'Tema, Liquid Glass y accesibilidad'**
  String get temaLiquidGlassYAccesibilidad;

  /// No description provided for @tenantsConIa.
  ///
  /// In es, this message translates to:
  /// **'Tenants con IA'**
  String get tenantsConIa;

  /// No description provided for @tendenciasEnLaVistaDeAnalitica.
  ///
  /// In es, this message translates to:
  /// **'Tendencias en la vista de Analítica BI'**
  String get tendenciasEnLaVistaDeAnalitica;

  /// No description provided for @terminosDeServicioSaas.
  ///
  /// In es, this message translates to:
  /// **'Términos de Servicio SaaS'**
  String get terminosDeServicioSaas;

  /// No description provided for @terminosDelServicio.
  ///
  /// In es, this message translates to:
  /// **'Términos del servicio'**
  String get terminosDelServicio;

  /// No description provided for @terminosYCondicionesDeUso360partes.
  ///
  /// In es, this message translates to:
  /// **'Términos y Condiciones de Uso — 360PARTES Cloud ERP'**
  String get terminosYCondicionesDeUso360partes;

  /// No description provided for @terminosYCondicionesDelDocumento.
  ///
  /// In es, this message translates to:
  /// **'Términos y condiciones del documento'**
  String get terminosYCondicionesDelDocumento;

  /// No description provided for @testsetidHabilitacion.
  ///
  /// In es, this message translates to:
  /// **'TestSetId (Habilitación)'**
  String get testsetidHabilitacion;

  /// No description provided for @texto.
  ///
  /// In es, this message translates to:
  /// **'Texto'**
  String get texto;

  /// No description provided for @textoClaro.
  ///
  /// In es, this message translates to:
  /// **'Texto (Claro)'**
  String get textoClaro;

  /// No description provided for @textoOscuro.
  ///
  /// In es, this message translates to:
  /// **'Texto (Oscuro)'**
  String get textoOscuro;

  /// No description provided for @textoClaro2.
  ///
  /// In es, this message translates to:
  /// **'Texto claro'**
  String get textoClaro2;

  /// No description provided for @textoDeCabecera.
  ///
  /// In es, this message translates to:
  /// **'Texto de cabecera'**
  String get textoDeCabecera;

  /// No description provided for @textoDeMarcaDeAgua.
  ///
  /// In es, this message translates to:
  /// **'Texto de marca de agua'**
  String get textoDeMarcaDeAgua;

  /// No description provided for @textoDelBoton.
  ///
  /// In es, this message translates to:
  /// **'Texto del botón'**
  String get textoDelBoton;

  /// No description provided for @textoDelBotonPrincipal.
  ///
  /// In es, this message translates to:
  /// **'Texto del botón principal'**
  String get textoDelBotonPrincipal;

  /// No description provided for @textoOscuro2.
  ///
  /// In es, this message translates to:
  /// **'Texto oscuro'**
  String get textoOscuro2;

  /// No description provided for @ticketPdfFirmaYSello.
  ///
  /// In es, this message translates to:
  /// **'Ticket, PDF, Firma y Sello'**
  String get ticketPdfFirmaYSello;

  /// No description provided for @tiempoReal.
  ///
  /// In es, this message translates to:
  /// **'Tiempo real'**
  String get tiempoReal;

  /// No description provided for @tipo.
  ///
  /// In es, this message translates to:
  /// **'Tipo'**
  String get tipo;

  /// No description provided for @tipoClienteTallerFinal.
  ///
  /// In es, this message translates to:
  /// **'Tipo cliente (Taller / Final)'**
  String get tipoClienteTallerFinal;

  /// No description provided for @tipoDeFondo.
  ///
  /// In es, this message translates to:
  /// **'Tipo de fondo'**
  String get tipoDeFondo;

  /// No description provided for @tipoDeOperacion.
  ///
  /// In es, this message translates to:
  /// **'Tipo de operación'**
  String get tipoDeOperacion;

  /// No description provided for @tipoDocumento.
  ///
  /// In es, this message translates to:
  /// **'Tipo Documento'**
  String get tipoDocumento;

  /// No description provided for @tipoYCliente.
  ///
  /// In es, this message translates to:
  /// **'Tipo y Cliente'**
  String get tipoYCliente;

  /// No description provided for @tipografiaCorporativa.
  ///
  /// In es, this message translates to:
  /// **'Tipografía corporativa'**
  String get tipografiaCorporativa;

  /// No description provided for @titular.
  ///
  /// In es, this message translates to:
  /// **'Titular'**
  String get titular;

  /// No description provided for @titularDeBienvenida.
  ///
  /// In es, this message translates to:
  /// **'Titular de bienvenida'**
  String get titularDeBienvenida;

  /// No description provided for @tituloDelCatalogo.
  ///
  /// In es, this message translates to:
  /// **'Título del catálogo'**
  String get tituloDelCatalogo;

  /// No description provided for @tituloDelFormulario.
  ///
  /// In es, this message translates to:
  /// **'Título del formulario'**
  String get tituloDelFormulario;

  /// No description provided for @todasVar.
  ///
  /// In es, this message translates to:
  /// **'Todas ({v0})'**
  String todasVar(String v0);

  /// No description provided for @todasLasAcciones.
  ///
  /// In es, this message translates to:
  /// **'Todas las acciones'**
  String get todasLasAcciones;

  /// No description provided for @todasLasCategoriasVar.
  ///
  /// In es, this message translates to:
  /// **'Todas las categorías ({v0})'**
  String todasLasCategoriasVar(String v0);

  /// No description provided for @todasLasEntidades.
  ///
  /// In es, this message translates to:
  /// **'Todas las entidades'**
  String get todasLasEntidades;

  /// No description provided for @todasLasMarcasVar.
  ///
  /// In es, this message translates to:
  /// **'Todas las marcas ({v0})'**
  String todasLasMarcasVar(String v0);

  /// No description provided for @todasLasVentas.
  ///
  /// In es, this message translates to:
  /// **'Todas las ventas'**
  String get todasLasVentas;

  /// No description provided for @todasTusSedes.
  ///
  /// In es, this message translates to:
  /// **'Todas tus sedes'**
  String get todasTusSedes;

  /// No description provided for @todoAlDia.
  ///
  /// In es, this message translates to:
  /// **'Todo al día'**
  String get todoAlDia;

  /// No description provided for @todoElHistorico.
  ///
  /// In es, this message translates to:
  /// **'Todo el histórico'**
  String get todoElHistorico;

  /// No description provided for @todoElTiempo.
  ///
  /// In es, this message translates to:
  /// **'Todo el tiempo'**
  String get todoElTiempo;

  /// No description provided for @todoTuInventarioEstaPorEncima.
  ///
  /// In es, this message translates to:
  /// **'Todo tu inventario está por encima del mínimo.'**
  String get todoTuInventarioEstaPorEncima;

  /// No description provided for @todos.
  ///
  /// In es, this message translates to:
  /// **'Todos'**
  String get todos;

  /// No description provided for @todosVar.
  ///
  /// In es, this message translates to:
  /// **'Todos ({v0})'**
  String todosVar(String v0);

  /// No description provided for @todosLosDuenos.
  ///
  /// In es, this message translates to:
  /// **'Todos los dueños'**
  String get todosLosDuenos;

  /// No description provided for @todosLosDuenosYEmpleados.
  ///
  /// In es, this message translates to:
  /// **'Todos los dueños y empleados'**
  String get todosLosDuenosYEmpleados;

  /// No description provided for @todosLosNegocios.
  ///
  /// In es, this message translates to:
  /// **'Todos los negocios'**
  String get todosLosNegocios;

  /// No description provided for @todosTusProductosClientesFacturasE.
  ///
  /// In es, this message translates to:
  /// **'Todos tus productos, clientes, facturas e historial siguen 100% intactos'**
  String get todosTusProductosClientesFacturasE;

  /// No description provided for @tomaAutomaticamenteTuMarcaColoresY.
  ///
  /// In es, this message translates to:
  /// **'toma automáticamente tu marca, colores y logo.'**
  String get tomaAutomaticamenteTuMarcaColoresY;

  /// No description provided for @topProductos.
  ///
  /// In es, this message translates to:
  /// **'Top Productos'**
  String get topProductos;

  /// No description provided for @topVentas.
  ///
  /// In es, this message translates to:
  /// **'Top Ventas'**
  String get topVentas;

  /// No description provided for @topeDescuentoEncargados.
  ///
  /// In es, this message translates to:
  /// **'Tope descuento encargados (%)'**
  String get topeDescuentoEncargados;

  /// No description provided for @topeMaximoDeDescuentoPos.
  ///
  /// In es, this message translates to:
  /// **'Tope máximo de descuento POS (%)'**
  String get topeMaximoDeDescuentoPos;

  /// No description provided for @topeUsos.
  ///
  /// In es, this message translates to:
  /// **'Tope usos'**
  String get topeUsos;

  /// No description provided for @total.
  ///
  /// In es, this message translates to:
  /// **'Total'**
  String get total;

  /// No description provided for @totalACobrar.
  ///
  /// In es, this message translates to:
  /// **'Total a cobrar'**
  String get totalACobrar;

  /// No description provided for @totalACobrar2.
  ///
  /// In es, this message translates to:
  /// **'Total a Cobrar'**
  String get totalACobrar2;

  /// No description provided for @totalAPagar.
  ///
  /// In es, this message translates to:
  /// **'Total a pagar'**
  String get totalAPagar;

  /// No description provided for @totalAReembolsar.
  ///
  /// In es, this message translates to:
  /// **'Total a Reembolsar'**
  String get totalAReembolsar;

  /// No description provided for @totalDeLaVenta.
  ///
  /// In es, this message translates to:
  /// **'Total de la Venta'**
  String get totalDeLaVenta;

  /// No description provided for @totalDescuentos.
  ///
  /// In es, this message translates to:
  /// **'Total Descuentos'**
  String get totalDescuentos;

  /// No description provided for @totalEstimado.
  ///
  /// In es, this message translates to:
  /// **'Total estimado'**
  String get totalEstimado;

  /// No description provided for @totalVendido.
  ///
  /// In es, this message translates to:
  /// **'Total vendido'**
  String get totalVendido;

  /// No description provided for @total2.
  ///
  /// In es, this message translates to:
  /// **'Total:'**
  String get total2;

  /// No description provided for @totalVar.
  ///
  /// In es, this message translates to:
  /// **'Total: {v0}'**
  String totalVar(String v0);

  /// No description provided for @totalesConsolidados.
  ///
  /// In es, this message translates to:
  /// **'TOTALES CONSOLIDADOS'**
  String get totalesConsolidados;

  /// No description provided for @totales.
  ///
  /// In es, this message translates to:
  /// **'totales.'**
  String get totales;

  /// No description provided for @trabajandoConDatosLocalesVarVistas.
  ///
  /// In es, this message translates to:
  /// **'Trabajando con datos locales ({v0} vistas en caché){v1}'**
  String trabajandoConDatosLocalesVarVistas(String v0, String v1);

  /// No description provided for @transacciones.
  ///
  /// In es, this message translates to:
  /// **'Transacciones'**
  String get transacciones;

  /// No description provided for @transf.
  ///
  /// In es, this message translates to:
  /// **'Transf.'**
  String get transf;

  /// No description provided for @tuComprobanteQuedoRegistradoAutomaticamenteEn.
  ///
  /// In es, this message translates to:
  /// **'Tu comprobante quedó registrado automáticamente en {v0}.'**
  String tuComprobanteQuedoRegistradoAutomaticamenteEn(String v0);

  /// No description provided for @tuConfiguracionExigeQueElCliente.
  ///
  /// In es, this message translates to:
  /// **'Tu configuración exige que el cliente tenga Cédula / NIT registrado.'**
  String get tuConfiguracionExigeQueElCliente;

  /// No description provided for @tuConfiguracionExigeSeleccionarUnCliente.
  ///
  /// In es, this message translates to:
  /// **'Tu configuración exige seleccionar un cliente registrado antes de cobrar.'**
  String get tuConfiguracionExigeSeleccionarUnCliente;

  /// No description provided for @tuNegocio.
  ///
  /// In es, this message translates to:
  /// **'Tu Negocio'**
  String get tuNegocio;

  /// No description provided for @tuNombre.
  ///
  /// In es, this message translates to:
  /// **'Tu nombre *'**
  String get tuNombre;

  /// No description provided for @tuOrdenEstaVacia.
  ///
  /// In es, this message translates to:
  /// **'Tu orden está vacía'**
  String get tuOrdenEstaVacia;

  /// No description provided for @tuPedidoVar.
  ///
  /// In es, this message translates to:
  /// **'Tu Pedido ({v0})'**
  String tuPedidoVar(String v0);

  /// No description provided for @tuPedidoEstaVacioAgregaProductos.
  ///
  /// In es, this message translates to:
  /// **'Tu pedido está vacío. Agrega productos del catálogo.'**
  String get tuPedidoEstaVacioAgregaProductos;

  /// No description provided for @tuSuscripcionDe360partesRequiereRenovacion.
  ///
  /// In es, this message translates to:
  /// **'Tu suscripción de 360PARTES requiere renovación'**
  String get tuSuscripcionDe360partesRequiereRenovacion;

  /// No description provided for @tuSuscripcionSaas.
  ///
  /// In es, this message translates to:
  /// **'tu suscripción SaaS'**
  String get tuSuscripcionSaas;

  /// No description provided for @tuSuscripcionSaasVence.
  ///
  /// In es, this message translates to:
  /// **'Tu suscripción SaaS vence'**
  String get tuSuscripcionSaasVence;

  /// No description provided for @tuWhatsappTelefono.
  ///
  /// In es, this message translates to:
  /// **'Tu WhatsApp / Teléfono'**
  String get tuWhatsappTelefono;

  /// No description provided for @tusDatosSiemprePermanecen100Seguros.
  ///
  /// In es, this message translates to:
  /// **'Tus datos siempre permanecen 100% seguros.'**
  String get tusDatosSiemprePermanecen100Seguros;

  /// No description provided for @tusModulosAddOn.
  ///
  /// In es, this message translates to:
  /// **'tus módulos Add-on'**
  String get tusModulosAddOn;

  /// No description provided for @tusModulosAddOnVencen.
  ///
  /// In es, this message translates to:
  /// **'Tus módulos Add-on vencen'**
  String get tusModulosAddOnVencen;

  /// No description provided for @ubicaEstaSedeEnOpenstreetmapPara.
  ///
  /// In es, this message translates to:
  /// **'Ubica esta sede en OpenStreetMap para búsquedas de stock cercano y facturación DIAN/Factus.'**
  String get ubicaEstaSedeEnOpenstreetmapPara;

  /// No description provided for @ubicaTusSedesEnOpenstreetmapY.
  ///
  /// In es, this message translates to:
  /// **'Ubica tus sedes en OpenStreetMap y encuentra stock disponible ordenado por distancia real.'**
  String get ubicaTusSedesEnOpenstreetmapY;

  /// No description provided for @ubicacion.
  ///
  /// In es, this message translates to:
  /// **'Ubicación'**
  String get ubicacion;

  /// No description provided for @ubicacionAproximadaDetectadaPuedesHacerClic.
  ///
  /// In es, this message translates to:
  /// **'Ubicación aproximada detectada. Puedes hacer clic en el mapa para ajustar el pin.'**
  String get ubicacionAproximadaDetectadaPuedesHacerClic;

  /// No description provided for @ubicacionAproximadaPorRed.
  ///
  /// In es, this message translates to:
  /// **'ubicación aproximada por red'**
  String get ubicacionAproximadaPorRed;

  /// No description provided for @ubicacionAproximadaPorRed2.
  ///
  /// In es, this message translates to:
  /// **'Ubicación aproximada por red'**
  String get ubicacionAproximadaPorRed2;

  /// No description provided for @ubicacionDeSede.
  ///
  /// In es, this message translates to:
  /// **'Ubicación de Sede'**
  String get ubicacionDeSede;

  /// No description provided for @ubicacionDetectadaPorRedVarPuedes.
  ///
  /// In es, this message translates to:
  /// **'Ubicación detectada por red: {v0}. Puedes afinar el pin haciendo clic en el mapa.'**
  String ubicacionDetectadaPorRedVarPuedes(String v0);

  /// No description provided for @ubicacionGeograficaDeLaSedeGuardada.
  ///
  /// In es, this message translates to:
  /// **'Ubicación geográfica de la sede guardada.'**
  String get ubicacionGeograficaDeLaSedeGuardada;

  /// No description provided for @ubicacionGpsRealDetectada.
  ///
  /// In es, this message translates to:
  /// **'Ubicación GPS real detectada.'**
  String get ubicacionGpsRealDetectada;

  /// No description provided for @ubicacionGuardadaParaLaSedeVar.
  ///
  /// In es, this message translates to:
  /// **'Ubicación guardada para la sede \"{v0}\".'**
  String ubicacionGuardadaParaLaSedeVar(String v0);

  /// No description provided for @ubicando.
  ///
  /// In es, this message translates to:
  /// **'Ubicando...'**
  String get ubicando;

  /// No description provided for @ubicar.
  ///
  /// In es, this message translates to:
  /// **'Ubicar'**
  String get ubicar;

  /// No description provided for @ultimoAno.
  ///
  /// In es, this message translates to:
  /// **'Último año'**
  String get ultimoAno;

  /// No description provided for @ultimos15Dias.
  ///
  /// In es, this message translates to:
  /// **'Últimos 15 días'**
  String get ultimos15Dias;

  /// No description provided for @ultimos30Dias.
  ///
  /// In es, this message translates to:
  /// **'Últimos 30 días'**
  String get ultimos30Dias;

  /// No description provided for @ultimos7Dias.
  ///
  /// In es, this message translates to:
  /// **'Últimos 7 días'**
  String get ultimos7Dias;

  /// No description provided for @ultimos90Dias.
  ///
  /// In es, this message translates to:
  /// **'Últimos 90 días'**
  String get ultimos90Dias;

  /// No description provided for @ultimosMovimientosYVentasEnVivo.
  ///
  /// In es, this message translates to:
  /// **'Últimos movimientos y ventas en vivo'**
  String get ultimosMovimientosYVentasEnVivo;

  /// No description provided for @umbral.
  ///
  /// In es, this message translates to:
  /// **'Umbral (%):'**
  String get umbral;

  /// No description provided for @umbralStockBajo.
  ///
  /// In es, this message translates to:
  /// **'Umbral stock bajo'**
  String get umbralStockBajo;

  /// No description provided for @un.
  ///
  /// In es, this message translates to:
  /// **'un'**
  String get un;

  /// No description provided for @unicamenteATusEmpleados.
  ///
  /// In es, this message translates to:
  /// **'únicamente a tus empleados'**
  String get unicamenteATusEmpleados;

  /// No description provided for @unicamenteConsultaDisponibilidadYPreciosDe.
  ///
  /// In es, this message translates to:
  /// **'Únicamente consulta disponibilidad y precios de venta entre negocios.'**
  String get unicamenteConsultaDisponibilidadYPreciosDe;

  /// No description provided for @unidad.
  ///
  /// In es, this message translates to:
  /// **'unidad'**
  String get unidad;

  /// No description provided for @unidades.
  ///
  /// In es, this message translates to:
  /// **'unidades'**
  String get unidades;

  /// No description provided for @unidadesDeMedida.
  ///
  /// In es, this message translates to:
  /// **'Unidades de Medida'**
  String get unidadesDeMedida;

  /// No description provided for @unidadesEnStock.
  ///
  /// In es, this message translates to:
  /// **'Unidades en stock'**
  String get unidadesEnStock;

  /// No description provided for @unidadesEnStock2.
  ///
  /// In es, this message translates to:
  /// **'Unidades en Stock'**
  String get unidadesEnStock2;

  /// No description provided for @urlDeAccesoPersonalizadoParaTu.
  ///
  /// In es, this message translates to:
  /// **'URL de acceso personalizado para tu equipo:'**
  String get urlDeAccesoPersonalizadoParaTu;

  /// No description provided for @urlDeWebhookCopiada.
  ///
  /// In es, this message translates to:
  /// **'URL de Webhook copiada'**
  String get urlDeWebhookCopiada;

  /// No description provided for @urlDirectaDelLogo.
  ///
  /// In es, this message translates to:
  /// **'URL directa del logo...'**
  String get urlDirectaDelLogo;

  /// No description provided for @usaColorDeMarca.
  ///
  /// In es, this message translates to:
  /// **'Usa color de marca'**
  String get usaColorDeMarca;

  /// No description provided for @usaTuCorreoRegistrado.
  ///
  /// In es, this message translates to:
  /// **'Usa tu correo registrado'**
  String get usaTuCorreoRegistrado;

  /// No description provided for @usaTuNombreComercialPorDefecto.
  ///
  /// In es, this message translates to:
  /// **'Usa tu nombre comercial por defecto'**
  String get usaTuNombreComercialPorDefecto;

  /// No description provided for @usarComoPasarelaPredeterminada.
  ///
  /// In es, this message translates to:
  /// **'Usar como pasarela predeterminada'**
  String get usarComoPasarelaPredeterminada;

  /// No description provided for @usarLogoGlobal.
  ///
  /// In es, this message translates to:
  /// **'Usar logo global'**
  String get usarLogoGlobal;

  /// No description provided for @usarMiGps.
  ///
  /// In es, this message translates to:
  /// **'Usar mi GPS'**
  String get usarMiGps;

  /// No description provided for @usarMiLogoYColorCorporativo.
  ///
  /// In es, this message translates to:
  /// **'Usar mi logo y color corporativo en correos del sistema (recuperación y avisos)'**
  String get usarMiLogoYColorCorporativo;

  /// No description provided for @usarMiSmtpPropio.
  ///
  /// In es, this message translates to:
  /// **'Usar mi SMTP propio'**
  String get usarMiSmtpPropio;

  /// No description provided for @usarOtroCorreoODocumento.
  ///
  /// In es, this message translates to:
  /// **'Usar otro correo o documento'**
  String get usarOtroCorreoODocumento;

  /// No description provided for @usdDolarEstadounidense.
  ///
  /// In es, this message translates to:
  /// **'USD — Dólar Estadounidense (\$)'**
  String get usdDolarEstadounidense;

  /// No description provided for @usdDolares.
  ///
  /// In es, this message translates to:
  /// **'USD — Dólares'**
  String get usdDolares;

  /// No description provided for @usdDolaresEstadounidenses.
  ///
  /// In es, this message translates to:
  /// **'USD — Dólares Estadounidenses'**
  String get usdDolaresEstadounidenses;

  /// No description provided for @useAnotherEmailId.
  ///
  /// In es, this message translates to:
  /// **'Use another email / ID'**
  String get useAnotherEmailId;

  /// No description provided for @usuario.
  ///
  /// In es, this message translates to:
  /// **'Usuario'**
  String get usuario;

  /// No description provided for @usuarioFactusEmail.
  ///
  /// In es, this message translates to:
  /// **'Usuario Factus (Email)'**
  String get usuarioFactusEmail;

  /// No description provided for @usuarioSmtp.
  ///
  /// In es, this message translates to:
  /// **'Usuario SMTP'**
  String get usuarioSmtp;

  /// No description provided for @usuarioYEmpresa.
  ///
  /// In es, this message translates to:
  /// **'Usuario y Empresa'**
  String get usuarioYEmpresa;

  /// No description provided for @utilidadSobreVentas.
  ///
  /// In es, this message translates to:
  /// **'Utilidad sobre Ventas'**
  String get utilidadSobreVentas;

  /// No description provided for @utilidadVar.
  ///
  /// In es, this message translates to:
  /// **'Utilidad: {v0}'**
  String utilidadVar(String v0);

  /// No description provided for @vaciar.
  ///
  /// In es, this message translates to:
  /// **'Vaciar'**
  String get vaciar;

  /// No description provided for @validaHastaOpcional.
  ///
  /// In es, this message translates to:
  /// **'Válida hasta (opcional)'**
  String get validaHastaOpcional;

  /// No description provided for @validaQueElClienteElegidoTenga.
  ///
  /// In es, this message translates to:
  /// **'Valida que el cliente elegido tenga documento registrado antes de emitir la venta.'**
  String get validaQueElClienteElegidoTenga;

  /// No description provided for @valor.
  ///
  /// In es, this message translates to:
  /// **'Valor'**
  String get valor;

  /// No description provided for @valor1Punto.
  ///
  /// In es, this message translates to:
  /// **'Valor 1 punto (\$)'**
  String get valor1Punto;

  /// No description provided for @valorAntes.
  ///
  /// In es, this message translates to:
  /// **'Valor ANTES'**
  String get valorAntes;

  /// No description provided for @valorComercial.
  ///
  /// In es, this message translates to:
  /// **'Valor Comercial'**
  String get valorComercial;

  /// No description provided for @valorComercialInventario.
  ///
  /// In es, this message translates to:
  /// **'Valor comercial inventario'**
  String get valorComercialInventario;

  /// No description provided for @valorComercialVar.
  ///
  /// In es, this message translates to:
  /// **'Valor comercial: {v0}'**
  String valorComercialVar(String v0);

  /// No description provided for @valorDespues.
  ///
  /// In es, this message translates to:
  /// **'Valor DESPUÉS'**
  String get valorDespues;

  /// No description provided for @valorInv.
  ///
  /// In es, this message translates to:
  /// **'Valor Inv.'**
  String get valorInv;

  /// No description provided for @valorInventario.
  ///
  /// In es, this message translates to:
  /// **'Valor Inventario'**
  String get valorInventario;

  /// No description provided for @valorMensualActualVarCop.
  ///
  /// In es, this message translates to:
  /// **'Valor mensual actual: \${v0} COP'**
  String valorMensualActualVarCop(String v0);

  /// No description provided for @valoracionDeInventarioPorSede.
  ///
  /// In es, this message translates to:
  /// **'Valoración de Inventario por Sede'**
  String get valoracionDeInventarioPorSede;

  /// No description provided for @vehiculoModeloCompatible.
  ///
  /// In es, this message translates to:
  /// **'Vehículo / Modelo compatible'**
  String get vehiculoModeloCompatible;

  /// No description provided for @venceVar.
  ///
  /// In es, this message translates to:
  /// **'Vence {v0}'**
  String venceVar(String v0);

  /// No description provided for @vence.
  ///
  /// In es, this message translates to:
  /// **'Vence:'**
  String get vence;

  /// No description provided for @venceVar2.
  ///
  /// In es, this message translates to:
  /// **'Vence: {v0}'**
  String venceVar2(String v0);

  /// No description provided for @vencida.
  ///
  /// In es, this message translates to:
  /// **'Vencida'**
  String get vencida;

  /// No description provided for @vencido.
  ///
  /// In es, this message translates to:
  /// **'VENCIDO'**
  String get vencido;

  /// No description provided for @vendeEnPosConsultaDisponibilidadY.
  ///
  /// In es, this message translates to:
  /// **'Vende en POS, consulta disponibilidad y gestiona clientes.'**
  String get vendeEnPosConsultaDisponibilidadY;

  /// No description provided for @vendeEnPosConsultaInventarioY.
  ///
  /// In es, this message translates to:
  /// **'Vende en POS, consulta inventario y clientes'**
  String get vendeEnPosConsultaInventarioY;

  /// No description provided for @vender.
  ///
  /// In es, this message translates to:
  /// **'Vender'**
  String get vender;

  /// No description provided for @venta.
  ///
  /// In es, this message translates to:
  /// **'Venta'**
  String get venta;

  /// No description provided for @ventaVarGuardadaEnModoOffline.
  ///
  /// In es, this message translates to:
  /// **'Venta {v0} guardada en modo Offline. Se sincronizará automáticamente al volver internet.'**
  String ventaVarGuardadaEnModoOffline(String v0);

  /// No description provided for @venta2.
  ///
  /// In es, this message translates to:
  /// **'Venta #'**
  String get venta2;

  /// No description provided for @ventaDeProductosCreaVentaAutomatica.
  ///
  /// In es, this message translates to:
  /// **'Venta de productos (crea Venta automática)'**
  String get ventaDeProductosCreaVentaAutomatica;

  /// No description provided for @ventaEliminadaYStockRestauradoAl.
  ///
  /// In es, this message translates to:
  /// **'Venta eliminada y stock restaurado al inventario'**
  String get ventaEliminadaYStockRestauradoAl;

  /// No description provided for @ventaGlobal.
  ///
  /// In es, this message translates to:
  /// **'Venta Global'**
  String get ventaGlobal;

  /// No description provided for @ventaOnline.
  ///
  /// In es, this message translates to:
  /// **'Venta Online'**
  String get ventaOnline;

  /// No description provided for @ventaRegistradaConExito.
  ///
  /// In es, this message translates to:
  /// **'Venta registrada con éxito'**
  String get ventaRegistradaConExito;

  /// No description provided for @ventas.
  ///
  /// In es, this message translates to:
  /// **'Ventas'**
  String get ventas;

  /// No description provided for @ventasPos.
  ///
  /// In es, this message translates to:
  /// **'Ventas / POS'**
  String get ventasPos;

  /// No description provided for @ventasAcumuladas.
  ///
  /// In es, this message translates to:
  /// **'Ventas acumuladas'**
  String get ventasAcumuladas;

  /// No description provided for @ventasDelMes.
  ///
  /// In es, this message translates to:
  /// **'Ventas del mes'**
  String get ventasDelMes;

  /// No description provided for @ventasGlobales.
  ///
  /// In es, this message translates to:
  /// **'Ventas Globales'**
  String get ventasGlobales;

  /// No description provided for @ventasHoy.
  ///
  /// In es, this message translates to:
  /// **'Ventas hoy'**
  String get ventasHoy;

  /// No description provided for @ventasOfflineListasParaSincronizar.
  ///
  /// In es, this message translates to:
  /// **'Ventas offline listas para sincronizar'**
  String get ventasOfflineListasParaSincronizar;

  /// No description provided for @ventasPos2.
  ///
  /// In es, this message translates to:
  /// **'Ventas POS'**
  String get ventasPos2;

  /// No description provided for @ventasTotales.
  ///
  /// In es, this message translates to:
  /// **'Ventas Totales'**
  String get ventasTotales;

  /// No description provided for @ventasTotalesGastosTotales.
  ///
  /// In es, this message translates to:
  /// **'Ventas Totales - Gastos Totales'**
  String get ventasTotalesGastosTotales;

  /// No description provided for @ventasTotales2.
  ///
  /// In es, this message translates to:
  /// **'Ventas totales ('**
  String get ventasTotales2;

  /// No description provided for @ventasTotalesGastosTotales2.
  ///
  /// In es, this message translates to:
  /// **'Ventas Totales − Gastos Totales'**
  String get ventasTotalesGastosTotales2;

  /// No description provided for @ventasYDevoluciones.
  ///
  /// In es, this message translates to:
  /// **'Ventas y Devoluciones'**
  String get ventasYDevoluciones;

  /// No description provided for @ventasGastosBalanceEInventarioDel.
  ///
  /// In es, this message translates to:
  /// **'Ventas, gastos, balance e inventario del mes'**
  String get ventasGastosBalanceEInventarioDel;

  /// No description provided for @ver.
  ///
  /// In es, this message translates to:
  /// **'Ver'**
  String get ver;

  /// No description provided for @verAbonos.
  ///
  /// In es, this message translates to:
  /// **'Ver Abonos'**
  String get verAbonos;

  /// No description provided for @verAnaliticaBi.
  ///
  /// In es, this message translates to:
  /// **'Ver Analítica BI'**
  String get verAnaliticaBi;

  /// No description provided for @verAsistente.
  ///
  /// In es, this message translates to:
  /// **'Ver asistente'**
  String get verAsistente;

  /// No description provided for @verDetalle.
  ///
  /// In es, this message translates to:
  /// **'Ver detalle'**
  String get verDetalle;

  /// No description provided for @verDetalleDeMiPlan.
  ///
  /// In es, this message translates to:
  /// **'Ver detalle de mi plan'**
  String get verDetalleDeMiPlan;

  /// No description provided for @verDuenos.
  ///
  /// In es, this message translates to:
  /// **'Ver dueños'**
  String get verDuenos;

  /// No description provided for @verHistorialCompleto.
  ///
  /// In es, this message translates to:
  /// **'Ver historial completo'**
  String get verHistorialCompleto;

  /// No description provided for @verInventario.
  ///
  /// In es, this message translates to:
  /// **'Ver inventario'**
  String get verInventario;

  /// No description provided for @verPlanActivo.
  ///
  /// In es, this message translates to:
  /// **'Ver plan activo'**
  String get verPlanActivo;

  /// No description provided for @verProductosDeLaVenta.
  ///
  /// In es, this message translates to:
  /// **'Ver productos de la venta'**
  String get verProductosDeLaVenta;

  /// No description provided for @verQr.
  ///
  /// In es, this message translates to:
  /// **'Ver QR'**
  String get verQr;

  /// No description provided for @verRegistro.
  ///
  /// In es, this message translates to:
  /// **'Ver registro'**
  String get verRegistro;

  /// No description provided for @verSedesDelClienteVar.
  ///
  /// In es, this message translates to:
  /// **'Ver sedes del cliente ({v0})'**
  String verSedesDelClienteVar(String v0);

  /// No description provided for @verTerminos.
  ///
  /// In es, this message translates to:
  /// **'Ver Términos'**
  String get verTerminos;

  /// No description provided for @verTerminosDeServicioYSla.
  ///
  /// In es, this message translates to:
  /// **'Ver Términos de Servicio y SLA →'**
  String get verTerminosDeServicioYSla;

  /// No description provided for @verTienda.
  ///
  /// In es, this message translates to:
  /// **'Ver Tienda'**
  String get verTienda;

  /// No description provided for @verTodo.
  ///
  /// In es, this message translates to:
  /// **'Ver todo'**
  String get verTodo;

  /// No description provided for @verTodosLosVar.
  ///
  /// In es, this message translates to:
  /// **'Ver todos los {v0}'**
  String verTodosLosVar(String v0);

  /// No description provided for @verificaCadaRequisitoAntesDePasar.
  ///
  /// In es, this message translates to:
  /// **'Verifica cada requisito antes de pasar tu facturación electrónica a producción.'**
  String get verificaCadaRequisitoAntesDePasar;

  /// No description provided for @verificaElClienteMetodoDePago.
  ///
  /// In es, this message translates to:
  /// **'Verifica el cliente, método de pago y detalle de ítems antes de emitir'**
  String get verificaElClienteMetodoDePago;

  /// No description provided for @verificaLosDatosAntesDeContabilizar.
  ///
  /// In es, this message translates to:
  /// **'Verifica los datos antes de contabilizar este egreso'**
  String get verificaLosDatosAntesDeContabilizar;

  /// No description provided for @verificacionPin.
  ///
  /// In es, this message translates to:
  /// **'Verificación PIN'**
  String get verificacionPin;

  /// No description provided for @verificacionPorPinDeUnSolo.
  ///
  /// In es, this message translates to:
  /// **'Verificación por PIN de un solo uso'**
  String get verificacionPorPinDeUnSolo;

  /// No description provided for @verificandoAcceso.
  ///
  /// In es, this message translates to:
  /// **'Verificando acceso...'**
  String get verificandoAcceso;

  /// No description provided for @verificandoSesion.
  ///
  /// In es, this message translates to:
  /// **'Verificando sesión...'**
  String get verificandoSesion;

  /// No description provided for @version20261.
  ///
  /// In es, this message translates to:
  /// **'Versión 2026.1'**
  String get version20261;

  /// No description provided for @version20261CumplimientoHabeasData.
  ///
  /// In es, this message translates to:
  /// **'Versión 2026.1 · Cumplimiento Habeas Data'**
  String get version20261CumplimientoHabeasData;

  /// No description provided for @versionB2b20261Colombia.
  ///
  /// In es, this message translates to:
  /// **'Versión B2B · 2026.1 · Colombia'**
  String get versionB2b20261Colombia;

  /// No description provided for @visible.
  ///
  /// In es, this message translates to:
  /// **'Visible'**
  String get visible;

  /// No description provided for @vistaCompleta.
  ///
  /// In es, this message translates to:
  /// **'Vista completa'**
  String get vistaCompleta;

  /// No description provided for @vistaGlobal.
  ///
  /// In es, this message translates to:
  /// **'Vista Global'**
  String get vistaGlobal;

  /// No description provided for @vistaPreviaEnTiempoReal.
  ///
  /// In es, this message translates to:
  /// **'Vista previa en tiempo real'**
  String get vistaPreviaEnTiempoReal;

  /// No description provided for @vistaPreviaEnVivo.
  ///
  /// In es, this message translates to:
  /// **'Vista Previa en Vivo ('**
  String get vistaPreviaEnVivo;

  /// No description provided for @vistaPreviaEnWhatsapp.
  ///
  /// In es, this message translates to:
  /// **'Vista previa en WhatsApp'**
  String get vistaPreviaEnWhatsapp;

  /// No description provided for @vistaPreviaEtiquetaVar.
  ///
  /// In es, this message translates to:
  /// **'Vista previa etiqueta ({v0})'**
  String vistaPreviaEtiquetaVar(String v0);

  /// No description provided for @vistaPreviaRecibo.
  ///
  /// In es, this message translates to:
  /// **'Vista previa recibo'**
  String get vistaPreviaRecibo;

  /// No description provided for @vistaPreviaWebYMovil.
  ///
  /// In es, this message translates to:
  /// **'Vista previa Web y Móvil'**
  String get vistaPreviaWebYMovil;

  /// No description provided for @vistaTabla.
  ///
  /// In es, this message translates to:
  /// **'Vista tabla'**
  String get vistaTabla;

  /// No description provided for @vistaTarjetas.
  ///
  /// In es, this message translates to:
  /// **'Vista tarjetas'**
  String get vistaTarjetas;

  /// No description provided for @vistasYCatalogosGuardadosLocalmentePara.
  ///
  /// In es, this message translates to:
  /// **'vistas y catálogos guardados localmente para seguir vendiendo aunque se caiga el internet.'**
  String get vistasYCatalogosGuardadosLocalmentePara;

  /// No description provided for @visual.
  ///
  /// In es, this message translates to:
  /// **'Visual'**
  String get visual;

  /// No description provided for @visualizaLosAdministradoresPropietariosContratadosE.
  ///
  /// In es, this message translates to:
  /// **'Visualiza los administradores propietarios contratados e inspecciona sus sedes.'**
  String get visualizaLosAdministradoresPropietariosContratadosE;

  /// No description provided for @visualizaTodasLasSedesActivasSu.
  ///
  /// In es, this message translates to:
  /// **'Visualiza todas las sedes activas, su volumen de productos y stock, y entra a operarlas en un clic.'**
  String get visualizaTodasLasSedesActivasSu;

  /// No description provided for @visualizaYUbicaTodasLasSedes.
  ///
  /// In es, this message translates to:
  /// **'Visualiza y ubica todas las sedes de todos los dueños en OpenStreetMap + catálogo de países y municipios DANE.'**
  String get visualizaYUbicaTodasLasSedes;

  /// No description provided for @visualizacion.
  ///
  /// In es, this message translates to:
  /// **'Visualización'**
  String get visualizacion;

  /// No description provided for @volver.
  ///
  /// In es, this message translates to:
  /// **'Volver'**
  String get volver;

  /// No description provided for @volverA360partes.
  ///
  /// In es, this message translates to:
  /// **'Volver a 360PARTES'**
  String get volverA360partes;

  /// No description provided for @volverAEdicionIndividual.
  ///
  /// In es, this message translates to:
  /// **'Volver a edición individual'**
  String get volverAEdicionIndividual;

  /// No description provided for @volverAMisSedes.
  ///
  /// In es, this message translates to:
  /// **'Volver a mis sedes'**
  String get volverAMisSedes;

  /// No description provided for @volverAlChat.
  ///
  /// In es, this message translates to:
  /// **'Volver al chat'**
  String get volverAlChat;

  /// No description provided for @volverAlInicio.
  ///
  /// In es, this message translates to:
  /// **'Volver al inicio'**
  String get volverAlInicio;

  /// No description provided for @volverAlInicioDeSesion2.
  ///
  /// In es, this message translates to:
  /// **'Volver al inicio de sesión'**
  String get volverAlInicioDeSesion2;

  /// No description provided for @volverAlLogin.
  ///
  /// In es, this message translates to:
  /// **'Volver al login'**
  String get volverAlLogin;

  /// No description provided for @webEscritorioAndroid.
  ///
  /// In es, this message translates to:
  /// **'Web · Escritorio · Android'**
  String get webEscritorioAndroid;

  /// No description provided for @webYAndroidSincronizados.
  ///
  /// In es, this message translates to:
  /// **'Web y Android sincronizados'**
  String get webYAndroidSincronizados;

  /// No description provided for @webEscritorioYAndroidSincronizados.
  ///
  /// In es, this message translates to:
  /// **'Web, Escritorio y Android sincronizados'**
  String get webEscritorioYAndroidSincronizados;

  /// No description provided for @webhookEventsSecret.
  ///
  /// In es, this message translates to:
  /// **'Webhook / Events Secret'**
  String get webhookEventsSecret;

  /// No description provided for @webhookEliminado.
  ///
  /// In es, this message translates to:
  /// **'Webhook eliminado.'**
  String get webhookEliminado;

  /// No description provided for @webhookRegistradoCorrectamente.
  ///
  /// In es, this message translates to:
  /// **'Webhook registrado correctamente.'**
  String get webhookRegistradoCorrectamente;

  /// No description provided for @webhookVarVar.
  ///
  /// In es, this message translates to:
  /// **'Webhook: {v0} {v1}'**
  String webhookVarVar(String v0, String v1);

  /// No description provided for @webhooksSalientesFirmadosHmacSha256.
  ///
  /// In es, this message translates to:
  /// **'Webhooks Salientes (Firmados HMAC-SHA256)'**
  String get webhooksSalientesFirmadosHmacSha256;

  /// No description provided for @whatsapp.
  ///
  /// In es, this message translates to:
  /// **'WhatsApp'**
  String get whatsapp;

  /// No description provided for @whatsapp57.
  ///
  /// In es, this message translates to:
  /// **'WhatsApp (+57...)'**
  String get whatsapp57;

  /// No description provided for @whatsappTelefono.
  ///
  /// In es, this message translates to:
  /// **'WhatsApp / Teléfono'**
  String get whatsappTelefono;

  /// No description provided for @whatsappExclusivoDeEstaSedeOpcional.
  ///
  /// In es, this message translates to:
  /// **'WhatsApp exclusivo de esta sede (opcional)'**
  String get whatsappExclusivoDeEstaSedeOpcional;

  /// No description provided for @whatsappParaRecibirPedidos.
  ///
  /// In es, this message translates to:
  /// **'WhatsApp para recibir pedidos'**
  String get whatsappParaRecibirPedidos;

  /// No description provided for @whatsapp573000000000Miempresa.
  ///
  /// In es, this message translates to:
  /// **'WhatsApp: +57 300 000 0000 · @miempresa'**
  String get whatsapp573000000000Miempresa;

  /// No description provided for @widgetsDelInicioDashboardYApp.
  ///
  /// In es, this message translates to:
  /// **'Widgets del Inicio / Dashboard y App Instalable (PWA)'**
  String get widgetsDelInicioDashboardYApp;

  /// No description provided for @windowsDesktop.
  ///
  /// In es, this message translates to:
  /// **'Windows Desktop'**
  String get windowsDesktop;

  /// No description provided for @wompiColombiaPseNequiQrBre.
  ///
  /// In es, this message translates to:
  /// **'Wompi (Colombia · PSE, Nequi, QR, Bre-B, Tarjetas)'**
  String get wompiColombiaPseNequiQrBre;

  /// No description provided for @wompiBreBUbl21.
  ///
  /// In es, this message translates to:
  /// **'Wompi, Bre-B, UBL 2.1'**
  String get wompiBreBUbl21;

  /// No description provided for @xmlDian.
  ///
  /// In es, this message translates to:
  /// **'XML DIAN'**
  String get xmlDian;

  /// No description provided for @xmlNoDisponible.
  ///
  /// In es, this message translates to:
  /// **'XML no disponible.'**
  String get xmlNoDisponible;

  /// No description provided for @yVarMas.
  ///
  /// In es, this message translates to:
  /// **'y {v0} más'**
  String yVarMas(String v0);

  /// No description provided for @yModoOfflineCompletoSinDescargar.
  ///
  /// In es, this message translates to:
  /// **'y modo offline completo — sin descargar 90 MB ni bloqueos de Windows.'**
  String get yModoOfflineCompletoSinDescargar;

  /// No description provided for @ySeReactivaranAlInstanteApenas.
  ///
  /// In es, this message translates to:
  /// **'y se reactivarán al instante apenas confirmes tu renovación.'**
  String get ySeReactivaranAlInstanteApenas;

  /// No description provided for @ySusAbonosAsociados.
  ///
  /// In es, this message translates to:
  /// **'y sus abonos asociados.'**
  String get ySusAbonosAsociados;

  /// No description provided for @yaPague.
  ///
  /// In es, this message translates to:
  /// **'Ya pagué'**
  String get yaPague;

  /// No description provided for @yaTengoUnPin.
  ///
  /// In es, this message translates to:
  /// **'Ya tengo un PIN →'**
  String get yaTengoUnPin;

  /// No description provided for @zonaHorariaIana.
  ///
  /// In es, this message translates to:
  /// **'Zona Horaria (IANA)'**
  String get zonaHorariaIana;

  /// No description provided for @msg1Seleccionado.
  ///
  /// In es, this message translates to:
  /// **'1 Seleccionado'**
  String get msg1Seleccionado;

  /// No description provided for @msg1Cuenta.
  ///
  /// In es, this message translates to:
  /// **'1. Cuenta'**
  String get msg1Cuenta;

  /// No description provided for @msg2Visual.
  ///
  /// In es, this message translates to:
  /// **'2. Visual'**
  String get msg2Visual;

  /// No description provided for @msg3Modulos.
  ///
  /// In es, this message translates to:
  /// **'3. Módulos'**
  String get msg3Modulos;

  /// No description provided for @msg4Permisos.
  ///
  /// In es, this message translates to:
  /// **'4. Permisos'**
  String get msg4Permisos;

  /// No description provided for @aProveedores.
  ///
  /// In es, this message translates to:
  /// **'A Proveedores'**
  String get aProveedores;

  /// No description provided for @abrirPuntoDeVentaPos.
  ///
  /// In es, this message translates to:
  /// **'Abrir Punto de Venta (POS)'**
  String get abrirPuntoDeVentaPos;

  /// No description provided for @accesosHabilitadosParaTuPlanY.
  ///
  /// In es, this message translates to:
  /// **'Accesos habilitados para tu plan y rol'**
  String get accesosHabilitadosParaTuPlanY;

  /// No description provided for @activaElBluetoothDelCelularAntes.
  ///
  /// In es, this message translates to:
  /// **'Activa el Bluetooth del celular antes de imprimir.'**
  String get activaElBluetoothDelCelularAntes;

  /// No description provided for @activarTodos.
  ///
  /// In es, this message translates to:
  /// **'Activar todos'**
  String get activarTodos;

  /// No description provided for @actualizaTuClaveDeAcceso.
  ///
  /// In es, this message translates to:
  /// **'Actualiza tu clave de acceso'**
  String get actualizaTuClaveDeAcceso;

  /// No description provided for @actualizarAhora.
  ///
  /// In es, this message translates to:
  /// **'Actualizar ahora'**
  String get actualizarAhora;

  /// No description provided for @administraTusProveedores.
  ///
  /// In es, this message translates to:
  /// **'Administra tus proveedores'**
  String get administraTusProveedores;

  /// No description provided for @agregarNegocio2.
  ///
  /// In es, this message translates to:
  /// **'Agregar negocio'**
  String get agregarNegocio2;

  /// No description provided for @agregarProductoDelInventario.
  ///
  /// In es, this message translates to:
  /// **'Agregar producto del inventario'**
  String get agregarProductoDelInventario;

  /// No description provided for @agregarUnRepuestoAlInventario.
  ///
  /// In es, this message translates to:
  /// **'Agregar un repuesto al inventario'**
  String get agregarUnRepuestoAlInventario;

  /// No description provided for @aliadosYAbastecimiento.
  ///
  /// In es, this message translates to:
  /// **'Aliados y abastecimiento'**
  String get aliadosYAbastecimiento;

  /// No description provided for @alto.
  ///
  /// In es, this message translates to:
  /// **'Alto'**
  String get alto;

  /// No description provided for @anchoPapel.
  ///
  /// In es, this message translates to:
  /// **'Ancho papel:'**
  String get anchoPapel;

  /// No description provided for @apariencia.
  ///
  /// In es, this message translates to:
  /// **'Apariencia'**
  String get apariencia;

  /// No description provided for @aparienciaGuardadaYAplicada.
  ///
  /// In es, this message translates to:
  /// **'Apariencia guardada y aplicada'**
  String get aparienciaGuardadaYAplicada;

  /// No description provided for @apellido2.
  ///
  /// In es, this message translates to:
  /// **'Apellido'**
  String get apellido2;

  /// No description provided for @articulosLotesYStock.
  ///
  /// In es, this message translates to:
  /// **'Artículos, lotes y stock'**
  String get articulosLotesYStock;

  /// No description provided for @auditoria.
  ///
  /// In es, this message translates to:
  /// **'Auditoría'**
  String get auditoria;

  /// No description provided for @anadir.
  ///
  /// In es, this message translates to:
  /// **'Añadir'**
  String get anadir;

  /// No description provided for @anadirStock.
  ///
  /// In es, this message translates to:
  /// **'Añadir Stock'**
  String get anadirStock;

  /// No description provided for @aunNoHayFacturasElectronicasEmitidas.
  ///
  /// In es, this message translates to:
  /// **'Aún no hay facturas electrónicas emitidas en esta sede.'**
  String get aunNoHayFacturasElectronicasEmitidas;

  /// No description provided for @borrarFiltros.
  ///
  /// In es, this message translates to:
  /// **'Borrar filtros'**
  String get borrarFiltros;

  /// No description provided for @buscarDuenoMarcaONegocio.
  ///
  /// In es, this message translates to:
  /// **'Buscar dueño, marca o negocio...'**
  String get buscarDuenoMarcaONegocio;

  /// No description provided for @buscarImpresoras.
  ///
  /// In es, this message translates to:
  /// **'Buscar impresoras'**
  String get buscarImpresoras;

  /// No description provided for @buscarPorIdDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Buscar por ID de venta...'**
  String get buscarPorIdDeVenta;

  /// No description provided for @buscarProductoCercano.
  ///
  /// In es, this message translates to:
  /// **'Buscar producto cercano...'**
  String get buscarProductoCercano;

  /// No description provided for @buscarRepuestoSkuMarcaOReferencia.
  ///
  /// In es, this message translates to:
  /// **'Buscar repuesto, SKU, marca o referencia...'**
  String get buscarRepuestoSkuMarcaOReferencia;

  /// No description provided for @buscarRepuesto.
  ///
  /// In es, this message translates to:
  /// **'Buscar repuesto...'**
  String get buscarRepuesto;

  /// No description provided for @basicoPosInv.
  ///
  /// In es, this message translates to:
  /// **'Básico (POS + Inv.)'**
  String get basicoPosInv;

  /// No description provided for @cambiosRealizadosAntesDespues.
  ///
  /// In es, this message translates to:
  /// **'CAMBIOS REALIZADOS (ANTES → DESPUÉS)'**
  String get cambiosRealizadosAntesDespues;

  /// No description provided for @cufeCopiado.
  ///
  /// In es, this message translates to:
  /// **'CUFE copiado'**
  String get cufeCopiado;

  /// No description provided for @cambiarDeSedeNegocio.
  ///
  /// In es, this message translates to:
  /// **'Cambiar de sede / negocio'**
  String get cambiarDeSedeNegocio;

  /// No description provided for @cambiarNegocio.
  ///
  /// In es, this message translates to:
  /// **'Cambiar negocio'**
  String get cambiarNegocio;

  /// No description provided for @cantidadAAbonar2.
  ///
  /// In es, this message translates to:
  /// **'Cantidad a abonar'**
  String get cantidadAAbonar2;

  /// No description provided for @cantidadInvalida.
  ///
  /// In es, this message translates to:
  /// **'Cantidad inválida'**
  String get cantidadInvalida;

  /// No description provided for @centroOfflineYSincronizacion.
  ///
  /// In es, this message translates to:
  /// **'Centro Offline y Sincronización'**
  String get centroOfflineYSincronizacion;

  /// No description provided for @cerrarSesionDeTodasFormas.
  ///
  /// In es, this message translates to:
  /// **'Cerrar sesión de todas formas'**
  String get cerrarSesionDeTodasFormas;

  /// No description provided for @coloresPrincipales.
  ///
  /// In es, this message translates to:
  /// **'Colores principales'**
  String get coloresPrincipales;

  /// No description provided for @comparar.
  ///
  /// In es, this message translates to:
  /// **'Comparar'**
  String get comparar;

  /// No description provided for @completaNombreApellidoYCorreo.
  ///
  /// In es, this message translates to:
  /// **'Completa nombre, apellido y correo'**
  String get completaNombreApellidoYCorreo;

  /// No description provided for @completaNombreApellidoYCorreoEn.
  ///
  /// In es, this message translates to:
  /// **'Completa nombre, apellido y correo en la pestaña Cuenta'**
  String get completaNombreApellidoYCorreoEn;

  /// No description provided for @comprasYCaja.
  ///
  /// In es, this message translates to:
  /// **'Compras y Caja'**
  String get comprasYCaja;

  /// No description provided for @conceptoProducto.
  ///
  /// In es, this message translates to:
  /// **'Concepto / Producto'**
  String get conceptoProducto;

  /// No description provided for @configuracionDeGroqGuardada.
  ///
  /// In es, this message translates to:
  /// **'Configuración de Groq guardada'**
  String get configuracionDeGroqGuardada;

  /// No description provided for @confirmarEliminacion.
  ///
  /// In es, this message translates to:
  /// **'Confirmar Eliminación'**
  String get confirmarEliminacion;

  /// No description provided for @consultaEnTodasLasSedes.
  ///
  /// In es, this message translates to:
  /// **'Consulta en todas las sedes'**
  String get consultaEnTodasLasSedes;

  /// No description provided for @consultaInventarioVentasOPideUna.
  ///
  /// In es, this message translates to:
  /// **'Consulta inventario, ventas o pide una acción...'**
  String get consultaInventarioVentasOPideUna;

  /// No description provided for @consultaModulosPermisosYPersonalizaColores.
  ///
  /// In es, this message translates to:
  /// **'Consulta módulos, permisos y personaliza colores/letra'**
  String get consultaModulosPermisosYPersonalizaColores;

  /// No description provided for @consultaStockEnTodosLosNegocios.
  ///
  /// In es, this message translates to:
  /// **'Consulta stock en todos los negocios'**
  String get consultaStockEnTodosLosNegocios;

  /// No description provided for @consultaVentasRealizadas.
  ///
  /// In es, this message translates to:
  /// **'Consulta ventas realizadas'**
  String get consultaVentasRealizadas;

  /// No description provided for @consultandoSistemaConGroq.
  ///
  /// In es, this message translates to:
  /// **'Consultando sistema con Groq...'**
  String get consultandoSistemaConGroq;

  /// No description provided for @continuarVendiendo.
  ///
  /// In es, this message translates to:
  /// **'Continuar vendiendo'**
  String get continuarVendiendo;

  /// No description provided for @contrasenaActualizadaCorrectamenteBienvenido.
  ///
  /// In es, this message translates to:
  /// **'Contraseña actualizada correctamente. ¡Bienvenido!'**
  String get contrasenaActualizadaCorrectamenteBienvenido;

  /// No description provided for @controlGlobalSaasMultiNegocio.
  ///
  /// In es, this message translates to:
  /// **'Control global SaaS multi-negocio'**
  String get controlGlobalSaasMultiNegocio;

  /// No description provided for @controlarInventario.
  ///
  /// In es, this message translates to:
  /// **'Controlar inventario'**
  String get controlarInventario;

  /// No description provided for @copiarCufe.
  ///
  /// In es, this message translates to:
  /// **'Copiar CUFE'**
  String get copiarCufe;

  /// No description provided for @copiarAOtrosNegociosOpcional.
  ///
  /// In es, this message translates to:
  /// **'Copiar a otros negocios (Opcional)'**
  String get copiarAOtrosNegociosOpcional;

  /// No description provided for @copiarEnlaceDePago.
  ///
  /// In es, this message translates to:
  /// **'Copiar enlace de pago'**
  String get copiarEnlaceDePago;

  /// No description provided for @copiarEnlaceYCompartir.
  ///
  /// In es, this message translates to:
  /// **'Copiar enlace y compartir'**
  String get copiarEnlaceYCompartir;

  /// No description provided for @costoUnitario.
  ///
  /// In es, this message translates to:
  /// **'Costo Unitario'**
  String get costoUnitario;

  /// No description provided for @cotizacionesOrdenesRemisionesYFacturarEn.
  ///
  /// In es, this message translates to:
  /// **'Cotizaciones, órdenes, remisiones y facturar en 1 clic'**
  String get cotizacionesOrdenesRemisionesYFacturarEn;

  /// No description provided for @cotizacionOrdenDeServicioRemisionO2.
  ///
  /// In es, this message translates to:
  /// **'Cotización, Orden de Servicio, Remisión o Garantía'**
  String get cotizacionOrdenDeServicioRemisionO2;

  /// No description provided for @crearNuevoNegocio.
  ///
  /// In es, this message translates to:
  /// **'Crear nuevo negocio'**
  String get crearNuevoNegocio;

  /// No description provided for @creditoConProveedorRegistrado.
  ///
  /// In es, this message translates to:
  /// **'Crédito con proveedor registrado'**
  String get creditoConProveedorRegistrado;

  /// No description provided for @cuenta.
  ///
  /// In es, this message translates to:
  /// **'Cuenta'**
  String get cuenta;

  /// No description provided for @descartar.
  ///
  /// In es, this message translates to:
  /// **'Descartar'**
  String get descartar;

  /// No description provided for @descuento3.
  ///
  /// In es, this message translates to:
  /// **'Descuento (\$)'**
  String get descuento3;

  /// No description provided for @detalle.
  ///
  /// In es, this message translates to:
  /// **'Detalle'**
  String get detalle;

  /// No description provided for @directorioYCartera.
  ///
  /// In es, this message translates to:
  /// **'Directorio y cartera'**
  String get directorioYCartera;

  /// No description provided for @disponibilidad.
  ///
  /// In es, this message translates to:
  /// **'Disponibilidad'**
  String get disponibilidad;

  /// No description provided for @disponibilidadGlobal2.
  ///
  /// In es, this message translates to:
  /// **'Disponibilidad global'**
  String get disponibilidadGlobal2;

  /// No description provided for @duenoRegistrado.
  ///
  /// In es, this message translates to:
  /// **'Dueño registrado'**
  String get duenoRegistrado;

  /// No description provided for @duenosModulosPermisosYBrandingGlobal.
  ///
  /// In es, this message translates to:
  /// **'Dueños, módulos, permisos y branding global'**
  String get duenosModulosPermisosYBrandingGlobal;

  /// No description provided for @editarPrecioSugerido.
  ///
  /// In es, this message translates to:
  /// **'Editar Precio Sugerido'**
  String get editarPrecioSugerido;

  /// No description provided for @editarPrecioUnitario.
  ///
  /// In es, this message translates to:
  /// **'Editar precio unitario'**
  String get editarPrecioUnitario;

  /// No description provided for @egresosComprasYDeudas.
  ///
  /// In es, this message translates to:
  /// **'Egresos, compras y deudas'**
  String get egresosComprasYDeudas;

  /// No description provided for @ejFrenosMotorElectrico.
  ///
  /// In es, this message translates to:
  /// **'Ej: Frenos, Motor, Eléctrico...'**
  String get ejFrenosMotorElectrico;

  /// No description provided for @ejToyotaBoschNgk.
  ///
  /// In es, this message translates to:
  /// **'Ej: Toyota, Bosch, NGK...'**
  String get ejToyotaBoschNgk;

  /// No description provided for @elCarritoEstaVacio.
  ///
  /// In es, this message translates to:
  /// **'El carrito está vacío'**
  String get elCarritoEstaVacio;

  /// No description provided for @elPrecioSugeridoNoPuedeSer.
  ///
  /// In es, this message translates to:
  /// **'El precio sugerido no puede ser menor al costo'**
  String get elPrecioSugeridoNoPuedeSer;

  /// No description provided for @eliminarNegocio.
  ///
  /// In es, this message translates to:
  /// **'Eliminar Negocio'**
  String get eliminarNegocio;

  /// No description provided for @emisionElectronicaNotasCreditoYCufe.
  ///
  /// In es, this message translates to:
  /// **'Emisión electrónica, Notas Crédito y CUFE'**
  String get emisionElectronicaNotasCreditoYCufe;

  /// No description provided for @emitirNotaCredito.
  ///
  /// In es, this message translates to:
  /// **'Emitir Nota Crédito'**
  String get emitirNotaCredito;

  /// No description provided for @enlaceCopiado2.
  ///
  /// In es, this message translates to:
  /// **'Enlace copiado'**
  String get enlaceCopiado2;

  /// No description provided for @enlaceDePagoCopiado.
  ///
  /// In es, this message translates to:
  /// **'Enlace de pago copiado'**
  String get enlaceDePagoCopiado;

  /// No description provided for @enviarPin.
  ///
  /// In es, this message translates to:
  /// **'Enviar PIN'**
  String get enviarPin;

  /// No description provided for @errorAlEliminarSoloDueno.
  ///
  /// In es, this message translates to:
  /// **'Error al eliminar (solo dueño)'**
  String get errorAlEliminarSoloDueno;

  /// No description provided for @escanearCodigo.
  ///
  /// In es, this message translates to:
  /// **'Escanear código'**
  String get escanearCodigo;

  /// No description provided for @escanearCodigoDeBarras.
  ///
  /// In es, this message translates to:
  /// **'Escanear código de barras'**
  String get escanearCodigoDeBarras;

  /// No description provided for @escanerDeCodigoDeBarrasProximamente.
  ///
  /// In es, this message translates to:
  /// **'Escáner de código de barras próximamente'**
  String get escanerDeCodigoDeBarrasProximamente;

  /// No description provided for @estadoActualizado.
  ///
  /// In es, this message translates to:
  /// **'Estado actualizado'**
  String get estadoActualizado;

  /// No description provided for @estadisticas.
  ///
  /// In es, this message translates to:
  /// **'Estadísticas'**
  String get estadisticas;

  /// No description provided for @evolucionDeVentas.
  ///
  /// In es, this message translates to:
  /// **'Evolución de Ventas'**
  String get evolucionDeVentas;

  /// No description provided for @facturaElectronicaUbl21.
  ///
  /// In es, this message translates to:
  /// **'Factura electrónica UBL 2.1'**
  String get facturaElectronicaUbl21;

  /// No description provided for @fechaCredito.
  ///
  /// In es, this message translates to:
  /// **'Fecha Crédito'**
  String get fechaCredito;

  /// No description provided for @fechaLimiteOpcional.
  ///
  /// In es, this message translates to:
  /// **'Fecha Límite (Opcional)'**
  String get fechaLimiteOpcional;

  /// No description provided for @fotoRetiradaGuardaElProductoPara.
  ///
  /// In es, this message translates to:
  /// **'Foto retirada. Guarda el producto para confirmar.'**
  String get fotoRetiradaGuardaElProductoPara;

  /// No description provided for @gastoRegistrado.
  ///
  /// In es, this message translates to:
  /// **'Gasto registrado'**
  String get gastoRegistrado;

  /// No description provided for @generandoArchivoExcel.
  ///
  /// In es, this message translates to:
  /// **'Generando archivo Excel...'**
  String get generandoArchivoExcel;

  /// No description provided for @geolocalizacionYStockCercano.
  ///
  /// In es, this message translates to:
  /// **'Geolocalización y stock cercano'**
  String get geolocalizacionYStockCercano;

  /// No description provided for @georreferenciacionYBusquedaPorKm.
  ///
  /// In es, this message translates to:
  /// **'Georreferenciación y búsqueda por km'**
  String get georreferenciacionYBusquedaPorKm;

  /// No description provided for @gestionaLasMarcas.
  ///
  /// In es, this message translates to:
  /// **'Gestiona las marcas'**
  String get gestionaLasMarcas;

  /// No description provided for @gestionaTuCarteraDeClientes.
  ///
  /// In es, this message translates to:
  /// **'Gestiona tu cartera de clientes'**
  String get gestionaTuCarteraDeClientes;

  /// No description provided for @graficasMargenesYFinanzas.
  ///
  /// In es, this message translates to:
  /// **'Gráficas, márgenes y finanzas'**
  String get graficasMargenesYFinanzas;

  /// No description provided for @graficasMargenesYFinanzasDelNegocio.
  ///
  /// In es, this message translates to:
  /// **'Gráficas, márgenes y finanzas del negocio'**
  String get graficasMargenesYFinanzasDelNegocio;

  /// No description provided for @guardarYAplicarApariencia.
  ///
  /// In es, this message translates to:
  /// **'Guardar y aplicar apariencia'**
  String get guardarYAplicarApariencia;

  /// No description provided for @historialDeAbonos.
  ///
  /// In es, this message translates to:
  /// **'Historial de Abonos'**
  String get historialDeAbonos;

  /// No description provided for @historialDeVentas2.
  ///
  /// In es, this message translates to:
  /// **'Historial de ventas'**
  String get historialDeVentas2;

  /// No description provided for @ivaUtilidadYExportacionSiigoAlegra.
  ///
  /// In es, this message translates to:
  /// **'IVA, utilidad y exportación Siigo / Alegra / World Office'**
  String get ivaUtilidadYExportacionSiigoAlegra;

  /// No description provided for @idiomaDeLaAplicacion.
  ///
  /// In es, this message translates to:
  /// **'Idioma de la aplicación'**
  String get idiomaDeLaAplicacion;

  /// No description provided for @imprimirBt.
  ///
  /// In es, this message translates to:
  /// **'Imprimir BT'**
  String get imprimirBt;

  /// No description provided for @imprimirTicketTermicoBt.
  ///
  /// In es, this message translates to:
  /// **'Imprimir Ticket Térmico (BT)'**
  String get imprimirTicketTermicoBt;

  /// No description provided for @indicaClienteYAlMenos1.
  ///
  /// In es, this message translates to:
  /// **'Indica cliente y al menos 1 producto'**
  String get indicaClienteYAlMenos1;

  /// No description provided for @informacionBasica.
  ///
  /// In es, this message translates to:
  /// **'Información Básica'**
  String get informacionBasica;

  /// No description provided for @ingresaElPinDe6Digitos.
  ///
  /// In es, this message translates to:
  /// **'Ingresa el PIN de 6 dígitos que enviamos a tu correo.'**
  String get ingresaElPinDe6Digitos;

  /// No description provided for @ingresaTuCorreoParaRecibirUn.
  ///
  /// In es, this message translates to:
  /// **'Ingresa tu correo para recibir un PIN de seguridad.'**
  String get ingresaTuCorreoParaRecibirUn;

  /// No description provided for @iniciaSesion.
  ///
  /// In es, this message translates to:
  /// **'Inicia sesión'**
  String get iniciaSesion;

  /// No description provided for @laContrasenaDebeTenerMinimo6.
  ///
  /// In es, this message translates to:
  /// **'La contraseña debe tener mínimo 6 caracteres'**
  String get laContrasenaDebeTenerMinimo6;

  /// No description provided for @laImpresoraNoConfirmoLaRecepcion.
  ///
  /// In es, this message translates to:
  /// **'La impresora no confirmó la recepción del ticket.'**
  String get laImpresoraNoConfirmoLaRecepcion;

  /// No description provided for @linkQr.
  ///
  /// In es, this message translates to:
  /// **'Link QR'**
  String get linkQr;

  /// No description provided for @listo.
  ///
  /// In es, this message translates to:
  /// **'Listo'**
  String get listo;

  /// No description provided for @limiteMensualDeConsultasIa.
  ///
  /// In es, this message translates to:
  /// **'Límite mensual de consultas IA'**
  String get limiteMensualDeConsultasIa;

  /// No description provided for @mapaGlobal.
  ///
  /// In es, this message translates to:
  /// **'Mapa Global'**
  String get mapaGlobal;

  /// No description provided for @marcarTodas.
  ///
  /// In es, this message translates to:
  /// **'Marcar todas'**
  String get marcarTodas;

  /// No description provided for @miSistemaYApariencia.
  ///
  /// In es, this message translates to:
  /// **'Mi Sistema y Apariencia'**
  String get miSistemaYApariencia;

  /// No description provided for @motorGroqIa.
  ///
  /// In es, this message translates to:
  /// **'Motor Groq IA'**
  String get motorGroqIa;

  /// No description provided for @maxEncargados.
  ///
  /// In es, this message translates to:
  /// **'Máx. encargados'**
  String get maxEncargados;

  /// No description provided for @maxNegocios.
  ///
  /// In es, this message translates to:
  /// **'Máx. negocios'**
  String get maxNegocios;

  /// No description provided for @negocioSing.
  ///
  /// In es, this message translates to:
  /// **'Negocio (sing.)'**
  String get negocioSing;

  /// No description provided for @negocioCreado.
  ///
  /// In es, this message translates to:
  /// **'Negocio creado'**
  String get negocioCreado;

  /// No description provided for @negociosPlur.
  ///
  /// In es, this message translates to:
  /// **'Negocios (plur.)'**
  String get negociosPlur;

  /// No description provided for @noHayAbonosRegistrados.
  ///
  /// In es, this message translates to:
  /// **'No hay abonos registrados'**
  String get noHayAbonosRegistrados;

  /// No description provided for @noHayDatosSuficientes.
  ///
  /// In es, this message translates to:
  /// **'No hay datos suficientes'**
  String get noHayDatosSuficientes;

  /// No description provided for @noHayDocumentosComercialesRegistrados.
  ///
  /// In es, this message translates to:
  /// **'No hay documentos comerciales registrados'**
  String get noHayDocumentosComercialesRegistrados;

  /// No description provided for @noHaySuficienteStockDisponible.
  ///
  /// In es, this message translates to:
  /// **'No hay suficiente stock disponible'**
  String get noHaySuficienteStockDisponible;

  /// No description provided for @noSeEncontraronProductos.
  ///
  /// In es, this message translates to:
  /// **'No se encontraron productos'**
  String get noSeEncontraronProductos;

  /// No description provided for @noSePudoCargarLaDisponibilidad.
  ///
  /// In es, this message translates to:
  /// **'No se pudo cargar la disponibilidad'**
  String get noSePudoCargarLaDisponibilidad;

  /// No description provided for @noTienesOtrosNegocios.
  ///
  /// In es, this message translates to:
  /// **'No tienes otros negocios.'**
  String get noTienesOtrosNegocios;

  /// No description provided for @nombreClienteProveedorOpcional.
  ///
  /// In es, this message translates to:
  /// **'Nombre cliente / proveedor (opcional)'**
  String get nombreClienteProveedorOpcional;

  /// No description provided for @nombreDeLaMarca.
  ///
  /// In es, this message translates to:
  /// **'Nombre de la marca'**
  String get nombreDeLaMarca;

  /// No description provided for @notasObservaciones.
  ///
  /// In es, this message translates to:
  /// **'Notas / Observaciones'**
  String get notasObservaciones;

  /// No description provided for @nuevoLink.
  ///
  /// In es, this message translates to:
  /// **'Nuevo Link'**
  String get nuevoLink;

  /// No description provided for @nomina.
  ///
  /// In es, this message translates to:
  /// **'Nómina'**
  String get nomina;

  /// No description provided for @organizaTusProductos.
  ///
  /// In es, this message translates to:
  /// **'Organiza tus productos'**
  String get organizaTusProductos;

  /// No description provided for @pinDeSeguridad.
  ///
  /// In es, this message translates to:
  /// **'PIN de seguridad'**
  String get pinDeSeguridad;

  /// No description provided for @precioVenta.
  ///
  /// In es, this message translates to:
  /// **'PRECIO VENTA'**
  String get precioVenta;

  /// No description provided for @pagoAProveedorCreaCompra.
  ///
  /// In es, this message translates to:
  /// **'Pago a proveedor (crea Compra)'**
  String get pagoAProveedorCreaCompra;

  /// No description provided for @paletasCompletasPredefinidas.
  ///
  /// In es, this message translates to:
  /// **'Paletas completas predefinidas'**
  String get paletasCompletasPredefinidas;

  /// No description provided for @parametrizaModulosYAccionesPorColaborador.
  ///
  /// In es, this message translates to:
  /// **'Parametriza módulos y acciones por colaborador'**
  String get parametrizaModulosYAccionesPorColaborador;

  /// No description provided for @parametrizaNegociosModulosHabilitadosYPermisos.
  ///
  /// In es, this message translates to:
  /// **'Parametriza negocios, módulos habilitados y permisos por acción'**
  String get parametrizaNegociosModulosHabilitadosYPermisos;

  /// No description provided for @perfilesRapidos1Toque.
  ///
  /// In es, this message translates to:
  /// **'Perfiles rápidos (1 toque)'**
  String get perfilesRapidos1Toque;

  /// No description provided for @plantillaDeIndustria.
  ///
  /// In es, this message translates to:
  /// **'Plantilla de industria'**
  String get plantillaDeIndustria;

  /// No description provided for @porFavorSeleccionaUnaCategoria2.
  ///
  /// In es, this message translates to:
  /// **'Por favor, selecciona una categoría'**
  String get porFavorSeleccionaUnaCategoria2;

  /// No description provided for @porFavorSeleccionaUnaMarca2.
  ///
  /// In es, this message translates to:
  /// **'Por favor, selecciona una marca'**
  String get porFavorSeleccionaUnaMarca2;

  /// No description provided for @precioSugerido.
  ///
  /// In es, this message translates to:
  /// **'Precio Sugerido'**
  String get precioSugerido;

  /// No description provided for @preciosEInventario.
  ///
  /// In es, this message translates to:
  /// **'Precios e Inventario'**
  String get preciosEInventario;

  /// No description provided for @registroAntes.
  ///
  /// In es, this message translates to:
  /// **'REGISTRO ANTES'**
  String get registroAntes;

  /// No description provided for @registroDespues.
  ///
  /// In es, this message translates to:
  /// **'REGISTRO DESPUÉS'**
  String get registroDespues;

  /// No description provided for @recordar.
  ///
  /// In es, this message translates to:
  /// **'Recordar'**
  String get recordar;

  /// No description provided for @recuperarAcceso.
  ///
  /// In es, this message translates to:
  /// **'Recuperar acceso'**
  String get recuperarAcceso;

  /// No description provided for @registrarCredito.
  ///
  /// In es, this message translates to:
  /// **'Registrar crédito'**
  String get registrarCredito;

  /// No description provided for @reintentarEnvio.
  ///
  /// In es, this message translates to:
  /// **'Reintentar envío'**
  String get reintentarEnvio;

  /// No description provided for @reintentoEnviado.
  ///
  /// In es, this message translates to:
  /// **'Reintento enviado'**
  String get reintentoEnviado;

  /// No description provided for @resumenDeVenta.
  ///
  /// In es, this message translates to:
  /// **'Resumen de Venta'**
  String get resumenDeVenta;

  /// No description provided for @resumenFinanciero.
  ///
  /// In es, this message translates to:
  /// **'Resumen financiero'**
  String get resumenFinanciero;

  /// No description provided for @reversaVentasYStock.
  ///
  /// In es, this message translates to:
  /// **'Reversa ventas y stock'**
  String get reversaVentasYStock;

  /// No description provided for @reversionDeVentasYStock.
  ///
  /// In es, this message translates to:
  /// **'Reversión de ventas y stock'**
  String get reversionDeVentasYStock;

  /// No description provided for @revisaLosDatos.
  ///
  /// In es, this message translates to:
  /// **'Revisa los datos'**
  String get revisaLosDatos;

  /// No description provided for @sedesGeorreferenciadas.
  ///
  /// In es, this message translates to:
  /// **'SEDES GEORREFERENCIADAS'**
  String get sedesGeorreferenciadas;

  /// No description provided for @stockOrdenadoPorCercania.
  ///
  /// In es, this message translates to:
  /// **'STOCK ORDENADO POR CERCANÍA'**
  String get stockOrdenadoPorCercania;

  /// No description provided for @sedesActivas.
  ///
  /// In es, this message translates to:
  /// **'Sedes activas'**
  String get sedesActivas;

  /// No description provided for @sedesYStockCercano.
  ///
  /// In es, this message translates to:
  /// **'Sedes y Stock Cercano'**
  String get sedesYStockCercano;

  /// No description provided for @seleccionaAlMenos1RepuestoPara.
  ///
  /// In es, this message translates to:
  /// **'Selecciona al menos 1 repuesto para devolver'**
  String get seleccionaAlMenos1RepuestoPara;

  /// No description provided for @seleccionaAlMenosUnNegocio.
  ///
  /// In es, this message translates to:
  /// **'Selecciona al menos un negocio'**
  String get seleccionaAlMenosUnNegocio;

  /// No description provided for @seleccionarProveedor.
  ///
  /// In es, this message translates to:
  /// **'Seleccionar Proveedor'**
  String get seleccionarProveedor;

  /// No description provided for @siEscribesUnaContrasenaManualDebe.
  ///
  /// In es, this message translates to:
  /// **'Si escribes una contraseña manual, debe tener al menos 6 caracteres'**
  String get siEscribesUnaContrasenaManualDebe;

  /// No description provided for @sinRegistrosDeAuditoriaAun.
  ///
  /// In es, this message translates to:
  /// **'Sin registros de auditoría aún'**
  String get sinRegistrosDeAuditoriaAun;

  /// No description provided for @soloCatalogo.
  ///
  /// In es, this message translates to:
  /// **'Solo Catálogo'**
  String get soloCatalogo;

  /// No description provided for @soloElPropietarioDeLaCuenta.
  ///
  /// In es, this message translates to:
  /// **'Solo el propietario de la cuenta puede modificar la apariencia global.'**
  String get soloElPropietarioDeLaCuenta;

  /// No description provided for @soloEnStock.
  ///
  /// In es, this message translates to:
  /// **'Solo en stock'**
  String get soloEnStock;

  /// No description provided for @stockGlobal.
  ///
  /// In es, this message translates to:
  /// **'Stock Global'**
  String get stockGlobal;

  /// No description provided for @stockAnadidoExitosamente.
  ///
  /// In es, this message translates to:
  /// **'Stock añadido exitosamente'**
  String get stockAnadidoExitosamente;

  /// No description provided for @suscripcionMensualCopilotoIa.
  ///
  /// In es, this message translates to:
  /// **'Suscripción Mensual — Copiloto IA'**
  String get suscripcionMensualCopilotoIa;

  /// No description provided for @tamanoDeLetra.
  ///
  /// In es, this message translates to:
  /// **'Tamaño de letra'**
  String get tamanoDeLetra;

  /// No description provided for @ticketEnviadoALaImpresoraTermica.
  ///
  /// In es, this message translates to:
  /// **'Ticket enviado a la impresora térmica.'**
  String get ticketEnviadoALaImpresoraTermica;

  /// No description provided for @todoElInventarioEstaEnNiveles.
  ///
  /// In es, this message translates to:
  /// **'Todo el inventario está en niveles óptimos.'**
  String get todoElInventarioEstaEnNiveles;

  /// No description provided for @urlDeLogoOpcional.
  ///
  /// In es, this message translates to:
  /// **'URL de logo (opcional)'**
  String get urlDeLogoOpcional;

  /// No description provided for @urlDelLogoOpcional.
  ///
  /// In es, this message translates to:
  /// **'URL del Logo (opcional)'**
  String get urlDelLogoOpcional;

  /// No description provided for @ventaOnlineCreaVentaAutomatica.
  ///
  /// In es, this message translates to:
  /// **'Venta online (crea Venta automática)'**
  String get ventaOnlineCreaVentaAutomatica;

  /// No description provided for @ventasTotalesDelPeriodo.
  ///
  /// In es, this message translates to:
  /// **'Ventas totales del periodo'**
  String get ventasTotalesDelPeriodo;

  /// No description provided for @verCompraFinal.
  ///
  /// In es, this message translates to:
  /// **'Ver compra final'**
  String get verCompraFinal;

  /// No description provided for @verTodas.
  ///
  /// In es, this message translates to:
  /// **'Ver todas'**
  String get verTodas;

  /// No description provided for @volverAlSelectorDeNegocios.
  ///
  /// In es, this message translates to:
  /// **'Volver al selector de negocios'**
  String get volverAlSelectorDeNegocios;

  /// No description provided for @wompiPseNequiQrBreB.
  ///
  /// In es, this message translates to:
  /// **'Wompi (PSE / Nequi / QR / Bre-B)'**
  String get wompiPseNequiQrBreB;

  /// No description provided for @wompiMpStripeYBreB.
  ///
  /// In es, this message translates to:
  /// **'Wompi, MP, Stripe y Bre-B'**
  String get wompiMpStripeYBreB;

  /// No description provided for @wompiMercadoPagoStripeYQr.
  ///
  /// In es, this message translates to:
  /// **'Wompi, Mercado Pago, Stripe y QR con tu logo'**
  String get wompiMercadoPagoStripeYQr;

  /// No description provided for @estasSeguroDeQueDeseasCerrar.
  ///
  /// In es, this message translates to:
  /// **'¿Estás seguro de que deseas cerrar sesión?'**
  String get estasSeguroDeQueDeseasCerrar;

  /// No description provided for @estasSeguroDeQueDeseasEliminar.
  ///
  /// In es, this message translates to:
  /// **'¿Estás seguro de que deseas eliminar este registro?'**
  String get estasSeguroDeQueDeseasEliminar;

  /// No description provided for @nuevoEn360partes.
  ///
  /// In es, this message translates to:
  /// **'¿Nuevo en 360PARTES?'**
  String get nuevoEn360partes;

  /// No description provided for @queDeseasCrear.
  ///
  /// In es, this message translates to:
  /// **'¿Qué deseas crear?'**
  String get queDeseasCrear;

  /// No description provided for @queNegocioQuieresAdministrar.
  ///
  /// In es, this message translates to:
  /// **'¿Qué negocio quieres administrar?'**
  String get queNegocioQuieresAdministrar;

  /// No description provided for @itemSing.
  ///
  /// In es, this message translates to:
  /// **'Ítem (sing.)'**
  String get itemSing;

  /// No description provided for @itemsPlur.
  ///
  /// In es, this message translates to:
  /// **'Ítems (plur.)'**
  String get itemsPlur;

  /// No description provided for @reportes2.
  ///
  /// In es, this message translates to:
  /// **'REPORTES'**
  String get reportes2;

  /// No description provided for @contactos.
  ///
  /// In es, this message translates to:
  /// **'CONTACTOS'**
  String get contactos;

  /// No description provided for @catalogo.
  ///
  /// In es, this message translates to:
  /// **'CATÁLOGO'**
  String get catalogo;

  /// No description provided for @pagosDianYContabilidad.
  ///
  /// In es, this message translates to:
  /// **'PAGOS, DIAN Y CONTABILIDAD'**
  String get pagosDianYContabilidad;

  /// No description provided for @equipoOfflineYSeguridad.
  ///
  /// In es, this message translates to:
  /// **'EQUIPO, OFFLINE Y SEGURIDAD'**
  String get equipoOfflineYSeguridad;

  /// No description provided for @enLineaTodoSincronizado.
  ///
  /// In es, this message translates to:
  /// **'En línea · Todo sincronizado'**
  String get enLineaTodoSincronizado;

  /// No description provided for @sinConexionModoLocalActivo.
  ///
  /// In es, this message translates to:
  /// **'Sin conexión · Modo local activo'**
  String get sinConexionModoLocalActivo;

  /// No description provided for @superadminGlobal.
  ///
  /// In es, this message translates to:
  /// **'SuperAdmin Global'**
  String get superadminGlobal;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'es'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppLocalizationsEn();
    case 'es':
      return AppLocalizationsEs();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
