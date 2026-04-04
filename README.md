# SPAR Personnummer Lookup

A proxy API server that validates Swedish personal identity numbers (personnummer) and retrieves person information from SPAR (Statens Personadressregister) in JSON format.

## Tech Stack

- **TypeScript** with strict mode
- **Express 5** — HTTP server
- **Node.js https** — SOAP/mTLS client for SPAR
- **fast-xml-parser** — XML to JSON transformation
- **Jest + ts-jest** — Unit testing
- **GitHub Actions** — CI pipeline

## Project Structure

```
src/
  core/                          # Domain logic (no external dependencies)
    services/validation.service.ts   # Personnummer normalization + Luhn checksum
    types/person.types.ts            # Validation types
  infrastructure/                # External integrations
    config/env.ts                    # Environment variable loader
    spar/
      spar.client.ts                 # SOAP client with mTLS
      spar.parser.ts                 # SPAR XML response → JSON
      spar.types.ts                  # Person domain types
  api/                           # HTTP layer
    controllers/person.controller.ts
    routes/person.routes.ts
  app.ts                         # Express entry point
tests/
  validation.test.ts             # 18 unit tests for personnummer validation
```

## Getting Started

### Prerequisites

- Node.js 20+ (LTS recommended)
- SPAR client certificates (`bolag-a.crt` and `bolag-a.key`)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

The default values in `.env.example` point to SPAR's test environment and should work as-is.

### 3. Add certificates

Place your SPAR client certificates in the `certs/` directory:

```bash
cp /path/to/bolag-a.crt certs/
cp /path/to/bolag-a.key certs/
```

These files are gitignored and will never be committed.

### 4. Start the server

```bash
npm run dev
```

The server starts on `http://localhost:3000`.

## Testing Guide

### Run unit tests

```bash
npm test
```

This runs 18 tests covering personnummer validation: all three accepted formats, century resolution, the Luhn checksum algorithm, and invalid inputs. No certificates needed.

### Test the API manually

With the server running, you can test all the different scenarios:

**Valid personnummer — all three formats return the same result:**

```bash
# 12 digits
curl http://localhost:3000/api/person/195704133106

# 10 digits with separator
curl http://localhost:3000/api/person/570413-3106

# 10 digits without separator
curl http://localhost:3000/api/person/5704133106
```

Expected response (200 OK):

```json
{
  "personnummer": "195704133106",
  "firstName": "Christina Birgitta Ulrika",
  "lastName": "Efternamn3542",
  "dateOfBirth": "1957-04-13",
  "deceased": false,
  "protected": false,
  "address": {
    "street": "Gatan142 8",
    "postalCode": "11146",
    "city": "STOCKHOLM"
  }
}
```

**Invalid format:**

```bash
curl http://localhost:3000/api/person/abc123
```

Response (400):

```json
{
  "error": "Invalid format. Accepted: YYMMDD-XXXX, YYMMDDXXXX, YYYYMMDDXXXX"
}
```

**Invalid checksum:**

```bash
curl http://localhost:3000/api/person/811228-9875
```

Response (400):

```json
{
  "error": "Invalid checksum"
}
```

**Person not found in SPAR:**

Response (404):

```json
{
  "error": "Person not found in SPAR"
}
```

### Health check

```bash
curl http://localhost:3000/health
```

## Accepted Personnummer Formats

| Format | Example | Description |
|---|---|---|
| `YYMMDD-XXXX` | `570413-3106` | 10 digits with hyphen separator |
| `YYMMDDXXXX` | `5704133106` | 10 digits without separator |
| `YYYYMMDDXXXX` | `195704133106` | 12 digits |

The `+` separator is also supported for persons aged 100+ (e.g., `811228+9874`).

All formats are normalized to 12 digits internally before querying SPAR.
