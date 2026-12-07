import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:intl/intl.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/theme/app_colors.dart';
import '../core/theme/app_spacing.dart';
import '../core/theme/app_typography.dart';
import '../core/widgets/widgets.dart';
import '../services/bff_api.dart';
import '../utils/format.dart';

class OportunidadeDetalheScreen extends StatefulWidget {
  const OportunidadeDetalheScreen({
    super.key,
    required this.oportunidadeId,
    required this.api,
  });

  final String oportunidadeId;
  final BffApi api;

  @override
  State<OportunidadeDetalheScreen> createState() =>
      _OportunidadeDetalheScreenState();
}

class _OportunidadeDetalheScreenState extends State<OportunidadeDetalheScreen> {
  late Future<Map<String, dynamic>> _future;

  @override
  void initState() {
    super.initState();
    _future = widget.api.fetchOportunidadeDetalhe(widget.oportunidadeId);
  }

  Future<void> _abrirUrl(String url) async {
    final uri = Uri.tryParse(url);
    if (uri == null) return;
    final ok = await launchUrl(uri, mode: LaunchMode.externalApplication);
    if (!ok && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Não foi possível abrir: $url')),
      );
    }
  }

  Future<void> _copiar(String url) async {
    await Clipboard.setData(ClipboardData(text: url));
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Link copiado')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.warmIvory,
      appBar: AppBar(
        title: const Text('Oportunidade'),
        backgroundColor: AppColors.white,
      ),
      body: FutureBuilder<Map<String, dynamic>>(
        future: _future,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const LoadingState(message: 'A carregar oportunidade…');
          }
          if (snapshot.hasError) {
            return Padding(
              padding: const EdgeInsets.all(AppSpacing.lg),
              child: EmptyState(
                title: 'Oportunidade indisponível',
                message: '${snapshot.error}',
                icon: Icons.link_off,
              ),
            );
          }

          final data = snapshot.data!;
          final op = data['oportunidade'] as Map<String, dynamic>;
          final eAlerta = data['eAlertaWhatsApp'] as bool? ?? false;
          final precoBrlCentavos = (op['precoBrlCentavos'] as num).toInt();
          final precoBrl = NumberFormat.currency(
            locale: 'pt_BR',
            symbol: r'R$',
          ).format(precoBrlCentavos / 100);
          final linkCompra = op['linkCompra'] as String? ?? '';
          final fonteLabel = op['fonteLabel'] as String? ?? 'Oferta';
          final companhiaUrl = op['companhiaUrl'] as String? ?? '';

          return ListView(
            padding: const EdgeInsets.all(AppSpacing.lg),
            children: [
              StatusBadge(
                label: eAlerta
                    ? 'Passagem perfeita (alerta)'
                    : 'Oportunidade no site',
                tone: eAlerta
                    ? StatusBadgeTone.success
                    : StatusBadgeTone.warning,
              ),
              const SizedBox(height: AppSpacing.sm),
              Text(
                '${op['origem']} → ${op['destino']}',
                style: AppTypography.display,
              ),
              const SizedBox(height: AppSpacing.xs),
              Text(
                op['companhia'] as String? ?? '',
                style: AppTypography.bodyLg,
              ),
              const SizedBox(height: AppSpacing.lg),
              AppCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(precoBrl, style: AppTypography.priceLg),
                    Text(
                      'Total do grupo · alerta WhatsApp < R\$ 12.000 · site até R\$ 15.000',
                      style: AppTypography.caption,
                    ),
                    const SizedBox(height: AppSpacing.md),
                    _linha('Data', '${op['dataIda']}'),
                    _linha('Voo', '${op['numeroVoo']}'),
                    _linha(
                      'Duração',
                      formatDuracao((op['duracaoMinutos'] as num).toInt()),
                    ),
                    _linha(
                      'Escalas',
                      rotuloEscalas((op['escalas'] as num).toInt()),
                    ),
                    _linha(
                      'Bagagem confirmada',
                      '${op['bagagemConfirmadaMalas']} malas',
                    ),
                  ],
                ),
              ),
              const SizedBox(height: AppSpacing.lg),
              AppCard(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Onde comprar', style: AppTypography.h3),
                    const SizedBox(height: AppSpacing.xs),
                    Text(
                      'Origem da oferta: $fonteLabel',
                      style: AppTypography.bodyStrong,
                    ),
                    const SizedBox(height: AppSpacing.sm),
                    if (linkCompra.isNotEmpty) ...[
                      SelectableText(
                        linkCompra,
                        style: AppTypography.caption.copyWith(
                          color: AppColors.caramel,
                        ),
                      ),
                      const SizedBox(height: AppSpacing.md),
                      PrimaryButton(
                        label: 'Abrir oferta para comprar',
                        icon: Icons.open_in_new_rounded,
                        expanded: true,
                        onPressed: () => _abrirUrl(linkCompra),
                      ),
                      const SizedBox(height: AppSpacing.sm),
                      SecondaryButton(
                        label: 'Copiar link de compra',
                        icon: Icons.copy_rounded,
                        expanded: true,
                        onPressed: () => _copiar(linkCompra),
                      ),
                    ],
                    if (companhiaUrl.isNotEmpty) ...[
                      const SizedBox(height: AppSpacing.sm),
                      SecondaryButton(
                        label: 'Site da companhia',
                        icon: Icons.flight_takeoff_rounded,
                        expanded: true,
                        onPressed: () => _abrirUrl(companhiaUrl),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: AppSpacing.lg),
              AppCard(
                child: Text(
                  data['aviso'] as String? ??
                      'Confirme a tarifa e compre manualmente. Sem compra automática.',
                  style: AppTypography.body.copyWith(
                    color: AppColors.textSecondary,
                  ),
                ),
              ),
              const SizedBox(height: AppSpacing.lg),
              SecondaryButton(
                label: 'Excluir esta oportunidade',
                icon: Icons.delete_outline_rounded,
                expanded: true,
                onPressed: () => _excluir(),
              ),
              const SizedBox(height: AppSpacing.sm),
              SecondaryButton(
                label: 'Voltar ao dashboard',
                icon: Icons.dashboard_outlined,
                expanded: true,
                onPressed: () {
                  Navigator.of(context)
                      .pushNamedAndRemoveUntil('/', (_) => false);
                },
              ),
            ],
          );
        },
      ),
    );
  }

  Future<void> _excluir() async {
    final confirmar = await ConfirmationDialog.show(
      context,
      title: 'Excluir oportunidade?',
      message:
          'Ela some da lista e do banco (soft-delete). Não volta a aparecer nem a notificar no WhatsApp.',
      confirmLabel: 'Excluir',
      isDestructive: true,
    );
    if (confirmar != true || !mounted) return;

    try {
      await widget.api.excluirOportunidade(widget.oportunidadeId);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Oportunidade excluída.')),
      );
      Navigator.of(context).pop();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Falha ao excluir: $e')),
      );
    }
  }

  Widget _linha(String label, String valor) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.xs),
      child: Row(
        children: [
          SizedBox(
            width: 140,
            child: Text(label, style: AppTypography.caption),
          ),
          Expanded(child: Text(valor, style: AppTypography.bodyStrong)),
        ],
      ),
    );
  }
}
