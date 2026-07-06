// A lightweight, synchronous blockchain simulation used to build an immutable
// audit trail of every record upload, access request, and consent decision.
//
// Each block links to the previous block via its hash, so any tampering with a
// historical block invalidates every block after it — exactly how a real chain
// behaves. The hash here is a fast non-cryptographic digest rendered as 64 hex
// chars so it *looks and behaves* like a real ledger for the demo.

function cyrb64(str, seed = 0) {
  let h1 = 0xdeadbeef ^ seed
  let h2 = 0x41c6ce57 ^ seed
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507)
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  return [h2 >>> 0, h1 >>> 0]
}

// Produce a deterministic 64-char hex digest from any string.
export function sha(input) {
  const str = typeof input === 'string' ? input : JSON.stringify(input)
  const parts = []
  for (let i = 0; i < 4; i++) {
    const [a, b] = cyrb64(str, i * 0x9e3779b1)
    parts.push(a.toString(16).padStart(8, '0'))
    parts.push(b.toString(16).padStart(8, '0'))
  }
  return parts.join('')
}

export const GENESIS_HASH = '0'.repeat(64)

export function makeBlock({ index, prevHash, action, actor, summary, data }) {
  const timestamp = new Date().toISOString()
  const nonce = Math.floor(Math.random() * 1e9)
  const payload = { index, prevHash, action, actor, summary, data, timestamp, nonce }
  const hash = sha(payload)
  return { ...payload, hash }
}

// Re-derive each hash and confirm prevHash links are intact.
export function verifyChain(chain = []) {
  for (let i = 0; i < chain.length; i++) {
    const b = chain[i]
    const expectedPrev = i === 0 ? GENESIS_HASH : chain[i - 1].hash
    if (b.prevHash !== expectedPrev) return { valid: false, brokenAt: i, reason: 'broken link' }
    const { hash, ...rest } = b
    if (sha(rest) !== hash) return { valid: false, brokenAt: i, reason: 'tampered block' }
  }
  return { valid: true, brokenAt: -1 }
}

export function shortHash(h = '') {
  if (!h) return ''
  return `${h.slice(0, 8)}…${h.slice(-6)}`
}
