import { SignJWT, jwtVerify } from "jose";

// Lightweight signed-cookie session for the admin panel — deliberately not
// NextAuth/Clerk (the spec's suggested options) to avoid pulling in a heavy
// auth framework for a single-admin-role gate. Swap for NextAuth/Clerk if
// multi-user roles (EDITOR, per-user permissions) are needed later — the
// User/Role model already exists in prisma/schema.prisma for that.

const COOKIE_NAME = "dealscout_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 12; // 12 hours

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not set — required for admin auth. See .env.example.");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(email: string): Promise<string> {
  return new SignJWT({ email, role: "ADMIN" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<{ email: string; role: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return { email: payload.email as string, role: payload.role as string };
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = {
  name: COOKIE_NAME,
  maxAge: SESSION_DURATION_SECONDS,
};
