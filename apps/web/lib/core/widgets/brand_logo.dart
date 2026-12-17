import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';

/// Marca oficial (órbita + estrela) + wordmark opcional.
class BrandLogo extends StatelessWidget {
  const BrandLogo({
    super.key,
    this.height = 52,
    this.showWordmark = true,
    this.compact = false,
    /// Só o símbolo, sem texto (útil em favicon-like slots).
    this.markOnly = false,
  });

  static const assetPath = 'assets/brand/logo.png';

  final double height;
  final bool showWordmark;
  final bool compact;
  final bool markOnly;

  @override
  Widget build(BuildContext context) {
    final markHeight = compact ? height * 0.95 : height;
    // A arte é um pouco mais larga que alta (arcos + estrela).
    final markWidth = markHeight * 1.15;

    final mark = Image.asset(
      assetPath,
      height: markHeight,
      width: markWidth,
      fit: BoxFit.contain,
      filterQuality: FilterQuality.high,
      errorBuilder: (context, error, stackTrace) => Icon(
        Icons.flight_takeoff_rounded,
        size: markHeight * 0.85,
        color: AppColors.burgundy,
      ),
    );

    if (markOnly || !showWordmark) {
      return mark;
    }

    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        mark,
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
    );
  }
}
