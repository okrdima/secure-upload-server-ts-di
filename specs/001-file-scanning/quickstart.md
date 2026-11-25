# Quickstart: File Scanning

## Prerequisites

1. **Docker**: Ensure Docker is installed and running.
2. **ClamAV**: The scanner relies on a ClamAV daemon running in a container.

## Setup

1. **Start ClamAV**:
   Run the following command from your project root (assuming a `docker-compose.yml` exists or using a standalone command):
   ```bash
   docker run -d --name clamav -p 3310:3310 clamav/clamav:stable
   ```
   *Note: The first start may take a few minutes to download virus signatures.*

2. **Configure Environment**:
   Set the following in your `.env.development` (or equivalent):
   ```env
   SCANNER=clamav
   CLAMAV_HOST=localhost
   CLAMAV_PORT=3310
   ```

## Validation

### 1. Test a Clean File
Upload a normal text file. The system should report a successful upload.

### 2. Test a Malicious File
Download the [Eicar test file](https://www.eicar.org/download-anti-malware-test-file/) (`eicar.com.txt`).
Upload this file. The scanner should detect the threat, and the server should respond with an error (ide�0: `422 Unprocessable Entity` if implemented).

### 3. Test Scanner Unavailability
Stop the ClamAV container:
```bash
docker stop clamav
```
Attempt an upload. The system should return a `500 Internal Server Error` (fail-closed behavior).
