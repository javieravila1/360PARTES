import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import '../services/offline_engine.dart';
import 'businesses_provider.dart';
import 'offline_provider.dart';

final salesProvider = FutureProvider.autoDispose<List<dynamic>>((ref) async {
  final currentBusiness = ref.watch(currentBusinessProvider);
  if (currentBusiness == null) throw Exception('Waiting for business');
  final bizId = currentBusiness['id']?.toString() ?? '';
  final offlineState = ref.watch(offlineSyncProvider);

  final remoteOrCached = await fetchWithOfflineCache<List<dynamic>>(
    ref: ref,
    scope: 'sales',
    businessId: bizId,
    remoteFetch: () async {
      final response = await apiClient.get('/sales/');
      return (response.data as List?) ?? [];
    },
    decode: (raw) => (raw as List?) ?? [],
  );

  // Mezclar ventas pendientes offline de esta sede al inicio del historial
  final pendingSales = offlineState.queue
      .where((op) => op.type == OfflineOpType.sale && op.businessId == bizId)
      .map((op) => <String, dynamic>{
            'id': op.id,
            'invoice_number': op.localCode,
            'total': op.total,
            'subtotal': op.payload['subtotal'] ?? op.total,
            'discount': op.payload['discount'] ?? 0,
            'payment_method': op.payload['payment_method'] ?? 'EFECTIVO',
            'payment_status': 'PENDIENTE_SYNC',
            'created_at': op.createdAt,
            'sale_date': op.payload['sale_date'] ?? op.createdAt,
            'notes': op.summary,
            'details': op.payload['details'] ?? [],
            '_isOfflinePending': true,
            '_offlineStatus': op.status.name,
            '_offlineError': op.errorMessage,
          })
      .toList()
      .reversed
      .toList();

  return [...pendingSales, ...remoteOrCached];
});
