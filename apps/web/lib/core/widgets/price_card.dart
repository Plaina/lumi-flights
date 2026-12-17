import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';
import 'app_card.dart';
import 'status_badge.dart';

class PriceCard extends StatelessWidget {
  const PriceCard({
    super.key,
    required this.route,
    required this.airline,
    required this.priceLabel,
    this.meta,
    this.badgeLabel,
    this.badgeTone = StatusBadgeTone.info,
    this.onTap,
  });

  final String route;
  final String airline;
  final String priceLabel;
  final String? meta;
  final String? badgeLabel;
  final StatusBadgeTone badgeTone;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      onTap: onTap,
      elevated: true,
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    if (badgeLabel != null) ...[
                      StatusBadge(label: badgeLabel!, tone: badgeTone),
                      const SizedBox(width: AppSpacing.sm),
                    ],
                    Flexible(
                      child: Text(
                        route,
                        style: AppTypography.h3,
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: AppSpacing.xs),
                Text(airline, style: AppTypography.bodyStrong),
                if (meta != null) ...[
                  const SizedBox(height: AppSpacing.xxs),
                  Text(
                    meta!,
                    style: AppTypography.caption.copyWith(
                      color: AppColors.textSecondary,
                    ),
                  ),
                ],
                if (onTap != null) ...[
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    'Clique para ver detalhes e comprar',
                    style: AppTypography.caption.copyWith(
                      color: AppColors.burgundy,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ],
              ],
            ),
          ),
          const SizedBox(width: AppSpacing.md),
          Column(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Text(priceLabel, style: AppTypography.priceLg),
              if (onTap != null)
                Icon(
                  Icons.chevron_right_rounded,
                  color: AppColors.burgundy,
                  size: 28,
                ),
            ],
          ),
        ],
      ),
    );
  }
}
