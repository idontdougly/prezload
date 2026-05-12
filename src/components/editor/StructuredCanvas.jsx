import { motion } from 'framer-motion'
import { ThemeCard } from './ThemeCard'
import { ProgressBar } from '../shared/ProgressBar'
import { useDocument } from '../../contexts/DocumentContext'

export function StructuredCanvas() {
  const {
    documentStructure,
    fieldValues,
    inferredFields,
    expandedSections,
    toggleSection,
    updateField,
    getCompletionPercentage,
  } = useDocument()

  if (!documentStructure) {
    return (
      <div className="flex-1 flex items-center justify-center bg-canvas-alt">
        <p className="text-text-medium">No document structure loaded</p>
      </div>
    )
  }

  const completion = getCompletionPercentage()

  return (
    <div className="flex-1 bg-canvas-alt overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="font-heading font-bold text-2xl text-text-high mb-2">
            {documentStructure.name}
          </h1>
          {documentStructure.description && (
            <p className="text-text-medium mb-4">
              {documentStructure.description}
            </p>
          )}

          {/* Overall progress */}
          <ProgressBar
            percentage={completion}
            className="max-w-sm"
          />
        </motion.div>

        {/* Section cards */}
        <div className="space-y-4">
          {documentStructure.sections.map((section, index) => (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ThemeCard
                section={section}
                isExpanded={expandedSections.has(section.id)}
                onToggle={() => toggleSection(section.id)}
                fieldValues={fieldValues}
                inferredFields={inferredFields}
                onFieldChange={updateField}
              />
            </motion.div>
          ))}
        </div>

        {/* Completion message */}
        {completion === 100 && (
          <motion.div
            className="mt-8 p-4 bg-success/10 border border-success/20 rounded-xl text-center"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <p className="text-success font-medium">
              All required fields completed! Your document is ready for preview.
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default StructuredCanvas
