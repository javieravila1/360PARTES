import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:print_bluetooth_thermal/print_bluetooth_thermal.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../l10n/app_tr.dart';

class ThermalReceiptItem {
  final String name;
  final double quantity;
  final double unitPrice;

  const ThermalReceiptItem({
    required this.name,
    required this.quantity,
    required this.unitPrice,
  });

  double get lineTotal => quantity * unitPrice;
}

class ThermalReceiptData {
  final String businessName;
  final String? businessNit;
  final String? businessAddress;
  final String? businessPhone;
  final String invoiceCode;
  final DateTime date;
  final String paymentMethod;
  final String? customerName;
  final List<ThermalReceiptItem> items;
  final double subtotal;
  final double discount;
  final double total;
  final String? qrPayload;
  final String footerText;
  final bool isOffline;

  const ThermalReceiptData({
    required this.businessName,
    this.businessNit,
    this.businessAddress,
    this.businessPhone,
    required this.invoiceCode,
    required this.date,
    required this.paymentMethod,
    this.customerName,
    required this.items,
    required this.subtotal,
    this.discount = 0,
    required this.total,
    this.qrPayload,
    this.footerText = 'Gracias por su compra - 360PARTES',
    this.isOffline = false,
  });
}

/// Generador puro Dart de comandos ESC/POS compatible con impresoras térmicas
/// Bluetooth genéricas de 58mm (32 columnas) y 80mm (48 columnas).
class EscPosReceiptBuilder {
  static const List<int> _cmdInit = [0x1B, 0x40];
  static const List<int> _cmdAlignLeft = [0x1B, 0x61, 0x00];
  static const List<int> _cmdAlignCenter = [0x1B, 0x61, 0x01];
  static const List<int> _cmdBoldOn = [0x1B, 0x45, 0x01];
  static const List<int> _cmdBoldOff = [0x1B, 0x45, 0x00];
  static const List<int> _cmdSizeNormal = [0x1D, 0x21, 0x00];
  static const List<int> _cmdSizeDoubleH = [0x1D, 0x21, 0x01];
  static const List<int> _cmdPartialCut = [0x1D, 0x56, 0x42, 0x00];

  /// Normaliza caracteres españoles a ASCII seguro para evitar símbolos rotos
  /// en impresoras térmicas sin tabla UTF-8.
  static String sanitize(String input) {
    const replacements = {
      'á': 'a',
      'é': 'e',
      'í': 'i',
      'ó': 'o',
      'ú': 'u',
      'ü': 'u',
      'ñ': 'n',
      'Á': 'A',
      'É': 'E',
      'Í': 'I',
      'Ó': 'O',
      'Ú': 'U',
      'Ü': 'U',
      'Ñ': 'N',
      '¡': '',
      '¿': '',
      '·': '-',
      '—': '-',
      '–': '-',
    };
    final buf = StringBuffer();
    for (final rune in input.runes) {
      final ch = String.fromCharCode(rune);
      if (replacements.containsKey(ch)) {
        buf.write(replacements[ch]);
      } else if (rune >= 32 && rune <= 126) {
        buf.write(ch);
      } else {
        buf.write(' ');
      }
    }
    return buf.toString();
  }

  static String formatMoney(double amount) {
    final rounded = amount.round();
    final negative = rounded < 0;
    final digits = rounded.abs().toString();
    final buf = StringBuffer();
    for (int i = 0; i < digits.length; i++) {
      final revIndex = digits.length - i;
      buf.write(digits[i]);
      if (revIndex > 1 && revIndex % 3 == 1) {
        buf.write('.');
      }
    }
    return '${negative ? '-' : ''}\$${buf.toString()}';
  }

  static String _padRow(String left, String right, int width) {
    final cleanL = sanitize(left);
    final cleanR = sanitize(right);
    final maxLeft = (width - cleanR.length - 1).clamp(4, width);
    final truncatedL =
        cleanL.length > maxLeft ? cleanL.substring(0, maxLeft) : cleanL;
    final spaces = (width - truncatedL.length - cleanR.length).clamp(1, width);
    return '$truncatedL${' ' * spaces}$cleanR';
  }

  static List<int> _line(String text) => [...latin1.encode(sanitize(text)), 0x0A];

  /// Comando ESC/POS estándar GS ( k para imprimir código QR nativo.
  static List<int> buildQrCommands(String data, {int moduleSize = 5}) {
    final encoded = utf8.encode(data);
    final pL = (encoded.length + 3) & 0xFF;
    final pH = ((encoded.length + 3) >> 8) & 0xFF;
    return [
      ..._cmdAlignCenter,
      // Select model 2
      0x1D, 0x28, 0x6B, 0x04, 0x00, 0x31, 0x41, 0x32, 0x00,
      // Module size (1..16)
      0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x43, moduleSize.clamp(3, 8),
      // Error correction level M (49)
      0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x45, 0x31,
      // Store QR data
      0x1D, 0x28, 0x6B, pL, pH, 0x31, 0x50, 0x30,
      ...encoded,
      // Print QR
      0x1D, 0x28, 0x6B, 0x03, 0x00, 0x31, 0x51, 0x30,
      0x0A,
    ];
  }

