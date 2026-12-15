export type IssuesDetected = boolean;

export interface IScanner {
  /**
   * Scans the file at the given path.
   * Returns `false` if the file is clean, and `true` if a threat is detected.
   * @throws Error if the scan process itself fails (e.g., connection issues).
   */
  scan(filePath: string): Promise<IssuesDetected>;
}
