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
- **Unknowns**:
  - [NEEDS CLARIFICATION: Error handling strategy for detected threats (e.g., specific error class for 422 vs generic Error for 500)]
  - [NEEDS CLARIFICATION: Composition pattern for multiple scanners (e.g., a registry or a list passed to the service)]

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
- [ ] Research/Decide on `ThreatDetectedError` and HTTP status mapping.
- [ ] Research/Decide on scanner composition pattern.

### Phase 1: Design
- [ ] Create `data-model.md`.
- [ ] Create `IScanner` interface in `contracts/`.
- [ ] Create `quickstart.md`.
