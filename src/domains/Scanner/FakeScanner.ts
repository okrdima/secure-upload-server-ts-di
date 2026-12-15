import type { IScanner, IssuesDetected } from '@/shared/index.js';

export class FakeScanner implements IScanner {
  constructor(private readonly threatDetected: boolean = false) {}

  async scan(filePath: string): Promise<IssuesDetected> {
    return this.threatDetected;
  }
}
