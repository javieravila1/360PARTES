import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';

import '../providers/categories_provider.dart';
import '../providers/brands_provider.dart';
import '../providers/inventory_provider.dart';
import '../providers/businesses_provider.dart';
import '../api/api_client.dart';
import '../widgets/form_widgets.dart';
import '../l10n/app_tr.dart';

class ProductFormScreen extends ConsumerStatefulWidget {
  final Map<String, dynamic>? product;
  
  const ProductFormScreen({super.key, this.product});

  @override
  ConsumerState<ProductFormScreen> createState() => _ProductFormScreenState();
}

class _ProductFormScreenState extends ConsumerState<ProductFormScreen> {
  final _formKey = GlobalKey<FormState>();
  bool _isLoading = false;

  final _nameController = TextEditingController();
  final _skuController = TextEditingController();
  final _costController = TextEditingController();
  final _priceController = TextEditingController();
  final _stockController = TextEditingController();

  String? _selectedCategoryId;
  String? _selectedCategoryName;

  String? _selectedBrandId;
  String? _selectedBrandName;

  bool _trackInventory = true;
  final List<String> _extraBusinessIds = [];
  String? _imageUrl;
  bool _imageModified = false;

  @override
  void initState() {
    super.initState();
    if (widget.product != null) {
      final p = widget.product!;
      _nameController.text = p['name'] ?? '';
      _skuController.text = p['sku'] ?? '';
      _costController.text = (p['cost_price'] ?? '').toString();
      _priceController.text = (p['selling_price'] ?? '').toString();
      _stockController.text = (p['current_stock'] ?? '').toString();
      _selectedCategoryId = p['category_id']?.toString();
      _selectedBrandId = p['brand_id']?.toString();
      _trackInventory = p['track_inventory'] ?? true;
      final existingImg = (p['image'] ?? p['image_url'])?.toString().trim();
      if (existingImg != null && existingImg.isNotEmpty) {
        _imageUrl = existingImg;
      }
      
      // We don't have the category and brand names easily here, 
      // but they will be fetched in build and we can look them up or just say 'Seleccionado'.
      // For now, let's just leave it as 'Seleccionado' so the user knows.
      if (_selectedCategoryId != null) _selectedCategoryName = 'Categoría Actual';
      if (_selectedBrandId != null) _selectedBrandName = 'Marca Actual';
    }
  }

  @override
  void dispose() {
    _nameController.dispose();
    _skuController.dispose();
    _costController.dispose();
    _priceController.dispose();
    _stockController.dispose();
    super.dispose();
  }

