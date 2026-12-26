import 'package:flutter/material.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../api/api_client.dart';
import '../l10n/app_tr.dart';

class NotificationBellButton extends StatefulWidget {
  final Color? iconColor;
  const NotificationBellButton({super.key, this.iconColor});

  @override
  State<NotificationBellButton> createState() => _NotificationBellButtonState();
}

class _NotificationBellButtonState extends State<NotificationBellButton> {
  int _unread = 0;

  @override
  void initState() {
    super.initState();
    _fetchCount();
  }

  Future<void> _fetchCount() async {
    try {
      final res = await apiClient.get('/settings/notifications?limit=25');
      if (res.data is Map && mounted) {
        final rawUnread = res.data['unread_count'];
        if (rawUnread is num) {
          setState(() => _unread = rawUnread.toInt());
        } else {
          final items = (res.data['items'] as List?) ?? [];
          setState(
            () => _unread = items.where((e) => e['is_read'] != true).length,
          );
        }
      }
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        IconButton(
          tooltip: trRaw('Notificaciones'),
          icon: Icon(
            PhosphorIconsRegular.bell,
            color: widget.iconColor,
          ),
          onPressed: () async {
            await showNotificationsSheet(context);
            _fetchCount();
          },
        ),
        if (_unread > 0)
          Positioned(
            right: 8,
            top: 8,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
              decoration: BoxDecoration(
                color: const Color(0xFFEF4444),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: Colors.black26, width: 1),
              ),
              constraints: const BoxConstraints(minWidth: 16, minHeight: 16),
              child: Text(
                _unread > 99 ? '99+' : '$_unread',
                textAlign: TextAlign.center,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 9.5,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
          ),
      ],
    );
  }
}

Future<void> showNotificationsSheet(BuildContext context) {
  return showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
    ),
    builder: (_) => const _NotificationsSheetBody(),
  );
}

class _NotificationsSheetBody extends StatefulWidget {
  const _NotificationsSheetBody();

  @override
  State<_NotificationsSheetBody> createState() =>
      _NotificationsSheetBodyState();
}

class _NotificationsSheetBodyState extends State<_NotificationsSheetBody> {
  bool _loading = true;
  List<Map<String, dynamic>> _items = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _loading = true);
    try {
      final res = await apiClient.get('/settings/notifications?limit=40');
      if (mounted) {
        final raw = res.data is Map ? (res.data['items'] as List?) : (res.data as List?);
        setState(() {
          _items = (raw ?? [])
              .map((e) => Map<String, dynamic>.from(e as Map))
              .toList();
        });
      }
    } catch (_) {
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _markRead(String id) async {
    try {
      await apiClient.post('/settings/notifications/$id/read');
      if (mounted) {
        setState(() {
          for (final item in _items) {
            if (item['id']?.toString() == id) {
              item['is_read'] = true;
            }
          }
        });
      }
    } catch (_) {}
  }

  Future<void> _markAllRead() async {
    try {
      await apiClient.post('/settings/notifications/read-all');
      if (mounted) {
        setState(() {
          for (final item in _items) {
            item['is_read'] = true;
          }
        });
      }
    } catch (_) {}
  }

  Color _severityColor(String? sev) {
    switch (sev?.toLowerCase()) {
      case 'error':
      case 'critical':
        return const Color(0xFFEF4444);
      case 'warning':
        return const Color(0xFFF59E0B);
      case 'success':
        return const Color(0xFF10B981);
      default:
        return const Color(0xFF38BDF8);
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final muted = isDark ? const Color(0xFF94A3B8) : const Color(0xFF64748B);
    final border = isDark ? const Color(0xFF273244) : const Color(0xFFE2E8F0);
    final unreadCount = _items.where((i) => i['is_read'] != true).length;

    return DraggableScrollableSheet(
      initialChildSize: 0.72,
      minChildSize: 0.45,
      maxChildSize: 0.92,
      expand: false,
      builder: (_, scrollCtrl) => Column(
        children: [
          const SizedBox(height: 10),
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: muted.withValues(alpha: 0.35),
              borderRadius: BorderRadius.circular(10),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(18, 14, 14, 10),
            child: Row(
              children: [
                const Icon(PhosphorIconsRegular.bellRinging, size: 20),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    trRaw('Notificaciones ($unreadCount sin leer)'),
                    style: const TextStyle(
                      fontSize: 16.5,
                      fontWeight: FontWeight.w800,
                    ),
                  ),
                ),
                if (unreadCount > 0)
                  TextButton(
                    onPressed: _markAllRead,
                    child: Text(trRaw('Marcar todas')),
                  ),
                IconButton(
                  icon: const Icon(PhosphorIconsRegular.arrowsClockwise, size: 18),
                  onPressed: _load,
                ),
              ],
            ),
          ),
          Divider(height: 1, color: border),
          Expanded(
            child: _loading
                ? const Center(child: CircularProgressIndicator())
                : _items.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              PhosphorIconsRegular.bellSlash,
                              size: 40,
                              color: muted.withValues(alpha: 0.5),
                            ),
                            const SizedBox(height: 10),
                            Text(
                              trRaw('Sin notificaciones recientes'),
                              style: TextStyle(color: muted, fontSize: 14),
                            ),
                          ],
                        ),
                      )
                    : ListView.separated(
                        controller: scrollCtrl,
                        padding: const EdgeInsets.all(14),
                        itemCount: _items.length,
                        separatorBuilder: (_, _) => const SizedBox(height: 10),
                        itemBuilder: (_, idx) {
                          final n = _items[idx];
                          final isRead = n['is_read'] == true;
                          final sevColor = _severityColor(n['severity']?.toString());

                          return InkWell(
                            borderRadius: BorderRadius.circular(14),
                            onTap: isRead
                                ? null
                                : () => _markRead(n['id'].toString()),
                            child: Container(
                              padding: const EdgeInsets.all(13),
                              decoration: BoxDecoration(
                                color: isRead
                                    ? (isDark
                                        ? const Color(0xFF111827)
                                        : Colors.white)
                                    : sevColor.withValues(
                                        alpha: isDark ? 0.12 : 0.07,
                                      ),
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(
                                  color: isRead
                                      ? border
                                      : sevColor.withValues(alpha: 0.35),
                                ),
                              ),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Container(
                                    width: 10,
                                    height: 10,
                                    margin: const EdgeInsets.only(top: 5),
                                    decoration: BoxDecoration(
                                      color: isRead ? muted.withValues(alpha: 0.35) : sevColor,
                                      shape: BoxShape.circle,
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          n['title']?.toString() ?? 'Aviso del sistema',
                                          style: TextStyle(
                                            fontWeight: isRead
                                                ? FontWeight.w600
                                                : FontWeight.w800,
                                            fontSize: 13.5,
                                          ),
                                        ),
                                        if ((n['message']?.toString() ?? '').isNotEmpty) ...[
                                          const SizedBox(height: 4),
                                          Text(
                                            n['message'].toString(),
                                            style: TextStyle(
                                              fontSize: 12.5,
                                              color: muted,
                                              height: 1.4,
                                            ),
                                          ),
                                        ],
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),
          ),
        ],
      ),
    );
  }
}
