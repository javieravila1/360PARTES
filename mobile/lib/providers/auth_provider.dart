import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import '../api/api_client.dart';
import '../services/offline_engine.dart';
import 'businesses_provider.dart';
import 'availability_provider.dart';

final authProvider = StateNotifierProvider<AuthNotifier, AuthState>((ref) {
  return AuthNotifier(ref);
});

class AuthState {
  final bool isLoading;
  final bool isCheckingAuth;
  final bool isAuthenticated;
  final bool isSuperAdmin;
  final bool isEmployee;
  final bool isStaffOnly;
  final Map<String, dynamic>? user;
  final String? error;

  AuthState({
    this.isLoading = false,
    this.isCheckingAuth = true,
    this.isAuthenticated = false,
    this.isSuperAdmin = false,
    this.isEmployee = false,
    this.isStaffOnly = false,
    this.user,
    this.error,
  });

  Map<String, dynamic> get tenantConfig {
    final raw = user?['tenant_config'];
    if (raw is Map) return Map<String, dynamic>.from(raw);
    return {};
  }

  Map<String, dynamic> get branding {
    final raw = tenantConfig['branding'];
    if (raw is Map) return Map<String, dynamic>.from(raw);
    return {};
  }

  Map<String, dynamic> get aiSubscription {
    final raw = tenantConfig['ai_subscription'];
    if (raw is Map) return Map<String, dynamic>.from(raw);
    return {};
  }

  Map<String, dynamic> get operationalSettings {
    final raw = tenantConfig['settings'];
    if (raw is Map) return Map<String, dynamic>.from(raw);
    return {};
  }

  Map<String, dynamic> get uiPreferences {
    final raw = user?['ui_preferences'];
    if (raw is Map) return Map<String, dynamic>.from(raw);
    return {};
  }

  bool hasModule(String moduleKey) {
    if (isSuperAdmin) return true;
    const optInModules = {
      'ai_copilot',
      'online_payments',
      'electronic_invoicing',
      'accounting_bridge',
      'geo_maps',
    };
    final mods = tenantConfig['enabled_modules'];
    if (moduleKey == 'ai_copilot') {
      final modOn = mods is Map && mods['ai_copilot'] == true;
      final subOn = aiSubscription['is_active'] == true;
      return modOn && subOn;
    }
    if (mods is Map && mods.containsKey(moduleKey)) {
      return mods[moduleKey] == true;
    }
    return !optInModules.contains(moduleKey);
  }

  bool hasPermission(String resource, String action) {
    if (isSuperAdmin) return true;
    final perms = tenantConfig['permissions_matrix'];
    if (perms is Map && perms[resource] is Map) {
      final resMap = perms[resource] as Map;
      if (resMap.containsKey(action)) {
        return resMap[action] == true;
      }
    }
    return true;
  }

  bool get canUseCopilot {
    if (!isAuthenticated) return false;
    if (isSuperAdmin) return true;
    return hasModule('ai_copilot') && hasPermission('ai_copilot', 'view');
  }

  bool get mustChangePassword => user?['must_change_password'] == true;

  bool get privacyPolicyAccepted => user?['privacy_policy_accepted'] != false;

  String get privacyPolicyVersion =>
      user?['privacy_policy_version']?.toString() ?? '2026.1';

  String get displayName {
    final full =
        '${user?['first_name'] ?? ''} ${user?['last_name'] ?? ''}'.trim();
    if (full.isNotEmpty) return full;
    return user?['email']?.toString() ?? 'Usuario';
  }

