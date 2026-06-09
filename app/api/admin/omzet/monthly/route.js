import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { TOKEN_COOKIE } from "@/lib/auth"

export async function GET(request) {
  const cookieStore = await cookies()
  const token = cookieStore.get(TOKEN_COOKIE)?.value

  if (!token) {
    return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const query = searchParams.toString()

  const backendRes = await fetch(
    `${process.env.BACKEND_URL}/api/admin/omzet/monthly${query ? `?${query}` : ""}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    }
  ).catch(() => null)

  if (!backendRes) {
    return NextResponse.json({ message: "Tidak dapat terhubung ke server." }, { status: 502 })
  }

  const data = await backendRes.json().catch(() => ({}))
  return NextResponse.json(data, { status: backendRes.status })
}