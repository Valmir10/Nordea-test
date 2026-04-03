export interface ValidationResult {
  valid: boolean;
  normalizedPnr: string | null;
  error?: string;
}
