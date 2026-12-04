import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { cn } from '../../lib/utils'

interface EChartProps {
  option: EChartsOption
  className?: string
  height?: number | string
  isDark?: boolean
}

export function EChart({ option, className, height = 260, isDark = true }: EChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const instance = echarts.init(el, undefined, { renderer: 'canvas' })
    chartRef.current = instance

    const observer = new ResizeObserver(() => {
      instance.resize()
    })
    observer.observe(el)

    return () => {
      observer.disconnect()
      instance.dispose()
      chartRef.current = null
    }
  }, [])

  useEffect(() => {
    const instance = chartRef.current
    if (!instance) return
    instance.setOption(
      {
        backgroundColor: 'transparent',
        textStyle: {
          fontFamily: 'Inter, sans-serif',
          color: isDark ? '#cbd5e1' : '#334155',
        },
        ...option,
      },
      { notMerge: true }
    )
  }, [option, isDark])

  return (
    <div
      ref={containerRef}
      className={cn('w-full', className)}
      style={{ height: typeof height === 'number' ? `${height}px` : height }}
    />
  )
}
