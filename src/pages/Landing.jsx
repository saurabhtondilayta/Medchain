import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar.jsx'
import Footer from '../components/Footer.jsx'
import {
  Arrow,
  Beaker,
  Bell,
  Cube,
  FaceId,
  Finger,
  Globe,
  Hospital,
  Lock,
  Pill,
  Scan,
  Shield,
  Sparkle,
  Upload,
  User,
} from '../components/Icons.jsx'

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <Hero />
      <TrustBar />
      <Features />
      <HowItWorks />
      <Security />
      <Assistant />
      <CTA />
      <Footer />
    </div>
  )
}

/* ------------------------------------------------------------------ Hero */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-grid-fade [background-size:22px_22px]" />
      <div className="absolute -right-40 -top-40 -z-10 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" />
      <div className="absolute -left-40 top-40 -z-10 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-sm font-semibold text-brand-700">
            <Shield size={15} /> Blockchain-secured health records
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
            Your medical history,{' '}
            <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
              owned by you
            </span>
            .
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600">
            MedChain unifies every prescription, lab report, scan and discharge summary into one
            secure profile. Hospitals upload, you control access — verified by multi-factor consent
            and recorded on an immutable ledger.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/register" className="btn-primary px-5 py-3 text-base">
              Create your free account <Arrow size={18} />
            </Link>
            <Link to="/login" className="btn-ghost px-5 py-3 text-base">
              I already have an account
            </Link>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-500">
            <span className="inline-flex items-center gap-2"><Lock size={15} className="text-brand-600" /> Consent-based access</span>
            <span className="inline-flex items-center gap-2"><Globe size={15} className="text-brand-600" /> Global Patient ID</span>
            <span className="inline-flex items-center gap-2"><Cube size={15} className="text-brand-600" /> Immutable audit trail</span>
          </div>
        </div>

        <HeroArt />
      </div>
    </section>
  )
}

function HeroArt() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:120ms]">
      {/* Main profile card */}
      <div className="card relative z-10 overflow-hidden p-6">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-100 text-brand-700">
            <User size={24} />
          </span>
          <div>
            <p className="font-bold text-ink-900">Aarav Sharma</p>
            <p className="font-mono text-xs text-brand-600">PT-9K4M-2QXR</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
            <Shield size={13} /> Verified
          </span>
        </div>
        <div className="mt-5 space-y-2.5">
          {[
            { icon: Beaker, color: 'sky', t: 'Complete Blood Count', s: 'Sunrise Hospital · 9 Jun' },
            { icon: Pill, color: 'violet', t: 'Hypertension Rx', s: 'Dr. Kulkarni · 10 Jun' },
            { icon: Scan, color: 'amber', t: 'Chest X-Ray', s: 'CityCare · 31 May' },
          ].map((r) => {
            const Icon = r.icon
            return (
              <div key={r.t} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3">
                <span className={`grid h-9 w-9 place-items-center rounded-lg bg-${r.color}-50 text-${r.color}-600`}>
                  <Icon size={18} />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink-900">{r.t}</p>
                  <p className="text-xs text-ink-400">{r.s}</p>
                </div>
                <Shield size={15} className="text-brand-400" />
              </div>
            )
          })}
        </div>
      </div>

      {/* Floating consent chip */}
      <div className="absolute -left-6 top-24 z-20 hidden animate-float rounded-2xl border border-ink-100 bg-white p-3 shadow-soft sm:block">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-600 text-white">
            <FaceId size={18} />
          </span>
          <div>
            <p className="text-xs font-bold text-ink-900">Consent granted</p>
            <p className="text-[11px] text-ink-400">Face ID verified</p>
          </div>
        </div>
      </div>

      {/* Floating block chip */}
      <div className="absolute -bottom-5 -right-4 z-20 hidden animate-float rounded-2xl border border-ink-100 bg-white p-3 shadow-soft [animation-delay:1.5s] sm:block">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink-900 text-brand-300">
            <Cube size={18} />
          </span>
          <div>
            <p className="text-xs font-bold text-ink-900">Block #128 added</p>
            <p className="font-mono text-[11px] text-ink-400">0x7f3a…e91c</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- TrustBar */
