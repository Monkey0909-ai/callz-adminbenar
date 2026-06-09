"use client"

import useSWR from "swr"
import { omzetSummaryFetcher, omzetMonthlyFetcher } from "@/lib/omzetApi"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts"
import { TrendingUp, Wallet, Receipt, BadgePercent } from "lucide-react"


const MONTH_NAMES = [
  "", "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
]

function formatRupiah(n) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n)
}

function formatCompact(n) {
  return "Rp " + new Intl.NumberFormat("id-ID", { notation: "compact" }).format(n)
}

function StatCard({ icon: Icon, label, value, hint, iconColor }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <div
          className="flex size-9 items-center justify-center rounded-lg bg-secondary"
          style={{ color: iconColor }}
        >
          <Icon className="size-4.5" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function BreakdownRow({ label, value, total }) {
  const pct = total > 0 ? (value / total) * 100 : 0
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <div className="flex items-center gap-3">
        <div className="hidden sm:block w-28 h-1.5 rounded-full bg-secondary overflow-hidden">
          <div
            className="h-full rounded-full bg-primary"
            style={{ width: `${pct.toFixed(1)}%` }}
          />
        </div>
        <span className="text-sm font-medium text-foreground tabular-nums">
          {formatRupiah(value)}
        </span>
      </div>
    </div>
  )
}

export default function OmzetPage() {
  const { data: summaryData, isLoading: loadingSummary } = useSWR(
    "/admin/omzet",
    omzetSummaryFetcher
  )

  const { data: monthlyData, isLoading: loadingMonthly } = useSWR(
    "/admin/omzet/monthly",
    omzetMonthlyFetcher
  )

  const summary = summaryData?.data || {}
  const breakdown = summary.breakdown || {}

  const monthly = (monthlyData?.data || []).map((m) => ({
    bulan: MONTH_NAMES[m.bulan] ?? `Bln ${m.bulan}`,
    omzet: m.omzet,
    laba_bersih: m.laba_bersih,
    total_tasks: m.total_tasks,
  }))

  // Growth: last vs second-to-last month
  const lastMonth = monthly[monthly.length - 1]
  const prevMonth = monthly[monthly.length - 2]
  const growth =
    lastMonth && prevMonth && prevMonth.omzet > 0
      ? ((lastMonth.omzet - prevMonth.omzet) / prevMonth.omzet) * 100
      : null

  const isLoading = loadingSummary || loadingMonthly

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
          Dashboard Omzet
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pendapatan dan laba bersih platform mitra
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Wallet}
          label="Total Omzet"
          value={isLoading ? "..." : (summary.omzet_formatted ?? formatCompact(summary.omzet ?? 0))}
          hint={`${summary.total_completed_tasks ?? "—"} task selesai`}
        />
        <StatCard
          icon={BadgePercent}
          label="Laba Bersih"
          value={isLoading ? "..." : (summary.laba_bersih_formatted ?? formatCompact(summary.laba_bersih ?? 0))}
          hint={`Margin ${summary.persentase_laba ?? "—"}`}
        />
        <StatCard
          icon={Receipt}
          label="Task Selesai"
          value={isLoading ? "..." : (summary.total_completed_tasks?.toLocaleString("id-ID") ?? "—")}
          hint="Berstatus COMPLETED"
        />
        <StatCard
          icon={TrendingUp}
          label="Omzet Bulan Ini"
          value={isLoading || !lastMonth ? "..." : formatCompact(lastMonth.omzet)}
          hint={
            growth !== null
              ? `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}% vs bulan lalu`
              : lastMonth
              ? `Bulan ${lastMonth.bulan}`
              : ""
          }
        />
      </div>

      {/* Monthly bar chart */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold text-foreground">Omzet Bulanan</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Perbandingan omzet dan laba bersih per bulan (Rupiah)
        </p>
        {loadingMonthly ? (
          <div className="h-72 flex items-center justify-center text-sm text-muted-foreground">
            Memuat data...
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="bulan"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={(v) => formatCompact(v).replace("Rp ", "")}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: "var(--secondary)" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    background: "var(--card)",
                    color: "var(--card-foreground)",
                  }}
                  formatter={(value, name) => [
                    formatRupiah(value),
                    name === "omzet" ? "Omzet" : "Laba Bersih",
                  ]}
                />
                <Legend
                  formatter={(value) => (value === "omzet" ? "Omzet" : "Laba Bersih")}
                  wrapperStyle={{ fontSize: 12 }}
                />
                <Bar
                  dataKey="omzet"
                  fill="var(--primary)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                />
                <Bar
                  dataKey="laba_bersih"
                  fill="var(--muted-foreground)"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={40}
                  opacity={0.5}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Fee breakdown */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-1 text-base font-semibold text-foreground">Breakdown Biaya</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Komposisi omzet dari semua task COMPLETED
        </p>
        {loadingSummary ? (
          <p className="text-sm text-muted-foreground">Memuat data...</p>
        ) : (
          <div className="divide-y divide-border">
            <BreakdownRow
              label="Base Fee"
              value={breakdown.total_base_fee ?? 0}
              total={summary.omzet ?? 1}
            />
            <BreakdownRow
              label="Job Category Fee"
              value={breakdown.total_job_category_fee ?? 0}
              total={summary.omzet ?? 1}
            />
            <BreakdownRow
              label="Distance Fee"
              value={breakdown.total_distance_fee ?? 0}
              total={summary.omzet ?? 1}
            />
            <BreakdownRow
              label="Tips"
              value={breakdown.total_tips_fee ?? 0}
              total={summary.omzet ?? 1}
            />
            <BreakdownRow
              label="Diskon"
              value={breakdown.total_discount ?? 0}
              total={summary.omzet ?? 1}
            />
          </div>
        )}
      </div>

      {/* Monthly detail table */}
      <div className="rounded-2xl border border-border bg-card p-5">
        <h2 className="mb-4 text-base font-semibold text-foreground">Rincian per Bulan</h2>
        {loadingMonthly ? (
          <p className="text-sm text-muted-foreground">Memuat data...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 font-medium">Bulan</th>
                  <th className="pb-3 font-medium">Omzet</th>
                  <th className="pb-3 font-medium">Laba Bersih</th>
                  <th className="pb-3 font-medium">Task</th>
                  <th className="pb-3 font-medium">Avg / Task</th>
                </tr>
              </thead>
              <tbody>
                {monthly.map((m) => (
                  <tr key={m.bulan} className="border-b border-border last:border-0">
                    <td className="py-3 font-medium text-foreground">{m.bulan}</td>
                    <td className="py-3 text-foreground tabular-nums">
                      {formatRupiah(m.omzet)}
                    </td>
                    <td className="py-3 text-foreground tabular-nums">
                      {formatRupiah(m.laba_bersih)}
                    </td>
                    <td className="py-3 text-muted-foreground tabular-nums">
                      {m.total_tasks.toLocaleString("id-ID")}
                    </td>
                    <td className="py-3 text-muted-foreground tabular-nums">
                      {m.total_tasks > 0
                        ? formatRupiah(Math.round(m.omzet / m.total_tasks))
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
