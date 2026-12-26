import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';

import '../providers/sales_provider.dart';
import '../providers/businesses_provider.dart';
import '../services/thermal_printer_service.dart';
import '../widgets/liquid_glass.dart';
import '../l10n/app_tr.dart';

class SalesHistoryScreen extends ConsumerStatefulWidget {
  const SalesHistoryScreen({super.key});

  @override
  ConsumerState<SalesHistoryScreen> createState() => _SalesHistoryScreenState();
}

class _SalesHistoryScreenState extends ConsumerState<SalesHistoryScreen> {
  String _dateFilter = 'today';
  DateTime? _customStart;
  DateTime? _customEnd;

  String _formatDate(dynamic dateVal) {
    if (dateVal == null) return 'Fecha desconocida';
    try {
      final d = DateTime.parse(dateVal.toString()).toLocal();
      return '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year}';
    } catch (_) {
      return 'Fecha desconocida';
    }
  }

  List<dynamic> _filterSales(List<dynamic> allSales) {
    final now = DateTime.now();
    final today = DateTime(now.year, now.month, now.day);

    DateTime? start;
    DateTime? end;

    if (_dateFilter == 'custom') {
      start = _customStart;
      end = _customEnd != null ? DateTime(_customEnd!.year, _customEnd!.month, _customEnd!.day, 23, 59, 59) : null;
    } else if (_dateFilter != 'all') {
      end = DateTime(today.year, today.month, today.day, 23, 59, 59);
      switch (_dateFilter) {
        case 'today':
          start = today;
          break;
        case 'yesterday':
          start = today.subtract(const Duration(days: 1));
          end = DateTime(start.year, start.month, start.day, 23, 59, 59);
          break;
        case 'this_week':
          start = today.subtract(Duration(days: today.weekday - 1));
          break;
        case 'last_15_days':
          start = today.subtract(const Duration(days: 15));
          break;
        case 'this_month':
          start = DateTime(today.year, today.month, 1);
          break;
        case 'this_quarter':
          final qMonth = ((today.month - 1) ~/ 3) * 3 + 1;
          start = DateTime(today.year, qMonth, 1);
          break;
        case 'this_semester':
          final sMonth = today.month <= 6 ? 1 : 7;
          start = DateTime(today.year, sMonth, 1);
          break;
        case 'this_year':
          start = DateTime(today.year, 1, 1);
          break;
      }
    }

    var filtered = allSales.where((sale) {
      final dVal = sale['sale_date'] ?? sale['created_at'];
      if (dVal == null) return false;
      try {
        final d = DateTime.parse(dVal.toString()).toLocal();
        if (start != null && d.isBefore(start)) return false;
        if (end != null && d.isAfter(end)) return false;
        return true;
      } catch (_) {
        return false;
      }
    }).toList();

    filtered.sort((a, b) {
      final da = DateTime.tryParse((a['sale_date'] ?? a['created_at'] ?? '').toString())?.toLocal() ?? DateTime(2000);
      final db = DateTime.tryParse((b['sale_date'] ?? b['created_at'] ?? '').toString())?.toLocal() ?? DateTime(2000);
      return db.compareTo(da);
    });

    return filtered;
  }

