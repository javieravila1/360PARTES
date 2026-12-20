import 'dart:convert';
import 'dart:io';
import 'dart:math';

import 'package:dio/dio.dart';
import 'package:shared_preferences/shared_preferences.dart';

enum OfflineOpType { sale, expense }

enum OfflineOpStatus { pending, syncing, conflict }

class PendingOfflineOp {
  final String id;
  final String localCode;
  final OfflineOpType type;
  final String businessId;
  final String businessName;
  final String endpoint;
  final Map<String, dynamic> payload;
  final double total;
  final String summary;
  final String createdAt;
  final OfflineOpStatus status;
  final int attempts;
  final String? errorMessage;

  const PendingOfflineOp({
    required this.id,
    required this.localCode,
    required this.type,
    required this.businessId,
    required this.businessName,
    required this.endpoint,
    required this.payload,
    required this.total,
    required this.summary,
    required this.createdAt,
    this.status = OfflineOpStatus.pending,
    this.attempts = 0,
    this.errorMessage,
  });

  PendingOfflineOp copyWith({
    OfflineOpStatus? status,
    int? attempts,
    String? errorMessage,
    bool clearError = false,
  }) {
    return PendingOfflineOp(
      id: id,
      localCode: localCode,
      type: type,
      businessId: businessId,
      businessName: businessName,
      endpoint: endpoint,
      payload: payload,
      total: total,
      summary: summary,
      createdAt: createdAt,
      status: status ?? this.status,
      attempts: attempts ?? this.attempts,
      errorMessage: clearError ? null : (errorMessage ?? this.errorMessage),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'localCode': localCode,
        'type': type.name,
        'businessId': businessId,
        'businessName': businessName,
        'endpoint': endpoint,
        'payload': payload,
        'total': total,
        'summary': summary,
        'createdAt': createdAt,
        'status': status.name,
        'attempts': attempts,
        'errorMessage': errorMessage,
      };

  factory PendingOfflineOp.fromJson(Map<String, dynamic> json) {
    final typeName = json['type']?.toString() ?? 'sale';
    final statusName = json['status']?.toString() ?? 'pending';
    return PendingOfflineOp(
      id: json['id']?.toString() ?? '',
      localCode: json['localCode']?.toString() ?? 'OFF-0000',
      type: OfflineOpType.values.firstWhere(
        (e) => e.name == typeName,
        orElse: () => OfflineOpType.sale,
      ),
      businessId: json['businessId']?.toString() ?? '',
      businessName: json['businessName']?.toString() ?? 'Sede',
      endpoint: json['endpoint']?.toString() ?? '/sales/',
      payload: Map<String, dynamic>.from((json['payload'] as Map?) ?? {}),
      total: (json['total'] is num)
          ? (json['total'] as num).toDouble()
          : double.tryParse(json['total']?.toString() ?? '0') ?? 0.0,
      summary: json['summary']?.toString() ?? '',
      createdAt: json['createdAt']?.toString() ?? DateTime.now().toIso8601String(),
      status: OfflineOpStatus.values.firstWhere(
        (e) => e.name == statusName,
        orElse: () => OfflineOpStatus.pending,
      ),
      attempts: (json['attempts'] is num) ? (json['attempts'] as num).toInt() : 0,
      errorMessage: json['errorMessage']?.toString(),
    );
  }
}

class OfflineStore {
  static const _queueKey = 'offline_ops_queue_v1';
  static const _userCacheKey = 'offline_user_profile_v1';
  static const _activeBizCacheKey = 'offline_active_business_v1';
  static const _lastSyncKey = 'offline_last_sync_iso_v1';
  static const _cachePrefix = 'offline_cache_v1::';

  static SharedPreferences? _prefs;

  static Future<SharedPreferences> _instance() async {
    _prefs ??= await SharedPreferences.getInstance();
    return _prefs!;
  }

  static bool isNetworkError(Object error) {
    if (error is SocketException || error is HandshakeException) return true;
    if (error is DioException) {
      switch (error.type) {
        case DioExceptionType.connectionTimeout:
        case DioExceptionType.sendTimeout:
        case DioExceptionType.receiveTimeout:
        case DioExceptionType.connectionError:
          return true;
        case DioExceptionType.unknown:
          return error.error is SocketException ||
              error.error is HandshakeException ||
              error.response == null;
        case DioExceptionType.badResponse:
          final code = error.response?.statusCode ?? 0;
          return code == 502 || code == 503 || code == 504;
        default:
          return false;
      }
    }
    return false;
  }

  static String _buildCacheKey(String scope, [String? businessId]) {
    return '$_cachePrefix$scope::${businessId ?? 'global'}';
  }

  static Future<void> putCache(String scope, dynamic data, {String? businessId}) async {
    try {
      final prefs = await _instance();
      final envelope = jsonEncode({
        'savedAt': DateTime.now().toIso8601String(),
        'data': data,
      });
      await prefs.setString(_buildCacheKey(scope, businessId), envelope);
    } catch (_) {
      // No interrumpir flujo principal si falla persistencia secundaria
    }
  }

