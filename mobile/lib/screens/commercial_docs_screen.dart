import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';

import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../providers/customers_provider.dart';
import '../providers/inventory_provider.dart';
import '../providers/sales_provider.dart';
import '../widgets/form_widgets.dart';
import '../l10n/app_tr.dart';

class CommercialDocsScreen extends ConsumerStatefulWidget {
  const CommercialDocsScreen({super.key});

  @override
  ConsumerState<CommercialDocsScreen> createState() => _CommercialDocsScreenState();
}

class _CommercialDocsScreenState extends ConsumerState<CommercialDocsScreen> {
  List<Map<String, dynamic>> _docs = [];
  bool _loading = true;
  String _typeFilter = '';

  static const _docTypeLabels = {
    'QUOTE': 'Cotización',
    'WORK_ORDER': 'Orden de Servicio',
    'DELIVERY_NOTE': 'Remisión',
    'WARRANTY': 'Garantía',
  };

  @override
  void initState() {
    super.initState();
    _loadDocs();
  }

  Future<void> _loadDocs() async {
    setState(() => _loading = true);
    try {
      final res = await apiClient.get('/commercial-docs/');
      final list = (res.data as List? ?? [])
          .whereType<Map>()
          .map((m) => Map<String, dynamic>.from(m))
          .toList();
      if (mounted) setState(() => _docs = list);
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error cargando documentos: $e'))),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  List<Map<String, dynamic>> _stages() {
    final raw = ref.read(authProvider).operationalSettings['pipeline_stages'];
    if (raw is List && raw.isNotEmpty) {
      return raw.whereType<Map>().map((m) => Map<String, dynamic>.from(m)).toList();
    }
    return [
      {'key': 'DRAFT', 'label': 'Borrador / Cotización'},
      {'key': 'APPROVED', 'label': 'Aprobada'},
      {'key': 'IN_PROGRESS', 'label': 'En Proceso'},
      {'key': 'READY', 'label': 'Lista para Entrega'},
      {'key': 'DELIVERED', 'label': 'Entregada'},
      {'key': 'CONVERTED', 'label': 'Facturada (POS)'},
    ];
  }

  Future<void> _updateStage(String docId, String nextStatus) async {
    try {
      await apiClient.put('/commercial-docs/$docId', data: {'status': nextStatus});
      await _loadDocs();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Estado actualizado'))),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('No se pudo actualizar estado: $e'))),
        );
      }
    }
  }

  Future<void> _convertToSale(Map<String, dynamic> doc) async {
    try {
      await apiClient.post(
        '/commercial-docs/${doc['id']}/convert-to-sale',
        data: {'payment_method': 'EFECTIVO', 'payment_status': 'PAID'},
      );
      ref.invalidate(inventoryProvider);
      ref.invalidate(salesProvider);
      await _loadDocs();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(trRaw('${doc['doc_number']} convertida en venta POS')),
            backgroundColor: const Color(0xFF059669),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error al facturar: $e')), backgroundColor: Colors.red),
        );
      }
    }
  }

  void _openCreateSheet() {
    String docType = 'QUOTE';
    final nameCtrl = TextEditingController();
    final phoneCtrl = TextEditingController();
    final notesCtrl = TextEditingController();
    String? selectedCustomerId;
    final selectedItems = <Map<String, dynamic>>[];

    final products = ref.read(inventoryProvider).valueOrNull ?? [];
    final customers = ref.read(customersProvider).valueOrNull ?? [];

    showFormSheet(
      context: context,
      title: trRaw('Nuevo Documento Comercial'),
      subtitle: trRaw('Cotización, Orden de Servicio, Remisión o Garantía'),
      builder: (ctx, setModalState) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              spacing: 8,
              runSpacing: 6,
              children: _docTypeLabels.entries.map((entry) {
                final active = docType == entry.key;
                return ChoiceChip(
                  label: Text(entry.value),
                  selected: active,
                  onSelected: (_) => setModalState(() => docType = entry.key),
                );
              }).toList(),
            ),
            const SizedBox(height: 12),
            if (customers.isNotEmpty)
              DropdownButtonFormField<String>(
                decoration: InputDecoration(labelText: trRaw('Cliente registrado (opcional)')),
                value: selectedCustomerId,
                items: customers
                    .map<DropdownMenuItem<String>>(
                      (c) => DropdownMenuItem(
                        value: c['id']?.toString(),
                        child: Text(c['name']?.toString() ?? ''),
                      ),
                    )
                    .toList(),
                onChanged: (val) {
                  setModalState(() {
                    selectedCustomerId = val;
                    final match = customers.firstWhere(
                      (c) => c['id']?.toString() == val,
                      orElse: () => null,
                    );
                    if (match != null) {
                      nameCtrl.text = match['name']?.toString() ?? '';
                      phoneCtrl.text = match['phone']?.toString() ?? '';
                    }
                  });
                },
              ),
            const SizedBox(height: 10),
            TextField(
              controller: nameCtrl,
              decoration: InputDecoration(labelText: trRaw('Nombre cliente *')),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: phoneCtrl,
              decoration: InputDecoration(labelText: trRaw('Teléfono / WhatsApp')),
              keyboardType: TextInputType.phone,
            ),
            const SizedBox(height: 12),
            DropdownButtonFormField<String>(
              decoration: InputDecoration(labelText: trRaw('Agregar producto del inventario')),
              items: products
                  .map<DropdownMenuItem<String>>(
                    (p) => DropdownMenuItem(
                      value: p['id']?.toString(),
                      child: Text(
                        '${p['name']} · \$${p['selling_price']}',
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  )
                  .toList(),
              onChanged: (val) {
                if (val == null) return;
                final p = products.firstWhere(
                  (x) => x['id']?.toString() == val,
                  orElse: () => null,
                );
                if (p == null) return;
                setModalState(() {
                  selectedItems.add({
                    'product_id': p['id'],
                    'name': p['name'],
                    'sku': p['sku'],
                    'quantity': 1,
                    'unit_price': double.tryParse(p['selling_price']?.toString() ?? '0') ?? 0.0,
                  });
                });
              },
            ),
            if (selectedItems.isNotEmpty) ...[
              const SizedBox(height: 10),
              ...selectedItems.asMap().entries.map((e) => ListTile(
                    dense: true,
                    contentPadding: EdgeInsets.zero,
                    title: Text('${e.value['quantity']}× ${e.value['name']}'),
                    trailing: IconButton(
                      icon: const Icon(PhosphorIconsRegular.trash, size: 18, color: Colors.red),
                      onPressed: () => setModalState(() => selectedItems.removeAt(e.key)),
                    ),
                  )),
            ],
            const SizedBox(height: 10),
            TextField(
              controller: notesCtrl,
              decoration: InputDecoration(labelText: trRaw('Notas / Observaciones')),
              maxLines: 2,
            ),
            const SizedBox(height: 16),
            AppButton(
              label: trRaw('Crear Documento'),
              onPressed: () async {
                if (nameCtrl.text.trim().isEmpty || selectedItems.isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(trRaw('Indica cliente y al menos 1 producto'))),
                  );
                  return;
                }
                try {
                  await apiClient.post('/commercial-docs/', data: {
                    'doc_type': docType,
                    'status': _stages().first['key'],
                    'customer_id': selectedCustomerId,
                    'customer_name': nameCtrl.text.trim(),
                    'customer_phone': phoneCtrl.text.trim(),
                    'items': selectedItems,
                    'notes': notesCtrl.text.trim(),
                  });
                  if (ctx.mounted) Navigator.pop(ctx);
                  await _loadDocs();
                } catch (e) {
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(trRaw('Error creando documento: $e'))),
                    );
                  }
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
    final stages = _stages();
    final filtered = _typeFilter.isEmpty
        ? _docs
        : _docs.where((d) => d['doc_type'] == _typeFilter).toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(trRaw('Cotizaciones y Órdenes')),
        actions: [
          IconButton(
            icon: const Icon(PhosphorIconsRegular.arrowsClockwise),
            onPressed: _loadDocs,
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openCreateSheet,
        icon: const Icon(PhosphorIconsRegular.plus),
        label: Text(trRaw('Nuevo')),
      ),
      body: Column(
        children: [
          SizedBox(
            height: 48,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
              children: [
                FilterChip(
                  label: Text(trRaw('Todos')),
                  selected: _typeFilter.isEmpty,
                  onSelected: (_) => setState(() => _typeFilter = ''),
                ),
                const SizedBox(width: 8),
                ..._docTypeLabels.entries.map((e) => Padding(
                      padding: const EdgeInsets.only(right: 8),
                      child: FilterChip(
                        label: Text(e.value),
                        selected: _typeFilter == e.key,
                        onSelected: (_) => setState(() => _typeFilter = e.key),
                      ),
                    )),
              ],
            ),
          ),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : filtered.isEmpty
                    ? Center(child: Text(trRaw('No hay documentos comerciales registrados')))
                    : ListView.separated(
                        padding: const EdgeInsets.fromLTRB(16, 8, 16, 90),
                        itemCount: filtered.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 10),
                        itemBuilder: (context, idx) {
                          final doc = filtered[idx];
                          final isConverted = doc['converted_sale_id'] != null;
                          final typeLabel = _docTypeLabels[doc['doc_type']] ?? doc['doc_type']?.toString() ?? '';
                          final curStatus = doc['status']?.toString() ?? 'DRAFT';
                          return Card(
                            elevation: 0,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(16),
                              side: BorderSide(color: Colors.grey.withValues(alpha: 0.2)),
                            ),
                            child: Padding(
                              padding: const EdgeInsets.all(14),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(
                                        '${doc['doc_number']} · $typeLabel',
                                        style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14),
                                      ),
                                      Text(
                                        '\$${(double.tryParse(doc['total']?.toString() ?? '0') ?? 0).toStringAsFixed(0)}',
                                        style: TextStyle(
                                          fontWeight: FontWeight.w800,
                                          fontSize: 15,
                                          color: Theme.of(context).colorScheme.primary,
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    doc['customer_name']?.toString() ?? 'Cliente General',
                                    style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                                  ),
                                  const SizedBox(height: 10),
                                  Row(
                                    children: [
                                      Expanded(
                                        child: DropdownButtonFormField<String>(
                                          isDense: true,
                                          value: stages.any((s) => s['key'] == curStatus)
                                              ? curStatus
                                              : stages.first['key']?.toString(),
                                          decoration: const InputDecoration(
                                            contentPadding: EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                                          ),
                                          items: stages
                                              .map((s) => DropdownMenuItem(
                                                    value: s['key']?.toString(),
                                                    child: Text(
                                                      s['label']?.toString() ?? '',
                                                      style: const TextStyle(fontSize: 12),
                                                      overflow: TextOverflow.ellipsis,
                                                    ),
                                                  ))
                                              .toList(),
                                          onChanged: (val) {
                                            if (val != null && val != curStatus) {
                                              _updateStage(doc['id'].toString(), val);
                                            }
                                          },
                                        ),
                                      ),
                                      const SizedBox(width: 8),
                                      if (!isConverted &&
                                          doc['doc_type'] != 'DELIVERY_NOTE' &&
                                          doc['doc_type'] != 'WARRANTY')
                                        FilledButton.icon(
                                          onPressed: () => _convertToSale(doc),
                                          icon: const Icon(PhosphorIconsRegular.shoppingCart, size: 15),
                                          label: Text(trRaw('Facturar'), style: TextStyle(fontSize: 12)),
                                        )
                                      else if (isConverted)
                                        Chip(
                                          label: Text(trRaw('Facturada'), style: TextStyle(fontSize: 11)),
                                        ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
