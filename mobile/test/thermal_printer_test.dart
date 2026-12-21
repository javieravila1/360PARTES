import 'dart:convert';
import 'package:flutter_test/flutter_test.dart';
import 'package:mobile/services/thermal_printer_service.dart';

void main() {
  group('EscPosReceiptBuilder', () {
    test('sanitizes Spanish accents and special characters safely', () {
      expect(
        EscPosReceiptBuilder.sanitize('Piñón Cigüeñal — ¡Oferta!'),
        equals('Pinon Ciguenal - Oferta!'),
      );
      expect(EscPosReceiptBuilder.formatMoney(1500000), equals('\$1.500.000'));
      expect(EscPosReceiptBuilder.formatMoney(89500), equals('\$89.500'));
    });

    test('builds valid 58mm and 80mm ESC/POS receipts with init, QR and cut', () {
      final receipt = ThermalReceiptData(
        businessName: 'AutoRepuestos Señoría',
        businessNit: '900123456-7',
        businessAddress: 'Calle 10 # 20-30',
        businessPhone: '3103690094',
        invoiceCode: 'FAC-000128',
        date: DateTime(2026, 12, 21, 14, 30),
        paymentMethod: 'NEQUI',
        customerName: 'Carlos Pérez',
        items: const [
          ThermalReceiptItem(
            name: 'Kit Arrastre Reforzado 428H',
            quantity: 2,
            unitPrice: 89000,
          ),
        ],
        subtotal: 178000,
        discount: 8000,
        total: 170000,
        qrPayload: 'https://360partes.cloud/sales?doc=FAC-000128',
      );

      final bytes58 = EscPosReceiptBuilder.build(receipt, paperWidthMm: 58);
      final bytes80 = EscPosReceiptBuilder.build(receipt, paperWidthMm: 80);

      // Starts with ESC @ (init)
      expect(bytes58.sublist(0, 2), equals([0x1B, 0x40]));
      expect(bytes80.sublist(0, 2), equals([0x1B, 0x40]));

      // Ends with GS V 66 0 (partial cut)
      expect(bytes58.sublist(bytes58.length - 4), equals([0x1D, 0x56, 0x42, 0x00]));

      final decoded = latin1.decode(bytes58, allowInvalid: true);
      expect(decoded, contains('AUTOREPUESTOS SENORIA'));
      expect(decoded, contains('FAC-000128'));
      expect(decoded, contains('\$170.000'));
      expect(decoded, contains('https://360partes.cloud/sales?doc=FAC-000128'));
      // 80mm has wider separators than 58mm
      expect(bytes80.length, greaterThan(bytes58.length));
    });
  });
}
