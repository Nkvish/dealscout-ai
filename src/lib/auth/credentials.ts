import bcrypt from "bcryptjs";

// Single bootstrap admin via env vars — enough for launch; move to the
// User table (already in prisma/schema.prisma, role: ADMIN) once multiple
// admins/editors are needed, and check against that instead of env vars.
export async function checkAdminCredentials(email: string, password: string): Promise<boolean> {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminEmail || !adminPasswordHash) {
    throw new Error("ADMIN_EMAIL / ADMIN_PASSWORD_HASH not set. See .env.example and scripts/hash-password.ts.");
  }

  if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) return false;
  return bcrypt.compare(password, adminPasswordHash);
}
