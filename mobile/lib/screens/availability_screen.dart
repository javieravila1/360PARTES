import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';

import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../providers/availability_provider.dart';
import '../providers/websocket_provider.dart';
import '../widgets/form_widgets.dart';
import '../l10n/app_tr.dart';

class AvailabilityScreen extends ConsumerStatefulWidget {
  const AvailabilityScreen({super.key});

  @override
  ConsumerState<AvailabilityScreen> createState() => _AvailabilityScreenState();
}

class _AvailabilityScreenState extends ConsumerState<AvailabilityScreen> {
  final TextEditingController _searchController = TextEditingController();
  String _searchQuery = '';
  String _selectedBusinessId = 'ALL';
  String? _selectedCategory;
  String? _selectedBrand;
  bool _onlyInStock = true;
  bool _groupByProduct = false;

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  String _formatMoney(dynamic val, [String? currency]) {
    final numVal = double.tryParse(val?.toString() ?? '0') ?? 0.0;
    final intVal = numVal.round();
    final str = intVal.toString();
    final reg = RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))');
    final formatted = str.replaceAllMapped(reg, (m) => '${m[1]}.');
    final sym = (currency == null || currency.isEmpty || currency == 'COP') ? '\$' : currency;
    return '$sym$formatted';
  }

  String _formatStock(dynamic val) {
    final numVal = double.tryParse(val?.toString() ?? '0') ?? 0.0;
    if (numVal == numVal.truncateToDouble()) {
      return numVal.toInt().toString();
    }
    return numVal.toStringAsFixed(2);
  }

  Color _stockColor(double stock) {
    if (stock <= 0) return const Color(0xFFB91C1C);
    if (stock <= 5) return const Color(0xFFB45309);
    return const Color(0xFF059669);
  }

  void _showFilterPicker({
    required String title,
    required List<String> options,
    required String? currentValue,
    required ValueChanged<String?> onSelected,
  }) {
    String localSearch = '';
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            final filtered = options
                .where((o) => o.toLowerCase().contains(localSearch.toLowerCase()))
                .toList();

            return DraggableScrollableSheet(
              initialChildSize: 0.65,
              minChildSize: 0.4,
              maxChildSize: 0.9,
              expand: false,
              builder: (_, scrollController) {
                return Padding(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 20),
                  child: Column(
                    children: [
                      Container(
                        width: 40,
                        height: 4,
                        decoration: BoxDecoration(
                          color: Colors.grey.shade400,
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                      const SizedBox(height: 14),
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                          if (currentValue != null)
                            TextButton(
                              onPressed: () {
                                onSelected(null);
                                Navigator.pop(ctx);
                              },
                              child: Text(trRaw('Ver todas')),
                            ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      TextField(
                        onChanged: (v) => setModalState(() => localSearch = v.trim()),
                        decoration: InputDecoration(
                          hintText: trRaw('Buscar $title...'),
                          prefixIcon: const Icon(PhosphorIconsRegular.magnifyingGlass, size: 18),
                          isDense: true,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Expanded(
                        child: filtered.isEmpty
                            ? Center(child: Text(trRaw('Sin resultados'), style: TextStyle(color: Colors.grey)))
                            : ListView.builder(
                                controller: scrollController,
                                itemCount: filtered.length,
                                itemBuilder: (_, i) {
                                  final val = filtered[i];
                                  final isSelected = val == currentValue;
                                  return ListTile(
                                    title: Text(
                                      val,
                                      style: TextStyle(
                                        fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
                                      ),
                                    ),
                                    trailing: isSelected
                                        ? const Icon(PhosphorIconsFill.checkCircle, color: Color(0xFF4F46E5))
                                        : null,
                                    onTap: () {
                                      onSelected(val);
                                      Navigator.pop(ctx);
                                    },
                                  );
                                },
                              ),
                      ),
                    ],
                  ),
                );
              },
            );
          },
        );
      },
    );
  }

  void _showProductDetail(Map<String, dynamic> item, List<Map<String, dynamic>> allItems) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final stock = double.tryParse(item['current_stock']?.toString() ?? '0') ?? 0.0;
    final currency = item['business_currency']?.toString();
    final batches = (item['batches'] as List?)?.cast<Map<String, dynamic>>() ?? [];
    final targetName = (item['name'] ?? '').toString().trim().toUpperCase();
    final others = allItems
        .where((other) =>
            (other['name'] ?? '').toString().trim().toUpperCase() == targetName &&
            other['id'] != item['id'])
        .toList();

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) {
        return DraggableScrollableSheet(
          initialChildSize: 0.72,
          minChildSize: 0.45,
          maxChildSize: 0.92,
          expand: false,
          builder: (_, scrollController) {
            return ListView(
              controller: scrollController,
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 28),
              children: [
                Center(
                  child: Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: Colors.grey.shade400,
                      borderRadius: BorderRadius.circular(10),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(14),
                      child: Container(
                        width: 60,
                        height: 60,
                        color: isDark ? const Color(0xFF1F2A3D) : const Color(0xFFF1F5F9),
                        child: item['image'] != null && item['image'].toString().isNotEmpty
                            ? Image.network(
                                item['image'].toString(),
                                fit: BoxFit.cover,
                                errorBuilder: (_, _, _) => Icon(PhosphorIconsRegular.package, color: muted),
                              )
                            : Icon(PhosphorIconsRegular.package, color: muted, size: 28),
                      ),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: const Color(0xFF4F46E5).withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(PhosphorIconsRegular.storefront, size: 13, color: Color(0xFF4F46E5)),
                                const SizedBox(width: 4),
                                Text(
                                  item['business_name']?.toString() ?? '',
                                  style: const TextStyle(
                                    fontSize: 11,
                                    fontWeight: FontWeight.w700,
                                    color: Color(0xFF4F46E5),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            item['name']?.toString() ?? 'Producto',
                            style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 18),
                Row(
                  children: [
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF111827) : const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(trRaw('PRECIO VENTA'), style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: muted)),
                            const SizedBox(height: 4),
                            Text(
                              _formatMoney(item['selling_price'], currency),
                              style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w900),
                            ),
                            if (item['wholesale_price'] != null) ...[
                              const SizedBox(height: 2),
                              Text(
                                trRaw('Mayor: ${_formatMoney(item['wholesale_price'], currency)}'),
                                style: TextStyle(fontSize: 11, color: muted),
                              ),
                            ]
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF111827) : const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(trRaw('DISPONIBLE'), style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: muted)),
                            const SizedBox(height: 4),
                            Text(
                              '${_formatStock(stock)} ${item['unit_measure'] ?? 'UN'}',
                              style: TextStyle(
                                fontSize: 20,
                                fontWeight: FontWeight.w900,
                                color: _stockColor(stock),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: [
                    if (item['category_name'] != null)
                      _infoPill(PhosphorIconsRegular.tag, 'Cat: ${item['category_name']}', isDark),
                    if (item['brand_name'] != null)
                      _infoPill(PhosphorIconsRegular.bookmarks, 'Marca: ${item['brand_name']}', isDark),
                    if (item['sku'] != null && item['sku'].toString().isNotEmpty)
                      _infoPill(PhosphorIconsRegular.barcode, 'SKU: ${item['sku']}', isDark),
                    if (item['location'] != null && item['location'].toString().isNotEmpty)
                      _infoPill(PhosphorIconsRegular.mapPin, item['location'].toString(), isDark),
                    if (item['part_model'] != null && item['part_model'].toString().isNotEmpty)
                      _infoPill(PhosphorIconsRegular.info, 'Modelo: ${item['part_model']}', isDark),
                  ],
                ),
                if (batches.length > 1) ...[
                  const SizedBox(height: 20),
                  Text(trRaw('LOTES DISPONIBLES (${batches.length})'),
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: muted, letterSpacing: 1.1)),
                  const SizedBox(height: 8),
                  ...batches.asMap().entries.map((entry) {
                    final idx = entry.key;
                    final b = entry.value;
                    final bStock = double.tryParse(b['current_stock']?.toString() ?? '0') ?? 0.0;
                    return Container(
                      margin: const EdgeInsets.only(bottom: 8),
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                      decoration: BoxDecoration(
                        color: isDark ? const Color(0xFF111827) : const Color(0xFFF8FAFC),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(trRaw('Lote #${idx + 1}'), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                          Row(
                            children: [
                              Text(_formatMoney(b['selling_price'], currency),
                                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14)),
                              const SizedBox(width: 10),
                              Text(trRaw('${_formatStock(bStock)} disp.'),
                                  style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12, color: _stockColor(bStock))),
                            ],
                          ),
                        ],
                      ),
                    );
                  }),
                ],
                if (others.isNotEmpty) ...[
                  const SizedBox(height: 20),
                  Text(trRaw('EN OTROS NEGOCIOS (${others.length})'),
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: muted, letterSpacing: 1.1)),
                  const SizedBox(height: 8),
                  ...others.map((other) {
                    final oStock = double.tryParse(other['current_stock']?.toString() ?? '0') ?? 0.0;
                    final oCurrency = other['business_currency']?.toString();
                    return InkWell(
                      borderRadius: BorderRadius.circular(12),
                      onTap: () {
                        Navigator.pop(ctx);
                        _showProductDetail(other, allItems);
                      },
                      child: Container(
                        margin: const EdgeInsets.only(bottom: 8),
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF111827) : const Color(0xFFF8FAFC),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                        ),
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Expanded(
                              child: Row(
                                children: [
                                  const Icon(PhosphorIconsRegular.storefront, size: 15, color: Color(0xFF4F46E5)),
                                  const SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      other['business_name']?.toString() ?? '',
                                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            Row(
                              children: [
                                Text(_formatMoney(other['selling_price'], oCurrency),
                                    style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13)),
                                const SizedBox(width: 10),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                  decoration: BoxDecoration(
                                    color: _stockColor(oStock).withValues(alpha: 0.12),
                                    borderRadius: BorderRadius.circular(20),
                                  ),
                                  child: Text(
                                    '${_formatStock(oStock)} ${other['unit_measure'] ?? 'UN'}',
                                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: _stockColor(oStock)),
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                    );
                  }),
                ],
                if (item['notes'] != null && item['notes'].toString().trim().isNotEmpty) ...[
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: isDark ? const Color(0xFF111827) : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(trRaw('NOTAS'), style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w700, color: muted)),
                        const SizedBox(height: 4),
                        Text(item['notes'].toString(), style: const TextStyle(fontSize: 13)),
                      ],
                    ),
                  ),
                ],
              ],
            );
          },
        );
      },
    );
  }

  Widget _infoPill(IconData icon, String label, bool isDark) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF1F2A3D) : const Color(0xFFF1F5F9),
        borderRadius: BorderRadius.circular(10),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 13, color: isDark ? const Color(0xFFCBD5E1) : const Color(0xFF475569)),
          const SizedBox(width: 5),
          Text(label, style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }

  void _showAccountSheet() {
    final auth = ref.read(authProvider);
    final user = auth.user;
    final fullName = user != null
        ? '${user['first_name'] ?? ''} ${user['last_name'] ?? ''}'.trim()
        : 'Encargado';
    final email = user?['email']?.toString() ?? '';

    showFormSheet(
      context: context,
      title: fullName.isEmpty ? 'Mi Cuenta' : fullName,
      subtitle: auth.isStaffOnly ? '$email · Encargado (Solo consulta)' : email,
      builder: (ctx, _) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const Icon(PhosphorIconsRegular.key),
              title: Text(trRaw('Cambiar contraseña'), style: TextStyle(fontWeight: FontWeight.w600)),
              trailing: const Icon(PhosphorIconsRegular.caretRight, size: 18),
              onTap: () {
                Navigator.pop(ctx);
                _showChangePasswordDialog();
              },
            ),
            const Divider(),
            const SizedBox(height: 8),
            AppButton(
              label: trRaw('Cerrar sesión'),
              icon: PhosphorIconsRegular.signOut,
              color: FormColors.danger,
              onPressed: () {
                Navigator.pop(ctx);
                ref.read(authProvider.notifier).logout();
              },
            ),
          ],
        );
      },
    );
  }

  void _showChangePasswordDialog() {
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
                if (currentCtrl.text.isEmpty || newCtrl.text.length < 6) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(trRaw('La nueva contraseña debe tener al menos 6 caracteres'))),
                  );
                  return;
                }
                setModalState(() => isSaving = true);
                try {
                  await apiClient.put('/auth/change-password', data: {
                    'current_password': currentCtrl.text,
                    'new_password': newCtrl.text,
                  });
                  if (c.mounted) Navigator.pop(c);
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(trRaw('Contraseña actualizada correctamente'))),
                    );
                  }
                } catch (e) {
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red),
                    );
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

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final authState = ref.watch(authProvider);
    final isStaffOnly = authState.isStaffOnly;

    // Mantener WebSocket activo para actualizar el stock en tiempo real
    ref.watch(websocketProvider);
    final availabilityAsync = ref.watch(availabilityProvider);

    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.surface,
      appBar: AppBar(
        backgroundColor: Theme.of(context).colorScheme.surface,
        elevation: 0,
        leading: !isStaffOnly
            ? IconButton(
                icon: const Icon(PhosphorIconsRegular.arrowLeft),
                onPressed: () {
                  if (Navigator.canPop(context)) {
                    Navigator.pop(context);
                  } else {
                    context.go('/businesses');
                  }
                },
              )
            : null,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(trRaw('Disponibilidad'), style: TextStyle(fontWeight: FontWeight.w800, fontSize: 19)),
            Row(
              children: [
                Container(
                  width: 7,
                  height: 7,
                  decoration: const BoxDecoration(color: Color(0xFF10B981), shape: BoxShape.circle),
                ),
                const SizedBox(width: 5),
                Text(
                  isStaffOnly ? 'Encargado · Stock en tiempo real' : 'Consulta global en tiempo real',
                  style: TextStyle(fontSize: 11.5, color: muted, fontWeight: FontWeight.w500),
                ),
              ],
            ),
          ],
        ),
        actions: [
          IconButton(
            tooltip: trRaw('Actualizar ahora'),
            icon: const Icon(PhosphorIconsRegular.arrowsClockwise),
            onPressed: () => ref.invalidate(availabilityProvider),
          ),
          IconButton(
            tooltip: trRaw('Mi cuenta'),
            icon: const Icon(PhosphorIconsRegular.user),
            onPressed: _showAccountSheet,
          ),
        ],
      ),
      body: availabilityAsync.when(
        skipLoadingOnReload: true,
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (err, _) => Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(PhosphorIconsRegular.warningCircle, size: 48, color: Colors.redAccent),
                const SizedBox(height: 12),
                Text(trRaw('No se pudo cargar la disponibilidad'), style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
                const SizedBox(height: 6),
                Text(err.toString(), textAlign: TextAlign.center, style: TextStyle(color: muted, fontSize: 12)),
                const SizedBox(height: 16),
                FilledButton.icon(
                  onPressed: () => ref.invalidate(availabilityProvider),
                  icon: const Icon(PhosphorIconsRegular.arrowsClockwise, size: 18),
                  label: Text(trRaw('Reintentar')),
                ),
              ],
            ),
          ),
        ),
        data: (payload) {
          final businesses = (payload['businesses'] as List?)?.cast<Map<String, dynamic>>() ?? [];
          final allItems = (payload['items'] as List?)?.cast<Map<String, dynamic>>() ?? [];
          final allCategories = (payload['categories'] as List?)?.map((e) => e.toString()).toList() ?? [];
          final allBrands = (payload['brands'] as List?)?.map((e) => e.toString()).toList() ?? [];

          // Categorías y marcas disponibles según el negocio seleccionado
          final List<String> availableCategories = _selectedBusinessId == 'ALL'
              ? allCategories
              : (allItems
                      .where((i) => i['business_id'] == _selectedBusinessId && i['category_name'] != null)
                      .map((i) => i['category_name'].toString())
                      .toSet()
                      .toList()
                    ..sort());

          final List<String> availableBrands = _selectedBusinessId == 'ALL'
              ? allBrands
              : (allItems
                      .where((i) => i['business_id'] == _selectedBusinessId && i['brand_name'] != null)
                      .map((i) => i['brand_name'].toString())
                      .toSet()
                      .toList()
                    ..sort());

          final activeCategory =
              (_selectedCategory != null && availableCategories.contains(_selectedCategory)) ? _selectedCategory : null;
          final activeBrand =
              (_selectedBrand != null && availableBrands.contains(_selectedBrand)) ? _selectedBrand : null;

          final query = _searchQuery.trim().toLowerCase();
          final filteredItems = allItems.where((item) {
            if (_selectedBusinessId != 'ALL' && item['business_id'] != _selectedBusinessId) return false;
            final stock = double.tryParse(item['current_stock']?.toString() ?? '0') ?? 0.0;
            if (_onlyInStock && stock <= 0) return false;
            if (activeCategory != null && item['category_name'] != activeCategory) return false;
            if (activeBrand != null && item['brand_name'] != activeBrand) return false;
            if (query.isNotEmpty) {
              final haystack = [
                item['name'],
                item['sku'],
                item['barcode'],
                item['business_name'],
                item['category_name'],
                item['brand_name'],
                item['manufacturer_ref'],
                item['part_model'],
              ].where((v) => v != null).join(' ').toLowerCase();
              if (!haystack.contains(query)) return false;
            }
            return true;
          }).toList();

          // Totales rápidos
          int inStockCount = 0;
          double totalUnits = 0;
          for (final item in filteredItems) {
            final s = double.tryParse(item['current_stock']?.toString() ?? '0') ?? 0.0;
            if (s > 0) {
              inStockCount++;
              totalUnits += s;
            }
          }

          // Agrupados por producto (si está activado)
          final List<Map<String, dynamic>> groupedList = [];
          if (_groupByProduct) {
            final Map<String, Map<String, dynamic>> groups = {};
            for (final item in filteredItems) {
              final key =
                  '${(item['name'] ?? '').toString().trim().toUpperCase()}||${item['brand_name'] ?? ''}||${item['category_name'] ?? ''}';
              final s = double.tryParse(item['current_stock']?.toString() ?? '0') ?? 0.0;
              if (groups.containsKey(key)) {
                (groups[key]!['entries'] as List).add(item);
                groups[key]!['total_stock'] = (groups[key]!['total_stock'] as double) + s;
              } else {
                groups[key] = {
                  'name': item['name'],
                  'brand_name': item['brand_name'],
                  'category_name': item['category_name'],
                  'total_stock': s,
                  'entries': <Map<String, dynamic>>[item],
                };
              }
            }
            groupedList.addAll(groups.values);
            groupedList.sort((a, b) => (a['name'] ?? '').toString().toLowerCase().compareTo((b['name'] ?? '').toString().toLowerCase()));
          }

          final hasFilters = _selectedBusinessId != 'ALL' ||
              query.isNotEmpty ||
              activeCategory != null ||
              activeBrand != null ||
              !_onlyInStock;

          return Column(
            children: [
              // Selector de negocios horizontal
              if (businesses.isNotEmpty)
                SizedBox(
                  height: 46,
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    children: [
                      Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ChoiceChip(
                          label: Text(trRaw('Todos (${payload['summary']?['in_stock_products'] ?? 0})')),
                          selected: _selectedBusinessId == 'ALL',
                          onSelected: (_) => setState(() => _selectedBusinessId = 'ALL'),
                        ),
                      ),
                      ...businesses.map((b) {
                        final bid = b['id'].toString();
                        final count = b['in_stock_products'] ?? 0;
                        return Padding(
                          padding: const EdgeInsets.only(right: 8),
                          child: ChoiceChip(
                            label: Text('${b['name']} ($count)'),
                            selected: _selectedBusinessId == bid,
                            onSelected: (_) => setState(() => _selectedBusinessId = bid),
                          ),
                        );
                      }),
                    ],
                  ),
                ),

              // Buscador
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 10, 16, 8),
                child: TextField(
                  controller: _searchController,
                  onChanged: (v) => setState(() => _searchQuery = v),
                  decoration: InputDecoration(
                    hintText: trRaw('Buscar repuesto, SKU, marca o referencia...'),
                    prefixIcon: const Icon(PhosphorIconsRegular.magnifyingGlass),
                    suffixIcon: _searchQuery.isEmpty
                        ? null
                        : IconButton(
                            icon: const Icon(PhosphorIconsRegular.x, size: 18),
                            onPressed: () {
                              _searchController.clear();
                              setState(() => _searchQuery = '');
                            },
                          ),
                  ),
                ),
              ),

              // Chips de filtros: Categoría, Marca, Solo en stock, Comparar
              SizedBox(
                height: 44,
                child: ListView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  children: [
                    ActionChip(
                      avatar: const Icon(PhosphorIconsRegular.tag, size: 16),
                      label: Text(activeCategory ?? 'Categoría'),
                      backgroundColor: activeCategory != null
                          ? const Color(0xFFF59E0B).withValues(alpha: 0.16)
                          : null,
                      onPressed: () => _showFilterPicker(
                        title: trRaw('Categoría'),
                        options: availableCategories,
                        currentValue: activeCategory,
                        onSelected: (val) => setState(() => _selectedCategory = val),
                      ),
                    ),
                    const SizedBox(width: 8),
                    ActionChip(
                      avatar: const Icon(PhosphorIconsRegular.bookmarks, size: 16),
                      label: Text(activeBrand ?? 'Marca'),
                      backgroundColor: activeBrand != null
                          ? const Color(0xFF4F46E5).withValues(alpha: 0.16)
                          : null,
                      onPressed: () => _showFilterPicker(
                        title: trRaw('Marca'),
                        options: availableBrands,
                        currentValue: activeBrand,
                        onSelected: (val) => setState(() => _selectedBrand = val),
                      ),
                    ),
                    const SizedBox(width: 8),
                    FilterChip(
                      label: Text(trRaw('Solo en stock')),
                      selected: _onlyInStock,
                      onSelected: (val) => setState(() => _onlyInStock = val),
                    ),
                    const SizedBox(width: 8),
                    FilterChip(
                      avatar: Icon(
                        _groupByProduct ? PhosphorIconsRegular.squaresFour : PhosphorIconsRegular.list,
                        size: 16,
                      ),
                      label: Text(trRaw('Comparar')),
                      selected: _groupByProduct,
                      onSelected: (val) => setState(() => _groupByProduct = val),
                    ),
                    if (hasFilters) ...[
                      const SizedBox(width: 8),
                      ActionChip(
                        label: Text(trRaw('Limpiar'), style: TextStyle(color: Colors.redAccent)),
                        onPressed: () {
                          _searchController.clear();
                          setState(() {
                            _searchQuery = '';
                            _selectedBusinessId = 'ALL';
                            _selectedCategory = null;
                            _selectedBrand = null;
                            _onlyInStock = true;
                          });
                        },
                      ),
                    ],
                  ],
                ),
              ),

              // Franja de resumen
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 6, 18, 6),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      _groupByProduct
                          ? '${groupedList.length} productos agrupados'
                          : '$inStockCount disponibles (${filteredItems.length} resultados)',
                      style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: muted),
                    ),
                    Text(
                      trRaw('${_formatStock(totalUnits)} unds en stock'),
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w700,
                        color: Color(0xFF059669),
                      ),
                    ),
                  ],
                ),
              ),

              // Lista de resultados
              Expanded(
                child: RefreshIndicator(
                  onRefresh: () async {
                    ref.invalidate(availabilityProvider);
                    await ref.read(availabilityProvider.future);
                  },
                  child: (_groupByProduct ? groupedList.isEmpty : filteredItems.isEmpty)
                      ? ListView(
                          children: [
                            const SizedBox(height: 80),
                            Icon(PhosphorIconsRegular.package, size: 58, color: Colors.grey.shade400),
                            const SizedBox(height: 12),
                            Center(
                              child: Text(
                                trRaw('No se encontraron productos disponibles'),
                                style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: Colors.grey),
                              ),
                            ),
                            if (hasFilters)
                              Center(
                                child: TextButton(
                                  onPressed: () {
                                    _searchController.clear();
                                    setState(() {
                                      _searchQuery = '';
                                      _selectedBusinessId = 'ALL';
                                      _selectedCategory = null;
                                      _selectedBrand = null;
                                      _onlyInStock = true;
                                    });
                                  },
                                  child: Text(trRaw('Limpiar filtros')),
                                ),
                              ),
                          ],
                        )
                      : _groupByProduct
                          ? ListView.separated(
                              padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
                              itemCount: groupedList.length,
                              separatorBuilder: (_, _) => const SizedBox(height: 10),
                              itemBuilder: (_, idx) {
                                final g = groupedList[idx];
                                final entries = (g['entries'] as List).cast<Map<String, dynamic>>();
                                final gStock = g['total_stock'] as double;
                                return Container(
                                  padding: const EdgeInsets.all(14),
                                  decoration: BoxDecoration(
                                    color: isDark ? const Color(0xFF111827) : Colors.white,
                                    borderRadius: BorderRadius.circular(16),
                                    border: Border.all(
                                      color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0),
                                    ),
                                  ),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  g['name']?.toString() ?? '',
                                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14.5),
                                                ),
                                                const SizedBox(height: 4),
                                                Wrap(
                                                  spacing: 6,
                                                  runSpacing: 4,
                                                  children: [
                                                    if (g['brand_name'] != null)
                                                      Text(
                                                        g['brand_name'].toString(),
                                                        style: const TextStyle(
                                                          fontSize: 11,
                                                          fontWeight: FontWeight.w600,
                                                          color: Color(0xFF4F46E5),
                                                        ),
                                                      ),
                                                    if (g['category_name'] != null)
                                                      Text(
                                                        '• ${g['category_name']}',
                                                        style: TextStyle(fontSize: 11, color: muted),
                                                      ),
                                                  ],
                                                ),
                                              ],
                                            ),
                                          ),
                                          Container(
                                            padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 4),
                                            decoration: BoxDecoration(
                                              color: _stockColor(gStock).withValues(alpha: 0.12),
                                              borderRadius: BorderRadius.circular(20),
                                            ),
                                            child: Text(
                                              trRaw('Total: ${_formatStock(gStock)}'),
                                              style: TextStyle(
                                                fontSize: 11.5,
                                                fontWeight: FontWeight.w800,
                                                color: _stockColor(gStock),
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                      const SizedBox(height: 10),
                                      ...entries.map((entry) {
                                        final eStock =
                                            double.tryParse(entry['current_stock']?.toString() ?? '0') ?? 0.0;
                                        return InkWell(
                                          borderRadius: BorderRadius.circular(10),
                                          onTap: () => _showProductDetail(entry, allItems),
                                          child: Container(
                                            margin: const EdgeInsets.only(top: 6),
                                            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                                            decoration: BoxDecoration(
                                              color: isDark ? const Color(0xFF1F2937) : const Color(0xFFF8FAFC),
                                              borderRadius: BorderRadius.circular(10),
                                            ),
                                            child: Row(
                                              children: [
                                                const Icon(PhosphorIconsRegular.storefront,
                                                    size: 14, color: Color(0xFF4F46E5)),
                                                const SizedBox(width: 6),
                                                Expanded(
                                                  child: Text(
                                                    entry['business_name']?.toString() ?? '',
                                                    style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
                                                    overflow: TextOverflow.ellipsis,
                                                  ),
                                                ),
                                                Text(
                                                  _formatMoney(
                                                    entry['selling_price'],
                                                    entry['business_currency']?.toString(),
                                                  ),
                                                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 13),
                                                ),
                                                const SizedBox(width: 10),
                                                Text(
                                                  '${_formatStock(eStock)} ${entry['unit_measure'] ?? 'UN'}',
                                                  style: TextStyle(
                                                    fontSize: 12,
                                                    fontWeight: FontWeight.w800,
                                                    color: _stockColor(eStock),
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                        );
                                      }),
                                    ],
                                  ),
                                );
                              },
                            )
                          : ListView.separated(
                              padding: const EdgeInsets.fromLTRB(16, 4, 16, 28),
                              itemCount: filteredItems.length,
                              separatorBuilder: (_, _) => const SizedBox(height: 10),
                              itemBuilder: (_, idx) {
                                final item = filteredItems[idx];
                                final stock = double.tryParse(item['current_stock']?.toString() ?? '0') ?? 0.0;
                                final currency = item['business_currency']?.toString();
                                return Material(
                                  color: isDark ? const Color(0xFF111827) : Colors.white,
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(16),
                                    side: BorderSide(
                                      color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0),
                                    ),
                                  ),
                                  child: InkWell(
                                    borderRadius: BorderRadius.circular(16),
                                    onTap: () => _showProductDetail(item, allItems),
                                    child: Padding(
                                      padding: const EdgeInsets.all(12),
                                      child: Row(
                                        children: [
                                          ClipRRect(
                                            borderRadius: BorderRadius.circular(12),
                                            child: Container(
                                              width: 48,
                                              height: 48,
                                              color: isDark ? const Color(0xFF1F2A3D) : const Color(0xFFF1F5F9),
                                              child: item['image'] != null && item['image'].toString().isNotEmpty
                                                  ? Image.network(
                                                      item['image'].toString(),
                                                      fit: BoxFit.cover,
                                                      errorBuilder: (_, _, _) =>
                                                          Icon(PhosphorIconsRegular.package, color: muted),
                                                    )
                                                  : Icon(PhosphorIconsRegular.package, color: muted),
                                            ),
                                          ),
                                          const SizedBox(width: 12),
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  item['name']?.toString() ?? 'Sin nombre',
                                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5),
                                                ),
                                                const SizedBox(height: 4),
                                                Wrap(
                                                  spacing: 6,
                                                  runSpacing: 4,
                                                  crossAxisAlignment: WrapCrossAlignment.center,
                                                  children: [
                                                    Container(
                                                      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                                      decoration: BoxDecoration(
                                                        color: const Color(0xFF4F46E5).withValues(alpha: 0.12),
                                                        borderRadius: BorderRadius.circular(6),
                                                      ),
                                                      child: Text(
                                                        item['business_name']?.toString() ?? '',
                                                        style: const TextStyle(
                                                          fontSize: 10.5,
                                                          fontWeight: FontWeight.w700,
                                                          color: Color(0xFF4F46E5),
                                                        ),
                                                      ),
                                                    ),
                                                    if (item['brand_name'] != null)
                                                      Text(
                                                        item['brand_name'].toString(),
                                                        style: TextStyle(fontSize: 11, color: muted, fontWeight: FontWeight.w600),
                                                      ),
                                                    if (item['category_name'] != null)
                                                      Text(
                                                        '· ${item['category_name']}',
                                                        style: TextStyle(fontSize: 11, color: muted),
                                                      ),
                                                  ],
                                                ),
                                              ],
                                            ),
                                          ),
                                          const SizedBox(width: 8),
                                          Column(
                                            crossAxisAlignment: CrossAxisAlignment.end,
                                            children: [
                                              Text(
                                                _formatMoney(item['selling_price'], currency),
                                                style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14.5),
                                              ),
                                              const SizedBox(height: 4),
                                              Container(
                                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                                decoration: BoxDecoration(
                                                  color: _stockColor(stock).withValues(alpha: 0.12),
                                                  borderRadius: BorderRadius.circular(20),
                                                ),
                                                child: Text(
                                                  '${_formatStock(stock)} ${item['unit_measure'] ?? 'UN'}',
                                                  style: TextStyle(
                                                    fontSize: 11.5,
                                                    fontWeight: FontWeight.w800,
                                                    color: _stockColor(stock),
                                                  ),
                                                ),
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
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
