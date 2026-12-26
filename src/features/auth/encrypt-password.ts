import { EncryptJWT, importJWK, type JWK } from "jose";

/**
 * Encrypts the password for identity-service only, so the web server, gateway and their logs never hold
 * it. This adds to TLS and does not replace it: someone who can change this script can still read the
 * password, which is what the strict Content Security Policy is for.
 */
export async function encryptPassword(password: string, jwk: JWK): Promise<string> {
  return new EncryptJWT({ password })
    .setProtectedHeader({ alg: "ECDH-ES", enc: "A256GCM", kid: jwk.kid })
    .setIssuedAt()
    .encrypt(await importJWK(jwk, "ECDH-ES"));
}
