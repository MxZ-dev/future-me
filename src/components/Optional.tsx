import { Component, type ReactNode } from 'react'

/** Wraps a decoration that loads on its own. If it can't load or draw, it is left out and the page carries on. */
export default class Optional extends Component<{ children: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail?.() }
  render() { return this.state.failed ? null : this.props.children }
}
