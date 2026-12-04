export type AnalysisStatus = 'idle' | 'running' | 'completed' | 'error'

export type TabId = 'overview' | 'profiler' | 'report' | 'insights'

export interface MissingInfo {
  missing_count: number
  missing_pct: number
}

export interface NumericStat {
  count: number
  mean: number
  median: number
  std: number
  min: number
  max: number
  q1: number
  q3: number
  iqr: number
  skewness: number
  outlier_count: number
  outlier_pct: number
}

export interface CategoricalStat {
  unique_values: number
  most_frequent: string
  top_values: Record<string, number>
}

export interface StrongCorrelation {
  col1: string
  col2: string
  correlation: number
}

export interface RawEdaProfile {
  shape: { rows: number; columns: number }
  duplicate_rows: number
  numeric_columns: string[]
  categorical_columns: string[]
  missing_values: Record<string, MissingInfo>
  numeric_distributions_and_outliers: Record<string, NumericStat>
  categorical_patterns: Record<string, CategoricalStat>
  strong_correlations: StrongCorrelation[]
}

export interface HistogramBin {
  label: string
  count: number
}

export interface AnalyzeResponse {
  fileName: string
  columnsOrder: string[]
  preview: Record<string, unknown>[]
  profile: RawEdaProfile
  histograms: Record<string, HistogramBin[]>
  correlationMatrix: {
    labels: string[]
    matrix: number[][]
  }
  reportFilename: string
  reportUrl: string
  reportHtml: string
}

export interface ToastMessage {
  id: string
  type: 'success' | 'info' | 'warning' | 'error'
  title: string
  description?: string
}
