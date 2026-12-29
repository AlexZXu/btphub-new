const DEV_SECRET = "dev-secret-change-me";

/** Signing key for every token. Runs in middleware too, so keep it free of Node imports. */
export function jwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret === DEV_SECRET)) {
    throw new Error("JWT_SECRET must be set to a private value in production.");
  }
  return new TextEncoder().encode(secret || DEV_SECRET);
}
