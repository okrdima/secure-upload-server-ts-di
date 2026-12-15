import type { IScanner, IssuesDetected } from '@/shared/index.js';

export class CompositeScanner implements IScanner {
  constructor(private readonly scanners: IScanner[]) {}

  async scan(filePath: string): Promise<IssuesDetected> {
    for (const scanner of this.scanners) {
      const isThreat = await scanner.scan(filePath);
      if (isThreat) {
        return true;
      }
    }
    return false;
  }
}