  static List<int> build(ThermalReceiptData data, {int paperWidthMm = 58}) {
    final cols = paperWidthMm >= 80 ? 48 : 32;
    final sep = '-' * cols;
    final doubleSep = '=' * cols;
    final bytes = <int>[];

    bytes.addAll(_cmdInit);
    bytes.addAll(_cmdAlignCenter);
    bytes.addAll(_cmdBoldOn);
    bytes.addAll(_cmdSizeDoubleH);
    bytes.addAll(_line(data.businessName.toUpperCase()));
    bytes.addAll(_cmdSizeNormal);
    bytes.addAll(_cmdBoldOff);

    if (data.businessNit != null && data.businessNit!.trim().isNotEmpty) {
      bytes.addAll(_line('NIT: ${data.businessNit!.trim()}'));
    }
    if (data.businessAddress != null && data.businessAddress!.trim().isNotEmpty) {
      bytes.addAll(_line(data.businessAddress!.trim()));
    }
    if (data.businessPhone != null && data.businessPhone!.trim().isNotEmpty) {
      bytes.addAll(_line('Tel: ${data.businessPhone!.trim()}'));
    }
    bytes.addAll(_line(doubleSep));

    bytes.addAll(_cmdAlignLeft);
    bytes.addAll(_cmdBoldOn);
    bytes.addAll(_line('Comprobante: ${data.invoiceCode}'));
    bytes.addAll(_cmdBoldOff);

    final d = data.date.toLocal();
    final dateStr =
        '${d.day.toString().padLeft(2, '0')}/${d.month.toString().padLeft(2, '0')}/${d.year} '
        '${d.hour.toString().padLeft(2, '0')}:${d.minute.toString().padLeft(2, '0')}';
    bytes.addAll(_line('Fecha: $dateStr'));
    bytes.addAll(_line('Pago: ${data.paymentMethod}'));
    if (data.customerName != null && data.customerName!.trim().isNotEmpty) {
      bytes.addAll(_line('Cliente: ${data.customerName!.trim()}'));
    }
    if (data.isOffline) {
      bytes.addAll(_line('Modo: OFFLINE (pendiente sync)'));
    }

    bytes.addAll(_line(sep));
    bytes.addAll(_cmdBoldOn);
    bytes.addAll(_line(_padRow('DESCRIPCION', 'TOTAL', cols)));
    bytes.addAll(_cmdBoldOff);
    bytes.addAll(_line(sep));

    for (final item in data.items) {
      final qtyLabel = item.quantity % 1 == 0
          ? item.quantity.toInt().toString()
          : item.quantity.toStringAsFixed(2);
      bytes.addAll(_line(sanitize(item.name)));
      bytes.addAll(
        _line(
          _padRow(
            '  $qtyLabel x ${formatMoney(item.unitPrice)}',
            formatMoney(item.lineTotal),
            cols,
          ),
        ),
      );
    }

    bytes.addAll(_line(sep));
    bytes.addAll(_line(_padRow('Subtotal', formatMoney(data.subtotal), cols)));
    if (data.discount > 0) {
      bytes.addAll(_line(_padRow('Descuento', '-${formatMoney(data.discount)}', cols)));
    }
    bytes.addAll(_cmdBoldOn);
    bytes.addAll(_cmdSizeDoubleH);
    bytes.addAll(_line(_padRow('TOTAL', formatMoney(data.total), cols)));
    bytes.addAll(_cmdSizeNormal);
    bytes.addAll(_cmdBoldOff);
    bytes.addAll(_line(doubleSep));

    if (data.qrPayload != null && data.qrPayload!.trim().isNotEmpty) {
      bytes.addAll(buildQrCommands(data.qrPayload!.trim(), moduleSize: paperWidthMm >= 80 ? 6 : 5));
    }

    bytes.addAll(_cmdAlignCenter);
    bytes.addAll(_line(data.footerText));
    bytes.addAll([0x0A, 0x0A, 0x0A]);
    bytes.addAll(_cmdPartialCut);

    return bytes;
  }
}

class ThermalPrinterService {
  static const _prefMacKey = 'thermal_printer_mac_v1';
  static const _prefNameKey = 'thermal_printer_name_v1';
  static const _prefWidthKey = 'thermal_printer_width_v1';

