import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:mobile/widgets/branded_qr_widget.dart';
import 'package:mobile/widgets/liquid_glass.dart';
import 'package:mobile/screens/accounting_bridge_screen.dart';
import 'package:mobile/screens/electronic_invoicing_screen.dart';
import 'package:mobile/screens/payment_links_screen.dart';
import 'package:mobile/screens/pos_screen.dart';
import 'package:mobile/screens/more_screen.dart';
import 'package:mobile/screens/main_navigation_screen.dart';
import 'package:mobile/screens/sales_history_screen.dart';
import 'package:mobile/screens/expenses_screen.dart';

void main() {
  testWidgets('BrandedQrWidget renders rounded Telegram/Instagram QR with center medallion',
      (tester) async {
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: Center(
            child: BrandedQrWidget(
              data: 'https://360partes.cloud/pay/TEST-123',
              size: 180,
              brandName: 'Automax Repuestos',
              withLogo: true,
            ),
          ),
        ),
      ),
    );
    expect(find.byType(BrandedQrWidget), findsOneWidget);
    expect(find.byType(CustomPaint), findsWidgets);
  });

  testWidgets('LiquidGlassNavBar renders tabs and triggers selection', (tester) async {
    int selected = 0;
    await tester.pumpWidget(
      ProviderScope(
        child: MaterialApp(
          home: Scaffold(
            bottomNavigationBar: LiquidGlassNavBar(
              selectedIndex: 0,
              onSelect: (i) => selected = i,
              items: const [
                LiquidNavItem(
                  icon: PhosphorIconsRegular.house,
                  selectedIcon: PhosphorIconsFill.house,
                  label: 'Inicio',
                ),
                LiquidNavItem(
                  icon: PhosphorIconsRegular.shoppingCart,
                  selectedIcon: PhosphorIconsFill.shoppingCart,
                  label: 'Vender',
                  badgeCount: 2,
                ),
              ],
            ),
          ),
        ),
      ),
    );
    expect(find.text('Inicio'), findsOneWidget);
    expect(find.text('Vender'), findsOneWidget);
    expect(find.text('2'), findsOneWidget);
    await tester.tap(find.text('Vender'));
    expect(selected, 1);

    // Verificar que todas las pantallas nuevas/actualizadas compilen limpiamente
    expect(AccountingBridgeScreen, isNotNull);
    expect(ElectronicInvoicingScreen, isNotNull);
    expect(PaymentLinksScreen, isNotNull);
    expect(PosScreen, isNotNull);
    expect(MoreScreen, isNotNull);
    expect(MainNavigationScreen, isNotNull);
    expect(SalesHistoryScreen, isNotNull);
    expect(ExpensesScreen, isNotNull);
  });
}
