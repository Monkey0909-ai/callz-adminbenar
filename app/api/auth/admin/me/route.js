import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { TOKEN_COOKIE } from "@/lib/auth"

// GET /api/auth/admin/me -> Data admin yang sedang login
export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get(TOKEN_COOKIE)?.value

  if (!token) {
    return NextResponse.json(
      { message: "Tidak terautentikasi." },
      { status: 401 },
    )
  }

  // Forward token ke backend untuk validasi
  let backendRes
  try {
    backendRes = await fetch(
      `${process.env.BACKEND_URL}/api/auth/admin/me`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      },
    )
  } catch {
    return NextResponse.json(
      { message: "Tidak dapat terhubung ke server." },
      { status: 502 },
    )
  }

  const data = await backendRes.json().catch(() => ({}))

  if (!backendRes.ok) {
    return NextResponse.json(
      { message: data.message || "Sesi tidak valid." },
      { status: backendRes.status },
    )
  }

  return NextResponse.json({
    admin: data.admin || data.user || data || null,
  })
}