  static Future<String?> getSavedMac() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_prefMacKey);
  }

  static Future<String?> getSavedName() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString(_prefNameKey);
  }

  static Future<int> getSavedPaperWidth() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getInt(_prefWidthKey) ?? 58;
  }

  static Future<void> savePreferences({
    required String mac,
    required String name,
    required int paperWidthMm,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_prefMacKey, mac);
    await prefs.setString(_prefNameKey, name);
    await prefs.setInt(_prefWidthKey, paperWidthMm);
  }

  static Future<({bool ok, String message})> printReceipt({
    required String macAddress,
    required ThermalReceiptData receipt,
    int paperWidthMm = 58,
  }) async {
    try {
      final btEnabled = await PrintBluetoothThermal.bluetoothEnabled;
      if (!btEnabled) {
        return (
          ok: false,
          message: trRaw('Activa el Bluetooth del celular antes de imprimir.')
        );
      }

      var connected = await PrintBluetoothThermal.connectionStatus;
      if (!connected) {
        connected = await PrintBluetoothThermal.connect(
          macPrinterAddress: macAddress,
        );
      }
      if (!connected) {
        return (
          ok: false,
          message:
              trRaw('No se pudo conectar con la impresora. Verifica que esté encendida y vinculada.')
        );
      }

      final ticketBytes = EscPosReceiptBuilder.build(
        receipt,
        paperWidthMm: paperWidthMm,
      );
      final printed = await PrintBluetoothThermal.writeBytes(ticketBytes);
      if (!printed) {
        return (
          ok: false,
          message: trRaw('La impresora no confirmó la recepción del ticket.')
        );
      }
      return (ok: true, message: trRaw('Ticket enviado a la impresora térmica.'));
    } catch (e) {
      return (ok: false, message: trRaw('Error de impresión Bluetooth: $e'));
    }
  }
}

Future<void> showThermalPrintSheet(
  BuildContext context, {
  required ThermalReceiptData receipt,
}) async {
  await showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
    ),
    builder: (ctx) => _ThermalPrintBottomSheet(receipt: receipt),
  );
}

class _ThermalPrintBottomSheet extends StatefulWidget {
  final ThermalReceiptData receipt;

  const _ThermalPrintBottomSheet({required this.receipt});

  @override
  State<_ThermalPrintBottomSheet> createState() =>
      _ThermalPrintBottomSheetState();
}

class _ThermalPrintBottomSheetState extends State<_ThermalPrintBottomSheet> {
  List<BluetoothInfo> _devices = [];
  String? _selectedMac;
  String? _selectedName;
  int _paperWidthMm = 58;
  bool _loading = true;
  bool _printing = false;
  String? _statusMessage;

  @override
  void initState() {
    super.initState();
    _initAndScan();
  }

  Future<void> _initAndScan() async {
    setState(() {
      _loading = true;
      _statusMessage = null;
    });
    final savedMac = await ThermalPrinterService.getSavedMac();
    final savedName = await ThermalPrinterService.getSavedName();
    final savedWidth = await ThermalPrinterService.getSavedPaperWidth();
    try {
      final hasPermission = await PrintBluetoothThermal.isPermissionBluetoothGranted;
      if (!hasPermission) {
        if (!mounted) return;
        setState(() {
          _paperWidthMm = savedWidth;
          _loading = false;
          _statusMessage =
              'Permiso de Dispositivos Cercanos (Bluetooth) no concedido. Habilítalo en Ajustes → Aplicaciones → 360PARTES → Permisos y pulsa actualizar.';
        });
        return;
      }
      final enabled = await PrintBluetoothThermal.bluetoothEnabled;
      if (!enabled) {
        if (!mounted) return;
        setState(() {
          _paperWidthMm = savedWidth;
          _loading = false;
          _statusMessage =
              'Bluetooth apagado. Enciéndelo y vincula tu impresora térmica en Ajustes.';
        });
        return;
      }
      final paired = await PrintBluetoothThermal.pairedBluetooths;
      if (!mounted) return;
      setState(() {
        _devices = paired;
        _paperWidthMm = savedWidth;
        _selectedMac = savedMac ?? (paired.isNotEmpty ? paired.first.macAdress : null);
        _selectedName = savedName ?? (paired.isNotEmpty ? paired.first.name : null);
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _paperWidthMm = savedWidth;
        _loading = false;
        _statusMessage =
            'Verifica permisos de Bluetooth (Dispositivos cercanos) en Ajustes: $e';
      });
    }
  }

