# Feature Specification: File Scanning

**Feature Branch**: `001-file-scanning`

**Created**: 2026-11-20

**Status**: Draft

**Input**: User description: "Add file scanning to the upload flow. Before an uploaded file is stored, it must pass a scan. If the scan fails, the upload is rejected with a clear error and nothing is written to storage.

Scans to support: [e.g. allowed file types by content, not only by extension; maximum size; malware scan]. Each scan reports either "clean" or "rejected" with a reason. Multiple scans can run for one upload, and the upload is accepted only if all of them pass. Which scans are active must be configurable without code changes.

Out of scope: authentication, UI, storing scan history. First, an observation: SynergySecurityScanner and ThreatProtectScanner are names of imaginary commercial products, so there’s no real API to implement. I wouldn’t invent integrations for them. Here is what I’d do instead, with one real scanner:

Class	Role
ClamAvScanner	real, uses ClamAV, a free open-source antivirus that runs in Docker
NoopScanner	for development: logs and returns false (what your Synergy stub does now)
FakeScanner	for tests: you set whether it reports a threat

You can keep the two vendor names as stand-ins if you prefer, but only one of them needs real code. The second one would show the same pattern: an adapter that translates a vendor’s API into IScanner. Also, ThreatProtectScanner is missing the export keyword in your snippet, so the composition root can’t import it.

One rule for scanners: fail closed

scan returns false for “clean”. That that means an error must throw and never return false. If ClamAV is down and the scanner quietly said “clean”, every upload would pass unscanned. A thrown error becomes a 500 in your controller, which is the safe outcome.

ClamAvScanner

ClamAV’s daemon (clamd) speaks a simple TCP protocol called INSTREAM, so no package is needed. You send the command, then the file in chunks (each chunk has a 4-byte big-endian length in front), then a zero-length chunk. The reply is stream: OK or stream: <name> FOUND.

ts
import { createReadStream } from 'node:fs';
import { once } from 'node:events';
import { createConnection } from 'node:net';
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

    const reply = buffer(socket).then((b) => b.toString().replace(/\0/g, '').trim());
    reply.catch(() => {}); // the error is rethrown by `await reply` below

    try {
      await once(socket, 'connect');
      for await (const part of frames(filePath)) {
        if (!socket.write(part)) await once(socket, 'drain'); // respect backpressure
      }
      return await reply; // clamd replies, then closes the connection
    } finally {
      socket.destroy();
    }
  }
}

I haven’t run this against a real clamd, so test it first with the steps below.

NoopScanner (development fallback)
ts
export class NoopScanner implements IScanner {
  scan(filePath: string): Promise<IssuesDetected> {
    console.log('NoopScanner: skipping scan of', filePath);
    return Promise.resolve(false);
  }
}
Docker Compose
yaml
  clamav:
    image: clamav/clamav:stable
    ports:
      - "3310:3310"
    volumes:
      - clamav-db:/var/lib/clamav

Add clamav-db: under volumes:, and CLAMAV_HOST: clamav and CLAMAV_PORT: "3310" to the app environment. Things to know:

The first start takes a minute or two, because it downloads the virus signature database (it needs internet). The volume keeps it for later starts. Until it’s ready, uploads fail with a connection error, which is the fail-closed behavior working.
It needs a lot of RAM, around 1 to 2 GB, so check the memory limit in Docker Desktop settings. I believe the image is published for Apple Silicon as well, but check with docker pull clamav/clamav:stable.
clamd refuses streams above its StreamMaxLength (the default is about 25 MB, as far as I know). Keep your MAX_UPLOAD_BYTES at or below it. A refused stream comes back as an ERROR reply, which your scanner turns into an exception.
Choosing the scanner from config

Add to the env schema:

ts
SCANNER: z.enum(['clamav', 'noop']).default('noop'),
CLAMAV_HOST: z.string().default('localhost'),
CLAMAV_PORT: z.coerce.number().default(3310),

Then a factory, the same pattern as the others:

ts
export class ScannerFactory {
  constructor(private readonly env: Env = appEnv) {}

  create(): IScanner {
    return this.env.SCANNER === 'clamav'
      ? new ClamAvScanner(this.env.CLAV_HOST, this.env.CLAV_PORT)
      : new NoopScanner();
  }
}

For production, I’d make clamav the default or even required when NODE_ENV=production, through a check in the schema’s superRefine, so a deployment can’t accidentally run with the no-op scanner.

