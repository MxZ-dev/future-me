import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { Page } from '../../components/ui'
import { ChatPanel, useCompanionChat } from '../../components/Companion'
import { actions, getState } from '../../lib/store'

export default function AI() {
  const chat = useCompanionChat()
  return (
    <Page title="AI companion" description="A guide that helps you turn a vision into small, real steps." palette="moss">
      <div className="space-y-6 px-5 py-8 lg:px-0 lg:py-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Companion</p>
            <h1 className="mt-2 font-display text-5xl font-[900] leading-[.95] tracking-[-.03em]">Think it through <em className="font-[400]">together.</em></h1>
            <p className="mt-3 max-w-xl text-muted">Vision → plan → action → reflection → progress. It suggests; you decide. It knows only what you’ve saved in Future Me.</p>
          </div>
          {chat.list.length > 0 && <button className="btn btn-ghost btn-sm" onClick={() => { if (confirm('Clear this conversation?')) getState().ai.forEach((m) => actions.remove('ai', m.id)) }}><Trash2 size={16} aria-hidden /> Clear chat</button>}
        </header>
        <div className="tex-glass overflow-hidden rounded-[22px] border-2 border-ink">
          <ChatPanel {...chat} full />
        </div>
        {!chat.signedIn && <p className="text-sm text-muted">You’re using the on-device guide. <Link to="/signin" className="font-semibold underline">Sign in</Link> (13+) for the full AI companion.</p>}
      </div>
    </Page>
  )
}