  Future<void> _doPrint() async {
    if (_selectedMac == null || _selectedMac!.isEmpty) return;
    setState(() {
      _printing = true;
      _statusMessage = null;
    });
    await ThermalPrinterService.savePreferences(
      mac: _selectedMac!,
      name: _selectedName ?? 'Impresora BT',
      paperWidthMm: _paperWidthMm,
    );
    final res = await ThermalPrinterService.printReceipt(
      macAddress: _selectedMac!,
      receipt: widget.receipt,
      paperWidthMm: _paperWidthMm,
    );
    if (!mounted) return;
    setState(() {
      _printing = false;
      _statusMessage = res.message;
    });
    if (res.ok) {
      final messenger = ScaffoldMessenger.of(context);
      Navigator.pop(context);
      messenger.showSnackBar(
        SnackBar(
          content: Text(res.message),
          backgroundColor: const Color(0xFF059669),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Padding(
      padding: EdgeInsets.fromLTRB(
        20,
        16,
        20,
        24 + MediaQuery.of(context).viewInsets.bottom,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Center(
            child: Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey.shade400,
                borderRadius: BorderRadius.circular(10),
              ),
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              const Icon(PhosphorIconsRegular.printer, size: 22),
              const SizedBox(width: 10),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      trRaw('Imprimir Ticket Térmico (BT)'),
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w800),
                    ),
                    Text(
                      trRaw('Comprobante ${widget.receipt.invoiceCode} · ${EscPosReceiptBuilder.formatMoney(widget.receipt.total)}'),
                      style: TextStyle(fontSize: 12, color: Colors.grey.shade500),
                    ),
                  ],
                ),
              ),
              IconButton(
                onPressed: _loading ? null : _initAndScan,
                icon: const Icon(PhosphorIconsRegular.arrowsClockwise, size: 18),
                tooltip: trRaw('Buscar impresoras'),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Text(trRaw('Ancho papel:'), style: TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600)),
              const SizedBox(width: 10),
              ChoiceChip(
                label: const Text('58mm'),
                selected: _paperWidthMm == 58,
                onSelected: (_) => setState(() => _paperWidthMm = 58),
              ),
              const SizedBox(width: 8),
              ChoiceChip(
                label: const Text('80mm'),
                selected: _paperWidthMm == 80,
                onSelected: (_) => setState(() => _paperWidthMm = 80),
              ),
            ],
          ),
          const SizedBox(height: 12),
          if (_loading)
            const Padding(
              padding: EdgeInsets.symmetric(vertical: 24),
              child: Center(child: CircularProgressIndicator()),
            )
          else if (_devices.isEmpty)
            Container(
              padding: const EdgeInsets.all(14),
              decoration: BoxDecoration(
                color: isDark ? Colors.white.withValues(alpha: 0.05) : Colors.grey.shade100,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Text(
                _statusMessage ??
                    'No hay impresoras Bluetooth vinculadas.\nVincula tu impresora térmica (58mm/80mm) en Ajustes de Android y pulsa actualizar.',
                style: const TextStyle(fontSize: 12.5),
              ),
            )
          else
            ConstrainedBox(
              constraints: const BoxConstraints(maxHeight: 220),
              child: ListView.separated(
                shrinkWrap: true,
                itemCount: _devices.length,
                separatorBuilder: (_, _) => const SizedBox(height: 6),
                itemBuilder: (_, idx) {
                  final d = _devices[idx];
                  final selected = d.macAdress == _selectedMac;
                  return InkWell(
                    onTap: () => setState(() {
                      _selectedMac = d.macAdress;
                      _selectedName = d.name;
                    }),
                    borderRadius: BorderRadius.circular(12),
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: selected
                              ? Theme.of(context).colorScheme.primary
                              : Colors.grey.withValues(alpha: 0.3),
                          width: selected ? 1.5 : 1,
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            PhosphorIconsRegular.bluetooth,
                            size: 18,
                            color: selected ? Theme.of(context).colorScheme.primary : Colors.grey,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  d.name.isEmpty ? 'Impresora Bluetooth' : d.name,
                                  style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13),
                                ),
                                Text(
                                  d.macAdress,
                                  style: TextStyle(fontSize: 11, color: Colors.grey.shade500),
                                ),
                              ],
                            ),
                          ),
                          if (selected)
                            Icon(
                              PhosphorIconsFill.checkCircle,
                              size: 18,
                              color: Theme.of(context).colorScheme.primary,
                            ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ),
          if (_statusMessage != null && _devices.isNotEmpty) ...[
            const SizedBox(height: 10),
            Text(
              _statusMessage!,
              style: const TextStyle(fontSize: 12, color: Colors.amber),
            ),
          ],
          const SizedBox(height: 16),
          FilledButton.icon(
            onPressed: (_printing || _selectedMac == null) ? null : _doPrint,
            icon: _printing
                ? const SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white),
                  )
                : const Icon(PhosphorIconsRegular.printer, size: 18),
            label: Text(_printing ? 'Imprimiendo...' : 'Imprimir Ticket ahora'),
          ),
        ],
      ),
    );
  }
}
