import { XMLParser } from 'fast-xml-parser';
import { SparPersonInfo, SparResult } from './spar.types';

const parser = new XMLParser({
  ignoreAttributes: true,
  removeNSPrefix: true,
  isArray: (name) =>
    name === 'PersonsokningSvarspost' ||
    name === 'Folkbokforing' ||
    name === 'Folkbokforingsadress',
});

/**
 * Extracts PersonsokningSvarspost entries from a parsed SOAP envelope.
 * SPAR structure: Envelope > Body > SPARPersonsokningSvar > PersonsokningSvarspost[]
 */
function extractPosts(parsed: Record<string, unknown>): unknown[] {
  try {
    const envelope = parsed['Envelope'] as Record<string, unknown>;
    const body = envelope['Body'] as Record<string, unknown>;
    const svar = body['SPARPersonsokningSvar'] as Record<string, unknown>;
    const posts = svar['PersonsokningSvarspost'];
    if (!posts) return [];
    return Array.isArray(posts) ? posts : [posts];
  } catch {
    return [];
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getString(obj: any, key: string): string {
  const value = obj?.[key];
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return String(value);
  return '';
}

/**
 * Gets the first element from a field that may be an object or array.
 * SPAR can return multiple Folkbokforing entries (historical); we want the first (most recent).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function first(value: any): any {
  return Array.isArray(value) ? value[0] : value;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapPost(post: any, personnummer: string): SparPersonInfo {
  // Namn sits directly on the post, not nested under Persondetaljer
  const namn = post['Namn'] ?? {};
  const detaljer = post['Persondetaljer'] ?? {};
  const avregistrering = post['Avregistrering'];

  // Folkbokforing and address are siblings at the post level
  const folkbokforingsadress = first(post['Folkbokforingsadress']) ?? {};
  const svAdress = first(folkbokforingsadress['SvenskAdress']) ?? {};

  const deceased =
    getString(avregistrering, 'AvregistreringsorsakKod') === 'AV' ||
    getString(detaljer, 'Avliden') === 'true';

  const street =
    getString(svAdress, 'Utdelningsadress2') ||
    getString(svAdress, 'Utdelningsadress1');

  return {
    personnummer,
    firstName: getString(namn, 'Fornamn'),
    lastName: getString(namn, 'Efternamn'),
    dateOfBirth: getString(detaljer, 'Fodelsedatum'),
    deceased,
    protected: getString(post, 'Sekretessmarkering') === 'JA',
    address: {
      careOf: getString(svAdress, 'CareOf') || undefined,
      street: street || undefined,
      postalCode: getString(svAdress, 'PostNr') || undefined,
      city: getString(svAdress, 'Postort') || undefined,
    },
  };
}

/**
 * Parses a raw SPAR SOAP XML response into a SparResult.
 * Returns { found: false } when no person record exists in the response.
 */
export function parseSparResponse(xml: string, personnummer: string): SparResult {
  const parsed = parser.parse(xml) as Record<string, unknown>;
  const posts = extractPosts(parsed);

  if (posts.length === 0) {
    return { found: false };
  }

  return { found: true, person: mapPost(posts[0], personnummer) };
}
