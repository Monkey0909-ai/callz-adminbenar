// ── Constants ──────────────────────────────────────────────────────────────────
export const TOKEN_COOKIE = "admin_token"

/**
 * Buat JWT token dari payload admin.
 * Membutuhkan package: npm install jose
 */
export function findAdminById(admins, id) {
  return admins.find((a) => a.id === id) ?? null
}
export async function createToken(admin) {
  const { SignJWT, createSecretKey } = await import("jose")
  const secret = createSecretKey(
    Buffer.from(process.env.JWT_SECRET || "", "utf-8"),
  )
  return new SignJWT({ id: admin.id, email: admin.email, role: admin.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret)
}

/**
 * Cari admin berdasarkan email & password dari store.
 */
export function findAdminByCredentials(admins, email, password) {
  return admins.find((a) => a.email === email && a.password === password) ?? null
}

export function getAdminFromCookies() {
  return null
}
/**
 * Verifikasi JWT token (opsional — gunakan jika perlu decode payload di middleware).
 * Membutuhkan package: npm install jose
 */
export async function verifyToken(token) {
  const { jwtVerify, createSecretKey } = await import("jose")
  const secret = createSecretKey(
    Buffer.from(process.env.JWT_SECRET || "", "utf-8"),
  )
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload
  } catch {
    return null
  }
}
