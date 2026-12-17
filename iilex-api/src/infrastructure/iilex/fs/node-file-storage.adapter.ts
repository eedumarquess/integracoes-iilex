import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { FileStoragePort } from '../../../application/iilex/core/ports/file-storage.port';

@Injectable()
export class NodeFileStorageAdapter implements FileStoragePort {
  private readonly tempDir = path.join(os.tmpdir(), 'tmp_iilex_docs');

  async exists(filePath: string): Promise<boolean> {
    try {
      await fs.promises.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  async copyToTemp(
    sourcePath: string,
    options?: { prefix?: string },
  ): Promise<string> {
    await fs.promises.mkdir(this.tempDir, { recursive: true });

    const tempFileName = `${options?.prefix ?? 'tmp_'}${Date.now()}_${path.basename(sourcePath)}`;
    const tempFilePath = path.join(this.tempDir, tempFileName);

    await fs.promises.copyFile(sourcePath, tempFilePath);
    return tempFilePath;
  }

  async stat(filePath: string): Promise<{ size: number }> {
    return fs.promises.stat(filePath);
  }

  createReadStream(filePath: string): NodeJS.ReadableStream {
    return fs.createReadStream(filePath);
  }

  async deleteQuietly(filePath: string): Promise<void> {
    try {
      const exists = await this.exists(filePath);
      if (exists) {
        await fs.promises.unlink(filePath);
      }
    } catch {
      // ignore cleanup errors
    }
  }
}
