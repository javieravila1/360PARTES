import 'dart:math' as math;
import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:phosphoricons_flutter/phosphoricons_flutter.dart';
import '../l10n/app_tr.dart';

/* ============================================================================
 * 1. SKELETON SHIMMER (Pattern #6 — Skeleton while content loads)
 * ============================================================================ */
class AppShimmerSkeleton extends StatefulWidget {
  final double height;
  final double? width;
  final double borderRadius;

  const AppShimmerSkeleton({
    super.key,
    required this.height,
    this.width,
    this.borderRadius = 16,
  });

  @override
  State<AppShimmerSkeleton> createState() => _AppShimmerSkeletonState();
}

class _AppShimmerSkeletonState extends State<AppShimmerSkeleton>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1100),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final base = isDark ? const Color(0xFF1E293B) : const Color(0xFFE2E8F0);
    final highlight = isDark ? const Color(0xFF334155) : const Color(0xFFF1F5F9);

    return AnimatedBuilder(
      animation: _ctrl,
      builder: (_, _) => Container(
        height: widget.height,
        width: widget.width ?? double.infinity,
        decoration: BoxDecoration(
          color: Color.lerp(base, highlight, _ctrl.value),
          borderRadius: BorderRadius.circular(widget.borderRadius),
        ),
      ),
    );
  }
}

class DashboardSkeletonView extends StatelessWidget {
  const DashboardSkeletonView({super.key});

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
        children: [
          const AppShimmerSkeleton(height: 170, borderRadius: 24),
          const SizedBox(height: 16),
          Row(
            children: const [
              Expanded(child: AppShimmerSkeleton(height: 116, borderRadius: 20)),
              SizedBox(width: 12),
              Expanded(child: AppShimmerSkeleton(height: 116, borderRadius: 20)),
            ],
          ),
          const SizedBox(height: 16),
          const AppShimmerSkeleton(height: 200, borderRadius: 22),
          const SizedBox(height: 16),
          const AppShimmerSkeleton(height: 150, borderRadius: 22),
        ],
      ),
    );
  }
}

class InventoryListSkeleton extends StatelessWidget {
  const InventoryListSkeleton({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.fromLTRB(16, 6, 16, 96),
      itemCount: 7,
      separatorBuilder: (_, _) => const SizedBox(height: 10),
      itemBuilder: (_, _) => const AppShimmerSkeleton(height: 76, borderRadius: 16),
    );
  }
}

/* ============================================================================
 * 2. FLOATING PILL TOAST (Pattern #7 — Confirm without blocking)
 * ============================================================================ */
