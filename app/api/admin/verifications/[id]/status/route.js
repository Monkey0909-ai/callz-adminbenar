import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { TOKEN_COOKIE } from "@/lib/auth"

export async function PUT(request, { params }) {
  // Await params dulu — wajib di Next.js 15
  const { id } = await params

  const cookieStore = await cookies()
  const token = cookieStore.get(TOKEN_COOKIE)?.value

  if (!token) {
    return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })
  }

  const body = await request.json().catch(() => ({}))

  const backendRes = await fetch(
    `${process.env.BACKEND_URL}/api/admin/verifications/${id}/status`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    }
  ).catch(() => null)

  if (!backendRes) {
    return NextResponse.json({ message: "Tidak dapat terhubung ke server." }, { status: 502 })
  }

  const data = await backendRes.json().catch(() => ({}))
  return NextResponse.json(data, { status: backendRes.status })
}