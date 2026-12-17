import { Injectable } from '@nestjs/common';
import * as path from 'path';
import type { CitacaoPathResolverPort } from '../../application/citacao/ports/citacao-path-resolver.port';

/**
 * Encapsula a regra atual de resolução de path do CitacaoService (validateFileExists).
 * Windows absolute path + FILESERVER + produção/dev.
 */
@Injectable()
export class CitacaoPathResolverAdapter implements CitacaoPathResolverPort {
  resolveSourcePath(documentPath: string, nodeEnv: string): string {
    if (!documentPath || !documentPath.trim()) {
      return documentPath ?? '';
    }
    const isWindowsAbsolutePath =
      /^[a-zA-Z]:\\/.test(documentPath) || /^[a-zA-Z]:\//.test(documentPath);
    const isProduction = nodeEnv === 'production';

    if (isWindowsAbsolutePath) {
      return path.normalize(documentPath);
    }
    const cleanedFilePath = documentPath.replace(/^\/?FILESERVER\//i, '');
    const extractedPath = cleanedFilePath.split('/').slice(2).join('/');
    const extractedPathLowerExt = extractedPath.replace(/\.PDF$/i, '.pdf');

    if (!isProduction) {
      return `/FileServer/CARGA/CARGA_MANEGER/${extractedPathLowerExt}`;
    }
    return `A:\\Carga\\carga_maneger\\${extractedPathLowerExt.replace(/\//g, '\\')}`;
  }
}
