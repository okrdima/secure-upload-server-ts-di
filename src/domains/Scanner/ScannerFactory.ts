import type { IScanner } from '@/shared/index.js';
import { NoopScanner } from './NoopScanner.js';
import { ClamAvScanner } from './ClamAvScanner.js';
import { FakeScanner } from './FakeScanner.js';

export type ScannerType = 'noop' | 'clamav' | 'fake';

export interface ClamAvConfig {
  host?: string;
  port?: number;
}

export class ScannerFactory {
  static create(type: ScannerType, config: ClamAvConfig = {}): IScanner {
    switch (type) {
      case 'noop':
        return new NoopScanner();
      case 'clamav':
        return new ClamAvScanner(config.host ?? 'localhost', config.port ?? 3310);
      case 'fake':
        return new FakeScanner();
      default: {
        const exhaustive: never = type;
        throw new Error(`Unknown scanner type: ${String(exhaustive)}`);
      }
    }
  }
}