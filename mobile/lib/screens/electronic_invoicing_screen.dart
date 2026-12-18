import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../api/api_client.dart';

class ElectronicInvoicingScreen extends StatefulWidget {
  const ElectronicInvoicingScreen({super.key});

  @override
  State<ElectronicInvoicingScreen> createState() => _ElectronicInvoicingScreenState();
}

class _ElectronicInvoicingScreenState extends State<ElectronicInvoicingScreen> {
  Map<String, dynamic>? _config;
  List<dynamic> _docs = [];
  bool _loading = true;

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
      ]);
      if (mounted) {
        setState(() {
          _config = results[0].data is Map ? Map<String, dynamic>.from(results[0].data) : null;
          _docs = (results[1].data as List?) ?? [];
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error cargando facturación electrónica: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _retry(String id) async {
    try {
      await apiClient.post('/fiscal/documents/$id/retry');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Reintento enviado'), backgroundColor: Colors.green),
        );
      }
      _load();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final mode = _config?['provider_mode']?.toString() ?? 'NONE';
    final env = _config?['environment']?.toString() ?? 'SANDBOX';

    return Scaffold(
      appBar: AppBar(
        title: const Text('Facturación DIAN / Factus'),
        actions: [
          IconButton(icon: const Icon(PhosphorIconsRegular.arrowsClockwise), onPressed: _load),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _load,
              child: ListView(
                padding: const EdgeInsets.all(16),
                children: [
                  Card(
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                    child: ListTile(
                      leading: const Icon(PhosphorIconsRegular.shieldCheck, color: Colors.green),
                      title: Text('Motor activo: $mode ($env)', style: const TextStyle(fontWeight: FontWeight.w700)),
                      subtitle: Text(
                        _config?['nit']?.toString().isNotEmpty == true
                            ? 'NIT ${_config!['nit']}-${_config!['dv'] ?? ''} · ${_config!['business_legal_name'] ?? ''}'
                            : 'Configura DIAN Directo (.p12) o Factus API desde la consola Web.',
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  const Text('DOCUMENTOS EMITIDOS', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, letterSpacing: 1.2)),
                  const SizedBox(height: 8),
                  if (_docs.isEmpty)
                    const Padding(
                      padding: EdgeInsets.all(24),
                      child: Center(child: Text('Aún no hay facturas electrónicas emitidas en esta sede.')),
                    )
                  else
                    ..._docs.map((item) {
                      final d = item as Map<String, dynamic>;
                      final status = d['status']?.toString() ?? 'QUEUED';
                      final cufe = d['cufe']?.toString() ?? '';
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
                                  icon: const Icon(PhosphorIconsRegular.copy, size: 18),
                                  onPressed: () {
                                    Clipboard.setData(ClipboardData(text: cufe));
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(content: Text('CUFE copiado')),
                                    );
                                  },
                                ),
                              if (status != 'ACCEPTED')
                                IconButton(
                                  icon: const Icon(PhosphorIconsRegular.arrowClockwise, size: 18),
                                  onPressed: () => _retry(d['id'].toString()),
                                ),
                              Chip(
                                label: Text(status, style: const TextStyle(fontSize: 10)),
                                backgroundColor: status == 'ACCEPTED'
                                    ? Colors.green.withValues(alpha: 0.15)
                                    : Colors.amber.withValues(alpha: 0.2),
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
