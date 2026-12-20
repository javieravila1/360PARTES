import 'dart:async';

import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../api/api_client.dart';
import '../services/offline_engine.dart';
import 'dashboard_provider.dart';
import 'expenses_provider.dart';
import 'inventory_provider.dart';
import 'sales_provider.dart';

class OfflineSyncState {
  final bool isOnline;
  final bool isSyncing;
  final List<PendingOfflineOp> queue;
  final DateTime? lastSyncedAt;
  final String? lastSyncMessage;

  const OfflineSyncState({
    this.isOnline = true,
    this.isSyncing = false,
    this.queue = const [],
    this.lastSyncedAt,
    this.lastSyncMessage,
  });

  int get pendingCount =>
      queue.where((op) => op.status != OfflineOpStatus.conflict).length;

  int get conflictCount =>
      queue.where((op) => op.status == OfflineOpStatus.conflict).length;

  int get totalQueued => queue.length;

  OfflineSyncState copyWith({
    bool? isOnline,
    bool? isSyncing,
    List<PendingOfflineOp>? queue,
    DateTime? lastSyncedAt,
    String? lastSyncMessage,
    bool clearMessage = false,
  }) {
    return OfflineSyncState(
      isOnline: isOnline ?? this.isOnline,
      isSyncing: isSyncing ?? this.isSyncing,
      queue: queue ?? this.queue,
      lastSyncedAt: lastSyncedAt ?? this.lastSyncedAt,
      lastSyncMessage: clearMessage ? null : (lastSyncMessage ?? this.lastSyncMessage),
    );
  }
}

class OfflineSyncNotifier extends StateNotifier<OfflineSyncState> {
  final Ref ref;
  StreamSubscription<List<ConnectivityResult>>? _connSub;
  Timer? _retryTimer;
  bool _syncLock = false;

  OfflineSyncNotifier(this.ref) : super(const OfflineSyncState()) {
    _init();
  }

  Future<void> _init() async {
    final queue = await OfflineStore.loadQueue();
    final lastSync = await OfflineStore.getLastSync();
    final initialResults = await Connectivity().checkConnectivity();
    final online = _hasConnection(initialResults);

    state = state.copyWith(
      isOnline: online,
      queue: queue,
      lastSyncedAt: lastSync,
    );

    _connSub = Connectivity().onConnectivityChanged.listen((results) {
      final nowOnline = _hasConnection(results);
      final wasOffline = !state.isOnline;
      state = state.copyWith(isOnline: nowOnline);
      if (nowOnline && (wasOffline || state.pendingCount > 0)) {
        syncQueue();
      }
    });

    // Reintento automático cada 45s si hay operaciones pendientes y conexión activa
    _retryTimer = Timer.periodic(const Duration(seconds: 45), (_) {
      if (state.isOnline && state.pendingCount > 0 && !_syncLock) {
        syncQueue();
      }
    });

    if (online && queue.any((q) => q.status == OfflineOpStatus.pending)) {
      Future.delayed(const Duration(seconds: 2), () {
        if (mounted) syncQueue();
      });
    }
  }

  bool _hasConnection(List<ConnectivityResult> results) {
    if (results.isEmpty) return false;
    return results.any((r) => r != ConnectivityResult.none);
  }

  void markOffline() {
    if (state.isOnline) {
      state = state.copyWith(isOnline: false);
    }
  }

  void markOnline() {
    if (!state.isOnline) {
      state = state.copyWith(isOnline: true);
    }
  }

  Future<PendingOfflineOp> enqueueSale({
    required String businessId,
    required String businessName,
    required Map<String, dynamic> payload,
    required double total,
    required String summary,
  }) async {
    final localCode = OfflineStore.generateLocalCode('OFF');
    final enrichedPayload = Map<String, dynamic>.from(payload);
    final existingNotes = enrichedPayload['notes']?.toString() ?? '';
    enrichedPayload['notes'] =
        '${existingNotes.isNotEmpty ? '$existingNotes · ' : ''}Sincronizada Offline ($localCode)';

    final op = PendingOfflineOp(
      id: OfflineStore.generateOpId(),
      localCode: localCode,
      type: OfflineOpType.sale,
      businessId: businessId,
      businessName: businessName,
      endpoint: '/sales/',
      payload: enrichedPayload,
      total: total,
      summary: summary,
      createdAt: DateTime.now().toIso8601String(),
    );

    final nextQueue = [...state.queue, op];
    await OfflineStore.saveQueue(nextQueue);
    final details = ((payload['details'] as List?) ?? [])
        .whereType<Map>()
        .map((m) => Map<String, dynamic>.from(m))
        .toList();
    await OfflineStore.applyOptimisticStockDeduction(businessId, details);

    state = state.copyWith(
      isOnline: false,
      queue: nextQueue,
      lastSyncMessage: 'Venta $localCode guardada en el dispositivo (pendiente de sincronizar).',
    );
    ref.invalidate(inventoryProvider);
    ref.invalidate(salesProvider);
    return op;
  }

