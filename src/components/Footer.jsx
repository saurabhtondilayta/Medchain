import Logo from './Logo.jsx'

export default function Footer() {
  return (
    <footer className="border-t border-ink-800 bg-ink-900 text-ink-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-400">
            Blockchain-secured medical records, owned and controlled by patients — accessible to
            care teams only with explicit consent.
          </p>
        </div>
        <FooterCol
          title="Platform"
          links={['Patient records', 'Hospital uploads', 'Consent & access', 'Audit ledger']}
        />
        <FooterCol
          title="Company"
          links={['About', 'Security', 'Privacy', 'Contact']}
        />
        <FooterCol
          title="Resources"
          links={['Documentation', 'For hospitals', 'For patients', 'Help center']}
        />
      </div>
      <div className="border-t border-ink-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-ink-500 sm:flex-row">
          <p>© {new Date().getFullYear()} MedChain. A consent-first healthcare records platform.</p>
          <p className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand-400" />
            Demo build — data is stored locally in your browser.
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }) {
  return (
    <div>
      <h4 className="mb-4 text-sm font-semibold text-white">{title}</h4>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l}>
            <a href="#" className="text-sm text-ink-400 transition hover:text-brand-300">
              {l}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
