import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/services/pricing_engine.dart';

void main() {
  test('resolveMobileUnitPrice handles price list, fixed override, and volume tier', () {
    final lists = [
      {'id': 'public', 'name': 'Público', 'discount_pct': 0, 'min_qty': 1, 'is_default': true, 'active': true},
      {'id': 'workshop', 'name': 'Taller', 'discount_pct': 10, 'min_qty': 1, 'is_default': false, 'active': true},
      {'id': 'wholesale', 'name': 'Mayorista', 'discount_pct': 20, 'min_qty': 6, 'is_default': false, 'active': true},
    ];

    final ws = resolveMobileUnitPrice(
      basePrice: 100000,
      priceLists: lists,
      selectedListId: 'workshop',
      qty: 2,
    );
    expect(ws.unitPrice, 90000.0);
    expect(ws.listId, 'workshop');
    expect(ws.isVolumeTier, false);

    final vol = resolveMobileUnitPrice(
      basePrice: 100000,
      priceLists: lists,
      selectedListId: 'public',
      qty: 6,
    );
    expect(vol.unitPrice, 80000.0);
    expect(vol.listId, 'wholesale');
    expect(vol.isVolumeTier, true);

    final ov = resolveMobileUnitPrice(
      basePrice: 100000,
      priceLists: lists,
      selectedListId: 'workshop',
      qty: 1,
      productOverrides: {'workshop': 84500},
    );
    expect(ov.unitPrice, 84500.0);
  });
}
