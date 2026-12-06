import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:web_socket_channel/web_socket_channel.dart';
import 'dart:async';
import '../api/api_client.dart';
import 'auth_provider.dart';
import 'availability_provider.dart';
import 'inventory_provider.dart';
import 'sales_provider.dart';
import 'dashboard_provider.dart';

final websocketProvider = Provider<WebSocketChannel?>((ref) {
  final authState = ref.watch(authProvider);
  if (!authState.isAuthenticated) return null;

  final wsBaseUrl = ApiClient.baseUrl.replaceFirst('http', 'ws');
  WebSocketChannel? channel;
  Timer? reconnectTimer;
  Timer? debounceTimer;
  bool disposed = false;

  void connect() {
    if (disposed) return;
    try {
      channel = WebSocketChannel.connect(Uri.parse('$wsBaseUrl/ws'));
      channel!.stream.listen(
        (message) {
          debounceTimer?.cancel();
          debounceTimer = Timer(const Duration(milliseconds: 300), () {
            if (disposed) return;
            if (message.toString() == 'all') {
              ref.read(authProvider.notifier).refreshProfile();
            }
            ref.invalidate(availabilityProvider);
            if (!authState.isStaffOnly) {
              ref.invalidate(inventoryProvider);
              ref.invalidate(salesProvider);
              ref.invalidate(dashboardProvider);
            }
          });
        },
        onError: (e) {
          if (disposed) return;
          reconnectTimer?.cancel();
          reconnectTimer = Timer(const Duration(seconds: 3), connect);
        },
        onDone: () {
          if (disposed) return;
          reconnectTimer?.cancel();
          reconnectTimer = Timer(const Duration(seconds: 3), connect);
        },
      );
    } catch (_) {
      if (!disposed) {
        reconnectTimer?.cancel();
        reconnectTimer = Timer(const Duration(seconds: 4), connect);
      }
    }
  }

  connect();

  ref.onDispose(() {
    disposed = true;
    reconnectTimer?.cancel();
    debounceTimer?.cancel();
    channel?.sink.close();
  });

  return channel;
});
