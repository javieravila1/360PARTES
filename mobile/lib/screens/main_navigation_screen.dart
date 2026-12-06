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
import '../providers/websocket_provider.dart';

class MainNavigationScreen extends ConsumerWidget {
  const MainNavigationScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final currentIndex = ref.watch(navigationIndexProvider);
    final authState = ref.watch(authProvider);
    ref.watch(websocketProvider); // Mantener conexión websocket viva

    final itemPlural = authState.branding['item_label_plural']?.toString();
    final invLabel = (itemPlural != null && itemPlural.isNotEmpty) ? itemPlural : 'Inventario';

    final screens = <Widget>[];
    final destinations = <NavigationDestination>[];

    if (authState.hasModule('dashboard')) {
      screens.add(const DashboardScreen());
      destinations.add(const NavigationDestination(
        icon: Icon(PhosphorIconsRegular.house),
        selectedIcon: Icon(PhosphorIconsFill.house),
        label: 'Inicio',
      ));
    }
    if (authState.hasModule('inventory')) {
      screens.add(const InventoryScreen());
      destinations.add(NavigationDestination(
        icon: const Icon(PhosphorIconsRegular.package),
        selectedIcon: const Icon(PhosphorIconsFill.package),
        label: invLabel,
      ));
    }
    if (authState.hasModule('pos')) {
      screens.add(const PosScreen());
      destinations.add(const NavigationDestination(
        icon: Icon(PhosphorIconsRegular.shoppingCart),
        selectedIcon: Icon(PhosphorIconsFill.shoppingCart),
        label: 'Vender',
      ));
    }
    if (authState.hasModule('purchases_expenses') || authState.hasModule('debts')) {
      screens.add(const ExpensesScreen());
      destinations.add(const NavigationDestination(
        icon: Icon(PhosphorIconsRegular.wallet),
        selectedIcon: Icon(PhosphorIconsFill.wallet),
        label: 'Gastos',
      ));
    }

    // Siempre incluir "Más" para cuenta, cambio de negocio y cierre de sesión
    screens.add(const MoreScreen());
    destinations.add(const NavigationDestination(
      icon: Icon(PhosphorIconsRegular.list),
      selectedIcon: Icon(PhosphorIconsFill.list),
      label: 'Más',
    ));

    final safeIndex = currentIndex >= screens.length ? 0 : currentIndex;

    return Scaffold(
      body: IndexedStack(
        index: safeIndex,
        children: screens,
      ),
      bottomNavigationBar: destinations.length >= 2
          ? NavigationBar(
              selectedIndex: safeIndex,
              onDestinationSelected: (index) {
                ref.read(navigationIndexProvider.notifier).state = index;
              },
              destinations: destinations,
            )
          : null,
    );
  }
}
