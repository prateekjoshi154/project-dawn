const password = process.argv[2];

if (!password || password.length < 12) {
  console.error("Usage: npm run admin:hash-password -- \"a password of at least 12 characters\"");
  process.exitCode = 1;
} else {
  const iterations = 210_000;
  const salt = crypto.getRandomValues(new Uint8Array(18));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", hash: "SHA-256", salt, iterations },
      key,
      256,
    ),
  );
  const encode = (bytes: Uint8Array) =>
    Buffer.from(bytes).toString("base64url");
  console.log(`pbkdf2_sha256$${iterations}$${encode(salt)}$${encode(hash)}`);
}
