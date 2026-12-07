import 'package:flutter/material.dart';

import '../theme/app_colors.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';
import 'brand_logo.dart';

class AppHeader extends StatelessWidget implements PreferredSizeWidget {
  const AppHeader({
    super.key,
    required this.title,
    this.subtitle,
    this.actions,
    this.showLogoOnMobile = true,
    this.onMenuPressed,
  });

  final String title;
  final String? subtitle;
  final List<Widget>? actions;
  final bool showLogoOnMobile;
  final VoidCallback? onMenuPressed;

  @override
  Size get preferredSize => const Size.fromHeight(72);

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 900;

    return Material(
      color: AppColors.white,
      elevation: 0,
      child: Container(
        height: preferredSize.height,
        padding: const EdgeInsets.symmetric(horizontal: AppSpacing.md),
        decoration: const BoxDecoration(
          border: Border(bottom: BorderSide(color: AppColors.border)),
        ),
        child: Row(
          children: [
            if (!wide && onMenuPressed != null) ...[
              IconButton(
                onPressed: onMenuPressed,
                icon: const Icon(Icons.menu, color: AppColors.chocolate),
              ),
              const SizedBox(width: AppSpacing.xs),
            ],
            if (!wide && showLogoOnMobile) ...[
              const BrandLogo(height: 28, compact: true),
              const SizedBox(width: AppSpacing.md),
            ],
            Expanded(
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: AppTypography.h3),
                  if (subtitle != null)
                    Text(subtitle!, style: AppTypography.caption),
                ],
              ),
            ),
            if (actions != null) ...actions!,
          ],
        ),
      ),
    );
  }
}
