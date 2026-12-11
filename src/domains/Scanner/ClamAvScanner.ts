import { createReadStream } from 'node:fs';
import { createConnection } from 'node:net';
import { once } from 'node:events';
import { buffer } from 'node:stream/consumers';
import type { IScanner, IssuesDetected } from '@/shared/index.js';

async function* frames(filePath: string): AsyncGenerator<Buffer> {
  yield Buffer.from('zINSTREAM\0');
  for await (const chunk of createReadStream(filePath)) {
    const size = Buffer.alloc(4);
    size.writeUInt32BE(chunk.length);
    yield size;
    yield chunk as Buffer;
  }
  yield Buffer.alloc(4); // a zero-length chunk marks the end of the file
}

export class ClamAvScanner implements IScanner {
  constructor(
    private readonly host: string,
    private readonly port: number,
    private readonly timeoutMs = 30_000,
  ) {}

  async scan(filePath: string): Promise<IssuesDetected> {
    const reply = await this.send(filePath);

    if (reply.endsWith('OK')) return false;
    if (reply.endsWith('FOUND')) {
      console.warn(`ClamAV: ${reply}`);
      return true;
    }
    throw new Error(`ClamAV scan failed: ${reply}`); // ERROR replies and anything unexpected
  }

  private async send(filePath: string): Promise<string> {
    const socket = createConnection({ host: this.host, port: this.port });
    socket.setTimeout(this.timeoutMs, () => socket.destroy(new Error('ClamAV timeout')));

    try {
      await once(socket, 'connect');
      const reply = buffer(socket).then((b) => b.toString('utf8').replace(/\0.*$/s, ''));
      for await (const frame of frames(filePath)) {
        socket.write(frame);
      }
      return (await reply).trim();
    } finally {
      socket.destroy();
    }
  }
}