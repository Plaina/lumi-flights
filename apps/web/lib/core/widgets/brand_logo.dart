import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';

/// Mark limpo: círculo burgundy + “L” branco + wordmark.
class BrandLogo extends StatelessWidget {
  const BrandLogo({
    super.key,
    this.height = 36,
    this.showWordmark = true,
    this.compact = false,
  });

  final double height;
  final bool showWordmark;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: height,
          height: height,
          child: CustomPaint(
            painter: const _LumiMarkPainter(
              fill: AppColors.burgundy,
              ink: AppColors.white,
            ),
          ),
        ),
        if (showWordmark) ...[
          SizedBox(width: compact ? AppSpacing.xs : AppSpacing.sm),
          Text(
            compact ? 'Lumi' : 'Lumi Flights',
            style: AppTypography.h3.copyWith(
              color: AppColors.chocolate,
              fontSize: compact ? 17 : 19,
              letterSpacing: -0.35,
              height: 1,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ],
    );
  }
}

class _LumiMarkPainter extends CustomPainter {
  const _LumiMarkPainter({required this.fill, required this.ink});

  final Color fill;
  final Color ink;

  @override
  void paint(Canvas canvas, Size size) {
    final c = Offset(size.width / 2, size.height / 2);
    final r = size.width * 0.46;

    canvas.drawCircle(c, r, Paint()..color = fill);

    final stroke = Paint()
      ..color = ink
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.11
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final left = size.width * 0.34;
    final top = size.height * 0.28;
    final bottom = size.height * 0.70;
    final right = size.width * 0.68;
    final path = Path()
      ..moveTo(left, top)
      ..lineTo(left, bottom)
      ..lineTo(right, bottom);
    canvas.drawPath(path, stroke);
  }

  @override
  bool shouldRepaint(covariant _LumiMarkPainter oldDelegate) =>
      oldDelegate.fill != fill || oldDelegate.ink != ink;
}
