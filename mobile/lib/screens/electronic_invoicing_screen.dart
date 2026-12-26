import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../api/api_client.dart';
import '../l10n/app_tr.dart';

class ElectronicInvoicingScreen extends StatefulWidget {
  const ElectronicInvoicingScreen({super.key});

  @override
  State<ElectronicInvoicingScreen> createState() => _ElectronicInvoicingScreenState();
}

class _ElectronicInvoicingScreenState extends State<ElectronicInvoicingScreen> {
  Map<String, dynamic>? _config;
  Map<String, dynamic>? _readiness;
  List<dynamic> _docs = [];
  List<dynamic> _recentSales = [];
  bool _loading = true;
  String? _emittingSaleId;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final results = await Future.wait([
        apiClient.get('/fiscal/config'),
        apiClient.get('/fiscal/documents'),
        apiClient.get('/fiscal/readiness'),
        apiClient.get('/sales/'),
      ]);
      if (mounted) {
        setState(() {
          _config = results[0].data is Map ? Map<String, dynamic>.from(results[0].data) : null;
          _docs = (results[1].data as List?) ?? [];
          _readiness = results[2].data is Map ? Map<String, dynamic>.from(results[2].data) : null;
          _recentSales = ((results[3].data as List?) ?? []).take(6).toList();
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error cargando facturación electrónica: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _emitSale(String saleId) async {
    setState(() => _emittingSaleId = saleId);
    try {
      final res = await apiClient.post('/fiscal/documents/emit-sale/$saleId');
      final numDoc = res.data?['full_number'] ?? '';
      final st = res.data?['status'] ?? '';
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(trRaw('Factura $numDoc emitida ($st)')),
            backgroundColor: const Color(0xFF059669),
          ),
        );
      }
      _load();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('No se pudo emitir: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _emittingSaleId = null);
    }
  }

  Future<void> _emitCreditNote(String saleId) async {
    try {
      final res = await apiClient.post('/fiscal/documents/credit-note/$saleId');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(trRaw('Nota Crédito ${res.data?['full_number'] ?? ''} emitida')),
            backgroundColor: const Color(0xFF059669),
          ),
        );
      }
      _load();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error emitiendo Nota Crédito: $e')), backgroundColor: Colors.red),
        );
      }
    }
  }

  Future<void> _retry(String id) async {
    try {
      await apiClient.post('/fiscal/documents/$id/retry');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Reintento enviado')), backgroundColor: Colors.green),
        );
      }
      _load();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final mode = _config?['provider_mode']?.toString() ?? 'NONE';
    final env = _config?['environment']?.toString() ?? 'SANDBOX';
    final ready = _readiness?['ready_for_emission'] == true;

    return Scaffold(
      appBar: AppBar(
        title: Text(trRaw('Facturación DIAN / Factus')),
        actions: [
          IconButton(icon: const Icon(PhosphorIconsRegular.arrowsClockwise), onPressed: _load),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 36),
                children: [
                  Card(
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(18)),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              color: (ready ? const Color(0xFF10B981) : const Color(0xFFF59E0B))
                                  .withValues(alpha: 0.14),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Icon(
                              ready ? PhosphorIconsFill.shieldCheck : PhosphorIconsFill.clock,
                              color: ready ? const Color(0xFF10B981) : const Color(0xFFF59E0B),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  ready
                                      ? 'Integración Activa · $mode ($env)'
                                      : 'Administrada por 360PARTES',
                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  ready
                                      ? 'NIT ${_config?['nit'] ?? '—'}-${_config?['dv'] ?? ''} · ${_config?['business_legal_name'] ?? ''}'
                                      : 'La conexión técnica DIAN / Factus es gestionada por el administrador de 360PARTES.',
                                  style: const TextStyle(fontSize: 12, color: Colors.grey),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  if (_recentSales.isNotEmpty) ...[
                    const SizedBox(height: 18),
                    Text(
                      trRaw('EMISIÓN RÁPIDA DESDE VENTAS RECIENTES'),
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.1),
                    ),
                    const SizedBox(height: 8),
                    SizedBox(
                      height: 84,
                      child: ListView.separated(
                        scrollDirection: Axis.horizontal,
                        itemCount: _recentSales.length,
                        separatorBuilder: (_, _) => const SizedBox(width: 10),
                        itemBuilder: (context, idx) {
                          final s = _recentSales[idx] as Map;
                          final sid = s['id']?.toString() ?? '';
                          final inv = s['invoice_number']?.toString() ?? sid.substring(0, 8);
                          final total = s['total'] ?? 0;
                          final busy = _emittingSaleId == sid;
                          return Container(
                            width: 190,
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(14),
                              color: Theme.of(context).cardTheme.color,
                              border: Border.all(
                                color: Theme.of(context).dividerColor,
                              ),
                            ),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      Text(inv,
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
                                      Text('\$$total',
                                          style: const TextStyle(fontSize: 12, color: Colors.grey)),
                                    ],
                                  ),
                                ),
                                FilledButton(
                                  onPressed: busy ? null : () => _emitSale(sid),
                                  style: FilledButton.styleFrom(
                                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                                    minimumSize: Size.zero,
                                  ),
                                  child: busy
                                      ? const SizedBox(
                                          width: 14,
                                          height: 14,
                                          child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                                        )
                                      : Text(trRaw('Emitir'), style: TextStyle(fontSize: 11.5)),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                    ),
                  ],
                  const SizedBox(height: 18),
                  Text(
                    trRaw('DOCUMENTOS EMITIDOS'),
                    style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.2),
                  ),
                  const SizedBox(height: 8),
                  if (_docs.isEmpty)
                    Padding(
                      padding: EdgeInsets.all(24),
                      child: Center(child: Text(trRaw('Aún no hay facturas electrónicas emitidas en esta sede.'))),
                    )
                  else
                    ..._docs.map((item) {
                      final d = item as Map<String, dynamic>;
                      final status = d['status']?.toString() ?? 'QUEUED';
                      final cufe = d['cufe']?.toString() ?? '';
                      final saleId = d['sale_id']?.toString();
                      return Card(
                        margin: const EdgeInsets.only(bottom: 10),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        child: ListTile(
                          title: Text(
                            '${d['full_number']} · ${d['doc_type']}',
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                          subtitle: Text(
                            cufe.isNotEmpty
                                ? 'CUFE: ${cufe.substring(0, cufe.length > 24 ? 24 : cufe.length)}...'
                                : (d['error_message']?.toString() ?? d['provider_mode']?.toString() ?? ''),
                          ),
                          trailing: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              if (cufe.isNotEmpty)
                                IconButton(
                                  tooltip: trRaw('Copiar CUFE'),
                                  icon: const Icon(PhosphorIconsRegular.copy, size: 18),
                                  onPressed: () {
                                    Clipboard.setData(ClipboardData(text: cufe));
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text(trRaw('CUFE copiado'))),
                                    );
                                  },
                                ),
                              if (saleId != null && d['doc_type'] == 'INVOICE')
                                IconButton(
                                  tooltip: trRaw('Emitir Nota Crédito'),
                                  icon: const Icon(PhosphorIconsRegular.arrowUUpLeft, size: 18, color: Colors.amber),
                                  onPressed: () => _emitCreditNote(saleId),
                                ),
                              if (status != 'ACCEPTED')
                                IconButton(
                                  tooltip: trRaw('Reintentar envío'),
                                  icon: const Icon(PhosphorIconsRegular.arrowClockwise, size: 18),
                                  onPressed: () => _retry(d['id'].toString()),
                                ),
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(
                                  color: status == 'ACCEPTED'
                                      ? Colors.green.withValues(alpha: 0.14)
                                      : Colors.amber.withValues(alpha: 0.16),
                                  borderRadius: BorderRadius.circular(99),
                                ),
                                child: Text(
                                  status,
                                  style: TextStyle(
                                    fontSize: 10,
                                    fontWeight: FontWeight.w800,
                                    color: status == 'ACCEPTED' ? Colors.green : Colors.amber.shade800,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    }),
                ],
              ),
            ),
    );
  }
}
