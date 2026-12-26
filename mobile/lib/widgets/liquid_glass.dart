import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';

import '../providers/offline_provider.dart';
import '../services/offline_engine.dart';
import '../l10n/app_tr.dart';

/// Contenedor Liquid Glass natural (inspirado en iOS 26), equilibrado para modo claro y oscuro.
class LiquidGlassSurface extends StatelessWidget {
  final Widget child;
  final BorderRadius borderRadius;
  final EdgeInsetsGeometry? padding;
  final double blurSigma;
  final Color? tintColor;
  final Color? borderColor;

  const LiquidGlassSurface({
    super.key,
    required this.child,
    this.borderRadius = const BorderRadius.all(Radius.circular(22)),
    this.padding,
    this.blurSigma = 16,
    this.tintColor,
    this.borderColor,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final bg = tintColor ??
        (isDark
            ? const Color(0xFF0E1726).withValues(alpha: 0.78)
            : Colors.white.withValues(alpha: 0.84));
    final border = borderColor ??
        (isDark
            ? Colors.white.withValues(alpha: 0.13)
            : Colors.white.withValues(alpha: 0.85));

    return ClipRRect(
      borderRadius: borderRadius,
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: blurSigma, sigmaY: blurSigma),
        child: Container(
          padding: padding,
          decoration: BoxDecoration(
            borderRadius: borderRadius,
            color: bg,
            gradient: LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: isDark
                  ? [
                      Colors.white.withValues(alpha: 0.08),
                      Colors.white.withValues(alpha: 0.02),
                    ]
                  : [
                      Colors.white.withValues(alpha: 0.92),
                      Colors.white.withValues(alpha: 0.74),
                    ],
            ),
            border: Border.all(color: border, width: 1.0),
            boxShadow: [
              BoxShadow(
                color: isDark
                    ? Colors.black.withValues(alpha: 0.35)
                    : const Color(0xFF0F172A).withValues(alpha: 0.08),
                blurRadius: 24,
                offset: const Offset(0, 10),
              ),
            ],
          ),
          child: child,
        ),
      ),
    );
  }
}

class LiquidNavItem {
  final IconData icon;
  final IconData selectedIcon;
  final String label;
  final int badgeCount;

  const LiquidNavItem({
    required this.icon,
    required this.selectedIcon,
    required this.label,
    this.badgeCount = 0,
  });
}

/// Barra de navegación inferior flotante estilo Liquid Glass.
class LiquidGlassNavBar extends StatelessWidget {
  final List<LiquidNavItem> items;
  final int selectedIndex;
  final ValueChanged<int> onSelect;

