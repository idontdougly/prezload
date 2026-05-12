import { useDocument, STAGES } from '../../contexts/DocumentContext'
import { StepOutline } from './steps/StepOutline'
import { StepCreating } from './steps/StepCreating'

const absStyle = { position: 'absolute', inset: 0 }

export function FlowController() {
  const { stage, resetCount } = useDocument()

  const isOutlinePhase = stage === STAGES.OUTLINE || stage === STAGES.EDITOR
  const isCreatingPhase = stage === STAGES.CREATING || stage === STAGES.PREVIEW

  return (
    <div style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
      {isOutlinePhase && (
        <div style={{ ...absStyle, zIndex: 1 }}>
          <StepOutline key={`outline-${resetCount}`} active={isOutlinePhase} />
        </div>
      )}
      {isCreatingPhase && (
        <div style={{ ...absStyle, zIndex: 2, background: '#FDFDFD' }}>
          <StepCreating />
        </div>
      )}
    </div>
  )
}

export default FlowController
