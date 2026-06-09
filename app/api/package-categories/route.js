import { NextResponse } from "next/server"
import { getStore, genId } from "@/lib/store"
import { getAdminFromCookies } from "@/lib/auth"

// GET /api/package-categories -> List kategori paket
export async function GET() {
  const admin = await getAdminFromCookies()
  if (!admin) return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })
  return NextResponse.json({ data: getStore().packageCategories })
}

// POST /api/package-categories -> Tambah kategori paket
export async function POST(request) {
  const admin = await getAdminFromCookies()
  if (!admin) return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const name = (body.name || "").trim()
  if (!name) return NextResponse.json({ message: "Nama kategori wajib diisi." }, { status: 400 })

  const item = {
    id: genId("pc"),
    name,
    description: (body.description || "").trim(),
    createdAt: new Date().toISOString().slice(0, 10),
  }
  getStore().packageCategories.unshift(item)
  return NextResponse.json({ data: item }, { status: 201 })
}
