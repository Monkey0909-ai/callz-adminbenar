import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { TOKEN_COOKIE, createToken, findAdminByCredentials } from "@/lib/auth"

// In-memory admin list (shared via module-level variable)
// Karena auth.js pakai array const, kita duplikasi logikanya di sini
// dan tambahkan admin baru ke store.js agar persisten selama server jalan.
import { getStore } from "@/lib/store"

// POST /api/auth/admin/register -> Daftar admin baru
export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  const { email, password } = body

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email dan password wajib diisi." },
      { status: 400 },
    )
  }

  const store = getStore()

  // Inisialisasi array admins di store jika belum ada
  if (!store.admins) {
    store.admins = [
      {
        id: "1",
        name: "Super Admin",
        email: "admin@mitra.id",
        password: "admin123",
        role: "super_admin",
      },
    ]
  }

  // Cek apakah email sudah terdaftar
  const existing = store.admins.find((a) => a.email === email)
  if (existing) {
    return NextResponse.json(
      { message: "Email sudah terdaftar." },
      { status: 409 },
    )
  }

  // Tambah admin baru
  const newAdmin = {
    id: String(Date.now()),
    name: email.split("@")[0],
    email,
    password,
    role: "admin",
  }
  store.admins.push(newAdmin)

  // Auto login setelah register
  const token = await createToken(newAdmin)
  const cookieStore = await cookies()
  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  })

  const { password: _pw, ...safeAdmin } = newAdmin
  return NextResponse.json(
    { message: "Registrasi berhasil.", admin: safeAdmin },
    { status: 201 },
  )
}
