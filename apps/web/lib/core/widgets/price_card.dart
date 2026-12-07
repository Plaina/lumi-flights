import 'package:flutter/material.dart';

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
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (badgeLabel != null) ...[
                  StatusBadge(label: badgeLabel!, tone: badgeTone),
                  const SizedBox(height: AppSpacing.xs),
                ],
                Text(route, style: AppTypography.h3),
                const SizedBox(height: AppSpacing.xxs),
                Text(airline, style: AppTypography.body),
                if (meta != null) ...[
                  const SizedBox(height: AppSpacing.xxs),
                  Text(meta!, style: AppTypography.caption),
                ],
              ],
            ),
          ),
          const SizedBox(width: AppSpacing.md),
          Text(priceLabel, style: AppTypography.priceLg),
        ],
      ),
    );
  }
}
