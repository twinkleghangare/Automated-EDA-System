import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface AnimatedListProps {
  children: ReactNode[]
  className?: string
}

/**
 * Magic UI-style AnimatedList with clean staggered entrance.
 */
export function AnimatedList({ children, className }: AnimatedListProps) {
  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      {children.map((child, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: idx * 0.05 }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  )
}
