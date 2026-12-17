import 'package:flutter/material.dart';

import '../core/theme/app_colors.dart';
import '../core/theme/app_spacing.dart';
import '../core/theme/app_typography.dart';
import '../core/widgets/widgets.dart';
import '../models/models.dart';
import '../services/bff_api.dart';
import '../utils/format.dart';

class OportunidadesScreen extends StatefulWidget {
  const OportunidadesScreen({super.key, required this.api});

  final BffApi api;

  @override
  State<OportunidadesScreen> createState() => _OportunidadesScreenState();
}

class _OportunidadesScreenState extends State<OportunidadesScreen> {
  late Future<List<Oportunidade>> _future;

  @override
  void initState() {
    super.initState();
    _future = widget.api.fetchOportunidades();
  }

  void _abrirDetalhe(Oportunidade item) {
    Navigator.of(context).pushNamed(
      '/oportunidade/${Uri.encodeComponent(item.id)}',
    );
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<Oportunidade>>(
      future: _future,
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const LoadingState(message: 'A carregar oportunidades…');
        }
        if (snapshot.hasError) {
          return Padding(
            padding: const EdgeInsets.all(AppSpacing.lg),
            child: EmptyState(
              title: 'Não foi possível carregar',
              message: '${snapshot.error}',
              icon: Icons.cloud_off_outlined,
              actionLabel: 'Tentar de novo',
              onAction: () {
                setState(() => _future = widget.api.fetchOportunidades());
              },
            ),
          );
        }

        final items = snapshot.data ?? [];
        return ListView(
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: [
            Text('Oportunidades', style: AppTypography.display),
            const SizedBox(height: AppSpacing.xs),
            Text(
              'Até R\$ 15.000 = total das 3 passagens (não por pessoa). Meta: 6 malas despachadas (2×3).',
              style: AppTypography.body.copyWith(
                color: AppColors.textSecondary,
              ),
            ),
            const SizedBox(height: AppSpacing.lg),
            if (items.isEmpty)
              const EmptyState(
                title: 'Nenhuma oportunidade',
                message:
                    'Não há ofertas com total do grupo abaixo de R\$ 15.000. Ofertas reais costumam ser mais caras que o mock.',
                icon: Icons.tips_and_updates_outlined,
              )
            else
              ...items.map(
                (item) => Padding(
                  padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                  child: AppCard(
                    onTap: () => _abrirDetalhe(item),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                '${item.oferta.origem} → ${item.oferta.destino}',
                                style: AppTypography.bodyStrong,
                              ),
                              const SizedBox(height: 4),
                              Text(
                                '${rotuloMotivo(item.motivo)} · ${item.oferta.companhiaPrincipal}${item.oferta.isSimulated ? ' · mock' : ''}',
                                style: AppTypography.caption,
                              ),
                              Text(
                                '${item.oferta.dataIda} · total grupo',
                                style: AppTypography.caption,
                              ),
                            ],
                          ),
                        ),
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.end,
                          children: [
                            Text(
                              formatBrl(item.oferta.precoTotalEur),
                              style: AppTypography.price,
                            ),
                            Text(
                              '~${formatBrl(item.oferta.precoTotalEur / 3)}/pax',
                              style: AppTypography.caption,
                            ),
                            IconButton(
                              tooltip: 'Excluir',
                              icon: const Icon(Icons.delete_outline_rounded),
                              color: AppColors.burgundy,
                              onPressed: () => _excluir(item),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }

  Future<void> _excluir(Oportunidade item) async {
    final confirmar = await ConfirmationDialog.show(
      context,
      title: 'Excluir oportunidade?',
      message:
          '${item.oferta.origem} → ${item.oferta.destino} será removida da lista e do banco.',
      confirmLabel: 'Excluir',
      isDestructive: true,
    );
    if (confirmar != true || !mounted) return;

    try {
      await widget.api.excluirOportunidade(item.id);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Oportunidade excluída.')),
      );
      setState(() => _future = widget.api.fetchOportunidades());
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Falha ao excluir: $e')),
      );
    }
  }
}