  const LiquidGlassNavBar({
    super.key,
    required this.items,
    required this.selectedIndex,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final primary = theme.colorScheme.primary;
    final isDark = theme.brightness == Brightness.dark;
    final bottomInset = MediaQuery.of(context).padding.bottom;

    return Padding(
      padding: EdgeInsets.fromLTRB(14, 0, 14, bottomInset > 0 ? bottomInset : 12),
      child: LiquidGlassSurface(
        borderRadius: BorderRadius.circular(28),
        blurSigma: 20,
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 6),
        child: Row(
          children: List.generate(items.length, (i) {
            final item = items[i];
            final active = i == selectedIndex;
            return Expanded(
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () {
                  HapticFeedback.selectionClick();
                  onSelect(i);
                },
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 220),
                  curve: Curves.easeOutCubic,
                  padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(22),
                    color: active
                        ? primary.withValues(alpha: isDark ? 0.24 : 0.13)
                        : Colors.transparent,
                    border: active
                        ? Border.all(
                            color: primary.withValues(alpha: isDark ? 0.45 : 0.25),
                            width: 0.9,
                          )
                        : null,
                  ),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Stack(
                        clipBehavior: Clip.none,
                        children: [
                          Icon(
                            active ? item.selectedIcon : item.icon,
                            size: 21,
                            color: active
                                ? primary
                                : (isDark
                                    ? Colors.white.withValues(alpha: 0.62)
                                    : const Color(0xFF475569)),
                          ),
                          if (item.badgeCount > 0)
                            Positioned(
                              right: -8,
                              top: -4,
                              child: Container(
                                padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF59E0B),
                                  borderRadius: BorderRadius.circular(99),
                                ),
                                child: Text(
                                  '${item.badgeCount}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 9.5,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 3),
                      Text(
                        item.label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          fontSize: 10.5,
                          fontWeight: active ? FontWeight.w700 : FontWeight.w500,
                          color: active
                              ? primary
                              : (isDark
                                  ? Colors.white.withValues(alpha: 0.62)
                                  : const Color(0xFF475569)),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            );
          }),
        ),
      ),
    );
  }
}

/// Banner global de estado Offline / Cola de Sincronización.
class OfflineStatusBanner extends ConsumerWidget {
  const OfflineStatusBanner({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final offline = ref.watch(offlineSyncProvider);
    final show = !offline.isOnline || offline.totalQueued > 0 || offline.isSyncing;
    if (!show) return const SizedBox.shrink();

    final isConflict = offline.conflictCount > 0;
    final Color accent = !offline.isOnline
        ? const Color(0xFFD97706)
        : isConflict
            ? const Color(0xFFE11D48)
            : const Color(0xFF0284C7);

    final String title = !offline.isOnline
        ? 'Modo sin conexión · Datos locales activos'
        : offline.isSyncing
            ? 'Sincronizando operaciones con el servidor...'
            : isConflict
                ? '${offline.conflictCount} operación(es) requieren revisión'
                : '${offline.pendingCount} operación(es) listas para sincronizar';

    return SafeArea(
      bottom: false,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 6, 12, 4),
        child: GestureDetector(
          onTap: () => showOfflineSyncQueueSheet(context),
          child: LiquidGlassSurface(
            borderRadius: BorderRadius.circular(16),
            blurSigma: 14,
            tintColor: accent.withValues(alpha: 0.16),
            borderColor: accent.withValues(alpha: 0.45),
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
            child: Row(
              children: [
                if (offline.isSyncing)
                  SizedBox(
                    width: 16,
                    height: 16,
                    child: CircularProgressIndicator(strokeWidth: 2, color: accent),
                  )
                else
                  Icon(
                    !offline.isOnline
                        ? PhosphorIconsFill.wifiSlash
                        : isConflict
                            ? PhosphorIconsFill.warningCircle
                            : PhosphorIconsFill.cloudArrowUp,
                    color: accent,
                    size: 18,
                  ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        title,
                        style: TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: Theme.of(context).colorScheme.onSurface,
                        ),
                      ),
                      if (offline.totalQueued > 0)
                        Text(
                          trRaw('Toca para ver la cola (${offline.totalQueued} en dispositivo)'),
                          style: TextStyle(
                            fontSize: 10.5,
                            color: Theme.of(context)
                                .colorScheme
                                .onSurface
                                .withValues(alpha: 0.65),
                          ),
                        ),
                    ],
                  ),
                ),
                if (offline.isOnline && offline.pendingCount > 0 && !offline.isSyncing)
                  TextButton(
                    onPressed: () =>
                        ref.read(offlineSyncProvider.notifier).syncQueue(),
                    style: TextButton.styleFrom(
                      backgroundColor: accent,
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                      minimumSize: Size.zero,
                      tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(10),
                      ),
                    ),
                    child: Text(
                      trRaw('Sincronizar'),
                      style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700),
                    ),
                  )
                else
                  Icon(
                    PhosphorIconsRegular.caretRight,
                    size: 16,
                    color: accent,
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Modal detallado para inspeccionar, reintentar o descartar operaciones offline pendientes/en conflicto.
void showOfflineSyncQueueSheet(BuildContext context) {
  showModalBottomSheet(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (ctx) => const _OfflineSyncQueueSheet(),
  );
}

class _OfflineSyncQueueSheet extends ConsumerWidget {
  const _OfflineSyncQueueSheet();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final offline = ref.watch(offlineSyncProvider);
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return DraggableScrollableSheet(
      initialChildSize: 0.68,
      minChildSize: 0.42,
      maxChildSize: 0.92,
      builder: (context, scrollController) {
        return Container(
          decoration: BoxDecoration(
            color: isDark ? const Color(0xFF0E1624) : Colors.white,
            borderRadius: const BorderRadius.vertical(top: Radius.circular(28)),
            border: Border.all(
              color: isDark
                  ? Colors.white.withValues(alpha: 0.12)
                  : const Color(0xFFE2E8F0),
            ),
          ),
          child: Column(
            children: [
              const SizedBox(height: 10),
              Container(
                width: 42,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey.withValues(alpha: 0.4),
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 16, 20, 12),
                child: Row(
                  children: [
                    Icon(
                      offline.isOnline
                          ? PhosphorIconsFill.cloudCheck
                          : PhosphorIconsFill.wifiSlash,
                      color: offline.isOnline
                          ? const Color(0xFF10B981)
                          : const Color(0xFFF59E0B),
                      size: 24,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            trRaw('Centro Offline y Sincronización'),
                            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700),
                          ),
                          Text(
                            offline.isOnline
                                ? 'Conectado · ${offline.totalQueued} en cola'
                                : 'Sin conexión · Las ventas se guardan localmente',
                            style: TextStyle(
                              fontSize: 12,
                              color: isDark ? Colors.white60 : Colors.black54,
                            ),
                          ),
                        ],
                      ),
                    ),
                    if (offline.totalQueued > 0)
                      FilledButton.icon(
                        onPressed: offline.isSyncing
                            ? null
                            : () async {
                                final count = await ref
                                    .read(offlineSyncProvider.notifier)
                                    .syncQueue(includeConflicts: true);
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                      content: Text(
                                        count > 0
                                            ? '$count operación(es) sincronizada(s).'
                                            : 'No fue posible sincronizar aún. Verifica tu señal.',
                                      ),
                                    ),
                                  );
                                }
                              },
                        icon: offline.isSyncing
                            ? const SizedBox(
                                width: 14,
                                height: 14,
                                child: CircularProgressIndicator(
                                  strokeWidth: 2,
                                  color: Colors.white,
                                ),
                              )
                            : const Icon(PhosphorIconsRegular.arrowsClockwise, size: 15),
                        label: Text(trRaw('Sincronizar'), style: TextStyle(fontSize: 12)),
                      ),
                  ],
                ),
              ),
              const Divider(height: 1),
              Expanded(
                child: offline.queue.isEmpty
                    ? Center(
                        child: Padding(
                          padding: const EdgeInsets.all(28),
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(
                                PhosphorIconsFill.checkCircle,
                                color: Color(0xFF10B981),
                                size: 48,
                              ),
                              const SizedBox(height: 10),
                              Text(
                                trRaw('Todo está sincronizado'),
                                style: TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                trRaw('No tienes ventas ni gastos pendientes por subir a la nube.'),
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 12.5,
                                  color: isDark ? Colors.white60 : Colors.black54,
                                ),
                              ),
                            ],
                          ),
                        ),
                      )
                    : ListView.separated(
                        controller: scrollController,
                        padding: const EdgeInsets.all(16),
                        itemCount: offline.queue.length,
                        separatorBuilder: (_, _) => const SizedBox(height: 10),
                        itemBuilder: (context, idx) {
                          final op = offline.queue[idx];
                          final isConflict = op.status == OfflineOpStatus.conflict;
                          final badgeColor = isConflict
                              ? const Color(0xFFE11D48)
                              : const Color(0xFFD97706);

                          return Container(
                            padding: const EdgeInsets.all(14),
                            decoration: BoxDecoration(
                              borderRadius: BorderRadius.circular(16),
                              color: isDark
                                  ? Colors.white.withValues(alpha: 0.04)
                                  : const Color(0xFFF8FAFC),
                              border: Border.all(
                                color: isConflict
                                    ? const Color(0xFFE11D48).withValues(alpha: 0.45)
                                    : (isDark
                                        ? Colors.white.withValues(alpha: 0.08)
                                        : const Color(0xFFE2E8F0)),
                              ),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Container(
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 3,
                                      ),
                                      decoration: BoxDecoration(
                                        color: badgeColor.withValues(alpha: 0.14),
                                        borderRadius: BorderRadius.circular(8),
                                      ),
                                      child: Text(
                                        '${op.localCode} · ${op.type == OfflineOpType.sale ? 'VENTA' : 'GASTO'}',
                                        style: TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w800,
                                          color: badgeColor,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Expanded(
                                      child: Text(
                                        op.businessName,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: const TextStyle(
                                          fontSize: 12,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                    ),
                                    Text(
                                      '\$${op.total.toStringAsFixed(0)}',
                                      style: const TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  op.summary,
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: isDark ? Colors.white70 : Colors.black87,
                                  ),
                                ),
                                if (op.errorMessage != null) ...[
                                  const SizedBox(height: 6),
                                  Text(
                                    trRaw('Motivo: ${op.errorMessage}'),
                                    style: const TextStyle(
                                      fontSize: 11.5,
                                      color: Color(0xFFE11D48),
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                                const SizedBox(height: 8),
                                Row(
                                  mainAxisAlignment: MainAxisAlignment.end,
                                  children: [
                                    TextButton.icon(
                                      onPressed: () => ref
                                          .read(offlineSyncProvider.notifier)
                                          .discardOp(op.id),
                                      icon: const Icon(PhosphorIconsRegular.trash, size: 15),
                                      label: Text(trRaw('Descartar')),
                                      style: TextButton.styleFrom(
                                        foregroundColor: const Color(0xFFE11D48),
                                      ),
                                    ),
                                    const SizedBox(width: 6),
                                    OutlinedButton.icon(
                                      onPressed: offline.isSyncing
                                          ? null
                                          : () => ref
                                              .read(offlineSyncProvider.notifier)
                                              .retrySingle(op.id),
                                      icon: const Icon(
                                        PhosphorIconsRegular.arrowClockwise,
                                        size: 15,
                                      ),
                                      label: Text(trRaw('Reintentar')),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          );
                        },
                      ),
              ),
            ],
          ),
        );
      },
    );
  }
}
