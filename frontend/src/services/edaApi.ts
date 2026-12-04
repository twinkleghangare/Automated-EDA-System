import type { AnalyzeResponse, RawEdaProfile } from '../types/eda'

export async function analyzeDataset(file: File): Promise<AnalyzeResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await fetch('/api/analyze', {
    method: 'POST',
    body: formData,
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Failed to analyze dataset.')
  }
  return data as AnalyzeResponse
}

export async function fetchAiInsights(profile: RawEdaProfile): Promise<string> {
  const response = await fetch('/api/insights', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profile }),
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Failed to generate Gemini AI insights.')
  }
  return data.insights as string
}
