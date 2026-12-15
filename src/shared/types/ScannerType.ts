export const ScannerType = {
  Noop: 'noop',
  ClamAv: 'clamav',
  Fake: 'fake',
} as const;

export type ScannerType = (typeof ScannerType)[keyof typeof ScannerType];