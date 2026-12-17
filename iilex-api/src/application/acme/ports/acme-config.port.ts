export interface AcmeConfigPort {
  get(key: string): string | boolean | number | undefined;
}
