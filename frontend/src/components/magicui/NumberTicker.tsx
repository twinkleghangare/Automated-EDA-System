import { useEffect, useState } from 'react'
import { animate } from 'framer-motion'
import { cn } from '../../lib/utils'

interface NumberTickerProps {
  value: number
  className?: string
  decimalPlaces?: number
}

/**
 * Magic UI-style NumberTicker that smoothly animates numeric KPI values.
 */
export function NumberTicker({
  value,
  className,
  decimalPlaces = 0,
}: NumberTickerProps) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    const controls = animate(0, value, {
      duration: 0.75,
      ease: [0.16, 1, 0.3, 1],
      onUpdate(latest) {
        setDisplay(latest)
      },
    })
    return () => controls.stop()
  }, [value])

  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(decimalPlaces === 0 ? Math.round(display) : display)

  return <span className={cn('tabular-nums', className)}>{formatted}</span>
}
