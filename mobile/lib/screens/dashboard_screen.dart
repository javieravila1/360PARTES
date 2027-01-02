import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';

import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../providers/businesses_provider.dart';
import '../providers/dashboard_provider.dart';
import '../providers/inventory_provider.dart';
import '../providers/navigation_provider.dart';
import '../screens/availability_screen.dart';
import '../screens/electronic_invoicing_screen.dart';
import '../screens/entity_list_screen.dart';
import '../screens/geo_map_screen.dart';
import '../screens/payment_links_screen.dart';
import '../screens/returns_screen.dart';
import '../screens/statistics_screen.dart';
import '../widgets/form_widgets.dart';
import '../widgets/mobile_ux_kit.dart';
import '../widgets/notifications_sheet.dart';
import '../l10n/app_tr.dart';

class _HubTileData {
  final String title;
  final String subtitle;
  final IconData icon;
  final Color color;
  final String? badge;
  final VoidCallback onTap;

  const _HubTileData({
    required this.title,
    required this.subtitle,
    required this.icon,
    required this.color,
    this.badge,
    required this.onTap,
  });
}

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  String _fmtMoney(num val) {
    final s = val.round().toString();
    final neg = s.startsWith('-');
    final digits = neg ? s.substring(1) : s;
    final buf = StringBuffer();
    for (int i = 0; i < digits.length; i++) {
      final revIdx = digits.length - i;
      buf.write(digits[i]);
      if (revIdx > 1 && revIdx % 3 == 1) buf.write('.');
    }
    return '${neg ? '-' : ''}\$$buf';
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final currentBusiness = ref.watch(currentBusinessProvider);
    final authState = ref.watch(authProvider);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    ref.listen(businessesProvider, (previous, next) {
      if (next.hasValue && ref.read(currentBusinessProvider) == null) {
        ref.read(currentBusinessProvider.notifier).init(next.value!);
      }
    });

    if (currentBusiness == null) {
      final businessesAsync = ref.watch(businessesProvider);
      return Scaffold(
        backgroundColor: Theme.of(context).colorScheme.surface,
        body: businessesAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (e, s) => Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(PhosphorIconsRegular.warning, size: 48, color: Color(0xFFB45309)),
                const SizedBox(height: 12),
                Text(
                  trRaw('Error al cargar negocios'),
                  style: TextStyle(color: isDark ? Colors.white : Colors.black87, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () => ref.invalidate(businessesProvider),
                  child: Text(trRaw('Reintentar')),
                ),
              ],
            ),
          ),
          data: (businesses) {
            WidgetsBinding.instance.addPostFrameCallback((_) {
              if (ref.read(currentBusinessProvider) == null && businesses.isNotEmpty) {
                ref.read(currentBusinessProvider.notifier).init(businesses);
              }
            });
            return const Center(child: CircularProgressIndicator());
          },
        ),
      );
    }

    final dashboardAsync = ref.watch(dashboardProvider);

    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.surface,
      body: dashboardAsync.when(
        loading: () => const DashboardSkeletonView(),
        error: (error, stack) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(PhosphorIconsRegular.warning, size: 48, color: Color(0xFFB45309)),
                const SizedBox(height: 12),
                Text(
                  trRaw('Error al cargar el panel principal'),
                  style: TextStyle(color: isDark ? Colors.white : Colors.black87, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                Text(
                  '$error',
                  style: TextStyle(color: isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B), fontSize: 12),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () => ref.invalidate(dashboardProvider),
                  child: Text(trRaw('Reintentar')),
                ),
              ],
            ),
          ),
        ),
        data: (metrics) {
          final lowStock = metrics['low_stock'] as List<dynamic>? ?? [];
          final salesChart = metrics['sales_chart'] as List<dynamic>? ?? [];
          final recentAct = (metrics['recent_activity'] as List<dynamic>? ?? [])
              .whereType<Map<String, dynamic>>()
              .toList();
          final totalSales = (metrics['total_sales'] as num? ?? 0);
          final totalProfit = (metrics['total_profit'] as num? ?? 0);
          final totalExpenses = (metrics['total_expenses'] as num? ?? 0);
          final netBalance =
              (metrics['profit_after_expenses'] as num?) ?? (totalSales - totalExpenses);
          final marginPct = totalSales > 0
              ? ((totalProfit / totalSales) * 100).round().clamp(0, 100)
              : 0;

          final salesPts = salesChart
              .map((e) => double.tryParse((e['total'] ?? 0).toString()) ?? 0.0)
              .toList();
          final profitPts = salesChart
              .map((e) => double.tryParse((e['profit'] ?? 0).toString()) ?? 0.0)
              .toList();

          final heatmapSrc = recentAct.isNotEmpty
              ? recentAct
              : salesChart
                  .map((d) => <String, dynamic>{
                        'date': '${d['date']}T14:00:00',
                        'amount': d['total'],
                      })
                  .toList();

          return RefreshIndicator(
            onRefresh: () async {
              final _ = await ref.refresh(dashboardProvider.future);
              if (context.mounted) {
                AppFloatingToast.show(
                  context,
                  trRaw('Indicadores actualizados'),
                  isSuccess: true,
                );
              }
            },
            child: SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildEditorialHero(metrics, authState, isDark, context, ref),
                  const SizedBox(height: 18),
                  SnapKpiCarousel(
                    items: [
                      SparklineKpiItem(
                        title: trRaw('Ventas Totales'),
                        value: _fmtMoney(totalSales),
                        subtitle: trRaw('Facturación bruta'),
                        badge: trRaw('Live'),
                        points: salesPts,
                        accent: const Color(0xFF38BDF8),
                      ),
                      SparklineKpiItem(
                        title: trRaw('Balance Neto'),
                        value: _fmtMoney(netBalance),
                        subtitle: trRaw('Ventas menos gastos'),
                        badge: netBalance >= 0 ? '+$marginPct%' : trRaw('Alerta'),
                        points: profitPts,
                        accent: const Color(0xFF10B981),
                        isHero: netBalance >= 0,
                      ),
                      SparklineKpiItem(
                        title: trRaw('Utilidad Neta'),
                        value: _fmtMoney(totalProfit),
                        subtitle: trRaw('Margen sobre costo'),
                        badge: '$marginPct%',
                        points: profitPts,
                        accent: const Color(0xFF10B981),
                      ),
                      SparklineKpiItem(
                        title: trRaw('Gastos Operativos'),
                        value: _fmtMoney(totalExpenses),
                        subtitle: trRaw('Egresos del periodo'),
                        badge: trRaw('Caja'),
                        points: salesPts.map((v) => v * 0.3).toList(),
                        accent: const Color(0xFFF59E0B),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  _buildOwnerModulesHub(metrics, authState, isDark, context, ref),
                  const SizedBox(height: 22),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Column(
                      children: [
                        SegmentedGaugeCard(
                          title: trRaw('Eficiencia Operativa'),
                          subtitle: trRaw('Margen real frente a facturación'),
                          percentage: marginPct,
                          centerLabel: trRaw('Margen'),
                          rows: [
                            SegmentedGaugeRow(
                              label: trRaw('Ventas'),
                              value: _fmtMoney(totalSales),
                              color: const Color(0xFF38BDF8),
                            ),
                            SegmentedGaugeRow(
                              label: trRaw('Utilidad'),
                              value: _fmtMoney(totalProfit),
                              color: const Color(0xFF10B981),
                            ),
                            SegmentedGaugeRow(
                              label: trRaw('Gastos'),
                              value: _fmtMoney(totalExpenses),
                              color: const Color(0xFFF59E0B),
                            ),
                          ],
                        ),
                        const SizedBox(height: 14),
                        ActivityHeatmapCard(
                          title: trRaw('Mapa de Calor · Horas Pico'),
                          subtitle: trRaw('Actividad por día y franja horaria'),
                          events: heatmapSrc,
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 22),
                  _buildInventoryCostSection(metrics, isDark, context, ref),
                  const SizedBox(height: 22),
                  _buildLowStockSection(lowStock, isDark),
                  const SizedBox(height: 110),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  Widget _sectionTitle(String text, {String? subtitle, Widget? trailing}) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                text,
                style: const TextStyle(fontSize: 16.5, fontWeight: FontWeight.w800, letterSpacing: -0.3),
              ),
              if (subtitle != null) ...[
                const SizedBox(height: 2),
                Text(
                  subtitle,
                  style: const TextStyle(fontSize: 11.5, color: Color(0xFF94A3B8)),
                ),
              ],
            ],
          ),
        ),
        if (trailing != null) trailing,
      ],
    );
  }

  Widget _buildEditorialHero(
    Map<String, dynamic> metrics,
    AuthState authState,
    bool isDark,
    BuildContext context,
    WidgetRef ref,
  ) {
    final currentBusiness = ref.watch(currentBusinessProvider);
    final businessName = currentBusiness?['name']?.toString() ?? 'Mi Negocio';
    final firstName = (authState.user?['first_name']?.toString() ?? '').trim();
    final greeting = firstName.isNotEmpty ? 'Hola, $firstName' : 'Hola, ${authState.displayName}';
    final borderColor = isDark ? Colors.white.withValues(alpha: 0.10) : const Color(0xFFE2E8F0);
    final cardColor = isDark ? const Color(0xFF0E1728) : Colors.white;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final totalSales = (metrics['total_sales'] as num? ?? 0);
    final totalProfit = (metrics['total_profit'] as num? ?? 0);
    final totalExpenses = (metrics['total_expenses'] as num? ?? 0);
    final netBalance = (metrics['profit_after_expenses'] as num?) ?? (totalSales - totalExpenses);

    return Stack(
      clipBehavior: Clip.none,
      children: [
        Container(
          height: 248,
          width: double.infinity,
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF050E1C), Color(0xFF0A1C32), Color(0xFF071324)],
            ),
            borderRadius: BorderRadius.vertical(bottom: Radius.circular(30)),
          ),
          child: SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 12, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      SizedBox(
                        width: 44,
                        height: 44,
                        child: Image.asset('lib/public/image.png', fit: BoxFit.contain),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: InkWell(
                          borderRadius: BorderRadius.circular(20),
                          onTap: () => _showBusinessSelector(context, ref),
                          child: Container(
                            padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 6),
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.08),
                              borderRadius: BorderRadius.circular(20),
                              border: Border.all(color: Colors.white.withValues(alpha: 0.14)),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(PhosphorIconsRegular.storefront, size: 14, color: Color(0xFF38BDF8)),
                                const SizedBox(width: 6),
                                Flexible(
                                  child: Text(
                                    businessName,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 4),
                                Icon(PhosphorIconsBold.caretDown, size: 12, color: Colors.white.withValues(alpha: 0.7)),
                              ],
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 6),
                      const NotificationBellButton(iconColor: Colors.white),
                      IconButton(
                        tooltip: trRaw('Mi Plan y Apariencia'),
                        icon: Icon(PhosphorIconsRegular.slidersHorizontal, color: Colors.white.withValues(alpha: 0.85), size: 20),
                        onPressed: () => context.push('/my-system'),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Text(
                    trRaw('PRINCIPAL · PANEL OPERATIVO'),
                    style: TextStyle(
                      color: const Color(0xFF67E8F9).withValues(alpha: 0.85),
                      fontSize: 10.5,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 1.4,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    greeting,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      color: Colors.white,
                      fontWeight: FontWeight.w800,
                      fontSize: 26,
                      letterSpacing: -0.7,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),

        // Resumen financiero compacto + acceso a Analítica BI
        Container(
          margin: const EdgeInsets.only(top: 174, left: 16, right: 16),
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            color: cardColor,
            borderRadius: BorderRadius.circular(22),
            border: Border.all(color: borderColor),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: isDark ? 0.35 : 0.06),
                blurRadius: 24,
                offset: const Offset(0, 10),
              ),
            ],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(trRaw('Resumen financiero'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5, color: muted)),
                  _buildTimeFilterDropdown(ref),
                ],
              ),
              const SizedBox(height: 8),
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          _fmtMoney(totalSales),
                          style: TextStyle(
                            fontSize: 32,
                            fontWeight: FontWeight.w800,
                            color: isDark ? Colors.white : const Color(0xFF0F172A),
                            letterSpacing: -1.1,
                          ),
                        ),
                        Text(trRaw('Ventas totales del periodo'), style: TextStyle(color: muted, fontSize: 11.5)),
                      ],
                    ),
                  ),
                  InkWell(
                    borderRadius: BorderRadius.circular(12),
                    onTap: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const StatisticsScreen())),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
                      decoration: BoxDecoration(
                        color: const Color(0xFF0EA5E9).withValues(alpha: isDark ? 0.16 : 0.10),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: const Color(0xFF38BDF8).withValues(alpha: 0.32)),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(PhosphorIconsRegular.chartLineUp, size: 15, color: Color(0xFF0EA5E9)),
                          SizedBox(width: 5),
                          Text(
                            trRaw('Analítica BI'),
                            style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF0EA5E9)),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 14),
                child: Divider(color: borderColor, height: 1),
              ),
              Row(
                children: [
                  Expanded(
                    child: _miniMetric('Utilidad', _fmtMoney(totalProfit), const Color(0xFF10B981), muted),
                  ),
                  Container(width: 1, height: 30, color: borderColor),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _miniMetric('Gastos', _fmtMoney(totalExpenses), const Color(0xFFEF4444), muted),
                  ),
                  Container(width: 1, height: 30, color: borderColor),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _miniMetric('Balance', _fmtMoney(netBalance), const Color(0xFF38BDF8), muted),
                  ),
                ],
              ),
              if (authState.hasModule('pos')) ...[
                const SizedBox(height: 16),
                SizedBox(
                  width: double.infinity,
                  child: ElevatedButton.icon(
                    onPressed: () => ref.read(navigationIndexProvider.notifier).state = 2,
                    icon: const Icon(PhosphorIconsBold.shoppingCart, size: 18),
                    label: Text(trRaw('Abrir Punto de Venta (POS)')),
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }

  Widget _miniMetric(String label, String value, Color valueColor, Color muted) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(label, style: TextStyle(color: muted, fontSize: 11, fontWeight: FontWeight.w600)),
        const SizedBox(height: 3),
        FittedBox(
          fit: BoxFit.scaleDown,
          alignment: Alignment.centerLeft,
          child: Text(value, style: TextStyle(fontSize: 15.5, fontWeight: FontWeight.w800, color: valueColor)),
        ),
      ],
    );
  }

  Widget _buildOwnerModulesHub(
    Map<String, dynamic> metrics,
    AuthState authState,
    bool isDark,
    BuildContext context,
    WidgetRef ref,
  ) {
    void open(Widget page) => Navigator.push(context, MaterialPageRoute(builder: (_) => page));

    final lowStockCount = (metrics['low_stock'] as List<dynamic>? ?? []).length;

    final primaryModules = <_HubTileData>[
      if (authState.hasModule('dashboard'))
        _HubTileData(
          title: trRaw('Analítica BI'),
          subtitle: trRaw('Gráficas, márgenes y finanzas'),
          icon: PhosphorIconsRegular.chartPieSlice,
          color: const Color(0xFF0EA5E9),
          onTap: () => open(const StatisticsScreen()),
        ),
      if (authState.hasModule('inventory'))
        _HubTileData(
          title: trRaw('Inventario'),
          subtitle: trRaw('Artículos, lotes y stock'),
          icon: PhosphorIconsRegular.package,
          color: const Color(0xFF10B981),
          badge: lowStockCount > 0 ? '$lowStockCount bajos' : null,
          onTap: () => ref.read(navigationIndexProvider.notifier).state = 1,
        ),
      if (authState.hasModule('availability'))
        _HubTileData(
          title: trRaw('Stock Global'),
          subtitle: trRaw('Consulta en todas las sedes'),
          icon: PhosphorIconsRegular.magnifyingGlass,
          color: const Color(0xFF6366F1),
          onTap: () => open(const AvailabilityScreen()),
        ),
      if (authState.hasModule('purchases_expenses') || authState.hasModule('debts'))
        _HubTileData(
          title: trRaw('Compras y Caja'),
          subtitle: trRaw('Egresos, compras y deudas'),
          icon: PhosphorIconsRegular.wallet,
          color: const Color(0xFFF59E0B),
          onTap: () => ref.read(navigationIndexProvider.notifier).state = 3,
        ),
      if (authState.hasModule('customers'))
        _HubTileData(
          title: trRaw('Clientes'),
          subtitle: trRaw('Directorio y cartera'),
          icon: PhosphorIconsRegular.users,
          color: const Color(0xFF14B8A6),
          onTap: () => open(const EntityListScreen(entityType: EntityType.customers)),
        ),
      if (authState.hasModule('suppliers'))
        _HubTileData(
          title: trRaw('Proveedores'),
          subtitle: trRaw('Aliados y abastecimiento'),
          icon: PhosphorIconsRegular.truck,
          color: const Color(0xFF8B5CF6),
          onTap: () => open(const EntityListScreen(entityType: EntityType.suppliers)),
        ),
      if (authState.hasModule('returns'))
        _HubTileData(
          title: trRaw('Devoluciones'),
          subtitle: trRaw('Reversión de ventas y stock'),
          icon: PhosphorIconsRegular.arrowUUpLeft,
          color: const Color(0xFFEC4899),
          onTap: () => open(const ReturnsScreen()),
        ),
      if (authState.hasModule('online_payments'))
        _HubTileData(
          title: trRaw('Pagos Online y QR'),
          subtitle: trRaw('Wompi, MP, Stripe y Bre-B'),
          icon: PhosphorIconsRegular.creditCard,
          color: const Color(0xFF06B6D4),
          badge: 'Fintech',
          onTap: () => open(const PaymentLinksScreen()),
        ),
      if (authState.hasModule('electronic_invoicing'))
        _HubTileData(
          title: trRaw('DIAN / Factus'),
          subtitle: trRaw('Factura electrónica UBL 2.1'),
          icon: PhosphorIconsRegular.fileText,
          color: const Color(0xFF3B82F6),
          badge: 'Fiscal',
          onTap: () => open(const ElectronicInvoicingScreen()),
        ),
      if (authState.hasModule('geo_maps'))
        _HubTileData(
          title: trRaw('Mapa de Sedes'),
          subtitle: trRaw('Geolocalización y stock cercano'),
          icon: PhosphorIconsRegular.mapPin,
          color: const Color(0xFF22C55E),
          badge: 'GPS',
          onTap: () => open(const GeoMapScreen()),
        ),
    ];

    final cardColor = isDark ? const Color(0xFF0E1728) : Colors.white;
    final borderColor = isDark ? Colors.white.withValues(alpha: 0.09) : const Color(0xFFE2E8F0);
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionTitle(
            'Módulos de tu negocio',
            subtitle: trRaw('Accesos habilitados para tu plan y rol'),
          ),
          const SizedBox(height: 12),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: primaryModules.length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              mainAxisSpacing: 11,
              crossAxisSpacing: 11,
              childAspectRatio: 1.38,
            ),
            itemBuilder: (_, idx) {
              final m = primaryModules[idx];
              return Material(
                color: cardColor,
                borderRadius: BorderRadius.circular(18),
                child: InkWell(
                  borderRadius: BorderRadius.circular(18),
                  onTap: m.onTap,
                  child: Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: borderColor),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Container(
                              padding: const EdgeInsets.all(8),
                              decoration: BoxDecoration(
                                color: m.color.withValues(alpha: isDark ? 0.16 : 0.10),
                                borderRadius: BorderRadius.circular(11),
                              ),
                              child: Icon(m.icon, size: 19, color: m.color),
                            ),
                            if (m.badge != null)
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2.5),
                                decoration: BoxDecoration(
                                  color: m.color.withValues(alpha: 0.14),
                                  borderRadius: BorderRadius.circular(10),
                                ),
                                child: Text(
                                  m.badge!,
                                  style: TextStyle(fontSize: 9.5, fontWeight: FontWeight.w700, color: m.color),
                                ),
                              )
                            else
                              Icon(PhosphorIconsRegular.arrowRight, size: 14, color: muted),
                          ],
                        ),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              m.title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              m.subtitle,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(fontSize: 11, color: muted),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _buildInventoryCostSection(
    Map<String, dynamic> metrics,
    bool isDark,
    BuildContext context,
    WidgetRef ref,
  ) {
    final borderColor = isDark ? Colors.white.withValues(alpha: 0.09) : const Color(0xFFE2E8F0);
    final cardColor = isDark ? const Color(0xFF0E1728) : Colors.white;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final currentBusiness = ref.watch(currentBusinessProvider);
    final currentBizId = currentBusiness?['id']?.toString();
    final invCost = (metrics['inventory_cost'] as num? ?? 0).toDouble();
    final invRetail = (metrics['inventory_value'] as num? ?? 0).toDouble();
    final potentialProfit =
        (metrics['potential_profit'] as num? ?? (invRetail > invCost ? invRetail - invCost : 0)).toDouble();
    final bizInvList = metrics['businesses_inventory'] as List<dynamic>? ?? [];

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Container(
        padding: const EdgeInsets.all(18),
        decoration: BoxDecoration(
          color: cardColor,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: borderColor),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                const Icon(PhosphorIconsRegular.storefront, color: Color(0xFF0D9488), size: 18),
                const SizedBox(width: 8),
                Text(
                  trRaw('Valoración de inventario'),
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                    color: isDark ? Colors.white : const Color(0xFF0F172A),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
                    decoration: BoxDecoration(
                      color: isDark ? Colors.white.withValues(alpha: 0.03) : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: borderColor),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(trRaw('Costo stock'), style: TextStyle(color: muted, fontSize: 11, fontWeight: FontWeight.w600)),
                        const SizedBox(height: 5),
                        FittedBox(
                          fit: BoxFit.scaleDown,
                          child: Text(
                            _fmtMoney(invCost),
                            style: TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                              color: isDark ? Colors.white : const Color(0xFF0F172A),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 11),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0284C7).withValues(alpha: isDark ? 0.12 : 0.06),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(color: const Color(0xFF38BDF8).withValues(alpha: 0.25)),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          trRaw('Valor venta'),
                          style: TextStyle(
                            color: isDark ? const Color(0xFF38BDF8) : const Color(0xFF0284C7),
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                        const SizedBox(height: 5),
                        FittedBox(
                          fit: BoxFit.scaleDown,
                          child: Text(
                            _fmtMoney(invRetail),
                            style: TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.w800,
                              color: isDark ? const Color(0xFF38BDF8) : const Color(0xFF0284C7),
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
            if (potentialProfit > 0) ...[
              const SizedBox(height: 10),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: const Color(0xFF10B981).withValues(alpha: isDark ? 0.12 : 0.07),
                  borderRadius: BorderRadius.circular(11),
                  border: Border.all(color: const Color(0xFF10B981).withValues(alpha: 0.22)),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      children: [
                        const Icon(PhosphorIconsRegular.sparkle, size: 13, color: Color(0xFF10B981)),
                        const SizedBox(width: 6),
                        Text(
                          trRaw('Margen proyectado'),
                          style: TextStyle(
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                            color: isDark ? const Color(0xFF34D399) : const Color(0xFF065F46),
                          ),
                        ),
                      ],
                    ),
                    Text(
                      '+${_fmtMoney(potentialProfit)} ${invRetail > 0 ? "(${((potentialProfit / invRetail) * 100).round()}%)" : ""}',
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: isDark ? const Color(0xFF34D399) : const Color(0xFF065F46),
                      ),
                    ),
                  ],
                ),
              ),
            ],
            if (bizInvList.length > 1) ...[
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 14),
                child: Divider(color: borderColor, height: 1),
              ),
              Text(trRaw('Sedes activas'), style: TextStyle(color: muted, fontSize: 12, fontWeight: FontWeight.w700)),
              const SizedBox(height: 8),
              ...bizInvList.map((biz) {
                final bId = biz['business_id']?.toString();
                final isCur = bId == currentBizId || biz['is_current'] == true;
                final bVal = (biz['inventory_value'] as num? ?? 0).toDouble();
                final bProds = (biz['total_products'] as num? ?? 0).toInt();

                return InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: isCur
                      ? null
                      : () async {
                          final businessesAsync = ref.read(businessesProvider);
                          final allB = businessesAsync.value ?? [];
                          final target = allB.firstWhere(
                            (item) => item['business']['id']?.toString() == bId,
                            orElse: () => {'business': {'id': bId, 'name': biz['business_name']}},
                          )['business'];
                          await ref.read(currentBusinessProvider.notifier).setBusiness(bId!, target);
                          ref.invalidate(dashboardProvider);
                          ref.invalidate(inventoryProvider);
                        },
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 7),
                    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                    decoration: BoxDecoration(
                      color: isCur
                          ? const Color(0xFF0EA5E9).withValues(alpha: isDark ? 0.14 : 0.08)
                          : (isDark ? Colors.white.withValues(alpha: 0.025) : const Color(0xFFF8FAFC)),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: isCur ? const Color(0xFF38BDF8).withValues(alpha: 0.35) : borderColor,
                      ),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(
                            trRaw('${biz['business_name'] ?? 'Sede'} · $bProds ref.'),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontWeight: isCur ? FontWeight.w700 : FontWeight.w600,
                              fontSize: 12.5,
                            ),
                          ),
                        ),
                        Text(
                          _fmtMoney(bVal),
                          style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w700, color: Color(0xFF38BDF8)),
                        ),
                      ],
                    ),
                  ),
                );
              }),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildLowStockSection(List<dynamic> lowStock, bool isDark) {
    final borderColor = isDark ? Colors.white.withValues(alpha: 0.09) : const Color(0xFFE2E8F0);
    final cardColor = isDark ? const Color(0xFF0E1728) : Colors.white;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _sectionTitle('Stock crítico (${lowStock.length})'),
          const SizedBox(height: 12),
          if (lowStock.isEmpty)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18),
              decoration: BoxDecoration(
                color: cardColor,
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: borderColor),
              ),
              child: Row(
                children: [
                  const Icon(PhosphorIconsRegular.checkCircle, color: Color(0xFF10B981)),
                  const SizedBox(width: 12),
                  Text(trRaw('Todo el inventario está en niveles óptimos.'), style: TextStyle(color: muted, fontWeight: FontWeight.w500)),
                ],
              ),
            ),
          ...lowStock.take(6).map((item) {
            final stock = ((item['stock'] as num?) ?? 0).toInt();
            final isOut = stock == 0;
            final accent = isOut ? const Color(0xFFEF4444) : const Color(0xFFF59E0B);
            return Container(
              margin: const EdgeInsets.only(bottom: 9),
              padding: const EdgeInsets.all(13),
              decoration: BoxDecoration(
                color: cardColor,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: borderColor),
              ),
              child: Row(
                children: [
                  Container(width: 4, height: 34, decoration: BoxDecoration(color: accent, borderRadius: BorderRadius.circular(2))),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          item['name']?.toString() ?? 'Producto',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                        ),
                        Text(trRaw('$stock unidades restantes'), style: TextStyle(color: muted, fontSize: 12)),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                    decoration: BoxDecoration(
                      color: accent.withValues(alpha: 0.12),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      isOut ? 'Agotado' : 'Bajo',
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: accent),
                    ),
                  ),
                ],
              ),
            );
          }),
        ],
      ),
    );
  }

  void _showBusinessSelector(BuildContext context, WidgetRef ref) {
    final businessesAsync = ref.read(businessesProvider);
    final currentBusiness = ref.read(currentBusinessProvider);

    showModalBottomSheet(
      context: context,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(22))),
      builder: (context) => Container(
        padding: const EdgeInsets.all(16),
        height: 400,
        child: Column(
          children: [
            Text(trRaw('Cambiar de sede / negocio'), style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
            const SizedBox(height: 14),
            Expanded(
              child: businessesAsync.when(
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (err, stack) => Center(child: Text(trRaw('Error: $err'))),
                data: (businesses) => ListView.builder(
                  itemCount: businesses.length + 1,
                  itemBuilder: (context, index) {
                    if (index == businesses.length) {
                      return ListTile(
                        leading: const Icon(PhosphorIconsRegular.plusCircle),
                        title: Text(trRaw('Crear nuevo negocio'), style: TextStyle(fontWeight: FontWeight.w700)),
                        onTap: () {
                          Navigator.pop(context);
                          _showCreateBusinessDialog(context, ref);
                        },
                      );
                    }
                    final b = businesses[index]['business'];
                    final isSelected = currentBusiness?['id'] == b['id'];
                    return ListTile(
                      leading: const Icon(PhosphorIconsRegular.storefront),
                      title: Text(b['name'], style: TextStyle(fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500)),
                      trailing: isSelected ? const Icon(PhosphorIconsBold.check, color: Color(0xFF0EA5E9)) : null,
                      onTap: () async {
                        Navigator.pop(context);
                        await ref.read(currentBusinessProvider.notifier).setBusiness(b['id'].toString(), b);
                        ref.invalidate(dashboardProvider);
                        ref.invalidate(inventoryProvider);
                      },
                    );
                  },
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _showCreateBusinessDialog(BuildContext context, WidgetRef ref) {
    final controller = TextEditingController();
    bool isSaving = false;

    showFormSheet(
      context: context,
      title: trRaw('Nuevo Negocio'),
      builder: (c, setState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AppField(
            label: trRaw('Nombre del negocio'),
            controller: controller,
            required: true,
            icon: PhosphorIconsRegular.storefront,
          ),
          const SizedBox(height: 20),
          AppButton(
            label: trRaw('Crear'),
            loading: isSaving,
            onPressed: () async {
              if (controller.text.trim().isEmpty) return;
              setState(() => isSaving = true);
              try {
                await apiClient.post('/businesses/', data: {'name': controller.text.trim()});
                ref.invalidate(businessesProvider);
                if (c.mounted) {
                  Navigator.pop(c);
                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Negocio creado'))));
                }
              } catch (e) {
                if (c.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Error: $e'))));
                }
              } finally {
                if (c.mounted) setState(() => isSaving = false);
              }
            },
          ),
        ],
      ),
    );
  }

  Widget _buildTimeFilterDropdown(WidgetRef ref) {
    final currentFilter = ref.watch(dashboardTimeFilterProvider);
    String getLabel(String val) {
      switch (val) {
        case 'today':
          return 'Hoy';
        case 'this_week':
          return 'Semana';
        case 'this_month':
          return 'Mes';
        case 'this_semester':
          return 'Semestre';
        case 'this_year':
          return 'Año';
        case 'all_time':
          return 'Todo';
        default:
          return 'Hoy';
      }
    }

    return PopupMenuButton<String>(
      onSelected: (val) => ref.read(dashboardTimeFilterProvider.notifier).state = val,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 5),
        decoration: BoxDecoration(
          color: const Color(0xFF64748B).withValues(alpha: 0.14),
          borderRadius: BorderRadius.circular(20),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(getLabel(currentFilter), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12)),
            const SizedBox(width: 4),
            const Icon(PhosphorIconsRegular.caretDown, size: 13),
          ],
        ),
      ),
      itemBuilder: (context) => [
        PopupMenuItem(value: 'today', child: Text(trRaw('Hoy'))),
        PopupMenuItem(value: 'this_week', child: Text(trRaw('Esta Semana'))),
        PopupMenuItem(value: 'this_month', child: Text(trRaw('Este Mes'))),
        PopupMenuItem(value: 'this_semester', child: Text(trRaw('Este Semestre'))),
        PopupMenuItem(value: 'this_year', child: Text(trRaw('Este Año'))),
        PopupMenuItem(value: 'all_time', child: Text(trRaw('Todo el Tiempo'))),
      ],
    );
  }
}
