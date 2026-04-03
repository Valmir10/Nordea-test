import https from "https";
import fs from "fs";
import { env } from "../config/env";

const SOAP_ACTION =
  "http://skatteverket.se/spar/personsok/2023.1/PersonsokService/Personsok";

function buildSoapEnvelope(pnr: string): string {
  return `<soap:Envelope
    xmlns:fraga="http://statenspersonadressregister.se/schema/personsok/2023.1/personsokningfraga"
    xmlns:idinfo="http://statenspersonadressregister.se/schema/komponent/metadata/identifieringsinformationWs-1.1"
    xmlns:person="http://statenspersonadressregister.se/schema/komponent/person/person-1.3"
    xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"
    xmlns:sok="http://statenspersonadressregister.se/schema/komponent/sok/personsokningsokparametrar-1.2">
    <soap:Header/>
    <soap:Body>
      <fraga:SPARPersonsokningFraga>
        <idinfo:Identifieringsinformation>
          <idinfo:KundNrLeveransMottagare>${env.SPAR_CUSTOMER_NR}</idinfo:KundNrLeveransMottagare>
          <idinfo:KundNrSlutkund>${env.SPAR_CUSTOMER_NR}</idinfo:KundNrSlutkund>
          <idinfo:UppdragId>${env.SPAR_ASSIGNMENT_ID}</idinfo:UppdragId>
          <idinfo:SlutAnvandarId>${env.SPAR_END_USER_ID}</idinfo:SlutAnvandarId>
        </idinfo:Identifieringsinformation>
        <sok:PersonsokningFraga>
          <person:IdNummer>${pnr}</person:IdNummer>
        </sok:PersonsokningFraga>
      </fraga:SPARPersonsokningFraga>
    </soap:Body>
  </soap:Envelope>`;
}

function createMtlsAgent(): https.Agent {
  return new https.Agent({
    cert: fs.readFileSync(env.SPAR_CERT_PATH),
    key: fs.readFileSync(env.SPAR_KEY_PATH),
  });
}

/**
 * Sends a SOAP request to SPAR
 */
export function querySpar(pnr: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const body = buildSoapEnvelope(pnr);
    const url = new URL(env.SPAR_URL);

    const options: https.RequestOptions = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname,
      method: "POST",
      agent: createMtlsAgent(),
      headers: {
        "Content-Type": "text/xml; charset=utf-8",
        SOAPAction: SOAP_ACTION,
        "Content-Length": Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (chunk: Buffer) => chunks.push(chunk));
      res.on("end", () => resolve(Buffer.concat(chunks).toString("utf-8")));
    });

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}
