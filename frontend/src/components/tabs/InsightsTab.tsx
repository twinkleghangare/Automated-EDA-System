import { Download, Loader2, Sparkles } from 'lucide-react'
import { BorderBeam } from '../magicui/BorderBeam'
import { ShimmerButton } from '../magicui/ShimmerButton'

interface InsightsTabProps {
  insights: string | null
  loading: boolean
  error: string | null
  onGenerate: () => void
  fileName: string
}

export function InsightsTab({
  insights,
  loading,
  error,
  onGenerate,
  fileName,
}: InsightsTabProps) {
  const handleDownloadMd = () => {
    if (!insights) return
    const blob = new Blob([insights], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${fileName.replace(/\.[^.]+$/, '')}_ai_insights.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="card relative overflow-hidden p-5 flex flex-wrap items-center justify-between gap-4">
        <BorderBeam size={180} duration={12} colorFrom="#38bdf8" colorTo="#a855f7" />
        <div>
          <h2 className="font-display text-2xl text-[var(--text)]">
            Gemini <span className="italic text-blue-400">AI Insights</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Structured analysis generated from your dataset profile
          </p>
        </div>

        <div className="flex items-center gap-2">
          {insights && (
            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--surface-subtle)] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download .md
            </button>
          )}
          <ShimmerButton
            type="button"
            disabled={loading}
            onClick={onGenerate}
            className="px-4 py-2 text-xs"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                {insights ? 'Regenerate' : 'Generate Insights'}
              </>
            )}
          </ShimmerButton>
        </div>
      </div>

      {error && (
        <div className="card p-4 border-rose-500/40 text-xs text-rose-400">
          {error}
        </div>
      )}

      {insights && (
        <div className="card p-6">
          <div className="whitespace-pre-wrap text-[15px] leading-relaxed text-[var(--text)]">
            {insights}
          </div>
        </div>
      )}
    </div>
  )
}
