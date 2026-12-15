export class ThreatDetectedError extends Error {
  constructor(message: string = 'A threat was detected in the uploaded file') {
    super(message);
    this.name = 'ThreatDetectedError';
  }
}
