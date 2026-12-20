import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import 'businesses_provider.dart';
import 'offline_provider.dart';

final categoriesProvider = FutureProvider.autoDispose<List<dynamic>>((ref) async {
  final currentBusiness = ref.watch(currentBusinessProvider);
  if (currentBusiness == null) throw Exception('Waiting for business');
  final bizId = currentBusiness['id']?.toString();
  return fetchWithOfflineCache<List<dynamic>>(
    ref: ref,
    scope: 'categories',
    businessId: bizId,
    remoteFetch: () async {
      final response = await apiClient.get('/categories/');
      return (response.data as List?) ?? [];
    },
    decode: (raw) => (raw as List?) ?? [],
  );
});
