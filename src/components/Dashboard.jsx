import { useState } from 'react'
import { useStore, nextInvoiceId } from '../store.jsx'
import { scorePortfolioRisk } from '../utils/riskScorer.js'
import { TODAY, shift } from '../utils/today.js'
import { formatINR } from '../utils/format.js'
import UpcomingBillsPanel from './UpcomingBillsPanel.jsx'

export default function Dashboard({ onChase, onMarkPaid, onShowToast }) {
  const { state, dispatch } = useStore()
  const [late, setLate] = useState(false)
  const base = scorePortfolioRisk(state)
  const who = base.shockTargetClient?.client
  const shown = late && who ? scorePortfolioRisk({ ...state, shockClientName: who, shockExtraDays: 45 }) : base
  const in30 = (m) => m.forecast.points.filter((p) => p.date <= shift(shift('2026-12-21'))).at(-1).adjustedBalance
  const overdue = state.invoices.filter((i) => i.status === 'Overdue')
  const top = overdue.filter((i) => !i.isRecoveryMilestone && !i.hasRecoverySplit).sort((a, b) => b.amount - a.amount)[0]
  const all = [base, shown].flatMap((m) => m.forecast.points.map((p) => p.adjustedBalance))
  const lo = Math.min(0, ...all), hi = Math.max(1, ...all)
  const t0 = Date.parse(TODAY)
  const line = (m) => m.forecast.points.map((p) => `${((Date.parse(p.date) - t0) / 864e5 / 90) * 800},${210 - ((p.adjustedBalance - lo) / (hi - lo)) * 200}`).join(' ')
  const split = () => {
    const id = nextInvoiceId(state.invoices), amount = Math.round(top.amount / 2)
    dispatch({ type: 'SPLIT_INVOICE_MILESTONE', payload: { id: top.id, splitRatio: 0.5 } })
    onChase({ ...top, id, amount, dueDate: TODAY, status: 'Pending', isRecoveryMilestone: true, parentInvoiceId: top.id, autoOpenCheckout: true })
  }
  const stats = [
    ['Cash today', state.cashOnHand],
    ['Cash in 30 days', in30(shown)],
    ['Overdue', overdue.reduce((s, i) => s + i.amount, 0)],
    ['Keep aside for GST', base.estimatedGstLiability],
  ]
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="glass p-5"><p className="text-sm text-slate-500">{k}</p><p className="mt-1 text-2xl text-slate-900">{formatINR(v)}</p></div>
        ))}
      </div>
      <div className="glass p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg">Your next 90 days</h2>
          <div className="flex flex-wrap gap-2">
            {who && <button className="pill" aria-pressed={late} onClick={() => setLate(!late)}>{late ? 'Back to normal' : `What if ${who} is 45 days late?`}</button>}
            {top && <button className="pill solid" onClick={split}>Collect 50% from {top.client}</button>}
          </div>
        </div>
        <svg viewBox="0 -5 800 225" className="mt-4 w-full">
          {late && <polyline points={line(base)} fill="none" stroke="#66666e" strokeDasharray="6 6" strokeWidth="2" />}
          <polyline points={line(shown)} fill="none" stroke={late ? '#c9a9ae' : '#fff'} strokeWidth="3" />
        </svg>
        <p className="flex justify-between text-xs text-slate-500"><span>Today</span><span>Expected cash, counting late payers</span><span>90 days</span></p>
      </div>
      <div className="glass p-5">
        <h2 className="mb-2 text-lg">Who to follow up</h2>
        {base.clientProfiles.map((c) => (
          <div key={c.client} className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-3">
            <div><p className="text-slate-900">{c.client} · {formatINR(c.totalOpen)}</p>
              <p className="text-xs text-slate-500">{c.overdueAmount ? `${c.maxDaysOverdue} days overdue` : 'Not due yet'} · expected {c.latestExpectedDate} · risk {c.riskScore}/100</p></div>
            <div className="flex gap-2">
              <button className="pill" onClick={() => onChase(c.primaryInvoice)}>Send reminder</button>
              <button className="pill" onClick={() => onMarkPaid(c.primaryInvoice)}>Mark paid</button>
            </div>
          </div>
        ))}
      </div>
      <UpcomingBillsPanel onShowToast={onShowToast} />
    </div>
  )
}
