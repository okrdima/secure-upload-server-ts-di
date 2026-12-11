# Implementation Plan: File Scanning

## Technical Context

- **Core Interface**: `ISc scanner` (will define as `IScanner`)
- **Implementations**:
  - `ClamAvScanner`: Uses ClamAV via TCP `INSTREAM` protocol.
  - `NoopScanner`: Development fallback.
  - `FakeScanner`: Test double.
- **Configuration**:
  - `SCANNER`: `clamav` | `noop`
  - `CLAMAV_HOST`: string
  - `CLAMAV_PORT`: number
- **Constraints**:
  - Fail-closed: Scanner errors must throw exceptions.
  - File size: Subject to `MAX_UPLOAD_BYTES`.
- **Resolved (confirmed by stakeholder)**:
  - Error handling: a dedicated `ThreatDetectedError` class; the upload controller maps
    it to `422 Unprocessable Entity`. Any other scanner error (unreachable, timeout,
    protocol error) fails closed and surfaces as a server error — never a stored file.
  - Scanner composition: a `CompositeScanner` runs an ordered list of scanners and stops
    at the first detection; the active set is built in the composition root from a
    scanner-type registry (`SCANNER_CREATORS`), configurable via environment variables.
  - File size: enforced once by the upload middleware (`MAX_UPLOAD_BYTES`), not
    per-scanner — a single choke point every upload passes through.

## Constitution Check

- **Scope**: Matches. Small capability added.
- **Architecture & DI**: Adheres to constructor injection and interface-based design.
- **Configuration**: Uses environment variables as required.
- **Code Quality**: TypeScript strict mode and no `any` will be followed.
- **Testing**: Plan includes creating fakes for unit testing.

## Phase 0: Research (Decision-ready)

1. **Error Handling**: Implement `ThreatDetectedError` to allow the controller to return a `422 Unprocessable Entity` instead of a `500 Internal Server Error`.
2. **Scanner Composition**: Define the strategy for executing multiple active scans (e.g., via a `CompositeScanner` that iterates through a collection of configured scanners).

## Phase 1: Design

### Data Model
- Define `IScanner` interface.
- Define `IssuesDetected` type.
- Define error types (e.g., `ThreatDetectedError`).
- Define `CompositeScanner` to manage multiple sub-scanners.

### Contracts
- `IScanner` interface.

### Quickstart
- How to run ClamAV in Docker.
- How to configure and test the scanner.

## Tasks

### Phase 0: Research
- [X] Research/Decide on `ThreatDetectedError` and HTTP status mapping. (→ dedicated class, 422; see spec.md "Confirmed Decisions")
- [X] Research/Decide on scanner composition pattern. (→ `CompositeScanner` + `SCANNER_CREATORS` registry)

### Phase 1: Design
- [X] Create `data-model.md`.
- [X] Create `IScanner` interface in `contracts/`.
- [X] Create `quickstart.md`.
