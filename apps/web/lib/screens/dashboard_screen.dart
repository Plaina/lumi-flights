import 'package:flutter/material.dart';

import '../config/airports.dart';
import '../core/theme/app_colors.dart';
import '../core/theme/app_radius.dart';
import '../core/theme/app_spacing.dart';
import '../core/theme/app_typography.dart';
import '../core/widgets/widgets.dart';
import '../models/models.dart';
import '../services/bff_api.dart';
import '../utils/format.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key, required this.api});

  final BffApi api;

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

enum _OrdenacaoPreco { maisBaixo, maisAlto }

class _DashboardScreenState extends State<DashboardScreen> {
  late Future<_DashboardData> _future;
  final _precoCtrl = TextEditingController();
  int? _escalasMaximas;
  _OrdenacaoPreco _ordenacao = _OrdenacaoPreco.maisBaixo;
  String _origem = 'LIS';
  String _destino = 'GIG';
  bool _rotaPronta = false;
  static const _limiteListaInicial = 40;
  bool _mostrarTodasOfertas = false;

  @override
  void initState() {
    super.initState();
    _future = _carregar();
  }

  @override
  void dispose() {
    _precoCtrl.dispose();
    super.dispose();
  }

  List<OfertaVoo> _ordenarOfertas(List<OfertaVoo> ofertas) {
    final lista = [...ofertas];
    lista.sort((a, b) {
      final cmp = a.precoTotalEur.compareTo(b.precoTotalEur);
      return _ordenacao == _OrdenacaoPreco.maisBaixo ? cmp : -cmp;
    });
    return lista;
  }

  Future<_DashboardData> _carregar() async {
    final base = await widget.api.fetchConfiguracao();
    if (!_rotaPronta) {
      _origem = base.origem;
      _destino = base.destino;
      _rotaPronta = true;
    }

    final preco = num.tryParse(_precoCtrl.text.trim());
    final results = await Future.wait([
      widget.api.fetchVoos(
        origem: _origem,
        destino: _destino,
        precoMaximoEur: preco,
        escalasMaximas: _escalasMaximas,
      ),
      widget.api.fetchOportunidades(origem: _origem, destino: _destino),
    ]);

    final voos = results[0] as VoosResultado;
    final config = base.copyWith(origem: _origem, destino: _destino);

    return _DashboardData(
      config: config,
      ofertas: _ordenarOfertas(voos.ofertas),
      oportunidades: results[1] as List<Oportunidade>,
      isSimulated: voos.isSimulated,
      provider: voos.provider,
    );
  }

  void _aplicarFiltros() {
    setState(() {
      _mostrarTodasOfertas = false;
      _future = _carregar();
    });
  }

