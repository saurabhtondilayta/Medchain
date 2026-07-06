import { useAuth } from '../../context/AuthContext.jsx'
import { useDB } from '../../lib/useDB.js'
import { select } from '../../lib/store.js'
import { PageHeader } from '../../components/ui/Bits.jsx'
import LedgerView from '../../components/LedgerView.jsx'

export default function PatientLedger() {
  const { user } = useAuth()
  const db = useDB()
  const blocks = select.ledgerForPatient(db, user.id)

  return (
    <div>
      <PageHeader
        title="Audit Ledger"
        subtitle="An immutable, tamper-evident history of everything that happens to your records."
      />
      <LedgerView blocks={blocks} fullChain={db.ledger} />
    </div>
  )
}
