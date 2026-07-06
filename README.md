# MedChain 🩺⛓️

A blockchain-enabled digital healthcare record management platform. MedChain unifies a
patient's prescriptions, lab reports, scans, discharge summaries and bills into one
secure, patient-owned profile — shared only with explicit, multi-factor consent and
recorded on an immutable audit ledger.

This is a fully working, **self-contained frontend demo**: it runs entirely in the
browser with `localStorage` as its database, so there are no API keys or backend
servers to configure. The architecture is deliberately structured so the data layer
(`src/lib/store.js`) can later be swapped for a real REST/Supabase backend.

## Features

- **Two account types** — Patient and Hospital, each with its own portal.
- **OTP verification** — registration verifies mobile + email with a 6-digit code
  (shown on-screen in demo mode) before a unique global ID is issued.
- **Unique IDs** — every patient gets a `PT-XXXX-XXXX` ID; every hospital an
  `HS-XXXX-XXXX` ID.
- **Record management** — hospitals upload six record types directly to a patient's
  profile; patients browse, search and filter them.
- **Consent-based access** — hospitals request access; patients approve with
  **multi-factor authentication** (password + simulated facial/fingerprint scan).
  Patients can revoke access any time.
- **Immutable audit ledger** — every upload, request and consent decision becomes a
  hash-linked block. Tampering with any block invalidates the chain (verified live).
- **AI Health Assistant** — explains reports in plain language, flags out-of-range lab
  values, and answers general health questions. Complements, not replaces, a doctor.
- **Beautiful, responsive UI** — built with React + Tailwind, works on mobile and
  desktop.

## Tech stack

- React 18 + Vite
- React Router 6
- Tailwind CSS 3

## Getting started

```bash
cd medchain
npm install
npm run dev
```

Then open the URL Vite prints (default <http://localhost:5174>).

### Demo accounts

| Role     | Email                  | Password      |
| -------- | ---------------------- | ------------- |
| Patient  | `patient@medchain.app` | `patient123`  |
| Hospital | `hospital@medchain.app`| `hospital123` |

Or click **"Demo patient" / "Demo hospital"** on the login page to auto-fill.

### Try the full flow

1. Log in as the **hospital** → **Upload Record** → paste the patient's ID
   (find it on the patient's Profile page, e.g. seeded patient) → upload.
2. As the hospital, **Request Access** to that patient.
3. Log in as the **patient** → **Access Requests** → **Approve** → complete the
   password + biometric MFA.
4. Back as the hospital, open the approved request → **View records**.
5. Check the patient's **Audit Ledger** — every step is recorded as a verified block.

## Project structure

```
src/
  lib/         store (localStorage DB), blockchain, ai, ids
  context/     AuthContext
  components/  UI kit, layout, ledger, AI chat, MFA modal
  pages/       landing, auth, patient/*, hospital/*
```

## Notes

- Data lives in your browser only. Use **Profile → Reset everything** to restore the
  original seed data.
- The blockchain hash and biometric scan are simulated for the demo; the structure
  mirrors a production system (off-chain encrypted documents, on-chain hash anchoring).
