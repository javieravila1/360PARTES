import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../api/api_client.dart';

class LocaleNotifier extends Notifier<Locale> {
  static const _prefKey = 'erp_lang';

  @override
  Locale build() {
    _loadSaved();
    return const Locale('es');
  }

  Future<void> _loadSaved() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final code = prefs.getString(_prefKey);
      if (code == 'en' || code == 'es') {
        ApiClient.activeLanguage = code!;
        state = Locale(code);
      }
    } catch (_) {}
  }

  Future<void> setLocale(String languageCode) async {
    final normalized = languageCode == 'en' ? 'en' : 'es';
    ApiClient.activeLanguage = normalized;
    state = Locale(normalized);
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_prefKey, normalized);
    } catch (_) {}
  }

  Future<void> toggle() async {
    await setLocale(state.languageCode == 'es' ? 'en' : 'es');
  }
}

final localeProvider = NotifierProvider<LocaleNotifier, Locale>(LocaleNotifier.new);

class PseudoI18nNotifier extends Notifier<bool> {
  @override
  bool build() => false;

  void toggle() => state = !state;
  void setEnabled(bool enabled) => state = enabled;
}

final pseudoI18nProvider = NotifierProvider<PseudoI18nNotifier, bool>(PseudoI18nNotifier.new);
