import 'dart:io';

import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:mobile/services/offline_engine.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  test('OfflineStore detects network vs 4xx validation errors accurately', () {
    expect(
      OfflineStore.isNetworkError(const SocketException('No route to host')),
      isTrue,
    );
    expect(
      OfflineStore.isNetworkError(
        DioException(
          requestOptions: RequestOptions(path: '/sales/'),
          type: DioExceptionType.connectionTimeout,
        ),
      ),
      isTrue,
    );
    expect(
      OfflineStore.isNetworkError(
        DioException(
          requestOptions: RequestOptions(path: '/sales/'),
          type: DioExceptionType.badResponse,
          response: Response(
            requestOptions: RequestOptions(path: '/sales/'),
            statusCode: 503,
          ),
        ),
      ),
      isTrue,
    );
    expect(
      OfflineStore.isNetworkError(
        DioException(
          requestOptions: RequestOptions(path: '/sales/'),
          type: DioExceptionType.badResponse,
          response: Response(
            requestOptions: RequestOptions(path: '/sales/'),
            statusCode: 400,
          ),
        ),
      ),
      isFalse,
    );
  });

  test('OfflineStore persists queue and deducts cached inventory optimistically', () async {
    const bizId = 'biz-123';
    await OfflineStore.putCache(
      'inventory',
      [
        {
          'id': 'prod-1',
          'name': 'Pastillas de Freno',
          'current_stock': 5,
          'batches': [
            {'id': 'batch-a', 'current_stock': 5},
          ],
        },
      ],
      businessId: bizId,
    );

    await OfflineStore.applyOptimisticStockDeduction(bizId, [
      {'product_id': 'prod-1', 'batch_id': 'batch-a', 'quantity': 2},
    ]);

    final cached = await OfflineStore.getCache('inventory', businessId: bizId) as List;
    final prod = cached.first as Map;
    expect(prod['current_stock'], 3.0);
    expect((prod['batches'] as List).first['current_stock'], 3.0);

    final op = PendingOfflineOp(
      id: 'op_1',
      localCode: 'OFF-1234',
      type: OfflineOpType.sale,
      businessId: bizId,
      businessName: 'Sede Centro',
      endpoint: '/sales/',
      payload: {'total': 90000},
      total: 90000,
      summary: '1 producto · EFECTIVO',
      createdAt: '2026-12-20T12:00:00Z',
    );
    await OfflineStore.saveQueue([op]);
    final loaded = await OfflineStore.loadQueue();
    expect(loaded.length, 1);
    expect(loaded.first.localCode, 'OFF-1234');
    expect(loaded.first.businessId, bizId);
  });
}
