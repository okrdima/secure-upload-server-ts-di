# File Scanning

Every uploaded file passes through an `IScanner` before it is stored. Scanning is
**fail closed**: if the scanner cannot decide (connection error, timeout, protocol
error), the upload is rejected — a file is never stored unscanned.

## File size limit

`MAX_UPLOAD_BYTES` is enforced **once**, by the upload middleware (multer
`limits.fileSize` in `src/shared/middleware/upload.ts`), before any file reaches a
scanner or storage. This is a single choke point every upload passes through, so a
new scanner implementation can never forget the check. When the limit is exceeded
the request is aborted and the partial upload is discarded. Scanners do not
re-check size; per-scanner limits would be redundant defense-in-depth only.

## Scanners

| Scanner    | Purpose                                              |
| ---------- | ---------------------------------------------------- |
| `clamav`   | Real AV via the ClamAV INSTREAM TCP protocol (clamd) |
| `noop`     | Development fallback — always reports clean          |
| `fake`     | Test double — threat controlled by a constructor flag|

- `ClamAvScanner` streams the file to clamd with `nINSTREAM` chunks and a
  zero-length terminator, then reads `stream`/`END`/`error` replies. Any non-clean
  result throws `ThreatDetectedError`; any infrastructure error also throws
  (fail closed). Constructor: `(host, port, timeoutMs = 30_000)`.
- `CompositeScanner` runs several scanners in sequence and stops at the first
  detection (useful when stacking e.g. ClamAV + custom checks).

## Configuration

Environment variables (see `src/shared/configs/env.ts`):

| Variable      | Default     | Description                          |
| ------------- | ----------- | ------------------------------------ |
| `SCANNER`     | `noop`      | `clamav` or `noop`                   |
| `CLAMAV_HOST` | `localhost` | clamd host                           |
| `CLAMAV_PORT` | `3310`      | clamd TCP port (INSTREAM listener)   |

In production, `SCANNER` **must** be `clamav` — the env schema rejects `noop`
outside development/test so an unscanned upload can never ship.

## Docker Compose

The compose stack includes a `clamav` service (`clamav/clamav:stable`) with a
persistent `clamav-db` volume. The `app` service is wired with:

```yaml
SCANNER: clamav
CLAMAV_HOST: clamav
CLAMAV_PORT: '3310'
```

Note: the first start is slow while clamd downloads the virus signatures into
the `clamav-db` volume; wait for the signatures before testing uploads.

## Testing a detection

Upload the EICAR test file (safe, canonical AV test string) from
<https://www.eicar.org/download-anti-malware-testfile/> and expect a
`ThreatDetectedError` (upload rejected) — the API responds with
`422 { "error": "ThreatDetected" }`. With `SCANNER=noop` the same file is
accepted — that is the dev fallback, not a bug.