import 'package:flutter/material.dart';

import '../core/theme/app_colors.dart';
import '../core/theme/app_spacing.dart';
import '../core/theme/app_typography.dart';
import '../core/widgets/widgets.dart';

/// Demonstração do Design System 1.0 — sem lógica de pesquisa de voos.
class DesignSystemDemoScreen extends StatefulWidget {
  const DesignSystemDemoScreen({super.key});

  @override
  State<DesignSystemDemoScreen> createState() => _DesignSystemDemoScreenState();
}

class _DesignSystemDemoScreenState extends State<DesignSystemDemoScreen> {
  String? _origem = 'LIS';
  final _searchCtrl = TextEditingController();

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  Future<void> _abrirDialogo() async {
    final ok = await ConfirmationDialog.show(
      context,
      title: 'Confirmar ação',
      message:
          'Este diálogo faz parte do Design System. Nenhuma ação de negócio é executada.',
      confirmLabel: 'Confirmar',
      cancelLabel: 'Cancelar',
    );
    if (!mounted || ok != true) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Ação confirmada (demo).')),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(AppSpacing.lg),
      children: [
        Text('Design System 1.0', style: AppTypography.display),
        const SizedBox(height: AppSpacing.xs),
        Text(
          'Warm Luxury + Minimal Editorial — tokens e componentes partilhados.',
          style: AppTypography.bodyLg.copyWith(color: AppColors.textSecondary),
        ),
        const SizedBox(height: AppSpacing.xl),

        _sectionTitle('Identidade'),
        AppCard(
          child: Row(
            children: [
              Image.asset('assets/brand/logo.png', height: 64),
              const SizedBox(width: AppSpacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Lumi Flights', style: AppTypography.h2),
                    const SizedBox(height: AppSpacing.xxs),
                    Text(
                      'Monitorização elegante de passagens aéreas.',
                      style: AppTypography.body.copyWith(
                        color: AppColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.xl),

        _sectionTitle('Paleta'),
        Wrap(
          spacing: AppSpacing.sm,
          runSpacing: AppSpacing.sm,
          children: const [
            _Swatch('Burgundy', AppColors.burgundy),
            _Swatch('Wine', AppColors.wine),
            _Swatch('Coffee', AppColors.coffee),
            _Swatch('Chocolate', AppColors.chocolate),
            _Swatch('Warm Ivory', AppColors.warmIvory, bordered: true),
            _Swatch('Soft Sand', AppColors.softSand, bordered: true),
            _Swatch('Caramel', AppColors.caramel),
            _Swatch('Taupe', AppColors.taupe),
            _Swatch('Success', AppColors.success),
            _Swatch('Warning', AppColors.warning),
            _Swatch('Error', AppColors.error),
            _Swatch('Info', AppColors.info),
          ],
        ),
        const SizedBox(height: AppSpacing.xl),

        _sectionTitle('Tipografia'),
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Display 36', style: AppTypography.display),
              Text('H1 30 — Playfair Display', style: AppTypography.h1),
              Text('H2 24 — Playfair Display', style: AppTypography.h2),
              Text('H3 20 — Playfair Display', style: AppTypography.h3),
              const SizedBox(height: AppSpacing.sm),
              Text('Body large 16 — DM Sans', style: AppTypography.bodyLg),
              Text('Body 14 — DM Sans', style: AppTypography.body),
              Text('Caption 12 — DM Sans', style: AppTypography.caption),
              const SizedBox(height: AppSpacing.sm),
              Text('€1.650', style: AppTypography.priceLg),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.xl),

        _sectionTitle('Botões e formulário'),
        AppCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Wrap(
                spacing: AppSpacing.sm,
                runSpacing: AppSpacing.sm,
                children: [
                  PrimaryButton(
                    label: 'Ação principal',
                    icon: Icons.flight_takeoff,
                    onPressed: _abrirDialogo,
                  ),
                  SecondaryButton(
                    label: 'Secundário',
                    icon: Icons.tune,
                    onPressed: () {},
                  ),
                  const PrimaryButton(label: 'A carregar', loading: true),
                ],
              ),
              const SizedBox(height: AppSpacing.lg),
              SearchField(
                controller: _searchCtrl,
                hintText: 'Pesquisar companhia ou rota…',
              ),
              const SizedBox(height: AppSpacing.md),
              SizedBox(
                width: 280,
                child: AppDropdown<String>(
                  label: 'Origem',
                  value: _origem,
                  items: const [
                    DropdownMenuItem(value: 'LIS', child: Text('Lisboa (LIS)')),
                    DropdownMenuItem(value: 'OPO', child: Text('Porto (OPO)')),
                  ],
                  onChanged: (v) => setState(() => _origem = v),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.xl),

        _sectionTitle('Cards e estados'),
        LayoutBuilder(
          builder: (context, constraints) {
            final wide = constraints.maxWidth >= 720;
            return Wrap(
              spacing: AppSpacing.md,
              runSpacing: AppSpacing.md,
              children: [
                SizedBox(
                  width: wide ? 220 : double.infinity,
                  child: const StatCard(
                    label: 'Menor preço',
                    value: '€1.520',
                    detail: 'Grupo · simulado',
                    icon: Icons.trending_down,
                  ),
                ),
                SizedBox(
                  width: wide ? 220 : double.infinity,
                  child: const StatCard(
                    label: 'Ofertas',
                    value: '8',
                    detail: 'No período',
                    icon: Icons.flight,
                  ),
                ),
                SizedBox(
                  width: wide ? 360 : double.infinity,
                  child: const PriceCard(
                    route: 'LIS → GIG',
                    airline: 'TAP Air Portugal',
                    priceLabel: '€1.650',
                    meta: 'Direto · 10h 20m · fictício',
                    badgeLabel: 'Oportunidade',
                    badgeTone: StatusBadgeTone.success,
                  ),
                ),
              ],
            );
          },
        ),
        const SizedBox(height: AppSpacing.md),
        Wrap(
          spacing: AppSpacing.xs,
          runSpacing: AppSpacing.xs,
          children: const [
            StatusBadge(label: 'Success', tone: StatusBadgeTone.success),
            StatusBadge(label: 'Warning', tone: StatusBadgeTone.warning),
            StatusBadge(label: 'Error', tone: StatusBadgeTone.error),
            StatusBadge(label: 'Info', tone: StatusBadgeTone.info),
            StatusBadge(label: 'Neutral'),
          ],
        ),
        const SizedBox(height: AppSpacing.lg),
        const EmptyState(
          title: 'Sem resultados',
          message: 'Estado vazio reutilizável para listagens e pesquisas.',
          actionLabel: 'Limpar filtros',
        ),
        const SizedBox(height: AppSpacing.lg),
        const AppCard(
          child: SizedBox(height: 120, child: LoadingState()),
        ),
        const SizedBox(height: AppSpacing.xxl),
      ],
    );
  }

  Widget _sectionTitle(String text) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.sm),
      child: Text(text, style: AppTypography.h2),
    );
  }
}

class _Swatch extends StatelessWidget {
  const _Swatch(this.name, this.color, {this.bordered = false});

  final String name;
  final Color color;
  final bool bordered;

  @override
  Widget build(BuildContext context) {
    final luminance = color.computeLuminance();
    final labelColor = luminance > 0.6 ? AppColors.chocolate : AppColors.white;

    return Container(
      width: 120,
      height: 72,
      padding: const EdgeInsets.all(AppSpacing.xs),
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(10),
        border: bordered ? Border.all(color: AppColors.border) : null,
      ),
      alignment: Alignment.bottomLeft,
      child: Text(
        name,
        style: AppTypography.caption.copyWith(
          color: labelColor,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }
}
