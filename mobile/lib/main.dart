import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';
import 'l10n/app_localizations.dart';
import 'l10n/app_tr.dart';
import 'providers/auth_provider.dart';
import 'providers/locale_provider.dart';
import 'router/app_router.dart';
import 'widgets/ai_copilot_overlay.dart';
import 'widgets/force_change_password_dialog.dart';
import 'widgets/privacy_policy_modal.dart';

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

double _radiusValue(String? radiusKey) {
  switch (radiusKey) {
    case 'sharp':
      return 6;
    case 'rounded':
      return 16;
    default:
      return 10;
  }
}

double _fontScaleValue(String? scaleKey) {
  switch (scaleKey) {
    case 'sm':
      return 0.90;
    case 'lg':
      return 1.12;
    case 'xl':
      return 1.24;
    default:
      return 1.0;
  }
}

ThemeMode _resolveThemeMode(String? mode) {
  switch (mode) {
    case 'light':
      return ThemeMode.light;
    case 'dark':
      return ThemeMode.dark;
    default:
      return ThemeMode.system;
  }
}

ThemeData _buildTheme(Brightness brightness, Map<String, dynamic> branding) {
  final isDark = brightness == Brightness.dark;
  final contrast = branding['contrast_level']?.toString() ?? 'standard';
  final r = _radiusValue(branding['border_radius']?.toString());

  final bg = _parseHexColor(isDark ? branding['dark_background_color']?.toString() : branding['background_color']?.toString()) ??
      (isDark ? const Color(0xFF070C16) : const Color(0xFFF3F5F9));
  final surface = _parseHexColor(isDark ? branding['dark_surface_color']?.toString() : branding['surface_color']?.toString()) ??
      (isDark ? const Color(0xFF101827) : Colors.white);
  final text = _parseHexColor(isDark ? branding['dark_text_color']?.toString() : branding['text_color']?.toString()) ??
      (isDark ? const Color(0xFFF1F5F9) : const Color(0xFF0F172A));
  final primary = _parseHexColor(branding['primary_color']?.toString()) ?? const Color(0xFF0F4C81);
  final accent = _parseHexColor(branding['accent_color']?.toString()) ?? const Color(0xFFD97706);

  final borderAlpha = contrast == 'high' ? 0.36 : (contrast == 'soft' ? 0.08 : 0.14);
  final border = text.withValues(alpha: borderAlpha);
  final borderWidth = contrast == 'high' ? 1.4 : 1.0;
  final onPrimary = primary.computeLuminance() > 0.55 ? const Color(0xFF0F172A) : Colors.white;

  final scheme = ColorScheme.fromSeed(
    seedColor: primary,
    brightness: brightness,
  ).copyWith(
    primary: primary,
    onPrimary: onPrimary,
    secondary: accent,
    surface: bg,
    onSurface: text,
    outlineVariant: border,
  );

  final base = ThemeData(brightness: brightness, useMaterial3: true);
  final textTheme = GoogleFonts.albertSansTextTheme(base.textTheme)
      .apply(bodyColor: text, displayColor: text);

  OutlineInputBorder inputBorder(Color c, [double w = 1]) => OutlineInputBorder(
        borderRadius: BorderRadius.circular(r),
        borderSide: BorderSide(color: c, width: w),
      );

  return base.copyWith(
    colorScheme: scheme,
    scaffoldBackgroundColor: bg,
    textTheme: textTheme,
    dividerColor: border,
    splashFactory: InkRipple.splashFactory,
    pageTransitionsTheme: const PageTransitionsTheme(
      builders: {
        TargetPlatform.android: FadeUpwardsPageTransitionsBuilder(),
        TargetPlatform.iOS: FadeUpwardsPageTransitionsBuilder(),
        TargetPlatform.windows: FadeUpwardsPageTransitionsBuilder(),
        TargetPlatform.macOS: FadeUpwardsPageTransitionsBuilder(),
        TargetPlatform.linux: FadeUpwardsPageTransitionsBuilder(),
      },
    ),
    appBarTheme: AppBarTheme(
      backgroundColor: surface,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      iconTheme: IconThemeData(color: text),
      shape: Border(bottom: BorderSide(color: border, width: borderWidth)),
      titleTextStyle: GoogleFonts.albertSans(
        color: text,
        fontSize: 19,
        fontWeight: FontWeight.w600,
        letterSpacing: -0.35,
      ),
    ),
    cardTheme: CardThemeData(
      color: surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(r + 2),
        side: BorderSide(color: border, width: borderWidth),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      border: inputBorder(border, borderWidth),
      enabledBorder: inputBorder(border, borderWidth),
      focusedBorder: inputBorder(primary, 1.6),
      errorBorder: inputBorder(const Color(0xFFB91C1C)),
      focusedErrorBorder: inputBorder(const Color(0xFFB91C1C), 1.6),
      labelStyle: TextStyle(color: text.withValues(alpha: contrast == 'high' ? 0.85 : 0.6)),
      hintStyle: TextStyle(color: text.withValues(alpha: 0.42)),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: primary,
        foregroundColor: onPrimary,
        elevation: 0,
        shadowColor: Colors.transparent,
        minimumSize: const Size(0, 48),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(r)),
        textStyle: GoogleFonts.albertSans(fontSize: 14.5, fontWeight: FontWeight.w600),
      ),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: primary,
        foregroundColor: onPrimary,
        minimumSize: const Size(0, 48),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(r)),
        textStyle: GoogleFonts.albertSans(fontSize: 14.5, fontWeight: FontWeight.w600),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: text,
        minimumSize: const Size(0, 48),
        side: BorderSide(color: border, width: borderWidth),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(r)),
        textStyle: GoogleFonts.albertSans(fontSize: 14.5, fontWeight: FontWeight.w600),
      ),
    ),
    floatingActionButtonTheme: FloatingActionButtonThemeData(
      backgroundColor: primary,
      foregroundColor: onPrimary,
      elevation: 0,
      highlightElevation: 0,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(r + 2)),
    ),
    dialogTheme: DialogThemeData(
      backgroundColor: surface,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(r + 4),
        side: BorderSide(color: border, width: borderWidth),
      ),
    ),
    bottomSheetTheme: BottomSheetThemeData(
      backgroundColor: surface,
      surfaceTintColor: Colors.transparent,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(r + 8)),
      ),
    ),
    snackBarTheme: SnackBarThemeData(
      behavior: SnackBarBehavior.floating,
      backgroundColor: const Color(0xFF111827),
      contentTextStyle: const TextStyle(color: Colors.white),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(r)),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: surface,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      height: 66,
      indicatorColor: primary.withValues(alpha: 0.14),
      labelTextStyle: WidgetStatePropertyAll(
        GoogleFonts.albertSans(fontSize: 11, fontWeight: FontWeight.w600),
      ),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: surface,
      side: BorderSide(color: border, width: borderWidth),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(r - 2)),
    ),
  );
}

