import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { TOKEN_COOKIE } from "@/lib/auth"

// POST /api/auth/admin/logout -> Logout admin
export async function POST() {
  const cookieStore = await cookies()
  cookieStore.delete(TOKEN_COOKIE)
  return NextResponse.json({ message: "Logout berhasil." })
}
