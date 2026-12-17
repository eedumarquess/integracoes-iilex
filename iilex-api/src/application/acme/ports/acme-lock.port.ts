export interface AcmeLockPort {
  acquireLock(npu: string, timeoutMs: number): Promise<boolean>;
  releaseLock(npu: string): Promise<void>;
  isLocked(npu: string): Promise<boolean>;
}
