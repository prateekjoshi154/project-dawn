import {
  createAdminPasswordHash,
  verifyAdminPasswordHash,
} from "../lib/admin/password.ts";

const password = process.argv[2];

if (!password || password.length < 12) {
  console.error("Usage: npm run admin:hash-password -- \"a password of at least 12 characters\"");
  process.exitCode = 1;
} else {
  const encoded = await createAdminPasswordHash(password);
  if (!(await verifyAdminPasswordHash(password, encoded))) {
    throw new Error("Generated admin password hash failed its verification check.");
  }
  console.log(encoded);
}
