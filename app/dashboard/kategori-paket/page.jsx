"use client"

import { Package } from "lucide-react"
import CategoryManager from "../../components/CategoryManager"

export default function KategoriPaketPage() {
  return (
    <CategoryManager
      title="Kategori Paket"
      description="Kelola daftar kategori paket layanan mitra"
      endpoint="/package-categories"
      icon={Package}
    />
  )
}
