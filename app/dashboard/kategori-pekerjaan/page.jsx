"use client"

import { Briefcase } from "lucide-react"
import CategoryManager from "../../components/CategoryManager"

export default function KategoriPekerjaanPage() {
  return (
    <CategoryManager
      title="Kategori Pekerjaan"
      description="Kelola daftar kategori pekerjaan / layanan mitra"
      endpoint="/job-categories"
      icon={Briefcase}
    />
  )
}
