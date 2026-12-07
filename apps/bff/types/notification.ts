export interface PreferenciasNotificacao {
  email: string;
  ativo: boolean;
  limiarPrecoEur: number;
  frequenciaMaximaHoras: number;
}

export interface AlertaPreco {
  para: string;
  assunto: string;
  corpo: string;
  precoEur: number;
  origem: string;
  destino: string;
  isSimulated: true;
}

export interface ResultadoEnvioEmail {
  enviado: boolean;
  motivo: string;
}
