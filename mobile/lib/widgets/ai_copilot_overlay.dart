import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:dio/dio.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../api/api_client.dart';
import '../providers/auth_provider.dart';
import '../providers/businesses_provider.dart';
import '../l10n/app_tr.dart';

enum _CopilotCorner { bottomRight, bottomLeft, topRight, topLeft }

/// Muñequito flotante del Copiloto IA (Groq) presente en toda la app móvil
/// cuando el módulo + suscripción + permiso están activos.
class AICopilotOverlay extends ConsumerStatefulWidget {
  final Widget child;
  const AICopilotOverlay({super.key, required this.child});

  @override
  ConsumerState<AICopilotOverlay> createState() => _AICopilotOverlayState();
}

class _AICopilotOverlayState extends ConsumerState<AICopilotOverlay>
    with SingleTickerProviderStateMixin {
  static const _cornerKey = 'copilot_corner_v1';
  static const _hiddenKey = 'copilot_hidden_v1';

  late final AnimationController _floatCtrl;
  bool _sheetOpen = false;
  bool _hidden = false;
  _CopilotCorner _corner = _CopilotCorner.bottomRight;
  Offset? _dragOffset;

  final List<Map<String, dynamic>> _messages = [
    {
      'role': 'assistant',
      'content':
          'Listo. Tengo visibilidad en vivo de tus negocios, inventario y ventas. Pídeme comparativas entre sedes, sugerencias de traslado, ajustes o dime reglas de tu operación para recordarlas.',
      'actions': <Map<String, dynamic>>[],
    }
  ];

  @override
  void initState() {
    super.initState();
    _floatCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2400),
    )..repeat(reverse: true);
    _loadPrefs();
  }

  Future<void> _loadPrefs() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final savedCorner = prefs.getString(_cornerKey);
      final savedHidden = prefs.getBool(_hiddenKey) ?? false;
      if (!mounted) return;
      setState(() {
        _hidden = savedHidden;
        if (savedCorner != null) {
          _corner = _CopilotCorner.values.firstWhere(
            (e) => e.name == savedCorner,
            orElse: () => _CopilotCorner.bottomRight,
          );
        }
      });
    } catch (_) {}
  }

  Future<void> _setCorner(_CopilotCorner next) async {
    setState(() {
      _corner = next;
      _dragOffset = null;
    });
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(_cornerKey, next.name);
    } catch (_) {}
  }

  Future<void> _setHidden(bool next) async {
    setState(() => _hidden = next);
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(_hiddenKey, next);
    } catch (_) {}
  }

  Offset _cornerAnchor(Size screen, EdgeInsets padding) {
    const pillW = 148.0;
    const pillH = 54.0;
    final leftX = 12.0;
    final rightX = (screen.width - pillW - 12.0).clamp(12.0, screen.width);
    final topY = padding.top + 64.0;
    final bottomY = (screen.height - padding.bottom - pillH - 86.0)
        .clamp(topY, screen.height - pillH - 16.0);

    switch (_corner) {
      case _CopilotCorner.topLeft:
        return Offset(leftX, topY);
      case _CopilotCorner.topRight:
        return Offset(rightX, topY);
      case _CopilotCorner.bottomLeft:
        return Offset(leftX, bottomY);
      case _CopilotCorner.bottomRight:
        return Offset(rightX, bottomY);
    }
  }

  @override
  void dispose() {
    _floatCtrl.dispose();
    super.dispose();
  }

  void _openCopilotSheet() {
    if (_sheetOpen) return;
    setState(() => _sheetOpen = true);
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (_) => _CopilotChatSheet(
        messages: _messages,
        onClear: () {
          _messages
            ..clear()
            ..add({
              'role': 'assistant',
              'content': 'Conversación reiniciada. ¿Qué deseas consultar o gestionar?',
              'actions': <Map<String, dynamic>>[],
            });
        },
      ),
    ).whenComplete(() {
      if (mounted) setState(() => _sheetOpen = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final showMascot = auth.canUseCopilot;
    final primary = Theme.of(context).colorScheme.primary;
    final media = MediaQuery.of(context);
    final screen = media.size;
    final anchor = _cornerAnchor(screen, media.padding);
    final pos = _dragOffset ?? anchor;
    final isRight = _corner == _CopilotCorner.bottomRight || _corner == _CopilotCorner.topRight;

    return Stack(
      children: [
        widget.child,
        if (showMascot && !_sheetOpen && _hidden)
          Positioned(
            right: isRight ? 0 : null,
            left: isRight ? null : 0,
            top: screen.height * 0.45,
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                onTap: () => _setHidden(false),
                borderRadius: BorderRadius.horizontal(
                  left: isRight ? const Radius.circular(14) : Radius.zero,
                  right: isRight ? Radius.zero : const Radius.circular(14),
                ),
                child: Container(
                  width: 28,
                  height: 48,
                  decoration: BoxDecoration(
                    color: const Color(0xFF111827).withValues(alpha: 0.88),
                    borderRadius: BorderRadius.horizontal(
                      left: isRight ? const Radius.circular(14) : Radius.zero,
                      right: isRight ? Radius.zero : const Radius.circular(14),
                    ),
                    border: Border.all(color: primary.withValues(alpha: 0.7), width: 1.2),
                  ),
                  child: const Icon(
                    PhosphorIconsFill.sparkle,
                    color: Color(0xFFF59E0B),
                    size: 16,
                  ),
                ),
              ),
            ),
          ),
        if (showMascot && !_sheetOpen && !_hidden)
          AnimatedPositioned(
            duration: _dragOffset == null
                ? const Duration(milliseconds: 240)
                : Duration.zero,
            curve: Curves.easeOutCubic,
            left: pos.dx,
            top: pos.dy,
            child: GestureDetector(
              onPanStart: (_) => setState(() => _dragOffset = anchor),
              onPanUpdate: (details) {
                final cur = _dragOffset ?? anchor;
                setState(() {
                  _dragOffset = Offset(
                    (cur.dx + details.delta.dx).clamp(8.0, screen.width - 148.0),
                    (cur.dy + details.delta.dy).clamp(media.padding.top + 8.0, screen.height - 72.0),
                  );
                });
              },
              onPanEnd: (_) {
                final cur = _dragOffset ?? anchor;
                final cx = cur.dx + 74.0;
                final cy = cur.dy + 27.0;
                final snapRight = cx >= screen.width / 2;
                final snapBottom = cy >= screen.height / 2;
                final target = snapBottom
                    ? (snapRight ? _CopilotCorner.bottomRight : _CopilotCorner.bottomLeft)
                    : (snapRight ? _CopilotCorner.topRight : _CopilotCorner.topLeft);
                _setCorner(target);
              },
              child: AnimatedBuilder(
                animation: _floatCtrl,
                builder: (_, child) {
                  final dy = _dragOffset == null ? -4.0 * _floatCtrl.value : 0.0;
                  return Transform.translate(offset: Offset(0, dy), child: child);
                },
                child: Stack(
                  clipBehavior: Clip.none,
                  children: [
                    Material(
                      color: Colors.transparent,
                      child: InkWell(
                        onTap: _openCopilotSheet,
                        borderRadius: BorderRadius.circular(32),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
                          decoration: BoxDecoration(
                            color: const Color(0xFF111827),
                            borderRadius: BorderRadius.circular(32),
                            border: Border.all(color: primary, width: 2),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.28),
                                blurRadius: 14,
                                offset: const Offset(0, 6),
                              ),
                            ],
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              _MascotBadge(primary: primary),
                              const SizedBox(width: 8),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Text(
                                    trRaw('Copiloto IA'),
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 11.5,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                  Text(
                                    trRaw('GROQ'),
                                    style: TextStyle(
                                      color: Color(0xFFF59E0B),
                                      fontSize: 9.5,
                                      fontWeight: FontWeight.w700,
                                      letterSpacing: 0.8,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(width: 4),
                            ],
                          ),
                        ),
                      ),
                    ),
                    Positioned(
                      top: -6,
                      right: isRight ? null : -6,
                      left: isRight ? -6 : null,
                      child: GestureDetector(
                        onTap: () => _setHidden(true),
                        child: Container(
                          width: 22,
                          height: 22,
                          decoration: BoxDecoration(
                            color: const Color(0xFF1E293B),
                            shape: BoxShape.circle,
                            border: Border.all(color: Colors.white24, width: 1.2),
                          ),
                          child: const Icon(
                            PhosphorIconsRegular.x,
                            size: 12,
                            color: Colors.white70,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class _MascotBadge extends StatelessWidget {
  final Color primary;
  const _MascotBadge({required this.primary});

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        Container(
          width: 34,
          height: 34,
          decoration: BoxDecoration(
            color: primary,
            borderRadius: BorderRadius.circular(11),
            border: Border.all(color: Colors.white, width: 1.6),
          ),
          child: Center(
            child: Container(
              width: 22,
              height: 12,
              decoration: BoxDecoration(
                color: const Color(0xFF0F172A),
                borderRadius: BorderRadius.circular(4),
              ),
              child: const Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  CircleAvatar(radius: 2.3, backgroundColor: Color(0xFF38BDF8)),
                  CircleAvatar(radius: 2.3, backgroundColor: Color(0xFF38BDF8)),
                ],
              ),
            ),
          ),
        ),
        Positioned(
          right: -2,
          bottom: -2,
          child: Container(
            width: 10,
            height: 10,
            decoration: BoxDecoration(
              color: const Color(0xFF34D399),
              shape: BoxShape.circle,
              border: Border.all(color: const Color(0xFF111827), width: 1.5),
            ),
          ),
        ),
      ],
    );
  }
}

class _CopilotChatSheet extends ConsumerStatefulWidget {
  final List<Map<String, dynamic>> messages;
  final VoidCallback onClear;
  const _CopilotChatSheet({required this.messages, required this.onClear});

  @override
  ConsumerState<_CopilotChatSheet> createState() => _CopilotChatSheetState();
}

class _CopilotChatSheetState extends ConsumerState<_CopilotChatSheet> {
  final _inputCtrl = TextEditingController();
  final _scrollCtrl = ScrollController();
  bool _sending = false;
  Map<String, dynamic>? _usage;

  static const _quickPrompts = [
    'Compara el rendimiento de todos mis negocios este mes',
    '¿Qué faltantes puedo cubrir trasladando stock desde otra sede?',
    'Detecta inventario estancado sin ventas en 30 días',
    'Recuerda que mi margen mínimo objetivo es 25%',
  ];

  @override
  void initState() {
    super.initState();
    _usage = ref.read(authProvider).aiSubscription;
  }

  @override
  void dispose() {
    _inputCtrl.dispose();
    _scrollCtrl.dispose();
    super.dispose();
  }

  void _scrollBottom() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollCtrl.hasClients) {
        _scrollCtrl.animateTo(
          _scrollCtrl.position.maxScrollExtent,
          duration: const Duration(milliseconds: 220),
          curve: Curves.easeOut,
        );
      }
    });
  }

  Future<void> _send([String? overrideText]) async {
    final text = (overrideText ?? _inputCtrl.text).trim();
    if (text.isEmpty || _sending) return;

    setState(() {
      widget.messages.add({'role': 'user', 'content': text, 'actions': <Map<String, dynamic>>[]});
      _inputCtrl.clear();
      _sending = true;
    });
    _scrollBottom();

    try {
      final biz = ref.read(currentBusinessProvider);
      final recent = widget.messages
          .skip(widget.messages.length > 14 ? widget.messages.length - 14 : 0)
          .map((m) => {'role': m['role'], 'content': m['content']})
          .toList();

      final res = await apiClient.post('/ai/chat', data: {
        'messages': recent,
        'business_id': biz?['id']?.toString(),
      });
      final data = Map<String, dynamic>.from(res.data as Map);
      if (mounted) {
        setState(() {
          widget.messages.add({
            'role': 'assistant',
            'content': data['reply']?.toString() ?? 'Listo.',
            'actions': (data['actions_executed'] as List?)
                    ?.map((e) => Map<String, dynamic>.from(e as Map))
                    .toList() ??
                <Map<String, dynamic>>[],
          });
          if (data['usage'] is Map) {
            _usage = Map<String, dynamic>.from(data['usage'] as Map);
          }
        });
        _scrollBottom();
      }
    } on DioException catch (e) {
      final detail = e.response?.data is Map ? e.response?.data['detail']?.toString() : e.message;
      if (mounted) {
        setState(() {
          widget.messages.add({
            'role': 'assistant',
            'content': 'Error: ${detail ?? 'No pude responder en este momento'}',
            'actions': <Map<String, dynamic>>[],
          });
        });
      }
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = ref.watch(authProvider);
    final biz = ref.watch(currentBusinessProvider);
    final primary = Theme.of(context).colorScheme.primary;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;

    return Padding(
      padding: EdgeInsets.only(bottom: bottomInset),
      child: SizedBox(
        height: MediaQuery.of(context).size.height * 0.80,
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.fromLTRB(16, 14, 10, 14),
              decoration: const BoxDecoration(
                color: Color(0xFF111827),
                borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
              ),
              child: Row(
                children: [
                  _MascotBadge(primary: primary),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          trRaw('Copiloto IA · Groq'),
                          style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 15),
                        ),
                        Text(
                          biz != null ? 'Contexto: ${biz['name']}' : 'Vista global multi-negocio',
                          style: const TextStyle(color: Color(0xFF94A3B8), fontSize: 11.5),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    icon: const Icon(PhosphorIconsRegular.trash, color: Color(0xFF94A3B8), size: 19),
                    onPressed: () {
                      widget.onClear();
                      setState(() {});
                    },
                  ),
                  IconButton(
                    icon: const Icon(PhosphorIconsRegular.x, color: Colors.white, size: 20),
                    onPressed: () => Navigator.pop(context),
                  ),
                ],
              ),
            ),
            if (!auth.isSuperAdmin && _usage != null && _usage!.isNotEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                color: isDark ? const Color(0xFF1E293B) : const Color(0xFFE2E8F0),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      trRaw('Plan: ${(_usage!['status'] ?? 'activo').toString().toUpperCase()}'),
                      style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
                    ),
                    Text(
                      _usage!['monthly_limit'] != null
                          ? '${_usage!['used_this_month'] ?? 0} / ${_usage!['monthly_limit']} consultas'
                          : '${_usage!['used_this_month'] ?? 0} consultas',
                      style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
              ),
            Expanded(
              child: ListView.builder(
                controller: _scrollCtrl,
                padding: const EdgeInsets.all(14),
                itemCount: widget.messages.length + (_sending ? 1 : 0) + (widget.messages.length <= 1 ? 1 : 0),
                itemBuilder: (_, idx) {
                  if (idx < widget.messages.length) {
                    final m = widget.messages[idx];
                    final isUser = m['role'] == 'user';
                    final actions = (m['actions'] as List?) ?? const [];
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Column(
                        crossAxisAlignment: isUser ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                        children: [
                          if (actions.isNotEmpty)
                            Wrap(
                              spacing: 6,
                              runSpacing: 4,
                              children: actions.map((a) {
                                return Container(
                                  margin: const EdgeInsets.only(bottom: 4),
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                  decoration: BoxDecoration(
                                    color: const Color(0xFF10B981).withValues(alpha: 0.14),
                                    borderRadius: BorderRadius.circular(6),
                                  ),
                                  child: Text(
                                    '⚙ ${a['summary'] ?? a['tool']}',
                                    style: const TextStyle(
                                      fontSize: 10.5,
                                      fontWeight: FontWeight.w600,
                                      color: Color(0xFF047857),
                                    ),
                                  ),
                                );
                              }).toList(),
                            ),
                          Container(
                            constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.82),
                            padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 10),
                            decoration: BoxDecoration(
                              color: isUser
                                  ? primary
                                  : (isDark ? const Color(0xFF1E293B) : const Color(0xFFF1F5F9)),
                              borderRadius: BorderRadius.circular(12),
                            ),
                            child: Text(
                              m['content']?.toString() ?? '',
                              style: TextStyle(
                                fontSize: 13.5,
                                height: 1.38,
                                color: isUser ? Colors.white : null,
                              ),
                            ),
                          ),
                        ],
                      ),
                    );
                  }
                  if (_sending && idx == widget.messages.length) {
                    return Padding(
                      padding: EdgeInsets.symmetric(vertical: 6),
                      child: Row(
                        children: [
                          SizedBox(width: 14, height: 14, child: CircularProgressIndicator(strokeWidth: 2)),
                          SizedBox(width: 8),
                          Text(trRaw('Consultando sistema con Groq...'), style: TextStyle(fontSize: 12, color: Colors.grey)),
                        ],
                      ),
                    );
                  }
                  return Padding(
                    padding: const EdgeInsets.only(top: 8),
                    child: Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: _quickPrompts
                          .map((q) => ActionChip(
                                label: Text(q, style: const TextStyle(fontSize: 11.5)),
                                onPressed: () => _send(q),
                              ))
                          .toList(),
                    ),
                  );
                },
              ),
            ),
            Container(
              padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
              decoration: BoxDecoration(
                border: Border(top: BorderSide(color: Theme.of(context).dividerColor)),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _inputCtrl,
                      textInputAction: TextInputAction.send,
                      onSubmitted: (_) => _send(),
                      decoration: InputDecoration(
                        hintText: trRaw('Consulta inventario, ventas o pide una acción...'),
                        isDense: true,
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton(
                    onPressed: _sending ? null : () => _send(),
                    style: FilledButton.styleFrom(
                      minimumSize: const Size(48, 48),
                      padding: EdgeInsets.zero,
                    ),
                    child: const Icon(PhosphorIconsRegular.paperPlaneRight, size: 20),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}
