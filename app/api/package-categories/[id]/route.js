import { NextResponse } from "next/server"
import { getStore } from "@/lib/store"
import { getAdminFromCookies } from "@/lib/auth"

// PUT /api/package-categories/{id} -> Edit kategori paket
export async function PUT(request, { params }) {
  const admin = await getAdminFromCookies()
  if (!admin) return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })

  const { id } = await params
  const body = await request.json().catch(() => ({}))
  const list = getStore().packageCategories
  const item = list.find((c) => c.id === id)
  if (!item) return NextResponse.json({ message: "Kategori tidak ditemukan." }, { status: 404 })

  if (typeof body.name === "string") {
    const name = body.name.trim()
    if (!name) return NextResponse.json({ message: "Nama kategori wajib diisi." }, { status: 400 })
    item.name = name
  }
  if (typeof body.description === "string") item.description = body.description.trim()

  return NextResponse.json({ data: item })
}

// DELETE /api/package-categories/{id} -> Hapus kategori paket
export async function DELETE(request, { params }) {
  const admin = await getAdminFromCookies()
  if (!admin) return NextResponse.json({ message: "Tidak terautentikasi." }, { status: 401 })

  const { id } = await params
  const store = getStore()
  const idx = store.packageCategories.findIndex((c) => c.id === id)
  if (idx === -1) return NextResponse.json({ message: "Kategori tidak ditemukan." }, { status: 404 })

  store.packageCategories.splice(idx, 1)
  return NextResponse.json({ success: true })
}
