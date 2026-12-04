import type { EChartsOption } from 'echarts'
import { AlertTriangle, Columns3, CopyCheck, Rows3 } from 'lucide-react'
import type { AnalyzeResponse } from '../../types/eda'
import { EChart } from '../ui/EChart'
import { NumberTicker } from '../magicui/NumberTicker'
import { RetroBadge } from '../retroui/RetroBadge'

function MiniRing({
  label,
  value,
  color,
  isDark,
}: {
  label: string
  value: number
  color: string
  isDark: boolean
}) {
  const option: EChartsOption = {
    series: [
      {
        type: 'gauge',
        startAngle: 90,
        endAngle: -270,
        min: 0,
        max: 100,
        radius: '88%',
        pointer: { show: false },
        progress: {
          show: true,
          overlap: false,
          roundCap: true,
          clip: false,
          itemStyle: { color },
        },
        axisLine: {
          lineStyle: {
            width: 8,
            color: [[1, isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)']],
          },
        },
        splitLine: { show: false },
        axisTick: { show: false },
        axisLabel: { show: false },
        data: [{ value: Math.round(value) }],
        detail: {
          fontSize: 15,
          fontWeight: 600,
          fontFamily: 'JetBrains Mono, monospace',
          offsetCenter: [0, 0],
          color: isDark ? '#f8fafc' : '#0f172a',
          formatter: '{value}%',
        },
      },
    ],
  }

  return (
    <div className="flex flex-col items-center">
      <EChart option={option} height={96} isDark={isDark} />
      <span className="text-[11px] text-[var(--text-muted)] -mt-1">{label}</span>
    </div>
  )
}

export function OverviewTab({
  data,
  isDark,
}: {
  data: AnalyzeResponse
  isDark: boolean
}) {
  const { profile, preview, columnsOrder } = data
  const missingEntries = Object.entries(profile.missing_values)

  const totalCells = Math.max(1, profile.shape.rows * profile.shape.columns)
  const totalMissing = missingEntries.reduce(
    (sum, [, info]) => sum + info.missing_count,
    0
  )
  const completenessPct = Math.max(
    0,
    Math.min(100, ((totalCells - totalMissing) / totalCells) * 100)
  )
  const uniquenessPct = Math.max(
    0,
    Math.min(
      100,
      ((profile.shape.rows - profile.duplicate_rows) /
        Math.max(1, profile.shape.rows)) *
        100
    )
  )
  const numericSharePct =
    (profile.numeric_columns.length / Math.max(1, profile.shape.columns)) * 100

  const metrics = [
    {
      label: 'Total Rows',
      value: profile.shape.rows,
      icon: Rows3,
      iconBg: 'bg-blue-500/15 text-blue-400',
    },
    {
      label: 'Total Columns',
      value: profile.shape.columns,
      icon: Columns3,
      iconBg: 'bg-cyan-500/15 text-cyan-400',
    },
    {
      label: 'Duplicate Rows',
      value: profile.duplicate_rows,
      icon: CopyCheck,
      iconBg: 'bg-violet-500/15 text-violet-400',
    },
    {
      label: 'Missing Columns',
      value: missingEntries.length,
      icon: AlertTriangle,
      iconBg:
        missingEntries.length > 0
          ? 'bg-amber-500/15 text-amber-400'
          : 'bg-emerald-500/15 text-emerald-400',
    },
  ]

  return (
    <div className="space-y-5">
      {/* KPI Cards + Ring Gauges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 grid grid-cols-2 gap-4">
          {metrics.map((m) => {
            const Icon = m.icon
            return (
              <div
                key={m.label}
                className="card p-5 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {m.label}
                  </p>
                  <p className="mt-1.5 font-mono text-xl sm:text-2xl font-semibold tabular-nums tracking-tight">
                    <NumberTicker value={m.value} />
                  </p>
                </div>
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${m.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            )
          })}
        </div>

        <div className="lg:col-span-5 card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-xl text-[var(--text)]">
              Dataset <span className="italic text-blue-400">Health</span>
            </h2>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <MiniRing
              label="Completeness"
              value={completenessPct}
              color="#38bdf8"
              isDark={isDark}
            />
            <MiniRing
              label="Uniqueness"
              value={uniquenessPct}
              color="#818cf8"
              isDark={isDark}
            />
            <MiniRing
              label="Numeric"
              value={numericSharePct}
              color="#f472b6"
              isDark={isDark}
            />
          </div>
        </div>
      </div>

      {/* Dataset Preview */}
      <div className="card overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl text-[var(--text)]">
              Dataset <span className="italic text-blue-400">Preview</span>
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              First {preview.length} rows
            </p>
          </div>
          <span className="font-mono text-xs text-[var(--text-muted)]">
            {columnsOrder.length} cols
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)]">
                {columnsOrder.map((col) => (
                  <th
                    key={col}
                    className="py-2.5 px-4 font-mono font-medium whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {preview.map((row, idx) => (
                <tr key={idx} className="hover:bg-[var(--surface-subtle)]">
                  {columnsOrder.map((col) => {
                    const val = row[col]
                    return (
                      <td
                        key={col}
                        className="py-2.5 px-4 font-mono whitespace-nowrap max-w-[220px] truncate"
                      >
                        {val === null || val === undefined ? (
                          <span className="text-[var(--text-muted)] italic">null</span>
                        ) : (
                          String(val)
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Missing Values */}
      {missingEntries.length > 0 && (
        <div className="card p-5">
          <h2 className="font-display text-2xl text-[var(--text)] mb-3">
            Missing <span className="italic text-amber-400">Values</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {missingEntries.map(([col, info]) => (
              <div
                key={col}
                className="card-inset px-3.5 py-2.5 flex items-center justify-between text-xs"
              >
                <span className="font-mono truncate">{col}</span>
                <RetroBadge variant="warning">
                  {info.missing_count} ({info.missing_pct}%)
                </RetroBadge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
