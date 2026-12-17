import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';

/// Mark vectorial (nítido em qualquer tamanho) + wordmark.
/// Substitui o PNG de baixa resolução com fundo cream.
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
    final markSize = height;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: markSize,
          height: markSize,
          child: CustomPaint(
            painter: const _LumiMarkPainter(color: AppColors.burgundy),
          ),
        ),
        if (showWordmark) ...[
          SizedBox(width: compact ? AppSpacing.xs : AppSpacing.sm),
          Text(
            compact ? 'Lumi' : 'Lumi Flights',
            style: AppTypography.h3.copyWith(
              color: AppColors.chocolate,
              fontSize: compact ? 18 : 20,
              letterSpacing: -0.3,
              height: 1,
            ),
          ),
        ],
      ],
    );
  }
}

class _LumiMarkPainter extends CustomPainter {
  const _LumiMarkPainter({required this.color});

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.11
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final cx = size.width * 0.52;
    final cy = size.height * 0.55;
    final r = size.width * 0.34;

    // Arcos (anel / movimento)
    final arcRect = Rect.fromCircle(center: Offset(cx - size.width * 0.06, cy), radius: r * 1.15);
    canvas.drawArc(arcRect, -math.pi * 0.95, math.pi * 0.75, false, paint);
    canvas.drawArc(
      arcRect.inflate(size.width * 0.07),
      -math.pi * 0.88,
      math.pi * 0.62,
      false,
      paint..strokeWidth = size.width * 0.08,
    );

    // Estrela / bússola central (preenchida)
    final fill = Paint()
      ..color = color
      ..style = PaintingStyle.fill;
    final starR = size.width * 0.22;
    final path = Path();
    for (var i = 0; i < 4; i++) {
      final a = -math.pi / 2 + i * math.pi / 2;
      final outer = Offset(cx + math.cos(a) * starR, cy + math.sin(a) * starR);
      final midA = a + math.pi / 4;
      final inner = Offset(
        cx + math.cos(midA) * starR * 0.38,
        cy + math.sin(midA) * starR * 0.38,
      );
      if (i == 0) {
        path.moveTo(outer.dx, outer.dy);
      } else {
        path.lineTo(outer.dx, outer.dy);
      }
      path.lineTo(inner.dx, inner.dy);
    }
    path.close();
    canvas.drawPath(path, fill);
  }

  @override
  bool shouldRepaint(covariant _LumiMarkPainter oldDelegate) =>
      oldDelegate.color != color;
}
