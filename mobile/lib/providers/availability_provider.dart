import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import 'auth_provider.dart';

final availabilityProvider = FutureProvider.autoDispose<Map<String, dynamic>>((ref) async {
  final auth = ref.watch(authProvider);
  if (!auth.isAuthenticated) {
    throw Exception('No autenticado');
  }
  final response = await apiClient.get('/catalog/availability');
  return Map<String, dynamic>.from(response.data as Map);
});
