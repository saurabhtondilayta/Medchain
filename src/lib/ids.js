// Human-friendly, collision-resistant ID generation for MedChain entities.

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no confusing chars (0/O, 1/I)

function randomBlock(len = 6) {
  let out = ''
  for (let i = 0; i < len; i++) {
    out += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  }
  return out
}

export function patientId() {
  return `PT-${randomBlock(4)}-${randomBlock(4)}`
}

export function hospitalId() {
  return `HS-${randomBlock(4)}-${randomBlock(4)}`
}

export function recordId() {
  return `REC-${randomBlock(6)}`
}

export function requestId() {
  return `REQ-${randomBlock(6)}`
}

export function uid(prefix = 'ID') {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${randomBlock(3)}`
}

// 6-digit OTP for the (simulated) email + mobile verification.
export function otp() {
  return String(Math.floor(100000 + Math.random() * 900000))
}