  Future<PendingOfflineOp> enqueueExpense({
    required String businessId,
    required String businessName,
    required Map<String, dynamic> payload,
    required double total,
    required String summary,
  }) async {
    final localCode = OfflineStore.generateLocalCode('GAS');
    final op = PendingOfflineOp(
      id: OfflineStore.generateOpId(),
      localCode: localCode,
      type: OfflineOpType.expense,
      businessId: businessId,
      businessName: businessName,
      endpoint: '/cash/expenses',
      payload: payload,
      total: total,
      summary: summary,
      createdAt: DateTime.now().toIso8601String(),
    );

    final nextQueue = [...state.queue, op];
    await OfflineStore.saveQueue(nextQueue);
    state = state.copyWith(
      isOnline: false,
      queue: nextQueue,
      lastSyncMessage: 'Gasto $localCode guardado offline.',
    );
    ref.invalidate(expensesProvider);
    return op;
  }

  Future<int> syncQueue({bool includeConflicts = false}) async {
    if (_syncLock) return 0;
    final currentQueue = List<PendingOfflineOp>.from(state.queue);
    final targets = currentQueue.where((op) {
      if (includeConflicts) return true;
      return op.status != OfflineOpStatus.conflict;
    }).toList();
    if (targets.isEmpty) return 0;

    _syncLock = true;
    state = state.copyWith(isSyncing: true, clearMessage: true);

    int syncedCount = 0;
    final remaining = <PendingOfflineOp>[];
    bool hitNetworkFailure = false;

    for (final op in currentQueue) {
      final shouldAttempt = includeConflicts || op.status != OfflineOpStatus.conflict;
      if (!shouldAttempt || hitNetworkFailure) {
        remaining.add(op);
        continue;
      }

      try {
        await apiClient.post(
          op.endpoint,
          data: op.payload,
          options: Options(
            headers: {
              'X-Business-ID': op.businessId,
            },
          ),
        );
        syncedCount++;
      } on DioException catch (e) {
        if (OfflineStore.isNetworkError(e)) {
          hitNetworkFailure = true;
          remaining.add(
            op.copyWith(
              status: OfflineOpStatus.pending,
              attempts: op.attempts + 1,
            ),
          );
        } else {
          // Error 4xx del servidor (ej. stock agotado por otro cajero): marcar conflicto sin perder el registro
          final detail = e.response?.data is Map
              ? e.response?.data['detail']?.toString()
              : e.message;
          remaining.add(
            op.copyWith(
              status: OfflineOpStatus.conflict,
              attempts: op.attempts + 1,
              errorMessage: detail ?? 'Error de validación en el servidor (${e.response?.statusCode})',
            ),
          );
        }
      } catch (e) {
        if (OfflineStore.isNetworkError(e)) {
          hitNetworkFailure = true;
          remaining.add(op.copyWith(status: OfflineOpStatus.pending, attempts: op.attempts + 1));
        } else {
          remaining.add(
            op.copyWith(
              status: OfflineOpStatus.conflict,
              attempts: op.attempts + 1,
              errorMessage: e.toString(),
            ),
          );
        }
      }
    }

    await OfflineStore.saveQueue(remaining);
    if (syncedCount > 0) {
      await OfflineStore.setLastSyncNow();
      ref.invalidate(dashboardProvider);
      ref.invalidate(inventoryProvider);
      ref.invalidate(salesProvider);
      ref.invalidate(expensesProvider);
    }

    final now = syncedCount > 0 ? DateTime.now() : state.lastSyncedAt;
    state = state.copyWith(
      isOnline: !hitNetworkFailure,
      isSyncing: false,
      queue: remaining,
      lastSyncedAt: now,
      lastSyncMessage: syncedCount > 0
          ? '$syncedCount operación${syncedCount == 1 ? '' : 'es'} sincronizada${syncedCount == 1 ? '' : 's'} con el servidor.'
          : hitNetworkFailure
              ? 'Sin señal todavía. Tus operaciones siguen seguras en el dispositivo.'
              : null,
    );

    _syncLock = false;
    return syncedCount;
  }

  Future<void> retrySingle(String opId) async {
    final updated = state.queue
        .map((op) => op.id == opId
            ? op.copyWith(status: OfflineOpStatus.pending, clearError: true)
            : op)
        .toList();
    await OfflineStore.saveQueue(updated);
    state = state.copyWith(queue: updated);
    await syncQueue();
  }

  Future<void> discardOp(String opId) async {
    final updated = state.queue.where((op) => op.id != opId).toList();
    await OfflineStore.saveQueue(updated);
    state = state.copyWith(queue: updated);
    ref.invalidate(salesProvider);
    ref.invalidate(expensesProvider);
  }

  @override
  void dispose() {
    _connSub?.cancel();
    _retryTimer?.cancel();
    super.dispose();
  }
}

final offlineSyncProvider =
    StateNotifierProvider<OfflineSyncNotifier, OfflineSyncState>((ref) {
  return OfflineSyncNotifier(ref);
});

/// Helper genérico Network-First con fallback instantáneo a caché local cuando cae internet.
Future<T> fetchWithOfflineCache<T>({
  required Ref ref,
  required String scope,
  String? businessId,
  required Future<T> Function() remoteFetch,
  required T Function(dynamic raw) decode,
}) async {
  try {
    final fresh = await remoteFetch();
    ref.read(offlineSyncProvider.notifier).markOnline();
    await OfflineStore.putCache(scope, fresh, businessId: businessId);
    return fresh;
  } catch (e) {
    if (OfflineStore.isNetworkError(e)) {
      ref.read(offlineSyncProvider.notifier).markOffline();
      final cached = await OfflineStore.getCache(scope, businessId: businessId);
      if (cached != null) {
        return decode(cached);
      }
      throw Exception('Sin conexión a internet y sin copia local guardada aún.');
    }
    rethrow;
  }
}
