import { Routes, Route, Navigate } from 'react-router-dom'
import { ToastProvider } from './components/ui/Toast.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import DashboardLayout from './components/DashboardLayout.jsx'

import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import NotFound from './pages/NotFound.jsx'

import PatientHome from './pages/patient/PatientHome.jsx'
import PatientRecords from './pages/patient/PatientRecords.jsx'
import PatientRequests from './pages/patient/PatientRequests.jsx'
import PatientLedger from './pages/patient/PatientLedger.jsx'
import PatientAssistant from './pages/patient/PatientAssistant.jsx'
import PatientProfile from './pages/patient/PatientProfile.jsx'

import HospitalHome from './pages/hospital/HospitalHome.jsx'
import HospitalUpload from './pages/hospital/HospitalUpload.jsx'
import HospitalRequest from './pages/hospital/HospitalRequest.jsx'
import HospitalRecords from './pages/hospital/HospitalRecords.jsx'

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Patient portal */}
        <Route
          path="/app"
          element={
            <ProtectedRoute role="patient">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<PatientHome />} />
          <Route path="records" element={<PatientRecords />} />
          <Route path="requests" element={<PatientRequests />} />
          <Route path="ledger" element={<PatientLedger />} />
          <Route path="assistant" element={<PatientAssistant />} />
          <Route path="profile" element={<PatientProfile />} />
        </Route>

        {/* Hospital portal */}
        <Route
          path="/portal"
          element={
            <ProtectedRoute role="hospital">
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<HospitalHome />} />
          <Route path="upload" element={<HospitalUpload />} />
          <Route path="request" element={<HospitalRequest />} />
          <Route path="records" element={<HospitalRecords />} />
        </Route>

        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </ToastProvider>
  )
}
