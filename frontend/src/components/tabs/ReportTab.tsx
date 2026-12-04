import { useMemo } from 'react'
import type { EChartsOption } from 'echarts'
import { Download, ExternalLink } from 'lucide-react'
import type { AnalyzeResponse } from '../../types/eda'
import { EChart } from '../ui/EChart'
import { AnimatedList } from '../magicui/AnimatedList'

interface ReportTabProps {
  data: AnalyzeResponse
  isDark: boolean
}

export function ReportTab({ data, isDark }: ReportTabProps) {
  const { correlationMatrix, profile, reportHtml, reportFilename } = data

  const heatmapData = useMemo(() => {
    const pts: [number, number, number][] = []
    correlationMatrix.matrix.forEach((row, i) => {
      row.forEach((val, j) => {
        pts.push([j, i, Number(val.toFixed(2))])
      })
    })
    return pts
  }, [correlationMatrix])

  const heatmapOption: EChartsOption = {
    tooltip: {
      position: 'top',
      backgroundColor: isDark ? '#18181b' : '#ffffff',
      borderColor: isDark ? '#27272a' : '#e4e4e7',
      textStyle: { color: isDark ? '#fafafa' : '#09090b', fontSize: 12 },
    },
    grid: { top: 16, bottom: 48, left: 84, right: 16 },
    xAxis: {
      type: 'category',
      data: correlationMatrix.labels,
      axisLabel: { color: isDark ? '#a1a1aa' : '#71717a', fontSize: 10, rotate: 16 },
    },
    yAxis: {
      type: 'category',
      data: correlationMatrix.labels,
      axisLabel: { color: isDark ? '#a1a1aa' : '#71717a', fontSize: 10 },
    },
    visualMap: {
      min: -1,
      max: 1,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      textStyle: { color: isDark ? '#a1a1aa' : '#71717a', fontSize: 10 },
      inRange: {
        color: ['#e11d48', isDark ? '#27272a' : '#e4e4e7', '#06b6d4'],
      },
    },
    series: [
      {
        type: 'heatmap',
        data: heatmapData,
        label: {
          show: correlationMatrix.labels.length <= 8,
          color: isDark ? '#fafafa' : '#09090b',
          fontSize: 11,
        },
      },
    ],
  }

  const handleDownloadHtml = () => {
    const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = reportFilename
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleOpenFullscreen = () => {
    const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="card p-5 lg:col-span-7">
          <h2 className="font-display text-2xl text-[var(--text)] mb-3">
            Correlation <span className="italic text-blue-400">Matrix</span>
          </h2>
          {correlationMatrix.labels.length >= 2 ? (
            <EChart option={heatmapOption} height={280} isDark={isDark} />
          ) : (
            <p className="text-xs text-[var(--text-muted)] py-12 text-center">
              At least 2 numerical columns required.
            </p>
          )}
        </div>

        <div className="card p-5 lg:col-span-5">
          <h2 className="font-display text-2xl text-[var(--text)] mb-3">
            Strong <span className="italic text-blue-400">Correlations</span>{' '}
            <span className="font-mono text-xs text-[var(--text-muted)] ml-1">
              (|r| ≥ 0.7)
            </span>
          </h2>
          {profile.strong_correlations.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No strong correlations detected.
            </p>
          ) : (
            <AnimatedList>
              {profile.strong_correlations.map((c, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3.5 py-2.5 text-xs"
                >
                  <span className="font-mono">
                    {c.col1} ↔ {c.col2}
                  </span>
                  <span className="font-mono font-medium">r = {c.correlation}</span>
                </div>
              ))}
            </AnimatedList>
          )}
        </div>
      </div>

      {/* Interactive Report */}
      <div className="card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-[var(--text)]">
              Visual <span className="italic text-blue-400">EDA Report</span>
            </h2>
            <p className="font-mono text-xs text-[var(--text-muted)] mt-0.5">
              {reportFilename}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleOpenFullscreen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium hover:opacity-90 transition-opacity cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download HTML
            </button>
          </div>
        </div>

        <iframe
          srcDoc={reportHtml}
          title="EDA Report"
          className="w-full h-[600px] rounded-lg border border-[var(--border)] bg-white"
        />
      </div>
    </div>
  )
}
