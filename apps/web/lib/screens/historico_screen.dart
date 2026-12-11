import 'package:flutter/material.dart';

import '../models/models.dart';
import '../services/bff_api.dart';
import '../theme/app_theme.dart';
import '../utils/format.dart';

class HistoricoScreen extends StatefulWidget {
  const HistoricoScreen({super.key, required this.api});

  final BffApi api;

  @override
  State<HistoricoScreen> createState() => _HistoricoScreenState();
}

class _HistoricoScreenState extends State<HistoricoScreen> {
  late Future<List<InstantaneoPreco>> _future;

  @override
  void initState() {
    super.initState();
    _future = widget.api.fetchHistorico();
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<InstantaneoPreco>>(
      future: _future,
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return Center(child: Text(snapshot.error.toString()));
        }

        final items = snapshot.data ?? [];
        return ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text(
              'Histórico de preços',
              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    color: AppTheme.marcaForte,
                    fontWeight: FontWeight.w700,
                  ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Histórico de preços capturados pelo BFF (valores em R\$).',
              style: TextStyle(color: AppTheme.textoSuave),
            ),
            const SizedBox(height: 16),
            ...items.map(
              (item) => Card(
                child: ListTile(
                  title: Text(
                    '${item.origem} → ${item.destino} · ${item.companhia}',
                  ),
                  subtitle: Text(
                    'Ida ${item.dataIda} · ${formatDuracao(item.duracaoMinutos)} · '
                    '${rotuloEscalas(item.escalas)} · capturado ${item.capturadoEm}',
                  ),
                  trailing: Text(
                    formatBrl(item.precoTotalEur),
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      color: AppTheme.marcaForte,
                    ),
                  ),
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}
