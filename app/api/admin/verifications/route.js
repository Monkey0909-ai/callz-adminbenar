import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import { TOKEN_COOKIE } from "@/lib/auth"

export async function GET(request) {
  // 1. Ambil token dari cookies
  const cookieStore = await cookies()
  const token = cookieStore.get(TOKEN_COOKIE)?.value

  // 2. Jika token tidak ada di Next.js
  if (!token) {
    return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })
  }

  // 3. Hit ke Laravel Backend (URL bersih tanpa query string)
  const backendRes = await fetch(
    `${process.env.BACKEND_URL}/api/admin/verifications`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json", // Wajib agar Laravel membalas JSON saat error
        "Authorization": `Bearer ${token}`,
      },
    }
  ).catch(() => null)

  // 4. Tangani jika Laravel down/mati
  if (!backendRes) {
    return NextResponse.json({ message: "Tidak dapat terhubung ke server." }, { status: 502 })
  }

  // 5. Teruskan data/error dari Laravel ke Frontend
  const data = await backendRes.json().catch(() => ({}))
  return NextResponse.json(data, { status: backendRes.status })
}