  static Future<dynamic> getCache(String scope, {String? businessId}) async {
    try {
      final prefs = await _instance();
      final raw = prefs.getString(_buildCacheKey(scope, businessId));
      if (raw == null || raw.isEmpty) return null;
      final decoded = jsonDecode(raw);
      if (decoded is Map && decoded.containsKey('data')) {
        return decoded['data'];
      }
      return decoded;
    } catch (_) {
      return null;
    }
  }

  static Future<void> saveUserProfile(Map<String, dynamic> user) async {
    try {
      final prefs = await _instance();
      await prefs.setString(_userCacheKey, jsonEncode(user));
    } catch (_) {}
  }

  static Future<Map<String, dynamic>?> loadUserProfile() async {
    try {
      final prefs = await _instance();
      final raw = prefs.getString(_userCacheKey);
      if (raw == null || raw.isEmpty) return null;
      final decoded = jsonDecode(raw);
      if (decoded is Map) return Map<String, dynamic>.from(decoded);
      return null;
    } catch (_) {
      return null;
    }
  }

  static Future<void> saveActiveBusiness(Map<String, dynamic> business) async {
    try {
      final prefs = await _instance();
      await prefs.setString(_activeBizCacheKey, jsonEncode(business));
    } catch (_) {}
  }

  static Future<Map<String, dynamic>?> loadActiveBusiness() async {
    try {
      final prefs = await _instance();
      final raw = prefs.getString(_activeBizCacheKey);
      if (raw == null || raw.isEmpty) return null;
      final decoded = jsonDecode(raw);
      if (decoded is Map) return Map<String, dynamic>.from(decoded);
      return null;
    } catch (_) {
      return null;
    }
  }

  static Future<void> setLastSyncNow() async {
    try {
      final prefs = await _instance();
      await prefs.setString(_lastSyncKey, DateTime.now().toIso8601String());
    } catch (_) {}
  }

  static Future<DateTime?> getLastSync() async {
    try {
      final prefs = await _instance();
      final raw = prefs.getString(_lastSyncKey);
      if (raw == null || raw.isEmpty) return null;
      return DateTime.tryParse(raw);
    } catch (_) {
      return null;
    }
  }

  static Future<void> clearSessionCaches({bool keepPendingQueue = true}) async {
    try {
      final prefs = await _instance();
      await prefs.remove(_userCacheKey);
      await prefs.remove(_activeBizCacheKey);
      final keys = prefs.getKeys().toList();
      for (final k in keys) {
        if (k.startsWith(_cachePrefix)) {
          await prefs.remove(k);
        }
      }
      if (!keepPendingQueue) {
        await prefs.remove(_queueKey);
      }
    } catch (_) {}
  }

  static Future<List<PendingOfflineOp>> loadQueue() async {
    try {
      final prefs = await _instance();
      final raw = prefs.getString(_queueKey);
      if (raw == null || raw.isEmpty) return [];
      final list = jsonDecode(raw);
      if (list is! List) return [];
      return list
          .whereType<Map>()
          .map((m) => PendingOfflineOp.fromJson(Map<String, dynamic>.from(m)))
          .toList();
    } catch (_) {
      return [];
    }
  }

  static Future<void> saveQueue(List<PendingOfflineOp> ops) async {
    final prefs = await _instance();
    await prefs.setString(_queueKey, jsonEncode(ops.map((e) => e.toJson()).toList()));
  }

  static String generateLocalCode(String prefix) {
    final rand = Random();
    final numPart = (1000 + rand.nextInt(9000)).toString();
    return '$prefix-$numPart';
  }

  static String generateOpId() {
    final now = DateTime.now().microsecondsSinceEpoch;
    final rand = Random().nextInt(999999);
    return 'op_${now}_$rand';
  }

  /// Descuenta el stock de forma optimista en la caché local del inventario
  /// para evitar sobreventa mientras el teléfono opera sin internet.
  static Future<void> applyOptimisticStockDeduction(
    String businessId,
    List<Map<String, dynamic>> details,
  ) async {
    final cached = await getCache('inventory', businessId: businessId);
    if (cached is! List) return;

    final updated = cached.map((item) {
      if (item is! Map) return item;
      final prod = Map<String, dynamic>.from(item);
      final prodId = prod['id']?.toString();
      if (prodId == null) return prod;

      double deductedTotal = 0;
      for (final d in details) {
        if (d['product_id']?.toString() == prodId) {
          final qty = (d['quantity'] is num)
              ? (d['quantity'] as num).toDouble()
              : double.tryParse(d['quantity']?.toString() ?? '0') ?? 0;
          deductedTotal += qty;

          final batchId = d['batch_id']?.toString();
          if (batchId != null && prod['batches'] is List) {
            prod['batches'] = (prod['batches'] as List).map((b) {
              if (b is! Map) return b;
              final bm = Map<String, dynamic>.from(b);
              if (bm['id']?.toString() == batchId) {
                final cur = double.tryParse(bm['current_stock']?.toString() ?? '0') ?? 0;
                bm['current_stock'] = max(0.0, cur - qty);
              }
              return bm;
            }).toList();
          }
        }
      }

      if (deductedTotal > 0) {
        final cur = double.tryParse(prod['current_stock']?.toString() ?? '0') ?? 0;
        prod['current_stock'] = max(0.0, cur - deductedTotal);
      }
      return prod;
    }).toList();

    await putCache('inventory', updated, businessId: businessId);
  }
}
