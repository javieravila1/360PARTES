import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../api/api_client.dart';
import '../services/offline_engine.dart';
import 'businesses_provider.dart';
import 'offline_provider.dart';

final expensesProvider = FutureProvider.autoDispose<List<dynamic>>((ref) async {
  final currentBusiness = ref.watch(currentBusinessProvider);
  if (currentBusiness == null) throw Exception('Waiting for business');
  final bizId = currentBusiness['id']?.toString() ?? '';
  final offlineState = ref.watch(offlineSyncProvider);

  final remoteOrCached = await fetchWithOfflineCache<List<dynamic>>(
    ref: ref,
    scope: 'expenses',
    businessId: bizId,
    remoteFetch: () async {
      final response = await apiClient.get('/cash/expenses');
      return (response.data as List?) ?? [];
    },
    decode: (raw) => (raw as List?) ?? [],
  );

  final pendingExpenses = offlineState.queue
      .where((op) => op.type == OfflineOpType.expense && op.businessId == bizId)
      .map((op) => <String, dynamic>{
            'id': op.id,
            'description': '${op.payload['description'] ?? op.summary} (${op.localCode})',
            'amount': op.total,
            'category': op.payload['category'] ?? 'OTROS',
            'expense_date': op.payload['expense_date'] ?? op.createdAt,
            'created_at': op.createdAt,
            '_isOfflinePending': true,
            '_offlineStatus': op.status.name,
            '_offlineError': op.errorMessage,
          })
      .toList()
      .reversed
      .toList();

  return [...pendingExpenses, ...remoteOrCached];
});

final payablesProvider = FutureProvider.autoDispose<List<dynamic>>((ref) async {
  final currentBusiness = ref.watch(currentBusinessProvider);
  if (currentBusiness == null) throw Exception('Waiting for business');
  final bizId = currentBusiness['id']?.toString();
  return fetchWithOfflineCache<List<dynamic>>(
    ref: ref,
    scope: 'payables',
    businessId: bizId,
    remoteFetch: () async {
      final response = await apiClient.get('/debts/?debt_type=PAYABLE');
      return (response.data as List?) ?? [];
    },
    decode: (raw) => (raw as List?) ?? [],
  );
});
