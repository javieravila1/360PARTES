import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/auth_provider.dart';
import '../providers/businesses_provider.dart';
import '../providers/locale_provider.dart';
import '../providers/offline_provider.dart';
import '../l10n/app_tr.dart';
import '../api/api_client.dart';
import 'accounting_bridge_screen.dart';
import 'entity_list_screen.dart';
import 'sales_history_screen.dart';
import 'returns_screen.dart';
import 'statistics_screen.dart';
import 'availability_screen.dart';
import 'staff_management_screen.dart';
import 'payment_links_screen.dart';
import 'electronic_invoicing_screen.dart';
import 'geo_map_screen.dart';
import 'commercial_docs_screen.dart';
import '../widgets/form_widgets.dart';
import '../widgets/liquid_glass.dart';

class MoreScreen extends ConsumerWidget {
  const MoreScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final business = ref.watch(currentBusinessProvider);
    final authState = ref.watch(authProvider);
    final activeLocale = ref.watch(localeProvider);
    final isEn = activeLocale.languageCode == 'en';
    final offlineState = ref.watch(offlineSyncProvider);
    final businessName = business?['name'] ?? 'Mi Negocio';
    final roleLabel = authState.isSuperAdmin
        ? 'SuperAdmin Global'
        : (authState.branding['brand_name']?.toString() ?? 'Administrador');

    void open(Widget w) => Navigator.push(context, MaterialPageRoute(builder: (_) => w));

