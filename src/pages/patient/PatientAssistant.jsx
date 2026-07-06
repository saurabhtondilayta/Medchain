import { useAuth } from '../../context/AuthContext.jsx'
import { PageHeader } from '../../components/ui/Bits.jsx'
import AiChat from '../../components/AiChat.jsx'

export default function PatientAssistant() {
  const { user } = useAuth()
  return (
    <div>
      <PageHeader
        title="AI Health Assistant"
        subtitle="Plain-language help with your reports and general health questions. Not a substitute for professional medical advice."
      />
      <AiChat patientName={user.name} />
    </div>
  )
}
