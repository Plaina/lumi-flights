import 'package:flutter/material.dart';

/// Tokens de cor — Lumi Flights Design System 1.0
/// Não duplicar estas cores nos componentes; usar sempre estes tokens.
@immutable
class AppColors {
  const AppColors._();

  // Brand
  static const Color burgundy = Color(0xFF542B36);
  static const Color wine = Color(0xFF713D4B);
  static const Color coffee = Color(0xFF704B3A);
  static const Color chocolate = Color(0xFF342A27);
  static const Color warmIvory = Color(0xFFF5F0E8);
  static const Color softSand = Color(0xFFE8DED1);
  static const Color caramel = Color(0xFFA17C67);
  static const Color taupe = Color(0xFFB8A99A);
  static const Color white = Color(0xFFFFFFFF);

  // Semantic
  static const Color success = Color(0xFF58745D);
  static const Color warning = Color(0xFFB18445);
  static const Color error = Color(0xFFA64B4B);
  static const Color info = Color(0xFF657B89);

  // Derived (still centralized)
  static const Color border = softSand;
  static const Color textPrimary = chocolate;
  static const Color textSecondary = Color(0xFF6B5B54);
  static const Color textOnPrimary = white;
  static const Color overlay = Color(0x66342A27);

  /// Preparação para tema escuro (valores provisórios).
  static const Color darkSurface = Color(0xFF2A2220);
  static const Color darkBackground = Color(0xFF1C1716);
  static const Color darkTextPrimary = warmIvory;
}

@immutable
class LumiColorExtension extends ThemeExtension<LumiColorExtension> {
  const LumiColorExtension({
    required this.burgundy,
    required this.wine,
    required this.coffee,
    required this.chocolate,
    required this.warmIvory,
    required this.softSand,
    required this.caramel,
    required this.taupe,
    required this.success,
    required this.warning,
    required this.error,
    required this.info,
  });

  final Color burgundy;
  final Color wine;
  final Color coffee;
  final Color chocolate;
  final Color warmIvory;
  final Color softSand;
  final Color caramel;
  final Color taupe;
  final Color success;
  final Color warning;
  final Color error;
  final Color info;

  static const light = LumiColorExtension(
    burgundy: AppColors.burgundy,
    wine: AppColors.wine,
    coffee: AppColors.coffee,
    chocolate: AppColors.chocolate,
    warmIvory: AppColors.warmIvory,
    softSand: AppColors.softSand,
    caramel: AppColors.caramel,
    taupe: AppColors.taupe,
    success: AppColors.success,
    warning: AppColors.warning,
    error: AppColors.error,
    info: AppColors.info,
  );

  /// Stub para suporte futuro a tema escuro.
  static const dark = LumiColorExtension(
    burgundy: Color(0xFFC48996),
    wine: Color(0xFFB07A88),
    coffee: Color(0xFFC4A08F),
    chocolate: AppColors.warmIvory,
    warmIvory: AppColors.darkBackground,
    softSand: Color(0xFF3A312E),
    caramel: Color(0xFFC9A892),
    taupe: Color(0xFF9A8C80),
    success: Color(0xFF8AAD90),
    warning: Color(0xFFD4A86A),
    error: Color(0xFFD48888),
    info: Color(0xFF8FA3B0),
  );

  @override
  LumiColorExtension copyWith({
    Color? burgundy,
    Color? wine,
    Color? coffee,
    Color? chocolate,
    Color? warmIvory,
    Color? softSand,
    Color? caramel,
    Color? taupe,
    Color? success,
    Color? warning,
    Color? error,
    Color? info,
  }) {
    return LumiColorExtension(
      burgundy: burgundy ?? this.burgundy,
      wine: wine ?? this.wine,
      coffee: coffee ?? this.coffee,
      chocolate: chocolate ?? this.chocolate,
      warmIvory: warmIvory ?? this.warmIvory,
      softSand: softSand ?? this.softSand,
      caramel: caramel ?? this.caramel,
      taupe: taupe ?? this.taupe,
      success: success ?? this.success,
      warning: warning ?? this.warning,
      error: error ?? this.error,
      info: info ?? this.info,
    );
  }

  @override
  LumiColorExtension lerp(ThemeExtension<LumiColorExtension>? other, double t) {
    if (other is! LumiColorExtension) return this;
    return LumiColorExtension(
      burgundy: Color.lerp(burgundy, other.burgundy, t)!,
      wine: Color.lerp(wine, other.wine, t)!,
      coffee: Color.lerp(coffee, other.coffee, t)!,
      chocolate: Color.lerp(chocolate, other.chocolate, t)!,
      warmIvory: Color.lerp(warmIvory, other.warmIvory, t)!,
      softSand: Color.lerp(softSand, other.softSand, t)!,
      caramel: Color.lerp(caramel, other.caramel, t)!,
      taupe: Color.lerp(taupe, other.taupe, t)!,
      success: Color.lerp(success, other.success, t)!,
      warning: Color.lerp(warning, other.warning, t)!,
      error: Color.lerp(error, other.error, t)!,
      info: Color.lerp(info, other.info, t)!,
    );
  }
}

extension LumiThemeX on BuildContext {
  LumiColorExtension get lumiColors =>
      Theme.of(this).extension<LumiColorExtension>() ?? LumiColorExtension.light;
}
