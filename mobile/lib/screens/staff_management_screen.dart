import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:dio/dio.dart';

import '../api/api_client.dart';
import '../widgets/form_widgets.dart';
import '../l10n/app_tr.dart';

class StaffManagementScreen extends ConsumerStatefulWidget {
  const StaffManagementScreen({super.key});

  @override
  ConsumerState<StaffManagementScreen> createState() => _StaffManagementScreenState();
}

class _StaffManagementScreenState extends ConsumerState<StaffManagementScreen> {
  List<Map<String, dynamic>> _staff = [];
  List<Map<String, dynamic>> _ownerBusinesses = [];
  List<Map<String, dynamic>> _delegableModules = [];
  List<Map<String, dynamic>> _delegablePermissions = [];
  List<Map<String, dynamic>> _presets = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchAll();
  }

  Future<void> _fetchAll() async {
    setState(() => _isLoading = true);
    try {
      final results = await Future.wait([
        apiClient.get('/staff/'),
        apiClient.get('/businesses/'),
        apiClient.get('/staff/schema'),
      ]);
      final staffData = (results[0].data as List).cast<Map<String, dynamic>>();
      final bizData = (results[1].data as List)
          .where((item) => item['role'] == 'OWNER' || item['role'] == 'SUPERADMIN')
          .map<Map<String, dynamic>>((item) => Map<String, dynamic>.from(item['business'] as Map))
          .toList()
        ..sort((a, b) => (a['name'] ?? '').toString().toLowerCase().compareTo((b['name'] ?? '').toString().toLowerCase()));
      final schema = Map<String, dynamic>.from(results[2].data as Map);

      if (mounted) {
        setState(() {
          _staff = staffData;
          _ownerBusinesses = bizData;
          _delegableModules = ((schema['modules'] as List?) ?? []).cast<Map<String, dynamic>>();
          _delegablePermissions = ((schema['permissions'] as List?) ?? []).cast<Map<String, dynamic>>();
          _presets = ((schema['presets'] as List?) ?? []).cast<Map<String, dynamic>>();
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(trRaw('Error al cargar encargados: $e')), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  Map<String, bool> _buildModulesMap(Map? raw) {
    final map = <String, bool>{};
    for (final m in _delegableModules) {
      final k = m['key'].toString();
      map[k] = raw != null ? raw[k] == true : (k == 'availability');
    }
    return map;
  }

  Map<String, Map<String, bool>> _buildPermsMap(Map? raw) {
    final map = <String, Map<String, bool>>{};
    for (final r in _delegablePermissions) {
      final rk = r['resource'].toString();
      map[rk] = {};
      final actions = (r['actions'] as List?) ?? const [];
      for (final a in actions) {
        final ak = a['key'].toString();
        map[rk]![ak] = raw != null && raw[rk] is Map ? (raw[rk][ak] == true) : false;
      }
    }
    return map;
  }

  void _showStaffForm({Map<String, dynamic>? member}) {
    final isEdit = member != null;
    final firstNameCtrl = TextEditingController(text: member?['first_name']?.toString() ?? '');
    final lastNameCtrl = TextEditingController(text: member?['last_name']?.toString() ?? '');
    final emailCtrl = TextEditingController(text: member?['email']?.toString() ?? '');
    final phoneCtrl = TextEditingController(text: member?['phone']?.toString() ?? '');
    final passwordCtrl = TextEditingController();

    bool isActive = member?['is_active'] ?? true;
    bool allBusinesses = member?['has_all_businesses'] ?? true;
    final selectedBizIds = <String>{
      ...((member?['business_ids'] as List?)?.map((e) => e.toString()) ??
          _ownerBusinesses.map((b) => b['id'].toString())),
    };
    Map<String, bool> enabledMods = _buildModulesMap(member?['enabled_modules'] as Map?);
    Map<String, Map<String, bool>> permsMatrix = _buildPermsMap(member?['permissions_matrix'] as Map?);

    int subTab = 0; // 0: Datos, 1: Módulos, 2: Permisos
    bool obscure = true;
    bool isSaving = false;

    showFormSheet(
      context: context,
      title: isEdit ? 'Configurar Encargado' : 'Nuevo Encargado',
      subtitle: trRaw('Parametriza negocios, módulos habilitados y permisos por acción'),
      builder: (ctx, setModalState) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            SegmentedButton<int>(
              segments: [
                ButtonSegment(value: 0, label: Text(trRaw('Cuenta'))),
                ButtonSegment(value: 1, label: Text(trRaw('Módulos'))),
                ButtonSegment(value: 2, label: Text(trRaw('Permisos'))),
              ],
              selected: {subTab},
              onSelectionChanged: (s) => setModalState(() => subTab = s.first),
            ),
            const SizedBox(height: 14),
            if (subTab != 0 && _presets.isNotEmpty) ...[
              Text(trRaw('Perfiles rápidos (1 toque)'), style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: Colors.grey)),
              const SizedBox(height: 6),
              Wrap(
                spacing: 6,
                runSpacing: 6,
                children: _presets.map((pr) {
                  return ActionChip(
                    label: Text(trRaw(pr['label']?.toString() ?? ''), style: const TextStyle(fontSize: 11.5)),
                    onPressed: () {
                      setModalState(() {
                        enabledMods = _buildModulesMap(pr['enabled_modules'] as Map?);
                        permsMatrix = _buildPermsMap(pr['permissions_matrix'] as Map?);
                      });
                    },
                  );
                }).toList(),
              ),
              const SizedBox(height: 12),
            ],

            if (subTab == 0) ...[
              AppField(label: trRaw('Nombre'), controller: firstNameCtrl, required: true),
              const SizedBox(height: 10),
              AppField(label: trRaw('Apellido'), controller: lastNameCtrl, required: true),
              const SizedBox(height: 10),
              AppField(
                label: trRaw('Correo electrónico'),
                controller: emailCtrl,
                required: true,
                keyboardType: TextInputType.emailAddress,
              ),
              const SizedBox(height: 10),
              AppField(label: trRaw('Teléfono (Opcional)'), controller: phoneCtrl, keyboardType: TextInputType.phone),
              const SizedBox(height: 10),
              AppField(
                label: isEdit ? 'Nueva contraseña (Opcional)' : 'Contraseña',
                controller: passwordCtrl,
                obscure: obscure,
                required: !isEdit,
                suffix: IconButton(
                  icon: Icon(obscure ? PhosphorIconsRegular.eye : PhosphorIconsRegular.eyeSlash, size: 20),
                  onPressed: () => setModalState(() => obscure = !obscure),
                ),
              ),
              if (isEdit)
                SwitchListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text(trRaw('Cuenta activa'), style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                  value: isActive,
                  onChanged: (v) => setModalState(() => isActive = v),
                ),
              CheckboxListTile(
                contentPadding: EdgeInsets.zero,
                controlAffinity: ListTileControlAffinity.leading,
                title: Text(trRaw('Acceso a todos mis negocios (${_ownerBusinesses.length})'),
                    style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                value: allBusinesses,
                onChanged: (v) {
                  setModalState(() {
                    allBusinesses = v ?? true;
                    if (allBusinesses) {
                      selectedBizIds
                        ..clear()
                        ..addAll(_ownerBusinesses.map((b) => b['id'].toString()));
                    }
                  });
                },
              ),
              if (!allBusinesses)
                Container(
                  constraints: const BoxConstraints(maxHeight: 160),
                  decoration: BoxDecoration(
                    border: Border.all(color: Colors.grey.withValues(alpha: 0.25)),
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: ListView(
                    shrinkWrap: true,
                    padding: EdgeInsets.zero,
                    children: _ownerBusinesses.map((b) {
                      final bid = b['id'].toString();
                      return CheckboxListTile(
                        dense: true,
                        controlAffinity: ListTileControlAffinity.leading,
                        title: Text(b['name']?.toString() ?? '', style: const TextStyle(fontSize: 13)),
                        value: selectedBizIds.contains(bid),
                        onChanged: (val) {
                          setModalState(() {
                            if (val == true) {
                              selectedBizIds.add(bid);
                            } else {
                              selectedBizIds.remove(bid);
                            }
                            allBusinesses = selectedBizIds.length == _ownerBusinesses.length;
                          });
                        },
                      );
                    }).toList(),
                  ),
                ),
            ],

            if (subTab == 1)
              ..._delegableModules.map((m) {
                final k = m['key'].toString();
                return SwitchListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  title: Text(trRaw(m['label']?.toString() ?? ''), style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w600)),
                  subtitle: Text(trRaw(m['description']?.toString() ?? ''), style: const TextStyle(fontSize: 11.5)),
                  value: enabledMods[k] == true,
                  onChanged: (v) => setModalState(() => enabledMods[k] = v),
                );
              }),

            if (subTab == 2)
              ..._delegablePermissions.map((res) {
                final rk = res['resource'].toString();
                final actions = (res['actions'] as List?) ?? const [];
                return Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(trRaw(res['label']?.toString() ?? ''), style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                      const SizedBox(height: 6),
                      Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: actions.map((a) {
                          final ak = a['key'].toString();
                          final selected = permsMatrix[rk]?[ak] == true;
                          return FilterChip(
                            label: Text(trRaw(a['label']?.toString() ?? ''), style: const TextStyle(fontSize: 11.5)),
                            selected: selected,
                            onSelected: (v) => setModalState(() {
                              permsMatrix.putIfAbsent(rk, () => {});
                              permsMatrix[rk]![ak] = v;
                            }),
                          );
                        }).toList(),
                      ),
                    ],
                  ),
                );
              }),

            const SizedBox(height: 18),
            AppButton(
              label: isEdit ? 'Guardar cambios' : 'Crear encargado',
              loading: isSaving,
              onPressed: () async {
                if (firstNameCtrl.text.trim().isEmpty ||
                    lastNameCtrl.text.trim().isEmpty ||
                    emailCtrl.text.trim().isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(trRaw('Completa nombre, apellido y correo'))),
                  );
                  return;
                }
                if (!isEdit && passwordCtrl.text.trim().length < 6) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(trRaw('La contraseña debe tener mínimo 6 caracteres'))),
                  );
                  return;
                }
                if (!allBusinesses && selectedBizIds.isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(trRaw('Selecciona al menos un negocio'))),
                  );
                  return;
                }

                setModalState(() => isSaving = true);
                try {
                  final body = <String, dynamic>{
                    'first_name': firstNameCtrl.text.trim(),
                    'last_name': lastNameCtrl.text.trim(),
                    'email': emailCtrl.text.trim(),
                    'phone': phoneCtrl.text.trim().isEmpty ? null : phoneCtrl.text.trim(),
                    'all_businesses': allBusinesses,
                    'business_ids': allBusinesses ? [] : selectedBizIds.toList(),
                    'enabled_modules': enabledMods,
                    'permissions_matrix': permsMatrix,
                  };
                  if (isEdit) {
                    body['is_active'] = isActive;
                    if (passwordCtrl.text.trim().isNotEmpty) {
                      body['new_password'] = passwordCtrl.text.trim();
                    }
                    await apiClient.put('/staff/${member['id']}', data: body);
                  } else {
                    body['password'] = passwordCtrl.text.trim();
                    await apiClient.post('/staff/', data: body);
                  }
                  if (ctx.mounted) Navigator.pop(ctx);
                  await _fetchAll();
                } on DioException catch (e) {
                  final detail = e.response?.data is Map ? e.response?.data['detail']?.toString() : e.message;
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(detail ?? 'Error al guardar'), backgroundColor: Colors.red),
                    );
                  }
                } finally {
                  if (mounted) setModalState(() => isSaving = false);
                }
              },
            ),
          ],
        );
      },
    );
  }

  Future<void> _confirmDelete(Map<String, dynamic> member) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(trRaw('Eliminar encargado')),
        content: Text(trRaw('¿Deseas eliminar a ${member['first_name']} ${member['last_name']}?')),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx, false), child: Text(trRaw('Cancelar'))),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(trRaw('Eliminar')),
          ),
        ],
      ),
    );
    if (ok == true) {
      try {
        await apiClient.delete('/staff/${member['id']}');
        _fetchAll();
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Error: $e')), backgroundColor: Colors.red));
        }
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(trRaw('Encargados y Permisos'))),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showStaffForm(),
        icon: const Icon(PhosphorIconsRegular.userPlus),
        label: Text(trRaw('Nuevo Encargado')),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : _staff.isEmpty
              ? Center(
                  child: Padding(
                    padding: EdgeInsets.all(24),
                    child: Text(
                      trRaw('Aún no tienes encargados.\nCrea uno con perfiles de solo consulta, cajero, bodeguero o personalizado.'),
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Colors.grey),
                    ),
                  ),
                )
              : RefreshIndicator(
                  onRefresh: _fetchAll,
                  child: ListView.separated(
                    padding: const EdgeInsets.fromLTRB(16, 12, 16, 100),
                    itemCount: _staff.length,
                    separatorBuilder: (_, _) => const SizedBox(height: 10),
                    itemBuilder: (_, idx) {
                      final s = _staff[idx];
                      final mods = (s['enabled_modules'] as Map?) ?? {};
                      final activeCount = mods.values.where((v) => v == true).length;
                      final hasBiz = s['has_business_access'] == true;
                      return Card(
                        child: ListTile(
                          onTap: () => _showStaffForm(member: s),
                          leading: CircleAvatar(
                            backgroundColor: Theme.of(context).colorScheme.primary.withValues(alpha: 0.14),
                            child: Icon(PhosphorIconsRegular.userGear, color: Theme.of(context).colorScheme.primary),
                          ),
                          title: Text('${s['first_name']} ${s['last_name']}', style: const TextStyle(fontWeight: FontWeight.w700)),
                          subtitle: Text(
                            trRaw('${s['email']}\n${hasBiz ? '$activeCount módulos habilitados' : 'Solo consulta'} · ${s['has_all_businesses'] == true ? 'Todos los negocios' : '${(s['business_names'] as List?)?.length ?? 0} negocio(s)'}'),
                            style: const TextStyle(fontSize: 12),
                          ),
                          isThreeLine: true,
                          trailing: IconButton(
                            icon: const Icon(PhosphorIconsRegular.trash, color: Colors.redAccent),
                            onPressed: () => _confirmDelete(s),
                          ),
                        ),
                      );
                    },
                  ),
                ),
    );
  }
}
