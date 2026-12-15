import { describe, it, expect } from 'vitest';
import { FakeScanner } from '@/domains/Scanner/index.js';

describe('FakeScanner', () => {
  it('reports clean when constructed without threat flag', async () => {
    const scanner = new FakeScanner();
    expect(await scanner.scan('anything.txt')).toBe(false);
  });

  it('reports clean when threat flag is false', async () => {
    const scanner = new FakeScanner(false);
    expect(await scanner.scan('anything.txt')).toBe(false);
  });

  it('reports a threat when threat flag is true', async () => {
    const scanner = new FakeScanner(true);
    expect(await scanner.scan('eicar.com')).toBe(true);
  });
});