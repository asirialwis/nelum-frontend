import { EncryptJWT, jwtDecrypt } from "jose";

/** Lives only in an encrypted, HttpOnly cookie. Browser code never sees a token. */
export type Session = {
  accessToken: string;
  refreshToken: string;
  /** Unix seconds */
  expiresAt: number;
};

const secure = process.env.APP_ORIGIN?.startsWith("http://localhost") !== true;

/** The __Host- prefix makes browsers insist on HTTPS and refuse copies set by subdomains. */
export const SESSION_COOKIE = secure ? "__Host-nelum" : "nelum";

/** Same as the refresh token's idle timeout in identity-service. */
const MAX_AGE_SECONDS = 30 * 60;

export const cookieOptions = {
  httpOnly: true,
  secure,
  sameSite: "strict",
  path: "/",
  maxAge: MAX_AGE_SECONDS,
} as const;

function key(): Uint8Array {
  const secret = Buffer.from(process.env.SESSION_SECRET ?? "", "base64");
  if (secret.length !== 32) {
    throw new Error("SESSION_SECRET must be 32 bytes, base64 encoded. Run scripts/bootstrap-dev.sh");
  }
  return new Uint8Array(secret);
}

export async function seal(session: Session): Promise<string> {
  return new EncryptJWT({ ...session })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .encrypt(key());
}

export async function unseal(cookie: string | undefined): Promise<Session | null> {
  if (!cookie) return null;
  const secret = key();
  try {
    const { payload } = await jwtDecrypt(cookie, secret, {
      keyManagementAlgorithms: ["dir"],
      contentEncryptionAlgorithms: ["A256GCM"],
    });
    return payload as unknown as Session;
  } catch {
    return null; // expired, tampered with, or sealed with an older secret
  }
}

type TokenResponse = { accessToken: string; refreshToken: string; expiresIn: number };

export function toSession(tokens: TokenResponse): Session {
  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresAt: Math.floor(Date.now() / 1000) + tokens.expiresIn,
  };
}
