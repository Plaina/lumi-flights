import 'package:intl/intl.dart';

final _euro = NumberFormat.currency(locale: 'pt_PT', symbol: '€', decimalDigits: 0);

String formatEuro(num valor) => _euro.format(valor);

String formatDuracao(int minutos) {
  final h = minutos ~/ 60;
  final m = minutos % 60;
  return '${h}h ${m.toString().padLeft(2, '0')}m';
}

String rotuloEscalas(int escalas) {
  if (escalas == 0) return 'Direto';
  if (escalas == 1) return '1 escala';
  return '$escalas escalas';
}

String rotuloMotivo(String motivo) {
  switch (motivo) {
    case 'abaixo_do_limiar':
      return 'Abaixo de R\$ 12.000 (alerta)';
    case 'menor_preco_periodo':
      return 'Até R\$ 15.000 (site)';
    case 'direto_com_bom_preco':
      return 'Direto com bom preço';
    default:
      return motivo;
  }
}
