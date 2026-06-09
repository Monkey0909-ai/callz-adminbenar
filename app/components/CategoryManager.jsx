"use client"

import { useState } from "react"
import useSWR, { mutate } from "swr"
import { Plus, Pencil, Trash2, X, Check, AlertCircle, Tag, DollarSign } from "lucide-react"
import { cn } from "@/lib/utils"

const API_BASE = "https://generous-awake-serval.ngrok-free.app/api"

function getAdminToken() {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem("admin_user") || localStorage.getItem("user")
    if (raw) {
      const p = JSON.parse(raw)
      if (p.token || p.access_token) return p.token || p.access_token
    }
  } catch (e) {}
  return localStorage.getItem("admin_token") || localStorage.getItem("token") || null
}

function authHeaders(extra = {}) {
  const token = getAdminToken()
  return {
    "Content-Type": "application/json",
    "ngrok-skip-browser-warning": "true",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

const fetcher = (url) =>
  fetch(`${API_BASE}${url}`, { headers: authHeaders() }).then((r) => r.json())

function formatRupiah(n) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n ?? 0)
}

// ── Form modal untuk Tambah / Edit ─────────────────────────────────────────────
function CategoryFormModal({ endpoint, item, onClose, onSaved }) {
  const isEdit = !!item
  const [name, setName] = useState(item?.name || "")
  const [price, setPrice] = useState(item?.additional_price ?? 0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e) {
    e.preventDefault()
    setError("")

    const trimmed = name.trim()
    if (!trimmed) { setError("Nama kategori wajib diisi."); return }
    if (isNaN(Number(price)) || Number(price) < 0) {
      setError("Harga tambahan harus angka ≥ 0.")
      return
    }

    setLoading(true)
    try {
      // POST /endpoint        → buat baru
      // POST /endpoint        → update (backend pakai updateOrCreate, cukup POST)
      const url = isEdit
        ? `${API_BASE}${endpoint}/${item.id}`
        : `${API_BASE}${endpoint}`
      const method = isEdit ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify({ name: trimmed, additional_price: Number(price) }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.message || Object.values(data?.errors || {}).flat().join(", ") || "Gagal menyimpan.")
        return
      }
      onSaved()
    } catch {
      setError("Kesalahan jaringan. Coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-2xl border border-border bg-card sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="text-base font-semibold text-foreground">
            {isEdit ? "Edit Kategori" : "Tambah Kategori Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Tutup"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5">
          {/* Nama */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
              <Tag className="size-3.5 text-muted-foreground" />
              Nama Kategori
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="contoh: Ringan, Sedang, Dokumen..."
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
              autoFocus
            />
          </div>

          {/* Harga Tambahan */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-foreground">
              <DollarSign className="size-3.5 text-muted-foreground" />
              Harga Tambahan (Rp)
            </label>
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0"
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Preview: {formatRupiah(Number(price) || 0)}
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2.5 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              <Check className="size-4" />
              {loading ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Tambah Kategori"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Dialog konfirmasi hapus ─────────────────────────────────────────────────────
function DeleteConfirmModal({ item, endpoint, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleDelete() {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`${API_BASE}${endpoint}/${item.id}`, {
        method: "DELETE",
        headers: authHeaders(),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d?.message || "Gagal menghapus.")
        return
      }
      onDeleted()
    } catch {
      setError("Kesalahan jaringan.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-sm rounded-t-2xl border border-border bg-card sm:rounded-2xl">
        <div className="flex flex-col items-center gap-3 p-6 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <Trash2 className="size-5 text-destructive" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Hapus Kategori?</p>
            <p className="mt-1 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">"{item.name}"</span> akan dihapus permanen.
              Tindakan ini tidak bisa dibatalkan.
            </p>
          </div>
          {error && (
            <p className="w-full rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="mt-1 flex w-full gap-3">
            <button
              onClick={onClose}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-secondary"
            >
              Batal
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-destructive py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60"
            >
              <Trash2 className="size-4" />
              {loading ? "Menghapus..." : "Ya, Hapus"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main CategoryManager ────────────────────────────────────────────────────────
/**
 * Props:
 *   title       — judul halaman
 *   description — deskripsi singkat
 *   endpoint    — path API, e.g. "/job-categories" | "/package-categories"
 *   icon        — Lucide icon component
 */
export default function CategoryManager({ title, description, endpoint, icon: Icon }) {
  const [showForm, setShowForm]       = useState(false)
  const [editItem, setEditItem]       = useState(null)   // item yang sedang diedit
  const [deleteItem, setDeleteItem]   = useState(null)   // item yang akan dihapus
  const [search, setSearch]           = useState("")

  const { data, isLoading } = useSWR(endpoint, fetcher)

  // Response: { success: true, data: [...] } atau langsung array
  const rawList = Array.isArray(data) ? data : (data?.data || [])
  const list = rawList.filter((c) =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  )

  function handleSaved() {
    mutate(endpoint)
    setShowForm(false)
    setEditItem(null)
  }

  function handleDeleted() {
    mutate(endpoint)
    setDeleteItem(null)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground">
            {Icon && <Icon className="size-6 text-primary" />}
            {title}
          </h1>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <button
          onClick={() => { setEditItem(null); setShowForm(true) }}
          className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-95"
        >
          <Plus className="size-4" />
          Tambah
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-xs">
        <svg className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Cari ${title.toLowerCase()}...`}
          className="w-full rounded-lg border border-input bg-card py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
        />
      </div>

      {/* Tabel / list */}
      <div className="rounded-2xl border border-border bg-card">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Memuat data...</div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-10 text-center">
            {Icon && <Icon className="size-8 text-muted-foreground/50" />}
            <div>
              <p className="text-sm font-medium text-foreground">Belum ada kategori</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {search ? `Tidak ada hasil untuk "${search}"` : "Klik Tambah untuk membuat kategori pertama."}
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Header tabel */}
            <div className="grid grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-border px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Nama</span>
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Harga Tambahan</span>
              <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Aksi</span>
            </div>
            <ul className="divide-y divide-border">
              {list.map((item) => (
                <li
                  key={item.id}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-4 px-4 py-3.5 transition hover:bg-secondary/40"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      {Icon && <Icon className="size-3.5 text-primary" />}
                    </span>
                    <span className="truncate text-sm font-medium text-foreground">{item.name}</span>
                  </div>

                  <span className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-semibold",
                    item.additional_price > 0
                      ? "bg-primary/10 text-primary"
                      : "bg-secondary text-muted-foreground"
                  )}>
                    {item.additional_price > 0 ? `+ ${formatRupiah(item.additional_price)}` : "Gratis"}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => { setEditItem(item); setShowForm(true) }}
                      className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary"
                      title="Edit"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteItem(item)}
                      className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive"
                      title="Hapus"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            {/* Footer count */}
            <div className="border-t border-border px-4 py-3">
              <p className="text-xs text-muted-foreground">
                Menampilkan {list.length} dari {rawList.length} kategori
              </p>
            </div>
          </>
        )}
      </div>

      {/* Modal Tambah / Edit */}
      {showForm && (
        <CategoryFormModal
          endpoint={endpoint}
          item={editItem}
          onClose={() => { setShowForm(false); setEditItem(null) }}
          onSaved={handleSaved}
        />
      )}

      {/* Modal Konfirmasi Hapus */}
      {deleteItem && (
        <DeleteConfirmModal
          item={deleteItem}
          endpoint={endpoint}
          onClose={() => setDeleteItem(null)}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  )
}
