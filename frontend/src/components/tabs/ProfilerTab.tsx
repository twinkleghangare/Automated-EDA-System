import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import type { AnalyzeResponse } from '../../types/eda'
import { formatNumber } from '../../lib/utils'
import { EChart } from '../ui/EChart'

interface ProfilerTabProps {
  data: AnalyzeResponse
  isDark: boolean
}

export function ProfilerTab({ data, isDark }: ProfilerTabProps) {
  const { profile, histograms } = data
  const numericEntries = Object.entries(profile.numeric_distributions_and_outliers)
  const catEntries = Object.entries(profile.categorical_patterns)

  return (
    <div className="space-y-7">
      {numericEntries.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl text-[var(--text)]">
            Numerical <span className="italic text-blue-400">Columns</span>{' '}
            <span className="font-mono text-xs text-[var(--text-muted)] ml-1">
              ({numericEntries.length})
            </span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {numericEntries.map(([col, stat]) => {
              const bins = histograms[col] ?? []
              const option: EChartsOption = {
                tooltip: {
                  trigger: 'axis',
                  backgroundColor: isDark ? '#0c1224' : '#ffffff',
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)',
                  textStyle: { color: isDark ? '#f8fafc' : '#0f172a', fontSize: 11 },
                },
                grid: { left: 8, right: 8, top: 12, bottom: 22, containLabel: true },
                xAxis: {
                  type: 'category',
                  boundaryGap: false,
                  data: bins.map((b) => b.label),
                  axisLabel: { color: isDark ? '#94a3b8' : '#64748b', fontSize: 9, rotate: 16 },
                  axisLine: { lineStyle: { color: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)' } },
                },
                yAxis: {
                  type: 'value',
                  axisLabel: { color: isDark ? '#94a3b8' : '#64748b', fontSize: 9 },
                  splitLine: { lineStyle: { color: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.05)' } },
                },
                series: [
                  {
                    type: 'line',
                    smooth: true,
                    symbol: 'none',
                    lineStyle: { width: 2.5, color: '#38bdf8' },
                    areaStyle: {
                      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(56, 189, 248, 0.42)' },
                        { offset: 1, color: 'rgba(59, 130, 246, 0.02)' },
                      ]),
                    },
                    data: bins.map((b) => b.count),
                  },
                ],
              }

              return (
                <div key={col} className="card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-sm font-semibold">{col}</h3>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      {stat.outlier_count} outliers ({stat.outlier_pct}%)
                    </span>
                  </div>

                  {bins.length > 0 && (
                    <EChart option={option} height={155} isDark={isDark} />
                  )}

                  <div className="grid grid-cols-4 gap-3 pt-3 border-t border-[var(--border)] text-xs">
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)]">Mean</span>
                      <p className="font-mono font-medium mt-0.5">{formatNumber(stat.mean)}</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)]">Median</span>
                      <p className="font-mono font-medium mt-0.5">{formatNumber(stat.median)}</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)]">Std</span>
                      <p className="font-mono font-medium mt-0.5">{formatNumber(stat.std)}</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-[var(--text-muted)]">Skew</span>
                      <p className="font-mono font-medium mt-0.5">{formatNumber(stat.skewness)}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {catEntries.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl text-[var(--text)]">
            Categorical <span className="italic text-blue-400">Columns</span>{' '}
            <span className="font-mono text-xs text-[var(--text-muted)] ml-1">
              ({catEntries.length})
            </span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {catEntries.map(([col, stat]) => {
              const topPairs = Object.entries(stat.top_values)
              const option: EChartsOption = {
                tooltip: {
                  trigger: 'axis',
                  backgroundColor: isDark ? '#0c1224' : '#ffffff',
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)',
                  textStyle: { color: isDark ? '#f8fafc' : '#0f172a', fontSize: 11 },
                },
                grid: { left: 8, right: 16, top: 6, bottom: 6, containLabel: true },
                xAxis: { type: 'value', show: false },
                yAxis: {
                  type: 'category',
                  inverse: true,
                  data: topPairs.map(([k]) => k),
                  axisLabel: { color: isDark ? '#e2e8f0' : '#1e293b', fontSize: 11 },
                  axisLine: { show: false },
                  axisTick: { show: false },
                },
                series: [
                  {
                    type: 'bar',
                    barMaxWidth: 14,
                    data: topPairs.map(([, v]) => v),
                    itemStyle: {
                      borderRadius: [0, 6, 6, 0],
                      color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                        { offset: 0, color: '#6366f1' },
                        { offset: 1, color: '#38bdf8' },
                      ]),
                    },
                  },
                ],
              }

              return (
                <div key={col} className="card p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-sm font-semibold">{col}</h3>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      {stat.unique_values} unique · top: {stat.most_frequent}
                    </span>
                  </div>
                  <EChart option={option} height={130} isDark={isDark} />
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}
