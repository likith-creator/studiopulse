import { useEffect, useState } from 'react'
import { FileText, House, LayoutDashboard, SlidersHorizontal, Sparkle, TrendingUp } from 'lucide-react'
import { Fragment } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import Background from './components/Background.jsx'
import Landing from './components/Landing.jsx'
import Dashboard from './components/Dashboard.jsx'
import ReceivablesLedger from './components/ReceivablesLedger.jsx'
import WhatsAppParserPanel from './components/WhatsAppParserPanel.jsx'
import Toast from './components/Toast.jsx'
import FollowUpDrawer from './components/FollowUpDrawer.jsx'
import UpcomingBillsPanel from './components/UpcomingBillsPanel.jsx'
import ForecastView from './components/ForecastView.jsx'
import WhatIfSimulator from './components/WhatIfSimulator.jsx'
import { useStore, nextInvoiceId } from './store.jsx'
import { formatINR } from './utils/format.js'

const TABS = [['Home', House], ['Dashboard', LayoutDashboard], ['Invoices', FileText], ['Forecast', TrendingUp], ['Simulator', SlidersHorizontal]]

const TITLES = {
  Dashboard: ['Your money,', 'at a glance'],
  Invoices: ['Turn chats', 'into invoices'],
  Forecast: ['See what', 'comes next'],
  Simulator: ['What if', 'they pay late'],
}

export default function App() {
  const { state, dispatch } = useStore()
  const [activeTab, setActiveTab] = useState('Home')
  const [message, setMessage] = useState('')
  const [chaseInvoice, setChaseInvoice] = useState(null)

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [message])

  const handleMarkPaid = (invoice) => {
    dispatch({ type: 'MARK_PAID', payload: { id: invoice.id } })
    setMessage(`${invoice.id} marked paid · ${formatINR(invoice.amount)} added to cash`)
  }

  const handleCreateInvoice = (payload) => {
    const id = nextInvoiceId(state.invoices)
    dispatch({ type: 'ADD_INVOICE', payload })
    setMessage(`${id} created · ${formatINR(payload.amount)} added to receivables`)
  }

  const handleReset = () => {
    dispatch({ type: 'RESET' })
    setMessage('StudioPulse ledger reset to baseline state')
  }

  let content
  if (activeTab === 'Home') {
    content = <Landing go={setActiveTab} />
  } else if (activeTab === 'Dashboard') {
    content = <Dashboard onChase={setChaseInvoice} onMarkPaid={handleMarkPaid} onShowToast={setMessage} />
  } else if (activeTab === 'Invoices') {
    content = (
      <div className="flex flex-col gap-8">
        <WhatsAppParserPanel
          onCreateInvoice={handleCreateInvoice}
          onMarkPaid={handleMarkPaid}
        />
        <ReceivablesLedger
          invoices={state.invoices}
          onMarkPaid={handleMarkPaid}
          onCreateInvoice={handleCreateInvoice}
          onChase={setChaseInvoice}
        />
      </div>
    )
  } else if (activeTab === 'Forecast') {
    content = <ForecastView />
  } else {
    content = <WhatIfSimulator onChase={setChaseInvoice} onShowToast={setMessage} />
  }

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen">
      <Background dim={activeTab !== 'Home'} />
      <nav className="nav" aria-label="Primary navigation">
        {TABS.map(([tab, Icon], i) => (
          <Fragment key={tab}>
            {i === 2 && <button className="star" aria-label="Add a deal" onClick={() => setActiveTab('Invoices')}><Sparkle size={16} fill="currentColor" /></button>}
            <button aria-current={tab === activeTab ? 'page' : undefined} aria-label={tab} onClick={() => setActiveTab(tab)}><Icon size={14} /><span>{tab}</span></button>
          </Fragment>
        ))}
      </nav>
      <main className="relative mx-auto max-w-6xl px-4 pb-24 pt-20">
        <div className="mb-4 flex justify-between text-xs text-slate-500">
          <span>StudioPulse · {formatINR(state.cashOnHand)} in bank</span>
          <button onClick={handleReset}>Reset demo</button>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
            {TITLES[activeTab] && <header className="title"><h1>{TITLES[activeTab][0]}<em>{TITLES[activeTab][1]}</em></h1></header>}
            <div className={activeTab === 'Home' ? '' : 'page'}>{content}</div>
          </motion.div>
        </AnimatePresence>
      </main>
      {message && <Toast message={message} />}
      {chaseInvoice && (
        <FollowUpDrawer
          invoice={chaseInvoice}
          onClose={() => setChaseInvoice(null)}
          onShowToast={setMessage}
        />
      )}
    </div>
    </MotionConfig>
  )
}