  AuthState copyWith({
    bool? isLoading,
    bool? isCheckingAuth,
    bool? isAuthenticated,
    bool? isSuperAdmin,
    bool? isEmployee,
    bool? isStaffOnly,
    Map<String, dynamic>? user,
    bool clearUser = false,
    String? error,
  }) {
    return AuthState(
      isLoading: isLoading ?? this.isLoading,
      isCheckingAuth: isCheckingAuth ?? this.isCheckingAuth,
      isAuthenticated: isAuthenticated ?? this.isAuthenticated,
      isSuperAdmin: isSuperAdmin ?? this.isSuperAdmin,
      isEmployee: isEmployee ?? this.isEmployee,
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
        state = state.copyWith(
          isCheckingAuth: false,
          isAuthenticated: false,
          isSuperAdmin: false,
          isEmployee: false,
          isStaffOnly: false,
          clearUser: true,
        );
        return;
      }
      ApiClient.memoryAuthToken = token;
      // Hidratación instantánea desde caché local para arrancar sin internet sin pantallas vacías
      final cachedUser = await OfflineStore.loadUserProfile();
      if (cachedUser != null) {
        final superAdmin = cachedUser['is_superadmin'] == true;
        final employee = !superAdmin && cachedUser['is_employee'] == true;
        final staffOnly = !superAdmin && cachedUser['is_staff_only'] == true;
        state = state.copyWith(
          isCheckingAuth: false,
          isAuthenticated: true,
          isSuperAdmin: superAdmin,
          isEmployee: employee,
          isStaffOnly: staffOnly,
          user: cachedUser,
        );
      }
      final cachedBiz = await OfflineStore.loadActiveBusiness();
      if (cachedBiz != null && cachedBiz['id'] != null && ref.read(currentBusinessProvider) == null) {
        await ref
            .read(currentBusinessProvider.notifier)
            .setBusiness(cachedBiz['id'].toString(), cachedBiz);
      }
      await refreshProfile();
    } catch (_) {
      state = state.copyWith(isCheckingAuth: false);
    }
  }

  Future<bool> refreshProfile() async {
    try {
      final res = await apiClient.get('/auth/me');
      final data = Map<String, dynamic>.from(res.data as Map);
      await OfflineStore.saveUserProfile(data);
      final superAdmin = data['is_superadmin'] == true;
      final employee = !superAdmin && data['is_employee'] == true;
      final staffOnly = !superAdmin && data['is_staff_only'] == true;
      state = state.copyWith(
        isCheckingAuth: false,
        isLoading: false,
        isAuthenticated: true,
        isSuperAdmin: superAdmin,
        isEmployee: employee,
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
        await OfflineStore.clearSessionCaches(keepPendingQueue: true);
        state = state.copyWith(
          isCheckingAuth: false,
          isLoading: false,
          isAuthenticated: false,
          isSuperAdmin: false,
          isEmployee: false,
          isStaffOnly: false,
          clearUser: true,
        );
        return false;
      }
      // Sin conexión: mantener el perfil cacheado y operar offline con normalidad
      final cachedUser = state.user ?? await OfflineStore.loadUserProfile();
      final superAdmin = cachedUser?['is_superadmin'] == true;
      final employee = !superAdmin && cachedUser?['is_employee'] == true;
      final staffOnly = !superAdmin && cachedUser?['is_staff_only'] == true;
      state = state.copyWith(
        isCheckingAuth: false,
        isLoading: false,
        isAuthenticated: true,
        isSuperAdmin: superAdmin,
        isEmployee: employee,
        isStaffOnly: staffOnly,
        user: cachedUser,
      );
      return true;
    } catch (_) {
      final cachedUser = state.user ?? await OfflineStore.loadUserProfile();
      state = state.copyWith(
        isCheckingAuth: false,
        isLoading: false,
        isAuthenticated: true,
        user: cachedUser,
      );
      return true;
    }
  }

  Future<bool> acceptPrivacyPolicy() async {
    try {
      await apiClient.post('/auth/accept-privacy');
      await refreshProfile();
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<bool> login(
    String email,
    String password, {
    bool acceptedPrivacy = false,
  }) async {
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
      ApiClient.memoryBusinessId = null;
      await ApiClient.storage.delete(key: 'business_id');
      ref.invalidate(currentBusinessProvider);

      if (acceptedPrivacy) {
        try {
          await apiClient.post('/auth/accept-privacy');
        } catch (_) {}
      }

      await refreshProfile();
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
    await OfflineStore.clearSessionCaches(keepPendingQueue: true);

    ref.invalidate(currentBusinessProvider);
    ref.invalidate(availabilityProvider);

    state = state.copyWith(
      isAuthenticated: false,
      isSuperAdmin: false,
      isEmployee: false,
      isStaffOnly: false,
      isCheckingAuth: false,
      clearUser: true,
    );
  }
}
