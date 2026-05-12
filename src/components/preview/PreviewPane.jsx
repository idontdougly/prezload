import { motion } from 'framer-motion'
import { ArrowLeft, Download, Share2, Printer, FileText } from 'lucide-react'
import { useDocument, STAGES } from '../../contexts/DocumentContext'

export function PreviewPane() {
  const {
    documentStructure,
    fieldValues,
    setStage,
  } = useDocument()

  if (!documentStructure) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas-alt">
        <p className="text-text-medium">No document to preview</p>
      </div>
    )
  }

  // Get field value with fallback
  const getValue = (fieldId) => fieldValues[fieldId] || '-'

  // Check if a section has any filled fields
  const sectionHasContent = (section) => {
    return section.fields.some(f => fieldValues[f.id] && fieldValues[f.id].trim())
  }

  return (
    <motion.div
      className="min-h-screen bg-gray-100"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Header */}
      <header className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <button
            onClick={() => setStage(STAGES.EDITOR)}
            className="flex items-center gap-2 text-text-medium hover:text-text-high transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Editor</span>
          </button>

          <h1 className="font-heading font-semibold text-text-high">
            Document Preview
          </h1>

          <div className="flex items-center gap-2">
            <button className="p-2 text-text-medium hover:text-text-high hover:bg-gray-100 rounded-lg transition-colors">
              <Printer className="w-5 h-5" />
            </button>
            <button className="p-2 text-text-medium hover:text-text-high hover:bg-gray-100 rounded-lg transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-action-blue text-white rounded-lg hover:bg-action-blue-hover transition-colors">
              <Download className="w-4 h-4" />
              <span className="font-medium text-sm">Export</span>
            </button>
          </div>
        </div>
      </header>

      {/* Document preview */}
      <main className="py-8 px-4">
        <motion.div
          className="max-w-4xl mx-auto bg-white rounded-xl shadow-300 overflow-hidden"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {/* Document header */}
          <div className="bg-gradient-to-r from-action-blue to-blue-600 px-8 py-12 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div className="text-sm uppercase tracking-wider opacity-80">
                {documentStructure.id?.includes('proposal') ? 'Proposal' :
                 documentStructure.id?.includes('brief') ? 'Project Brief' :
                 documentStructure.id?.includes('meeting') ? 'Meeting Notes' :
                 documentStructure.id?.includes('status') ? 'Status Report' :
                 'Document'}
              </div>
            </div>
            <h1 className="font-heading font-bold text-3xl mb-2">
              {documentStructure.name}
            </h1>
            {documentStructure.description && (
              <p className="text-white/80 text-lg">
                {documentStructure.description}
              </p>
            )}
          </div>

          {/* Document content */}
          <div className="px-8 py-8">
            {documentStructure.sections.map((section, sectionIndex) => (
              <motion.div
                key={section.id}
                className={`${sectionIndex > 0 ? 'mt-8 pt-8 border-t border-border' : ''}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + sectionIndex * 0.05 }}
              >
                {/* Section header */}
                <h2 className="font-heading font-bold text-xl text-text-high mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-action-blue/10 flex items-center justify-center text-action-blue text-sm font-bold">
                    {sectionIndex + 1}
                  </span>
                  {section.title}
                </h2>

                {/* Section fields */}
                {sectionHasContent(section) ? (
                  <div className="grid gap-4">
                    {section.fields.map((field) => {
                      const value = fieldValues[field.id]
                      if (!value || !value.trim()) return null

                      return (
                        <div key={field.id} className="flex flex-col sm:flex-row sm:gap-4">
                          <div className="sm:w-40 flex-shrink-0">
                            <span className="text-sm font-medium text-text-medium">
                              {field.label}
                            </span>
                          </div>
                          <div className="flex-1">
                            <p className={`text-text-high ${field.type === 'textarea' ? 'whitespace-pre-wrap' : ''}`}>
                              {value}
                            </p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-text-light italic">No information provided</p>
                )}
              </motion.div>
            ))}
          </div>

          {/* Document footer */}
          <div className="px-8 py-6 bg-canvas-alt border-t border-border">
            <div className="flex items-center justify-between text-sm text-text-medium">
              <span>Generated with DocFlow AI</span>
              <span>{new Date().toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</span>
            </div>
          </div>
        </motion.div>
      </main>
    </motion.div>
  )
}

export default PreviewPane
