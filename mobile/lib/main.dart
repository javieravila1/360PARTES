import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'providers/auth_provider.dart';
import 'router/app_router.dart';

void main() {
  runApp(const ProviderScope(child: MyApp()));
}

Color? _parseHexColor(String? hex) {
  if (hex == null || hex.trim().isEmpty) return null;
  final cleaned = hex.trim().replaceFirst('#', '');
  if (cleaned.length != 6 && cleaned.length != 8) return null;
  final full = cleaned.length == 6 ? 'FF$cleaned' : cleaned;
  final val = int.tryParse(full, radix: 16);
  return val != null ? Color(val) : null;
}

ThemeData _buildTheme(Brightness brightness, {Color? brandColor}) {
  final isDark = brightness == Brightness.dark;
  final bg = isDark ? const Color(0xFF0B1120) : const Color(0xFFF8FAFC);
  final surface = isDark ? const Color(0xFF111827) : Colors.white;
  final border = isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0);
  final primary = brandColor ?? (isDark ? const Color(0xFFE2E8F0) : const Color(0xFF1E293B));
  final onPrimary = primary.computeLuminance() > 0.55 ? const Color(0xFF0F172A) : Colors.white;
  final text = isDark ? const Color(0xFFF1F5F9) : const Color(0xFF0F172A);

  final scheme = ColorScheme.fromSeed(
    seedColor: brandColor ?? const Color(0xFF1E293B),
    brightness: brightness,
  ).copyWith(
    primary: primary,
    onPrimary: onPrimary,
    surface: bg,
    onSurface: text,
    outlineVariant: border,
  );

  final base = ThemeData(brightness: brightness, useMaterial3: true);
  final textTheme = GoogleFonts.interTextTheme(base.textTheme)
      .apply(bodyColor: text, displayColor: text);

  OutlineInputBorder inputBorder(Color c, [double w = 1]) => OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: c, width: w),
      );

  return base.copyWith(
    colorScheme: scheme,
    scaffoldBackgroundColor: bg,
    textTheme: textTheme,
    dividerColor: border,
    splashFactory: InkRipple.splashFactory,
    appBarTheme: AppBarTheme(
      backgroundColor: bg,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      iconTheme: IconThemeData(color: text),
      titleTextStyle: GoogleFonts.inter(
          color: text, fontSize: 20, fontWeight: FontWeight.w700, letterSpacing: -0.3),
    ),
    cardTheme: CardThemeData(
      color: surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(18),
        side: BorderSide(color: border),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
      border: inputBorder(border),
      enabledBorder: inputBorder(border),
      focusedBorder: inputBorder(primary, 1.5),
      errorBorder: inputBorder(const Color(0xFFB91C1C)),
      focusedErrorBorder: inputBorder(const Color(0xFFB91C1C), 1.5),
      labelStyle: TextStyle(color: text.withValues(alpha: 0.55)),
      hintStyle: TextStyle(color: text.withValues(alpha: 0.4)),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: primary,
        foregroundColor: onPrimary,
        elevation: 0,
        shadowColor: Colors.transparent,
        minimumSize: const Size(0, 52),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        textStyle: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.w600),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: primary,
        foregroundColor: onPrimary,
        minimumSize: const Size(0, 52),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        textStyle: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.w600),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: text,
        minimumSize: const Size(0, 52),
        side: BorderSide(color: border),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
        textStyle: GoogleFonts.inter(fontSize: 15, fontWeight: FontWeight.w600),
      ),
    ),
    floatingActionButtonTheme: FloatingActionButtonThemeData(
      backgroundColor: primary,
      foregroundColor: onPrimary,
      elevation: 0,
      highlightElevation: 0,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: surface,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
    ),
    bottomSheetTheme: BottomSheetThemeData(
      backgroundColor: surface,
      surfaceTintColor: Colors.transparent,
      shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      backgroundColor: isDark ? const Color(0xFFE2E8F0) : const Color(0xFF1E293B),
      contentTextStyle:
          TextStyle(color: isDark ? const Color(0xFF0F172A) : Colors.white),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: surface,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      height: 68,
      indicatorColor: isDark ? const Color(0xFF1F2A3D) : const Color(0xFFE2E8F0),
      labelTextStyle: WidgetStatePropertyAll(
          GoogleFonts.inter(fontSize: 11, fontWeight: FontWeight.w600)),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: surface,
      side: BorderSide(color: border),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
    ),
  );
}

class MyApp extends ConsumerWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final authState = ref.watch(authProvider);
    final branding = authState.branding;
    final brandName = branding['brand_name']?.toString();
    final customHex = branding['primary_color']?.toString();
    // Usar el color personalizado del dueño si es distinto al default genérico o si está autenticado
    final brandColor = authState.isAuthenticated ? _parseHexColor(customHex) : null;

    return MaterialApp.router(
      title: (brandName != null && brandName.isNotEmpty) ? brandName : '360PARTES Mobile',
      debugShowCheckedModeBanner: false,
      themeMode: ThemeMode.system,
      theme: _buildTheme(Brightness.light, brandColor: brandColor),
      darkTheme: _buildTheme(Brightness.dark, brandColor: brandColor),
      routerConfig: router,
    );
  }
}
