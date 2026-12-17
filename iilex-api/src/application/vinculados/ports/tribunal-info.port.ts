export type TribunalInfoResult =
  | {
      ok: true;
      tribunal: string;
      portal: string;
      uf: string;
      isSegundaInstancia?: boolean;
      temMultiplosPortais?: boolean;
      portaisDisponiveis?: string[];
      portalRecomendado?: string;
    }
  | { ok: false; message: string };

export interface TribunalInfoPort {
  getByNpu(npu: string): Promise<TribunalInfoResult>;
}
