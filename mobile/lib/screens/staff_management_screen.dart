import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:dio/dio.dart';

import '../api/api_client.dart';
import '../widgets/form_widgets.dart';

class StaffManagementScreen extends ConsumerStatefulWidget {
  const StaffManagementScreen({super.key});

  @override
  ConsumerState<StaffManagementScreen> createState() => _StaffManagementScreenState();
}

class _StaffManagementScreenState extends ConsumerState<StaffManagementScreen> {
  List<Map<String, dynamic>> _staff = [];
  List<Map<String, dynamic>> _ownerBusinesses = [];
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
      ]);
      final staffData = (results[0].data as List).cast<Map<String, dynamic>>();
      final bizData = (results[1].data as List)
          .where((item) => item['role'] == 'OWNER')
          .map<Map<String, dynamic>>((item) => Map<String, dynamic>.from(item['business'] as Map))
          .toList()
        ..sort((a, b) => (a['name'] ?? '').toString().toLowerCase().compareTo((b['name'] ?? '').toString().toLowerCase()));

      if (mounted) {
        setState(() {
          _staff = staffData;
          _ownerBusinesses = bizData;
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error al cargar encargados: $e'), backgroundColor: Colors.red),
        );
      }
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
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
    bool obscure = true;
    bool isSaving = false;

    showFormSheet(
      context: context,
      title: isEdit ? 'Editar Encargado' : 'Nuevo Encargado',
      subtitle: 'Solo consulta de stock, marcas, categorías y precios de venta',
      builder: (ctx, setModalState) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AppField(label: 'Nombre', controller: firstNameCtrl, required: true),
            const SizedBox(height: 12),
            AppField(label: 'Apellido', controller: lastNameCtrl, required: true),
            const SizedBox(height: 12),
            AppField(
              label: 'Correo electrónico',
              controller: emailCtrl,
              required: true,
              keyboardType: TextInputType.emailAddress,
            ),
            const SizedBox(height: 12),
            AppField(
              label: 'Teléfono (Opcional)',
              controller: phoneCtrl,
              keyboardType: TextInputType.phone,
            ),
            const SizedBox(height: 12),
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
            if (isEdit) ...[
              const SizedBox(height: 8),
              SwitchListTile(
                contentPadding: EdgeInsets.zero,
                title: const Text('Cuenta activa', style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14)),
                value: isActive,
                onChanged: (v) => setModalState(() => isActive = v),
              ),
            ],
            const SizedBox(height: 8),
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              controlAffinity: ListTileControlAffinity.leading,
              title: Text(
                'Acceso a todos mis negocios (${_ownerBusinesses.length})',
                style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5),
              ),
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
                constraints: const BoxConstraints(maxHeight: 180),
                decoration: BoxDecoration(
                  border: Border.all(color: Colors.grey.withValues(alpha: 0.25)),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: ListView(
                  shrinkWrap: true,
                  padding: EdgeInsets.zero,
                  children: _ownerBusinesses.map((b) {
                    final bid = b['id'].toString();
                    return CheckboxListTile(
                      dense: true,
                      controlAffinity: ListTileControlAffinity.leading,
                      title: Text(b['name']?.toString() ?? '', style: const TextStyle(fontSize: 13.5)),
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
            const SizedBox(height: 20),
            AppButton(
              label: isEdit ? 'Guardar cambios' : 'Crear encargado',
              loading: isSaving,
              onPressed: () async {
                if (firstNameCtrl.text.trim().isEmpty ||
                    lastNameCtrl.text.trim().isEmpty ||
                    emailCtrl.text.trim().isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Completa nombre, apellido y correo')),
                  );
                  return;
                }
                if (!isEdit && passwordCtrl.text.trim().length < 6) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('La contraseña debe tener al menos 6 caracteres')),
                  );
                  return;
                }
                if (!allBusinesses && selectedBizIds.isEmpty) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Selecciona al menos un negocio')),
                  );
                  return;
                }

                setModalState(() => isSaving = true);
                try {
                  final bizList = allBusinesses
                      ? _ownerBusinesses.map((b) => b['id'].toString()).toList()
                      : selectedBizIds.toList();

                  if (isEdit) {
                    final data = <String, dynamic>{
                      'first_name': firstNameCtrl.text.trim(),
                      'last_name': lastNameCtrl.text.trim(),
                      'email': emailCtrl.text.trim(),
                      'phone': phoneCtrl.text.trim().isEmpty ? null : phoneCtrl.text.trim(),
                      'is_active': isActive,
                      'all_businesses': allBusinesses,
                      'business_ids': bizList,
                    };
                    if (passwordCtrl.text.trim().isNotEmpty) {
                      data['new_password'] = passwordCtrl.text.trim();
                    }
                    await apiClient.put('/staff/${member['id']}', data: data);
                  } else {
                    await apiClient.post('/staff/', data: {
                      'first_name': firstNameCtrl.text.trim(),
                      'last_name': lastNameCtrl.text.trim(),
                      'email': emailCtrl.text.trim(),
                      'phone': phoneCtrl.text.trim().isEmpty ? null : phoneCtrl.text.trim(),
                      'password': passwordCtrl.text.trim(),
                      'all_businesses': allBusinesses,
                      'business_ids': bizList,
                    });
                  }

                  if (ctx.mounted) Navigator.pop(ctx);
                  if (mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(content: Text(isEdit ? 'Encargado actualizado' : 'Encargado creado')),
                    );
                    _fetchAll();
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
                      SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
                    );
                  }
                } finally {
                  if (ctx.mounted) setModalState(() => isSaving = false);
                }
              },
            ),
          ],
        );
      },
    );
  }

  void _confirmDelete(Map<String, dynamic> member) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: const Text('Eliminar encargado', style: TextStyle(color: Colors.red)),
        content: Text('¿Deseas revocar el acceso de ${member['first_name']} ${member['last_name']} (${member['email']})?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancelar')),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () async {
              Navigator.pop(ctx);
              try {
                await apiClient.delete('/staff/${member['id']}');
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Encargado eliminado')));
                  _fetchAll();
                }
              } catch (e) {
                if (mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
                  );
                }
              }
            },
            child: const Text('Eliminar'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);

    return Scaffold(
      appBar: AppBar(title: const Text('Encargados (Solo Consulta)', style: TextStyle(fontWeight: FontWeight.bold))),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _showStaffForm(),
        icon: const Icon(PhosphorIconsBold.plus, size: 18),
        label: const Text('Nuevo Encargado'),
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : RefreshIndicator(
              onRefresh: _fetchAll,
              child: _staff.isEmpty
                  ? ListView(
                      padding: const EdgeInsets.all(32),
                      children: [
                        const SizedBox(height: 60),
                        Icon(PhosphorIconsRegular.users, size: 60, color: Colors.grey.shade400),
                        const SizedBox(height: 16),
                        const Center(
                          child: Text(
                            'No hay encargados creados',
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          'Crea cuentas para ayudantes que solo puedan consultar disponibilidad y precios de venta sin ver costos ni ventas.',
                          textAlign: TextAlign.center,
                          style: TextStyle(color: muted, fontSize: 13),
                        ),
                      ],
                    )
                  : ListView.separated(
                      padding: const EdgeInsets.fromLTRB(16, 12, 16, 90),
                      itemCount: _staff.length,
                      separatorBuilder: (_, _) => const SizedBox(height: 12),
                      itemBuilder: (_, idx) {
                        final m = _staff[idx];
                        final active = m['is_active'] == true;
                        final hasAll = m['has_all_businesses'] == true;
                        final bizNames = (m['business_names'] as List?)?.map((e) => e.toString()).toList() ?? [];

                        return Material(
                          color: isDark ? const Color(0xFF111827) : Colors.white,
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16),
                            side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                          ),
                          child: Padding(
                            padding: const EdgeInsets.all(14),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Flexible(
                                                child: Text(
                                                  '${m['first_name']} ${m['last_name']}',
                                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
                                                ),
                                              ),
                                              const SizedBox(width: 8),
                                              Container(
                                                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                                                decoration: BoxDecoration(
                                                  color: (active ? const Color(0xFF059669) : const Color(0xFFB91C1C))
                                                      .withValues(alpha: 0.12),
                                                  borderRadius: BorderRadius.circular(20),
                                                ),
                                                child: Text(
                                                  active ? 'Activo' : 'Inactivo',
                                                  style: TextStyle(
                                                    fontSize: 10.5,
                                                    fontWeight: FontWeight.w700,
                                                    color: active ? const Color(0xFF059669) : const Color(0xFFB91C1C),
                                                  ),
                                                ),
                                              ),
                                            ],
                                          ),
                                          const SizedBox(height: 3),
                                          Text(m['email']?.toString() ?? '', style: TextStyle(fontSize: 12.5, color: muted)),
                                        ],
                                      ),
                                    ),
                                    IconButton(
                                      icon: const Icon(PhosphorIconsRegular.pencilSimple, size: 19),
                                      onPressed: () => _showStaffForm(member: m),
                                    ),
                                    IconButton(
                                      icon: const Icon(PhosphorIconsRegular.trash, size: 19, color: Colors.redAccent),
                                      onPressed: () => _confirmDelete(m),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                Row(
                                  children: [
                                    const Icon(PhosphorIconsRegular.storefront, size: 14, color: Color(0xFF4F46E5)),
                                    const SizedBox(width: 6),
                                    Expanded(
                                      child: Text(
                                        hasAll ? 'Todos los negocios (${bizNames.length})' : bizNames.join(', '),
                                        style: const TextStyle(fontSize: 12, fontWeight: FontWeight.w600),
                                        maxLines: 2,
                                        overflow: TextOverflow.ellipsis,
                                      ),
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
