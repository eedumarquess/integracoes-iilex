import { Injectable } from '@nestjs/common';
import * as os from 'os';
import * as path from 'path';
import { PathResolverPort } from '../../../application/iilex/core/ports/path-resolver.port';

@Injectable()
export class DefaultPathResolverAdapter implements PathResolverPort {
  resolve(filePath: string): string {
    if (!filePath) {
      return filePath;
    }

    const isWindowsAbsolutePath =
      /^[a-zA-Z]:\\/.test(filePath) || /^[a-zA-Z]:\//.test(filePath);
    if (isWindowsAbsolutePath) {
      return path.normalize(filePath);
    }

    const cleanedFilePath = filePath
      .replace(
        /^\/?FILESERVER\/CARGA\/CARGA_MANEGER\//i,
        '/Carga/carga_maneger/',
      )
      .replace(/\.PDF$/i, '.pdf');

    const isWindows = os.platform() === 'win32';
    if (isWindows) {
      return cleanedFilePath
        .replace(/^\/Carga\//i, 'A:\\Carga\\')
        .replace(/\//g, '\\');
    }

    return cleanedFilePath;
  }
}
