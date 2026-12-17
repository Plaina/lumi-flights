import 'package:flutter/material.dart';
import 'package:intl/intl.dart';

import '../../models/models.dart';
import '../theme/app_colors.dart';
import '../theme/app_radius.dart';
import '../theme/app_spacing.dart';
import '../theme/app_typography.dart';
import 'primary_button.dart';

/// Card "próximo monitoramento" — inspirado no bloco Up Next da referência.
class NextMonitoringCard extends StatelessWidget {
  const NextMonitoringCard({
    super.key,
    required this.config,
    this.onRunNow,
  });

  final ConfiguracaoBusca config;
  final VoidCallback? onRunNow;

  /// Próximo slot BRT: 02, 05, 08, 11, 14, 17, 20, 23 (cron Vercel em UTC+0).
  DateTime get proximoSlot {
    const horasBrt = [2, 5, 8, 11, 14, 17, 20, 23];
    final agora = DateTime.now();
    for (final h in horasBrt) {
      final slot = DateTime(agora.year, agora.month, agora.day, h);
      if (slot.isAfter(agora)) return slot;
    }
    final amanha = agora.add(const Duration(days: 1));
    return DateTime(amanha.year, amanha.month, amanha.day, horasBrt.first);
  }

  @override
  Widget build(BuildContext context) {
    final slot = proximoSlot;
    final quando = DateFormat('dd/MM/yyyy · HH:mm').format(slot);
    final totalPax = config.adultos + config.criancas;

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: AppRadius.borderContainer,
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'PRÓXIMO MONITORAMENTO',
            style: AppTypography.caption.copyWith(
              letterSpacing: 1.2,
              color: AppColors.textSecondary,
            ),
          ),
          const SizedBox(height: AppSpacing.sm),
          Text(
            '${config.origem} → ${config.destino}',
            style: AppTypography.h2,
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            'Verificação automática (horário de Brasília)',
            style: AppTypography.body.copyWith(color: AppColors.textSecondary),
          ),
          const SizedBox(height: AppSpacing.lg),
          _infoRow(Icons.schedule_outlined, quando),
          const SizedBox(height: AppSpacing.xs),
          _infoRow(
            Icons.people_outline,
            '$totalPax pax · ${config.malasDespachadasPorPassageiro} malas/pax = ${totalPax * config.malasDespachadasPorPassageiro} despachadas',
          ),
          const SizedBox(height: AppSpacing.xs),
          _infoRow(
            Icons.calendar_month_outlined,
            '${config.dataInicio} → ${config.dataFim}',
          ),
          const SizedBox(height: AppSpacing.lg),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(AppSpacing.sm),
            decoration: BoxDecoration(
              color: AppColors.warmIvory,
              borderRadius: AppRadius.borderMd,
            ),
            child: Text(
              'Horários: 02 · 05 · 08 · 11 · 14 · 17 · 20 · 23 (Brasília)',
              style: AppTypography.caption,
            ),
          ),
          const SizedBox(height: AppSpacing.lg),
          PrimaryButton(
            label: 'Correr agora',
            icon: Icons.play_arrow_rounded,
            expanded: true,
            onPressed: onRunNow,
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            'Limiares = total do grupo · site ≤ R\$ 15k · WhatsApp < R\$ 12k',
            style: AppTypography.caption,
          ),
        ],
      ),
    );
  }

  Widget _infoRow(IconData icon, String text) {
    return Row(
      children: [
        Icon(icon, size: 18, color: AppColors.caramel),
        const SizedBox(width: AppSpacing.xs),
        Expanded(
          child: Text(
            text,
            style: AppTypography.body.copyWith(color: AppColors.chocolate),
          ),
        ),
      ],
    );
  }
}
