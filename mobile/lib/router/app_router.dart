import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../providers/auth_provider.dart';
import '../screens/login_screen.dart';
import '../screens/forgot_password_screen.dart';
import '../screens/reset_password_screen.dart';
import '../screens/main_navigation_screen.dart';
import '../screens/business_select_screen.dart';
import '../screens/availability_screen.dart';
import '../screens/staff_management_screen.dart';
import '../screens/superadmin_screen.dart';
import '../providers/businesses_provider.dart';
import '../screens/product_form_screen.dart';
import '../screens/sales_history_screen.dart';
import '../screens/expenses_screen.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authProvider);
  final currentBusiness = ref.watch(currentBusinessProvider);

  return GoRouter(
    initialLocation: '/',
    redirect: (context, state) {
      final isAuth = authState.isAuthenticated;
      final isLoggingIn = state.matchedLocation == '/login';
      final isForgot = state.matchedLocation == '/forgot-password';
      final isReset = state.matchedLocation == '/reset-password';
      final isBusinessSelect = state.matchedLocation == '/businesses';
      final isAvailability = state.matchedLocation == '/availability';
      final isStaffMgmt = state.matchedLocation == '/staff';
      final isSuperAdminRoute = state.matchedLocation == '/superadmin';
      final isAuthRoute = isLoggingIn || isForgot || isReset;

      if (!isAuth && !isAuthRoute) return '/login';

      // SuperAdmin: al iniciar sesión entra directo a /superadmin, pero puede acceder a cualquier ruta
      if (isAuth && authState.isSuperAdmin) {
        if (isAuthRoute) return '/superadmin';
        if (currentBusiness == null &&
            !isSuperAdminRoute &&
            !isBusinessSelect &&
            !isAvailability &&
            !isStaffMgmt) {
          return '/superadmin';
        }
        return null;
      }

      // Bloquear /superadmin a usuarios no-superadmin
      if (isAuth && isSuperAdminRoute && !authState.isSuperAdmin) {
        return authState.isStaffOnly ? '/availability' : '/businesses';
      }

      // Rol Encargado (solo lectura de disponibilidad): restringir exclusivamente a /availability
      if (isAuth && authState.isStaffOnly) {
        if (!isAvailability) return '/availability';
        return null;
      }

      if (isAuth && isAuthRoute) return '/businesses';
      if (isAuth && currentBusiness == null && !isBusinessSelect && !isAvailability && !isStaffMgmt) {
        return '/businesses';
      }

      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/forgot-password',
        builder: (context, state) => const ForgotPasswordScreen(),
      ),
      GoRoute(
        path: '/reset-password',
        builder: (context, state) {
          final email = state.extra as String? ?? '';
          return ResetPasswordScreen(initialEmail: email);
        },
      ),
      GoRoute(
        path: '/superadmin',
        builder: (context, state) => const SuperAdminScreen(),
      ),
      GoRoute(
        path: '/',
        builder: (context, state) => const MainNavigationScreen(),
      ),
      GoRoute(
        path: '/businesses',
        builder: (context, state) => const BusinessSelectScreen(),
      ),
      GoRoute(
        path: '/availability',
        builder: (context, state) => const AvailabilityScreen(),
      ),
      GoRoute(
        path: '/staff',
        builder: (context, state) => const StaffManagementScreen(),
      ),
      GoRoute(
        path: '/product-form',
        builder: (context, state) => const ProductFormScreen(),
      ),
      GoRoute(
        path: '/sales-history',
        builder: (context, state) => const SalesHistoryScreen(),
      ),
      GoRoute(
        path: '/expenses',
        builder: (context, state) => const ExpensesScreen(),
      ),
    ],
  );
});
