import { useState } from 'react'
import { Header } from './components/Header.jsx'
import { BottomNav } from './components/BottomNav.jsx'
import { Dashboard } from './pages/Dashboard.jsx'
import { Transactions } from './pages/Transactions.jsx'
import { Reminders } from './pages/Reminders.jsx'
import { Settings } from './pages/Settings.jsx'
import { Modal } from './components/Modal.jsx'
import { TransactionForm } from './components/TransactionForm.jsx'
import { useFinance } from './store/FinanceContext.jsx'

const TITLES = {
  dashboard: { title: 'MeuDin', subtitle: 'Sua grana sob controle' },
  transactions: { title: 'Transações', subtitle: 'Tudo do período atual' },
  reminders: { title: 'Lembretes', subtitle: 'Não esqueça das suas contas' },
  settings: { title: 'Configurações', subtitle: 'Ajustes e preferências' }
}

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const [openNew, setOpenNew] = useState(false)
  const { state, addTransaction } = useFinance()

  const meta = TITLES[tab]

  return (
    <div className="min-h-screen pb-24">
      <Header title={meta.title} subtitle={meta.subtitle} />
      <main className="max-w-2xl mx-auto px-4 py-4">
        {tab === 'dashboard' && <Dashboard onNew={() => setOpenNew(true)} />}
        {tab === 'transactions' && <Transactions onNew={() => setOpenNew(true)} />}
        {tab === 'reminders' && <Reminders />}
        {tab === 'settings' && <Settings />}
      </main>

      <BottomNav active={tab} onChange={setTab} />

      <Modal open={openNew} onClose={() => setOpenNew(false)} title="Nova transação">
        <TransactionForm
          categories={state.categories}
          onCancel={() => setOpenNew(false)}
          onSubmit={(tx) => {
            addTransaction(tx)
            setOpenNew(false)
          }}
        />
      </Modal>
    </div>
  )
}
