import { describe, it, expect } from 'vitest';
import { NoopScanner } from '@/domains/Scanner/index.js';
import type { IScanner } from '@/shared/index.js';

describe('NoopScanner', () => {
  it('implements IScanner', () => {
    const scanner: IScanner = new NoopScanner();
    expect(scanner).toBeDefined();
  });

  it('reports any file as clean', async () => {
    const scanner = new NoopScanner();
    expect(await scanner.scan('anything.txt')).toBe(false);
    expect(await scanner.scan('eicar.com')).toBe(false);
    expect(await scanner.scan('')).toBe(false);
  });
});