import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import 'app_colors.dart';

/// Tipografia — Playfair Display (títulos) + DM Sans (UI / conteúdo)
class AppTypography {
  const AppTypography._();

  static TextStyle _display({
    required double size,
    FontWeight weight = FontWeight.w600,
    Color color = AppColors.chocolate,
    double height = 1.2,
  }) {
    return GoogleFonts.playfairDisplay(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
    );
  }

  static TextStyle _body({
    required double size,
    FontWeight weight = FontWeight.w400,
    Color color = AppColors.textPrimary,
    double height = 1.45,
    bool tabular = false,
  }) {
    return GoogleFonts.dmSans(
      fontSize: size,
      fontWeight: weight,
      color: color,
      height: height,
      fontFeatures: tabular ? const [FontFeature.tabularFigures()] : null,
    );
  }

  static TextStyle get display => _display(size: 36);
  static TextStyle get h1 => _display(size: 30);
  static TextStyle get h2 => _display(size: 24);
  static TextStyle get h3 => _display(size: 20, weight: FontWeight.w500);

  static TextStyle get bodyLg => _body(size: 16);
  static TextStyle get body => _body(size: 14);
  static TextStyle get bodyStrong => _body(size: 14, weight: FontWeight.w600);
  static TextStyle get caption => _body(
        size: 12,
        color: AppColors.textSecondary,
        height: 1.35,
      );

  /// Valores financeiros com números tabulares.
  static TextStyle get price => _body(
        size: 20,
        weight: FontWeight.w600,
        color: AppColors.burgundy,
        tabular: true,
        height: 1.2,
      );

  static TextStyle get priceLg => _body(
        size: 28,
        weight: FontWeight.w700,
        color: AppColors.burgundy,
        tabular: true,
        height: 1.15,
      );

  static TextTheme textTheme() {
    return TextTheme(
      displayLarge: display,
      headlineLarge: h1,
      headlineMedium: h2,
      headlineSmall: h3,
      titleLarge: h3,
      titleMedium: bodyStrong,
      titleSmall: bodyStrong.copyWith(fontSize: 12),
      bodyLarge: bodyLg,
      bodyMedium: body,
      bodySmall: caption,
      labelLarge: bodyStrong,
      labelMedium: body,
      labelSmall: caption,
    );
  }
}
