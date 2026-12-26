import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../l10n/app_tr.dart';

class _PolicyClause {
  final String title;
  final String body;
  const _PolicyClause(this.title, this.body);
}

List<_PolicyClause> _clausesFor(String brandName) => [
      _PolicyClause(
        '1. Tratamiento y Protección de Datos Personales',
        'De conformidad con la Ley Estatutaria 1581 de 2012 y el Decreto 1377 de 2013 de la República de Colombia, $brandName (operado sobre la plataforma 360PARTES) garantiza la custodia confidencial de los datos personales, comerciales y de acceso con cifrado en tránsito (TLS 1.3) y protección criptográfica en reposo (Fernet / AES-256).',
      ),
      _PolicyClause(
        '2. Finalidad del Tratamiento',
        'La recolección y tratamiento de la información tiene como finalidad la operación comercial multi-sede, control de inventario, ventas POS, pagos en línea, facturación electrónica (DIAN / Factus), notificaciones operativas y trazabilidad de auditoría.',
      ),
      _PolicyClause(
        '3. Derechos del Titular (Habeas Data)',
        'El titular de los datos tiene derecho a conocer, actualizar, rectificar y solicitar la supresión de sus datos personales, así como revocar la autorización otorgada, salvo cuando exista un deber legal, fiscal o contractual vigente.',
      ),
      _PolicyClause(
        '4. Seguridad, Historial de Contraseñas y Contacto',
        'Por seguridad corporativa el sistema registra auditoría de accesos, exige cambio de clave temporal en el primer ingreso y valida el historial de contraseñas para impedir reutilizaciones. Contacto de protección de datos: privacidad@360partes.cloud.',
      ),
    ];

Future<bool?> showPrivacyPolicyModal(
  BuildContext context, {
  String brandName = '360PARTES',
  bool mandatory = false,
  Future<void> Function()? onAccept,
}) {
  return showGeneralDialog<bool>(
    context: context,
    barrierDismissible: !mandatory,
    barrierLabel: 'Política de Privacidad',
    barrierColor: Colors.black.withValues(alpha: 0.72),
    transitionDuration: const Duration(milliseconds: 240),
    pageBuilder: (ctx, _, _) => PopScope(
      canPop: !mandatory,
      child: Center(
        child: _PrivacyPolicyCard(
          brandName: brandName,
          mandatory: mandatory,
          onAccept: () async {
            if (onAccept != null) {
              await onAccept();
            }
            if (ctx.mounted) Navigator.of(ctx).pop(true);
          },
          onClose: mandatory ? null : () => Navigator.of(ctx).pop(false),
        ),
      ),
    ),
    transitionBuilder: (ctx, anim, _, child) {
      final curved = CurvedAnimation(parent: anim, curve: Curves.easeOutCubic);
      return FadeTransition(
        opacity: curved,
        child: ScaleTransition(
          scale: Tween<double>(begin: 0.94, end: 1.0).animate(curved),
          child: child,
        ),
      );
    },
  );
}

class PrivacyPolicyGateOverlay extends StatelessWidget {
  final String brandName;
  final Future<void> Function() onAccept;

  const PrivacyPolicyGateOverlay({
    super.key,
    required this.brandName,
    required this.onAccept,
  });

