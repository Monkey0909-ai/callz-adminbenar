"use client"

import { useState } from "react"
import useSWR, { mutate } from "swr"
import {
  ShieldCheck, Search, X, Check, XCircle, Clock, Mail, Phone, FileText, Image,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { API } from "@/api"
import { NgrokImage } from "@/components/NgrokImage"

const NGROK_BASE = "https://generous-awake-serval.ngrok-free.app/api"


// ── Helper: konversi URL storage ke proxy endpoint ─────────────────────────────
function toProxyUrl(raw) {
  if (!raw) return null

  if (raw.startsWith("http")) {
    const match = raw.match(/\/storage\/(.+)/)
    return match ? `${NGROK_BASE}/file/${match[1]}` : raw
  }

  return `${NGROK_BASE}/file/${raw.replace(/^\//, "")}`
}

const fetcher = (url) =>
  fetch(url, {
    credentials: "include",
    headers: { "ngrok-skip-browser-warning": "true" },
  }).then((r) => r.json())

const STATUS_TABS = [
  { value: "all",      label: "Semua"     },
  { value: "PENDING",  label: "Menunggu"  },
  { value: "APPROVED", label: "Disetujui" },
  { value: "REJECTED", label: "Ditolak"   },
]

function StatusBadge({ status }) {
  const map = {
    PENDING:  { label: "Menunggu",  cls: "bg-secondary text-primary",          Icon: Clock   },
    APPROVED: { label: "Disetujui", cls: "bg-primary/10 text-primary",         Icon: Check   },
    REJECTED: { label: "Ditolak",   cls: "bg-destructive/10 text-destructive", Icon: XCircle },
  }
  const { label, cls, Icon } = map[status] || map.PENDING
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium", cls)}>
      <Icon className="size-3.5" />
      {label}
    </span>
  )
}

export default function VerifikasiPage() {
  const [tab, setTab]           = useState("all")
  const [query, setQuery]       = useState("")
  const [selected, setSelected] = useState(null)

  const key = `${API.adminVerifications}${tab !== "all" ? `?status=${tab}` : ""}`
  const { data, isLoading } = useSWR(key, fetcher)

  const list = (data?.data || []).filter((v) => {
    const name  = v.mitra?.name || v.mitra?.first_name || ""
    const email = v.mitra?.email || ""
    return `${name} ${email}`.toLowerCase().includes(query.toLowerCase())
  })

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Verifikasi Mitra</h1>
        <p className="mt-1 text-sm text-muted-foreground">Tinjau dan kelola pengajuan verifikasi calon mitra</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition",
                tab === t.value
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama / email mitra..."
            className="w-full rounded-lg border border-input bg-card py-2 pl-9 pr-3 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Memuat data...</div>
        ) : list.length === 0 ? (
          <div className="flex flex-col items-center gap-2 p-10 text-center">
            <ShieldCheck className="size-8 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Tidak ada pengajuan.</p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {list.map((v) => {
              const nama = v.mitra?.name || `${v.mitra?.first_name || ""} ${v.mitra?.last_name || ""}`.trim() || "—"
              return (
                <li key={v.id}>
                  <button
                    onClick={() => setSelected(v)}
                    className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-secondary/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{nama}</p>
                      <p className="truncate text-sm text-muted-foreground">{v.mitra?.email || "—"}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Diajukan {v.created_at
                          ? new Date(v.created_at).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
                          : "—"}
                      </p>
                    </div>
                    <StatusBadge status={v.status} />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {selected && (
        <DetailModal
          item={selected}
          onClose={() => setSelected(null)}
          onUpdated={() => { mutate(key); setSelected(null) }}
        />
      )}
    </div>
  )
}