  Future<void> _selectCustomDateRange() async {
    final picked = await showDateRangePicker(
      context: context,
      firstDate: DateTime(2020),
      lastDate: DateTime.now(),
      builder: (context, child) {
        return Theme(
          data: Theme.of(context).copyWith(
            colorScheme: Theme.of(context).brightness == Brightness.dark
                ? const ColorScheme.dark(primary: Color(0xFF4F46E5), surface: Color(0xFF1E293B))
                : const ColorScheme.light(primary: Color(0xFF4F46E5)),
          ),
          child: child!,
        );
      },
    );
    if (picked != null) {
      setState(() {
        _dateFilter = 'custom';
        _customStart = picked.start;
        _customEnd = picked.end;
      });
    } else {
      // Revert if cancelled
      if (_dateFilter == 'custom' && _customStart == null) {
        setState(() => _dateFilter = 'today');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final salesAsync = ref.watch(salesProvider);
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final border = isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0);
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);

    return Scaffold(
      appBar: AppBar(
        title: Text(trRaw('Historial de ventas')),
        actions: [
          IconButton(
            icon: const Icon(PhosphorIconsRegular.downloadSimple),
            tooltip: trRaw('Exportar a Excel'),
            onPressed: () {
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(content: Text(trRaw('Generando archivo Excel...'))),
              );
            },
          ),
        ],
      ),
      body: Column(
        children: [
          // Filter section
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            decoration: BoxDecoration(
              color: isDark ? const Color(0xFF111827) : Colors.white,
              border: Border(bottom: BorderSide(color: border)),
            ),
            child: Row(
              children: [
                const Icon(PhosphorIconsRegular.calendarBlank, size: 20),
                const SizedBox(width: 8),
                Expanded(
                  child: DropdownButtonHideUnderline(
                    child: DropdownButton<String>(
                      value: _dateFilter,
                      isExpanded: true,
                      icon: const Icon(PhosphorIconsRegular.caretDown),
                      items: [
                        DropdownMenuItem(value: 'today', child: Text(trRaw('Hoy'))),
                        DropdownMenuItem(value: 'yesterday', child: Text(trRaw('Ayer'))),
                        DropdownMenuItem(value: 'this_week', child: Text(trRaw('Esta semana'))),
                        DropdownMenuItem(value: 'last_15_days', child: Text(trRaw('Últimos 15 días'))),
                        DropdownMenuItem(value: 'this_month', child: Text(trRaw('Este mes'))),
                        DropdownMenuItem(value: 'this_quarter', child: Text(trRaw('Este trimestre'))),
                        DropdownMenuItem(value: 'this_semester', child: Text(trRaw('Este semestre'))),
                        DropdownMenuItem(value: 'this_year', child: Text(trRaw('Este año'))),
                        DropdownMenuItem(value: 'all', child: Text(trRaw('Todas las ventas'))),
                        DropdownMenuItem(value: 'custom', child: Text(trRaw('Rango personalizado...'))),
                      ],
                      onChanged: (val) {
                        if (val == 'custom') {
                          _selectCustomDateRange();
                        } else if (val != null) {
                          setState(() {
                            _dateFilter = val;
                          });
                        }
                      },
                    ),
                  ),
                ),
              ],
            ),
          ),
          if (_dateFilter == 'custom' && _customStart != null && _customEnd != null)
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              width: double.infinity,
              color: const Color(0xFF4F46E5).withValues(alpha: 0.1),
              child: Text(
                'Filtrando desde ${_customStart!.day.toString().padLeft(2,'0')}/${_customStart!.month.toString().padLeft(2,'0')}/${_customStart!.year} hasta ${_customEnd!.day.toString().padLeft(2,'0')}/${_customEnd!.month.toString().padLeft(2,'0')}/${_customEnd!.year}',
                style: const TextStyle(fontSize: 12, color: Color(0xFF4F46E5), fontWeight: FontWeight.bold),
                textAlign: TextAlign.center,
              ),
            ),
          
          Expanded(
            child: RefreshIndicator(
              onRefresh: () async {
                ref.invalidate(salesProvider);
              },
              child: salesAsync.when(
                loading: () => const Center(child: CircularProgressIndicator()),
                error: (e, s) => Center(child: Text(trRaw('Error: $e'))),
                data: (allSales) {
                  final sales = _filterSales(allSales);

                  if (sales.isEmpty) {
                    return ListView(
                      children: [
                        SizedBox(height: MediaQuery.of(context).size.height * 0.3),
                        Icon(PhosphorIconsRegular.receipt, size: 56, color: muted),
                        const SizedBox(height: 12),
                        Center(
                          child: Text(
                            trRaw('No se encontraron ventas'),
                            style: TextStyle(color: muted, fontWeight: FontWeight.w500),
                          ),
                        ),
                      ],
                    );
                  }

                  return ListView.separated(
                    padding: const EdgeInsets.all(16),
                    itemCount: sales.length,
                    separatorBuilder: (c, i) => const SizedBox(height: 10),
                    itemBuilder: (context, index) {
                      final sale = sales[index];
                      final isOfflinePending = sale['_isOfflinePending'] == true;
                      final dateStr = _formatDate(sale['sale_date'] ?? sale['created_at']);
                      final total = (sale['total'] is num)
                          ? (sale['total'] as num).toDouble()
                          : double.tryParse(sale['total']?.toString() ?? '0') ?? 0.0;
                      final items = sale['details'] as List<dynamic>? ?? [];
                      final invNum = sale['invoice_number']?.toString();
                      final badgeColor = isOfflinePending
                          ? const Color(0xFFD97706)
                          : const Color(0xFF059669);

                      return Container(
                        decoration: BoxDecoration(
                          color: isDark ? const Color(0xFF1E293B) : Colors.white,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(
                            color: isOfflinePending
                                ? const Color(0xFFD97706).withValues(alpha: 0.5)
                                : border,
                          ),
                        ),
                        child: Theme(
                          data: Theme.of(context).copyWith(dividerColor: Colors.transparent),
                          child: ExpansionTile(
                            shape: const Border(),
                            collapsedShape: const Border(),
                            leading: Container(
                              padding: const EdgeInsets.all(10),
                              decoration: BoxDecoration(
                                color: badgeColor.withValues(alpha: 0.12),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Icon(
                                isOfflinePending
                                    ? PhosphorIconsFill.cloudArrowUp
                                    : PhosphorIconsRegular.receipt,
                                color: badgeColor,
                                size: 20,
                              ),
                            ),
                            title: Row(
                              children: [
                                Text(
                                  '\$${total.toStringAsFixed(0)}',
                                  style: const TextStyle(
                                    fontWeight: FontWeight.w700,
                                    fontSize: 16,
                                  ),
                                ),
                                if (isOfflinePending) ...[
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFD97706).withValues(alpha: 0.16),
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Text(
                                      trRaw('OFFLINE · ${invNum ?? ''}'),
                                      style: const TextStyle(
                                        fontSize: 10,
                                        fontWeight: FontWeight.w800,
                                        color: Color(0xFFD97706),
                                      ),
                                    ),
                                  ),
                                ],
                              ],
                            ),
                            subtitle: Text(
                              '${invNum != null && !isOfflinePending ? '$invNum · ' : ''}$dateStr · ${sale['payment_method'] ?? 'EFECTIVO'}',
                              style: TextStyle(color: muted, fontSize: 12),
                            ),
                            children: [
                              ...items.map((item) {
                                final pName = item['product_name'] ?? 'Producto';
                                final qty = (item['quantity'] is num)
                                    ? (item['quantity'] as num).toDouble()
                                    : double.tryParse(item['quantity']?.toString() ?? '1') ?? 1.0;
                                final price = (item['unit_price'] is num)
                                    ? (item['unit_price'] as num).toDouble()
                                    : double.tryParse(item['unit_price']?.toString() ?? '0') ?? 0.0;
                                return ListTile(
                                  dense: true,
                                  title: Text('${qty.toStringAsFixed(0)} x $pName'),
                                  trailing: Text(
                                    '\$${(qty * price).toStringAsFixed(0)}',
                                    style: const TextStyle(fontWeight: FontWeight.w600),
                                  ),
                                );
                              }),
                              Padding(
                                padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: OutlinedButton.icon(
                                        onPressed: () {
                                          final biz = ref.read(currentBusinessProvider);
                                          final code = invNum ?? sale['id']?.toString().substring(0, 8) ?? 'TICKET';
                                          final subtotalVal = (sale['subtotal'] is num)
                                              ? (sale['subtotal'] as num).toDouble()
                                              : total;
                                          final discountVal = (sale['discount'] is num)
                                              ? (sale['discount'] as num).toDouble()
                                              : 0.0;
                                          DateTime parsedDate;
                                          try {
                                            parsedDate = DateTime.parse(
                                              (sale['sale_date'] ?? sale['created_at']).toString(),
                                            );
                                          } catch (_) {
                                            parsedDate = DateTime.now();
                                          }
                                          final receipt = ThermalReceiptData(
                                            businessName: biz?['name']?.toString() ?? '360PARTES',
                                            businessNit: biz?['document_id']?.toString(),
                                            businessAddress: biz?['address']?.toString(),
                                            businessPhone: biz?['phone']?.toString(),
                                            invoiceCode: code,
                                            date: parsedDate,
                                            paymentMethod: sale['payment_method']?.toString() ?? 'EFECTIVO',
                                            items: items
                                                .map(
                                                  (it) => ThermalReceiptItem(
                                                    name: it['product_name']?.toString() ?? 'Producto',
                                                    quantity: (it['quantity'] is num)
                                                        ? (it['quantity'] as num).toDouble()
                                                        : double.tryParse(it['quantity']?.toString() ?? '1') ?? 1.0,
                                                    unitPrice: (it['unit_price'] is num)
                                                        ? (it['unit_price'] as num).toDouble()
                                                        : double.tryParse(it['unit_price']?.toString() ?? '0') ?? 0.0,
                                                  ),
                                                )
                                                .toList(),
                                            subtotal: subtotalVal,
                                            discount: discountVal,
                                            total: total,
                                            qrPayload:
                                                'https://360partes.cloud/sales?doc=${Uri.encodeComponent(code)}',
                                            isOffline: isOfflinePending,
                                          );
                                          showThermalPrintSheet(context, receipt: receipt);
                                        },
                                        icon: const Icon(PhosphorIconsRegular.printer, size: 15),
                                        label: Text(trRaw('Imprimir BT')),
                                      ),
                                    ),
                                    if (isOfflinePending) ...[
                                      const SizedBox(width: 8),
                                      Expanded(
                                        child: OutlinedButton.icon(
                                          onPressed: () => showOfflineSyncQueueSheet(context),
                                          icon: const Icon(PhosphorIconsRegular.arrowsClockwise, size: 15),
                                          label: Text(trRaw('Sincronizar')),
                                        ),
                                      ),
                                    ],
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  );
                },
              ),
            ),
          ),
        ],
      ),
    );
  }
}

