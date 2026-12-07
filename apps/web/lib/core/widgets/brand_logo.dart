import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';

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
        Image.asset(
          'assets/brand/logo.png',
          height: height,
          fit: BoxFit.contain,
          filterQuality: FilterQuality.high,
        ),
        if (showWordmark) ...[
          SizedBox(width: compact ? AppSpacing.xs : AppSpacing.sm),
          Text(
            compact ? 'Lumi' : 'Lumi Flights',
            style: AppTypography.h3.copyWith(
              color: AppColors.chocolate,
              fontSize: compact ? 18 : 20,
            ),
          ),
        ],
      ],
    );
  }
}
