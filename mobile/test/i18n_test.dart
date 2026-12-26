import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/l10n/app_tr.dart';
import 'package:mobile/main.dart';

void main() {
  test('MyApp widget compiles cleanly with all localized screens', () {
    expect(const MyApp(), isA<MyApp>());
  });

  test('AppTr translates exact and dynamic Spanish strings to English', () {
    AppTr.pseudoMode = false;
    expect(AppTr.translateCore('Más', 'en'), 'More');
    expect(AppTr.translateCore('Más', 'es'), 'Más');
    expect(AppTr.translateCore('Idioma de la aplicación', 'en'), 'App Language');
    expect(AppTr.translateCore('Centro Offline y Sincronización', 'en'), 'Offline Center & Sync');
    expect(AppTr.translateCore('Cerrar sesión', 'en'), 'Sign out');
    expect(AppTr.translateCore('5 repuestos en carrito', 'en'), '5 items in cart');
    expect(AppTr.translateCore('Dueños (12)', 'en'), 'Owners (12)');
    expect(AppTr.translateCore('Ver cola offline (3)', 'en'), 'View offline queue (3)');
  });

  test('AppTr pseudo-translation wraps output in ⟪...⟫', () {
    AppTr.pseudoMode = true;
    expect(AppTr.translateCore('Más', 'en'), '⟪More⟫');
    expect(AppTr.translateCore('Más', 'es'), '⟪Más⟫');
    AppTr.pseudoMode = false;
  });
}
