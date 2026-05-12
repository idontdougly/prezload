import { motion } from 'framer-motion'
import { Bot, Sparkles, FileSearch, PenTool } from 'lucide-react'

const agentConfig = {
  extractor: {
    name: 'Extractor',
    icon: FileSearch,
    color: 'bg-blue-500',
  },
  writer: {
    name: 'Writer',
    icon: PenTool,
    color: 'bg-purple-500',
  },
  assistant: {
    name: 'Assistant',
    icon: Bot,
    color: 'bg-green-500',
  },
  ai: {
    name: 'AI',
    icon: Sparkles,
    color: 'bg-action-blue',
  },
}

export function AgentPill({ type = 'ai', active = false, label }) {
  const config = agentConfig[type] || agentConfig.ai
  const Icon = config.icon

  return (
    <motion.div
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
        ${active ? config.color + ' text-white glow-pulse' : 'bg-gray-100 text-text-medium'}
        transition-colors duration-200
      `}
      animate={active ? {
        scale: [1, 1.03, 1],
      } : {}}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      <Icon className="w-3 h-3" />
      <span>{label || config.name}</span>
      {active && (
        <motion.span
          className="w-1.5 h-1.5 rounded-full bg-white"
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
      )}
    </motion.div>
  )
}

export function AgentPillGroup({ agents = [], className = '' }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {agents.map((agent, index) => (
        <AgentPill
          key={agent.type + index}
          type={agent.type}
          active={agent.active}
          label={agent.label}
        />
      ))}
    </div>
  )
}

export function ProcessingIndicator({ label = 'Processing' }) {
  return (
    <motion.div
      className="inline-flex items-center gap-2 px-3 py-1.5 bg-action-blue/10 text-action-blue rounded-full text-sm font-medium"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <motion.div
        className="w-2 h-2 rounded-full bg-action-blue"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [1, 0.7, 1],
        }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <span>{label}</span>
    </motion.div>
  )
}

export default AgentPill