  void _submit() async {
    if (!_formKey.currentState!.validate()) return;
    if (_selectedCategoryId == null) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Por favor, selecciona una categoría'))));
      return;
    }
    if (_selectedBrandId == null) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Por favor, selecciona una marca'))));
      return;
    }

    final cost = double.tryParse(_costController.text) ?? 0.0;
    final price = double.tryParse(_priceController.text) ?? 0.0;
    
    if (price < cost) {
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('El precio sugerido no puede ser menor al costo'))));
      return;
    }

    setState(() => _isLoading = true);
    try {
      final Map<String, dynamic> payload = {
        "name": _nameController.text.trim(),
        "sku": _skuController.text.trim(),
        "cost_price": cost,
        "selling_price": price,
        "current_stock": double.tryParse(_stockController.text) ?? 0.0,
        "category_id": _selectedCategoryId,
        "brand_id": _selectedBrandId,
        "track_inventory": _trackInventory,
      };
      if (_imageModified) {
        payload["image"] = _imageUrl;
      }

      if (widget.product == null) {
        payload["extra_business_ids"] = _extraBusinessIds;
        await apiClient.post('/products/', data: payload);
      } else {
        await apiClient.put('/products/${widget.product!['id']}', data: payload);
      }
      
      ref.invalidate(inventoryProvider); // Refresca la lista de inventario
      
      setState(() => _isLoading = false);
      
      if (mounted) {
        showModalBottomSheet(
          context: context,
          isDismissible: false,
          enableDrag: false,
          shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
          builder: (c) => _SuccessBottomSheet(isEdit: widget.product != null),
        ).then((_) {
          if (mounted) Navigator.pop(context);
        });
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(trRaw('Error al guardar: $e'))));
      }
      if (mounted) setState(() => _isLoading = false);
    }
  }

  void _showSelectionSheet(String title, AsyncValue<List<dynamic>> providerValue, Function(String id, String name) onSelected) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) {
        String searchQuery = '';
        return StatefulBuilder(
          builder: (context, setModalState) {
            return Padding(
              padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom),
              child: Container(
                padding: const EdgeInsets.all(16),
                height: 460,
                child: Column(
                  children: [
                    Text(trRaw('Seleccionar $title'), style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    const SizedBox(height: 12),
                    TextField(
                      autofocus: false,
                      decoration: InputDecoration(
                        hintText: trRaw('Buscar $title...'),
                        prefixIcon: const Icon(Icons.search, size: 20),
                        suffixIcon: searchQuery.isNotEmpty
                            ? IconButton(
                                icon: const Icon(Icons.close, size: 18),
                                onPressed: () => setModalState(() => searchQuery = ''),
                              )
                            : null,
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                        isDense: true,
                        contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      ),
                      onChanged: (v) => setModalState(() => searchQuery = v.trim().toLowerCase()),
                    ),
                    const SizedBox(height: 12),
                    Expanded(
                      child: providerValue.when(
                        loading: () => const Center(child: CircularProgressIndicator()),
                        error: (err, stack) => Center(child: Text(trRaw('Error: $err'))),
                        data: (items) {
                          if (items.isEmpty) {
                            return Center(child: Text(trRaw('No hay $title registrados.')));
                          }
                          final filtered = searchQuery.isEmpty
                              ? items
                              : items.where((it) => (it['name'] ?? '').toString().toLowerCase().contains(searchQuery)).toList();
                          if (filtered.isEmpty) {
                            return Center(child: Text(trRaw('Sin coincidencias')));
                          }
                          return ListView.builder(
                            itemCount: filtered.length,
                            itemBuilder: (context, index) {
                              final item = filtered[index];
                              return ListTile(
                                title: Text(item['name']),
                                trailing: const Icon(Icons.chevron_right),
                                onTap: () {
                                  onSelected(item['id'].toString(), item['name']);
                                  Navigator.pop(context);
                                },
                              );
                            },
                          );
                        },
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final categoriesAsync = ref.watch(categoriesProvider);
    final brandsAsync = ref.watch(brandsProvider);

    return Scaffold(
      backgroundColor: FormColors.of(context).subtle,
      appBar: AppBar(
        title: Text(widget.product != null ? 'Editar Producto' : 'Nuevo Producto'),
        backgroundColor: FormColors.of(context).surface,
        scrolledUnderElevation: 0,
      ),
      body: Column(
        children: [
          Expanded(
            child: SingleChildScrollView(
              padding: const EdgeInsets.all(24.0),
              child: Form(
                key: _formKey,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    FormSection(
                      title: trRaw('Información Básica'),
                      icon: PhosphorIconsRegular.info,
                      children: [
                        if (_imageUrl != null && _imageUrl!.isNotEmpty) ...[
                          Container(
                            padding: const EdgeInsets.all(10),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(color: Colors.grey.withValues(alpha: 0.25)),
                            ),
                            child: Row(
                              children: [
                                ClipRRect(
                                  borderRadius: BorderRadius.circular(8),
                                  child: Image.network(
                                    _imageUrl!,
                                    width: 58,
                                    height: 58,
                                    fit: BoxFit.cover,
                                    errorBuilder: (_, _, _) => const SizedBox(
                                      width: 58,
                                      height: 58,
                                      child: Icon(Icons.broken_image_outlined),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 12),
                                Expanded(
                                  child: Text(
                                    trRaw('Foto actual del producto'),
                                    style: TextStyle(fontSize: 13, fontWeight: FontWeight.w600),
                                  ),
                                ),
                                TextButton.icon(
                                  onPressed: () {
                                    setState(() {
                                      _imageUrl = null;
                                      _imageModified = true;
                                    });
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text(trRaw('Foto retirada. Guarda el producto para confirmar.'))),
                                    );
                                  },
                                  icon: const Icon(Icons.delete_outline, size: 16, color: Colors.redAccent),
                                  label: Text(trRaw('Eliminar foto'), style: TextStyle(color: Colors.redAccent, fontSize: 12)),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 12),
                        ],
                        AppField(
                          label: trRaw('Nombre del producto'),
                          controller: _nameController,
                          required: true,
                          icon: PhosphorIconsRegular.tag,
                        ),
                        AppField(
                          label: trRaw('Código / SKU (Opcional)'),
                          controller: _skuController,
                          required: false,
                          icon: PhosphorIconsRegular.barcode,
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                    FormSection(
                      title: trRaw('Precios e Inventario'),
                      icon: PhosphorIconsRegular.money,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: AppField.money(
                                label: trRaw('Costo'),
                                controller: _costController,
                                required: true,
                              ),
                            ),
                            const SizedBox(width: 16),
                            Expanded(
                              child: AppField.money(
                                label: trRaw('Precio Sugerido'),
                                controller: _priceController,
                                required: true,
                              ),
                            ),
                          ],
                        ),
                        AppField(
                          label: trRaw('Stock Inicial'),
                          controller: _stockController,
                          required: true,
                          keyboardType: TextInputType.number,
                          inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                          icon: PhosphorIconsRegular.package,
                        ),
                      ],
                    ),
                    const SizedBox(height: 24),
                    FormSection(
                      title: trRaw('Clasificación'),
                      icon: PhosphorIconsRegular.list,
                      children: [
                        AppSelectField(
                          label: trRaw('Categoría'),
                          value: _selectedCategoryName,
                          placeholder: 'Seleccionar Categoría',
                          required: true,
                          onTap: () => _showSelectionSheet('Categoría', categoriesAsync, (id, name) {
                            setState(() {
                              _selectedCategoryId = id;
                              _selectedCategoryName = name;
                            });
                          }),
                        ),
                        AppSelectField(
                          label: trRaw('Marca'),
                          value: _selectedBrandName,
                          placeholder: 'Seleccionar Marca',
                          required: true,
                          onTap: () => _showSelectionSheet('Marca', brandsAsync, (id, name) {
                            setState(() {
                              _selectedBrandId = id;
                              _selectedBrandName = name;
                            });
                          }),
                        ),
                        SwitchListTile(
                          contentPadding: EdgeInsets.zero,
                          title: Text(trRaw('Controlar inventario'), style: TextStyle(fontSize: 15, fontWeight: FontWeight.w500)),
                          value: _trackInventory,
                          activeThumbColor: FormColors.success,
                          onChanged: (val) => setState(() => _trackInventory = val),
                        ),
                      ],
                    ),
                    if (widget.product == null) ...[
                      const SizedBox(height: 24),
                      FormSection(
                        title: trRaw('Copiar a otros negocios (Opcional)'),
                        icon: PhosphorIconsRegular.copy,
                        children: [
                          Consumer(
                            builder: (context, ref, child) {
                              final businessesAsync = ref.watch(businessesProvider);
                              final currentBusiness = ref.watch(currentBusinessProvider);
                              
                              return businessesAsync.when(
                                loading: () => const Center(child: CircularProgressIndicator()),
                                error: (err, stack) => Text(trRaw('Error: $err')),
                                data: (items) {
                                  final otherBusinesses = items.where((b) {
                                    final bus = b['business'];
                                    return bus['id'] != currentBusiness?['id'];
                                  }).toList();
                                  
                                  if (otherBusinesses.isEmpty) {
                                    return Padding(
                                      padding: EdgeInsets.symmetric(vertical: 8.0),
                                      child: Text(trRaw('No tienes otros negocios.'), style: TextStyle(color: Colors.grey)),
                                    );
                                  }
                                  
                                  return Column(
                                    children: otherBusinesses.map((b) {
                                      final bus = b['business'];
                                      final id = bus['id'].toString();
                                      return CheckboxListTile(
                                        title: Text(bus['name']),
                                        value: _extraBusinessIds.contains(id),
                                        onChanged: (val) {
                                          setState(() {
                                            if (val == true) {
                                              _extraBusinessIds.add(id);
                                            } else {
                                              _extraBusinessIds.remove(id);
                                            }
                                          });
                                        },
                                        controlAffinity: ListTileControlAffinity.leading,
                                        contentPadding: EdgeInsets.zero,
                                      );
                                    }).toList(),
                                  );
                                },
                              );
                            },
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
          FormActionBar(
            child: AppButton(
              label: trRaw('Guardar Producto'),
              onPressed: _submit,
              loading: _isLoading,
              icon: PhosphorIconsRegular.floppyDisk,
            ),
          ),
        ],
      ),
    );
  }
}

class _SuccessBottomSheet extends StatefulWidget {
  final bool isEdit;
  const _SuccessBottomSheet({this.isEdit = false});

  @override
  State<_SuccessBottomSheet> createState() => _SuccessBottomSheetState();
}

class _SuccessBottomSheetState extends State<_SuccessBottomSheet> with SingleTickerProviderStateMixin {
  late AnimationController _anim;
  late Animation<double> _scale;

  @override
  void initState() {
    super.initState();
    _anim = AnimationController(vsync: this, duration: const Duration(milliseconds: 500));
    _scale = CurvedAnimation(parent: _anim, curve: Curves.elasticOut);
    _anim.forward();
    
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) Navigator.pop(context);
    });
  }

  @override
  void dispose() {
    _anim.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 300,
      alignment: Alignment.center,
      child: ScaleTransition(
        scale: _scale,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.check_circle, color: Colors.green, size: 100),
            const SizedBox(height: 16),
            Text(widget.isEdit ? '¡Producto Actualizado!' : '¡Producto Creado!', style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.green)),
          ],
        ),
      ),
    );
  }
}
