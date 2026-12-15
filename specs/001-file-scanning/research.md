# Research: File Scanning

## Error Handling Strategy

- **Decision**: Use a dedicated `ThreatDetectedError` class.
- **Rationale**: As suggested, a detected threat is a client-side issue (mal-formed/malicious data), not a system failure. Mapping this to `422 Unprocessable Entity` provides better API semantics than a `500 Internal Server Error`.
- **Alternatives considered**: Using a generic `Error` which results in a `500`.

## Scanner Composition

- **Decision**: Implement a `ScannerRegistry` (or `ScannerProvider`) that returns a list of active `IScanner` instances.
- **Rationale**: This supports the requirement that "Multiple scans can run for one upload" and "Which scans are active must be configurable". The configuration will move from a single enum to a list of active scanner keys.
- **Alternatives considered**: Passing an array of scanners directly into the `UploadRequest` (less flexible for configuration).

## Implementation Details

- **ClamAV Protocol**: Confirmed `INSTREAM` protocol over TCP. The provided implementation uses `node:net` and `node:fs` successfully.
- **Max Upload Size**: Existing `MAX_UPLOAD_BYTES` in the system will serve as the upper bound to prevent ClamAV stream errors.
