import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:qr/qr.dart';

/// Código QR estilo Telegram / Instagram con módulos redondeados, ojos estilizados
/// con el color del negocio y el logo de la empresa en el centro (corrección Nivel H 30%).
class BrandedQrWidget extends StatelessWidget {
  final String data;
  final double size;
  final Color primaryColor;
  final Color? accentColor;
  final String? logoUrl;
  final String brandName;
  final bool withLogo;

  const BrandedQrWidget({
    super.key,
    required this.data,
    this.size = 220,
    this.primaryColor = const Color(0xFF0F4C81),
    this.accentColor,
    this.logoUrl,
    this.brandName = '360PARTES',
    this.withLogo = true,
  });

  Color _ensureScannable(Color c) {
    final lum = c.computeLuminance();
    if (lum <= 0.35) return c;
    final hsl = HSLColor.fromColor(c);
    return hsl.withLightness((hsl.lightness * 0.45).clamp(0.12, 0.36)).toColor();
  }

  @override
  Widget build(BuildContext context) {
    final qrCode = QrCode.fromData(
      data: data.isEmpty ? 'https://360partes.cloud' : data,
      errorCorrectLevel: QrErrorCorrectLevel.H,
    );
    final qrImage = QrImage(qrCode);
    final safePrimary = _ensureScannable(primaryColor);
    final safeAccent = _ensureScannable(accentColor ?? primaryColor);
    final badgeSize = size * 0.24;

    return Container(
      width: size + 24,
      height: size + 24,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: safePrimary.withValues(alpha: 0.16), width: 1.2),
        boxShadow: [
          BoxShadow(
            color: safePrimary.withValues(alpha: 0.14),
            blurRadius: 24,
            offset: const Offset(0, 10),
          ),
        ],
      ),
      child: Stack(
        alignment: Alignment.center,
        children: [
          CustomPaint(
            size: Size.square(size),
            painter: _BrandedQrPainter(
              qrImage: qrImage,
              primaryColor: safePrimary,
              accentColor: safeAccent,
              clearCenter: withLogo,
            ),
          ),
          if (withLogo)
            Container(
              width: badgeSize,
              height: badgeSize,
              padding: EdgeInsets.all(badgeSize * 0.13),
              decoration: BoxDecoration(
                color: Colors.white,
                shape: BoxShape.circle,
                border: Border.all(
                  color: safePrimary.withValues(alpha: 0.22),
                  width: 1.6,
                ),
                boxShadow: [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.12),
                    blurRadius: 8,
                    offset: const Offset(0, 2),
                  ),
                ],
              ),
              child: ClipOval(
                child: _buildLogo(safePrimary),
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildLogo(Color fallbackColor) {
    final trimmed = logoUrl?.trim();
    if (trimmed != null && trimmed.isNotEmpty) {
      return Image.network(
        trimmed,
        fit: BoxFit.contain,
        errorBuilder: (_, _, _) => _assetFallback(fallbackColor),
      );
    }
    return _assetFallback(fallbackColor);
  }

  Widget _assetFallback(Color fallbackColor) {
    return Image.asset(
      'lib/public/image.png',
      fit: BoxFit.contain,
      errorBuilder: (_, _, _) {
        final initials = brandName
            .trim()
            .split(RegExp(r'\s+'))
            .map((w) => w.isNotEmpty ? w[0] : '')
            .join()
            .toUpperCase();
        return Container(
          color: fallbackColor,
          alignment: Alignment.center,
          child: Text(
            initials.isNotEmpty
                ? initials.substring(0, math.min(2, initials.length))
                : '36',
            style: const TextStyle(
              color: Colors.white,
              fontWeight: FontWeight.w800,
              fontSize: 14,
            ),
          ),
        );
      },
    );
  }
}

class _BrandedQrPainter extends CustomPainter {
  final QrImage qrImage;
  final Color primaryColor;
  final Color accentColor;
  final bool clearCenter;

  _BrandedQrPainter({
    required this.qrImage,
    required this.primaryColor,
    required this.accentColor,
    required this.clearCenter,
  });

  bool _isFinderEye(int row, int col, int count) {
    return (row < 7 && col < 7) ||
        (row < 7 && col >= count - 7) ||
        (row >= count - 7 && col < 7);
  }

  void _drawFinderEye(Canvas canvas, double x, double y, double cell, Paint outerPaint, Paint innerPaint) {
    final outerSize = cell * 7;
    final outerRect = RRect.fromRectAndRadius(
      Rect.fromLTWH(x, y, outerSize, outerSize),
      Radius.circular(cell * 2.15),
    );
    canvas.drawRRect(outerRect, outerPaint);

    final whiteRect = RRect.fromRectAndRadius(
      Rect.fromLTWH(x + cell, y + cell, cell * 5, cell * 5),
      Radius.circular(cell * 1.35),
    );
    canvas.drawRRect(whiteRect, Paint()..color = Colors.white);

    final coreRect = RRect.fromRectAndRadius(
      Rect.fromLTWH(x + cell * 2, y + cell * 2, cell * 3, cell * 3),
      Radius.circular(cell * 0.95),
    );
    canvas.drawRRect(coreRect, innerPaint);
  }

  @override
  void paint(Canvas canvas, Size size) {
    final count = qrImage.moduleCount;
    const quiet = 1.5;
    final cell = size.width / (count + quiet * 2);
    final offset = quiet * cell;
    final centerIdx = (count - 1) / 2.0;
    final clearRadius = clearCenter ? count * 0.145 : 0.0;

    final deep = HSLColor.fromColor(primaryColor)
        .withLightness(0.14)
        .toColor();

    final modulePaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [deep, const Color(0xFF0F172A), primaryColor],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    final eyeOuterPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [primaryColor, deep],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));

    final eyeInnerPaint = Paint()..color = accentColor;

    // 3 ojos de posicionamiento redondeados
    _drawFinderEye(canvas, offset, offset, cell, eyeOuterPaint, eyeInnerPaint);
    _drawFinderEye(canvas, offset + (count - 7) * cell, offset, cell, eyeOuterPaint, eyeInnerPaint);
    _drawFinderEye(canvas, offset, offset + (count - 7) * cell, cell, eyeOuterPaint, eyeInnerPaint);

    // Módulos de datos circulares estilo Telegram / Instagram
    final dotRadius = cell * 0.43;
    for (int r = 0; r < count; r++) {
      for (int c = 0; c < count; c++) {
        if (!qrImage.isDark(r, c)) continue;
        if (_isFinderEye(r, c, count)) continue;
        if (clearCenter) {
          final dx = c - centerIdx;
          final dy = r - centerIdx;
          final dist = math.sqrt(dx * dx + dy * dy);
          if (dist <= clearRadius) continue;
        }
        final cx = offset + (c + 0.5) * cell;
        final cy = offset + (r + 0.5) * cell;
        canvas.drawCircle(Offset(cx, cy), dotRadius, modulePaint);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _BrandedQrPainter oldDelegate) =>
      oldDelegate.primaryColor != primaryColor ||
      oldDelegate.accentColor != accentColor ||
      oldDelegate.clearCenter != clearCenter ||
      oldDelegate.qrImage != qrImage;
}
