import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import Logo from './Logo.jsx'
import { Bell, Cube, Doc, Hospital, Logout, Menu, Sparkle, Upload, User, X, Search, Shield } from './Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { select } from '../lib/store.js'
import { useDB } from '../lib/useDB.js'

const PATIENT_NAV = [
  { to: '/app', label: 'Overview', icon: Cube, end: true },
  { to: '/app/records', label: 'My Records', icon: Doc },
  { to: '/app/requests', label: 'Access Requests', icon: Bell, badge: 'pendingRequests' },
  { to: '/app/ledger', label: 'Audit Ledger', icon: Shield },
  { to: '/app/assistant', label: 'AI Assistant', icon: Sparkle },
  { to: '/app/profile', label: 'My Profile', icon: User },
]

const HOSPITAL_NAV = [
  { to: '/portal', label: 'Overview', icon: Cube, end: true },
  { to: '/portal/upload', label: 'Upload Record', icon: Upload },
  { to: '/portal/request', label: 'Request Access', icon: Search },
  { to: '/portal/records', label: 'Uploaded Records', icon: Doc },
]

export default function DashboardLayout() {
  const { user } = useAuth()
  if (!user) return null
  const nav = user.role === 'hospital' ? HOSPITAL_NAV : PATIENT_NAV
  return <Shell user={user} nav={nav} />
}

function Shell({ user, nav }) {
  const [open, setOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()
  const db = useDB()

  const pendingRequests =
    user.role === 'patient'
      ? select.requestsForPatient(db, user.id).filter((r) => r.status === 'pending').length
      : 0

  const badges = { pendingRequests }

  const onLogout = () => {
    logout()
    navigate('/')
  }

  const RoleIcon = user.role === 'hospital' ? Hospital : User

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Sidebar (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-ink-100 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-ink-100 px-5">
          <Logo />
        </div>
        <NavItems nav={nav} badges={badges} onNavigate={() => {}} />
        <UserCard user={user} RoleIcon={RoleIcon} onLogout={onLogout} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-soft">
            <div className="flex h-16 items-center justify-between border-b border-ink-100 px-5">
              <Logo />
              <button onClick={() => setOpen(false)} className="text-ink-500">
                <X />
              </button>
            </div>
            <NavItems nav={nav} badges={badges} onNavigate={() => setOpen(false)} />
            <UserCard user={user} RoleIcon={RoleIcon} onLogout={onLogout} />
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-ink-100 bg-white/85 px-4 backdrop-blur-lg sm:px-6">
          <button
            onClick={() => setOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-lg text-ink-700 hover:bg-ink-50 lg:hidden"
          >
            <Menu />
          </button>
          <div className="flex items-center gap-2 rounded-lg bg-ink-50 px-3 py-1.5">
            <span className="text-xs font-medium text-ink-500">
              {user.role === 'hospital' ? 'Hospital ID' : 'Patient ID'}
            </span>
            <span className="font-mono text-xs font-bold text-brand-700">{user.id}</span>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-sm text-ink-500 sm:inline">
              Welcome back, <span className="font-semibold text-ink-800">{user.name.split(' ')[0]}</span>
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-brand-700">
              <RoleIcon size={18} />
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          <div className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

function NavItems({ nav, badges, onNavigate }) {
  return (
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
      {nav.map((item) => {
        const Icon = item.icon
        const count = item.badge ? badges[item.badge] : 0
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-50 text-brand-800 ring-1 ring-brand-200'
                  : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
              }`
            }
          >
            <Icon size={19} />
            <span className="flex-1">{item.label}</span>
            {count > 0 && (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

function UserCard({ user, RoleIcon, onLogout }) {
  return (
    <div className="border-t border-ink-100 p-3">
      <div className="flex items-center gap-3 rounded-xl bg-ink-50 p-3">
        <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-white text-brand-700 ring-1 ring-ink-100">
          <RoleIcon size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-ink-900">{user.name}</p>
          <p className="truncate text-xs text-ink-500">{user.email}</p>
        </div>
        <button
          onClick={onLogout}
          title="Log out"
          className="grid h-8 w-8 flex-none place-items-center rounded-lg text-ink-400 hover:bg-white hover:text-rose-600"
        >
          <Logout size={17} />
        </button>
      </div>
    </div>
  )
}
