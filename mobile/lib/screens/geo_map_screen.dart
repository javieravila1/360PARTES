import 'package:flutter/material.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../api/api_client.dart';
import '../l10n/app_tr.dart';

class GeoMapScreen extends StatefulWidget {
  const GeoMapScreen({super.key});

  @override
  State<GeoMapScreen> createState() => _GeoMapScreenState();
}

class _GeoMapScreenState extends State<GeoMapScreen> {
  final _searchCtrl = TextEditingController();
  List<dynamic> _branches = [];
  List<dynamic> _nearby = [];
  bool _loading = true;
  bool _searching = false;

  @override
  void initState() {
    super.initState();
    _loadBranches();
  }

  Future<void> _loadBranches() async {
    setState(() => _loading = true);
    try {
      final res = await apiClient.get('/geo/businesses-map');
      if (mounted) setState(() => _branches = (res.data as List?) ?? []);
    } catch (_) {} finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _searchNearby() async {
    setState(() => _searching = true);
    try {
      final lat = (_branches.isNotEmpty && _branches.first['latitude'] != null)
          ? _branches.first['latitude']
          : 4.711;
      final lng = (_branches.isNotEmpty && _branches.first['longitude'] != null)
          ? _branches.first['longitude']
          : -74.0721;
      final res = await apiClient.get('/geo/nearby-stock', queryParameters: {
        'lat': lat,
        'lng': lng,
        if (_searchCtrl.text.trim().isNotEmpty) 'q': _searchCtrl.text.trim(),
        'radius_km': 100,
      });
      if (mounted) setState(() => _nearby = (res.data as List?) ?? []);
    } catch (_) {} finally {
      if (mounted) setState(() => _searching = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(trRaw('Sedes y Stock Cercano'))),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : ListView(
              padding: const EdgeInsets.all(16),
              children: [
                Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _searchCtrl,
                        decoration: InputDecoration(
                          hintText: trRaw('Buscar producto cercano...'),
                          prefixIcon: Icon(PhosphorIconsRegular.magnifyingGlass),
                          border: OutlineInputBorder(),
                        ),
                        onSubmitted: (_) => _searchNearby(),
                      ),
                    ),
                    const SizedBox(width: 8),
                    ElevatedButton(
                      onPressed: _searching ? null : _searchNearby,
                      child: Text(_searching ? '...' : 'Buscar'),
                    ),
                  ],
                ),
                if (_nearby.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  Text(trRaw('STOCK ORDENADO POR CERCANÍA'), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                  const SizedBox(height: 8),
                  ..._nearby.map((item) {
                    final m = item as Map<String, dynamic>;
                    return Card(
                      child: ListTile(
                        leading: const Icon(PhosphorIconsRegular.mapPin, color: Colors.teal),
                        title: Text(m['product_name']?.toString() ?? ''),
                        subtitle: Text(trRaw('${m['business_name']} · Stock: ${m['current_stock']}')),
                        trailing: Text(
                          trRaw('${((m['distance_km'] as num?) ?? 0).toStringAsFixed(1)} km'),
                          style: const TextStyle(fontWeight: FontWeight.w700, color: Colors.teal),
                        ),
                      ),
                    );
                  }),
                ],
                const SizedBox(height: 18),
                Text(trRaw('SEDES GEORREFERENCIADAS'), style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                const SizedBox(height: 8),
                ..._branches.map((b) {
                  final m = b as Map<String, dynamic>;
                  final hasGeo = m['latitude'] != null && m['longitude'] != null;
                  return Card(
                    child: ListTile(
                      leading: Icon(
                        PhosphorIconsRegular.storefront,
                        color: hasGeo ? Colors.teal : Colors.grey,
                      ),
                      title: Text(m['name']?.toString() ?? '', style: const TextStyle(fontWeight: FontWeight.w600)),
                      subtitle: Text(
                        hasGeo
                            ? '${m['formatted_address'] ?? m['address'] ?? m['country_iso2']} (${m['latitude']}, ${m['longitude']})'
                            : 'Sin coordenadas GPS aún',
                      ),
                    ),
                  );
                }),
              ],
            ),
    );
  }
}
