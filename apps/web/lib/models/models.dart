class ConfiguracaoBusca {
  const ConfiguracaoBusca({
    required this.origem,
    required this.destino,
    required this.dataInicio,
    required this.dataFim,
    required this.adultos,
    required this.criancas,
    required this.idadeCrianca,
    required this.malasDespachadasPorPassageiro,
    required this.limiarOportunidadeEur,
  });

  final String origem;
  final String destino;
  final String dataInicio;
  final String dataFim;
  final int adultos;
  final int criancas;
  final int? idadeCrianca;
  final int malasDespachadasPorPassageiro;
  final num limiarOportunidadeEur;

  factory ConfiguracaoBusca.fromJson(Map<String, dynamic> json) {
    final passageiros = json['passageiros'] as Map<String, dynamic>? ?? {};
    final bagagem = json['bagagem'] as Map<String, dynamic>? ?? {};
    return ConfiguracaoBusca(
      origem: json['origem'] as String? ?? 'LIS',
      destino: json['destino'] as String? ?? 'GIG',
      dataInicio: json['dataInicio'] as String? ?? '2027-01-01',
      dataFim: json['dataFim'] as String? ?? '2027-03-31',
      adultos: (passageiros['adultos'] as num?)?.toInt() ?? 2,
      criancas: (passageiros['criancas'] as num?)?.toInt() ?? 1,
      idadeCrianca: (passageiros['idadeCrianca'] as num?)?.toInt(),
      malasDespachadasPorPassageiro:
          (bagagem['malasDespachadasPorPassageiro'] as num?)?.toInt() ?? 2,
      limiarOportunidadeEur: json['limiarOportunidadeEur'] as num? ?? 1800,
    );
  }

  ConfiguracaoBusca copyWith({
    String? origem,
    String? destino,
    String? dataInicio,
    String? dataFim,
    int? adultos,
    int? criancas,
    int? idadeCrianca,
    int? malasDespachadasPorPassageiro,
    num? limiarOportunidadeEur,
  }) {
    return ConfiguracaoBusca(
      origem: origem ?? this.origem,
      destino: destino ?? this.destino,
      dataInicio: dataInicio ?? this.dataInicio,
      dataFim: dataFim ?? this.dataFim,
      adultos: adultos ?? this.adultos,
      criancas: criancas ?? this.criancas,
      idadeCrianca: idadeCrianca ?? this.idadeCrianca,
      malasDespachadasPorPassageiro:
          malasDespachadasPorPassageiro ?? this.malasDespachadasPorPassageiro,
      limiarOportunidadeEur:
          limiarOportunidadeEur ?? this.limiarOportunidadeEur,
    );
  }
}

class OfertaVoo {
  const OfertaVoo({
    required this.id,
    required this.origem,
    required this.destino,
    required this.dataIda,
    required this.companhiaPrincipal,
    required this.precoTotalEur,
    required this.duracaoTotalMinutos,
    required this.escalas,
    this.isSimulated = false,
    this.provider,
  });

  final String id;
  final String origem;
  final String destino;
  final String dataIda;
  final String companhiaPrincipal;
  /// Valor total em BRL (nome histórico `precoTotalEur`).
  final num precoTotalEur;
  final int duracaoTotalMinutos;
  final int escalas;
  final bool isSimulated;
  final String? provider;

  num get precoTotalBrl => precoTotalEur;

  factory OfertaVoo.fromJson(Map<String, dynamic> json) {
    return OfertaVoo(
      id: json['id'] as String,
      origem: json['origem'] as String,
      destino: json['destino'] as String,
      dataIda: json['dataIda'] as String,
      companhiaPrincipal: json['companhiaPrincipal'] as String,
      precoTotalEur: json['precoTotalEur'] as num,
      duracaoTotalMinutos: (json['duracaoTotalMinutos'] as num).toInt(),
      escalas: (json['escalas'] as num).toInt(),
      isSimulated: json['isSimulated'] as bool? ?? false,
      provider: json['provider'] as String?,
    );
  }
}

class VoosResultado {
  const VoosResultado({
    required this.ofertas,
    required this.isSimulated,
    this.provider,
  });

  final List<OfertaVoo> ofertas;
  final bool isSimulated;
  final String? provider;
}

class InstantaneoPreco {
  const InstantaneoPreco({
    required this.id,
    required this.origem,
    required this.destino,
    required this.dataIda,
    required this.companhia,
    required this.precoTotalEur,
    required this.duracaoMinutos,
    required this.escalas,
    required this.capturadoEm,
  });

  final String id;
  final String origem;
  final String destino;
  final String dataIda;
  final String companhia;
  final num precoTotalEur;
  final int duracaoMinutos;
  final int escalas;
  final String capturadoEm;

  factory InstantaneoPreco.fromJson(Map<String, dynamic> json) {
    return InstantaneoPreco(
      id: json['id'] as String,
      origem: json['origem'] as String,
      destino: json['destino'] as String,
      dataIda: json['dataIda'] as String,
      companhia: json['companhia'] as String,
      precoTotalEur: json['precoTotalEur'] as num,
      duracaoMinutos: (json['duracaoMinutos'] as num).toInt(),
      escalas: (json['escalas'] as num).toInt(),
      capturadoEm: json['capturadoEm'] as String,
    );
  }
}

class Oportunidade {
  const Oportunidade({
    required this.id,
    required this.motivo,
    required this.economiaEstimadaEur,
    required this.oferta,
  });

  final String id;
  final String motivo;
  final num economiaEstimadaEur;
  final OfertaVoo oferta;

  factory Oportunidade.fromJson(Map<String, dynamic> json) {
    return Oportunidade(
      id: json['id'] as String,
      motivo: json['motivo'] as String,
      economiaEstimadaEur: json['economiaEstimadaEur'] as num,
      oferta: OfertaVoo.fromJson(json['oferta'] as Map<String, dynamic>),
    );
  }
}

class EstadoSupabase {
  const EstadoSupabase({required this.estado, required this.detalhe});

  final String estado;
  final String detalhe;

  factory EstadoSupabase.fromJson(Map<String, dynamic> json) {
    return EstadoSupabase(
      estado: json['estado'] as String? ?? 'erro',
      detalhe: json['detalhe'] as String? ?? 'Sem detalhe',
    );
  }
}
