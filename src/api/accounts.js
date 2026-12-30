const LOCAL_ACCOUNTS_KEY = 'letters-social:accounts'
const LOCAL_SESSION_KEY = 'letters-social:session'
const PBKDF2_ITERATIONS = 150_000

async function request(endpoint, options = {}) {
  const response = await fetch(`/api/auth/${endpoint}`, {
    credentials: 'same-origin',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  const result = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(
      result?.message ||
        'API local không khả dụng. Hãy chạy npm run dev hoặc dùng bản GitHub Pages.',
    )
  }
  if (!result || typeof result !== 'object') {
    throw new Error('API trả về dữ liệu không hợp lệ.')
  }

  return result
}

function readLocalAccounts() {
  const serializedAccounts = window.localStorage.getItem(LOCAL_ACCOUNTS_KEY)
  if (!serializedAccounts) return []

  const accounts = JSON.parse(serializedAccounts)
  if (!Array.isArray(accounts)) {
    throw new Error('Dữ liệu tài khoản trên trình duyệt không hợp lệ.')
  }
  return accounts
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  )
}

function hexToBytes(hex) {
  return Uint8Array.from(
    hex.match(/.{2}/g) || [],
    (byte) => Number.parseInt(byte, 16),
  )
}

async function hashLocalPassword(password, salt) {
  if (!window.crypto?.subtle) {
    throw new Error('Trình duyệt không hỗ trợ mã hóa mật khẩu.')
  }

  const key = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const digest = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    key,
    256,
  )
  return bytesToHex(new Uint8Array(digest))
}

function toPublicAccount(account) {
  return {
    email: account.email,
    name: account.name,
    phone: account.phone,
    avatarUrl: account.avatarUrl || 'profile-avatar.svg',
    bio: account.bio || 'Thành viên cộng đồng Letters Social.',
    course: account.course || 'Ứng dụng Web',
  }
}

async function registerInBrowser({ email, password, name, phone }) {
  const accounts = readLocalAccounts()
  const normalizedEmail = email.trim().toLowerCase()

  if (accounts.some((account) => account.email === normalizedEmail)) {
    throw new Error('Email này đã được đăng ký trên trình duyệt này.')
  }

  const salt = window.crypto.getRandomValues(new Uint8Array(16))
  const account = {
    email: normalizedEmail,
    passwordSalt: bytesToHex(salt),
    passwordHash: await hashLocalPassword(password, salt),
    name,
    phone,
    avatarUrl: 'profile-avatar.svg',
    bio: 'Đang học tập và chia sẻ cùng cộng đồng.',
    course: 'Ứng dụng Web',
  }
  window.localStorage.setItem(
    LOCAL_ACCOUNTS_KEY,
    JSON.stringify([...accounts, account]),
  )
  window.localStorage.setItem(LOCAL_SESSION_KEY, normalizedEmail)
  return toPublicAccount(account)
}

async function authenticateInBrowser(email, password) {
  const normalizedEmail = email.trim().toLowerCase()
  const account = readLocalAccounts().find(
    (savedAccount) => savedAccount.email === normalizedEmail,
  )

  if (!account) {
    throw new Error('Email hoặc mật khẩu không chính xác.')
  }

  const salt = hexToBytes(account.passwordSalt)
  const passwordHash = await hashLocalPassword(password, salt)
  if (passwordHash !== account.passwordHash) {
    throw new Error('Email hoặc mật khẩu không chính xác.')
  }

  window.localStorage.setItem(LOCAL_SESSION_KEY, normalizedEmail)
  return toPublicAccount(account)
}

export async function registerAccount(account) {
  if (!import.meta.env.DEV) return registerInBrowser(account)

  const result = await request('register', {
    method: 'POST',
    body: JSON.stringify(account),
  })
  return result.account
}

export async function authenticateAccount(email, password) {
  if (!import.meta.env.DEV) {
    return authenticateInBrowser(email, password)
  }

  const result = await request('login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return result.account
}

export async function getCurrentAccount() {
  if (!import.meta.env.DEV) {
    const email = window.localStorage.getItem(LOCAL_SESSION_KEY)
    if (!email) return null

    const account = readLocalAccounts().find(
      (savedAccount) => savedAccount.email === email,
    )
    return account ? toPublicAccount(account) : null
  }

  const result = await request('session')
  return result.account
}

export async function clearSession() {
  if (!import.meta.env.DEV) {
    window.localStorage.removeItem(LOCAL_SESSION_KEY)
    return
  }

  await request('logout', { method: 'POST' })
}
