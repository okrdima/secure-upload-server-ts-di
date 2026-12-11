import type { IScanner, IssuesDetected } from '@/shared/index.js';

export class NoopScanner implements IScanner {
  async scan(filePath: string): Promise<IssuesDetected> {
    return false;
  }
}
