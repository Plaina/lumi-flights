import 'dart:convert';

import 'package:http/http.dart' as http;

import '../config/api_config.dart';
import '../models/models.dart';

class BffApiException implements Exception {
  BffApiException(this.message);
  final String message;

  @override
  String toString() => message;
}

class BffApi {
  BffApi({http.Client? client, String? baseUrl})
      : _client = client ?? http.Client(),
        _baseUrl = baseUrl ?? kBffBaseUrl;

  final http.Client _client;
  final String _baseUrl;

  Uri _uri(String path, [Map<String, String>? query]) {
    return Uri.parse('$_baseUrl$path').replace(queryParameters: query);
  }

  Future<Map<String, dynamic>> _getJson(
    String path, [
    Map<String, String>? query,
  ]) async {
    final response = await _client.get(_uri(path, query));
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw BffApiException(
        'Falha ao contactar o BFF ($path): HTTP ${response.statusCode}',
      );
    }
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  Future<Map<String, dynamic>> health() => _getJson('/api/health');

  Future<ConfiguracaoBusca> fetchConfiguracao() async {
    final json = await _getJson('/api/configuracao');
    return ConfiguracaoBusca.fromJson(
      json['configuracao'] as Map<String, dynamic>,
    );
  }

  Future<VoosResultado> fetchVoos({
    String? origem,
    String? destino,
    num? precoMaximoEur,
    int? duracaoMaximaMinutos,
    int? escalasMaximas,
    List<String> companhias = const [],
  }) async {
    final query = <String, String>{};
    if (origem != null) query['origem'] = origem;
    if (destino != null) query['destino'] = destino;
    if (precoMaximoEur != null) {
      query['precoMaximoEur'] = precoMaximoEur.toString();
    }
    if (duracaoMaximaMinutos != null) {
      query['duracaoMaximaMinutos'] = duracaoMaximaMinutos.toString();
    }
    if (escalasMaximas != null) {
      query['escalasMaximas'] = escalasMaximas.toString();
    }
    if (companhias.isNotEmpty) {
      query['companhias'] = companhias.join(',');
    }

    final json = await _getJson('/api/voos', query.isEmpty ? null : query);
    final list = json['ofertas'] as List<dynamic>? ?? [];
    return VoosResultado(
      ofertas: list
          .map((e) => OfertaVoo.fromJson(e as Map<String, dynamic>))
          .toList(),
      isSimulated: json['isSimulated'] as bool? ?? true,
      provider: json['provider'] as String?,
    );
  }

  Future<List<InstantaneoPreco>> fetchHistorico({
    String? origem,
    String? destino,
  }) async {
    final query = <String, String>{};
    if (origem != null) query['origem'] = origem;
    if (destino != null) query['destino'] = destino;
    final json = await _getJson('/api/historico', query.isEmpty ? null : query);
    final list = json['historico'] as List<dynamic>? ?? [];
    return list
        .map((e) => InstantaneoPreco.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<List<Oportunidade>> fetchOportunidades({
    String? origem,
    String? destino,
  }) async {
    final query = <String, String>{};
    if (origem != null) query['origem'] = origem;
    if (destino != null) query['destino'] = destino;
    final json =
        await _getJson('/api/oportunidades', query.isEmpty ? null : query);
    final list = json['oportunidades'] as List<dynamic>? ?? [];
    return list
        .map((e) => Oportunidade.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  Future<Map<String, dynamic>> fetchOportunidadeDetalhe(String id) async {
    return _getJson('/api/oportunidades/${Uri.encodeComponent(id)}');
  }

  Future<void> excluirOportunidade(String id) async {
    final uri = _uri('/api/oportunidades/${Uri.encodeComponent(id)}');
    final response = await _client.delete(uri);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      String detalhe = 'HTTP ${response.statusCode}';
      try {
        final body = jsonDecode(response.body) as Map<String, dynamic>;
        detalhe = (body['erro'] ?? body['error']) as String? ?? detalhe;
      } catch (_) {}
      throw BffApiException('Falha ao excluir oportunidade: $detalhe');
    }
  }

  Future<Map<String, dynamic>> runMonitor({
    String? origem,
    String? destino,
  }) async {
    final query = <String, String>{};
    if (origem != null) query['origem'] = origem;
    if (destino != null) query['destino'] = destino;
    final uri = _uri('/api/monitor/run', query.isEmpty ? null : query);
    final response = await _client.post(uri);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw BffApiException(
        'Falha ao executar monitor: HTTP ${response.statusCode}',
      );
    }
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  Future<EstadoSupabase> fetchSupabaseStatus() async {
    final json = await _getJson('/api/supabase/status');
    return EstadoSupabase.fromJson(json);
  }

  Future<String> testarNotificacao({
    required String email,
    required bool ativo,
    required num limiarPrecoEur,
  }) async {
    final response = await _client.post(
      _uri('/api/notificacoes/teste'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'email': email,
        'ativo': ativo,
        'limiarPrecoEur': limiarPrecoEur,
      }),
    );
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw BffApiException(
        'Falha no teste de e-mail: HTTP ${response.statusCode}',
      );
    }
    final json = jsonDecode(response.body) as Map<String, dynamic>;
    final resultado = json['resultado'] as Map<String, dynamic>? ?? {};
    return resultado['motivo'] as String? ?? 'Sem resposta do BFF.';
  }
}
