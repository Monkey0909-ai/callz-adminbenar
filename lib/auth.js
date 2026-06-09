// ── Constants ──────────────────────────────────────────────────────────────────
export const TOKEN_COOKIE = "admin_token"

/**
 * Cari admin berdasarkan ID
 */
export function findAdminById(admins, id) {
  return admins.find((a) => a.id === id) ?? null
}

/**
 * Buat JWT token
 */
export async function createToken(admin) {
  const { SignJWT } = await import("jose")

  const secret = new TextEncoder().encode(
    process.env.JWT_SECRET || "secret-key"
  )

  return await new SignJWT({
    id: admin.id,
    email: admin.email,
    role: admin.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret)
}

/**
 * Cari admin berdasarkan email & password
 */
export function findAdminByCredentials(admins, email, password) {
  return admins.find(
    (a) => a.email === email && a.password === password
  ) ?? null
}

/**
 * Verify token
 */
export async function verifyToken(token) {
  const { jwtVerify } = await import("jose")

  const secret = new TextEncoder().encode(
    process.env.JWT_SECRET || "secret-key"
  )

  try {
    const { payload } = await jwtVerify(token, secret)
    return payload
  } catch {
    return null
  }
}

/**
 * Dummy sementara supaya build tidak error
 */
export function getAdminFromCookies() {
  return null
}