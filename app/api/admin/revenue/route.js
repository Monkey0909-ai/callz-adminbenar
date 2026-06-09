import { NextResponse } from "next/server"
import { getStore } from "@/lib/store"
import { getAdminFromCookies } from "@/lib/auth"

// GET /api/admin/revenue -> Data omzet untuk dashboard
export async function GET() {
  const admin = await getAdminFromCookies()
  if (!admin) return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })
  return NextResponse.json({ data: getStore().revenue })
}