  @override
  Widget build(BuildContext context) {
    return Positioned.fill(
      child: Material(
        color: Colors.black.withValues(alpha: 0.78),
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
          child: SafeArea(
            child: Center(
              child: _PrivacyPolicyCard(
                brandName: brandName,
                mandatory: true,
                onAccept: onAccept,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _PrivacyPolicyCard extends StatefulWidget {
  final String brandName;
  final bool mandatory;
  final Future<void> Function() onAccept;
  final VoidCallback? onClose;

  const _PrivacyPolicyCard({
    required this.brandName,
    required this.mandatory,
    required this.onAccept,
    this.onClose,
  });

  @override
  State<_PrivacyPolicyCard> createState() => _PrivacyPolicyCardState();
}

class _PrivacyPolicyCardState extends State<_PrivacyPolicyCard> {
  bool _loading = false;

  @override
  Widget build(BuildContext context) {
    final clauses = _clausesFor(widget.brandName);
    final maxH = MediaQuery.of(context).size.height * 0.86;

    return ConstrainedBox(
      constraints: BoxConstraints(maxWidth: 520, maxHeight: maxH),
      child: Container(
        margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        decoration: BoxDecoration(
          color: const Color(0xFF0E1729),
          borderRadius: BorderRadius.circular(22),
          border: Border.all(color: Colors.white.withValues(alpha: 0.14)),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withValues(alpha: 0.55),
              blurRadius: 34,
              offset: const Offset(0, 18),
            ),
          ],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(22),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              // Header
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 20, 16, 14),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      width: 42,
                      height: 42,
                      decoration: BoxDecoration(
                        color: const Color(0xFF0EA5E9).withValues(alpha: 0.14),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: const Color(0xFF38BDF8).withValues(alpha: 0.30),
                        ),
                      ),
                      child: const Icon(
                        PhosphorIconsRegular.fileText,
                        color: Color(0xFF38BDF8),
                        size: 22,
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            trRaw('Política de Tratamiento de Datos Personales (Ley 1581 de 2012)'),
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 16,
                              fontWeight: FontWeight.w800,
                              height: 1.25,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            trRaw('Régimen General de Protección de Datos Personales · República de Colombia'),
                            style: TextStyle(
                              color: Colors.white.withValues(alpha: 0.62),
                              fontSize: 12,
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (widget.onClose != null)
                      IconButton(
                        icon: Icon(
                          PhosphorIconsRegular.x,
                          color: Colors.white.withValues(alpha: 0.65),
                          size: 20,
                        ),
                        onPressed: widget.onClose,
                      ),
                  ],
                ),
              ),
              Divider(height: 1, color: Colors.white.withValues(alpha: 0.09)),

              // Scrollable clauses
              Flexible(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    children: clauses
                        .map(
                          (clause) => Container(
                            width: double.infinity,
                            margin: const EdgeInsets.only(bottom: 12),
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.035),
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(
                                color: Colors.white.withValues(alpha: 0.08),
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  clause.title,
                                  style: const TextStyle(
                                    color: Color(0xFF38BDF8),
                                    fontSize: 13,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  clause.body,
                                  style: TextStyle(
                                    color: Colors.white.withValues(alpha: 0.80),
                                    fontSize: 12.5,
                                    height: 1.5,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        )
                        .toList(),
                  ),
                ),
              ),

              // Footer
              Divider(height: 1, color: Colors.white.withValues(alpha: 0.09)),
              Padding(
                padding: const EdgeInsets.fromLTRB(18, 12, 18, 16),
                child: Row(
                  children: [
                    Icon(
                      PhosphorIconsRegular.shieldCheck,
                      size: 16,
                      color: const Color(0xFF34D399).withValues(alpha: 0.9),
                    ),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        widget.mandatory
                            ? 'Aceptación requerida para continuar'
                            : 'Versión vigente 2026.1',
                        style: TextStyle(
                          color: Colors.white.withValues(alpha: 0.58),
                          fontSize: 11.5,
                        ),
                      ),
                    ),
                    FilledButton(
                      onPressed: _loading
                          ? null
                          : () async {
                              setState(() => _loading = true);
                              try {
                                await widget.onAccept();
                              } finally {
                                if (mounted) setState(() => _loading = false);
                              }
                            },
                      style: FilledButton.styleFrom(
                        backgroundColor: const Color(0xFF0EA5E9),
                        foregroundColor: Colors.white,
                        minimumSize: const Size(0, 42),
                        padding: const EdgeInsets.symmetric(horizontal: 18),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      child: _loading
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : Text(
                              trRaw('Entendido y Aceptado'),
                              style: TextStyle(
                                fontWeight: FontWeight.w700,
                                fontSize: 13.5,
                              ),
                            ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
