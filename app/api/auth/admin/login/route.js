import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { TOKEN_COOKIE } from "@/lib/auth"

// POST /api/auth/admin/login
// Forward credentials ke backend, simpan token di httpOnly cookie
export async function POST(request) {
  const body = await request.json().catch(() => ({}))
  const { email, password } = body

  if (!email || !password) {
    return NextResponse.json(
      { message: "Email dan password wajib diisi." },
      { status: 400 },
    )
  }

  // ── 1. Forward ke backend ────────────────────────────────────────────────────
  let backendRes
  try {
    backendRes = await fetch(
  `${process.env.BACKEND_URL}/api/auth/admin/login`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "ngrok-skip-browser-warning": "true",
    },
    body: JSON.stringify({ email, password }),
  },
)

 } catch (err) {
  console.error("LOGIN ERROR:", err)

  return NextResponse.json(
    {
      message: "Tidak dapat terhubung ke server.",
      error: String(err),
    },
    { status: 502 },
  )
}

  const data = await backendRes.json().catch(() => ({}))

  // ── 2. Teruskan error dari backend ───────────────────────────────────────────
  if (!backendRes.ok) {
    return NextResponse.json(
      { message: data.message || "Email atau password salah." },
      { status: backendRes.status },
    )
  }

  // ── 3. Ambil token — sesuaikan key jika backend pakai nama lain ──────────────
  const token = data.token || data.access_token
  if (!token) {
    return NextResponse.json(
      { message: "Token tidak ditemukan di response backend." },
      { status: 502 },
    )
  }

  // ── 4. Set httpOnly cookie ───────────────────────────────────────────────────
  const cookieStore = await cookies()
  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  })

  return NextResponse.json({
    message: data.message || "Login berhasil.",
    admin: data.admin || data.user || null,
    token,
  })
}
