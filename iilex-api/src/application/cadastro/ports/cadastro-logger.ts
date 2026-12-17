export interface CadastroLoggerPort {
  log?: (message: any, context?: string, ...optionalParams: any[]) => void;
  error?: (
    message: any,
    trace?: string,
    context?: string,
    ...optionalParams: any[]
  ) => void;
  warn?: (message: any, context?: string, ...optionalParams: any[]) => void;
  debug?: (message: any, context?: string, ...optionalParams: any[]) => void;
}
