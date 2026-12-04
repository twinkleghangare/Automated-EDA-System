import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface RetroBadgeProps {
  children: ReactNode
  variant?: 'default' | 'accent' | 'warning'
  className?: string
}

/**
 * RetroUI-style crisp bordered badge with tactile offset shadow.
 */
export function RetroBadge({
  children,
  variant = 'default',
  className,
}: RetroBadgeProps) {
  const styles = {
    default:
      'bg-[var(--surface-solid)] text-[var(--text)] border-[var(--text)]/40 shadow-[2px_2px_0px_rgba(59,130,246,0.45)]',
    accent:
      'bg-blue-500/15 text-blue-300 border-blue-400/70 shadow-[2px_2px_0px_rgba(59,130,246,0.6)]',
    warning:
      'bg-amber-500/15 text-amber-300 border-amber-400/70 shadow-[2px_2px_0px_rgba(245,158,11,0.55)]',
  }[variant]

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-tight',
        styles,
        className
      )}
    >
      {children}
    </span>
  )
}
