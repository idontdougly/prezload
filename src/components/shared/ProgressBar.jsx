import { motion } from 'framer-motion'

export function ProgressBar({
  percentage = 0,
  showLabel = true,
  size = 'md',
  className = '',
  animated = true,
}) {
  const heights = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  }

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-medium text-text-medium">Progress</span>
          <span className="text-xs font-semibold text-text-high">{percentage}%</span>
        </div>
      )}
      <div className={`w-full bg-gray-100 rounded-full overflow-hidden ${heights[size]}`}>
        <motion.div
          className={`${heights[size]} bg-action-blue rounded-full relative`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          {animated && percentage > 0 && percentage < 100 && (
            <div className="absolute inset-0 shimmer" />
          )}
        </motion.div>
      </div>
    </div>
  )
}

export function LoadingBar({ className = '' }) {
  return (
    <div className={`w-full ${className}`}>
      <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-action-blue/50 via-action-blue to-action-blue/50 rounded-full"
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ width: '50%' }}
        />
      </div>
    </div>
  )
}

export function CompletionIndicator({ completed, total, className = '' }) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <ProgressBar percentage={percentage} showLabel={false} size="sm" className="flex-1" />
      <span className="text-xs text-text-medium whitespace-nowrap">
        {completed}/{total} fields
      </span>
    </div>
  )
}

export default ProgressBar
