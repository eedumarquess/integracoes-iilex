export interface QueryMovementsParams {
  id?: number;
  dataInicio?: Date;
  dataFim?: Date;
  cliente?: number;
}

export interface ValorConfig {
  label: string;
  id: number;
}

export interface CampoConfig {
  campotabela: string;
  valores: { valor: ValorConfig[] };
}

export interface SubModuloConfig {
  nome: string;
  campos: { campo: CampoConfig[] };
}

export interface ModuleConfig {
  modulos: { modulo: SubModuloConfig[] };
}
