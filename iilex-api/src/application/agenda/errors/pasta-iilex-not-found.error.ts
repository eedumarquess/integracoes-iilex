export class PastaIILEXNotFoundError extends Error {
  constructor(readonly npu: string) {
    super(`Pasta IILEX não encontrada para o processo ${npu}`);
    this.name = 'PastaIILEXNotFoundError';
  }
}
