import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../../models/models.dart';
import '../../utils/format.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';
import 'primary_button.dart';
import 'secondary_button.dart';
import 'status_badge.dart';

Future<void> showOfertaDetalhe(
  BuildContext context, {
  required OfertaVoo oferta,
  required bool isSimulated,
}) {
  return showDialog<void>(
    context: context,
    builder: (context) => OfertaDetalheDialog(
      oferta: oferta,
      isSimulated: isSimulated,
    ),
  );
}

class OfertaDetalheDialog extends StatelessWidget {
  const OfertaDetalheDialog({
    super.key,
    required this.oferta,
    required this.isSimulated,
  });

  final OfertaVoo oferta;
  final bool isSimulated;

  Uri get _googleFlights {
    final q =
        'Voos de ${oferta.origem} para ${oferta.destino} em ${oferta.dataIda} para 2 adultos e 1 criança';
    return Uri.parse(
      'https://www.google.com/travel/flights?hl=pt-BR&curr=BRL&q=${Uri.encodeComponent(q)}',
    );
  }

  Uri get _kayak => Uri.parse(
        'https://www.kayak.com.br/flights/${oferta.origem}-${oferta.destino}/${oferta.dataIda}/3adults?sort=bestflight_a',
      );

  Uri get _decolar => Uri.parse(
        'https://www.decolar.com/shop/flights/results/oneway/${oferta.origem}/${oferta.destino}/${oferta.dataIda}/2/1/0/NA/NA/NA/NA?from=SB',
      );

  Future<void> _abrir(Uri uri) async {
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    final simulated = isSimulated || oferta.isSimulated;

    return AlertDialog(
      title: Text(
        '${oferta.origem} → ${oferta.destino}',
        style: AppTypography.h2,
      ),
      content: SizedBox(
        width: 440,
        child: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              StatusBadge(
                label: simulated ? 'Dados simulados' : 'API real',
                tone: simulated
                    ? StatusBadgeTone.warning
                    : StatusBadgeTone.success,
              ),
              const SizedBox(height: AppSpacing.md),
              Text(
                formatBrl(oferta.precoTotalBrl),
                style: AppTypography.priceLg,
              ),
              const SizedBox(height: AppSpacing.xs),
              Text(
                'Total das 3 passagens · confirme preço e 6 malas no site',
                style: AppTypography.caption,
              ),
              const SizedBox(height: AppSpacing.md),
              _linha('Companhia', oferta.companhiaPrincipal),
              _linha('Data de ida', oferta.dataIda),
              _linha('Duração', formatDuracao(oferta.duracaoTotalMinutos)),
              _linha('Escalas', rotuloEscalas(oferta.escalas)),
              _linha(
                'Fonte',
                simulated
                    ? 'Mock'
                    : (oferta.provider ?? 'API'),
              ),
              _linha(
                'Bagagem',
                'Meta 6 despachadas (2×3 pax) — a confirmar no site',
              ),
              const SizedBox(height: AppSpacing.md),
              Text('Comparar e comprar', style: AppTypography.bodyStrong),
              const SizedBox(height: AppSpacing.xs),
              Text(
                'Busca com 2 adultos + 1 criança. Não é reserva bloqueada; preço e malas podem mudar.',
                style: AppTypography.caption,
              ),
              const SizedBox(height: AppSpacing.sm),
              Wrap(
                spacing: AppSpacing.sm,
                runSpacing: AppSpacing.sm,
                children: [
                  OutlinedButton(
                    onPressed: () => _abrir(_googleFlights),
                    child: const Text('Google Flights'),
                  ),
                  OutlinedButton(
                    onPressed: () => _abrir(_kayak),
                    child: const Text('Kayak'),
                  ),
                  OutlinedButton(
                    onPressed: () => _abrir(_decolar),
                    child: const Text('Decolar'),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
      actions: [
        SecondaryButton(
          label: 'Fechar',
          onPressed: () => Navigator.of(context).pop(),
        ),
        PrimaryButton(
          label: 'Abrir Google Flights',
          onPressed: () async {
            await _abrir(_googleFlights);
            if (context.mounted) Navigator.of(context).pop();
          },
        ),
      ],
    );
  }

  Widget _linha(String label, String valor) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.xs),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 110,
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
