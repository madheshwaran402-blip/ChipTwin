import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null, info: null, copied: false }
    this.copyDetails = this.copyDetails.bind(this)
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('ChipTwin render error:', error, info && info.componentStack)
    this.setState({ info })
  }

  details() {
    const { error, info } = this.state
    const stack = error && error.stack ? String(error.stack).split('\n').slice(0, 14).join('\n') : ''
    const component =
      info && info.componentStack ? String(info.componentStack).split('\n').slice(0, 14).join('\n') : ''
    return [
      `ChipTwin error: ${error && error.message ? error.message : String(error)}`,
      '',
      stack,
      '',
      'Component stack:',
      component,
      '',
      `Page: ${window.location.href}`,
    ].join('\n')
  }

  copyDetails() {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(this.details()).then(() => this.setState({ copied: true }))
    }
  }

  render() {
    if (!this.state.error) return this.props.children

    const { error, copied } = this.state
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 p-6">
        <div className="bg-white rounded-lg shadow p-8 max-w-3xl w-full">
          <h2 className="text-xl font-semibold text-red-600 mb-2 text-center">Something went wrong</h2>
          <p className="text-sm text-gray-500 text-center mb-4">
            ChipTwin hit an unexpected error. Reloading usually fixes it.
          </p>

          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-3 mb-4 font-mono break-words">
            {error && error.message ? error.message : String(error)}
          </div>

          <div className="flex justify-center gap-2 mb-4">
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm"
            >
              Reload
            </button>
            <button
              onClick={this.copyDetails}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded text-sm"
            >
              {copied ? 'Copied' : 'Copy error details'}
            </button>
          </div>

          <details className="text-xs text-gray-500">
            <summary className="cursor-pointer">Show details</summary>
            <pre className="mt-2 max-h-72 overflow-auto bg-gray-50 border border-gray-200 rounded p-3 whitespace-pre-wrap">
              {this.details()}
            </pre>
          </details>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary