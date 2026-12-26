import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../providers/businesses_provider.dart';
import '../widgets/branded_qr_widget.dart';
import '../l10n/app_tr.dart';

class PaymentLinksScreen extends ConsumerStatefulWidget {
  const PaymentLinksScreen({super.key});

  @override
  ConsumerState<PaymentLinksScreen> createState() => _PaymentLinksScreenState();
}

class _PaymentLinksScreenState extends ConsumerState<PaymentLinksScreen> {
  List<dynamic> _links = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadLinks();
  }

  Future<void> _loadLinks() async {
    setState(() => _loading = true);
    try {
      final res = await apiClient.get('/payments/links');
      if (mounted) {
        setState(() {
          _links = (res.data as List?) ?? [];
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error cargando links: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String _publicUrlFor(String code) {
    final base = ApiClient.baseUrl.replaceFirst(RegExp(r'/api/v1/?$'), '');
    return '$base/pay/$code';
  }

  Future<void> _confirmManual(String id) async {
    try {
      final res = await apiClient.post(
        '/payments/links/$id/confirm-manual',
        data: {'payment_method_type': 'MOBILE_QR'},
      );
      final inv = res.data?['fulfillment']?['invoice_number'];
      final pur = res.data?['fulfillment']?['purchase_number'];
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              inv != null
                  ? 'Pago confirmado · Venta $inv registrada'
                  : pur != null
                      ? 'Pago confirmado · Compra $pur registrada'
                      : 'Pago confirmado correctamente',
            ),
            backgroundColor: Colors.green,
          ),
        );
      }
      _loadLinks();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('No se pudo confirmar: $e')), backgroundColor: Colors.red),
        );
      }
    }
  }

  void _openCreateDialog() {
    final titleCtrl = TextEditingController();
    final amountCtrl = TextEditingController();
    final payerCtrl = TextEditingController();
    String linkType = 'SALE_CART';
    String provider = '';
    bool submitting = false;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            20,
            20,
            MediaQuery.of(ctx).viewInsets.bottom + 24,
          ),
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  trRaw('Nuevo Link de Pago Online'),
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700),
                ),
                const SizedBox(height: 14),
                DropdownButtonFormField<String>(
                  value: linkType,
                  decoration: InputDecoration(
                    labelText: trRaw('Tipo de operación'),
                    border: OutlineInputBorder(),
                  ),
                  items: [
                    DropdownMenuItem(value: 'SALE_CART', child: Text(trRaw('Venta online (crea Venta automática)'))),
                    DropdownMenuItem(value: 'CUSTOMER_DEBT', child: Text(trRaw('Cobro de cartera / deuda'))),
                    DropdownMenuItem(value: 'SUPPLIER_PURCHASE', child: Text(trRaw('Pago a proveedor (crea Compra)'))),
                  ],
                  onChanged: (v) => setModalState(() => linkType = v ?? 'SALE_CART'),
                ),
                const SizedBox(height: 12),
                DropdownButtonFormField<String>(
                  value: provider,
                  decoration: InputDecoration(
                    labelText: trRaw('Pasarela omnicanal'),
                    border: OutlineInputBorder(),
                  ),
                  items: [
                    DropdownMenuItem(value: '', child: Text(trRaw('Predeterminada'))),
                    DropdownMenuItem(value: 'WOMPI', child: Text(trRaw('Wompi (PSE / Nequi / QR / Bre-B)'))),
                    DropdownMenuItem(value: 'MERCADOPAGO', child: Text('Mercado Pago')),
                    DropdownMenuItem(value: 'STRIPE', child: Text('Stripe')),
                    DropdownMenuItem(value: 'MANUAL_QR', child: Text(trRaw('QR Directo / Bre-B'))),
                  ],
                  onChanged: (v) => setModalState(() => provider = v ?? ''),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: titleCtrl,
                  decoration: InputDecoration(
                    labelText: trRaw('Concepto / Producto'),
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: amountCtrl,
                  keyboardType: TextInputType.number,
                  decoration: InputDecoration(
                    labelText: trRaw('Monto total'),
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: payerCtrl,
                  decoration: InputDecoration(
                    labelText: trRaw('Nombre cliente / proveedor (opcional)'),
                    border: OutlineInputBorder(),
                  ),
                ),
                const SizedBox(height: 18),
                ElevatedButton.icon(
                  onPressed: submitting
                      ? null
                      : () async {
                          final amt = double.tryParse(amountCtrl.text.trim()) ?? 0;
                          if (titleCtrl.text.trim().isEmpty || amt <= 0) return;
                          setModalState(() => submitting = true);
                          try {
                            final base = ApiClient.baseUrl.replaceFirst(RegExp(r'/api/v1/?$'), '');
                            final res = await apiClient.post('/payments/links', data: {
                              'link_type': linkType,
                              'title': titleCtrl.text.trim(),
                              'total': amt,
                              if (provider.isNotEmpty) 'provider': provider,
                              if (payerCtrl.text.trim().isNotEmpty) 'payer_name': payerCtrl.text.trim(),
                              'base_public_url': base,
                            });
                            final code = res.data?['code']?.toString() ?? '';
                            if (code.isNotEmpty) {
                              await Clipboard.setData(ClipboardData(text: _publicUrlFor(code)));
                            }
                            if (ctx.mounted) Navigator.pop(ctx);
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(
                                  content: Text(trRaw('Link $code generado y copiado al portapapeles')),
                                  backgroundColor: Colors.green,
                                ),
                              );
                            }
                            _loadLinks();
                          } catch (e) {
                            if (ctx.mounted) {
                              ScaffoldMessenger.of(ctx).showSnackBar(
                                SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red),
                              );
                            }
                          } finally {
                            if (ctx.mounted) setModalState(() => submitting = false);
                          }
                        },
                  icon: const Icon(PhosphorIconsRegular.link),
                  label: Text(submitting ? 'Generando...' : 'Generar Link de Pago'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  void _showQrModal(Map<String, dynamic> lk) {
    final code = lk['code']?.toString() ?? '';
    final url = _publicUrlFor(code);
    final total = (lk['total'] as num?)?.toDouble() ?? 0;
    final auth = ref.read(authProvider);
    final biz = ref.read(currentBusinessProvider);
    final branding = auth.branding;
    final primaryHex = branding['primary_color']?.toString();
    Color primaryColor = Theme.of(context).colorScheme.primary;
    if (primaryHex != null && primaryHex.startsWith('#') && primaryHex.length == 7) {
      final parsed = int.tryParse('FF${primaryHex.substring(1)}', radix: 16);
      if (parsed != null) primaryColor = Color(parsed);
    }

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey.withValues(alpha: 0.35),
                borderRadius: BorderRadius.circular(99),
              ),
            ),
            const SizedBox(height: 16),
            Text(
              lk['title']?.toString() ?? 'Cobro QR',
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700),
            ),
            const SizedBox(height: 4),
            Text(
              '\$${total.toStringAsFixed(0)} ${lk['currency'] ?? 'COP'} · $code',
              style: TextStyle(fontSize: 15, fontWeight: FontWeight.w800, color: primaryColor),
            ),
            const SizedBox(height: 18),
            BrandedQrWidget(
              data: url,
              size: 210,
              primaryColor: primaryColor,
              logoUrl: biz?['logo']?.toString() ?? branding['logo_url']?.toString(),
              brandName: biz?['name']?.toString() ?? branding['brand_name']?.toString() ?? '360PARTES',
            ),
            const SizedBox(height: 14),
            Text(
              url,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 11.5, color: Colors.grey),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              child: FilledButton.icon(
                onPressed: () async {
                  final messenger = ScaffoldMessenger.of(context);
                  await Clipboard.setData(ClipboardData(text: url));
                  if (ctx.mounted) {
                    Navigator.pop(ctx);
                    messenger.showSnackBar(
                      SnackBar(content: Text(trRaw('Enlace de pago copiado'))),
                    );
                  }
                },
                icon: const Icon(PhosphorIconsRegular.copy, size: 17),
                label: Text(trRaw('Copiar enlace de pago')),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final loc = ref.watch(authProvider).operationalSettings['localization'];
    final symbol = (loc is Map ? loc['currency_symbol'] : null)?.toString() ?? '\$';

    return Scaffold(
      appBar: AppBar(
        title: Text(trRaw('Pagos Online y Links QR')),
        actions: [
          IconButton(icon: const Icon(PhosphorIconsRegular.arrowsClockwise), onPressed: _loadLinks),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openCreateDialog,
        icon: const Icon(PhosphorIconsRegular.plus),
        label: Text(trRaw('Nuevo Link')),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _links.isEmpty
              ? Center(
                  child: Padding(
                    padding: EdgeInsets.all(24),
                    child: Text(
                      trRaw('No hay links de pago activos.\nToca "Nuevo Link" para cobrar por Wompi, Mercado Pago, Stripe o QR Bre-B.'),
                      textAlign: TextAlign.center,
                    ),
                  ),
                )
              : RefreshIndicator(
                  onRefresh: _loadLinks,
                  child: ListView.separated(
                    padding: const EdgeInsets.fromLTRB(16, 12, 16, 96),
                    itemCount: _links.length,
                    separatorBuilder: (_, _) => const SizedBox(height: 10),
                    itemBuilder: (_, i) {
                      final lk = _links[i] as Map<String, dynamic>;
                      final status = lk['status']?.toString() ?? 'ACTIVE';
                      final code = lk['code']?.toString() ?? '';
                      final total = (lk['total'] as num?)?.toDouble() ?? 0;
                      return Card(
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                        child: Padding(
                          padding: const EdgeInsets.all(14),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(code, style: const TextStyle(fontWeight: FontWeight.w800)),
                                  Chip(
                                    label: Text(status, style: const TextStyle(fontSize: 11)),
                                    backgroundColor: status == 'PAID'
                                        ? Colors.green.withValues(alpha: 0.15)
                                        : Colors.blue.withValues(alpha: 0.15),
                                  ),
                                ],
                              ),
                              Text(lk['title']?.toString() ?? '', style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600)),
                              const SizedBox(height: 4),
                              Text(
                                '$symbol${total.toStringAsFixed(0)} ${lk['currency'] ?? 'COP'} · ${lk['provider'] ?? 'QR'}',
                                style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w700, color: Colors.blue),
                              ),
                              const SizedBox(height: 10),
                              Wrap(
                                spacing: 8,
                                runSpacing: 8,
                                children: [
                                  FilledButton.tonalIcon(
                                    onPressed: () => _showQrModal(lk),
                                    icon: const Icon(PhosphorIconsRegular.qrCode, size: 16),
                                    label: Text(trRaw('Ver QR')),
                                  ),
                                  OutlinedButton.icon(
                                    onPressed: () async {
                                      await Clipboard.setData(ClipboardData(text: _publicUrlFor(code)));
                                      if (context.mounted) {
                                        ScaffoldMessenger.of(context).showSnackBar(
                                          SnackBar(content: Text(trRaw('Enlace copiado'))),
                                        );
                                      }
                                    },
                                    icon: const Icon(PhosphorIconsRegular.copy, size: 16),
                                    label: Text(trRaw('Copiar')),
                                  ),
                                  if (status == 'ACTIVE')
                                    ElevatedButton.icon(
                                      onPressed: () => _confirmManual(lk['id'].toString()),
                                      icon: const Icon(PhosphorIconsRegular.checkCircle, size: 16),
                                      label: Text(trRaw('Aprobar')),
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
    );
  }
}
