import { Component, type ReactNode } from 'react'
import { RefreshCw } from 'lucide-react'

type Props = { children: ReactNode; resetKey?: string }
export default class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidUpdate(prev: Props) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }) }
  render() {
    if (!this.state.error) return this.props.children
    const chunk = /dynamically imported module|Loading chunk|Failed to fetch/i.test(this.state.error.message)
    return (
      <div className="mx-auto max-w-xl px-6 py-24 text-center" role="alert">
        <p className="font-pixel text-sm text-accent">Something went sideways</p>
        <h1 className="mt-3 font-display text-4xl font-[900]">{chunk ? 'A new version is ready.' : 'This page hit a snag.'}</h1>
        <p className="mt-3 text-muted">{chunk ? 'Reload to get the latest Future Me.' : 'Your saved progress is safe. Try reloading, and if it keeps happening, tell us with the feedback button.'}</p>
        <button className="btn btn-primary mt-6" onClick={() => location.reload()}><RefreshCw size={18} /> Reload page</button>
      </div>
    )
  }
}