    return Scaffold(
      appBar: AppBar(title: Text(trRaw('Más'))),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 32),
        children: [
          Container(
            padding: const EdgeInsets.all(18),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF111827) : const Color(0xFF1E293B),
              borderRadius: BorderRadius.circular(22),
              border: isDark ? Border.all(color: const Color(0xFF273244)) : null,
            ),
            child: Row(
              children: [
                ClipRRect(
                  borderRadius: BorderRadius.circular(14),
                  child: Image.asset('lib/public/image.png', width: 52, height: 52, fit: BoxFit.cover),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(businessName,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w700, letterSpacing: -0.3)),
                      const SizedBox(height: 2),
                      Text(roleLabel, style: TextStyle(color: Colors.white.withValues(alpha: 0.65), fontSize: 13)),
                    ],
                  ),
                ),
              ],
            ),
          ),
          if (authState.isSuperAdmin) ...[
            const SizedBox(height: 20),
            _buildCardGroup(isDark: isDark, children: [
              _item(
                context,
                isDark,
                icon: PhosphorIconsRegular.shieldCheck,
                title: trRaw('Panel SuperAdmin'),
                subtitle: trRaw('Dueños, módulos, permisos y branding global'),
                onTap: () => context.go('/superadmin'),
              ),
            ]),
          ],
          const SizedBox(height: 24),
          if (authState.hasModule('dashboard') || authState.hasModule('pos')) ...[
            _sectionLabel('REPORTES', muted),
            _buildCardGroup(isDark: isDark, children: [
              if (authState.hasModule('dashboard'))
                _item(context, isDark, icon: PhosphorIconsRegular.chartPieSlice, title: trRaw('Analítica BI'), subtitle: trRaw('Gráficas, márgenes y finanzas del negocio'), onTap: () => open(const StatisticsScreen())),
              if (authState.hasModule('dashboard') && authState.hasModule('pos')) _divider(isDark),
              if (authState.hasModule('pos'))
                _item(context, isDark, icon: PhosphorIconsRegular.receipt, title: trRaw('Historial de ventas'), subtitle: trRaw('Consulta ventas realizadas'), onTap: () => open(const SalesHistoryScreen())),
              if (authState.hasModule('pos')) _divider(isDark),
              if (authState.hasModule('pos'))
                _item(context, isDark, icon: PhosphorIconsRegular.clipboardText, title: trRaw('Cotizaciones y Órdenes'), subtitle: trRaw('Cotizaciones, órdenes, remisiones y facturar en 1 clic'), onTap: () => open(const CommercialDocsScreen())),
            ]),
            const SizedBox(height: 24),
          ],
          if (authState.hasModule('customers') || authState.hasModule('suppliers') || authState.hasModule('returns')) ...[
            _sectionLabel('CONTACTOS', muted),
            _buildCardGroup(isDark: isDark, children: [
              if (authState.hasModule('customers'))
                _item(context, isDark, icon: PhosphorIconsRegular.users, title: trRaw('Clientes'), subtitle: trRaw('Gestiona tu cartera de clientes'), onTap: () => open(const EntityListScreen(entityType: EntityType.customers))),
              if (authState.hasModule('customers') && authState.hasModule('suppliers')) _divider(isDark),
              if (authState.hasModule('suppliers'))
                _item(context, isDark, icon: PhosphorIconsRegular.truck, title: trRaw('Proveedores'), subtitle: trRaw('Administra tus proveedores'), onTap: () => open(const EntityListScreen(entityType: EntityType.suppliers))),
              if ((authState.hasModule('customers') || authState.hasModule('suppliers')) && authState.hasModule('returns')) _divider(isDark),
              if (authState.hasModule('returns'))
                _item(context, isDark, icon: PhosphorIconsRegular.arrowUUpLeft, title: trRaw('Devoluciones'), subtitle: trRaw('Reversa ventas y stock'), onTap: () => open(const ReturnsScreen())),
            ]),
            const SizedBox(height: 24),
          ],
          if (authState.hasModule('availability') || authState.hasModule('categories') || authState.hasModule('brands')) ...[
            _sectionLabel('CATÁLOGO', muted),
            _buildCardGroup(isDark: isDark, children: [
              if (authState.hasModule('availability'))
                _item(context, isDark, icon: PhosphorIconsRegular.magnifyingGlass, title: trRaw('Disponibilidad global'), subtitle: trRaw('Consulta stock en todos los negocios'), onTap: () => open(const AvailabilityScreen())),
              if (authState.hasModule('availability') && authState.hasModule('categories')) _divider(isDark),
              if (authState.hasModule('categories'))
                _item(context, isDark, icon: PhosphorIconsRegular.tag, title: trRaw('Categorías'), subtitle: trRaw('Organiza tus productos'), onTap: () => open(const EntityListScreen(entityType: EntityType.categories))),
              if (authState.hasModule('categories') && authState.hasModule('brands')) _divider(isDark),
              if (authState.hasModule('brands'))
                _item(context, isDark, icon: PhosphorIconsRegular.bookmarks, title: trRaw('Marcas'), subtitle: trRaw('Gestiona las marcas'), onTap: () => open(const EntityListScreen(entityType: EntityType.brands))),
            ]),
            const SizedBox(height: 24),
          ],
          if (authState.hasModule('online_payments') || authState.hasModule('electronic_invoicing') || authState.hasModule('accounting_bridge') || authState.hasModule('geo_maps')) ...[
            _sectionLabel('PAGOS, DIAN Y CONTABILIDAD', muted),
            _buildCardGroup(isDark: isDark, children: [
              if (authState.hasModule('online_payments'))
                _item(context, isDark, icon: PhosphorIconsRegular.creditCard, title: trRaw('Pagos Online y Links QR'), subtitle: trRaw('Wompi, Mercado Pago, Stripe y QR con tu logo'), onTap: () => open(const PaymentLinksScreen())),
              if (authState.hasModule('online_payments') && authState.hasModule('electronic_invoicing')) _divider(isDark),
              if (authState.hasModule('electronic_invoicing'))
                _item(context, isDark, icon: PhosphorIconsRegular.fileText, title: trRaw('Facturación DIAN / Factus'), subtitle: trRaw('Emisión electrónica, Notas Crédito y CUFE'), onTap: () => open(const ElectronicInvoicingScreen())),
              if ((authState.hasModule('online_payments') || authState.hasModule('electronic_invoicing')) && authState.hasModule('accounting_bridge')) _divider(isDark),
              if (authState.hasModule('accounting_bridge'))
                _item(context, isDark, icon: PhosphorIconsRegular.bookOpen, title: trRaw('Puente Contable'), subtitle: trRaw('IVA, utilidad y exportación Siigo / Alegra / World Office'), onTap: () => open(const AccountingBridgeScreen())),
              if ((authState.hasModule('online_payments') || authState.hasModule('electronic_invoicing') || authState.hasModule('accounting_bridge')) && authState.hasModule('geo_maps')) _divider(isDark),
              if (authState.hasModule('geo_maps'))
                _item(context, isDark, icon: PhosphorIconsRegular.mapPin, title: trRaw('Sedes y Stock Cercano'), subtitle: trRaw('Georreferenciación y búsqueda por km'), onTap: () => open(const GeoMapScreen())),
            ]),
            const SizedBox(height: 24),
          ],
          _sectionLabel('EQUIPO, OFFLINE Y SEGURIDAD', muted),
          _buildCardGroup(isDark: isDark, children: [
            _item(
              context,
              isDark,
              icon: offlineState.isOnline ? PhosphorIconsRegular.cloudCheck : PhosphorIconsRegular.wifiSlash,
              title: trRaw('Centro Offline y Sincronización'),
              subtitle: offlineState.totalQueued > 0
                  ? '${offlineState.totalQueued} operación(es) pendientes en el dispositivo'
                  : (offlineState.isOnline ? 'En línea · Todo sincronizado' : 'Sin conexión · Modo local activo'),
              onTap: () => showOfflineSyncQueueSheet(context),
            ),
            _divider(isDark),
            _item(
              context,
              isDark,
              icon: PhosphorIconsRegular.globe,
              title: tr(context, 'Idioma de la aplicación'),
              subtitle: isEn ? 'English (EN) · Tap to switch to ES' : 'Español (ES) · Toca para cambiar a EN',
              onTap: () => ref.read(localeProvider.notifier).toggle(),
            ),
            _divider(isDark),
            _item(context, isDark, icon: PhosphorIconsRegular.slidersHorizontal, title: trRaw('Mi Plan, Permisos y Apariencia'), subtitle: trRaw('Consulta módulos, permisos y personaliza colores/letra'), onTap: () => context.push('/my-system')),
            _divider(isDark),
            if (!authState.isEmployee && authState.hasModule('staff') && authState.hasPermission('staff', 'view')) ...[
              _item(context, isDark, icon: PhosphorIconsRegular.users, title: trRaw('Encargados y Permisos'), subtitle: trRaw('Parametriza módulos y acciones por colaborador'), onTap: () => open(const StaffManagementScreen())),
              _divider(isDark),
            ],
            _item(context, isDark, icon: PhosphorIconsRegular.storefront, title: trRaw('Cambiar negocio'), subtitle: trRaw('Volver al selector de negocios'), onTap: () => context.go('/businesses')),
            _divider(isDark),
            _item(context, isDark, icon: PhosphorIconsRegular.key, title: trRaw('Cambiar contraseña'), subtitle: trRaw('Actualiza tu clave de acceso'), onTap: () => _showChangePasswordDialog(context, ref)),
          ]),
          const SizedBox(height: 24),
          _buildCardGroup(isDark: isDark, children: [
            ListTile(
              contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
              leading: Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(color: const Color(0xFFB91C1C).withValues(alpha: 0.1), borderRadius: BorderRadius.circular(12)),
                child: const Icon(PhosphorIconsRegular.signOut, color: Color(0xFFB91C1C), size: 20),
              ),
              title: Text(trRaw('Cerrar sesión'), style: TextStyle(fontWeight: FontWeight.w600, color: Color(0xFFB91C1C))),
              onTap: () => _showLogoutDialog(context, ref),
            ),
          ]),
        ],
      ),
    );
  }

  Widget _sectionLabel(String text, Color muted) => Padding(
        padding: const EdgeInsets.only(left: 6, bottom: 10),
        child: Text(text, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: muted, letterSpacing: 1.3)),
      );

  Widget _buildCardGroup({required bool isDark, required List<Widget> children}) {
    return Material(
      color: isDark ? const Color(0xFF111827) : Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(children: children),
    );
  }

  Widget _item(BuildContext context, bool isDark, {required IconData icon, required String title, required String subtitle, required VoidCallback onTap}) {
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    return ListTile(
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      leading: Container(
        padding: const EdgeInsets.all(10),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF1F2A3D) : const Color(0xFFF1F5F9),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Icon(icon, size: 20, color: isDark ? const Color(0xFFE2E8F0) : const Color(0xFF334155)),
      ),
      title: Text(title, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
      subtitle: Text(subtitle, style: TextStyle(fontSize: 12, color: muted)),
      trailing: Icon(PhosphorIconsRegular.caretRight, size: 18, color: muted),
      onTap: onTap,
    );
  }

  Widget _divider(bool isDark) => Divider(height: 1, indent: 70, color: isDark ? const Color(0xFF273244) : const Color(0xFFF1F5F9));

  void _showLogoutDialog(BuildContext context, WidgetRef ref) {
    final pendingCount = ref.read(offlineSyncProvider).totalQueued;
    showFormSheet(
      context: context,
      title: trRaw('Cerrar sesión'),
      subtitle: pendingCount > 0
          ? 'Tienes $pendingCount operación(es) offline pendientes. Recomendamos sincronizarlas antes de salir (se conservarán guardadas en el dispositivo).'
          : '¿Estás seguro de que deseas cerrar sesión?',
      builder: (c, setState) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (pendingCount > 0) ...[
              AppButton(
                label: trRaw('Ver cola offline ($pendingCount)'),
                onPressed: () {
                  Navigator.pop(c);
                  showOfflineSyncQueueSheet(context);
                },
                icon: PhosphorIconsRegular.cloudArrowUp,
              ),
              const SizedBox(height: 10),
            ],
            AppButton(
              label: trRaw('Cerrar sesión de todas formas'),
              onPressed: () {
                Navigator.pop(c);
                ref.read(authProvider.notifier).logout();
              },
              icon: PhosphorIconsRegular.signOut,
              color: FormColors.danger,
            ),
          ],
        );
      },
    );
  }

  void _showChangePasswordDialog(BuildContext context, WidgetRef ref) {
    final currentCtrl = TextEditingController();
    final newCtrl = TextEditingController();
    bool isSaving = false;
    bool obscureCurrent = true;
    bool obscureNew = true;

    showFormSheet(
      context: context,
      title: trRaw('Cambiar contraseña'),
      builder: (c, setModalState) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AppField(
              label: trRaw('Contraseña Actual'),
              controller: currentCtrl,
              obscure: obscureCurrent,
              required: true,
              suffix: IconButton(
                icon: Icon(obscureCurrent ? PhosphorIconsRegular.eye : PhosphorIconsRegular.eyeSlash, size: 20),
                onPressed: () => setModalState(() => obscureCurrent = !obscureCurrent),
              ),
            ),
            const SizedBox(height: 16),
            AppField(
              label: trRaw('Nueva Contraseña'),
              controller: newCtrl,
              obscure: obscureNew,
              required: true,
              suffix: IconButton(
                icon: Icon(obscureNew ? PhosphorIconsRegular.eye : PhosphorIconsRegular.eyeSlash, size: 20),
                onPressed: () => setModalState(() => obscureNew = !obscureNew),
              ),
            ),
            const SizedBox(height: 24),
            AppButton(
              label: trRaw('Actualizar Contraseña'),
              loading: isSaving,
              onPressed: () async {
                if (currentCtrl.text.isEmpty || newCtrl.text.isEmpty) return;
                setModalState(() => isSaving = true);
                try {
                  await apiClient.put('/auth/change-password', data: {
                    'current_password': currentCtrl.text,
                    'new_password': newCtrl.text,
                  });
                  if (c.mounted) {
                    Navigator.pop(c);
                    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Contraseña actualizada correctamente'))));
                  }
                } catch (e) {
                  if (c.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red));
                  }
                } finally {
                  if (c.mounted) setModalState(() => isSaving = false);
                }
              },
            ),
          ],
        );
      },
    );
  }
}
