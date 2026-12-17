import 'package:flutter/material.dart';

import '../models/models.dart';
import '../services/bff_api.dart';
import '../theme/app_theme.dart';

class ConfiguracaoScreen extends StatefulWidget {
  const ConfiguracaoScreen({super.key, required this.api});

  final BffApi api;

  @override
  State<ConfiguracaoScreen> createState() => _ConfiguracaoScreenState();
}

class _ConfiguracaoScreenState extends State<ConfiguracaoScreen> {
  late Future<({ConfiguracaoBusca config, EstadoSupabase supabase})> _future;
  final _emailCtrl = TextEditingController();
  bool _ativo = false;
  String? _mensagem;

  @override
  void initState() {
    super.initState();
    _future = _carregar();
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    super.dispose();
  }

  Future<({ConfiguracaoBusca config, EstadoSupabase supabase})> _carregar() async {
    final config = await widget.api.fetchConfiguracao();
    final supabase = await widget.api.fetchSupabaseStatus();
    return (config: config, supabase: supabase);
  }

  Future<void> _testarEmail(num limiar) async {
    final motivo = await widget.api.testarNotificacao(
      email: _emailCtrl.text.trim(),
      ativo: _ativo,
      limiarPrecoEur: limiar,
    );
    setState(() => _mensagem = motivo);
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<({ConfiguracaoBusca config, EstadoSupabase supabase})>(
      future: _future,
      builder: (context, snapshot) {
        if (snapshot.connectionState != ConnectionState.done) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return Center(child: Text(snapshot.error.toString()));
        }

        final data = snapshot.data!;
        final c = data.config;
        final s = data.supabase;

        return ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text(
              'Configuração',
              style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    color: AppTheme.marcaForte,
                    fontWeight: FontWeight.w700,
                  ),
            ),
            const SizedBox(height: 8),
            const Text(
              'Valores atuais vindos do BFF. Sem compras automáticas.',
              style: TextStyle(color: AppTheme.textoSuave),
            ),
            const SizedBox(height: 16),
            Card(
              color: s.estado == 'ligado'
                  ? const Color(0xFFE8F5E9)
                  : const Color(0xFFFFF8E1),
              child: ListTile(
                title: Text('Supabase: ${s.estado}'),
                subtitle: Text(s.detalhe),
              ),
            ),
            const SizedBox(height: 12),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _linha('Origem', c.origem),
                    _linha('Destino', c.destino),
                    _linha('Período', '${c.dataInicio} → ${c.dataFim}'),
                    _linha('Adultos', '${c.adultos}'),
                    _linha(
                      'Crianças',
                      '${c.criancas}${c.idadeCrianca != null ? ' (${c.idadeCrianca} anos)' : ''}',
                    ),
                    _linha(
                      'Malas despachadas / pax',
                      '${c.malasDespachadasPorPassageiro}',
                    ),
                    _linha(
                      'Malas totais (grupo)',
                      '${(c.adultos + c.criancas) * c.malasDespachadasPorPassageiro}',
                    ),
                    _linha('Limiar no site', r'R$ 15.000 (total do grupo)'),
                    _linha('Alerta WhatsApp', r'R$ 12.000 (total do grupo)'),
                    const Text(
                      'Os limiares são o total das 3 passagens, não o preço por pessoa. Malas confirmam-se no site de compra.',
                      style: TextStyle(color: AppTheme.textoSuave, fontSize: 13),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Notificações por e-mail',
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: AppTheme.marcaForte,
                          ),
                    ),
                    const SizedBox(height: 8),
                    const Text(
                      'Estrutura preparada — nenhum e-mail real é enviado.',
                      style: TextStyle(color: AppTheme.textoSuave),
                    ),
                    const SizedBox(height: 12),
                    TextField(
                      controller: _emailCtrl,
                      decoration: const InputDecoration(labelText: 'E-mail'),
                    ),
                    SwitchListTile(
                      contentPadding: EdgeInsets.zero,
                      title: const Text('Ativar alertas (estrutura)'),
                      value: _ativo,
                      onChanged: (v) => setState(() => _ativo = v),
                    ),
                    FilledButton(
                      onPressed: () => _testarEmail(c.limiarOportunidadeEur),
                      child: const Text('Testar camada de e-mail'),
                    ),
                    if (_mensagem != null) ...[
                      const SizedBox(height: 12),
                      Text(_mensagem!, style: const TextStyle(color: AppTheme.textoSuave)),
                    ],
                  ],
                ),
              ),
            ),
          ],
        );
      },
    );
  }

  Widget _linha(String label, String valor) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          SizedBox(
            width: 180,
            child: Text(label, style: const TextStyle(color: AppTheme.textoSuave)),
          ),
          Expanded(
            child: Text(valor, style: const TextStyle(fontWeight: FontWeight.w600)),
          ),
        ],
      ),
    );
  }
}
