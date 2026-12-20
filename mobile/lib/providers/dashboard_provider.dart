import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import 'businesses_provider.dart';
import 'offline_provider.dart';

final dashboardTimeFilterProvider = StateProvider<String>((ref) => 'this_month');
final dashboardChartTimeFilterProvider = StateProvider<String>((ref) => 'this_week');

final dashboardProvider = FutureProvider.autoDispose<Map<String, dynamic>>((ref) async {
  final currentBusiness = ref.watch(currentBusinessProvider);
  if (currentBusiness == null) throw Exception('Waiting for business');
  final bizId = currentBusiness['id']?.toString();
  final timeFilter = ref.watch(dashboardTimeFilterProvider);
  final chartTimeFilter = ref.watch(dashboardChartTimeFilterProvider);

  return fetchWithOfflineCache<Map<String, dynamic>>(
    ref: ref,
    scope: 'dashboard_${timeFilter}_$chartTimeFilter',
    businessId: bizId,
    remoteFetch: () async {
      final response = await apiClient.get(
        '/dashboard/?time_filter=$timeFilter&chart_time_filter=$chartTimeFilter',
      );
      return Map<String, dynamic>.from((response.data as Map?) ?? {});
    },
    decode: (raw) => Map<String, dynamic>.from((raw as Map?) ?? {}),
  );
});
