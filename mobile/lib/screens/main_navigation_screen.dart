import 'package:flutter/material.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'dashboard_screen.dart';
import 'inventory_screen.dart';
import 'pos_screen.dart';
import 'expenses_screen.dart';
import 'more_screen.dart';
import '../providers/auth_provider.dart';
import '../providers/navigation_provider.dart';
import '../providers/offline_provider.dart';
import '../providers/websocket_provider.dart';
import '../widgets/liquid_glass.dart';
import '../widgets/mobile_ux_kit.dart';
import 'product_form_screen.dart';
import 'statistics_screen.dart';
import '../l10n/app_tr.dart';

class MainNavigationScreen extends ConsumerStatefulWidget {
  const MainNavigationScreen({super.key});

  @override
  ConsumerState<MainNavigationScreen> createState() => _MainNavigationScreenState();
}

class _MainNavigationScreenState extends ConsumerState<MainNavigationScreen>
    with WidgetsBindingObserver {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    if (state == AppLifecycleState.resumed) {
      final offline = ref.read(offlineSyncProvider);
      if (offline.isOnline && offline.pendingCount > 0) {
        ref.read(offlineSyncProvider.notifier).syncQueue();
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final currentIndex = ref.watch(navigationIndexProvider);
    final authState = ref.watch(authProvider);
    final offlineState = ref.watch(offlineSyncProvider);
    ref.watch(websocketProvider); // Mantener conexión websocket viva cuando hay red

    final itemPlural = authState.branding['item_label_plural']?.toString();
    final invLabel =
        (itemPlural != null && itemPlural.isNotEmpty) ? itemPlural : 'Inventario';

    final screens = <Widget>[];
    final navItems = <LiquidNavItem>[];

    if (authState.hasModule('dashboard')) {
      screens.add(const DashboardScreen());
      navItems.add(LiquidNavItem(
        icon: PhosphorIconsRegular.house,
        selectedIcon: PhosphorIconsFill.house,
        label: trRaw('Inicio'),
      ));
    }
    if (authState.hasModule('inventory')) {
      screens.add(const InventoryScreen());
      navItems.add(LiquidNavItem(
        icon: PhosphorIconsRegular.package,
        selectedIcon: PhosphorIconsFill.package,
        label: invLabel,
      ));
    }
    if (authState.hasModule('pos')) {
      screens.add(const PosScreen());
      navItems.add(LiquidNavItem(
        icon: PhosphorIconsRegular.shoppingCart,
        selectedIcon: PhosphorIconsFill.shoppingCart,
        label: trRaw('Vender'),
      ));
    }
    if (authState.hasModule('purchases_expenses') || authState.hasModule('debts')) {
      screens.add(const ExpensesScreen());
      navItems.add(LiquidNavItem(
        icon: PhosphorIconsRegular.wallet,
        selectedIcon: PhosphorIconsFill.wallet,
        label: trRaw('Gastos'),
      ));
    }

    // Siempre incluir "Más" para cuenta, cambio de negocio, centro offline y cierre de sesión
    screens.add(const MoreScreen());
    navItems.add(LiquidNavItem(
      icon: PhosphorIconsRegular.list,
      selectedIcon: PhosphorIconsFill.list,
      label: trRaw('Más'),
      badgeCount: offlineState.totalQueued,
    ));

    final safeIndex = currentIndex >= screens.length ? 0 : currentIndex;

    // Speed Dial rápido en la pantalla principal (Pattern #9)
    final speedDialActions = <SpeedDialAction>[];
    final posIdx = authState.hasModule('pos')
        ? (authState.hasModule('dashboard') ? 1 : 0) +
            (authState.hasModule('inventory') ? 1 : 0)
        : -1;
    final expIdx = (authState.hasModule('purchases_expenses') ||
            authState.hasModule('debts'))
        ? (authState.hasModule('dashboard') ? 1 : 0) +
            (authState.hasModule('inventory') ? 1 : 0) +
            (authState.hasModule('pos') ? 1 : 0)
        : -1;

    if (posIdx >= 0 && posIdx < screens.length) {
      speedDialActions.add(SpeedDialAction(
        label: trRaw('Nueva Venta (POS)'),
        icon: PhosphorIconsBold.shoppingCart,
        color: const Color(0xFF0284C7),
        onTap: () => ref.read(navigationIndexProvider.notifier).state = posIdx,
      ));
    }
    if (authState.hasModule('inventory')) {
      speedDialActions.add(SpeedDialAction(
        label: trRaw('Nuevo Producto'),
        icon: PhosphorIconsBold.package,
        color: const Color(0xFF10B981),
        onTap: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const ProductFormScreen()),
        ),
      ));
    }
    if (expIdx >= 0 && expIdx < screens.length) {
      speedDialActions.add(SpeedDialAction(
        label: trRaw('Registrar Gasto'),
        icon: PhosphorIconsBold.wallet,
        color: const Color(0xFFF59E0B),
        onTap: () => ref.read(navigationIndexProvider.notifier).state = expIdx,
      ));
    }
    if (authState.hasModule('dashboard')) {
      speedDialActions.add(SpeedDialAction(
        label: trRaw('Analítica BI'),
        icon: PhosphorIconsBold.chartLineUp,
        color: const Color(0xFF8B5CF6),
        onTap: () => Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const StatisticsScreen()),
        ),
      ));
    }

    return Scaffold(
      extendBody: true,
      body: Stack(
        children: [
          Column(
            children: [
              const OfflineStatusBanner(),
              Expanded(
                child: IndexedStack(
                  index: safeIndex,
                  children: screens,
                ),
              ),
            ],
          ),
          if (safeIndex == 0 && speedDialActions.isNotEmpty)
            Positioned(
              right: 16,
              bottom: 92,
              child: SpeedDialFab(actions: speedDialActions),
            ),
        ],
      ),
      bottomNavigationBar: navItems.length >= 2
          ? LiquidGlassNavBar(
              items: navItems,
              selectedIndex: safeIndex,
              onSelect: (index) {
                ref.read(navigationIndexProvider.notifier).state = index;
              },
            )
          : null,
    );
  }
}
