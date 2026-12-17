export interface IDocumentoCriterioGateway {
  sendPastaIILEXToManager(
    idDocumento: string,
    pastaIilex: string,
  ): Promise<void>;
}
