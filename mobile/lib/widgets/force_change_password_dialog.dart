import 'dart:ui';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../l10n/app_tr.dart';

class ForceChangePasswordOverlay extends ConsumerStatefulWidget {
  const ForceChangePasswordOverlay({super.key});

  @override
  ConsumerState<ForceChangePasswordOverlay> createState() =>
      _ForceChangePasswordOverlayState();
}

class _ForceChangePasswordOverlayState
    extends ConsumerState<ForceChangePasswordOverlay> {
  final _currentCtrl = TextEditingController();
  final _newCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();
  bool _obscureCurrent = true;
  bool _obscureNew = true;
  bool _obscureConfirm = true;
  bool _saving = false;
  String? _error;

  @override
  void dispose() {
    _currentCtrl.dispose();
    _newCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  bool get _hasLen => _newCtrl.text.length >= 8;
  bool get _hasUpper => RegExp(r'[A-Z]').hasMatch(_newCtrl.text);
  bool get _hasLower => RegExp(r'[a-z]').hasMatch(_newCtrl.text);
  bool get _hasDigit => RegExp(r'[0-9]').hasMatch(_newCtrl.text);
  bool get _hasSymbol =>
      RegExp(r'[!@#$%^&*(),.?":{}|<>_\-+=/\\\[\]~`]').hasMatch(_newCtrl.text);
  bool get _allValid =>
      _hasLen && _hasUpper && _hasLower && _hasDigit && _hasSymbol;

  Future<void> _submit() async {
    setState(() => _error = null);
    final cur = _currentCtrl.text;
    final next = _newCtrl.text;
    final conf = _confirmCtrl.text;

    if (cur.isEmpty) {
      setState(() => _error = 'Ingresa tu contraseña temporal actual.');
      return;
    }
    if (!_allValid) {
      setState(
        () => _error =
            'Tu nueva contraseña debe cumplir los 5 requisitos de seguridad.',
      );
      return;
    }
    if (next != conf) {
      setState(() => _error = 'La confirmación de contraseña no coincide.');
      return;
    }

    setState(() => _saving = true);
    try {
      await apiClient.put(
        '/auth/change-password',
        data: {'current_password': cur, 'new_password': next},
      );
      await ref.read(authProvider.notifier).refreshProfile();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(trRaw('Contraseña actualizada correctamente. ¡Bienvenido!')),
            backgroundColor: Color(0xFF059669),
          ),
        );
      }
    } on DioException catch (e) {
      final detail = e.response?.data is Map
          ? e.response?.data['detail']?.toString()
          : null;
      if (mounted) {
        setState(
          () => _error =
              detail ?? 'No se pudo actualizar la contraseña. Intenta de nuevo.',
        );
      }
    } catch (_) {
      if (mounted) {
        setState(() => _error = 'Error inesperado al cambiar la contraseña.');
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  Widget _ruleRow(String text, bool ok) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 4),
      child: Row(
        children: [
          Icon(
            ok ? PhosphorIconsFill.checkCircle : PhosphorIconsRegular.circle,
            size: 15,
            color: ok
                ? const Color(0xFF34D399)
                : Colors.white.withValues(alpha: 0.35),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              text,
              style: TextStyle(
                fontSize: 12,
                color: ok
                    ? const Color(0xFFA7F3D0)
                    : Colors.white.withValues(alpha: 0.60),
                fontWeight: ok ? FontWeight.w600 : FontWeight.w400,
              ),
            ),
          ),
        ],
      ),
    );
  }

  InputDecoration _fieldDeco(
    String label,
    String hint,
    bool obscure,
    VoidCallback onToggle,
  ) {
    return InputDecoration(
      labelText: label,
      hintText: hint,
      filled: true,
      fillColor: Colors.white.withValues(alpha: 0.05),
      labelStyle: TextStyle(color: Colors.white.withValues(alpha: 0.72)),
      hintStyle: TextStyle(color: Colors.white.withValues(alpha: 0.35)),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: BorderSide(color: Colors.white.withValues(alpha: 0.14)),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(12),
        borderSide: const BorderSide(color: Color(0xFF38BDF8), width: 1.5),
      ),
      suffixIcon: IconButton(
        icon: Icon(
          obscure ? PhosphorIconsRegular.eye : PhosphorIconsRegular.eyeSlash,
          size: 19,
          color: Colors.white.withValues(alpha: 0.65),
        ),
        onPressed: onToggle,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(authProvider).user;
    final email = user?['email']?.toString() ?? '';

    return Positioned.fill(
      child: Material(
        color: Colors.black.withValues(alpha: 0.80),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
          child: SafeArea(
            child: Center(
              child: SingleChildScrollView(
                padding: const EdgeInsets.all(18),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 460),
                  child: Container(
                    padding: const EdgeInsets.all(22),
                    decoration: BoxDecoration(
                      color: const Color(0xFF0E1729),
                      borderRadius: BorderRadius.circular(22),
                      border: Border.all(
                        color: Colors.white.withValues(alpha: 0.14),
                      ),
                      boxShadow: [
                        BoxShadow(
                          color: Colors.black.withValues(alpha: 0.55),
                          blurRadius: 34,
                          offset: const Offset(0, 18),
                        ),
                      ],
                    ),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: BoxDecoration(
                                color: const Color(0xFFF59E0B)
                                    .withValues(alpha: 0.15),
                                borderRadius: BorderRadius.circular(13),
                                border: Border.all(
                                  color: const Color(0xFFF59E0B)
                                      .withValues(alpha: 0.35),
                                ),
                              ),
                              child: const Icon(
                                PhosphorIconsRegular.shieldWarning,
                                color: Color(0xFFFBBF24),
                                size: 22,
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    trRaw('Cambio de contraseña obligatorio'),
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 16.5,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    trRaw('Primer acceso seguro · $email'),
                                    style: TextStyle(
                                      color:
                                          Colors.white.withValues(alpha: 0.62),
                                      fontSize: 12,
                                    ),
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 14),
                        Text(
                          trRaw('Tu cuenta fue creada con una contraseña temporal. Por seguridad, crea una contraseña personal (el sistema protege tu historial para evitar reutilizar claves anteriores).'),
                          style: TextStyle(
                            color: Colors.white.withValues(alpha: 0.76),
                            fontSize: 12.8,
                            height: 1.45,
                          ),
                        ),
                        const SizedBox(height: 16),

                        if (_error != null) ...[
                          Container(
                            padding: const EdgeInsets.all(12),
                            decoration: BoxDecoration(
                              color: const Color(0xFFDC2626)
                                  .withValues(alpha: 0.16),
                              borderRadius: BorderRadius.circular(12),
                              border: Border.all(
                                color: const Color(0xFFF87171)
                                    .withValues(alpha: 0.40),
                              ),
                            ),
                            child: Row(
                              children: [
                                const Icon(
                                  PhosphorIconsRegular.warningCircle,
                                  color: Color(0xFFFCA5A5),
                                  size: 18,
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    _error!,
                                    style: const TextStyle(
                                      color: Color(0xFFFECACA),
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w500,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 14),
                        ],

                        TextField(
                          controller: _currentCtrl,
                          obscureText: _obscureCurrent,
                          style: const TextStyle(color: Colors.white),
                          decoration: _fieldDeco(
                            'Contraseña temporal actual',
                            'Ej. 360Partes.2026*',
                            _obscureCurrent,
                            () => setState(
                              () => _obscureCurrent = !_obscureCurrent,
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                        TextField(
                          controller: _newCtrl,
                          obscureText: _obscureNew,
                          onChanged: (_) => setState(() {}),
                          style: const TextStyle(color: Colors.white),
                          decoration: _fieldDeco(
                            'Nueva contraseña personal',
                            'Mínimo 8 caracteres seguros',
                            _obscureNew,
                            () => setState(() => _obscureNew = !_obscureNew),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.035),
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.08),
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              _ruleRow('Al menos 8 caracteres', _hasLen),
                              _ruleRow('Una letra mayúscula (A-Z)', _hasUpper),
                              _ruleRow('Una letra minúscula (a-z)', _hasLower),
                              _ruleRow('Al menos un número (0-9)', _hasDigit),
                              _ruleRow(
                                'Un símbolo especial (!@#\$%&*)',
                                _hasSymbol,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                        TextField(
                          controller: _confirmCtrl,
                          obscureText: _obscureConfirm,
                          style: const TextStyle(color: Colors.white),
                          decoration: _fieldDeco(
                            'Confirmar nueva contraseña',
                            'Repite tu nueva contraseña',
                            _obscureConfirm,
                            () => setState(
                              () => _obscureConfirm = !_obscureConfirm,
                            ),
                          ),
                        ),
                        const SizedBox(height: 18),
                        FilledButton.icon(
                          onPressed: _saving ? null : _submit,
                          style: FilledButton.styleFrom(
                            backgroundColor: const Color(0xFF0EA5E9),
                            foregroundColor: Colors.white,
                            minimumSize: const Size(double.infinity, 48),
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                          ),
                          icon: _saving
                              ? const SizedBox(
                                  width: 18,
                                  height: 18,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                    color: Colors.white,
                                  ),
                                )
                              : const Icon(
                                  PhosphorIconsBold.lockKeyOpen,
                                  size: 18,
                                ),
                          label: Text(
                            trRaw('Guardar nueva contraseña y continuar'),
                            style: TextStyle(fontWeight: FontWeight.w700),
                          ),
                        ),
                        const SizedBox(height: 8),
                        TextButton(
                          onPressed: _saving
                              ? null
                              : () => ref.read(authProvider.notifier).logout(),
                          child: Text(
                            trRaw('Cerrar sesión'),
                            style: TextStyle(
                              color: Colors.white.withValues(alpha: 0.60),
                              fontSize: 13,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}
