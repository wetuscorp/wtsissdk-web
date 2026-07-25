import { createHash, createPublicKey } from "node:crypto";
import { readFile } from "node:fs/promises";

const expected = "MCowBQYDK2VwAyEAIohLiu8A9lRHsKxWoDnPemlwc+O5lFMxnZNx5oPNuOY=";
const expectedFingerprint = "SHA256:c_dZ_7kxZ_zrwwzdif7yziZCREvj6PTilcqkacX-ac4";
const source = await readFile(
  new URL("../src/experiences/experience-trust.ts", import.meta.url),
  "utf8",
);
const encoded = source.match(/EXPERIENCE_ROOT_PUBLIC_KEY\s*=\s*\n?\s*"([^"]+)"/)?.[1];
if (encoded !== expected) {
  throw new Error("Committed Web Experiences root does not match production.");
}
const der = Buffer.from(encoded, "base64");
if (der.toString("base64") !== encoded) {
  throw new Error("Committed Web Experiences root is not canonical base64.");
}
const key = createPublicKey({ key: der, format: "der", type: "spki" });
if (key.asymmetricKeyType !== "ed25519") {
  throw new Error("Committed Web Experiences root must be an Ed25519 SPKI DER public key.");
}
const fingerprint = `SHA256:${createHash("sha256").update(der).digest("base64url")}`;
if (fingerprint !== expectedFingerprint) {
  throw new Error(`Unexpected Web Experiences root fingerprint: ${fingerprint}`);
}
const ciRoot = process.env.WTS_EXPERIENCE_ROOT_PUBLIC_KEY?.trim();
if (ciRoot && ciRoot !== encoded) {
  throw new Error("WTS_EXPERIENCE_ROOT_PUBLIC_KEY does not match the committed Web root.");
}
console.log(`Verified committed Experiences root ${fingerprint}.`);
