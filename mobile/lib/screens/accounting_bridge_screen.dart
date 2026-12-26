import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';

import '../api/api_client.dart';
import '../l10n/app_tr.dart';

class AccountingBridgeScreen extends StatefulWidget {
  const AccountingBridgeScreen({super.key});

  @override
  State<AccountingBridgeScreen> createState() => _AccountingBridgeScreenState();
}

class _AccountingBridgeScreenState extends State<AccountingBridgeScreen> {
  String _periodKey = 'this_month';
  String _selectedFormat = 'siigo';
  bool _loading = true;
  bool _exporting = false;
  Map<String, dynamic>? _summaryData;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  (String, String) _computeRange() {
    final now = DateTime.now();
    late DateTime start;
    late DateTime end;
    if (_periodKey == 'last_month') {
      final prevMonthEnd = DateTime(now.year, now.month, 0);
      start = DateTime(prevMonthEnd.year, prevMonthEnd.month, 1);
      end = prevMonthEnd;
    } else if (_periodKey == 'quarter') {
      start = now.subtract(const Duration(days: 90));
      end = now;
    } else {
      start = DateTime(now.year, now.month, 1);
      end = now;
    }
    String fmt(DateTime d) =>
        '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
    return (fmt(start), fmt(end));
  }

  String _fmtMoney(num val) {
    final s = val.round().toString();
    final neg = s.startsWith('-');
    final digits = neg ? s.substring(1) : s;
    final buf = StringBuffer();
    for (int i = 0; i < digits.length; i++) {
      final revIdx = digits.length - i;
      buf.write(digits[i]);
      if (revIdx > 1 && revIdx % 3 == 1) buf.write('.');
    }
    return '${neg ? '-' : ''}\$$buf';
  }

