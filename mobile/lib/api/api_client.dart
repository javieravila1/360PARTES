import 'dart:io' show Platform;
import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class ApiClient {
  static const storage = FlutterSecureStorage();
  static String? memoryBusinessId;
  static String? memoryAuthToken;
  static String activeLanguage = 'es';
  
  static String get baseUrl {
    // Apuntamos todas las plataformas (Web, Android, iOS) al servidor en producción
    return 'https://360partes.cloud/api/v1';
  }

  static Map<String, String> get _clientDeviceHeaders {
    if (kIsWeb) {
      return {'X-Client-Platform': 'WEB_FLUTTER'};
    }
    try {
      if (Platform.isAndroid) {
        return {
          'X-Client-Platform': 'MOBILE_ANDROID',
          'X-Device-Model': 'Android ${Platform.operatingSystemVersion.split(' ').first}',
          'User-Agent': '360PARTES-Mobile/1.1.0 (Android)',
        };
      }
      if (Platform.isIOS) {
        return {
          'X-Client-Platform': 'MOBILE_IOS',
          'X-Device-Model': 'iOS',
          'User-Agent': '360PARTES-Mobile/1.1.0 (iOS)',
        };
      }
    } catch (_) {}
    return {
      'X-Client-Platform': 'MOBILE_ANDROID',
      'User-Agent': '360PARTES-Mobile/1.1.0 (Mobile)',
    };
  }

  final Dio dio;

  ApiClient()
      : dio = Dio(
          BaseOptions(
            baseUrl: baseUrl,
            connectTimeout: const Duration(seconds: 9),
            receiveTimeout: const Duration(seconds: 15),
            sendTimeout: const Duration(seconds: 15),
            headers: _clientDeviceHeaders,
          ),
        ) {
    dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = memoryAuthToken ?? await storage.read(key: 'auth_token');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        
        final businessId = memoryBusinessId ?? await storage.read(key: 'business_id');
        if (businessId != null && !options.headers.containsKey('x-business-id') && !options.headers.containsKey('X-Business-ID')) {
          options.headers['X-Business-ID'] = businessId;
        }
        options.headers['Accept-Language'] = activeLanguage;
        
        return handler.next(options);
      },
      onError: (DioException e, handler) async {
        if (e.response?.statusCode == 401) {
          // Token expirado o inválido
          await storage.delete(key: 'auth_token');
          // Idealmente, redirigir al login aquí (lo manejaremos con Riverpod)
        }
        return handler.next(e);
      },
    ));
  }
}

final apiClient = ApiClient().dio;



