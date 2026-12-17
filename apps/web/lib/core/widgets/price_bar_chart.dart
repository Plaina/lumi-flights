import 'package:flutter/material.dart';

import '../../models/models.dart';
import '../../utils/format.dart';
import '../theme/app_colors.dart';
import '../theme/app_radius.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';
import 'oferta_detalhe_dialog.dart';

/// Gráfico de barras dos melhores preços (limitado para permanecer legível).
class PriceBarChart extends StatefulWidget {
  const PriceBarChart({
    super.key,
    required this.ofertas,
    this.height = 280,
    this.isSimulated = false,
    this.maxBarras = 14,
  });

  final List<OfertaVoo> ofertas;
  final double height;
  final bool isSimulated;
  final int maxBarras;

  @override
  State<PriceBarChart> createState() => _PriceBarChartState();
}

class _PriceBarChartState extends State<PriceBarChart> {
  int? _hoveredIndex;

  List<OfertaVoo> get _visiveis {
    final lista = [...widget.ofertas]
      ..sort((a, b) => a.precoTotalEur.compareTo(b.precoTotalEur));
    if (lista.length <= widget.maxBarras) return lista;
    return lista.take(widget.maxBarras).toList();
  }

  @override
  Widget build(BuildContext context) {
    final ofertas = _visiveis;
    if (ofertas.isEmpty) {
      return SizedBox(
        height: widget.height,
        child: Center(
          child: Text(
            'Sem preços para exibir no gráfico.',
            style: AppTypography.body.copyWith(color: AppColors.textSecondary),
          ),
        ),
      );
    }

    final maxPreco =
        ofertas.map((o) => o.precoTotalEur.toDouble()).reduce((a, b) => a > b ? a : b);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        if (widget.ofertas.length > widget.maxBarras)
          Padding(
            padding: const EdgeInsets.only(bottom: AppSpacing.sm),
            child: Text(
              'A mostrar as ${ofertas.length} ofertas mais baratas '
              '(de ${widget.ofertas.length})',
              style: AppTypography.caption,
            ),
          ),
        SizedBox(
          height: widget.height,
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              for (var i = 0; i < ofertas.length; i++) ...[
                if (i > 0) const SizedBox(width: 6),
                Expanded(
                  child: _BarraPreco(
                    oferta: ofertas[i],
                    maxPreco: maxPreco,
                    highlighted: _hoveredIndex == i,
                    onHover: (h) =>
                        setState(() => _hoveredIndex = h ? i : null),
                    onTap: () => showOfertaDetalhe(
                      context,
                      oferta: ofertas[i],
                      isSimulated: widget.isSimulated,
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}

class _BarraPreco extends StatelessWidget {
  const _BarraPreco({
    required this.oferta,
    required this.maxPreco,
    required this.highlighted,
    required this.onHover,
    required this.onTap,
  });

  final OfertaVoo oferta;
  final double maxPreco;
  final bool highlighted;
  final ValueChanged<bool> onHover;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final ratio = maxPreco <= 0 ? 0.0 : oferta.precoTotalEur / maxPreco;
    final barColor = highlighted
        ? AppColors.burgundy
        : (oferta.escalas == 0 ? AppColors.caramel : AppColors.softSand);
    final dataCurta = oferta.dataIda.length >= 10
        ? oferta.dataIda.substring(5)
        : oferta.dataIda;

    return MouseRegion(
      cursor: SystemMouseCursors.click,
      onEnter: (_) => onHover(true),
      onExit: (_) => onHover(false),
      child: GestureDetector(
        onTap: onTap,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            SizedBox(
              height: 28,
              child: AnimatedOpacity(
                duration: const Duration(milliseconds: 120),
                opacity: highlighted ? 1 : 0,
                child: Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 4,
                    vertical: 2,
                  ),
                  decoration: BoxDecoration(
                    color: AppColors.chocolate,
                    borderRadius: AppRadius.borderSm,
                  ),
                  child: Text(
                    formatBrl(oferta.precoTotalBrl),
                    style: AppTypography.caption.copyWith(
                      color: AppColors.white,
                      fontWeight: FontWeight.w700,
                      fontSize: 10,
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ),
            ),
            Expanded(
              child: Align(
                alignment: Alignment.bottomCenter,
                child: FractionallySizedBox(
                  heightFactor: 0.22 + (ratio * 0.78),
                  widthFactor: 1,
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    decoration: BoxDecoration(
                      color: barColor,
                      borderRadius: const BorderRadius.vertical(
                        top: Radius.circular(10),
                        bottom: Radius.circular(4),
                      ),
                      boxShadow: highlighted
                          ? [
                              BoxShadow(
                                color:
                                    AppColors.burgundy.withValues(alpha: 0.28),
                                blurRadius: 12,
                                offset: const Offset(0, 4),
                              ),
                            ]
                          : null,
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              dataCurta,
              style: AppTypography.caption.copyWith(
                fontSize: 10,
                fontWeight: highlighted ? FontWeight.w700 : FontWeight.w500,
                color: highlighted
                    ? AppColors.burgundy
                    : AppColors.textSecondary,
              ),
              overflow: TextOverflow.ellipsis,
            ),
          ],
        ),
      ),
    );
  }
}
