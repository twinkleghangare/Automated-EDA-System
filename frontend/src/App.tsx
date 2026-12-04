import { useEffect, useState, type DragEvent } from 'react'
import { motion } from 'framer-motion'
import { Download, Loader2, Moon, Sun, Upload } from 'lucide-react'
import type { AnalyzeResponse, TabId } from './types/eda'
import { analyzeDataset, fetchAiInsights } from './services/edaApi'
import { OverviewTab } from './components/tabs/OverviewTab'
import { ProfilerTab } from './components/tabs/ProfilerTab'
import { ReportTab } from './components/tabs/ReportTab'
import { InsightsTab } from './components/tabs/InsightsTab'
import { BorderBeam } from './components/magicui/BorderBeam'
import { Spotlight } from './components/aceternity/Spotlight'
import { RetroBadge } from './components/retroui/RetroBadge'

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'profiler', label: 'Profiler' },
  { id: 'report', label: 'Report' },
  { id: 'insights', label: 'AI Insights' },
]

export function App() {
  const [isDark, setIsDark] = useState(true)
  const [edaData, setEdaData] = useState<AnalyzeResponse | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const [insights, setInsights] = useState<string | null>(null)
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [insightsError, setInsightsError] = useState<string | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  const handleFile = async (file?: File) => {
    if (!file) return
    setUploading(true)
    setUploadError(null)
    setInsights(null)
    setInsightsError(null)
    try {
      const result = await analyzeDataset(file)
      setEdaData(result)
      setActiveTab('overview')
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to analyze file.')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files?.[0])
  }

  const handleGenerateInsights = async () => {
    if (!edaData) return
    setInsightsLoading(true)
    setInsightsError(null)
    try {
      const text = await fetchAiInsights(edaData.profile)
      setInsights(text)
    } catch (err) {
      setInsightsError(err instanceof Error ? err.message : 'Failed to generate insights.')
    } finally {
      setInsightsLoading(false)
    }
  }

  const handleDownloadTopReport = () => {
    if (!edaData) return
    const blob = new Blob([edaData.reportHtml], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = edaData.reportFilename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen ambient-backdrop bg-[var(--bg)] text-[var(--text)] relative overflow-x-hidden">
      <Spotlight className="-top-40 left-0 md:left-40 md:-top-20" fill="#3b82f6" />

      {/* Frosted Glass Top Bar */}
      <header className="sticky top-0 z-20 h-14 border-b border-[var(--border)] bg-[var(--surface)] backdrop-blur-xl">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-[15px] font-semibold tracking-tight">
              Automated <span className="font-display italic font-normal text-xl text-blue-400">EDA</span>
            </span>
            {edaData && (
              <RetroBadge variant="accent" className="hidden sm:inline-flex truncate max-w-[240px]">
                {edaData.fileName}
              </RetroBadge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label className="btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium hover:opacity-95 transition-opacity cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>{edaData ? 'New Dataset' : 'Upload Dataset'}</span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>

            {edaData && (
              <button
                type="button"
                onClick={handleDownloadTopReport}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] px-3.5 py-1.5 text-xs font-medium hover:border-blue-400/40 transition-colors cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Report</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--text-muted)] hover:text-[var(--text)] transition-colors cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {uploading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3 text-sm text-[var(--text-muted)]">
            <Loader2 className="h-6 w-6 animate-spin text-blue-400" />
            <span>Profiling dataset and generating report…</span>
          </div>
        ) : !edaData ? (
          <div className="py-14 flex flex-col items-center">
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`card relative overflow-hidden w-full max-w-xl p-12 text-center transition-all ${
                dragging ? 'border-blue-400/60 scale-[1.01]' : ''
              }`}
            >
              <BorderBeam size={240} duration={11} colorFrom="#38bdf8" colorTo="#818cf8" />
              <div className="mb-4 flex justify-center">
                <RetroBadge variant="accent">AUTOMATED EDA SYSTEM</RetroBadge>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl text-[var(--text)] leading-[1.06]">
                A clearer view of <span className="italic text-blue-400">your data.</span>
              </h1>
              <p className="mt-3.5 text-sm text-[var(--text-muted)] max-w-md mx-auto leading-relaxed">
                Drop a CSV or Excel file to run statistical profiling, generate interactive charts, and get Gemini AI insights.
              </p>

              <label className="btn-primary mt-7 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium hover:opacity-95 transition-opacity cursor-pointer">
                <Upload className="h-4 w-4" />
                Choose .csv or .xlsx
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </label>

              {uploadError && (
                <p className="mt-4 text-xs text-rose-400">{uploadError}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {uploadError && (
              <div className="card p-3.5 border-rose-500/40 text-xs text-rose-400">
                {uploadError}
              </div>
            )}

            {/* Pill Navigation */}
            <nav className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1 backdrop-blur-md">
              {TABS.map((tab) => {
                const active = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'text-white'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="active-pill-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="btn-primary absolute inset-0 rounded-full"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                )
              })}
            </nav>

            {activeTab === 'overview' && (
              <OverviewTab data={edaData} isDark={isDark} />
            )}
            {activeTab === 'profiler' && (
              <ProfilerTab data={edaData} isDark={isDark} />
            )}
            {activeTab === 'report' && (
              <ReportTab data={edaData} isDark={isDark} />
            )}
            {activeTab === 'insights' && (
              <InsightsTab
                insights={insights}
                loading={insightsLoading}
                error={insightsError}
                onGenerate={handleGenerateInsights}
                fileName={edaData.fileName}
              />
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
