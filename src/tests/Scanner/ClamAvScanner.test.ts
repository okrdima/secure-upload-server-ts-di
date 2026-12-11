import { describe, it, expect, afterEach } from 'vitest';
import { createServer, type Server, type Socket } from 'node:net';
import { AddressInfo } from 'node:net';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ClamAvScanner } from '@/domains/Scanner/index.js';

/**
 * Minimal fake clamd server speaking the INSTREAM protocol.
 * Replies with whatever `responder` produces after receiving the full
 * zero-length-terminated stream.
 */
function startFakeClamd(
  responder: (data: Buffer) => string,
): Promise<{ server: Server; port: number }> {
  return new Promise((resolve) => {
    const server = createServer((socket: Socket) => {
      const chunks: Buffer[] = [];
      socket.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
        const data = Buffer.concat(chunks);
        // End of INSTREAM is signalled by a zero-length chunk.
        if (data.length >= 4 && data.readUInt32BE(data.length - 4) === 0) {
          socket.end(responder(data));
        }
      });
      socket.on('error', () => {});
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address() as AddressInfo;
      resolve({ server, port });
    });
  });
}

describe('ClamAvScanner', () => {
  let server: Server | undefined;
  let tempDir: string | undefined;

  afterEach(async () => {
    if (server) {
      await new Promise<void>((done) => server!.close(() => done()));
      server = undefined;
    }
    if (tempDir) {
      await rm(tempDir, { recursive: true, force: true });
      tempDir = undefined;
    }
  });

  async function sampleFile(): Promise<string> {
    tempDir = await mkdtemp(join(tmpdir(), 'clamav-test-'));
    const file = join(tempDir, 'sample.txt');
    await writeFile(file, 'hello world');
    return file;
  }

  async function scanWithReply(reply: string) {
    const started = startFakeClamd(() => reply);
    const fake = await started;
    server = fake.server;
    return new ClamAvScanner('127.0.0.1', fake.port).scan(await sampleFile());
  }

  it('returns false when clamd replies "stream: OK"', async () => {
    expect(await scanWithReply('stream: OK\0')).toBe(false);
  });

  it('returns true when clamd reports a FOUND signature', async () => {
    expect(await scanWithReply('stream: Eicar-Signature FOUND\0')).toBe(true);
  });

  it('fails closed on an unexpected reply', async () => {
    await expect(scanWithReply('garbage\0')).rejects.toThrow();
  });

  it('fails closed when the connection is refused', async () => {
    // Bind then immediately close so nothing is listening on the port.
    const probe = await startFakeClamd(() => 'stream: OK\0');
    await new Promise<void>((done) => probe.server.close(() => done()));
    await expect(
      new ClamAvScanner('127.0.0.1', probe.port).scan(await sampleFile()),
    ).rejects.toThrow();
  });
});