function TrustBar() {
  const stats = [
    { v: '100%', l: 'Patient-controlled access' },
    { v: '6+', l: 'Record types unified' },
    { v: '2FA', l: 'Consent verification' },
    { v: '∞', l: 'Immutable audit history' },
  ]
  return (
    <section className="border-y border-ink-100 bg-ink-50/60">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-6 py-10 md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.l} className="text-center">
            <p className="text-3xl font-extrabold text-ink-900 sm:text-4xl">{s.v}</p>
            <p className="mt-1 text-sm text-ink-500">{s.l}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- Features */
const FEATURES = [
  {
    icon: Globe,
    title: 'One global Patient ID',
    text: 'A single verified identity that follows you across every hospital, clinic and specialist — no more scattered files.',
  },
  {
    icon: Upload,
    title: 'Hospitals upload securely',
    text: 'Prescriptions, lab reports, scans, bills and discharge summaries are added straight to your profile, hash-anchored on-chain.',
  },
  {
    icon: Lock,
    title: 'You approve every access',
    text: 'No one sees your records without your explicit consent, verified by password plus facial or fingerprint authentication.',
  },
  {
    icon: Shield,
    title: 'Immutable audit trail',
    text: 'Every upload, request and approval becomes a linked block — tamper-evident and transparent forever.',
  },
  {
    icon: Bell,
    title: 'Smart reminders',
    text: 'Never miss a medication or a follow-up. MedChain keeps your care on schedule.',
  },
  {
    icon: Sparkle,
    title: 'AI health assistant',
    text: 'Understand any report in plain language, summarise lab results, and ask general health questions any time.',
  },
]

function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-6 py-20">
      <Heading
        eyebrow="Why MedChain"
        title="Everything your health record should be"
        subtitle="Secure by design, controlled by you, and accessible anywhere in the world."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => {
          const Icon = f.icon
          return (
            <div
              key={f.title}
              className="group card p-6 transition hover:-translate-y-1 hover:shadow-glow"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700 transition group-hover:bg-brand-600 group-hover:text-white">
                <Icon size={24} />
              </span>
              <h3 className="mt-5 text-lg font-bold text-ink-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{f.text}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- HowItWorks */
function HowItWorks() {
  const steps = [
    {
      icon: User,
      title: 'Register & verify',
      text: 'Sign up as a patient or hospital. Verify your mobile and email with OTP to get a unique global ID.',
    },
    {
      icon: Upload,
      title: 'Records arrive',
      text: 'Hospitals upload your prescriptions, reports and scans directly to your secure MedChain profile.',
    },
    {
      icon: FaceId,
      title: 'Grant consent',
      text: 'When a doctor requests access, approve it with multi-factor authentication — password plus biometrics.',
    },
    {
      icon: Cube,
      title: 'Recorded on-chain',
      text: 'Every action is sealed as an immutable block, giving you a transparent, tamper-proof history.',
    },
  ]
  return (
    <section id="how" className="border-y border-ink-100 bg-ink-50/60">
      <div className="mx-auto max-w-7xl px-6 py-20">
        <Heading eyebrow="How it works" title="From paper chaos to one secure profile" subtitle="Four simple steps to take control of your medical history." />
        <div className="mt-12 grid gap-6 md:grid-cols-4">
          {steps.map((s, i) => {
            const Icon = s.icon
            return (
              <div key={s.title} className="relative">
                <div className="card h-full p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white">
                      <Icon size={22} />
                    </span>
                    <span className="text-3xl font-extrabold text-ink-100">0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 font-bold text-ink-900">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">{s.text}</p>
                </div>
                {i < steps.length - 1 && (
                  <Arrow className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-ink-300 md:block" />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* --------------------------------------------------------------- Security */
function Security() {
  return (
    <section id="security" className="mx-auto max-w-7xl px-6 py-20">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Heading
            align="left"
            eyebrow="Security & consent"
            title="Privacy is not a setting. It’s the foundation."
            subtitle="Sensitive medical data demands more than a password. MedChain enforces consent at every step."
          />
          <ul className="mt-8 space-y-4">
            {[
              { icon: Lock, t: 'Multi-factor consent', d: 'Password + facial recognition or fingerprint before any record is shared.' },
              { icon: Shield, t: 'Tamper-evident ledger', d: 'Each block links to the last by hash — altering history breaks the chain.' },
              { icon: Globe, t: 'Off-chain encryption', d: 'Documents are encrypted and stored securely; only their hash is anchored on-chain.' },
            ].map((row) => {
              const Icon = row.icon
              return (
                <li key={row.t} className="flex gap-4">
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon size={22} />
                  </span>
                  <div>
                    <p className="font-bold text-ink-900">{row.t}</p>
                    <p className="text-sm text-ink-600">{row.d}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="relative">
          <div className="card overflow-hidden p-6">
            <div className="flex items-center justify-between">
              <p className="font-bold text-ink-900">Access request</p>
              <span className="chip bg-amber-50 text-amber-700 ring-1 ring-amber-200">Pending</span>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-xl bg-ink-50 p-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-ink-600 ring-1 ring-ink-100">
                <Hospital size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink-900">CityCare Diagnostics</p>
                <p className="text-xs text-ink-500">Requests access for a second opinion</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="flex flex-col items-center rounded-xl border border-ink-100 p-4">
                <FaceId size={28} className="text-brand-600" />
                <p className="mt-2 text-xs font-semibold text-ink-700">Face ID</p>
              </div>
              <div className="flex flex-col items-center rounded-xl border border-ink-100 p-4">
                <Finger size={28} className="text-brand-600" />
                <p className="mt-2 text-xs font-semibold text-ink-700">Fingerprint</p>
              </div>
            </div>
            <button className="btn-primary mt-4 w-full">Approve with biometrics</button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- Assistant */
function Assistant() {
  return (
    <section id="assistant" className="border-t border-ink-100 bg-ink-900 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-brand-300">
            <Sparkle size={15} /> Coming with AI
          </span>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
            An AI assistant that speaks human, not medical jargon
          </h2>
          <p className="mt-4 max-w-lg text-ink-300">
            MedChain’s assistant explains your reports in simple language, summarises lab results,
            reminds you about medicines and follow-ups, and helps you navigate your records — always
            complementing, never replacing, your doctor.
          </p>
          <Link to="/register" className="btn-primary mt-7 inline-flex">
            Try the assistant <Arrow size={18} />
          </Link>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
          <div className="space-y-3">
            <ChatLine who="you" text="What does my blood sugar of 132 mean?" />
            <ChatLine
              who="ai"
              text="A fasting glucose of 132 mg/dL is above the normal range (70–99). It may suggest raised blood sugar — worth discussing with your doctor. Balanced meals and activity help."
            />
            <ChatLine who="you" text="Remind me about my evening medicine." />
            <ChatLine who="ai" text="Sure — I’ll remind you to take Telmisartan 40 mg every night. 💊" />
          </div>
        </div>
      </div>
    </section>
  )
}

function ChatLine({ who, text }) {
  const isYou = who === 'you'
  return (
    <div className={`flex ${isYou ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isYou ? 'bg-brand-600 text-white' : 'bg-white/10 text-ink-100'
        }`}
      >
        {text}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------- CTA */
function CTA() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-center text-white shadow-soft sm:px-16">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-black/10 blur-2xl" />
        <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
          Take control of your health records today
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-brand-50">
          Join MedChain as a patient or register your hospital. It’s free, secure, and built around
          your consent.
        </p>
        <div className="relative mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/register" className="btn bg-white px-6 py-3 text-base font-semibold text-brand-700 hover:bg-brand-50">
            Get started free <Arrow size={18} />
          </Link>
          <Link to="/login" className="btn border border-white/40 px-6 py-3 text-base font-semibold text-white hover:bg-white/10">
            Log in
          </Link>
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- shared */
function Heading({ eyebrow, title, subtitle, align = 'center' }) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-xl'}>
      <span className="text-sm font-bold uppercase tracking-wider text-brand-600">{eyebrow}</span>
      <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 text-lg text-ink-600">{subtitle}</p>}
    </div>
  )
}
