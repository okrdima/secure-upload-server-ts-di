# Data Model: File Scanning

## Entities

### IScanner
The core interface for all scanning capabilities.
- `scan(filePath: string): Promise<IssuesDetected>`: Executes the scan logic against a file.

### IssuesDetected
A type representing the outcome of a scan.
- `true`: A threat was detected.
- `false`: The file is clean.

## Error Types

### ThreatDetectedError
Thrown when a scanner identifies a malicious file.
- **Intent**: To be caught by the controller and returned as a `422 Unprocessable Entity` response.
