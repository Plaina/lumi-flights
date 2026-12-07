import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_radius.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';

enum StatusBadgeTone { success, warning, error, info, neutral }

class StatusBadge extends StatelessWidget {
  const StatusBadge({
    super.key,
    required this.label,
    this.tone = StatusBadgeTone.neutral,
  });

  final String label;
  final StatusBadgeTone tone;

  (Color bg, Color fg) get _colors {
    switch (tone) {
      case StatusBadgeTone.success:
        return (const Color(0xFFE7EFE9), AppColors.success);
      case StatusBadgeTone.warning:
        return (const Color(0xFFF6EEDF), AppColors.warning);
      case StatusBadgeTone.error:
        return (const Color(0xFFF6E6E6), AppColors.error);
      case StatusBadgeTone.info:
        return (const Color(0xFFE8EEF1), AppColors.info);
      case StatusBadgeTone.neutral:
        return (AppColors.softSand, AppColors.coffee);
    }
  }

  @override
  Widget build(BuildContext context) {
    final (bg, fg) = _colors;
    return Container(
      padding: const EdgeInsets.symmetric(
        horizontal: AppSpacing.xs,
        vertical: AppSpacing.xxs,
      ),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: AppRadius.borderSm,
      ),
      child: Text(
        label,
        style: AppTypography.caption.copyWith(
          color: fg,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
