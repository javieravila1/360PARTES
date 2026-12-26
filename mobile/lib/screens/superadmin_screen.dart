import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:dio/dio.dart';

import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../providers/businesses_provider.dart';
import '../widgets/form_widgets.dart';
import '../widgets/notifications_sheet.dart';
import 'electronic_invoicing_screen.dart';
import 'geo_map_screen.dart';
import 'payment_links_screen.dart';
import '../l10n/app_tr.dart';

const _brandPalette = [
  '#4F46E5',
  '#2563EB',
  '#059669',
  '#0F766E',
  '#EA580C',
  '#DC2626',
  '#9333EA',
  '#DB2777',
  '#1E293B',
  '#B45309',
];

Color _hexToColor(String? hex) {
  if (hex == null || hex.isEmpty) return const Color(0xFF4F46E5);
  final clean = hex.replaceFirst('#', '');
  final full = clean.length == 6 ? 'FF$clean' : clean;
  return Color(int.tryParse(full, radix: 16) ?? 0xFF4F46E5);
}

class SuperAdminScreen extends ConsumerStatefulWidget {
  const SuperAdminScreen({super.key});

  @override
  ConsumerState<SuperAdminScreen> createState() => _SuperAdminScreenState();
}

class _SuperAdminScreenState extends ConsumerState<SuperAdminScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = true;
  String _search = '';

  Map<String, dynamic> _schema = {};
  Map<String, dynamic> _overview = {};
  List<Map<String, dynamic>> _owners = [];
  List<Map<String, dynamic>> _businesses = [];
  List<Map<String, dynamic>> _auditLogs = [];
  String _auditActionFilter = '';
  String _auditOwnerFilter = '';
  Map<String, dynamic> _aiSettings = {};
  final _groqKeyCtrl = TextEditingController();
  String _groqModel = 'llama-3.3-70b-versatile';
  bool _savingAi = false;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    _fetchAll();
  }

  @override
  void dispose() {
    _tabController.dispose();
    _groqKeyCtrl.dispose();
    super.dispose();
  }

  Future<void> _fetchAll() async {
    setState(() => _isLoading = true);
    try {
      final results = await Future.wait([
        apiClient.get('/superadmin/schema'),
        apiClient.get('/superadmin/overview'),
        apiClient.get('/superadmin/owners'),
        apiClient.get('/superadmin/businesses'),
        apiClient.get('/superadmin/audit-logs?limit=80'),
        apiClient.get('/superadmin/ai-settings'),
      ]);
      if (mounted) {
        final auditMap = Map<String, dynamic>.from(results[4].data as Map);
        final aiMap = Map<String, dynamic>.from(results[5].data as Map);
        setState(() {
          _schema = Map<String, dynamic>.from(results[0].data as Map);
          _overview = Map<String, dynamic>.from(results[1].data as Map);
          _owners = (results[2].data as List).cast<Map<String, dynamic>>();
          _businesses = (results[3].data as List).cast<Map<String, dynamic>>();
          _auditLogs = (auditMap['items'] as List?)?.cast<Map<String, dynamic>>() ?? [];
          _aiSettings = aiMap;
          _groqModel = aiMap['groq_model']?.toString() ?? 'llama-3.3-70b-versatile';
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error al cargar SuperAdmin: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Future<void> _fetchAuditFiltered() async {
    try {
      final params = <String, dynamic>{'limit': 80};
      if (_auditActionFilter.isNotEmpty) params['action'] = _auditActionFilter;
      if (_auditOwnerFilter.isNotEmpty) params['owner_id'] = _auditOwnerFilter;
      final res = await apiClient.get('/superadmin/audit-logs', queryParameters: params);
      final map = Map<String, dynamic>.from(res.data as Map);
      if (mounted) {
        setState(() => _auditLogs = (map['items'] as List?)?.cast<Map<String, dynamic>>() ?? []);
      }
    } catch (_) {}
  }

  Color _auditActionColor(String action) {
    switch (action) {
      case 'LOGIN':
        return const Color(0xFF0284C7);
      case 'CREATE':
        return const Color(0xFF059669);
      case 'UPDATE':
      case 'ADJUST_STOCK':
      case 'RETURN':
      case 'PAYMENT':
        return const Color(0xFFD97706);
      case 'DELETE':
        return const Color(0xFFDC2626);
      default:
        return const Color(0xFF4F46E5);
    }
  }

  String _formatAuditDate(String? iso) {
    if (iso == null || iso.isEmpty) return '';
    final normalized = (iso.endsWith('Z') || iso.contains('+')) ? iso : '${iso}Z';
    final dt = DateTime.tryParse(normalized)?.toLocal();
    if (dt == null) return iso;
    String two(int n) => n.toString().padLeft(2, '0');
    return '${two(dt.day)}/${two(dt.month)}/${dt.year} ${two(dt.hour)}:${two(dt.minute)}:${two(dt.second)}';
  }

  void _showAuditDetail(Map<String, dynamic> log) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final changes = (log['changes'] is Map) ? Map<String, dynamic>.from(log['changes'] as Map) : <String, dynamic>{};
    final before = log['before'];
    final after = log['after'];
    const encoder = JsonEncoder.withIndent('  ');

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
      builder: (ctx) => DraggableScrollableSheet(
        initialChildSize: 0.78,
        minChildSize: 0.45,
        maxChildSize: 0.94,
        expand: false,
        builder: (_, scrollCtrl) => ListView(
          controller: scrollCtrl,
          padding: const EdgeInsets.fromLTRB(18, 12, 18, 28),
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(color: Colors.grey.shade400, borderRadius: BorderRadius.circular(10)),
              ),
            ),
            const SizedBox(height: 14),
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                  decoration: BoxDecoration(
                    color: _auditActionColor(log['action'].toString()).withValues(alpha: 0.14),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(
                    '${log['action']} · ${log['entity']}',
                    style: TextStyle(
                      fontSize: 11.5,
                      fontWeight: FontWeight.w800,
                      color: _auditActionColor(log['action'].toString()),
                    ),
                  ),
                ),
                const Spacer(),
                Text(_formatAuditDate(log['created_at']?.toString()), style: TextStyle(fontSize: 11, color: muted)),
              ],
            ),
            const SizedBox(height: 10),
            Text(log['summary']?.toString() ?? '', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w800)),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: isDark ? const Color(0xFF111827) : const Color(0xFFF8FAFC),
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(trRaw('Usuario: ${log['user_name']} (${log['user_email'] ?? '-'})'), style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 4),
                  Text(trRaw('Negocio: ${log['business_name'] ?? 'Global'}'), style: TextStyle(fontSize: 12, color: muted)),
                  if (log['ip_address'] != null) ...[
                    const SizedBox(height: 4),
                    Text(trRaw('IP: ${log['ip_address']}'), style: TextStyle(fontSize: 11.5, color: muted)),
                  ],
                ],
              ),
            ),
            if (changes.isNotEmpty) ...[
              const SizedBox(height: 16),
              Text(trRaw('CAMBIOS REALIZADOS (ANTES → DESPUÉS)'), style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: Color(0xFFD97706))),
              const SizedBox(height: 8),
              ...changes.entries.map((entry) {
                final diff = Map<String, dynamic>.from(entry.value as Map);
                return Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: isDark ? const Color(0xFF111827) : Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(entry.key, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
                      const SizedBox(height: 4),
                      Text(trRaw('Antes: ${diff['before'] ?? '—'}'), style: const TextStyle(fontSize: 12, color: Color(0xFFDC2626))),
                      Text(trRaw('Después: ${diff['after'] ?? '—'}'), style: const TextStyle(fontSize: 12, color: Color(0xFF059669))),
                    ],
                  ),
                );
              }),
            ],
            if (before != null) ...[
              const SizedBox(height: 14),
              Text(trRaw('REGISTRO ANTES'), style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: Color(0xFFDC2626))),
              const SizedBox(height: 6),
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFFDC2626).withValues(alpha: 0.06),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: SelectableText(encoder.convert(before), style: const TextStyle(fontSize: 11, fontFamily: 'monospace')),
              ),
            ],
            if (after != null) ...[
              const SizedBox(height: 14),
              Text(trRaw('REGISTRO DESPUÉS'), style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: Color(0xFF059669))),
              const SizedBox(height: 6),
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: const Color(0xFF059669).withValues(alpha: 0.06),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: SelectableText(encoder.convert(after), style: const TextStyle(fontSize: 11, fontFamily: 'monospace')),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Future<void> _enterBusiness(Map<String, dynamic> biz) async {
    await ref.read(currentBusinessProvider.notifier).setBusiness(biz['id'].toString(), {
      'id': biz['id'],
      'name': biz['name'],
      'currency': biz['currency'] ?? 'COP',
      'logo': biz['logo'],
    });
    if (mounted) context.go('/');
  }

  void _openOwnerEditor({Map<String, dynamic>? owner, int initialTab = 0}) async {
    final saved = await Navigator.push<bool>(
      context,
      MaterialPageRoute(
        builder: (_) => _OwnerConfigScreen(
          schema: _schema,
          owner: owner,
          initialTab: initialTab,
        ),
      ),
    );
    if (saved == true) {
      _fetchAll();
    }
  }

  void _showCreateBizDialog(Map<String, dynamic> owner) {
    final nameCtrl = TextEditingController();
    final currCtrl = TextEditingController(text: 'COP');
    bool isSaving = false;

    showFormSheet(
      context: context,
      title: trRaw('Nuevo negocio para ${owner['first_name']}'),
      subtitle: owner['email']?.toString(),
      builder: (ctx, setModalState) => Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          AppField(label: trRaw('Nombre del negocio'), controller: nameCtrl, required: true),
          const SizedBox(height: 12),
          AppField(label: trRaw('Moneda'), controller: currCtrl, required: true),
          const SizedBox(height: 20),
          AppButton(
            label: trRaw('Crear negocio'),
            loading: isSaving,
            onPressed: () async {
              if (nameCtrl.text.trim().isEmpty) return;
              setModalState(() => isSaving = true);
              try {
                await apiClient.post('/superadmin/owners/${owner['id']}/businesses', data: {
                  'name': nameCtrl.text.trim(),
                  'currency': currCtrl.text.trim().isEmpty ? 'COP' : currCtrl.text.trim(),
                });
                if (ctx.mounted) Navigator.pop(ctx);
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Negocio creado'))));
                  _fetchAll();
                }
              } catch (e) {
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red),
                  );
                }
              } finally {
                if (ctx.mounted) setModalState(() => isSaving = false);
              }
            },
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final q = _search.trim().toLowerCase();

    final filteredOwners = _owners.where((o) {
      if (q.isEmpty) return true;
      final full = '${o['first_name']} ${o['last_name']} ${o['email']} ${(o['tenant_config']?['branding']?['brand_name'] ?? '')}'
          .toLowerCase();
      return full.contains(q);
    }).toList();

    final filteredBiz = _businesses.where((b) {
      if (q.isEmpty) return true;
      final full = '${b['name']} ${b['owner_name']} ${b['owner_email']}'.toLowerCase();
      return full.contains(q);
    }).toList();

    return Scaffold(
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(trRaw('Panel SuperAdmin'), style: TextStyle(fontWeight: FontWeight.w800, fontSize: 19)),
            Text(trRaw('Control global SaaS multi-negocio'), style: TextStyle(fontSize: 11.5, color: Colors.grey)),
          ],
        ),
        actions: [
          const NotificationBellButton(),
          IconButton(
            tooltip: trRaw('Disponibilidad Global'),
            icon: const Icon(PhosphorIconsRegular.magnifyingGlass),
            onPressed: () => context.push('/availability'),
          ),
          IconButton(
            tooltip: trRaw('Actualizar'),
            icon: const Icon(PhosphorIconsRegular.arrowsClockwise),
            onPressed: _fetchAll,
          ),
          IconButton(
            tooltip: trRaw('Cerrar sesión'),
            icon: const Icon(PhosphorIconsRegular.signOut, color: Colors.redAccent),
            onPressed: () => ref.read(authProvider.notifier).logout(),
          ),
        ],
        bottom: TabBar(
          controller: _tabController,
          isScrollable: true,
          tabAlignment: TabAlignment.start,
          tabs: [
            Tab(text: trRaw('Dueños (${_owners.length})')),
            Tab(text: trRaw('Negocios (${_businesses.length})')),
            Tab(text: trRaw('Auditoría')),
            Tab(text: trRaw('Copiloto IA')),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openOwnerEditor(),
        icon: const Icon(PhosphorIconsBold.plus, size: 18),
        label: Text(trRaw('Nuevo Dueño')),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                // KPIs compactos
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 8),
                  child: Row(
                    children: [
                      _kpiBox('Dueños', '${_overview['total_owners'] ?? 0}', const Color(0xFF4F46E5), isDark),
                      const SizedBox(width: 8),
                      _kpiBox('Negocios', '${_overview['total_businesses'] ?? 0}', const Color(0xFF2563EB), isDark),
                      const SizedBox(width: 8),
                      _kpiBox('Encarg.', '${_overview['total_staff'] ?? 0}', const Color(0xFF059669), isDark),
                      const SizedBox(width: 8),
                      _kpiBox('Ítems', '${_overview['total_products'] ?? 0}', const Color(0xFFD97706), isDark),
                    ],
                  ),
                ),

                // Accesos rápidos globales (Mapa, Pagos, DIAN)
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                  child: SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: [
                        ActionChip(
                          avatar: const Icon(PhosphorIconsRegular.mapPin, size: 15, color: Color(0xFF10B981)),
                          label: Text(trRaw('Mapa Global'), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                          onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const GeoMapScreen())),
                        ),
                        const SizedBox(width: 8),
                        ActionChip(
                          avatar: const Icon(PhosphorIconsRegular.creditCard, size: 15, color: Color(0xFF0EA5E9)),
                          label: Text(trRaw('Pagos Online'), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                          onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const PaymentLinksScreen())),
                        ),
                        const SizedBox(width: 8),
                        ActionChip(
                          avatar: const Icon(PhosphorIconsRegular.fileText, size: 15, color: Color(0xFF6366F1)),
                          label: Text(trRaw('DIAN / Factus'), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600)),
                          onPressed: () => Navigator.push(context, MaterialPageRoute(builder: (_) => const ElectronicInvoicingScreen())),
                        ),
                      ],
                    ),
                  ),
                ),

                // Buscador
                Padding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                  child: TextField(
                    onChanged: (v) => setState(() => _search = v),
                    decoration: InputDecoration(
                      hintText: trRaw('Buscar dueño, marca o negocio...'),
                      prefixIcon: Icon(PhosphorIconsRegular.magnifyingGlass, size: 18),
                      isDense: true,
                    ),
                  ),
                ),

                Expanded(
                  child: TabBarView(
                    controller: _tabController,
                    children: [
                      // TAB 1: DUEÑOS
                      RefreshIndicator(
                        onRefresh: _fetchAll,
                        child: ListView.separated(
                          padding: const EdgeInsets.fromLTRB(16, 4, 16, 95),
                          itemCount: filteredOwners.length,
                          separatorBuilder: (_, _) => const SizedBox(height: 12),
                          itemBuilder: (_, idx) {
                            final o = filteredOwners[idx];
                            final cfg = Map<String, dynamic>.from((o['tenant_config'] as Map?) ?? {});
                            final branding = Map<String, dynamic>.from((cfg['branding'] as Map?) ?? {});
                            final mods = Map<String, dynamic>.from((cfg['enabled_modules'] as Map?) ?? {});
                            final activeMods = mods.values.where((v) => v == true).length;
                            final totalMods = mods.length;
                            final color = _hexToColor(branding['primary_color']?.toString());
                            final active = o['is_active'] == true;
                            final ownerBiz = (o['businesses'] as List?)?.cast<Map<String, dynamic>>() ?? [];

                            return Material(
                              color: isDark ? const Color(0xFF111827) : Colors.white,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(18),
                                side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                              ),
                              child: Padding(
                                padding: const EdgeInsets.all(14),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        Container(
                                          width: 44,
                                          height: 44,
                                          decoration: BoxDecoration(
                                            color: color,
                                            borderRadius: BorderRadius.circular(12),
                                          ),
                                          alignment: Alignment.center,
                                          child: Text(
                                            (branding['brand_name'] ?? o['first_name'] ?? '36')
                                                .toString()
                                                .substring(0, 2)
                                                .toUpperCase(),
                                            style: const TextStyle(
                                              color: Colors.white,
                                              fontWeight: FontWeight.w900,
                                              fontSize: 14,
                                            ),
                                          ),
                                        ),
                                        const SizedBox(width: 12),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment: CrossAxisAlignment.start,
                                            children: [
                                              Row(
                                                children: [
                                                  Flexible(
                                                    child: Text(
                                                      '${o['first_name']} ${o['last_name']}',
                                                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                                                      overflow: TextOverflow.ellipsis,
                                                    ),
                                                  ),
                                                  const SizedBox(width: 6),
                                                  Container(
                                                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                                    decoration: BoxDecoration(
                                                      color: (active ? const Color(0xFF059669) : const Color(0xFFB91C1C))
                                                          .withValues(alpha: 0.14),
                                                      borderRadius: BorderRadius.circular(20),
                                                    ),
                                                    child: Text(
                                                      active ? 'Activo' : 'Suspendido',
                                                      style: TextStyle(
                                                        fontSize: 10,
                                                        fontWeight: FontWeight.w700,
                                                        color: active ? const Color(0xFF059669) : const Color(0xFFB91C1C),
                                                      ),
                                                    ),
                                                  ),
                                                ],
                                              ),
                                              Text(o['email']?.toString() ?? '',
                                                  style: TextStyle(fontSize: 12, color: muted)),
                                              Text(
                                                trRaw('${branding['brand_name'] ?? '360PARTES'} · ${o['businesses_count']} neg. · $activeMods/$totalMods mód.'),
                                                style: TextStyle(fontSize: 11.5, color: color, fontWeight: FontWeight.w600),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ],
                                    ),
                                    if (ownerBiz.isNotEmpty) ...[
                                      const SizedBox(height: 10),
                                      Wrap(
                                        spacing: 6,
                                        runSpacing: 6,
                                        children: [
                                          ...ownerBiz.take(6).map((b) => ActionChip(
                                                visualDensity: VisualDensity.compact,
                                                avatar: const Icon(PhosphorIconsRegular.storefront, size: 13),
                                                label: Text(b['name']?.toString() ?? '', style: const TextStyle(fontSize: 11)),
                                                onPressed: () => _enterBusiness(b),
                                              )),
                                          if (ownerBiz.length > 6)
                                            Chip(
                                              visualDensity: VisualDensity.compact,
                                              label: Text(trRaw('+${ownerBiz.length - 6} más'), style: const TextStyle(fontSize: 11)),
                                            ),
                                        ],
                                      ),
                                    ],
                                    const SizedBox(height: 10),
                                    Row(
                                      children: [
                                        Expanded(
                                          child: OutlinedButton(
                                            style: OutlinedButton.styleFrom(
                                              minimumSize: const Size(0, 36),
                                              padding: const EdgeInsets.symmetric(horizontal: 6),
                                            ),
                                            onPressed: () => _openOwnerEditor(owner: o, initialTab: 1),
                                            child: Text(trRaw('Visual'), style: TextStyle(fontSize: 12)),
                                          ),
                                        ),
                                        const SizedBox(width: 6),
                                        Expanded(
                                          child: OutlinedButton(
                                            style: OutlinedButton.styleFrom(
                                              minimumSize: const Size(0, 36),
                                              padding: const EdgeInsets.symmetric(horizontal: 6),
                                            ),
                                            onPressed: () => _openOwnerEditor(owner: o, initialTab: 2),
                                            child: Text(trRaw('Módulos'), style: TextStyle(fontSize: 12)),
                                          ),
                                        ),
                                        const SizedBox(width: 6),
                                        Expanded(
                                          child: OutlinedButton(
                                            style: OutlinedButton.styleFrom(
                                              minimumSize: const Size(0, 36),
                                              padding: const EdgeInsets.symmetric(horizontal: 6),
                                            ),
                                            onPressed: () => _openOwnerEditor(owner: o, initialTab: 3),
                                            child: Text(trRaw('Permisos'), style: TextStyle(fontSize: 12)),
                                          ),
                                        ),
                                        const SizedBox(width: 6),
                                        IconButton(
                                          tooltip: trRaw('Agregar negocio'),
                                          icon: const Icon(PhosphorIconsRegular.plusCircle, size: 22),
                                          onPressed: () => _showCreateBizDialog(o),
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

                      // TAB 2: TODOS LOS NEGOCIOS
                      RefreshIndicator(
                        onRefresh: _fetchAll,
                        child: ListView.separated(
                          padding: const EdgeInsets.fromLTRB(16, 4, 16, 95),
                          itemCount: filteredBiz.length,
                          separatorBuilder: (_, _) => const SizedBox(height: 10),
                          itemBuilder: (_, idx) {
                            final b = filteredBiz[idx];
                            return Material(
                              color: isDark ? const Color(0xFF111827) : Colors.white,
                              shape: RoundedRectangleBorder(
                                borderRadius: BorderRadius.circular(16),
                                side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                              ),
                              child: ListTile(
                                onTap: () => _enterBusiness(b),
                                leading: Container(
                                  width: 44,
                                  height: 44,
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF4F46E5).withValues(alpha: 0.12),
                                    borderRadius: BorderRadius.circular(12),
                                  ),
                                  child: const Icon(PhosphorIconsRegular.storefront, color: Color(0xFF4F46E5)),
                                ),
                                title: Text(b['name']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w700)),
                                subtitle: Text(
                                  trRaw('Dueño: ${b['owner_name']} · ${b['products_count']} ítems'),
                                  style: TextStyle(fontSize: 12, color: muted),
                                ),
                                trailing: const Icon(PhosphorIconsRegular.caretRight),
                              ),
                            );
                          },
                        ),
                      ),

                      // TAB 3: AUDITORIA
                      Column(
                        children: [
                          if (_owners.isNotEmpty)
                            Padding(
                              padding: const EdgeInsets.fromLTRB(16, 2, 16, 6),
                              child: DropdownButtonFormField<String>(
                                initialValue: _auditOwnerFilter,
                                isExpanded: true,
                                decoration: InputDecoration(
                                  isDense: true,
                                  contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                                  prefixIcon: const Icon(PhosphorIconsRegular.userFocus, size: 18),
                                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                                ),
                                items: [
                                  DropdownMenuItem(value: '', child: Text(trRaw('Todos los dueños'), style: TextStyle(fontSize: 12.5))),
                                  ..._owners.map((o) => DropdownMenuItem(
                                        value: o['id']?.toString() ?? '',
                                        child: Text(
                                          '${o['full_name'] ?? o['email']} (${o['email']})',
                                          style: const TextStyle(fontSize: 12.5),
                                          overflow: TextOverflow.ellipsis,
                                        ),
                                      )),
                                ],
                                onChanged: (val) {
                                  setState(() => _auditOwnerFilter = val ?? '');
                                  _fetchAuditFiltered();
                                },
                              ),
                            ),
                          SizedBox(
                            height: 44,
                            child: ListView(
                              scrollDirection: Axis.horizontal,
                              padding: const EdgeInsets.symmetric(horizontal: 16),
                              children: [
                                for (final opt in [
                                  ['', 'Todos'],
                                  ['LOGIN', 'Logins'],
                                  ['CREATE', 'Registros'],
                                  ['UPDATE', 'Cambios'],
                                  ['ADJUST_STOCK', '+ Stock'],
                                  ['DELETE', 'Eliminados'],
                                ])
                                  Padding(
                                    padding: const EdgeInsets.only(right: 6),
                                    child: ChoiceChip(
                                      label: Text(opt[1], style: const TextStyle(fontSize: 12)),
                                      selected: _auditActionFilter == opt[0],
                                      onSelected: (_) {
                                        setState(() => _auditActionFilter = opt[0]);
                                        _fetchAuditFiltered();
                                      },
                                    ),
                                  ),
                              ],
                            ),
                          ),
                          Expanded(
                            child: RefreshIndicator(
                              onRefresh: _fetchAuditFiltered,
                              child: _auditLogs.isEmpty
                                  ? ListView(
                                      children: [
                                        SizedBox(height: 60),
                                        Center(child: Text(trRaw('Sin registros de auditoría aún'), style: TextStyle(color: Colors.grey))),
                                      ],
                                    )
                                  : ListView.separated(
                                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 95),
                                      itemCount: _auditLogs.length,
                                      separatorBuilder: (_, _) => const SizedBox(height: 8),
                                      itemBuilder: (_, idx) {
                                        final log = _auditLogs[idx];
                                        final act = log['action']?.toString() ?? '';
                                        final actColor = _auditActionColor(act);
                                        final diffCount = (log['changes'] is Map) ? (log['changes'] as Map).length : 0;
                                        return Material(
                                          color: isDark ? const Color(0xFF111827) : Colors.white,
                                          shape: RoundedRectangleBorder(
                                            borderRadius: BorderRadius.circular(14),
                                            side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                                          ),
                                          child: InkWell(
                                            borderRadius: BorderRadius.circular(14),
                                            onTap: () => _showAuditDetail(log),
                                            child: Padding(
                                              padding: const EdgeInsets.all(12),
                                              child: Column(
                                                crossAxisAlignment: CrossAxisAlignment.start,
                                                children: [
                                                  Row(
                                                    children: [
                                                      Container(
                                                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                                        decoration: BoxDecoration(
                                                          color: actColor.withValues(alpha: 0.14),
                                                          borderRadius: BorderRadius.circular(20),
                                                        ),
                                                        child: Text(
                                                          '$act · ${log['entity']}',
                                                          style: TextStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: actColor),
                                                        ),
                                                      ),
                                                      const Spacer(),
                                                      Text(_formatAuditDate(log['created_at']?.toString()),
                                                          style: TextStyle(fontSize: 10.5, color: muted)),
                                                    ],
                                                  ),
                                                  const SizedBox(height: 6),
                                                  Text(log['summary']?.toString() ?? '',
                                                      style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                                  const SizedBox(height: 4),
                                                  Row(
                                                    children: [
                                                      Expanded(
                                                        child: Text(
                                                          '${log['user_name']}${log['business_name'] != null ? ' · ${log['business_name']}' : ''}',
                                                          style: TextStyle(fontSize: 11.5, color: muted),
                                                          overflow: TextOverflow.ellipsis,
                                                        ),
                                                      ),
                                                      if (diffCount > 0)
                                                        Text(trRaw('$diffCount cambios →'),
                                                            style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Color(0xFFD97706))),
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
                      ),

                      // TAB 4: CONFIGURACION GROQ IA
                      ListView(
                        padding: const EdgeInsets.fromLTRB(16, 12, 16, 95),
                        children: [
                          Card(
                            child: Padding(
                              padding: const EdgeInsets.all(16),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.stretch,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(trRaw('Motor Groq IA'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                                      Chip(
                                        label: Text(
                                          _aiSettings['configured'] == true ? 'ACTIVA' : 'PENDIENTE',
                                          style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                                        ),
                                      ),
                                    ],
                                  ),
                                  if ((_aiSettings['masked_api_key']?.toString() ?? '').isNotEmpty) ...[
                                    const SizedBox(height: 6),
                                    Text(trRaw('Llave actual: ${_aiSettings['masked_api_key']}'),
                                        style: TextStyle(fontSize: 12, color: muted)),
                                  ],
                                  const SizedBox(height: 14),
                                  AppField(
                                    label: trRaw('Groq API Key (gsk_...)'),
                                    controller: _groqKeyCtrl,
                                    obscure: true,
                                  ),
                                  const SizedBox(height: 12),
                                  DropdownButtonFormField<String>(
                                    initialValue: _groqModel,
                                    decoration: InputDecoration(labelText: trRaw('Modelo Groq')),
                                    items: ((_aiSettings['available_models'] as List?) ??
                                            ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'])
                                        .map((m) => DropdownMenuItem(value: m.toString(), child: Text(m.toString())))
                                        .toList(),
                                    onChanged: (v) {
                                      if (v != null) setState(() => _groqModel = v);
                                    },
                                  ),
                                  const SizedBox(height: 16),
                                  AppButton(
                                    label: trRaw('Guardar configuración Groq'),
                                    loading: _savingAi,
                                    onPressed: () async {
                                      final messenger = ScaffoldMessenger.of(context);
                                      setState(() => _savingAi = true);
                                      try {
                                        final body = <String, dynamic>{'groq_model': _groqModel};
                                        if (_groqKeyCtrl.text.trim().isNotEmpty) {
                                          body['groq_api_key'] = _groqKeyCtrl.text.trim();
                                        }
                                        final res = await apiClient.put('/superadmin/ai-settings', data: body);
                                        if (mounted) {
                                          setState(() {
                                            _aiSettings = Map<String, dynamic>.from(res.data as Map);
                                            _groqKeyCtrl.clear();
                                          });
                                          messenger.showSnackBar(
                                            SnackBar(
                                              content: Text(trRaw('Configuración de Groq guardada')),
                                              backgroundColor: Color(0xFF047857),
                                            ),
                                          );
                                        }
                                      } catch (e) {
                                        if (mounted) {
                                          messenger.showSnackBar(
                                            SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red),
                                          );
                                        }
                                      } finally {
                                        if (mounted) setState(() => _savingAi = false);
                                      }
                                    },
                                  ),
                                ],
                              ),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
    );
  }

  Widget _kpiBox(String label, String value, Color color, bool isDark) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 8),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF111827) : Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
        ),
        child: Column(
          children: [
            Text(value, style: TextStyle(fontWeight: FontWeight.w900, fontSize: 16, color: color)),
            const SizedBox(height: 2),
            Text(label, style: const TextStyle(fontSize: 10.5, fontWeight: FontWeight.w600, color: Colors.grey)),
          ],
        ),
      ),
    );
  }
}

class _OwnerConfigScreen extends StatefulWidget {
  final Map<String, dynamic> schema;
  final Map<String, dynamic>? owner;
  final int initialTab;

  const _OwnerConfigScreen({
    required this.schema,
    this.owner,
    this.initialTab = 0,
  });

  @override
  State<_OwnerConfigScreen> createState() => _OwnerConfigScreenState();
}

class _OwnerConfigScreenState extends State<_OwnerConfigScreen> with SingleTickerProviderStateMixin {
  late TabController _tabs;
  bool _saving = false;
  bool _obscure = true;

  late TextEditingController _firstNameCtrl;
  late TextEditingController _lastNameCtrl;
  late TextEditingController _emailCtrl;
  late TextEditingController _phoneCtrl;
  late TextEditingController _passwordCtrl;
  late TextEditingController _initBizCtrl;
  late TextEditingController _maxBizCtrl;
  late TextEditingController _maxStaffCtrl;

  // Branding
  late TextEditingController _brandNameCtrl;
  late TextEditingController _brandSubCtrl;
  late TextEditingController _logoUrlCtrl;
  late TextEditingController _itemSingCtrl;
  late TextEditingController _itemPlurCtrl;
  late TextEditingController _bizSingCtrl;
  late TextEditingController _bizPlurCtrl;
  String _primaryColor = '#0F4C81';
  String _accentColor = '#D97706';
  String _industryType = 'GENERAL';
  String _contrastLevel = 'standard';
  String _fontScale = 'md';
  String _borderRadius = 'md';
  String _themeMode = 'system';
  String _aiSubStatus = 'inactive';
  int _aiMonthsToAdd = 0;
  late TextEditingController _aiLimitCtrl;
  bool _isActive = true;

  final Map<String, bool> _enabledModules = {};
  final Map<String, Map<String, bool>> _permissionsMatrix = {};

  bool get _isEdit => widget.owner != null;

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 4, vsync: this, initialIndex: widget.initialTab);

    final o = widget.owner;
    final cfg = Map<String, dynamic>.from((o?['tenant_config'] as Map?) ?? {});
    final branding = Map<String, dynamic>.from((cfg['branding'] as Map?) ?? {});

    _firstNameCtrl = TextEditingController(text: o?['first_name']?.toString() ?? '');
    _lastNameCtrl = TextEditingController(text: o?['last_name']?.toString() ?? '');
    _emailCtrl = TextEditingController(text: o?['email']?.toString() ?? '');
    _phoneCtrl = TextEditingController(text: o?['phone']?.toString() ?? '');
    _passwordCtrl = TextEditingController();
    _initBizCtrl = TextEditingController();
    _maxBizCtrl = TextEditingController(text: cfg['max_businesses']?.toString() ?? '');
    _maxStaffCtrl = TextEditingController(text: cfg['max_staff']?.toString() ?? '');
    _isActive = o?['is_active'] ?? true;

    _brandNameCtrl = TextEditingController(text: branding['brand_name']?.toString() ?? 'Mi Plataforma');
    _brandSubCtrl = TextEditingController(text: branding['brand_subtitle']?.toString() ?? 'Gestión comercial');
    _logoUrlCtrl = TextEditingController(text: branding['logo_url']?.toString() ?? '');
    _itemSingCtrl = TextEditingController(text: branding['item_label_singular']?.toString() ?? 'Producto');
    _itemPlurCtrl = TextEditingController(text: branding['item_label_plural']?.toString() ?? 'Productos');
    _bizSingCtrl = TextEditingController(text: branding['business_label_singular']?.toString() ?? 'Negocio');
    _bizPlurCtrl = TextEditingController(text: branding['business_label_plural']?.toString() ?? 'Negocios');
    _primaryColor = branding['primary_color']?.toString() ?? '#0F4C81';
    _accentColor = branding['accent_color']?.toString() ?? '#D97706';
    _industryType = branding['industry_type']?.toString() ?? 'GENERAL';
    _contrastLevel = branding['contrast_level']?.toString() ?? 'standard';
    _fontScale = branding['font_scale']?.toString() ?? 'md';
    _borderRadius = branding['border_radius']?.toString() ?? 'md';
    _themeMode = branding['theme_mode']?.toString() ?? 'system';

    final aiSub = Map<String, dynamic>.from((cfg['ai_subscription'] as Map?) ?? {});
    _aiSubStatus = aiSub['status']?.toString() ?? 'inactive';
    _aiLimitCtrl = TextEditingController(text: (aiSub['monthly_limit'] ?? 500).toString());

    // Inicializar módulos
    final schemaMods = (widget.schema['modules'] as List?)?.cast<Map<String, dynamic>>() ?? [];
    final rawMods = (cfg['enabled_modules'] as Map?) ?? {};
    for (final m in schemaMods) {
      final k = m['key'].toString();
      _enabledModules[k] = rawMods.containsKey(k) ? rawMods[k] == true : (m['default'] == true);
    }

    // Inicializar permisos
    final schemaPerms = (widget.schema['permissions'] as List?)?.cast<Map<String, dynamic>>() ?? [];
    final rawPerms = (cfg['permissions_matrix'] as Map?) ?? {};
    for (final res in schemaPerms) {
      final resKey = res['resource'].toString();
      final actions = (res['actions'] as List).cast<Map<String, dynamic>>();
      final resRaw = (rawPerms[resKey] as Map?) ?? {};
      _permissionsMatrix[resKey] = {
        for (final act in actions)
          act['key'].toString(): resRaw.containsKey(act['key']) ? resRaw[act['key']] == true : true,
      };
    }
  }

  @override
  void dispose() {
    _tabs.dispose();
    _firstNameCtrl.dispose();
    _lastNameCtrl.dispose();
    _emailCtrl.dispose();
    _phoneCtrl.dispose();
    _passwordCtrl.dispose();
    _initBizCtrl.dispose();
    _maxBizCtrl.dispose();
    _maxStaffCtrl.dispose();
    _brandNameCtrl.dispose();
    _brandSubCtrl.dispose();
    _logoUrlCtrl.dispose();
    _itemSingCtrl.dispose();
    _itemPlurCtrl.dispose();
    _bizSingCtrl.dispose();
    _bizPlurCtrl.dispose();
    _aiLimitCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (_firstNameCtrl.text.trim().isEmpty ||
        _lastNameCtrl.text.trim().isEmpty ||
        _emailCtrl.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(trRaw('Completa nombre, apellido y correo en la pestaña Cuenta'))),
      );
      _tabs.animateTo(0);
      return;
    }
    if (!_isEdit && _passwordCtrl.text.trim().isNotEmpty && _passwordCtrl.text.trim().length < 6) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(trRaw('Si escribes una contraseña manual, debe tener al menos 6 caracteres'))),
      );
      _tabs.animateTo(0);
      return;
    }

    setState(() => _saving = true);
    try {
      final brandingPayload = {
        'brand_name': _brandNameCtrl.text.trim().isEmpty ? '360PARTES' : _brandNameCtrl.text.trim(),
        'brand_subtitle': _brandSubCtrl.text.trim().isEmpty ? 'Gestión comercial' : _brandSubCtrl.text.trim(),
        'logo_url': _logoUrlCtrl.text.trim().isEmpty ? null : _logoUrlCtrl.text.trim(),
        'primary_color': _primaryColor,
        'accent_color': _accentColor,
        'contrast_level': _contrastLevel,
        'font_scale': _fontScale,
        'border_radius': _borderRadius,
        'theme_mode': _themeMode,
        'industry_type': _industryType,
        'item_label_singular': _itemSingCtrl.text.trim().isEmpty ? 'Producto' : _itemSingCtrl.text.trim(),
        'item_label_plural': _itemPlurCtrl.text.trim().isEmpty ? 'Productos' : _itemPlurCtrl.text.trim(),
        'business_label_singular': _bizSingCtrl.text.trim().isEmpty ? 'Negocio' : _bizSingCtrl.text.trim(),
        'business_label_plural': _bizPlurCtrl.text.trim().isEmpty ? 'Negocios' : _bizPlurCtrl.text.trim(),
      };

      final aiSubPayload = <String, dynamic>{
        'status': _aiSubStatus,
        'monthly_message_limit': int.tryParse(_aiLimitCtrl.text.trim()),
      };
      if (_aiMonthsToAdd > 0) {
        aiSubPayload['months_to_add'] = _aiMonthsToAdd;
      }

      final maxBiz = int.tryParse(_maxBizCtrl.text.trim());
      final maxStaff = int.tryParse(_maxStaffCtrl.text.trim());

      if (_isEdit) {
        final payload = <String, dynamic>{
          'first_name': _firstNameCtrl.text.trim(),
          'last_name': _lastNameCtrl.text.trim(),
          'email': _emailCtrl.text.trim(),
          'phone': _phoneCtrl.text.trim().isEmpty ? null : _phoneCtrl.text.trim(),
          'is_active': _isActive,
          'branding': brandingPayload,
          'enabled_modules': _enabledModules,
          'permissions_matrix': _permissionsMatrix,
          'max_businesses': maxBiz,
          'max_staff': maxStaff,
          'ai_subscription': aiSubPayload,
        };
        if (_passwordCtrl.text.trim().isNotEmpty) {
          payload['new_password'] = _passwordCtrl.text.trim();
        }
        await apiClient.put('/superadmin/owners/${widget.owner!['id']}', data: payload);
      } else {
        final createPayload = <String, dynamic>{
          'first_name': _firstNameCtrl.text.trim(),
          'last_name': _lastNameCtrl.text.trim(),
          'email': _emailCtrl.text.trim(),
          'phone': _phoneCtrl.text.trim().isEmpty ? null : _phoneCtrl.text.trim(),
          'initial_business_name': _initBizCtrl.text.trim().isEmpty ? null : _initBizCtrl.text.trim(),
          'initial_business_currency': 'COP',
          'branding': brandingPayload,
          'enabled_modules': _enabledModules,
          'permissions_matrix': _permissionsMatrix,
          'ai_subscription': aiSubPayload,
          'max_businesses': maxBiz,
          'max_staff': maxStaff,
        };
        if (_passwordCtrl.text.trim().isNotEmpty) {
          createPayload['password'] = _passwordCtrl.text.trim();
        }
        final res = await apiClient.post('/superadmin/owners', data: createPayload);
        final tempPass = (res.data is Map ? res.data['temporary_password']?.toString() : null) ?? '360Partes.2026*';
        if (mounted) {
          await showDialog(
            context: context,
            builder: (dCtx) => AlertDialog(
              title: Row(
                children: [
                  Icon(PhosphorIconsRegular.shieldCheck, color: Color(0xFF10B981)),
                  SizedBox(width: 8),
                  Expanded(child: Text(trRaw('Dueño registrado'), style: TextStyle(fontSize: 17, fontWeight: FontWeight.w800))),
                ],
              ),
              content: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    trRaw('Se asignó la contraseña temporal genérica. Al iniciar sesión por primera vez, el sistema le pedirá cambiarla obligatoriamente:'),
                    style: TextStyle(fontSize: 13),
                  ),
                  const SizedBox(height: 12),
                  SelectableText('Correo: ${_emailCtrl.text.trim()}', style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                  const SizedBox(height: 4),
                  SelectableText('Clave temporal: $tempPass', style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 14, color: Color(0xFF0EA5E9))),
                ],
              ),
              actions: [
                TextButton.icon(
                  icon: const Icon(PhosphorIconsRegular.copy, size: 16),
                  label: Text(trRaw('Copiar')),
                  onPressed: () {
                    Clipboard.setData(ClipboardData(
                      text: trRaw('Acceso 360PARTES\nCorreo: ${_emailCtrl.text.trim()}\nContraseña temporal: $tempPass\n(Deberás cambiarla al primer ingreso)'),
                    ));
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(trRaw('Credenciales copiadas al portapapeles'))),
                    );
                  },
                ),
                FilledButton(
                  onPressed: () => Navigator.pop(dCtx),
                  child: Text(trRaw('Listo')),
                ),
              ],
            ),
          );
        }
      }

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(_isEdit ? 'Configuración guardada' : 'Dueño registrado')),
        );
        Navigator.pop(context, true);
      }
    } on DioException catch (e) {
      final msg = e.response?.data is Map ? e.response?.data['detail']?.toString() : e.message;
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(msg ?? 'Error al guardar'), backgroundColor: Colors.red),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final schemaMods = (widget.schema['modules'] as List?)?.cast<Map<String, dynamic>>() ?? [];
    final schemaPerms = (widget.schema['permissions'] as List?)?.cast<Map<String, dynamic>>() ?? [];
    final industries = (widget.schema['industries'] as List?)?.cast<Map<String, dynamic>>() ?? [];

    return Scaffold(
      appBar: AppBar(
        title: Text(_isEdit ? 'Configurar Dueño' : 'Registrar Nuevo Dueño'),
        bottom: TabBar(
          controller: _tabs,
          isScrollable: true,
          tabs: [
            Tab(text: trRaw('1. Cuenta')),
            Tab(text: trRaw('2. Visual')),
            Tab(text: trRaw('3. Módulos')),
            Tab(text: trRaw('4. Permisos')),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: AppButton(
            label: _isEdit ? 'Guardar Configuración' : 'Registrar Dueño',
            loading: _saving,
            icon: PhosphorIconsRegular.floppyDisk,
            onPressed: _save,
          ),
        ),
      ),
      body: TabBarView(
        controller: _tabs,
        children: [
          // TAB 1: CUENTA
          ListView(
            padding: const EdgeInsets.all(16),
            children: [
              AppField(label: trRaw('Nombre'), controller: _firstNameCtrl, required: true),
              const SizedBox(height: 12),
              AppField(label: trRaw('Apellido'), controller: _lastNameCtrl, required: true),
              const SizedBox(height: 12),
              AppField(label: trRaw('Correo electrónico'), controller: _emailCtrl, required: true, keyboardType: TextInputType.emailAddress),
              const SizedBox(height: 12),
              AppField(label: trRaw('Teléfono'), controller: _phoneCtrl, keyboardType: TextInputType.phone),
              const SizedBox(height: 12),
              AppField(
                label: _isEdit ? 'Nueva contraseña (opcional)' : 'Contraseña temporal (vacío = 360Partes.2026*)',
                hint: _isEdit ? 'Dejar vacío para no cambiar' : 'Automática: 360Partes.2026* (cambio obligatorio)',
                controller: _passwordCtrl,
                obscure: _obscure,
                required: false,
                suffix: IconButton(
                  icon: Icon(_obscure ? PhosphorIconsRegular.eye : PhosphorIconsRegular.eyeSlash, size: 20),
                  onPressed: () => setState(() => _obscure = !_obscure),
                ),
              ),
              if (!_isEdit) ...[
                const SizedBox(height: 12),
                AppField(label: trRaw('Primer negocio inicial (opcional)'), controller: _initBizCtrl),
              ],
              if (_isEdit) ...[
                const SizedBox(height: 8),
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text(trRaw('Cuenta activa'), style: TextStyle(fontWeight: FontWeight.w600)),
                  value: _isActive,
                  onChanged: (v) => setState(() => _isActive = v),
                ),
              ],
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: AppField(
                      label: trRaw('Máx. negocios'),
                      controller: _maxBizCtrl,
                      hint: 'Ilimitado',
                      keyboardType: TextInputType.number,
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: AppField(
                      label: trRaw('Máx. encargados'),
                      controller: _maxStaffCtrl,
                      hint: 'Ilimitado',
                      keyboardType: TextInputType.number,
                    ),
                  ),
                ],
              ),
            ],
          ),

          // TAB 2: PERSONALIZACION VISUAL
          ListView(
            padding: const EdgeInsets.all(16),
            children: [
              // Vista previa en vivo
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: _hexToColor(_primaryColor),
                  borderRadius: BorderRadius.circular(18),
                ),
                child: Row(
                  children: [
                    Container(
                      width: 44,
                      height: 44,
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.2),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        (_brandNameCtrl.text.isEmpty ? '360' : _brandNameCtrl.text)
                            .substring(0, _brandNameCtrl.text.length >= 2 ? 2 : 1)
                            .toUpperCase(),
                        style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _brandNameCtrl.text.isEmpty ? 'Mi Marca' : _brandNameCtrl.text,
                            style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 16),
                          ),
                          Text(
                            _brandSubCtrl.text,
                            style: TextStyle(color: Colors.white.withValues(alpha: 0.85), fontSize: 12),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              Text(trRaw('Plantilla de industria'), style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
              const SizedBox(height: 8),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: industries.map((ind) {
                  final sel = _industryType == ind['key'];
                  return ChoiceChip(
                    label: Text(trRaw(ind['label'].toString()), style: const TextStyle(fontSize: 12)),
                    selected: sel,
                    onSelected: (_) {
                      setState(() {
                        _industryType = ind['key'].toString();
                        _primaryColor = ind['primary_color'].toString();
                        _accentColor = ind['accent_color'].toString();
                        _itemSingCtrl.text = ind['item_label_singular'].toString();
                        _itemPlurCtrl.text = ind['item_label_plural'].toString();
                        _bizSingCtrl.text = ind['business_label_singular'].toString();
                        _bizPlurCtrl.text = ind['business_label_plural'].toString();
                        _enabledModules['spare_parts_fields'] = ind['spare_parts_fields'] == true;
                      });
                    },
                  );
                }).toList(),
              ),
              const SizedBox(height: 16),
              Text(trRaw('Color Principal'), style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
              const SizedBox(height: 8),
              Wrap(
                spacing: 10,
                runSpacing: 10,
                children: _brandPalette.map((hex) {
                  final sel = _primaryColor.toUpperCase() == hex.toUpperCase();
                  return GestureDetector(
                    onTap: () => setState(() => _primaryColor = hex),
                    child: Container(
                      width: 34,
                      height: 34,
                      decoration: BoxDecoration(
                        color: _hexToColor(hex),
                        borderRadius: BorderRadius.circular(10),
                        border: sel ? Border.all(color: Colors.black, width: 2.5) : null,
                      ),
                      child: sel ? const Icon(Icons.check, color: Colors.white, size: 18) : null,
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 16),
              AppField(
                label: trRaw('Nombre de la marca'),
                controller: _brandNameCtrl,
                onChanged: (_) => setState(() {}),
              ),
              const SizedBox(height: 12),
              AppField(
                label: trRaw('Subtítulo'),
                controller: _brandSubCtrl,
                onChanged: (_) => setState(() {}),
              ),
              const SizedBox(height: 12),
              AppField(
                label: trRaw('URL de logo (opcional)'),
                controller: _logoUrlCtrl,
                onChanged: (_) => setState(() {}),
              ),
              if (_logoUrlCtrl.text.trim().isNotEmpty) ...[
                const SizedBox(height: 6),
                Align(
                  alignment: Alignment.centerLeft,
                  child: TextButton.icon(
                    onPressed: () => setState(() => _logoUrlCtrl.clear()),
                    icon: const Icon(Icons.delete_outline, size: 16, color: Colors.redAccent),
                    label: Text(trRaw('Eliminar foto'), style: TextStyle(color: Colors.redAccent, fontSize: 12)),
                  ),
                ),
              ],
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(child: AppField(label: trRaw('Ítem (sing.)'), controller: _itemSingCtrl)),
                  const SizedBox(width: 10),
                  Expanded(child: AppField(label: trRaw('Ítems (plur.)'), controller: _itemPlurCtrl)),
                ],
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(child: AppField(label: trRaw('Negocio (sing.)'), controller: _bizSingCtrl)),
                  const SizedBox(width: 10),
                  Expanded(child: AppField(label: trRaw('Negocios (plur.)'), controller: _bizPlurCtrl)),
                ],
              ),
              const SizedBox(height: 14),
              Text(trRaw('Tamaño de letra'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
              const SizedBox(height: 6),
              SegmentedButton<String>(
                segments: const [
                  ButtonSegment(value: 'sm', label: Text('S')),
                  ButtonSegment(value: 'md', label: Text('M')),
                  ButtonSegment(value: 'lg', label: Text('L')),
                  ButtonSegment(value: 'xl', label: Text('XL')),
                ],
                selected: {_fontScale},
                onSelectionChanged: (s) => setState(() => _fontScale = s.first),
              ),
              const SizedBox(height: 12),
              Text(trRaw('Contraste'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 12.5)),
              const SizedBox(height: 6),
              SegmentedButton<String>(
                segments: [
                  ButtonSegment(value: 'soft', label: Text(trRaw('Suave'))),
                  ButtonSegment(value: 'standard', label: Text(trRaw('Normal'))),
                  ButtonSegment(value: 'high', label: Text(trRaw('Alto'))),
                ],
                selected: {_contrastLevel},
                onSelectionChanged: (s) => setState(() => _contrastLevel = s.first),
              ),
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      initialValue: _borderRadius,
                      decoration: InputDecoration(labelText: trRaw('Bordes')),
                      items: [
                        DropdownMenuItem(value: 'sharp', child: Text(trRaw('Rectos'))),
                        DropdownMenuItem(value: 'md', child: Text(trRaw('Precisión'))),
                        DropdownMenuItem(value: 'rounded', child: Text(trRaw('Suaves'))),
                      ],
                      onChanged: (v) {
                        if (v != null) setState(() => _borderRadius = v);
                      },
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: DropdownButtonFormField<String>(
                      initialValue: _themeMode,
                      decoration: InputDecoration(labelText: trRaw('Modo')),
                      items: [
                        DropdownMenuItem(value: 'system', child: Text(trRaw('Sistema'))),
                        DropdownMenuItem(value: 'light', child: Text(trRaw('Claro'))),
                        DropdownMenuItem(value: 'dark', child: Text(trRaw('Oscuro'))),
                      ],
                      onChanged: (v) {
                        if (v != null) setState(() => _themeMode = v);
                      },
                    ),
                  ),
                ],
              ),
            ],
          ),

          // TAB 3: MATRIZ DE MODULOS
          ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Card(
                margin: const EdgeInsets.only(bottom: 14),
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(trRaw('Suscripción Mensual — Copiloto IA'),
                          style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13.5)),
                      const SizedBox(height: 8),
                      DropdownButtonFormField<String>(
                        initialValue: _aiSubStatus,
                        decoration: InputDecoration(labelText: trRaw('Estado suscripción')),
                        items: [
                          DropdownMenuItem(value: 'inactive', child: Text(trRaw('Inactiva'))),
                          DropdownMenuItem(value: 'trial', child: Text(trRaw('Prueba (Trial)'))),
                          DropdownMenuItem(value: 'active', child: Text(trRaw('Activa (Mensual)'))),
                          DropdownMenuItem(value: 'expired', child: Text(trRaw('Vencida'))),
                        ],
                        onChanged: (v) {
                          if (v != null) {
                            setState(() {
                              _aiSubStatus = v;
                              if (v == 'active' || v == 'trial') _enabledModules['ai_copilot'] = true;
                            });
                          }
                        },
                      ),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 6,
                        children: [1, 3, 12].map((m) {
                          return ChoiceChip(
                            label: Text(trRaw('+$m mes${m > 1 ? 'es' : ''}')),
                            selected: _aiMonthsToAdd == m,
                            onSelected: (_) => setState(() {
                              _aiMonthsToAdd = m;
                              _aiSubStatus = 'active';
                              _enabledModules['ai_copilot'] = true;
                            }),
                          );
                        }).toList(),
                      ),
                      const SizedBox(height: 10),
                      AppField(
                        label: trRaw('Límite mensual de consultas IA'),
                        controller: _aiLimitCtrl,
                        keyboardType: TextInputType.number,
                      ),
                    ],
                  ),
                ),
              ),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  ActionChip(
                    label: Text(trRaw('Activar todos')),
                    onPressed: () => setState(() {
                      for (final k in _enabledModules.keys) {
                        _enabledModules[k] = true;
                      }
                    }),
                  ),
                  ActionChip(
                    label: Text(trRaw('Básico (POS + Inv.)')),
                    onPressed: () => setState(() {
                      const basic = {'dashboard', 'pos', 'inventory', 'categories', 'brands', 'availability', 'customers'};
                      for (final k in _enabledModules.keys) {
                        _enabledModules[k] = basic.contains(k);
                      }
                    }),
                  ),
                  ActionChip(
                    label: Text(trRaw('Solo Catálogo')),
                    onPressed: () => setState(() {
                      const cat = {'inventory', 'categories', 'brands', 'availability', 'staff'};
                      for (final k in _enabledModules.keys) {
                        _enabledModules[k] = cat.contains(k);
                      }
                    }),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ...schemaMods.map((m) {
                final k = m['key'].toString();
                final enabled = _enabledModules[k] ?? true;
                return SwitchListTile(
                  title: Text(trRaw(m['label'].toString()), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                  subtitle: Text('${trRaw(m['category']?.toString() ?? '')} · ${trRaw(m['description']?.toString() ?? '')}', style: const TextStyle(fontSize: 12)),
                  value: enabled,
                  onChanged: (v) => setState(() => _enabledModules[k] = v),
                );
              }),
            ],
          ),

          // TAB 4: MATRIZ DE PERMISOS GRANULAR
          ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Wrap(
                spacing: 8,
                children: [
                  ActionChip(
                    label: Text(trRaw('Permitir todo')),
                    onPressed: () => setState(() {
                      for (final row in _permissionsMatrix.values) {
                        for (final a in row.keys) {
                          row[a] = true;
                        }
                      }
                    }),
                  ),
                  ActionChip(
                    label: Text(trRaw('Solo lectura')),
                    onPressed: () => setState(() {
                      for (final row in _permissionsMatrix.values) {
                        for (final a in row.keys) {
                          row[a] = a == 'view' || a == 'view_dashboard' || a == 'view_consolidated';
                        }
                      }
                    }),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ...schemaPerms.map((res) {
                final resKey = res['resource'].toString();
                final actions = (res['actions'] as List).cast<Map<String, dynamic>>();
                final rowMap = _permissionsMatrix[resKey] ?? {};
                final allOn = actions.every((a) => rowMap[a['key'].toString()] == true);
                return Card(
                  margin: const EdgeInsets.only(bottom: 10),
                  child: Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text(trRaw(res['label'].toString()), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                            TextButton(
                              onPressed: () => setState(() {
                                for (final a in actions) {
                                  _permissionsMatrix[resKey]![a['key'].toString()] = !allOn;
                                }
                              }),
                              child: Text(allOn ? 'Quitar' : 'Todos', style: const TextStyle(fontSize: 12)),
                            ),
                          ],
                        ),
                        Wrap(
                          spacing: 6,
                          runSpacing: 6,
                          children: actions.map((a) {
                            final actKey = a['key'].toString();
                            final checked = rowMap[actKey] == true;
                            return FilterChip(
                              label: Text(trRaw(a['label'].toString()), style: const TextStyle(fontSize: 12)),
                              selected: checked,
                              onSelected: (v) => setState(() => _permissionsMatrix[resKey]![actKey] = v),
                            );
                          }).toList(),
                        ),
                      ],
                    ),
                  ),
                );
              }),
            ],
          ),
        ],
      ),
    );
  }
}