function DetailModal({ item, onClose, onUpdated }) {
  const [note, setNote]       = useState(item.rejection_note || "")
  const [loading, setLoading] = useState(null)
  const [error, setError]     = useState("")

  const nama  = item.mitra?.name || `${item.mitra?.first_name || ""} ${item.mitra?.last_name || ""}`.trim() || "—"
  const email = item.mitra?.email || "—"
  const phone = item.mitra?.phone || item.mitra?.no_hp || "—"

  // Konversi URL foto lewat proxy endpoint
  const ktpUrl = toProxyUrl(item.foto_ktp)
  const simUrl = toProxyUrl(item.foto_sim)

  async function updateStatus(status) {
    if (status === "REJECTED" && !note.trim()) {
      setError("Beri catatan alasan penolakan.")
      return
    }
    if (!item.id) {
      setError("ID verifikasi tidak valid, coba refresh halaman.")
      return
    }

    setError("")
    setLoading(status)
    try {
      const body = { status }
      if (note.trim()) body.rejection_note = note.trim()

      const res = await fetch(API.adminUpdateStatus(item.id), {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d.message || "Gagal memperbarui status.")
        return
      }
      onUpdated()
    } catch {
      setError("Terjadi kesalahan jaringan.")
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 sm:items-center sm:p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-border bg-card sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-border p-5">
          <h2 className="text-lg font-semibold text-foreground">Detail Pengajuan</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground" aria-label="Tutup">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold text-foreground">{nama}</p>
              <p className="text-sm text-muted-foreground">{email}</p>
            </div>
            <StatusBadge status={item.status} />
          </div>

          <dl className="flex flex-col gap-3 rounded-xl bg-secondary/50 p-4 text-sm">
            <Row icon={Mail}     label="Email"         value={email} />
            <Row icon={Phone}    label="Telepon"       value={phone} />
            <Row icon={FileText} label="ID Verifikasi" value={`#${item.id ?? "—"}`} />
            <Row icon={Clock}    label="Diajukan"      value={item.created_at ? new Date(item.created_at).toLocaleString("id-ID") : "—"} />
          </dl>

          {/* Dokumen — pakai NgrokImage agar header ngrok ter-bypass otomatis */}
          <div>
            <p className="mb-2 text-sm font-medium text-foreground">Dokumen</p>
            <div className="flex gap-3">
              {ktpUrl ? (
                <div className="flex-1">
                  <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Foto KTP</p>
                  <a href={ktpUrl} target="_blank" rel="noopener noreferrer">
                    <NgrokImage
                      src={ktpUrl}
                      alt="Foto KTP"
                      className="h-24 w-full rounded-xl border border-border object-cover transition hover:opacity-80"
                    />
                  </a>
                </div>
              ) : null}
              {simUrl ? (
                <div className="flex-1">
                  <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Foto SIM</p>
                  <a href={simUrl} target="_blank" rel="noopener noreferrer">
                    <NgrokImage
                      src={simUrl}
                      alt="Foto SIM"
                      className="h-24 w-full rounded-xl border border-border object-cover transition hover:opacity-80"
                    />
                  </a>
                </div>
              ) : null}
              {!ktpUrl && !simUrl && (
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-border p-4 text-sm text-muted-foreground">
                  <Image className="size-4" />
                  Dokumen belum tersedia
                </div>
              )}
            </div>
          </div>

          {item.status === "REJECTED" && item.rejection_note && (
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              <p className="mb-0.5 font-semibold">Catatan Penolakan:</p>
              <p className="opacity-90">{item.rejection_note}</p>
            </div>
          )}

          <div>
            <label htmlFor="note" className="mb-2 block text-sm font-medium text-foreground">
              Catatan {item.status === "PENDING" ? "(wajib jika menolak)" : ""}
            </label>
            <textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              disabled={item.status !== "PENDING"}
              placeholder="Tambahkan catatan peninjauan..."
              className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30 disabled:opacity-70"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>
          )}

          {item.status === "PENDING" ? (
            <div className="flex gap-3">
              <button
                onClick={() => updateStatus("REJECTED")}
                disabled={loading !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 py-2.5 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
              >
                <XCircle className="size-4" />
                {loading === "REJECTED" ? "Memproses..." : "Tolak"}
              </button>
              <button
                onClick={() => updateStatus("APPROVED")}
                disabled={loading !== null}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
              >
                <Check className="size-4" />
                {loading === "APPROVED" ? "Memproses..." : "Setujui"}
              </button>
            </div>
          ) : (
            <p className="rounded-lg bg-secondary/50 px-3 py-2 text-sm text-muted-foreground">
              Pengajuan ini sudah ditinjau pada{" "}
              {item.updated_at ? new Date(item.updated_at).toLocaleString("id-ID") : "—"}.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-1 justify-between gap-3">
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="text-right font-medium text-foreground">{value}</dd>
      </div>
    </div>
  )
}