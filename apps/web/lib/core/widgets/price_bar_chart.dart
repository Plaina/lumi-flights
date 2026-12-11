import 'package:flutter/material.dart';

import '../../models/models.dart';
import '../../utils/format.dart';
import '../theme/app_colors.dart';
import '../theme/app_radius.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';
import 'primary_button.dart';
import 'secondary_button.dart';
import 'status_badge.dart';

/// Gráfico de barras dos preços encontrados.
/// Hover mostra dados da passagem; clique abre detalhes.
class PriceBarChart extends StatefulWidget {
  const PriceBarChart({
    super.key,
    required this.ofertas,
    this.height = 260,
    this.isSimulated = false,
  });

  final List<OfertaVoo> ofertas;
  final double height;
  final bool isSimulated;

  @override
  State<PriceBarChart> createState() => _PriceBarChartState();
}

class _PriceBarChartState extends State<PriceBarChart> {
  int? _hoveredIndex;

  Future<void> _abrirDetalhes(OfertaVoo oferta) async {
    await showDialog<void>(
      context: context,
      builder: (context) => _OfertaDetalheDialog(
        oferta: oferta,
        isSimulated: widget.isSimulated || oferta.isSimulated,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (widget.ofertas.isEmpty) {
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

    final maxPreco = widget.ofertas
        .map((o) => o.precoTotalEur.toDouble())
        .reduce((a, b) => a > b ? a : b);

    return SizedBox(
      height: widget.height,
      child: LayoutBuilder(
        builder: (context, constraints) {
          return Row(
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              for (var i = 0; i < widget.ofertas.length; i++) ...[
                if (i > 0) const SizedBox(width: AppSpacing.xs),
                Expanded(
                  child: _BarraPreco(
                    oferta: widget.ofertas[i],
                    maxPreco: maxPreco,
                    highlighted: _hoveredIndex == i,
                    onHover: (h) => setState(() => _hoveredIndex = h ? i : null),
                    onTap: () => _abrirDetalhes(widget.ofertas[i]),
                  ),
                ),
              ],
            ],
          );
        },
      ),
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

    return MouseRegion(
      cursor: SystemMouseCursors.click,
      onEnter: (_) => onHover(true),
      onExit: (_) => onHover(false),
      child: GestureDetector(
        onTap: onTap,
        child: Column(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            AnimatedOpacity(
              duration: const Duration(milliseconds: 120),
              opacity: highlighted ? 1 : 0,
              child: Container(
                margin: const EdgeInsets.only(bottom: AppSpacing.xs),
                padding: const EdgeInsets.symmetric(
                  horizontal: AppSpacing.xs,
                  vertical: AppSpacing.xxs,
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
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
              ),
            ),
            Expanded(
              child: Align(
                alignment: Alignment.bottomCenter,
                child: FractionallySizedBox(
                  heightFactor: 0.28 + (ratio * 0.72),
                  widthFactor: 1,
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 180),
                    decoration: BoxDecoration(
                      color: barColor,
                      borderRadius: const BorderRadius.vertical(
                        top: Radius.circular(12),
                        bottom: Radius.circular(6),
                      ),
                      boxShadow: highlighted
                          ? [
                              BoxShadow(
                                color: AppColors.burgundy.withValues(alpha: 0.28),
                                blurRadius: 16,
                                offset: const Offset(0, 6),
                              ),
                            ]
                          : null,
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(height: AppSpacing.xs),
            Text(
              oferta.origem,
              style: AppTypography.caption.copyWith(
                fontWeight: highlighted ? FontWeight.w700 : FontWeight.w500,
                color: highlighted ? AppColors.burgundy : AppColors.textSecondary,
              ),
            ),
            Text(
              oferta.dataIda.substring(5),
              style: AppTypography.caption.copyWith(fontSize: 10),
            ),
          ],
        ),
      ),
    );
  }
}

class _OfertaDetalheDialog extends StatelessWidget {
  const _OfertaDetalheDialog({
    required this.oferta,
    required this.isSimulated,
  });

  final OfertaVoo oferta;
  final bool isSimulated;

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text(
        '${oferta.origem} → ${oferta.destino}',
        style: AppTypography.h2,
      ),
      content: SizedBox(
        width: 420,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            StatusBadge(
              label: isSimulated ? 'Dados simulados' : 'API real',
              tone: isSimulated
                  ? StatusBadgeTone.warning
                  : StatusBadgeTone.success,
            ),
            const SizedBox(height: AppSpacing.md),
            Text(formatBrl(oferta.precoTotalBrl), style: AppTypography.priceLg),
            const SizedBox(height: AppSpacing.md),
            _linha('Companhia', oferta.companhiaPrincipal),
            _linha('Data de ida', oferta.dataIda),
            _linha('Duração', formatDuracao(oferta.duracaoTotalMinutos)),
            _linha('Escalas', rotuloEscalas(oferta.escalas)),
            _linha(
              'Fonte',
              isSimulated
                  ? 'Mock · sem compra automática'
                  : '${oferta.provider ?? 'API'} · confirme antes de comprar',
            ),
          ],
        ),
      ),
      actions: [
        SecondaryButton(
          label: 'Fechar',
          onPressed: () => Navigator.of(context).pop(),
        ),
        PrimaryButton(
          label: 'Guardar interesse',
          onPressed: () => Navigator.of(context).pop(),
        ),
      ],
    );
  }

  Widget _linha(String label, String valor) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.xs),
      child: Row(
        children: [
          SizedBox(
            width: 120,
            child: Text(label, style: AppTypography.caption),
          ),
          Expanded(
            child: Text(valor, style: AppTypography.bodyStrong),
          ),
        ],
      ),
    );
  }
}
