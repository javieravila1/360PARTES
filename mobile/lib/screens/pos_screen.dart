import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../providers/auth_provider.dart';
import '../providers/inventory_provider.dart';
import '../providers/cart_provider.dart';
import '../providers/dashboard_provider.dart';
import '../providers/customers_provider.dart';
import '../providers/categories_provider.dart';
import '../providers/brands_provider.dart';
import '../providers/sales_provider.dart';
import '../providers/businesses_provider.dart';
import '../providers/offline_provider.dart';
import '../services/offline_engine.dart';
import '../services/pricing_engine.dart';
import '../services/thermal_printer_service.dart';
import '../api/api_client.dart';
import '../widgets/branded_qr_widget.dart';
import '../widgets/form_widgets.dart';
import '../l10n/app_tr.dart';

class PosScreen extends ConsumerStatefulWidget {
  const PosScreen({super.key});

  @override
  ConsumerState<PosScreen> createState() => _PosScreenState();
}

class _PosScreenState extends ConsumerState<PosScreen> {
  String _searchQuery = '';
  final TextEditingController _searchController = TextEditingController();
  
  String? _selectedCategory;
  String? _selectedBrand;
  List<Map<String, dynamic>> _bundles = [];

  @override
  void initState() {
    super.initState();
    _loadBundles();
  }

  Future<void> _loadBundles() async {
    try {
      final res = await apiClient.get('/promotions/bundles');
      final list = (res.data as List? ?? [])
          .whereType<Map>()
          .map((m) => Map<String, dynamic>.from(m))
          .where((m) => m['is_active'] != false)
          .toList();
      if (mounted) setState(() => _bundles = list);
    } catch (_) {
      // Silencioso en modo offline
    }
  }