Test it
Start ClamAV with docker compose --env-file .env.development up -d clamav, and wait until docker compose --env-file .env.development logs clamav says it’s ready.
Set SCANNER=clamav in .env.development, recreate the app, and upload a normal file. It should pass.
Download eicar.com.txt from eicar.org. It’s the standard harmless test file that every antivirus flags as a virus. Upload it, and your scanner should return true and the controller should respond with an error. macOS security software may block or delete the file when you download it, so if you can’t get it, test with the fake scanner instead.
Stop ClamAV (docker compose ... stop clamav) and upload again. You should get a 500 and nothing in storage.
Unit tests, and what the controller returns
A FakeScanner with a flag (new FakeScanner(true)) lets the UploadRequest test check that a threat stops the pipeline.
For ClamAvScanner itself, a good exercise is a tiny fake TCP server built with node:net that replies stream: OK\0 or stream: Eicar FOUND\0, so the protocol code is tested without Docker.
At the moment a detected threat throws a plain Error, which the controller reports as 500. A threat is the client’s fault, so a dedicated ThreatDetectedError mapped to 422 would be more accurate, and your frontend could show a proper message. It’s a small change when you get to it."


## User Scenarios & Testing *(mandatory)*

### User Story 1 - Successful Scan (Priority: P1)

An uploaded file passes through the configured scanner and is successfully stored.

**Why this priority**: This is the happy path required for the feature to be useful.

**Independent Test**: Can be tested by uploading a known clean file and verifying it is stored.

**Acceptance Scenarios**:

1. **Given** a configured scanner and a clean file, **When** the file is uploaded, **Then** the scanner reports it as clean and the file is stored.

---

### User Story 2 - Detected Threat (Priority: P1)

An uploaded file is identified as a threat and the upload is rejected.

**Why this priority**: This is the core security purpose of the feature.

**Independent Test**: Can be tested by uploading a known malicious file (e.g., Eicar) and verifying the upload fails.

**Acceptance Scenarios**:

1. **Given** a configured scanner, **When** a malicious file is uploaded, **Then** the scanner reports a threat and the upload is rejected with an error.

---

### User Story 3 - Scanner Failure (Priority: P2)

If the scanner service is unavailable, the system fails securely.

**Why this priority**: Implements the "fail-closed" requirement to ensure security even during system failures.

**Independent Test**: Can be tested by stopping the scanner service and attempting an upload.

**Acceptance Scenarios**:

1. **Given** the scanner service is down, **When** a file is uploaded, **Then** the system throws an error and no file is stored.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST execute all active scans before any file is written to permanent storage.
- **FR-002**: System MUST reject uploads if any active scan reports a threat.
- **FR-003**: System MUST throw an error if a scanner fails to connect or returns an unexpected response (fail-closed).
- **FR-004**: System MUST allow configuration of active scanners and their connection parameters via environment variables.
- **FR-005**: System MUST support multiple active scans per upload request.

### Key Entities *(include if feature involves data)*

- **IScanner**: Interface defining the `scan` method.
- **IssuesDetected**: Type representing the result of a scan (e.g., boolean or specific threat info).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All uploads are scanned before storage completion.
- **SC-002**: Detected threats result in an upload rejection and no permanent storage change.
- **SC-003**: Scanner failures result in a system error and no permanent storage change.

## Assumptions

- Scanners are provided as implementations of the `IScanner` interface.
- The primary production scanner will be ClamAV via a TCP protocol.
- Security failures (like a down scanner) are treated as system errors to prevent unscanned uploads.

## Confirmed Decisions (Edge Cases)

The following edge cases were reviewed with the stakeholder and confirmed:

1. **Scan failure / threat detected**: the partially uploaded file is deleted, nothing
   is written to permanent storage, and the upload is rejected with a clear error.
2. **Scanner unreachable**: the system fails closed — the upload is rejected and no
   file is stored (per FR-003). A scanner that cannot decide never lets a file through.
3. **Maximum file size**: enforced once at the upload boundary by the upload
   middleware, not per-scanner. This is a single choke point every upload passes
   through, so a new scanner implementation cannot forget the check. Per-scanner
   size checks would be redundant defense-in-depth only.
4. **Error contract for detected threats**: a dedicated threat error (not a generic
   server error) maps to HTTP `422` with the response body
   `{ data: null, error: 'ThreatDetected', message: 'The uploaded file was rejected by the virus scanner' }`.
