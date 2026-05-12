import { motion } from 'framer-motion'
import { ChevronDown, FileText, Users, Target, Calendar, DollarSign, List, CheckSquare, Info, MessageCircle, TrendingUp, AlertTriangle, Package, Building, Briefcase, Clipboard, BarChart, ArrowRight } from 'lucide-react'
import { FieldRow } from './FieldRow'

const iconMap = {
  'file-text': FileText,
  'users': Users,
  'target': Target,
  'calendar': Calendar,
  'dollar-sign': DollarSign,
  'list': List,
  'check-square': CheckSquare,
  'info': Info,
  'message-circle': MessageCircle,
  'trending-up': TrendingUp,
  'alert-triangle': AlertTriangle,
  'package': Package,
  'building': Building,
  'briefcase': Briefcase,
  'clipboard': Clipboard,
  'bar-chart': BarChart,
  'arrow-right': ArrowRight,
  'file': FileText,
}

export function ThemeCard({
  section,
  isExpanded,
  onToggle,
  fieldValues,
  inferredFields,
  onFieldChange,
}) {
  const Icon = iconMap[section.icon] || FileText

  // Calculate section completion
  const totalFields = section.fields.length
  const filledFields = section.fields.filter(f =>
    fieldValues[f.id] && fieldValues[f.id].trim() !== ''
  ).length
  const completionPercent = totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0

  return (
    <motion.div
      className="theme-card bg-white rounded-xl border border-border overflow-hidden"
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-4 hover:bg-canvas-alt/50 transition-colors"
      >
        {/* Icon */}
        <div className="w-10 h-10 rounded-lg bg-action-blue/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-5 h-5 text-action-blue" />
        </div>

        {/* Title and progress */}
        <div className="flex-1 text-left">
          <h3 className="font-heading font-semibold text-text-high">
            {section.title}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1 bg-gray-100 rounded-full max-w-[120px]">
              <motion.div
                className="h-full bg-action-blue rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${completionPercent}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <span className="text-xs text-text-medium">
              {filledFields}/{totalFields} fields
            </span>
          </div>
        </div>

        {/* Chevron */}
        <ChevronDown
          className={`w-5 h-5 text-text-medium chevron ${isExpanded ? 'rotated' : ''}`}
        />
      </button>

      {/* Content */}
      <div
        className={`accordion-content ${isExpanded ? 'expanded' : 'collapsed'}`}
      >
        <div className="px-4 pb-4 pt-2 space-y-4 border-t border-border">
          {section.fields.map((field) => (
            <FieldRow
              key={field.id}
              field={field}
              value={fieldValues[field.id] || ''}
              isInferred={inferredFields.has(field.id)}
              onChange={(value) => onFieldChange(field.id, value)}
            />
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export default ThemeCard