class AppFloatingToast {
  static void show(
    BuildContext context,
    String message, {
    bool isError = false,
    bool isSuccess = false,
  }) {
    final messenger = ScaffoldMessenger.maybeOf(context);
    if (messenger == null) return;
    messenger.hideCurrentSnackBar();
    final accent = isError
        ? const Color(0xFFEF4444)
        : isSuccess
            ? const Color(0xFF10B981)
            : const Color(0xFF38BDF8);
    final icon = isError
        ? PhosphorIconsFill.warningCircle
        : isSuccess
            ? PhosphorIconsFill.checkCircle
            : PhosphorIconsFill.info;

    messenger.showSnackBar(
      SnackBar(
        behavior: SnackBarBehavior.floating,
        elevation: 8,
        margin: const EdgeInsets.fromLTRB(16, 0, 16, 86),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        backgroundColor: const Color(0xFF0F172A),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(999),
          side: BorderSide(color: accent.withValues(alpha: 0.45)),
        ),
        duration: const Duration(milliseconds: 2600),
        content: Row(
          children: [
            Icon(icon, color: accent, size: 18),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                message,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                ),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/* ============================================================================
 * 3. BOTTOM SHEET HELPER (Pattern #2 — More options, same screen)
 * ============================================================================ */
class AppBottomSheet {
  static Future<T?> show<T>({
    required BuildContext context,
    required String title,
    required Widget child,
  }) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return showModalBottomSheet<T>(
      context: context,
      isScrollControlled: true,
      backgroundColor: isDark ? const Color(0xFF0E1728) : Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => SafeArea(
        top: false,
        child: Padding(
          padding: EdgeInsets.only(
            left: 20,
            right: 20,
            top: 10,
            bottom: MediaQuery.of(ctx).viewInsets.bottom + 20,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Center(
                child: Container(
                  width: 42,
                  height: 4,
                  margin: const EdgeInsets.only(bottom: 14),
                  decoration: BoxDecoration(
                    color: isDark ? Colors.white24 : Colors.black12,
                    borderRadius: BorderRadius.circular(999),
                  ),
                ),
              ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      title,
                      style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ),
                  IconButton(
                    icon: const Icon(PhosphorIconsRegular.x, size: 18),
                    onPressed: () => Navigator.pop(ctx),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              child,
            ],
          ),
        ),
      ),
    );
  }
}

/* ============================================================================
 * 4. STEPPER INDICATOR (Pattern #8 — Split a long form)
 * ============================================================================ */
class FormStepperBar extends StatelessWidget {
  final List<String> steps;
  final int currentStep;
  final ValueChanged<int>? onStepTap;

  const FormStepperBar({
    super.key,
    required this.steps,
    required this.currentStep,
    this.onStepTap,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Row(
      children: List.generate(steps.length, (idx) {
        final active = idx == currentStep;
        final done = idx < currentStep;
        final accent = done
            ? const Color(0xFF10B981)
            : active
                ? const Color(0xFF38BDF8)
                : (isDark ? Colors.white24 : Colors.black12);

        return Expanded(
          child: GestureDetector(
            onTap: onStepTap == null ? null : () => onStepTap!(idx),
            child: Column(
              children: [
                AnimatedContainer(
                  duration: const Duration(milliseconds: 220),
                  height: 4,
                  margin: const EdgeInsets.symmetric(horizontal: 3),
                  decoration: BoxDecoration(
                    color: accent,
                    borderRadius: BorderRadius.circular(999),
                  ),
                ),
                const SizedBox(height: 5),
                Text(
                  steps[idx],
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 10.5,
                    fontWeight: active ? FontWeight.w800 : FontWeight.w500,
                    color: active
                        ? (isDark ? Colors.white : const Color(0xFF0F172A))
                        : const Color(0xFF94A3B8),
                  ),
                ),
              ],
            ),
          ),
        );
      }),
    );
  }
}

/* ============================================================================
 * 5. SNAP KPI CAROUSEL WITH AGENTIX SPARKLINES (Pattern #5 + Chart UI #5)
 * ============================================================================ */
class SparklineKpiItem {
  final String title;
  final String value;
  final String subtitle;
  final String badge;
  final List<double> points;
  final Color accent;
  final bool isHero;

  const SparklineKpiItem({
    required this.title,
    required this.value,
    required this.subtitle,
    required this.badge,
    required this.points,
    required this.accent,
    this.isHero = false,
  });
}

class SnapKpiCarousel extends StatefulWidget {
  final List<SparklineKpiItem> items;

  const SnapKpiCarousel({super.key, required this.items});

  @override
  State<SnapKpiCarousel> createState() => _SnapKpiCarouselState();
}

class _SnapKpiCarouselState extends State<SnapKpiCarousel> {
  final _ctrl = PageController(viewportFraction: 0.88);
  int _index = 0;

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Column(
      children: [
        SizedBox(
          height: 136,
          child: PageView.builder(
            controller: _ctrl,
            itemCount: widget.items.length,
            onPageChanged: (i) => setState(() => _index = i),
            itemBuilder: (_, idx) {
              final item = widget.items[idx];
              final safePts = item.points.length >= 2
                  ? item.points
                  : <double>[4, 8, 6, 11, 9, 14];
              final spots = List.generate(
                safePts.length,
                (i) => FlSpot(i.toDouble(), safePts[i]),
              );

              return Container(
                margin: const EdgeInsets.symmetric(horizontal: 6),
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: item.isHero
                      ? const LinearGradient(
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                          colors: [Color(0xFF10B981), Color(0xFF0D9488)],
                        )
                      : null,
                  color: item.isHero
                      ? null
                      : (isDark ? const Color(0xFF0E1728) : Colors.white),
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(
                    color: item.isHero
                        ? const Color(0xFF34D399).withValues(alpha: 0.6)
                        : (isDark
                            ? Colors.white.withValues(alpha: 0.10)
                            : const Color(0xFFE2E8F0)),
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: (item.isHero ? const Color(0xFF10B981) : Colors.black)
                          .withValues(alpha: item.isHero ? 0.25 : 0.05),
                      blurRadius: 16,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          item.title.toUpperCase(),
                          style: TextStyle(
                            fontSize: 10.5,
                            fontWeight: FontWeight.w800,
                            letterSpacing: 0.8,
                            color: item.isHero
                                ? const Color(0xFF022C22)
                                : const Color(0xFF94A3B8),
                          ),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 8,
                            vertical: 3,
                          ),
                          decoration: BoxDecoration(
                            color: item.isHero
                                ? Colors.black.withValues(alpha: 0.14)
                                : item.accent.withValues(alpha: 0.14),
                            borderRadius: BorderRadius.circular(999),
                          ),
                          child: Text(
                            item.badge,
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w800,
                              color: item.isHero
                                  ? const Color(0xFF022C22)
                                  : item.accent,
                            ),
                          ),
                        ),
                      ],
                    ),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                item.value,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 22,
                                  fontWeight: FontWeight.w900,
                                  letterSpacing: -0.6,
                                  color: item.isHero
                                      ? const Color(0xFF022C22)
                                      : (isDark
                                          ? Colors.white
                                          : const Color(0xFF0F172A)),
                                ),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                item.subtitle,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 11,
                                  color: item.isHero
                                      ? const Color(0xFF022C22)
                                          .withValues(alpha: 0.78)
                                      : const Color(0xFF94A3B8),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 10),
                        SizedBox(
                          width: 92,
                          height: 44,
                          child: LineChart(
                            LineChartData(
                              gridData: const FlGridData(show: false),
                              titlesData: const FlTitlesData(show: false),
                              borderData: FlBorderData(show: false),
                              lineTouchData: const LineTouchData(enabled: false),
                              lineBarsData: [
                                LineChartBarData(
                                  spots: spots,
                                  isCurved: true,
                                  barWidth: 2.4,
                                  color: item.isHero
                                      ? const Color(0xFF022C22)
                                      : item.accent,
                                  dotData: const FlDotData(show: false),
                                  belowBarData: BarAreaData(
                                    show: true,
                                    color: (item.isHero
                                            ? const Color(0xFF022C22)
                                            : item.accent)
                                        .withValues(alpha: 0.18),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              );
            },
          ),
        ),
        const SizedBox(height: 10),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: List.generate(widget.items.length, (i) {
            final active = i == _index;
            return AnimatedContainer(
              duration: const Duration(milliseconds: 220),
              margin: const EdgeInsets.symmetric(horizontal: 3),
              height: 6,
              width: active ? 20 : 6,
              decoration: BoxDecoration(
                color: active
                    ? const Color(0xFF38BDF8)
                    : (isDark ? Colors.white24 : Colors.black12),
                borderRadius: BorderRadius.circular(999),
              ),
            );
          }),
        ),
      ],
    );
  }
}

/* ============================================================================
 * 6. AGENTIX 36-TICK SEGMENTED RADIAL GAUGE
 * ============================================================================ */
class SegmentedGaugeRow {
  final String label;
  final String value;
  final Color color;

