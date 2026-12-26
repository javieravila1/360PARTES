import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:intl/intl.dart';
import '../api/api_client.dart';
import 'en_catalog.g.dart';

/// Motor de localización reactivo para 360PARTES Flutter (ES <-> EN).
/// - Usa la misma fuente única de verdad (`web/src/i18n/locales` -> `en_catalog.g.dart` + `app_*.arb`).
/// - Imprime claves faltantes en modo debug (`kDebugMode`).
/// - Soporta modo pseudo-traducción (`⟪...⟫`) para QA visual instantáneo.
class AppTr {
  static bool pseudoMode = false;
  static final Set<String> _loggedMissing = <String>{};

  static String _matchCase(String source, String target) {
    if (source == source.toUpperCase() && source != source.toLowerCase()) {
      return target.toUpperCase();
    }
    return target;
  }

  static String? _translateDynamic(String s) {
    // Interpolated Flutter strings
    final patterns = <(RegExp, String Function(RegExpMatch))>[
      (RegExp(r'^(\d+)\s+repuestos en carrito$'), (m) => '${m[1]} items in cart'),
      (RegExp(r'^(\d+)\s+cambios\s*→$'), (m) => '${m[1]} changes →'),
      (RegExp(r'^(\d+)\s+unidades restantes$'), (m) => '${m[1]} units remaining'),
      (RegExp(r'^(.+?)\s+disp\.$'), (m) => '${m[1]} avail.'),
      (RegExp(r'^(\d+)\s+operación\(es\) pendientes en el dispositivo$'), (m) => '${m[1]} pending offline operation(s) on device'),
      (RegExp(r'^Tienes (\d+) operación\(es\) offline pendientes\. Recomendamos sincronizarlas antes de salir \(se conservarán guardadas en el dispositivo\)\.$'), (m) => 'You have ${m[1]} pending offline operation(s). We recommend syncing before signing out (they stay saved on device).'),
      (RegExp(r'^Ver cola offline \((\d+)\)$'), (m) => 'View offline queue (${m[1]})'),
      (RegExp(r'^Dueños \((\d+)\)$'), (m) => 'Owners (${m[1]})'),
      (RegExp(r'^Negocios \((\d+)\)$'), (m) => 'Branches (${m[1]})'),
      (RegExp(r'^Todos \((\d+)\)$'), (m) => 'All (${m[1]})'),
      (RegExp(r'^EN OTROS NEGOCIOS \((\d+)\)$'), (m) => 'IN OTHER BRANCHES (${m[1]})'),
      (RegExp(r'^LOTES DISPONIBLES \((\d+)\)$'), (m) => 'AVAILABLE BATCHES (${m[1]})'),
      (RegExp(r'^Acceso a todos mis negocios \((\d+)\)$'), (m) => 'Access to all my branches (${m[1]})'),
      (RegExp(r'^\+(\d+) más$'), (m) => '+${m[1]} more'),
      (RegExp(r'^\+(\d+) mes(?:es)?$'), (m) => '+${m[1]} mo'),
      (RegExp(r'^Lote #(\d+)$'), (m) => 'Batch #${m[1]}'),
      (RegExp(r'^Venta #(.+)$'), (m) => 'Sale #${m[1]}'),
      (RegExp(r'^Stock:\s*(.+)$'), (m) => 'Stock: ${m[1]}'),
      (RegExp(r'^Pagado:\s*(.+)$'), (m) => 'Paid: ${m[1]}'),
      (RegExp(r'^Resta:\s*(.+)$'), (m) => 'Remaining: ${m[1]}'),
      (RegExp(r'^Resta por pagar:\s*(.+)$'), (m) => 'Remaining balance: ${m[1]}'),
      (RegExp(r'^Límite:\s*(.+)$'), (m) => 'Due: ${m[1]}'),
      (RegExp(r'^Fecha:\s*(.+)$'), (m) => 'Date: ${m[1]}'),
      (RegExp(r'^Antes:\s*(.+)$'), (m) => 'Before: ${m[1]}'),
      (RegExp(r'^Después:\s*(.+)$'), (m) => 'After: ${m[1]}'),
      (RegExp(r'^Usuario:\s*(.+)$'), (m) => 'User: ${m[1]}'),
      (RegExp(r'^Negocio:\s*(.+)$'), (m) => 'Branch: ${m[1]}'),
      (RegExp(r'^Combo:\s*(.+)$'), (m) => 'Bundle: ${m[1]}'),
      (RegExp(r'^Llave actual:\s*(.+)$'), (m) => 'Current key: ${m[1]}'),
      (RegExp(r'^Venta Sugerida:\s*(.+)$'), (m) => 'Suggested Price: ${m[1]}'),
      (RegExp(r'^Sug:\s*(.+)$'), (m) => 'Sug: ${m[1]}'),
      (RegExp(r'^Añadir Stock:\s*(.+)$'), (m) => 'Add Stock: ${m[1]}'),
      (RegExp(r'^Nuevo negocio para\s+(.+)$'), (m) => 'New branch for ${m[1]}'),
      (RegExp(r'^Buscando código:\s*(.+)$'), (m) => 'Searching code: ${m[1]}'),
      (RegExp(r'^Mis\s+(.+)$'), (m) => 'My ${translateCore(m[1]!, 'en')}'),
      (RegExp(r'^Buscar\s+(.+?)\.\.\.$'), (m) => 'Search ${translateCore(m[1]!, 'en')}...'),
      (RegExp(r'^Crear Nuevo\s+(.+)$'), (m) => 'Create New ${translateCore(m[1]!, 'en')}'),
      (RegExp(r'^Crear\s+(.+)$'), (m) => 'Create ${translateCore(m[1]!, 'en')}'),
      (RegExp(r'^Seleccionar\s+(.+)$'), (m) => 'Select ${translateCore(m[1]!, 'en')}'),
      (RegExp(r'^No hay\s+(.+?)\s+registrados\.?$'), (m) => 'No ${translateCore(m[1]!, 'en').toLowerCase()} registered.'),
      (RegExp(r'^No se encontraron\s+(.+)$'), (m) => 'No ${translateCore(m[1]!, 'en').toLowerCase()} found'),
      (RegExp(r'^¿Deseas eliminar a?\s*(.+?)\?$'), (m) => 'Delete ${m[1]}?'),
      (RegExp(r'^¿Estás seguro de que quieres eliminar\s+(.+?)\?$'), (m) => 'Are you sure you want to delete ${m[1]}?'),
      (RegExp(r'^Comprados:\s*(.+?)\s*\|\s*Precio:\s*(.+)$'), (m) => 'Purchased: ${m[1]} | Price: ${m[2]}'),
      (RegExp(r'^Ingreso:\s*(.+?)\s*\|\s*Stock:\s*(.+)$'), (m) => 'Date: ${m[1]} | Stock: ${m[2]}'),
      (RegExp(r'^Factura\s+(.+?)\s+emitida\s+\((.+)\)$'), (m) => 'Invoice ${m[1]} issued (${m[2]})'),
      (RegExp(r'^Cupón\s+(.+?)\s+aplicado\s+\((.+)\)$'), (m) => 'Coupon ${m[1]} applied (${m[2]})'),
      (RegExp(r'^Cupón inválido:\s*(.+)$'), (m) => 'Invalid coupon: ${m[1]}'),
      (RegExp(r'^Link\s+(.+?)\s+generado y copiado al portapapeles$'), (m) => 'Link ${m[1]} created & copied to clipboard'),
      (RegExp(r'^Gasto\s+(.+?)\s+guardado offline\. Se sincronizará al volver internet\.$'), (m) => 'Expense ${m[1]} saved offline. It will sync when online.'),
      (RegExp(r'^Conexión segura\s+·\s+©\s+(\d{4})\s+360PARTES$'), (m) => 'Secure connection  ·  © ${m[1]} 360PARTES'),
      (RegExp(r'^Error al cargar SuperAdmin:\s*(.+)$'), (m) => 'Error loading SuperAdmin: ${m[1]}'),
      (RegExp(r'^Error al cargar encargados:\s*(.+)$'), (m) => 'Error loading staff: ${m[1]}'),
      (RegExp(r'^Error al cargar información:\s*(.+)$'), (m) => 'Error loading info: ${m[1]}'),
      (RegExp(r'^Error al eliminar:\s*(.+)$'), (m) => 'Error deleting: ${m[1]}'),
      (RegExp(r'^Error al facturar:\s*(.+)$'), (m) => 'Error invoicing: ${m[1]}'),
      (RegExp(r'^Error al guardar:\s*(.+)$'), (m) => 'Error saving: ${m[1]}'),
      (RegExp(r'^Error al procesar venta:\s*(.+)$'), (m) => 'Error processing sale: ${m[1]}'),
      (RegExp(r'^Error cargando documentos:\s*(.+)$'), (m) => 'Error loading documents: ${m[1]}'),
      (RegExp(r'^Error cargando facturación electrónica:\s*(.+)$'), (m) => 'Error loading e-invoicing: ${m[1]}'),
      (RegExp(r'^Error cargando links:\s*(.+)$'), (m) => 'Error loading links: ${m[1]}'),
      (RegExp(r'^Error creando documento:\s*(.+)$'), (m) => 'Error creating document: ${m[1]}'),
      (RegExp(r'^Error de impresión Bluetooth:\s*(.+)$'), (m) => 'Bluetooth print error: ${m[1]}'),
      (RegExp(r'^Error emitiendo Nota Crédito:\s*(.+)$'), (m) => 'Error issuing Credit Note: ${m[1]}'),
      (RegExp(r'^Error exportando CSV:\s*(.+)$'), (m) => 'Error exporting CSV: ${m[1]}'),
      (RegExp(r'^No se pudo actualizar estado:\s*(.+)$'), (m) => 'Could not update status: ${m[1]}'),
      (RegExp(r'^No se pudo confirmar:\s*(.+)$'), (m) => 'Could not confirm: ${m[1]}'),
      (RegExp(r'^No se pudo emitir:\s*(.+)$'), (m) => 'Could not issue: ${m[1]}'),
      (RegExp(r'^No se pudo generar link online:\s*(.+)$'), (m) => 'Could not generate online link: ${m[1]}'),
      (RegExp(r'^Esperando negocio\.\.\.\s*(.+)$'), (m) => 'Waiting for branch... ${m[1]}'),
    ];

    for (final (rx, fn) in patterns) {
      final m = rx.firstMatch(s);
      if (m != null) return fn(m);
    }
    return null;
  }