  void _addBundleToCart(Map<String, dynamic> bundle, List<dynamic> products) {
    final items = (bundle['items'] as List?)?.whereType<Map>().toList() ?? [];
    if (items.isEmpty) return;
    final totalUnits = items.fold<int>(
      0,
      (acc, it) => acc + (int.tryParse(it['quantity']?.toString() ?? '1') ?? 1),
    );
    final bundlePrice = double.tryParse(bundle['bundle_price']?.toString() ?? '0') ?? 0.0;
    final unitPrice = totalUnits > 0 ? (bundlePrice / totalUnits) : bundlePrice;
    int added = 0;
    for (final bit in items) {
      final pid = bit['product_id']?.toString();
      final match = products.whereType<Map>().cast<Map<String, dynamic>>().where((p) => p['id']?.toString() == pid).toList();
      if (match.isEmpty) continue;
      final prod = match.first;
      final qty = int.tryParse(bit['quantity']?.toString() ?? '1') ?? 1;
      for (int i = 0; i < qty; i++) {
        ref.read(cartProvider.notifier).addProductWithPrice(
              prod,
              double.parse(unitPrice.toStringAsFixed(2)),
              appliedLabel: 'Combo: ${bundle['name']}',
            );
      }
      added++;
    }
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(added > 0 ? 'Combo "${bundle['name']}" agregado' : 'Sin stock para este combo'),
        duration: const Duration(seconds: 2),
      ),
    );
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _openBarcodeScanner(BuildContext context, List<dynamic> products) {
    bool handled = false;
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => SizedBox(
        height: MediaQuery.of(ctx).size.height * 0.58,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 14, 8, 8),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    trRaw('Escanear código de barras / QR'),
                    style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                  ),
                  IconButton(
                    icon: const Icon(PhosphorIconsRegular.x),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
            ),
            Expanded(
              child: ClipRRect(
                borderRadius: BorderRadius.circular(18),
                child: MobileScanner(
                  onDetect: (capture) {
                    if (handled) return;
                    final code = capture.barcodes.firstOrNull?.rawValue?.trim();
                    if (code == null || code.isEmpty) return;
                    handled = true;
                    Navigator.pop(ctx);
                    final lower = code.toLowerCase();
                    Map<String, dynamic>? match;
                    for (final item in products) {
                      if (item is! Map) continue;
                      final sku = (item['sku'] ?? '').toString().toLowerCase();
                      final barcode = (item['barcode'] ?? '').toString().toLowerCase();
                      final oem = (item['oem_code'] ?? '').toString().toLowerCase();
                      if (sku == lower || barcode == lower || oem == lower) {
                        match = Map<String, dynamic>.from(item);
                        break;
                      }
                    }
                    if (match != null) {
                      _handleAddToCart(context, ref, match);
                    } else {
                      _searchController.text = code;
                      setState(() => _searchQuery = lower);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text(trRaw('Buscando código: $code'))),
                      );
                    }
                  },
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
        ),
      ),
    );
  }

  void _showCartBottomSheet(BuildContext context, WidgetRef ref) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (context) {
        return const _CartBottomSheet();
      },
    );
  }

  double _resolveAvailableStock(Map<String, dynamic> product, [Map<String, dynamic>? batch]) {
    final productStock = double.tryParse(product['current_stock']?.toString() ?? '0') ?? 0.0;
    if (batch == null) return productStock;

    final batchStock = double.tryParse(batch['current_stock']?.toString() ?? '0') ?? 0.0;
    final availableBatchesCount = ((product['batches'] as List?) ?? [])
        .where((b) => (double.tryParse((b as Map)['current_stock']?.toString() ?? '0') ?? 0) > 0)
        .length;

    if (availableBatchesCount > 1) return batchStock;
    return batchStock > productStock ? batchStock : productStock;
  }

  void _handleAddToCart(BuildContext context, WidgetRef ref, Map<String, dynamic> p) {
    final batches = (p['batches'] as List?)?.cast<Map<String, dynamic>>() ?? [];
    if (batches.isEmpty) {
      _addToCartDirectly(context, ref, p);
      return;
    }
    
    final availableBatches = batches
        .where((b) => (double.tryParse(b['current_stock']?.toString() ?? '0') ?? 0) > 0)
        .toList();
    if (availableBatches.isEmpty) {
      _addToCartDirectly(context, ref, p);
      return;
    }

    if (availableBatches.length == 1) {
      _addToCartDirectly(context, ref, p, availableBatches.first);
      return;
    }

    showFormSheet(
      context: context,
      title: trRaw('Seleccionar Lote'),
      subtitle: p['name'],
      builder: (c, setModalState) {
        return Column(
          children: availableBatches.map((b) {
            final date = DateTime.tryParse(b['created_at'] ?? '')?.toLocal().toString().split(' ')[0] ?? '';
            return ListTile(
              title: Text(trRaw('Venta Sugerida: \$${b['selling_price']}')),
              subtitle: Text(trRaw('Ingreso: $date | Stock: ${b['current_stock']} | Costo: \$${b['cost_price']}')),
              trailing: const Icon(PhosphorIconsRegular.caretRight),
              onTap: () {
                Navigator.pop(c);
                _addToCartDirectly(context, ref, p, b);
              },
            );
          }).toList(),
        );
      },
    );
  }

  void _addToCartDirectly(BuildContext context, WidgetRef ref, Map<String, dynamic> product, [Map<String, dynamic>? batch]) {
    final availableStock = _resolveAvailableStock(product, batch);
    final cartItems = ref.read(cartProvider);
    final key = '${product['id']}-${batch?['id'] ?? ''}';
    
    // Manual firstOrNull implementation for dart < 3 or without collection package
    CartItem? existingItem;
    for (final item in cartItems) {
      if (item.cartKey == key) {
        existingItem = item;
        break;
      }
    }
    
    final currentQty = existingItem?.quantity ?? 0;
    
    if (currentQty + 1 > availableStock) {
      ScaffoldMessenger.of(context).clearSnackBars();
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(
        content: Text(trRaw('No hay suficiente stock disponible')),
        backgroundColor: Colors.red,
        duration: Duration(seconds: 2),
      ));
      return;
    }

    final suggestedPrice = batch != null ? double.tryParse(batch['selling_price']?.toString() ?? '0') ?? 0.0 : double.tryParse(product['selling_price']?.toString() ?? '0') ?? 0.0;
    ref.read(cartProvider.notifier).addProductWithPrice(product, suggestedPrice, batch: batch);
    ScaffoldMessenger.of(context).clearSnackBars();
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(
      content: Text(trRaw('${product['name']} agregado al carrito')),
      duration: const Duration(seconds: 1),
    ));
  }

  @override
  Widget build(BuildContext context) {
    final currentBusiness = ref.watch(currentBusinessProvider);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    if (currentBusiness == null) {
      final businessesAsync = ref.watch(businessesProvider);
      return Scaffold(
        backgroundColor: Theme.of(context).colorScheme.surface,
        appBar: AppBar(title: Text(trRaw('Punto de Venta'), style: TextStyle(fontWeight: FontWeight.bold))),
        body: businessesAsync.when(
          loading: () => const Center(child: CircularProgressIndicator()),
          error: (e, s) => Center(child: Text(trRaw('Esperando negocio... $e'))),
          data: (_) => const Center(child: CircularProgressIndicator()),
        ),
      );
    }

    final inventoryAsync = ref.watch(inventoryProvider);
    final categoriesAsync = ref.watch(categoriesProvider);
    final brandsAsync = ref.watch(brandsProvider);
    
    final cartItems = ref.watch(cartProvider);
    final cartItemCount = ref.watch(cartProvider.notifier).itemCount;
    final cartTotal = ref.watch(cartProvider.notifier).total;

    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.surface,
      appBar: AppBar(
        title: Text(trRaw('Punto de Venta'), style: TextStyle(fontWeight: FontWeight.bold)),
        elevation: 0,
        backgroundColor: Theme.of(context).colorScheme.surface,
        actions: [
          IconButton(
            icon: const Icon(PhosphorIconsRegular.clockCounterClockwise),
            tooltip: trRaw('Historial de Ventas'),
            onPressed: () => context.push('/sales-history'),
          )
        ],
      ),
      body: Column(
        children: [
          // Búsqueda
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: TextField(
              controller: _searchController,
              onChanged: (val) => setState(() => _searchQuery = val.toLowerCase()),
              decoration: InputDecoration(
                hintText: trRaw('Buscar repuesto...'),
                prefixIcon: const Icon(PhosphorIconsRegular.magnifyingGlass),
                suffixIcon: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (_searchQuery.isNotEmpty)
                      IconButton(
                        icon: const Icon(PhosphorIconsRegular.x, size: 18),
                        onPressed: () {
                          _searchController.clear();
                          setState(() => _searchQuery = '');
                        },
                      ),
                    IconButton(
                      icon: const Icon(PhosphorIconsRegular.barcode, size: 20),
                      tooltip: trRaw('Escanear código de barras'),
                      onPressed: () => _openBarcodeScanner(
                        context,
                        inventoryAsync.valueOrNull ?? [],
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          
          // Filtros
          SizedBox(
            height: 50,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 16),
              children: [
                _buildFilterChip('Categoría', _selectedCategory, categoriesAsync, (id) => setState(() => _selectedCategory = id)),
                const SizedBox(width: 8),
                _buildFilterChip('Marca', _selectedBrand, brandsAsync, (id) => setState(() => _selectedBrand = id)),
                if (_selectedCategory != null || _selectedBrand != null) ...[
                  const SizedBox(width: 8),
                  ActionChip(
                    label: Text(trRaw('Limpiar')),
                    onPressed: () => setState(() { _selectedCategory = null; _selectedBrand = null; }),
                  )
                ],
                ..._bundles.map((b) => Padding(
                      padding: const EdgeInsets.only(left: 8),
                      child: ActionChip(
                        avatar: const Icon(PhosphorIconsRegular.stack, size: 15),
                        label: Text(trRaw('Combo: ${b['name']}')),
                        onPressed: () => _addBundleToCart(b, inventoryAsync.valueOrNull ?? []),
                      ),
                    )),
              ],
            ),
          ),
          const SizedBox(height: 8),

          // Lista de Productos
          Expanded(
            child: inventoryAsync.when(
              skipLoadingOnReload: true,
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, st) => Center(child: Text(trRaw('Error: $e'))),
              data: (products) {
                final filtered = products.where((p) {
                  final name = (p['name'] ?? '').toString().toLowerCase();
                  final sku = (p['sku'] ?? '').toString().toLowerCase();
                  final matchesSearch = name.contains(_searchQuery) || sku.contains(_searchQuery);
                  
                  bool matchesCat = _selectedCategory == null || p['category_id'] == _selectedCategory;
                  bool matchesBrand = _selectedBrand == null || p['brand_id'] == _selectedBrand;
                  
                  return matchesSearch && matchesCat && matchesBrand;
                }).toList();

                if (filtered.isEmpty) return Center(child: Text(trRaw('No se encontraron productos')));

                return ListView.separated(
                  padding: const EdgeInsets.all(16).copyWith(bottom: 100),
                  itemCount: filtered.length,
                  separatorBuilder: (c, i) => const SizedBox(height: 12),
                  itemBuilder: (context, index) {
                    final p = filtered[index];
                    final stock = p['current_stock'] ?? 0;
                    final suggestedPrice = double.tryParse(p['selling_price']?.toString() ?? '0') ?? 0.0;
                    
                    // Buscar si está en el carrito
                    final cartQty = cartItems.where((item) => item.product['id'] == p['id']).fold(0, (sum, item) => sum + item.quantity);

                    
                    return Card(
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(16),
                        side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                      ),
                      color: isDark ? const Color(0xFF111827) : Colors.white,
                      child: Padding(
                        padding: const EdgeInsets.all(12.0),
                        child: Row(
                          children: [
                            ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: Container(
                                width: 50, height: 50,
                                color: isDark ? const Color(0xFF1F2A3D) : const Color(0xFFF1F5F9),
                                child: p['image_url'] != null 
                                    ? Image.network(p['image_url'], fit: BoxFit.cover)
                                    : Icon(PhosphorIconsRegular.wrench, color: isDark ? const Color(0xFFCBD5E1) : const Color(0xFF475569)),
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(p['name'], style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5)),
                                  const SizedBox(height: 4),
                                  Wrap(
                                    spacing: 8,
                                    runSpacing: 4,
                                    children: [
                                      Text(trRaw('Sug: \$${suggestedPrice.toStringAsFixed(2)}'), style: const TextStyle(color: Colors.grey, fontSize: 12)),
                                      Text(trRaw('Stock: $stock'), style: TextStyle(color: stock == 0 ? const Color(0xFFB91C1C) : const Color(0xFF059669), fontSize: 12, fontWeight: FontWeight.w600)),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            
                            // Controles de cantidad
                            if (stock == 0)
                              Padding(
                                padding: EdgeInsets.symmetric(horizontal: 8.0),
                                child: Text(trRaw('AGOTADO'), style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold, fontSize: 12)),
                              )
                            else
                              OutlinedButton(
                                onPressed: () => _handleAddToCart(context, ref, p),
                                style: OutlinedButton.styleFrom(
                                  minimumSize: const Size(0, 38),
                                  padding: const EdgeInsets.symmetric(horizontal: 16),
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                                ),
                                child: Text(cartQty > 0 ? 'En carrito ($cartQty)' : 'Agregar'),
                              )
                          ],
                        ),
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
      bottomSheet: cartItemCount > 0
          ? Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF111827) : Colors.white,
                border: Border(top: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0))),
              ),
              child: SafeArea(
                child: Row(
                  children: [
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(trRaw('$cartItemCount repuestos en carrito'), style: TextStyle(color: Colors.grey.shade500, fontSize: 12)),
                        Text('\$${cartTotal.toStringAsFixed(0)}', style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900)),
                      ],
                    ),
                    const SizedBox(width: 20),
                    Expanded(
                      child: ElevatedButton(
                        onPressed: () => _showCartBottomSheet(context, ref),
                        child: Text(trRaw('Ver compra final')),
                      ),
                    ),
                  ],
                ),
              ),
            )
          : null,
    );
  }

  Widget _buildFilterChip(String title, String? selectedValue, AsyncValue<List<dynamic>> providerValue, Function(String) onSelected) {
    return ActionChip(
      label: Text(selectedValue == null ? title : trRaw('1 Seleccionado')),
      avatar: const Icon(PhosphorIconsRegular.caretDown),
      onPressed: () {
        showModalBottomSheet(
          context: context,
          builder: (context) {
            return providerValue.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (err, st) => Center(child: Text(trRaw('Error'))),
              data: (items) => ListView.builder(
                itemCount: items.length,
                itemBuilder: (c, i) => ListTile(
                  title: Text(items[i]['name']),
                  onTap: () {
                    onSelected(items[i]['id'].toString());
                    Navigator.pop(context);
                  },
                ),
              ),
            );
          }
        );
      },
    );
  }
}

