import { ValidationResult } from "../types/person.types";

const FORMATS = {
  TEN_WITH_SEP: /^(\d{6})[-+](\d{4})$/,
  TEN_WITHOUT_SEP: /^(\d{10})$/,
  TWELVE: /^(\d{12})$/,
};

function resolveYear(yy: number, separator: string): number {
  const currentYY = new Date().getFullYear() % 100;
  const baseYear = yy > currentYY ? 1900 + yy : 2000 + yy;
  return separator === "+" ? baseYear - 100 : baseYear;
}

function normalize(input: string): string | null {
  const trimmed = input.trim();

  const twelveMatch = trimmed.match(FORMATS.TWELVE);
  if (twelveMatch) {
    return trimmed;
  }

  const tenSepMatch = trimmed.match(FORMATS.TEN_WITH_SEP);
  if (tenSepMatch) {
    const [, datePart, serial] = tenSepMatch;
    const separator = trimmed[6];
    const yy = parseInt(datePart.slice(0, 2), 10);
    const yyyy = resolveYear(yy, separator);
    return `${yyyy}${datePart.slice(2)}${serial}`;
  }

  const tenNoSepMatch = trimmed.match(FORMATS.TEN_WITHOUT_SEP);
  if (tenNoSepMatch) {
    const yy = parseInt(trimmed.slice(0, 2), 10);
    const yyyy = resolveYear(yy, "-");
    return `${yyyy}${trimmed.slice(2)}`;
  }

  return null;
}

function validateLuhn(twelveDigits: string): boolean {
  const digits = twelveDigits.slice(2).split("").map(Number);
  const weights = [2, 1, 2, 1, 2, 1, 2, 1, 2, 1];

  const sum = digits.reduce((acc, digit, i) => {
    const product = digit * weights[i];
    return acc + (product > 9 ? product - 9 : product);
  }, 0);

  return sum % 10 === 0;
}

export function validatePersonnummer(input: string): ValidationResult {
  const normalized = normalize(input);

  if (!normalized) {
    return {
      valid: false,
      normalizedPnr: null,
      error: "Invalid format. Accepted: YYMMDD-XXXX, YYMMDDXXXX, YYYYMMDDXXXX",
    };
  }

  if (!validateLuhn(normalized)) {
    return {
      valid: false,
      normalizedPnr: null,
      error: "Invalid checksum",
    };
  }

  return {
    valid: true,
    normalizedPnr: normalized,
  };
}