  static String translateCore(String text, String langCode) {
    final trimmed = text.trim();
    if (trimmed.isEmpty) return text;

    if (langCode != 'en') {
      return pseudoMode ? '⟪$text⟫' : text;
    }

    final hit = kEnCatalog[trimmed.toLowerCase()];
    if (hit != null) {
      final res = _matchCase(trimmed, hit);
      return pseudoMode ? '⟪$res⟫' : res;
    }

    final dyn = _translateDynamic(trimmed);
    if (dyn != null) {
      return pseudoMode ? '⟪$dyn⟫' : dyn;
    }

    if (kDebugMode && !_loggedMissing.contains(trimmed)) {
      _loggedMissing.add(trimmed);
      debugPrint('[i18n MISSING KEY] (en) "$trimmed"');
    }
    return pseudoMode ? '⟪$text⟫' : text;
  }
}

/// Traduce un texto de UI de forma reactiva usando el `Locale` activo del árbol de widgets.
String tr(BuildContext context, String text) {
  final code = Localizations.maybeLocaleOf(context)?.languageCode ?? ApiClient.activeLanguage;
  return AppTr.translateCore(text, code);
}

/// Traduce usando el idioma activo sin requerir BuildContext (útil en servicios/notifiers).
String trRaw(String text) {
  return AppTr.translateCore(text, ApiClient.activeLanguage);
}

/// Formatea fechas respetando el idioma activo de la app (intl).
String formatLocalizedDate(BuildContext context, DateTime date, {String pattern = 'yMMMd'}) {
  final locale = Localizations.maybeLocaleOf(context)?.toString() ?? ApiClient.activeLanguage;
  return DateFormat(pattern, locale).format(date);
}

/// Formatea moneda respetando el idioma activo de la app (intl).
String formatLocalizedMoney(BuildContext context, num amount, {String symbol = r'$', int decimals = 0}) {
  final locale = Localizations.maybeLocaleOf(context)?.toString() ?? 'es_CO';
  return NumberFormat.currency(locale: locale, symbol: symbol, decimalDigits: decimals).format(amount);
}
