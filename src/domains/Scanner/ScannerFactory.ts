// NOTE: ScannerType is imported from the types barrel (not @/shared/index.js) on
// purpose — the full shared barrel re-exports configs/env.js, which runs loadEnv()
// at module load and process.exit(1)s on invalid config. The types barrel is side-effect free.
import { ScannerType } from '@/shared/types/index.js';
import type { IScanner } from '@/shared/index.js';
import { NoopScanner } from './NoopScanner.js';
import { ClamAvScanner } from './ClamAvScanner.js';
import { FakeScanner } from './FakeScanner.js';

export interface ClamAvConfig {
  host?: string;
  port?: number;
}

type ScannerCreator = (config: ClamAvConfig) => IScanner;

const SCANNER_CREATORS: Record<ScannerType, ScannerCreator> = {
  [ScannerType.Noop]: () => new NoopScanner(),
  [ScannerType.ClamAv]: (config) => new ClamAvScanner(config.host ?? 'localhost', config.port ?? 3310),
  [ScannerType.Fake]: () => new FakeScanner(),
};

export class ScannerFactory {
  static create(type: ScannerType, config: ClamAvConfig = {}): IScanner {
    const creator = SCANNER_CREATORS[type];

    if (!creator) {
      throw new Error(`Unknown scanner type: ${String(type)}`);
    }

    return creator(config);
  }
}