  Future<void> _load() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    final (startStr, endStr) = _computeRange();
    try {
      final res = await apiClient.get(
        '/accounting/summary',
        queryParameters: {'start_date': startStr, 'end_date': endStr},
      );
      if (mounted) {
        setState(() {
          _summaryData = res.data is Map ? Map<String, dynamic>.from(res.data) : null;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _error = 'No se pudo cargar el resumen contable. Verifica tu conexión.');
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _copyCsvExport() async {
    setState(() => _exporting = true);
    final (startStr, endStr) = _computeRange();
    try {
      final res = await apiClient.get(
        '/accounting/export',
        queryParameters: {
          'format': _selectedFormat,
          'file_type': 'csv',
          'start_date': startStr,
          'end_date': endStr,
        },
      );
      final csvText = res.data?.toString() ?? '';
      await Clipboard.setData(ClipboardData(text: csvText));
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              trRaw('Libro CSV (${_selectedFormat.toUpperCase()}) copiado al portapapeles. Pégalo o envíalo a tu contador.'),
            ),
            backgroundColor: const Color(0xFF059669),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error exportando CSV: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _exporting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final primary = Theme.of(context).colorScheme.primary;
    final summary = (_summaryData?['summary'] as Map?) ?? {};
    final byPayment = (summary['by_payment_method'] as Map?) ?? {};

    return Scaffold(
      appBar: AppBar(
        title: Text(trRaw('Puente Contable')),
        actions: [
          IconButton(
            icon: const Icon(PhosphorIconsRegular.arrowsClockwise),
            onPressed: _load,
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _load,
        child: ListView(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 36),
          children: [
            // Selector de período
            Wrap(
              spacing: 8,
              children: [
                ChoiceChip(
                  label: Text(trRaw('Este mes')),
                  selected: _periodKey == 'this_month',
                  onSelected: (_) {
                    setState(() => _periodKey = 'this_month');
                    _load();
                  },
                ),
                ChoiceChip(
                  label: Text(trRaw('Mes anterior')),
                  selected: _periodKey == 'last_month',
                  onSelected: (_) {
                    setState(() => _periodKey = 'last_month');
                    _load();
                  },
                ),
                ChoiceChip(
                  label: Text(trRaw('Últimos 90 días')),
                  selected: _periodKey == 'quarter',
                  onSelected: (_) {
                    setState(() => _periodKey = 'quarter');
                    _load();
                  },
                ),
              ],
            ),
            const SizedBox(height: 14),
            if (_loading)
              const Padding(
                padding: EdgeInsets.all(40),
                child: Center(child: CircularProgressIndicator()),
              )
            else if (_error != null)
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    children: [
                      const Icon(PhosphorIconsRegular.wifiSlash, size: 36, color: Colors.amber),
                      const SizedBox(height: 8),
                      Text(_error!, textAlign: TextAlign.center),
                      const SizedBox(height: 12),
                      FilledButton(onPressed: _load, child: Text(trRaw('Reintentar'))),
                    ],
                  ),
                ),
              )
            else ...[
              GridView.count(
                crossAxisCount: 2,
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                mainAxisSpacing: 10,
                crossAxisSpacing: 10,
                childAspectRatio: 1.55,
                children: [
                  _kpiCard(
                    context,
                    'Ventas Brutas',
                    _fmtMoney((summary['sales_total'] as num?) ?? 0),
                    '${summary['sales_count'] ?? 0} facturas · DIAN: ${summary['dian_accepted_count'] ?? 0}',
                    const Color(0xFF059669),
                  ),
                  _kpiCard(
                    context,
                    'Balance IVA',
                    _fmtMoney((summary['net_iva_balance'] as num?) ?? 0),
                    'Gen: ${_fmtMoney((summary['sales_tax'] as num?) ?? 0)} · Desc: ${_fmtMoney((summary['purchases_tax'] as num?) ?? 0)}',
                    const Color(0xFF0284C7),
                  ),
                  _kpiCard(
                    context,
                    'Compras y Gastos',
                    _fmtMoney(((summary['purchases_total'] as num?) ?? 0) +
                        ((summary['expenses_total'] as num?) ?? 0)),
                    '${summary['purchases_count'] ?? 0} compras · ${summary['expenses_count'] ?? 0} gastos',
                    const Color(0xFFD97706),
                  ),
                  _kpiCard(
                    context,
                    'Resultado Operativo',
                    _fmtMoney((summary['net_operating_result'] as num?) ?? 0),
                    'Base neta del período',
                    primary,
                  ),
                ],
              ),
              const SizedBox(height: 18),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(
                        trRaw('Exportar Libro para tu Contador'),
                        style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        trRaw('Selecciona la plantilla del software contable que utiliza tu contador:'),
                        style: TextStyle(
                          fontSize: 12,
                          color: isDark ? Colors.white60 : Colors.black54,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: const [
                          ('siigo', 'Siigo Nube'),
                          ('alegra', 'Alegra'),
                          ('world_office', 'World Office'),
                          ('standard', 'Estándar'),
                        ].map((pair) {
                          final active = _selectedFormat == pair.$1;
                          return ChoiceChip(
                            label: Text(pair.$2),
                            selected: active,
                            onSelected: (_) => setState(() => _selectedFormat = pair.$1),
                          );
                        }).toList(),
                      ),
                      const SizedBox(height: 14),
                      FilledButton.icon(
                        onPressed: _exporting ? null : _copyCsvExport,
                        icon: _exporting
                            ? const SizedBox(
                                width: 16,
                                height: 16,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  color: Colors.white,
                                ),
                              )
                            : const Icon(PhosphorIconsRegular.copy, size: 18),
                        label: Text(
                          _exporting
                              ? 'Generando libro...'
                              : 'Copiar libro CSV (${_selectedFormat.toUpperCase()})',
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              if (byPayment.isNotEmpty) ...[
                const SizedBox(height: 18),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          trRaw('Recaudo por Medio de Pago'),
                          style: TextStyle(fontSize: 14, fontWeight: FontWeight.w700),
                        ),
                        const SizedBox(height: 10),
                        ...byPayment.entries.map((entry) => Padding(
                              padding: const EdgeInsets.symmetric(vertical: 5),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    entry.key.toString(),
                                    style: const TextStyle(fontWeight: FontWeight.w600),
                                  ),
                                  Text(
                                    _fmtMoney((entry.value as num?) ?? 0),
                                    style: const TextStyle(fontWeight: FontWeight.w700),
                                  ),
                                ],
                              ),
                            )),
                      ],
                    ),
                  ),
                ),
              ],
            ],
          ],
        ),
      ),
    );
  }

  Widget _kpiCard(
    BuildContext context,
    String title,
    String value,
    String subtitle,
    Color accent,
  ) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(13),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              title,
              style: TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
                color: isDark ? Colors.white70 : Colors.black54,
              ),
            ),
            Text(
              value,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.w800,
                color: accent,
              ),
            ),
            Text(
              subtitle,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                fontSize: 10.5,
                color: isDark ? Colors.white54 : Colors.black45,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