  const SegmentedGaugeRow({
    required this.label,
    required this.value,
    required this.color,
  });
}

class SegmentedGaugeCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final int percentage;
  final String centerLabel;
  final Color accentColor;
  final List<SegmentedGaugeRow> rows;

  const SegmentedGaugeCard({
    super.key,
    required this.title,
    required this.subtitle,
    required this.percentage,
    required this.centerLabel,
    this.accentColor = const Color(0xFF10B981),
    required this.rows,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final clamped = percentage.clamp(0, 100);
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0E1728) : Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(
          color: isDark
              ? Colors.white.withValues(alpha: 0.10)
              : const Color(0xFFE2E8F0),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title,
              style:
                  const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
          const SizedBox(height: 2),
          Text(subtitle,
              style: const TextStyle(fontSize: 11.5, color: Color(0xFF94A3B8))),
          const SizedBox(height: 16),
          Row(
            children: [
              SizedBox(
                width: 112,
                height: 112,
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    CustomPaint(
                      size: const Size(112, 112),
                      painter: _SegmentedRingPainter(
                        percent: clamped / 100.0,
                        activeColor: accentColor,
                        inactiveColor: isDark
                            ? Colors.white.withValues(alpha: 0.10)
                            : const Color(0xFFE2E8F0),
                      ),
                    ),
                    Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          '$clamped%',
                          style: const TextStyle(
                            fontSize: 22,
                            fontWeight: FontWeight.w900,
                            height: 1,
                          ),
                        ),
                        const SizedBox(height: 3),
                        Text(
                          centerLabel.toUpperCase(),
                          style: const TextStyle(
                            fontSize: 9.5,
                            fontWeight: FontWeight.w700,
                            color: Color(0xFF94A3B8),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 16),
              Expanded(
                child: Column(
                  children: rows
                      .map(
                        (r) => Padding(
                          padding: const EdgeInsets.symmetric(vertical: 5),
                          child: Row(
                            children: [
                              Container(
                                width: 8,
                                height: 8,
                                decoration: BoxDecoration(
                                  color: r.color,
                                  shape: BoxShape.circle,
                                ),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  r.label,
                                  style: const TextStyle(
                                    fontSize: 12,
                                    color: Color(0xFF94A3B8),
                                  ),
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                              Text(
                                r.value,
                                style: const TextStyle(
                                  fontSize: 12.5,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ],
                          ),
                        ),
                      )
                      .toList(),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _SegmentedRingPainter extends CustomPainter {
  final double percent;
  final Color activeColor;
  final Color inactiveColor;

  _SegmentedRingPainter({
    required this.percent,
    required this.activeColor,
    required this.inactiveColor,
  });

  @override
  void paint(Canvas canvas, Size size) {
    const ticks = 36;
    final activeTicks = (percent * ticks).round();
    final center = Offset(size.width / 2, size.height / 2);
    final outerR = size.width / 2 - 4;
    final innerR = outerR - 11;

    for (int i = 0; i < ticks; i++) {
      final angle = -math.pi / 2 + (i / ticks) * 2 * math.pi;
      final p1 = Offset(
        center.dx + innerR * math.cos(angle),
        center.dy + innerR * math.sin(angle),
      );
      final p2 = Offset(
        center.dx + outerR * math.cos(angle),
        center.dy + outerR * math.sin(angle),
      );
      final paint = Paint()
        ..color = i < activeTicks ? activeColor : inactiveColor
        ..strokeWidth = 3.0
        ..strokeCap = StrokeCap.round;
      canvas.drawLine(p1, p2, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _SegmentedRingPainter oldDelegate) =>
      oldDelegate.percent != percent || oldDelegate.activeColor != activeColor;
}

/* ============================================================================
 * 7. CHART UI #3: CENTERED DONUT CARD
 * ============================================================================ */
class DonutSliceData {
  final String name;
  final double value;
  final Color color;

  const DonutSliceData({
    required this.name,
    required this.value,
    required this.color,
  });
}

class CenteredDonutCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final String centerValue;
  final String centerLabel;
  final List<DonutSliceData> slices;

  const CenteredDonutCard({
    super.key,
    required this.title,
    required this.subtitle,
    required this.centerValue,
    required this.centerLabel,
    required this.slices,
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final valid = slices.where((s) => s.value > 0).toList();
    final total = valid.fold<double>(0, (acc, s) => acc + s.value);

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0E1728) : Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(
          color: isDark
              ? Colors.white.withValues(alpha: 0.10)
              : const Color(0xFFE2E8F0),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title,
              style:
                  const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
          const SizedBox(height: 2),
          Text(subtitle,
              style: const TextStyle(fontSize: 11.5, color: Color(0xFF94A3B8))),
          const SizedBox(height: 16),
          if (valid.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 20),
              child: Center(
                child: Text(
                  trRaw('Sin datos suficientes'),
                  style: const TextStyle(fontSize: 12, color: Color(0xFF94A3B8)),
                ),
              ),
            )
          else
            Row(
              children: [
                SizedBox(
                  width: 118,
                  height: 118,
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      PieChart(
                        PieChartData(
                          centerSpaceRadius: 38,
                          sectionsSpace: 2,
                          sections: valid
                              .map(
                                (s) => PieChartSectionData(
                                  value: s.value,
                                  color: s.color,
                                  radius: 16,
                                  showTitle: false,
                                ),
                              )
                              .toList(),
                        ),
                      ),
                      Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(
                            centerValue,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w900,
                            ),
                          ),
                          Text(
                            centerLabel,
                            style: const TextStyle(
                              fontSize: 9.5,
                              color: Color(0xFF94A3B8),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    children: valid.take(4).map((s) {
                      final pct =
                          total > 0 ? ((s.value / total) * 100).round() : 0;
                      return Padding(
                        padding: const EdgeInsets.symmetric(vertical: 4),
                        child: Row(
                          children: [
                            Container(
                              width: 8,
                              height: 8,
                              decoration: BoxDecoration(
                                color: s.color,
                                shape: BoxShape.circle,
                              ),
                            ),
                            const SizedBox(width: 7),
                            Expanded(
                              child: Text(
                                s.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(fontSize: 11.5),
                              ),
                            ),
                            Text(
                              '$pct%',
                              style: const TextStyle(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ],
                        ),
                      );
                    }).toList(),
                  ),
                ),
              ],
            ),
        ],
      ),
    );
  }
}

/* ============================================================================
 * 8. CHART UI #6 & AGENTIX: PEAK HOURS ACTIVITY HEATMAP (7 días × 6 bloques)
 * ============================================================================ */
class ActivityHeatmapCard extends StatelessWidget {
  final String title;
  final String subtitle;
  final List<Map<String, dynamic>> events;
  final Color accent;

  const ActivityHeatmapCard({
    super.key,
    required this.title,
    required this.subtitle,
    required this.events,
    this.accent = const Color(0xFF38BDF8),
  });

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    const days = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
    const slots = ['00h', '04h', '08h', '12h', '16h', '20h'];

    final grid = List.generate(7, (_) => List.filled(6, 0));
    int maxVal = 1;

    for (final ev in events) {
      final raw = (ev['created_at'] ?? ev['date'] ?? ev['timestamp'])?.toString();
      if (raw == null || raw.isEmpty) continue;
      final dt = DateTime.tryParse(raw);
      if (dt == null) continue;
      final dayIdx = (dt.weekday - 1).clamp(0, 6);
      final slotIdx = (dt.hour ~/ 4).clamp(0, 5);
      grid[dayIdx][slotIdx] += 1;
      if (grid[dayIdx][slotIdx] > maxVal) maxVal = grid[dayIdx][slotIdx];
    }

    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: isDark ? const Color(0xFF0E1728) : Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(
          color: isDark
              ? Colors.white.withValues(alpha: 0.10)
              : const Color(0xFFE2E8F0),
        ),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title,
              style:
                  const TextStyle(fontSize: 15, fontWeight: FontWeight.w800)),
          const SizedBox(height: 2),
          Text(subtitle,
              style: const TextStyle(fontSize: 11.5, color: Color(0xFF94A3B8))),
          const SizedBox(height: 14),
          ...List.generate(7, (d) {
            return Padding(
              padding: const EdgeInsets.only(bottom: 5),
              child: Row(
                children: [
                  SizedBox(
                    width: 18,
                    child: Text(
                      days[d],
                      style: const TextStyle(
                        fontSize: 10.5,
                        fontWeight: FontWeight.w700,
                        color: Color(0xFF94A3B8),
                      ),
                    ),
                  ),
                  ...List.generate(6, (h) {
                    final count = grid[d][h];
                    final alpha = count == 0
                        ? (isDark ? 0.06 : 0.08)
                        : (0.24 + (count / maxVal) * 0.76).clamp(0.24, 1.0);
                    return Expanded(
                      child: Container(
                        height: 20,
                        margin: const EdgeInsets.symmetric(horizontal: 2.5),
                        decoration: BoxDecoration(
                          color: count == 0
                              ? (isDark
                                  ? Colors.white.withValues(alpha: alpha)
                                  : Colors.black.withValues(alpha: alpha))
                              : accent.withValues(alpha: alpha),
                          borderRadius: BorderRadius.circular(5),
                        ),
                      ),
                    );
                  }),
                ],
              ),
            );
          }),
          const SizedBox(height: 4),
          Row(
            children: [
              const SizedBox(width: 18),
              ...slots.map(
                (s) => Expanded(
                  child: Center(
                    child: Text(
                      s,
                      style: const TextStyle(
                        fontSize: 9.5,
                        color: Color(0xFF94A3B8),
                      ),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/* ============================================================================
 * 9. SPEED DIAL FAB (Pattern #9 — Expand one key action)
 * ============================================================================ */
class SpeedDialAction {
  final String label;
  final IconData icon;
  final Color color;
  final VoidCallback onTap;

  const SpeedDialAction({
    required this.label,
    required this.icon,
    required this.color,
    required this.onTap,
  });
}

class SpeedDialFab extends StatefulWidget {
  final List<SpeedDialAction> actions;

  const SpeedDialFab({super.key, required this.actions});

  @override
  State<SpeedDialFab> createState() => _SpeedDialFabState();
}

class _SpeedDialFabState extends State<SpeedDialFab> {
  bool _open = false;

  @override
  Widget build(BuildContext context) {
    if (widget.actions.isEmpty) return const SizedBox.shrink();

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        if (_open) ...[
          ...widget.actions.map(
            (act) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: GestureDetector(
                onTap: () {
                  setState(() => _open = false);
                  act.onTap();
                },
                child: Container(
                  padding: const EdgeInsets.fromLTRB(14, 8, 8, 8),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0F172A),
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.14),
                    ),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.35),
                        blurRadius: 14,
                        offset: const Offset(0, 6),
                      ),
                    ],
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(
                        act.label,
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 12.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Container(
                        width: 30,
                        height: 30,
                        decoration: BoxDecoration(
                          color: act.color,
                          shape: BoxShape.circle,
                        ),
                        child: Icon(act.icon, color: Colors.white, size: 15),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ],
        FloatingActionButton(
          heroTag: 'global_speed_dial_fab',
          onPressed: () => setState(() => _open = !_open),
          backgroundColor: const Color(0xFF0284C7),
          foregroundColor: Colors.white,
          elevation: 8,
          shape: const CircleBorder(),
          child: AnimatedRotation(
            turns: _open ? 0.125 : 0,
            duration: const Duration(milliseconds: 200),
            child: const Icon(PhosphorIconsBold.plus, size: 22),
          ),
        ),
      ],
    );
  }
}