class MyApp extends ConsumerWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    final authState = ref.watch(authProvider);
    final activeLocale = ref.watch(localeProvider);
    AppTr.pseudoMode = ref.watch(pseudoI18nProvider);
    final branding = authState.branding;
    final brandName = branding['brand_name']?.toString() ?? '360PARTES';
    final textScale = _fontScaleValue(branding['font_scale']?.toString());

    return MaterialApp.router(
      title: brandName,
      debugShowCheckedModeBanner: false,
      locale: activeLocale,
      supportedLocales: AppLocalizations.supportedLocales,
      localizationsDelegates: AppLocalizations.localizationsDelegates,
      theme: _buildTheme(Brightness.light, branding),
      darkTheme: _buildTheme(Brightness.dark, branding),
      themeMode: _resolveThemeMode(branding['theme_mode']?.toString()),
      routerConfig: router,
      builder: (context, child) {
        final media = MediaQuery.of(context);
        final showForcePassword =
            authState.isAuthenticated && authState.mustChangePassword;
        final showPrivacyGate = authState.isAuthenticated &&
            !showForcePassword &&
            !authState.privacyPolicyAccepted;

        return MediaQuery(
          key: ValueKey('${activeLocale.languageCode}_${AppTr.pseudoMode}'),
          data: media.copyWith(textScaler: TextScaler.linear(textScale)),
          child: Stack(
            children: [
              AICopilotOverlay(child: child ?? const SizedBox.shrink()),
              if (showForcePassword) const ForceChangePasswordOverlay(),
              if (showPrivacyGate)
                PrivacyPolicyGateOverlay(
                  brandName: brandName,
                  onAccept: () async {
                    await ref.read(authProvider.notifier).acceptPrivacyPolicy();
                  },
                ),
            ],
          ),
        );
      },
    );
  }
}
