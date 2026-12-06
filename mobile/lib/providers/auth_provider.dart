import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import '../api/api_client.dart';
import 'businesses_provider.dart';
import 'availability_provider.dart';

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ref);
});

class AuthState {
  final bool isLoading;
  final bool isCheckingAuth;
  final bool isAuthenticated;
  final bool isStaffOnly;
  final Map<String, dynamic>? user;
  final String? error;

  AuthState({
    this.isLoading = false,
    this.isCheckingAuth = true,
    this.isAuthenticated = false,
    this.isStaffOnly = false,
    this.user,
    this.error,
  });

  AuthState copyWith({
    bool? isLoading,
    bool? isCheckingAuth,
    bool? isAuthenticated,
    bool? isStaffOnly,
    Map<String, dynamic>? user,
    bool clearUser = false,
    String? error,
  }) {
    return AuthState(
      isLoading: isLoading ?? this.isLoading,
      isCheckingAuth: isCheckingAuth ?? this.isCheckingAuth,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isStaffOnly: isStaffOnly ?? this.isStaffOnly,
      user: clearUser ? null : (user ?? this.user),
      error: error,
    );
  }
}

class AuthNotifier extends StateNotifier<AuthState> {
  final Ref ref;

  AuthNotifier(this.ref) : super(AuthState()) {
    _checkAuth();
  }

  Future<void> _checkAuth() async {
    try {
      final token = await ApiClient.storage.read(key: 'auth_token');
      if (token == null || token.isEmpty) {
        state = state.copyWith(isCheckingAuth: false, isAuthenticated: false, isStaffOnly: false, clearUser: true);
        return;
      }
      ApiClient.memoryAuthToken = token;
      await _loadProfile();
    } catch (_) {
      state = state.copyWith(isCheckingAuth: false);
    }
  }

  Future<bool> _loadProfile() async {
    try {
      final res = await apiClient.get('/auth/me');
      final data = Map<String, dynamic>.from(res.data as Map);
      final staffOnly = data['is_staff_only'] == true;
      state = state.copyWith(
        isCheckingAuth: false,
        isLoading: false,
        isAuthenticated: true,
        isStaffOnly: staffOnly,
        user: data,
      );
      return true;
    } on DioException catch (e) {
      if (e.response?.statusCode == 401) {
        ApiClient.memoryAuthToken = null;
        ApiClient.memoryBusinessId = null;
        await ApiClient.storage.delete(key: 'auth_token');
        await ApiClient.storage.delete(key: 'business_id');
        state = state.copyWith(
          isCheckingAuth: false,
          isLoading: false,
          isAuthenticated: false,
          isStaffOnly: false,
          clearUser: true,
        );
        return false;
      }
      state = state.copyWith(isCheckingAuth: false, isLoading: false, isAuthenticated: true);
      return true;
    } catch (_) {
      state = state.copyWith(isCheckingAuth: false, isLoading: false, isAuthenticated: true);
      return true;
    }
  }

  Future<bool> login(String email, String password) async {
    state = state.copyWith(isLoading: true, error: null);
    try {
      final formData = FormData.fromMap({
        'username': email.trim(),
        'password': password,
      });

      final response = await apiClient.post('/auth/login', data: formData);
      final token = response.data['access_token'];

      ApiClient.memoryAuthToken = token;
      await ApiClient.storage.write(key: 'auth_token', value: token);
      // Limpiar negocio anterior para evitar arrastrar estado de otra sesión
      ApiClient.memoryBusinessId = null;
      await ApiClient.storage.delete(key: 'business_id');
      ref.invalidate(currentBusinessProvider);

      await _loadProfile();
      return true;
    } on DioException catch (e) {
      final detail = e.response?.data is Map ? e.response?.data['detail']?.toString() : null;
      state = state.copyWith(
        isLoading: false,
        isCheckingAuth: false,
        error: detail ?? 'Error de conexión',
      );
      return false;
    } catch (e) {
      state = state.copyWith(isLoading: false, isCheckingAuth: false, error: 'Error inesperado');
      return false;
    }
  }

  Future<void> logout() async {
    ApiClient.memoryAuthToken = null;
    ApiClient.memoryBusinessId = null;
    await ApiClient.storage.delete(key: 'auth_token');
    await ApiClient.storage.delete(key: 'business_id');

    ref.invalidate(currentBusinessProvider);
    ref.invalidate(availabilityProvider);

    state = state.copyWith(
      isAuthenticated: false,
      isStaffOnly: false,
      isCheckingAuth: false,
      clearUser: true,
    );
  }
}