class _CartBottomSheet extends ConsumerStatefulWidget {
  const _CartBottomSheet();

  @override
  ConsumerState<_CartBottomSheet> createState() => _CartBottomSheetState();
}

class _CartBottomSheetState extends ConsumerState<_CartBottomSheet> with SingleTickerProviderStateMixin {
  bool _isProcessing = false;
  bool _creatingLink = false;
  bool _success = false;
  bool _savedOffline = false;
  String? _completedCode;
  ThermalReceiptData? _completedReceipt;
  String _paymentMethod = 'EFECTIVO';
  final TextEditingController _discountCtrl = TextEditingController();
  final TextEditingController _couponCtrl = TextEditingController();
  String? _appliedCouponCode;
  String? _selectedPriceListId;
  String? _selectedCustomerId;
  String? _selectedCustomerName;
  int _selectedCustomerPoints = 0;
  int _redeemPoints = 0;
  DateTime _saleDate = DateTime.now();

  late AnimationController _animController;
  late Animation<double> _scaleAnimation;

  @override
  void initState() {
    super.initState();
    _animController = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));
    _scaleAnimation = CurvedAnimation(parent: _animController, curve: Curves.elasticOut);
  }

  @override
  void dispose() {
    _animController.dispose();
    _discountCtrl.dispose();
    _couponCtrl.dispose();
    super.dispose();
  }

  Future<void> _applyCoupon(double subtotal) async {
    final code = _couponCtrl.text.trim().toUpperCase();
    if (code.isEmpty) return;
    try {
      final res = await apiClient.post('/promotions/coupons/validate', data: {
        'code': code,
        'subtotal': subtotal,
      });
      final disc = double.tryParse(res.data?['discount_amount']?.toString() ?? '0') ?? 0.0;
      setState(() {
        _appliedCouponCode = code;
        _discountCtrl.text = disc.toStringAsFixed(0);
      });
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Cupón $code aplicado (-\$${disc.toStringAsFixed(0)})'))),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Cupón inválido: $e')), backgroundColor: Colors.red),
        );
      }
    }
  }

  double _discountValue(double subtotal) {
    final raw = double.tryParse(_discountCtrl.text.replaceAll(',', '.')) ?? 0.0;
    if (raw < 0) return 0.0;
    return raw > subtotal ? subtotal : raw;
  }

  Future<void> _processSale() async {
    final cartItems = ref.read(cartProvider);
    final subtotal = ref.read(cartProvider.notifier).total;
    final discount = _discountValue(subtotal);
    final total = (subtotal - discount).clamp(0.0, double.infinity);
    final currentBiz = ref.read(currentBusinessProvider);
    final bizId = currentBiz?['id']?.toString() ?? ApiClient.memoryBusinessId ?? '';
    final bizName = currentBiz?['name']?.toString() ?? 'Mi Negocio';
    final offlineState = ref.read(offlineSyncProvider);

    setState(() => _isProcessing = true);

    final details = cartItems.map((item) {
      return {
        "product_id": item.product['id'],
        "product_name": item.product['name'],
        "batch_id": item.batch?['id'],
        "quantity": item.quantity,
        "unit_price": item.unitPrice,
        "discount": 0
      };
    }).toList();

    final payload = {
      "customer_id": _selectedCustomerId,
      "subtotal": subtotal,
      "discount": discount,
      "tax": 0,
      "total": total,
      "payment_method": _paymentMethod,
      "payment_status": _paymentMethod == 'CREDITO' ? "PENDIENTE" : "PAGADO",
      "notes": "Venta desde App Móvil",
      "sale_date": _saleDate.toUtc().toIso8601String(),
      if (_appliedCouponCode != null) "coupon_code": _appliedCouponCode,
      if (_redeemPoints > 0) "redeem_points": _redeemPoints,
      "details": details
    };

    final summaryText =
        '${cartItems.length} producto${cartItems.length == 1 ? '' : 's'} · $_paymentMethod';
    final receiptItems = cartItems
        .map(
          (item) => ThermalReceiptItem(
            name: item.product['name']?.toString() ?? 'Producto',
            quantity: item.quantity.toDouble(),
            unitPrice: item.unitPrice,
          ),
        )
        .toList();

    ThermalReceiptData buildReceipt(String code, bool isOffline) => ThermalReceiptData(
          businessName: bizName,
          businessNit: currentBiz?['document_id']?.toString(),
          businessAddress: currentBiz?['address']?.toString(),
          businessPhone: currentBiz?['phone']?.toString(),
          invoiceCode: code,
          date: _saleDate,
          paymentMethod: _paymentMethod,
          customerName: _selectedCustomerName,
          items: receiptItems,
          subtotal: subtotal,
          discount: discount,
          total: total,
          qrPayload: 'https://360partes.cloud/sales?doc=${Uri.encodeComponent(code)}',
          isOffline: isOffline,
        );

    // Si estamos explícitamente sin señal, encolar de inmediato sin esperar timeout
    if (!offlineState.isOnline) {
      final op = await ref.read(offlineSyncProvider.notifier).enqueueSale(
            businessId: bizId,
            businessName: bizName,
            payload: payload,
            total: total,
            summary: summaryText,
          );
      ref.read(cartProvider.notifier).clear();
      if (mounted) {
        setState(() {
          _isProcessing = false;
          _success = true;
          _savedOffline = true;
          _completedCode = op.localCode;
          _completedReceipt = buildReceipt(op.localCode, true);
        });
        _animController.forward();
      }
      return;
    }

    try {
      final resp = await apiClient.post('/sales/', data: payload);
      final invNum = resp.data is Map ? resp.data['invoice_number']?.toString() : null;
      final finalCode = invNum ?? 'VENTA-OK';

      ref.read(cartProvider.notifier).clear();
      ref.invalidate(dashboardProvider);
      ref.invalidate(inventoryProvider);
      ref.invalidate(salesProvider);

      if (mounted) {
        setState(() {
          _isProcessing = false;
          _success = true;
          _savedOffline = false;
          _completedCode = finalCode;
          _completedReceipt = buildReceipt(finalCode, false);
        });
        _animController.forward();
      }
    } catch (e) {
      if (OfflineStore.isNetworkError(e)) {
        // Fallback automático a cola Offline-First sin perder la venta
        final op = await ref.read(offlineSyncProvider.notifier).enqueueSale(
              businessId: bizId,
              businessName: bizName,
              payload: payload,
              total: total,
              summary: summaryText,
            );
        ref.read(cartProvider.notifier).clear();
        if (mounted) {
          setState(() {
            _isProcessing = false;
            _success = true;
            _savedOffline = true;
            _completedCode = op.localCode;
            _completedReceipt = buildReceipt(op.localCode, true);
          });
          _animController.forward();
        }
        return;
      }
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error al procesar venta: $e')), backgroundColor: Colors.red),
        );
      }
      setState(() => _isProcessing = false);
    }
  }

  Future<void> _generatePaymentLinkFromCart() async {
    final cartItems = ref.read(cartProvider);
    if (cartItems.isEmpty) return;
    final subtotal = ref.read(cartProvider.notifier).total;
    final discount = _discountValue(subtotal);
    final currentBiz = ref.read(currentBusinessProvider);
    setState(() => _creatingLink = true);
    try {
      final res = await apiClient.post('/payments/links', data: {
        'link_type': 'SALE_CART',
        'title': 'Pedido ${currentBiz?['name'] ?? ''} (${cartItems.length} ítem${cartItems.length == 1 ? '' : 's'})',
        'customer_id': _selectedCustomerId,
        'discount': discount,
        'items': cartItems
            .map((it) => {
                  'product_id': it.product['id'],
                  'name': it.product['name'],
                  'quantity': it.quantity,
                  'unit_price': it.unitPrice,
                })
            .toList(),
      });
      final code = res.data?['code']?.toString() ?? '';
      final url = '${ApiClient.baseUrl.replaceFirst(RegExp(r'/api/v1/?$'), '')}/pay/$code';
      ref.read(cartProvider.notifier).clear();
      if (!mounted) return;
      final auth = ref.read(authProvider);
      final primary = Theme.of(context).colorScheme.primary;
      Navigator.pop(context);
      showModalBottomSheet(
        context: context,
        isScrollControlled: true,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        ),
        builder: (ctx) => Padding(
          padding: const EdgeInsets.fromLTRB(24, 18, 24, 32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                trRaw('Link de Pago Generado'),
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 6),
              Text(
                trRaw('Escanea el QR para cobrar · $code'),
                style: const TextStyle(fontSize: 12.5, color: Colors.grey),
              ),
              const SizedBox(height: 16),
              BrandedQrWidget(
                data: url,
                size: 210,
                primaryColor: primary,
                logoUrl: currentBiz?['logo']?.toString() ?? auth.branding['logo_url']?.toString(),
                brandName: currentBiz?['name']?.toString() ?? auth.branding['brand_name']?.toString() ?? '360PARTES',
              ),
              const SizedBox(height: 16),
              SizedBox(
                width: double.infinity,
                child: FilledButton.icon(
                  onPressed: () async {
                    final messenger = ScaffoldMessenger.of(ctx);
                    await Clipboard.setData(ClipboardData(text: url));
                    if (ctx.mounted) {
                      Navigator.pop(ctx);
                      messenger.showSnackBar(
                        SnackBar(content: Text(trRaw('Enlace de pago copiado'))),
                      );
                    }
                  },
                  icon: const Icon(PhosphorIconsRegular.copy, size: 17),
                  label: Text(trRaw('Copiar enlace y compartir')),
                ),
              ),
            ],
          ),
        ),
      );
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('No se pudo generar link online: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _creatingLink = false);
    }
  }

  void _showPriceEditor(BuildContext context, String cartKey, double currentPrice) {
    final ctrl = TextEditingController(text: currentPrice.toStringAsFixed(2));
    showFormSheet(
      context: context,
      title: trRaw('Editar precio unitario'),
      builder: (c, setModalState) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AppField.money(
              label: trRaw('Precio'),
              controller: ctrl,
              required: true,
            ),
            const SizedBox(height: 24),
            AppButton(
              label: trRaw('Guardar'),
              onPressed: () {
                final newPrice = double.tryParse(ctrl.text);
                if (newPrice != null) {
                  ref.read(cartProvider.notifier).updateCustomPrice(cartKey, newPrice);
                }
                Navigator.pop(c);
              },
              icon: PhosphorIconsRegular.floppyDisk,
            )
          ],
        );
      }
    );
  }

  @override
  Widget build(BuildContext context) {
    final cartItems = ref.watch(cartProvider);
    final cartNotifier = ref.read(cartProvider.notifier);
    final subtotal = cartNotifier.total;
    final discount = _discountValue(subtotal);
    final total = (subtotal - discount).clamp(0.0, double.infinity);
    final customersAsync = ref.watch(customersProvider);
    final authState = ref.watch(authProvider);
    final offlineState = ref.watch(offlineSyncProvider);
    final currentBiz = ref.watch(currentBusinessProvider);

    return DraggableScrollableSheet(
      initialChildSize: _success ? 0.62 : 0.86,
      minChildSize: 0.45,
      maxChildSize: 0.96,
      expand: false,
      builder: (context, scrollController) {
        if (_success) {
          final accentColor = _savedOffline ? const Color(0xFFD97706) : const Color(0xFF059669);
          final verifyUrl =
              'https://360partes.cloud/sales?doc=${Uri.encodeComponent(_completedCode ?? '')}';
          return SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(24, 24, 24, 32),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                ScaleTransition(
                  scale: _scaleAnimation,
                  child: Icon(
                    _savedOffline
                        ? PhosphorIconsFill.cloudArrowUp
                        : PhosphorIconsFill.checkCircle,
                    color: accentColor,
                    size: 72,
                  ),
                ),
                const SizedBox(height: 12),
                Text(
                  _savedOffline ? 'Venta Guardada Offline' : '¡Venta Exitosa!',
                  style: TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w800,
                    color: accentColor,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  _savedOffline
                      ? 'Comprobante ${_completedCode ?? ''} seguro en el dispositivo.\nSe sincronizará automáticamente al volver internet.'
                      : 'Comprobante ${_completedCode ?? ''} registrado en la nube.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 13, color: Colors.grey),
                ),
                const SizedBox(height: 18),
                BrandedQrWidget(
                  data: verifyUrl,
                  size: 165,
                  primaryColor: Theme.of(context).colorScheme.primary,
                  logoUrl: currentBiz?['logo']?.toString() ??
                      authState.branding['logo_url']?.toString(),
                  brandName: currentBiz?['name']?.toString() ??
                      authState.branding['brand_name']?.toString() ??
                      '360PARTES',
                ),
                const SizedBox(height: 20),
                if (_completedReceipt != null) ...[
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      onPressed: () => showThermalPrintSheet(
                        context,
                        receipt: _completedReceipt!,
                      ),
                      icon: const Icon(PhosphorIconsRegular.printer, size: 18),
                      label: Text(trRaw('Imprimir Ticket Térmico (BT)')),
                    ),
                  ),
                  const SizedBox(height: 10),
                ],
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed: () => Navigator.pop(context),
                    child: Text(trRaw('Continuar vendiendo')),
                  ),
                ),
              ],
            ),
          );
        }
        return Padding(
          padding: const EdgeInsets.all(20.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Center(
                child: Container(
                  width: 40, height: 5,
                  decoration: BoxDecoration(color: Colors.grey.shade300, borderRadius: BorderRadius.circular(10)),
                ),
              ),
              const SizedBox(height: 20),
              Text(trRaw('Resumen de Venta'), style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
              const SizedBox(height: 16),
              
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton.icon(
                      icon: const Icon(PhosphorIconsRegular.calendar, size: 16),
                      label: Text("${_saleDate.day}/${_saleDate.month}/${_saleDate.year}"),
                      onPressed: () async {
                        final d = await showDatePicker(
                          context: context,
                          initialDate: _saleDate,
                          firstDate: DateTime(2000),
                          lastDate: DateTime(2100)
                        );
                        if (d != null) setState(() => _saleDate = d);
                      },
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: OutlinedButton.icon(
                      icon: const Icon(PhosphorIconsRegular.user, size: 16),
                      label: Text(_selectedCustomerName ?? 'Cliente (Opcional)', overflow: TextOverflow.ellipsis),
                      onPressed: () {
                        showModalBottomSheet(
                          context: context,
                          builder: (c) => customersAsync.when(
                            loading: () => const Center(child: CircularProgressIndicator()),
                            error: (e, s) => Center(child: Text(trRaw('Error'))),
                            data: (customers) => ListView.builder(
                              itemCount: customers.length,
                              itemBuilder: (ctx, i) => ListTile(
                                title: Text(customers[i]['name']),
                                onTap: () {
                                  final cust = customers[i];
                                  final priceLists = extractPriceLists(authState.operationalSettings);
                                  final custListId = cust['price_list_id']?.toString();
                                  setState(() {
                                    _selectedCustomerId = cust['id'];
                                    _selectedCustomerName = cust['name'];
                                    _selectedCustomerPoints = int.tryParse(cust['loyalty_points']?.toString() ?? '0') ?? 0;
                                    _redeemPoints = 0;
                                    if (custListId != null && custListId.isNotEmpty) {
                                      _selectedPriceListId = custListId;
                                      ref.read(cartProvider.notifier).applyPriceList(priceLists, custListId);
                                    }
                                  });
                                  Navigator.pop(ctx);
                                },
                              ),
                            ),
                          )
                        );
                      },
                    ),
                  ),
                ],
              ),
              const Divider(height: 32),

              if (cartItems.isEmpty)
                Expanded(child: Center(child: Text(trRaw('El carrito está vacío'), style: TextStyle(color: Colors.grey))))
              else
                Expanded(
                  child: ListView.builder(
                    controller: scrollController,
                    itemCount: cartItems.length,
                    itemBuilder: (context, index) {
                      final item = cartItems[index];
                      return ListTile(
                        contentPadding: EdgeInsets.zero,
                        title: Text('${item.product['name']} ${item.batch != null ? '(Lote: ${DateTime.tryParse(item.batch!['created_at'] ?? '')?.toLocal().toString().split(' ')[0] ?? ''})' : ''}'),
                        subtitle: GestureDetector(
                          onTap: () => _showPriceEditor(context, item.cartKey, item.unitPrice),
                          child: Text(
                            trRaw('\$${item.unitPrice.toStringAsFixed(0)} c/u (Toca para editar)'), 
                            style: const TextStyle(color: Colors.blue, decoration: TextDecoration.underline)
                          ),
                        ),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              icon: const Icon(PhosphorIconsRegular.minusCircle),
                              onPressed: () => cartNotifier.updateQuantity(item.cartKey, item.quantity - 1),
                            ),
                            Text('${item.quantity}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                            IconButton(
                              icon: const Icon(PhosphorIconsRegular.plusCircle),
                              onPressed: () {
                                final productStock = double.tryParse(item.product['current_stock']?.toString() ?? '0') ?? 0.0;
                                final batchStock = item.batch != null
                                    ? (double.tryParse(item.batch!['current_stock']?.toString() ?? '0') ?? 0.0)
                                    : productStock;
                                final availableBatchesCount = ((item.product['batches'] as List?) ?? [])
                                    .where((b) => (double.tryParse((b as Map)['current_stock']?.toString() ?? '0') ?? 0) > 0)
                                    .length;
                                final availableStock = (item.batch != null && availableBatchesCount > 1)
                                    ? batchStock
                                    : (batchStock > productStock ? batchStock : productStock);
                                if (item.quantity + 1 > availableStock) {
                                  ScaffoldMessenger.of(context).clearSnackBars();
                                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(
                                    content: Text(trRaw('No hay suficiente stock disponible')),
                                    backgroundColor: Colors.red,
                                    duration: Duration(seconds: 2),
                                  ));
                                } else {
                                  cartNotifier.updateQuantity(item.cartKey, item.quantity + 1);
                                }
                              },
                            ),
                          ],
                        ),
                      );
                    },
                  ),
                ),
              const Divider(),
              // Lista de Precios + Cupón + Puntos de Fidelización
              Builder(builder: (context) {
                final priceLists = extractPriceLists(authState.operationalSettings);
                final loyCfg = authState.operationalSettings['loyalty'] is Map
                    ? Map<String, dynamic>.from(authState.operationalSettings['loyalty'] as Map)
                    : <String, dynamic>{};
                final loyEnabled = loyCfg['enabled'] == true;
                final ptVal = double.tryParse(loyCfg['point_redemption_value']?.toString() ?? '50') ?? 50.0;
                final minPts = int.tryParse(loyCfg['min_points_to_redeem']?.toString() ?? '20') ?? 20;
                return Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    if (priceLists.length > 1) ...[
                      DropdownButtonFormField<String>(
                        isDense: true,
                        value: _selectedPriceListId ??
                            priceLists.firstWhere((l) => l['is_default'] == true, orElse: () => priceLists.first)['id']?.toString(),
                        decoration: InputDecoration(
                          labelText: trRaw('Lista de Precios'),
                          isDense: true,
                        ),
                        items: priceLists
                            .map((pl) => DropdownMenuItem<String>(
                                  value: pl['id']?.toString(),
                                  child: Text(
                                    trRaw('${pl['name']} (${pl['discount_pct'] ?? 0}% desc.)'),
                                    style: const TextStyle(fontSize: 12.5),
                                  ),
                                ))
                            .toList(),
                        onChanged: (val) {
                          setState(() => _selectedPriceListId = val);
                          ref.read(cartProvider.notifier).applyPriceList(priceLists, val);
                        },
                      ),
                      const SizedBox(height: 8),
                    ],
                    Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _couponCtrl,
                            textCapitalization: TextCapitalization.characters,
                            decoration: InputDecoration(
                              labelText: _appliedCouponCode != null ? 'Cupón aplicado: $_appliedCouponCode' : 'Cupón promocional',
                              isDense: true,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        OutlinedButton(
                          onPressed: () => _applyCoupon(subtotal),
                          child: Text(trRaw('Aplicar'), style: TextStyle(fontSize: 12)),
                        ),
                      ],
                    ),
                    if (loyEnabled && _selectedCustomerPoints >= minPts) ...[
                      const SizedBox(height: 8),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            trRaw('$_selectedCustomerPoints pts (\$${(_selectedCustomerPoints * ptVal).toStringAsFixed(0)})'),
                            style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Color(0xFF7C3AED)),
                          ),
                          TextButton(
                            onPressed: () {
                              setState(() {
                                if (_redeemPoints > 0) {
                                  _redeemPoints = 0;
                                  _discountCtrl.text = '0';
                                } else {
                                  final maxPct = double.tryParse(loyCfg['max_redemption_pct']?.toString() ?? '50') ?? 50.0;
                                  final maxMoney = subtotal * (maxPct / 100.0);
                                  final usable = (_selectedCustomerPoints * ptVal > maxMoney)
                                      ? (maxMoney / ptVal).floor()
                                      : _selectedCustomerPoints;
                                  if (usable >= minPts) {
                                    _redeemPoints = usable;
                                    _discountCtrl.text = (usable * ptVal).toStringAsFixed(0);
                                  }
                                }
                              });
                            },
                            child: Text(_redeemPoints > 0 ? 'Quitar puntos' : 'Canjear puntos'),
                          ),
                        ],
                      ),
                    ],
                    const SizedBox(height: 8),
                  ],
                );
              }),
              // Selector de método de pago y descuento
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: const [
                  ('EFECTIVO', 'Efectivo'),
                  ('TRANSFERENCIA', 'Transferencia'),
                  ('NEQUI', 'Nequi / QR'),
                  ('TARJETA', 'Tarjeta'),
                  ('CREDITO', 'Crédito'),
                ].map((pair) {
                  return ChoiceChip(
                    label: Text(pair.$2, style: const TextStyle(fontSize: 11.5)),
                    selected: _paymentMethod == pair.$1,
                    onSelected: (_) => setState(() => _paymentMethod = pair.$1),
                    visualDensity: VisualDensity.compact,
                  );
                }).toList(),
              ),
              const SizedBox(height: 10),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _discountCtrl,
                      keyboardType: const TextInputType.numberWithOptions(decimal: true),
                      onChanged: (_) => setState(() {}),
                      decoration: InputDecoration(
                        labelText: trRaw('Descuento (\$)'),
                        isDense: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(trRaw('Total a cobrar'), style: TextStyle(fontSize: 11.5, color: Colors.grey)),
                      Text(
                        '\$${total.toStringAsFixed(0)}',
                        style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.w900,
                          color: Theme.of(context).colorScheme.primary,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 14),
              Row(
                children: [
                  if (authState.hasModule('online_payments') && offlineState.isOnline) ...[
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: cartItems.isEmpty || _isProcessing || _creatingLink
                            ? null
                            : _generatePaymentLinkFromCart,
                        icon: _creatingLink
                            ? const SizedBox(
                                width: 15,
                                height: 15,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Icon(PhosphorIconsRegular.qrCode, size: 18),
                        label: Text(trRaw('Link QR')),
                        style: OutlinedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 15),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                  ],
                  Expanded(
                    flex: 2,
                    child: ElevatedButton.icon(
                      onPressed: cartItems.isEmpty || _isProcessing ? null : _processSale,
                      style: ElevatedButton.styleFrom(
                        backgroundColor:
                            offlineState.isOnline ? const Color(0xFF059669) : const Color(0xFFD97706),
                        padding: const EdgeInsets.symmetric(vertical: 15),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                      ),
                      icon: _isProcessing
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2),
                            )
                          : Icon(
                              offlineState.isOnline
                                  ? PhosphorIconsFill.checkCircle
                                  : PhosphorIconsFill.cloudArrowUp,
                              color: Colors.white,
                              size: 20,
                            ),
                      label: Text(
                        offlineState.isOnline ? 'Cobrar ahora' : 'Guardar Offline',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 16,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }
}
