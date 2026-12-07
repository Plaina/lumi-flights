import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';

class StatCard extends StatelessWidget {
  const StatCard({
    super.key,
    required this.label,
    required this.value,
    this.detail,
    this.icon,
    this.featured = false,
  });

  final String label;
  final String value;
  final String? detail;
  final IconData? icon;
  final bool featured;

  @override
  Widget build(BuildContext context) {
    final labelColor =
        featured ? AppColors.white.withValues(alpha: 0.8) : AppColors.textSecondary;
    final valueColor = featured ? AppColors.white : AppColors.chocolate;
    final detailColor =
        featured ? AppColors.white.withValues(alpha: 0.75) : AppColors.textSecondary;
    final iconColor = featured ? AppColors.softSand : AppColors.caramel;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(AppSpacing.md),
      decoration: BoxDecoration(
        color: featured ? AppColors.burgundy : AppColors.white,
        borderRadius: BorderRadius.circular(14),
        border: featured ? null : Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text(
                  label.toUpperCase(),
                  style: AppTypography.caption.copyWith(
                    letterSpacing: 1.1,
                    color: labelColor,
                  ),
                ),
              ),
              if (icon != null) Icon(icon, size: 18, color: iconColor),
            ],
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            value,
            style: AppTypography.h2.copyWith(color: valueColor),
          ),
          if (detail != null) ...[
            const SizedBox(height: AppSpacing.xxs),
            Text(
              detail!,
              style: AppTypography.caption.copyWith(color: detailColor),
            ),
          ],
        ],
      ),
    );
  }
}
