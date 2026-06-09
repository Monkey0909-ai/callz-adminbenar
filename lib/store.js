// Data store in-memory (mock). Di produksi, ganti dengan database asli.
// Memakai globalThis agar data tetap ada antar request saat dev (hot reload).

function seed() {
  return {
    packageCategories: [
      { id: "pc1", name: "Paket Basic", description: "Layanan dasar untuk mitra baru", createdAt: "2025-01-10" },
      { id: "pc2", name: "Paket Pro", description: "Fitur lengkap untuk mitra berkembang", createdAt: "2025-02-14" },
      { id: "pc3", name: "Paket Enterprise", description: "Skala besar dengan dukungan prioritas", createdAt: "2025-03-02" },
    ],
    jobCategories: [
      { id: "jc1", name: "Kebersihan", description: "Layanan kebersihan rumah & kantor", createdAt: "2025-01-12" },
      { id: "jc2", name: "Perbaikan AC", description: "Servis dan instalasi AC", createdAt: "2025-01-20" },
      { id: "jc3", name: "Tukang Ledeng", description: "Perbaikan pipa dan saluran air", createdAt: "2025-02-05" },
      { id: "jc4", name: "Listrik", description: "Instalasi & perbaikan kelistrikan", createdAt: "2025-02-22" },
    ],
    verifications: [
      {
        id: "vf1",
        partnerName: "Budi Santoso",
        businessName: "Budi Jaya Service",
        email: "budi@example.com",
        phone: "0812-3456-7890",
        jobCategory: "Perbaikan AC",
        idNumber: "3201xxxxxxxx0001",
        address: "Jl. Melati No. 12, Bandung",
        documents: ["KTP", "Sertifikat Keahlian"],
        status: "pending",
        submittedAt: "2025-06-01",
        note: "",
      },
      {
        id: "vf2",
        partnerName: "Siti Aminah",
        businessName: "Bersih Kilat",
        email: "siti@example.com",
        phone: "0813-2222-1111",
        jobCategory: "Kebersihan",
        idNumber: "3273xxxxxxxx0042",
        address: "Jl. Anggrek No. 8, Jakarta",
        documents: ["KTP", "Foto Usaha"],
        status: "pending",
        submittedAt: "2025-06-03",
        note: "",
      },
      {
        id: "vf3",
        partnerName: "Andi Wijaya",
        businessName: "Andi Elektrik",
        email: "andi@example.com",
        phone: "0857-9999-3333",
        jobCategory: "Listrik",
        idNumber: "3578xxxxxxxx0123",
        address: "Jl. Mawar No. 5, Surabaya",
        documents: ["KTP", "Sertifikat Keahlian", "Foto Usaha"],
        status: "approved",
        submittedAt: "2025-05-20",
        note: "Dokumen lengkap dan valid.",
      },
      {
        id: "vf4",
        partnerName: "Rina Lestari",
        businessName: "Rina Plumbing",
        email: "rina@example.com",
        phone: "0856-7777-8888",
        jobCategory: "Tukang Ledeng",
        idNumber: "3674xxxxxxxx0099",
        address: "Jl. Kenanga No. 21, Depok",
        documents: ["KTP"],
        status: "rejected",
        submittedAt: "2025-05-18",
        note: "Dokumen sertifikat keahlian belum diunggah.",
      },
    ],
    // Data omzet bulanan (mock)
    revenue: {
      monthly: [
        { month: "Jan", total: 42000000, transactions: 320 },
        { month: "Feb", total: 51000000, transactions: 410 },
        { month: "Mar", total: 48500000, transactions: 388 },
        { month: "Apr", total: 63000000, transactions: 502 },
        { month: "Mei", total: 71500000, transactions: 564 },
        { month: "Jun", total: 68000000, transactions: 531 },
      ],
    },
  }
}

const store = globalThis.__ADMIN_STORE__ || (globalThis.__ADMIN_STORE__ = seed())

export function getStore() {
  return store
}

export function genId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`
}
