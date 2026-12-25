/// Motor de Listas de Precios y Reglas por Volumen sincronizado con Backend y Web.
class MobilePriceResolution {
  final double unitPrice;
  final String listId;
  final String listName;
  final bool isVolumeTier;

  const MobilePriceResolution({
    required this.unitPrice,
    required this.listId,
    required this.listName,
    required this.isVolumeTier,
  });
}

List<Map<String, dynamic>> extractPriceLists(Map<String, dynamic> operationalSettings) {
  final raw = operationalSettings['price_lists'];
  if (raw is List && raw.isNotEmpty) {
    return raw
        .whereType<Map>()
        .map((m) => Map<String, dynamic>.from(m))
        .where((m) => m['active'] != false)
        .toList();
  }
  return [
    {
      'id': 'public',
      'name': 'Público General',
      'discount_pct': 0.0,
      'markup_pct': 0.0,
      'min_qty': 1,
      'is_default': true,
      'active': true,
    },
  ];
}

double _calcListPrice(
  double basePrice,
  Map<String, dynamic> plist,
  Map<String, dynamic>? overrides,
) {
  final id = plist['id']?.toString() ?? '';
  if (overrides != null && overrides.containsKey(id)) {
    final ov = double.tryParse(overrides[id]?.toString() ?? '');
    if (ov != null && ov > 0) return double.parse(ov.toStringAsFixed(2));
  }
  double price = basePrice < 0 ? 0.0 : basePrice;
  final markup = double.tryParse(plist['markup_pct']?.toString() ?? '0') ?? 0.0;
  final discount = double.tryParse(plist['discount_pct']?.toString() ?? '0') ?? 0.0;
  if (markup > 0) price = price * (1.0 + markup / 100.0);
  if (discount > 0) price = price * (1.0 - discount / 100.0);
  return double.parse((price < 0 ? 0.0 : price).toStringAsFixed(2));
}

MobilePriceResolution resolveMobileUnitPrice({
  required double basePrice,
  required List<Map<String, dynamic>> priceLists,
  String? selectedListId,
  int qty = 1,
  Map<String, dynamic>? productOverrides,
}) {
  if (priceLists.isEmpty) {
    return MobilePriceResolution(
      unitPrice: basePrice,
      listId: 'public',
      listName: 'Público General',
      isVolumeTier: false,
    );
  }
  Map<String, dynamic>? chosen;
  if (selectedListId != null && selectedListId.isNotEmpty) {
    for (final pl in priceLists) {
      if (pl['id']?.toString() == selectedListId) {
        chosen = pl;
        break;
      }
    }
  }
  chosen ??= priceLists.firstWhere(
    (pl) => pl['is_default'] == true,
    orElse: () => priceLists.first,
  );

  double bestPrice = _calcListPrice(basePrice, chosen, productOverrides);
  Map<String, dynamic> bestList = chosen;
  bool isVolume = false;

  for (final cand in priceLists) {
    final minQty = int.tryParse(cand['min_qty']?.toString() ?? '1') ?? 1;
    if (minQty > 1 && qty >= minQty) {
      final p = _calcListPrice(basePrice, cand, productOverrides);
      if (p < bestPrice) {
        bestPrice = p;
        bestList = cand;
        isVolume = true;
      }
    }
  }

  return MobilePriceResolution(
    unitPrice: bestPrice,
    listId: bestList['id']?.toString() ?? 'public',
    listName: bestList['name']?.toString() ?? 'Público General',
    isVolumeTier: isVolume,
  );
}
