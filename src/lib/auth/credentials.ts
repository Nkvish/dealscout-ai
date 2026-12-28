import bcrypt from "bcryptjs";

function cleanEnvValue(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let val = raw.trim();
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    val = val.slice(1, -1).trim();
  }
  return val;
}

// Single bootstrap admin via env vars — enough for launch; move to the
// User table (already in prisma/schema.prisma, role: ADMIN) once multiple
// admins/editors are needed, and check against that instead of env vars.
export async function checkAdminCredentials(email: string, password: string): Promise<boolean> {
  const adminEmail = cleanEnvValue(process.env.ADMIN_EMAIL);
  const rawHash = cleanEnvValue(process.env.ADMIN_PASSWORD_HASH);
  // Accept both raw ($2b$...) and .env-escaped (\$2b\$...) bcrypt hashes cleanly
  const adminPasswordHash = rawHash ? rawHash.replace(/\\\$/g, "$") : undefined;

  if (!adminEmail || !adminPasswordHash) {
    throw new Error("ADMIN_EMAIL / ADMIN_PASSWORD_HASH not set. See .env.example and scripts/hash-password.ts.");
  }

  if (email.trim().toLowerCase() !== adminEmail.toLowerCase()) return false;
  return bcrypt.compare(password, adminPasswordHash);
}
