import dotenv from 'dotenv';
dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const env = {
  PORT: parseInt(process.env['PORT'] ?? '3000', 10),
  SPAR_URL: requireEnv('SPAR_URL'),
  SPAR_CERT_PATH: requireEnv('SPAR_CERT_PATH'),
  SPAR_KEY_PATH: requireEnv('SPAR_KEY_PATH'),
  SPAR_CUSTOMER_NR: requireEnv('SPAR_CUSTOMER_NR'),
  SPAR_ASSIGNMENT_ID: requireEnv('SPAR_ASSIGNMENT_ID'),
  SPAR_END_USER_ID: requireEnv('SPAR_END_USER_ID'),
} as const;
