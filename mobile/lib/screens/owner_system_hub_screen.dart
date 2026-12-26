import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:dio/dio.dart';

import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../widgets/form_widgets.dart';
import '../l10n/app_tr.dart';

Color _parseColor(String? hex, Color fallback) {
  if (hex == null || hex.trim().isEmpty) return fallback;
  final clean = hex.trim().replaceFirst('#', '');
  final full = clean.length == 6 ? 'FF$clean' : clean;
  final v = int.tryParse(full, radix: 16);
  return v != null ? Color(v) : fallback;
}

class OwnerSystemHubScreen extends ConsumerStatefulWidget {
  const OwnerSystemHubScreen({super.key});

  @override
  ConsumerState<OwnerSystemHubScreen> createState() => _OwnerSystemHubScreenState();
}

class _OwnerSystemHubScreenState extends ConsumerState<OwnerSystemHubScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabCtrl;
  bool _loading = true;
  bool _saving = false;
  Map<String, dynamic>? _data;

  // Campos editables de branding
  final _brandNameCtrl = TextEditingController();
  final _brandSubCtrl = TextEditingController();
  final _logoUrlCtrl = TextEditingController();
  final _itemSingCtrl = TextEditingController();
  final _itemPlurCtrl = TextEditingController();
  final _bizSingCtrl = TextEditingController();
  final _bizPlurCtrl = TextEditingController();

  String _primaryColor = '#0F4C81';
  String _accentColor = '#D97706';
  String _bgColor = '#F4F5F7';
  String _surfaceColor = '#FFFFFF';
  String _sidebarColor = '#111827';
  String _textColor = '#0F172A';
  String _darkBgColor = '#0B0F17';
  String _darkSurfaceColor = '#131A26';
  String _darkTextColor = '#F1F5F9';
  String _contrastLevel = 'standard';
  String _fontScale = 'md';
  String _borderRadius = 'md';
  String _themeMode = 'system';

  @override
  void initState() {
    super.initState();
    _tabCtrl = TabController(length: 4, vsync: this);
    _load();
  }

  @override
  void dispose() {
    _tabCtrl.dispose();
    _brandNameCtrl.dispose();
    _brandSubCtrl.dispose();
    _logoUrlCtrl.dispose();
    _itemSingCtrl.dispose();
    _itemPlurCtrl.dispose();
    _bizSingCtrl.dispose();
    _bizPlurCtrl.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final res = await apiClient.get('/auth/my-system');
      final map = Map<String, dynamic>.from(res.data as Map);
      final b = Map<String, dynamic>.from((map['tenant_config']?['branding'] as Map?) ?? {});
      if (mounted) {
        setState(() {
          _data = map;
          _brandNameCtrl.text = b['brand_name']?.toString() ?? '360PARTES';
          _brandSubCtrl.text = b['brand_subtitle']?.toString() ?? 'Gestión comercial';
          _logoUrlCtrl.text = b['logo_url']?.toString() ?? '';
          _itemSingCtrl.text = b['item_label_singular']?.toString() ?? 'Producto';
          _itemPlurCtrl.text = b['item_label_plural']?.toString() ?? 'Productos';
          _bizSingCtrl.text = b['business_label_singular']?.toString() ?? 'Negocio';
          _bizPlurCtrl.text = b['business_label_plural']?.toString() ?? 'Negocios';
          _primaryColor = b['primary_color']?.toString() ?? '#0F4C81';
          _accentColor = b['accent_color']?.toString() ?? '#D97706';
          _bgColor = b['background_color']?.toString() ?? '#F4F5F7';
          _surfaceColor = b['surface_color']?.toString() ?? '#FFFFFF';
          _sidebarColor = b['sidebar_color']?.toString() ?? '#111827';
          _textColor = b['text_color']?.toString() ?? '#0F172A';
          _darkBgColor = b['dark_background_color']?.toString() ?? '#0B0F17';
          _darkSurfaceColor = b['dark_surface_color']?.toString() ?? '#131A26';
          _darkTextColor = b['dark_text_color']?.toString() ?? '#F1F5F9';
          _contrastLevel = b['contrast_level']?.toString() ?? 'standard';
          _fontScale = b['font_scale']?.toString() ?? 'md';
          _borderRadius = b['border_radius']?.toString() ?? 'md';
          _themeMode = b['theme_mode']?.toString() ?? 'system';
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error al cargar información: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _saveBranding() async {
    setState(() => _saving = true);
    try {
      await apiClient.put('/auth/my-branding', data: {
        'brand_name': _brandNameCtrl.text.trim(),
        'brand_subtitle': _brandSubCtrl.text.trim(),
        'logo_url': _logoUrlCtrl.text.trim(),
        'item_label_singular': _itemSingCtrl.text.trim(),
        'item_label_plural': _itemPlurCtrl.text.trim(),
        'business_label_singular': _bizSingCtrl.text.trim(),
        'business_label_plural': _bizPlurCtrl.text.trim(),
        'primary_color': _primaryColor,
        'accent_color': _accentColor,
        'background_color': _bgColor,
        'surface_color': _surfaceColor,
        'sidebar_color': _sidebarColor,
        'text_color': _textColor,
        'dark_background_color': _darkBgColor,
        'dark_surface_color': _darkSurfaceColor,
        'dark_text_color': _darkTextColor,
        'contrast_level': _contrastLevel,
        'font_scale': _fontScale,
        'border_radius': _borderRadius,
        'theme_mode': _themeMode,
      });
      await ref.read(authProvider.notifier).refreshProfile();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Apariencia guardada y aplicada')), backgroundColor: Color(0xFF047857)),
        );
      }
    } on DioException catch (e) {
      final msg = e.response?.data is Map ? e.response?.data['detail']?.toString() : e.message;
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(msg ?? 'Error al guardar'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  void _applyPreset(Map<String, dynamic> p) {
    setState(() {
      _primaryColor = p['primary_color']?.toString() ?? _primaryColor;
      _accentColor = p['accent_color']?.toString() ?? _accentColor;
      _bgColor = p['background_color']?.toString() ?? _bgColor;
      _surfaceColor = p['surface_color']?.toString() ?? _surfaceColor;
      _sidebarColor = p['sidebar_color']?.toString() ?? _sidebarColor;
      _textColor = p['text_color']?.toString() ?? _textColor;
      _darkBgColor = p['dark_background_color']?.toString() ?? _darkBgColor;
      _darkSurfaceColor = p['dark_surface_color']?.toString() ?? _darkSurfaceColor;
      _darkTextColor = p['dark_text_color']?.toString() ?? _darkTextColor;
    });
  }

  @override
  Widget build(BuildContext context) {
    final user = (_data?['user'] as Map?) ?? {};
    final usage = (_data?['usage'] as Map?) ?? {};
    final tcfg = (_data?['tenant_config'] as Map?) ?? {};
    final catalogs = (_data?['catalogs'] as Map?) ?? {};
    final mods = (tcfg['enabled_modules'] as Map?) ?? {};
    final perms = (tcfg['permissions_matrix'] as Map?) ?? {};
    final aiSub = (tcfg['ai_subscription'] as Map?) ?? {};
    final canCustomize = user['can_customize_branding'] == true;

    return Scaffold(
      appBar: AppBar(
        title: Text(trRaw('Mi Sistema y Apariencia')),
        bottom: TabBar(
          controller: _tabCtrl,
          isScrollable: true,
          tabAlignment: TabAlignment.start,
          tabs: [
            Tab(text: trRaw('Resumen')),
            Tab(text: trRaw('Módulos')),
            Tab(text: trRaw('Permisos')),
            Tab(text: trRaw('Apariencia')),
          ],
        ),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabCtrl,
              children: [
                // TAB 1: RESUMEN
                RefreshIndicator(
                  onRefresh: _load,
                  child: ListView(
                    padding: const EdgeInsets.all(16),
                    children: [
                      GridView.count(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        crossAxisCount: 2,
                        crossAxisSpacing: 10,
                        mainAxisSpacing: 10,
                        childAspectRatio: 1.55,
                        children: [
                          _statCard(
                            'Negocios',
                            '${usage['businesses_count'] ?? 0} / ${usage['max_businesses'] ?? '∞'}',
                            PhosphorIconsRegular.storefront,
                          ),
                          _statCard(
                            'Encargados',
                            '${usage['staff_count'] ?? 0} / ${usage['max_staff'] ?? '∞'}',
                            PhosphorIconsRegular.users,
                          ),
                          _statCard(
                            'Copiloto IA',
                            (aiSub['is_active'] == true && mods['ai_copilot'] == true)
                                ? 'ACTIVO'
                                : (aiSub['status'] ?? 'INACTIVO').toString().toUpperCase(),
                            PhosphorIconsRegular.sparkle,
                          ),
                          _statCard(
                            'Consultas IA',
                            aiSub['monthly_limit'] != null
                                ? '${aiSub['used_this_month'] ?? 0}/${aiSub['monthly_limit']}'
                                : '${aiSub['used_this_month'] ?? 0}',
                            PhosphorIconsRegular.chatCircleDots,
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Card(
                        child: Padding(
                          padding: const EdgeInsets.all(16),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(trRaw('Datos de la cuenta'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15)),
                              const SizedBox(height: 10),
                              _kvRow('Titular', '${user['first_name'] ?? ''} ${user['last_name'] ?? ''}'),
                              _kvRow('Correo', user['email']?.toString() ?? ''),
                              _kvRow('Marca', _brandNameCtrl.text),
                              _kvRow('Contraste', _contrastLevel.toUpperCase()),
                              _kvRow('Tamaño letra', _fontScale.toUpperCase()),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),

                // TAB 2: MÓDULOS
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: ((catalogs['modules'] as List?) ?? const []).map((m) {
                    final key = m['key']?.toString() ?? '';
                    final enabled = key == 'ai_copilot'
                        ? (mods[key] == true && aiSub['is_active'] == true)
                        : (mods[key] == true);
                    return Card(
                      margin: const EdgeInsets.only(bottom: 8),
                      child: ListTile(
                        leading: Icon(
                          enabled ? PhosphorIconsRegular.checkCircle : PhosphorIconsRegular.lockSimple,
                          color: enabled ? const Color(0xFF047857) : Colors.grey,
                        ),
                        title: Text(trRaw(m['label']?.toString() ?? ''), style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                        subtitle: Text(trRaw(m['description']?.toString() ?? ''), style: const TextStyle(fontSize: 12)),
                        trailing: Text(
                          enabled ? 'ACTIVO' : 'BLOQUEADO',
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w700,
                            color: enabled ? const Color(0xFF047857) : Colors.grey,
                          ),
                        ),
                      ),
                    );
                  }).toList(),
                ),

                // TAB 3: PERMISOS
                ListView(
                  padding: const EdgeInsets.all(16),
                  children: ((catalogs['permissions'] as List?) ?? const []).map((res) {
                    final rk = res['resource']?.toString() ?? '';
                    final actions = (res['actions'] as List?) ?? const [];
                    final rMap = (perms[rk] as Map?) ?? {};
                    return Card(
                      margin: const EdgeInsets.only(bottom: 10),
                      child: Padding(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(trRaw(res['label']?.toString() ?? ''), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 6,
                              runSpacing: 6,
                              children: actions.map((a) {
                                final ok = rMap[a['key']] == true;
                                return Chip(
                                  visualDensity: VisualDensity.compact,
                                  avatar: Icon(
                                    ok ? PhosphorIconsRegular.check : PhosphorIconsRegular.lockSimple,
                                    size: 14,
                                    color: ok ? const Color(0xFF047857) : Colors.grey,
                                  ),
                                  label: Text(
                                    trRaw(a['label']?.toString() ?? ''),
                                    style: TextStyle(
                                      fontSize: 11.5,
                                      decoration: ok ? null : TextDecoration.lineThrough,
                                      color: ok ? null : Colors.grey,
                                    ),
                                  ),
                                );
                              }).toList(),
                            ),
                          ],
                        ),
                      ),
                    );
                  }).toList(),
                ),

                // TAB 4: APARIENCIA PROFUNDA
                !canCustomize
                    ? Center(
                        child: Padding(
                          padding: EdgeInsets.all(24),
                          child: Text(trRaw('Solo el propietario de la cuenta puede modificar la apariencia global.')),
                        ),
                      )
                    : ListView(
                        padding: const EdgeInsets.fromLTRB(16, 16, 16, 100),
                        children: [
                          Text(trRaw('Paletas completas predefinidas'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                          const SizedBox(height: 8),
                          Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: ((catalogs['theme_presets'] as List?) ?? const []).map((p) {
                              final preset = Map<String, dynamic>.from(p as Map);
                              return ActionChip(
                                avatar: CircleAvatar(
                                  backgroundColor: _parseColor(preset['primary_color']?.toString(), const Color(0xFF0F4C81)),
                                  radius: 8,
                                ),
                                label: Text(trRaw(preset['label']?.toString() ?? ''), style: const TextStyle(fontSize: 12)),
                                onPressed: () => _applyPreset(preset),
                              );
                            }).toList(),
                          ),
                          const SizedBox(height: 18),
                          AppField(label: trRaw('Nombre comercial'), controller: _brandNameCtrl),
                          const SizedBox(height: 12),
                          AppField(label: trRaw('Subtítulo'), controller: _brandSubCtrl),
                          const SizedBox(height: 12),
                          AppField(label: trRaw('URL del Logo (opcional)'), controller: _logoUrlCtrl),
                          if (_logoUrlCtrl.text.trim().isNotEmpty) ...[
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(8),
                                  child: Image.network(
                                    _logoUrlCtrl.text.trim(),
                                    width: 44,
                                    height: 44,
                                    fit: BoxFit.cover,
                                    errorBuilder: (_, _, _) => const Icon(Icons.image_not_supported_outlined, size: 28),
                                  ),
                                ),
                                const SizedBox(width: 10),
                                TextButton.icon(
                                  onPressed: () {
                                    setState(() => _logoUrlCtrl.clear());
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text(trRaw('Logo retirado. Guarda para aplicar cambios.'))),
                                    );
                                  },
                                  icon: const Icon(Icons.delete_outline, size: 16, color: Colors.redAccent),
                                  label: Text(trRaw('Eliminar foto'), style: TextStyle(color: Colors.redAccent, fontSize: 12)),
                                ),
                              ],
                            ),
                          ],
                          const SizedBox(height: 16),
                          Text(trRaw('Tamaño de letra'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          const SizedBox(height: 6),
                          SegmentedButton<String>(
                            segments: [
                              ButtonSegment(value: 'sm', label: Text(trRaw('Compacto'))),
                              ButtonSegment(value: 'md', label: Text(trRaw('Normal'))),
                              ButtonSegment(value: 'lg', label: Text(trRaw('Grande'))),
                              ButtonSegment(value: 'xl', label: Text(trRaw('Extra'))),
                            ],
                            selected: {_fontScale},
                            onSelectionChanged: (s) => setState(() => _fontScale = s.first),
                          ),
                          const SizedBox(height: 16),
                          Text(trRaw('Contraste de la aplicación'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          const SizedBox(height: 6),
                          SegmentedButton<String>(
                            segments: [
                              ButtonSegment(value: 'soft', label: Text(trRaw('Suave'))),
                              ButtonSegment(value: 'standard', label: Text(trRaw('Estándar'))),
                              ButtonSegment(value: 'high', label: Text(trRaw('Alto'))),
                            ],
                            selected: {_contrastLevel},
                            onSelectionChanged: (s) => setState(() => _contrastLevel = s.first),
                          ),
                          const SizedBox(height: 16),
                          Text(trRaw('Geometría de bordes'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          const SizedBox(height: 6),
                          SegmentedButton<String>(
                            segments: [
                              ButtonSegment(value: 'sharp', label: Text(trRaw('Rectos'))),
                              ButtonSegment(value: 'md', label: Text(trRaw('Precisión'))),
                              ButtonSegment(value: 'rounded', label: Text(trRaw('Suaves'))),
                            ],
                            selected: {_borderRadius},
                            onSelectionChanged: (s) => setState(() => _borderRadius = s.first),
                          ),
                          const SizedBox(height: 16),
                          Text(trRaw('Modo de color'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          const SizedBox(height: 6),
                          SegmentedButton<String>(
                            segments: [
                              ButtonSegment(value: 'system', label: Text(trRaw('Sistema'))),
                              ButtonSegment(value: 'light', label: Text(trRaw('Claro'))),
                              ButtonSegment(value: 'dark', label: Text(trRaw('Oscuro'))),
                            ],
                            selected: {_themeMode},
                            onSelectionChanged: (s) => setState(() => _themeMode = s.first),
                          ),
                          const SizedBox(height: 18),
                          Text(trRaw('Colores principales'), style: TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                          const SizedBox(height: 8),
                          Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: [
                              '#0F4C81', '#1D4ED8', '#047857', '#B45309', '#C2410C',
                              '#B91C1C', '#9D174D', '#0F766E', '#1E293B', '#334155',
                            ].map((hex) {
                              final selected = _primaryColor.toUpperCase() == hex;
                              return GestureDetector(
                                onTap: () => setState(() => _primaryColor = hex),
                                child: Container(
                                  width: 34,
                                  height: 34,
                                  decoration: BoxDecoration(
                                    color: _parseColor(hex, Colors.blue),
                                    borderRadius: BorderRadius.circular(8),
                                    border: Border.all(
                                      color: selected ? Colors.amber : Colors.transparent,
                                      width: 2.5,
                                    ),
                                  ),
                                ),
                              );
                            }).toList(),
                          ),
                          const SizedBox(height: 16),
                          Row(
                            children: [
                              Expanded(child: AppField(label: trRaw('Ítem (sing.)'), controller: _itemSingCtrl)),
                              const SizedBox(width: 10),
                              Expanded(child: AppField(label: trRaw('Ítems (plur.)'), controller: _itemPlurCtrl)),
                            ],
                          ),
                          const SizedBox(height: 10),
                          Row(
                            children: [
                              Expanded(child: AppField(label: trRaw('Negocio (sing.)'), controller: _bizSingCtrl)),
                              const SizedBox(width: 10),
                              Expanded(child: AppField(label: trRaw('Negocios (plur.)'), controller: _bizPlurCtrl)),
                            ],
                          ),
                          const SizedBox(height: 22),
                          AppButton(
                            label: trRaw('Guardar y aplicar apariencia'),
                            loading: _saving,
                            onPressed: _saveBranding,
                          ),
                        ],
                      ),
              ],
            ),
    );
  }

  Widget _statCard(String title, String value, IconData icon) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(title, style: const TextStyle(fontSize: 11.5, color: Colors.grey, fontWeight: FontWeight.w600)),
                Icon(icon, size: 17),
              ],
            ),
            Text(value, style: const TextStyle(fontSize: 19, fontWeight: FontWeight.w700)),
          ],
        ),
      ),
    );
  }

  Widget _kvRow(String k, String v) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(k, style: const TextStyle(fontSize: 13, color: Colors.grey)),
          Flexible(child: Text(v, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600), overflow: TextOverflow.ellipsis)),
        ],
      ),
    );
  }
}
