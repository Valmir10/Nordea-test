import { XMLParser } from "fast-xml-parser";
import { SparPersonInfo, SparResult } from "./spar.types";

const parser = new XMLParser({
  ignoreAttributes: true,
  removeNSPrefix: true,
  isArray: (name) => name === "PersonsokningPost",
});

/**
 * Extracts the PersonsokningPost array from a parsed SOAP envelope.
 */
function extractPosts(parsed: Record<string, unknown>): unknown[] {
  try {
    const envelope = parsed["Envelope"] as Record<string, unknown>;
    const body = envelope["Body"] as Record<string, unknown>;
    const svar = body["SPARPersonsokningSvar"] as Record<string, unknown>;
    const sokningSvar = svar["PersonsokningSvar"] as Record<string, unknown>;
    const posts = sokningSvar["PersonsokningPost"];
    if (!posts) return [];
    return Array.isArray(posts) ? posts : [posts];
  } catch {
    return [];
  }
}

function getString(obj: any, key: string): string {
  const value = obj?.[key];
  return typeof value === "string" ? value.trim() : "";
}

function mapPost(post: any, personnummer: string): SparPersonInfo {
  const detaljer = post["Persondetaljer"] ?? {};
  const namn = detaljer["Namn"] ?? {};
  const avregistrering = detaljer["Avregistrering"];
  const folkbokforing = post["Folkbokforing"] ?? {};
  const adressWrapper = folkbokforing["Folkbokforingsadress"] ?? {};
  const svAdress = adressWrapper["SvenskAdress"] ?? {};

  const deceased =
    getString(avregistrering, "OrsakTillAvregistrering") === "AV" ||
    getString(detaljer, "Avliden") === "true";

  const street =
    getString(svAdress, "Utdelningsadress2") ||
    getString(svAdress, "Utdelningsadress1");

  return {
    personnummer,
    firstName: getString(namn, "Fornamn"),
    lastName: getString(namn, "Efternamn"),
    dateOfBirth: getString(detaljer, "Fodelsetid"),
    deceased,
    protected: getString(post, "Sekretessmarkering") === "JA",
    address: {
      careOf: getString(svAdress, "CareOf") || undefined,
      street: street || undefined,
      postalCode: getString(svAdress, "PostNr") || undefined,
      city: getString(svAdress, "Postort") || undefined,
    },
  };
}

/**
 * Returns false  when no person record exists in the response.
 */
export function parseSparResponse(
  xml: string,
  personnummer: string,
): SparResult {
  const parsed = parser.parse(xml) as Record<string, unknown>;
  const posts = extractPosts(parsed);

  if (posts.length === 0) {
    return { found: false };
  }

  return { found: true, person: mapPost(posts[0], personnummer) };
}
