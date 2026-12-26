import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../providers/businesses_provider.dart';
import '../widgets/form_widgets.dart';
import '../l10n/app_tr.dart';

class BusinessSelectScreen extends ConsumerStatefulWidget {
  const BusinessSelectScreen({super.key});

  @override
  ConsumerState<BusinessSelectScreen> createState() => _BusinessSelectScreenState();
}

class _BusinessSelectScreenState extends ConsumerState<BusinessSelectScreen> {
  List<dynamic> _businesses = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchBusinesses();
  }

  Future<void> _fetchBusinesses() async {
    setState(() => _isLoading = true);
    try {
      final res = await apiClient.get('/businesses/');
      if (mounted) setState(() => _businesses = res.data);
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Error: $e'))));
    } finally {
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _showBusinessDialog({Map<String, dynamic>? business}) {
    final nameCtrl = TextEditingController(text: business?['name'] ?? '');
    final currencyCtrl = TextEditingController(text: business?['currency'] ?? 'COP');
    bool isSaving = false;
    final isEdit = business != null;

    showFormSheet(
      context: context,
      title: isEdit ? 'Editar Negocio' : 'Nuevo Negocio',
      builder: (c, setModalState) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            AppField(
              label: trRaw('Nombre'),
              controller: nameCtrl,
              required: true,
            ),
            const SizedBox(height: 16),
            AppField(
              label: trRaw('Moneda'),
              controller: currencyCtrl,
              required: true,
            ),
            const SizedBox(height: 24),
            AppButton(
              label: trRaw('Guardar'),
              loading: isSaving,
              onPressed: () async {
                if (nameCtrl.text.trim().isEmpty) return;
                setModalState(() => isSaving = true);
                
                try {
                  final data = {
                    "name": nameCtrl.text.trim(),
                    "currency": currencyCtrl.text.trim()
                  };

                  if (isEdit) {
                    await apiClient.put('/businesses/${business['id']}', data: data);
                  } else {
                    await apiClient.post('/businesses/', data: data);
                  }
                  
                  if (!c.mounted) return;
                  Navigator.pop(c);
                  if (!mounted) return;
                  _fetchBusinesses();
                } catch (e) {
                  if (!mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Error: $e'))));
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

  void _showDeleteDialog(Map<String, dynamic> business) {
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(trRaw('Eliminar Negocio'), style: TextStyle(color: Colors.red)),
        content: Text(trRaw('¿Estás seguro de que quieres eliminar ${business['name']}? Esta acción no se puede deshacer.')),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: Text(trRaw('Cancelar'), style: TextStyle(color: Colors.grey)),
          ),
          FilledButton(
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            onPressed: () async {
              Navigator.pop(ctx);
              try {
                await apiClient.delete('/businesses/${business['id']}');
                _fetchBusinesses();
              } catch (e) {
                if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Error al eliminar (solo dueño)'))));
              }
            },
            child: Text(trRaw('Eliminar')),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final authState = ref.watch(authProvider);
    final bizPlural = authState.branding['business_label_plural']?.toString() ?? 'Negocios';
    final bizSingular = authState.branding['business_label_singular']?.toString() ?? 'Negocio';

    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.surface,
      appBar: AppBar(
        title: Text(trRaw('Mis $bizPlural'), style: const TextStyle(fontWeight: FontWeight.bold)),
        centerTitle: false,
        actions: [
          if (authState.isSuperAdmin)
            IconButton(
              tooltip: trRaw('Panel SuperAdmin'),
              icon: const Icon(PhosphorIconsRegular.shieldCheck),
              onPressed: () => context.go('/superadmin'),
            ),
          IconButton(
            tooltip: trRaw('Mi Plan, Permisos y Apariencia'),
            icon: const Icon(PhosphorIconsRegular.slidersHorizontal),
            onPressed: () => context.push('/my-system'),
          ),
          if (authState.hasModule('availability'))
            IconButton(
              tooltip: trRaw('Disponibilidad global'),
              icon: const Icon(PhosphorIconsRegular.magnifyingGlass),
              onPressed: () => context.push('/availability'),
            ),
          if (!authState.isEmployee && authState.hasModule('staff') && authState.hasPermission('staff', 'view'))
            IconButton(
              tooltip: trRaw('Encargados y permisos'),
              icon: const Icon(PhosphorIconsRegular.users),
              onPressed: () => context.push('/staff'),
            ),
        ],
      ),
      body: _isLoading 
        ? const Center(child: CircularProgressIndicator())
        : ListView(
            padding: const EdgeInsets.all(16).copyWith(bottom: 100),
            children: [
              // Acceso rápido a Disponibilidad General fuera de los negocios
              if (authState.hasModule('availability'))
                Card(
                margin: const EdgeInsets.only(bottom: 20),
                color: isDark ? const Color(0xFF064E3B).withValues(alpha: 0.35) : const Color(0xFFECFDF5),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16),
                  side: BorderSide(
                    color: isDark ? const Color(0xFF059669).withValues(alpha: 0.5) : const Color(0xFFA7F3D0),
                  ),
                ),
                child: InkWell(
                  borderRadius: BorderRadius.circular(16),
                  onTap: () => context.push('/availability'),
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Row(
                      children: [
                        Container(
                          width: 48,
                          height: 48,
                          decoration: BoxDecoration(
                            color: const Color(0xFF059669).withValues(alpha: 0.16),
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: const Icon(PhosphorIconsRegular.magnifyingGlass, color: Color(0xFF059669), size: 24),
                        ),
                        const SizedBox(width: 14),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                trRaw('Disponibilidad General'),
                                style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                trRaw('Consulta stock y precios de todos los negocios sin entrar a cada uno'),
                                style: TextStyle(
                                  fontSize: 12,
                                  color: isDark ? const Color(0xFFA7F3D0) : const Color(0xFF065F46),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const Icon(PhosphorIconsRegular.caretRight, color: Color(0xFF059669)),
                      ],
                    ),
                  ),
                ),
              ),
              Text(trRaw('¿Qué negocio quieres administrar?'), style: TextStyle(fontSize: 16, color: Colors.grey)),
              const SizedBox(height: 16),
              ..._businesses.map((item) {
                final b = item['business'];
                final role = item['role'];
                
                return Card(
                  margin: const EdgeInsets.only(bottom: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0)),
                  ),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () async {
                      await ref.read(currentBusinessProvider.notifier).setBusiness(b['id'], b);
                      if (context.mounted) context.go('/');
                    },
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Row(
                        children: [
                          Container(
                            width: 56,
                            height: 56,
                            decoration: BoxDecoration(
                              color: Colors.blue.withValues(alpha: 0.1),
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(PhosphorIconsRegular.storefront, color: Colors.blue, size: 28),
                          ),
                          const SizedBox(width: 16),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(b['name'], style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
                                const SizedBox(height: 4),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                                  decoration: BoxDecoration(
                                    color: isDark ? Colors.grey[800] : Colors.grey[200],
                                    borderRadius: BorderRadius.circular(8),
                                  ),
                                  child: Text(role.toString().toUpperCase(), style: const TextStyle(fontSize: 10, fontWeight: FontWeight.bold)),
                                )
                              ],
                            ),
                          ),
                          IconButton(
                            icon: const Icon(PhosphorIconsRegular.pencilSimple, size: 20),
                            onPressed: () => _showBusinessDialog(business: b),
                          ),
                          IconButton(
                            icon: const Icon(PhosphorIconsRegular.trash, color: Colors.red, size: 20),
                            onPressed: () => _showDeleteDialog(b),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              }),
              if (authState.hasPermission('businesses', 'create'))
                Card(
                  margin: const EdgeInsets.only(bottom: 16),
                  color: Colors.transparent,
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: BorderSide(color: isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0), style: BorderStyle.solid),
                  ),
                  child: InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () => _showBusinessDialog(),
                    child: Padding(
                      padding: const EdgeInsets.all(24),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Icon(PhosphorIconsRegular.plus, size: 32, color: Colors.grey),
                          const SizedBox(height: 8),
                          Text(trRaw('Crear Nuevo $bizSingular'), style: const TextStyle(fontWeight: FontWeight.bold, color: Colors.grey)),
                        ],
                      ),
                    ),
                  ),
                ),
            ],
          ),
    );
  }
}
