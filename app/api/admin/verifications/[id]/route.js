import { NextResponse } from "next/server"
import { getStore } from "@/lib/store"
import { getAdminFromCookies } from "@/lib/auth"

// GET /api/admin/verifications/{id} -> Detail satu pengajuan verifikasi
export async function GET(request, { params }) {
  const admin = await getAdminFromCookies()
  if (!admin) return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })

  const { id } = await params
  const item = getStore().verifications.find((v) => v.id === id)
  if (!item) return NextResponse.json({ message: "Pengajuan tidak ditemukan." }, { status: 404 })

  return NextResponse.json({ data: item })
}
