if (import.meta.env.DEV) { import('react-grab') }
import './grab'
import { StrictMode, Component } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { DocumentProvider } from './contexts/DocumentContext.jsx'
import { SlotRegistryProvider } from './prototype'

class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: 'monospace', fontSize: 14 }}>
          <strong style={{ color: 'red' }}>Render error:</strong>
          <pre style={{ marginTop: 12, whiteSpace: 'pre-wrap', color: '#333' }}>
            {this.state.error.message}
            {'\n\n'}
            {this.state.error.stack}
          </pre>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <DocumentProvider>
        <SlotRegistryProvider>
          <App />
        </SlotRegistryProvider>
      </DocumentProvider>
    </ErrorBoundary>
  </StrictMode>,
)
