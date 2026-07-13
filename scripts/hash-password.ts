// Generates a bcrypt hash for ADMIN_PASSWORD_HASH in .env.
// Usage: npx tsx scripts/hash-password.ts "your-chosen-password"
import bcrypt from "bcryptjs";

const password = process.argv[2];
if (!password) {
  console.error('Usage: npx tsx scripts/hash-password.ts "your-chosen-password"');
  process.exit(1);
}

bcrypt.hash(password, 10).then((hash) => {
  console.log("\nAdd this to your .env as ADMIN_PASSWORD_HASH:\n");
  console.log(hash);
  console.log();
});