  Future<void> _correrMonitor() async {
    try {
      final resultado = await widget.api.runMonitor(
        origem: _origem,
        destino: _destino,
      );
      if (!mounted) return;
      final enviadas = resultado['notificacoesEnviadas'];
      final falhadas = resultado['notificacoesFalhadas'];
      final ops = resultado['oportunidades'] as List<dynamic>? ?? [];
      final msg = ops.isEmpty
          ? 'Monitor OK — nenhuma oferta abaixo de R\$ 12.000 (ou já notificada).'
          : 'Monitor: $enviadas WhatsApp enviado(s), $falhadas falha(s).';
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
      _aplicarFiltros();
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Falha no monitor: $e')),
      );
    }
  }

  void _atualizarRota({String? origem, String? destino}) {
    setState(() {
      if (origem != null) _origem = origem;
      if (destino != null) _destino = destino;
      _mostrarTodasOfertas = false;
      _future = _carregar();
    });
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<_DashboardData>(
      future: _future,
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const LoadingState(message: 'A carregar dashboard…');
        }
        if (snapshot.hasError) {
          return EmptyState(
            title: 'Não foi possível carregar',
            message: '${snapshot.error}\nConfirme a URL do BFF (BFF_BASE_URL).',
            actionLabel: 'Tentar de novo',
            onAction: _aplicarFiltros,
            icon: Icons.cloud_off_outlined,
          );
        }

        final data = snapshot.data!;
        final menor =
            data.ofertas.isEmpty ? null : data.ofertas.first.precoTotalEur;
        final wide = MediaQuery.sizeOf(context).width >= 980;

        return ListView(
          padding: const EdgeInsets.all(AppSpacing.lg),
          children: [
            Text('Dashboard', style: AppTypography.display),
            const SizedBox(height: AppSpacing.xs),
            Text(
              'Monitorização ${data.config.origem} → ${data.config.destino} · '
              'jan–mar 2027 · ${data.config.adultos + data.config.criancas} passageiros',
              style: AppTypography.body.copyWith(color: AppColors.textSecondary),
            ),
            const SizedBox(height: AppSpacing.lg),

            // Métricas
            LayoutBuilder(
              builder: (context, constraints) {
                final cols = constraints.maxWidth >= 900
                    ? 4
                    : constraints.maxWidth >= 560
                        ? 2
                        : 1;
                final cardWidth =
                    (constraints.maxWidth - (AppSpacing.md * (cols - 1))) / cols;

                return Wrap(
                  spacing: AppSpacing.md,
                  runSpacing: AppSpacing.md,
                  children: [
                    SizedBox(
                      width: cardWidth,
                      child: StatCard(
                        label: 'Menor preço',
                        value: menor == null ? '—' : formatBrl(menor),
                        detail: data.isSimulated
                            ? 'Mock (sem API)'
                            : 'Melhor oferta · ${data.provider ?? 'API'}',
                        icon: Icons.trending_down,
                        featured: true,
                      ),
                    ),
                    SizedBox(
                      width: cardWidth,
                      child: StatCard(
                        label: 'Ofertas',
                        value: '${data.ofertas.length}',
                        detail: 'Encontradas agora',
                        icon: Icons.flight,
                      ),
                    ),
                    SizedBox(
                      width: cardWidth,
                      child: StatCard(
                        label: 'Oportunidades',
                        value: '${data.oportunidades.length}',
                        detail: 'Até R\$ 15.000',
                        icon: Icons.tips_and_updates_outlined,
                      ),
                    ),
                    SizedBox(
                      width: cardWidth,
                      child: StatCard(
                        label: 'Rota',
                        value: '${data.config.origem} → ${data.config.destino}',
                        detail: 'Jan–Mar 2027',
                        icon: Icons.route,
                      ),
                    ),
                  ],
                );
              },
            ),

            const SizedBox(height: AppSpacing.lg),

            // Filtros
            AppCard(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Filtros', style: AppTypography.h3),
                  const SizedBox(height: AppSpacing.md),
                  Wrap(
                    spacing: AppSpacing.sm,
                    runSpacing: AppSpacing.sm,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      SizedBox(
                        width: 240,
                        child: DropdownButtonFormField<String>(
                          // ignore: deprecated_member_use
                          value: _origem,
                          isExpanded: true,
                          decoration: const InputDecoration(
                            labelText: 'Origem',
                          ),
                          items: [
                            for (final a in kAeroportos)
                              DropdownMenuItem(
                                value: a.codigo,
                                child: Text(
                                  a.rotulo,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                          ],
                          onChanged: (v) {
                            if (v != null) _atualizarRota(origem: v);
                          },
                        ),
                      ),
                      SizedBox(
                        width: 260,
                        child: DropdownButtonFormField<String>(
                          // ignore: deprecated_member_use
                          value: _destino,
                          isExpanded: true,
                          decoration: const InputDecoration(
                            labelText: 'Destino',
                          ),
                          items: [
                            for (final a in kAeroportos)
                              DropdownMenuItem(
                                value: a.codigo,
                                child: Text(
                                  a.rotulo,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                          ],
                          onChanged: (v) {
                            if (v != null) _atualizarRota(destino: v);
                          },
                        ),
                      ),
                      SizedBox(
                        width: 180,
                        child: TextField(
                          controller: _precoCtrl,
                          keyboardType: TextInputType.number,
                          decoration: const InputDecoration(
                            labelText: r'Preço máximo (R$)',
                          ),
                        ),
                      ),
                      SizedBox(
                        width: 180,
                        child: DropdownButtonFormField<int?>(
                          // ignore: deprecated_member_use
                          value: _escalasMaximas,
                          decoration: const InputDecoration(
                            labelText: 'Escalas máximas',
                          ),
                          items: const [
                            DropdownMenuItem(value: null, child: Text('Qualquer')),
                            DropdownMenuItem(value: 0, child: Text('Direto')),
                            DropdownMenuItem(value: 1, child: Text('Até 1')),
                            DropdownMenuItem(value: 2, child: Text('Até 2')),
                          ],
                          onChanged: (v) => setState(() => _escalasMaximas = v),
                        ),
                      ),
                      SizedBox(
                        width: 220,
                        child: DropdownButtonFormField<_OrdenacaoPreco>(
                          // ignore: deprecated_member_use
                          value: _ordenacao,
                          decoration: const InputDecoration(
                            labelText: 'Ordenar por',
                          ),
                          items: const [
                            DropdownMenuItem(
                              value: _OrdenacaoPreco.maisBaixo,
                              child: Text('Preço mais baixo'),
                            ),
                            DropdownMenuItem(
                              value: _OrdenacaoPreco.maisAlto,
                              child: Text('Preço mais alto'),
                            ),
                          ],
                          onChanged: (v) {
                            if (v == null) return;
                            setState(() {
                              _ordenacao = v;
                              _future = _carregar();
                            });
                          },
                        ),
                      ),
                      PrimaryButton(
                        label: 'Aplicar',
                        onPressed: _aplicarFiltros,
                      ),
                    ],
                  ),
                ],
              ),
            ),

            const SizedBox(height: AppSpacing.lg),

            // Gráfico + próximo monitoramento
            if (wide)
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    flex: 3,
                    child: _graficoCard(
                      data.ofertas,
                      isSimulated: data.isSimulated,
                    ),
                  ),
                  const SizedBox(width: AppSpacing.md),
                  Expanded(
                    flex: 2,
                    child: NextMonitoringCard(
                      config: data.config,
                      onRunNow: _correrMonitor,
                    ),
                  ),
                ],
              )
            else ...[
              _graficoCard(data.ofertas, isSimulated: data.isSimulated),
              const SizedBox(height: AppSpacing.md),
              NextMonitoringCard(
                config: data.config,
                onRunNow: _correrMonitor,
              ),
            ],

            const SizedBox(height: AppSpacing.lg),
            Text('Ofertas encontradas', style: AppTypography.h2),
            const SizedBox(height: AppSpacing.xs),
            Text(
              'Clique num card ou numa barra do gráfico para ver detalhes e comprar.',
              style: AppTypography.caption,
            ),
            const SizedBox(height: AppSpacing.md),
            if (data.ofertas.isEmpty)
              const EmptyState(
                title: 'Sem ofertas',
                message: 'Nenhuma oferta corresponde aos filtros atuais.',
              )
            else ...[
              ...(_mostrarTodasOfertas
                      ? data.ofertas
                      : data.ofertas.take(_limiteListaInicial))
                  .map(
                (o) => Padding(
                  padding: const EdgeInsets.only(bottom: AppSpacing.sm),
                  child: PriceCard(
                    route: '${o.origem} → ${o.destino}',
                    airline: o.companhiaPrincipal,
                    priceLabel: formatBrl(o.precoTotalBrl),
                    meta:
                        '${o.dataIda} · ${formatDuracao(o.duracaoTotalMinutos)} · ${rotuloEscalas(o.escalas)}'
                        '${o.provider != null ? ' · ${o.provider}' : ''}',
                    badgeLabel: o.escalas == 0 ? 'Direto' : null,
                    badgeTone: StatusBadgeTone.info,
                    onTap: () => showOfertaDetalhe(
                      context,
                      oferta: o,
                      isSimulated: data.isSimulated,
                    ),
                  ),
                ),
              ),
              if (!_mostrarTodasOfertas &&
                  data.ofertas.length > _limiteListaInicial) ...[
                const SizedBox(height: AppSpacing.sm),
                SecondaryButton(
                  label:
                      'Mostrar todas (${data.ofertas.length})',
                  expanded: true,
                  onPressed: () =>
                      setState(() => _mostrarTodasOfertas = true),
                ),
              ],
            ],
          ],
        );
      },
    );
  }

  Widget _graficoCard(List<OfertaVoo> ofertas, {required bool isSimulated}) {
    return Container(
      padding: const EdgeInsets.all(AppSpacing.lg),
      decoration: BoxDecoration(
        color: AppColors.white,
        borderRadius: AppRadius.borderContainer,
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(
                child: Text('Valores encontrados', style: AppTypography.h2),
              ),
              StatusBadge(
                label: isSimulated ? 'Simulado' : 'API real',
                tone: isSimulated
                    ? StatusBadgeTone.warning
                    : StatusBadgeTone.success,
              ),
            ],
          ),
          const SizedBox(height: AppSpacing.xs),
          Text(
            'Hover para ver o preço · clique para mais informações',
            style: AppTypography.caption,
          ),
          const SizedBox(height: AppSpacing.lg),
          PriceBarChart(ofertas: ofertas, isSimulated: isSimulated),
        ],
      ),
    );
  }
}

class _DashboardData {
  _DashboardData({
    required this.config,
    required this.ofertas,
    required this.oportunidades,
    required this.isSimulated,
    this.provider,
  });

  final ConfiguracaoBusca config;
  final List<OfertaVoo> ofertas;
  final List<Oportunidade> oportunidades;
  final bool isSimulated;
  final String? provider;
}
