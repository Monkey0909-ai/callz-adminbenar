export async function getOmzetSummary(params = {}) {
  const url = new URL("/api/admin/omzet", window.location.origin)
  if (params.from) url.searchParams.set("from", params.from)
  if (params.to) url.searchParams.set("to", params.to)

  const res = await fetch(url.toString(), {
    method: "GET",
    credentials: "include", // ✅ kirim cookie otomatis
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new Error(error?.message ?? `HTTP ${res.status}: Gagal mengambil data omzet`)
  }

  return res.json()
}

export async function getOmzetMonthly(params = {}) {
  const url = new URL("/api/admin/omzet/monthly", window.location.origin)
  if (params.year) url.searchParams.set("year", String(params.year))

  const res = await fetch(url.toString(), {
    method: "GET",
    credentials: "include", // ✅ kirim cookie otomatis
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new Error(error?.message ?? `HTTP ${res.status}: Gagal mengambil data omzet bulanan`)
  }

  return res.json()
}

export async function omzetSummaryFetcher(keyOrTuple) {
  const params = Array.isArray(keyOrTuple) ? keyOrTuple[1] ?? {} : {}
  return getOmzetSummary(params)
}

export async function omzetMonthlyFetcher(keyOrTuple) {
  const params = Array.isArray(keyOrTuple) ? keyOrTuple[1] ?? {} : {}
  return getOmzetMonthly(params)
}