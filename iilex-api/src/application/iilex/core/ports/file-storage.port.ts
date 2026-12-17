export interface FileStoragePort {
  exists(filePath: string): Promise<boolean>;
  copyToTemp(
    sourcePath: string,
    options?: { prefix?: string },
  ): Promise<string>;
  stat(filePath: string): Promise<{ size: number }>;
  createReadStream(filePath: string): NodeJS.ReadableStream;
  deleteQuietly(filePath: string): Promise<void>;
}
