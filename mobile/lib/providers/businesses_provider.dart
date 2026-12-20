import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import '../services/offline_engine.dart';
import 'offline_provider.dart';

// Este provider obtiene todos los negocios del usuario actual (con respaldo offline)
final businessesProvider = FutureProvider.autoDispose<List<dynamic>>((ref) async {
  return fetchWithOfflineCache<List<dynamic>>(
    ref: ref,
    scope: 'businesses',
    remoteFetch: () async {
      final response = await apiClient.get('/businesses/');
      return (response.data as List?) ?? [];
    },
    decode: (raw) => (raw as List?) ?? [],
  );
});

// Este StateProvider maneja qué negocio está activo actualmente en la app
class CurrentBusinessNotifier extends StateNotifier<Map<String, dynamic>?> {
  CurrentBusinessNotifier() : super(null);

  Future<void> init(List<dynamic> businesses) async {
    final savedId = ApiClient.memoryBusinessId ?? await ApiClient.storage.read(key: 'business_id');

    if (businesses.isNotEmpty) {
      if (savedId != null) {
        final found = businesses.firstWhere(
          (b) => b['business']['id'].toString() == savedId,
          orElse: () => businesses.first,
        );
        await setBusiness(
          found['business']['id'].toString(),
          Map<String, dynamic>.from(found['business'] as Map),
        );
      } else {
        await setBusiness(
          businesses.first['business']['id'].toString(),
          Map<String, dynamic>.from(businesses.first['business'] as Map),
        );
      }
    }
  }

  Future<void> setBusiness(String id, Map<String, dynamic> businessData) async {
    ApiClient.memoryBusinessId = id;
    await ApiClient.storage.write(key: 'business_id', value: id);
    await OfflineStore.saveActiveBusiness(businessData);
    state = businessData;
  }
}

final currentBusinessProvider =
    StateNotifierProvider<CurrentBusinessNotifier, Map<String, dynamic>?>((ref) {
  return CurrentBusinessNotifier();
});
