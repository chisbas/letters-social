import { Buffer } from 'node:buffer'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const accountsFile = fileURLToPath(
  new URL('./src/data/accounts.js', import.meta.url),
)
const accountsPrefix = 'export const accounts = '
const sessionCookieName = 'letters_social_session'
const sessions = new Map()
let accountOperations = Promise.resolve()

function sendJson(response, statusCode, payload, headers = {}) {
  response.statusCode = statusCode
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  for (const [name, value] of Object.entries(headers)) {
    response.setHeader(name, value)
  }
  response.end(JSON.stringify(payload))
}

function readJsonBody(request) {
  return new Promise((resolve, reject) => {
    let body = ''
    let hasExceededLimit = false

    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      if (hasExceededLimit) return
      body += chunk
      if (body.length > 16_384) {
        hasExceededLimit = true
        reject(Object.assign(new Error('Yêu cầu quá lớn.'), { statusCode: 413 }))
      }
    })
    request.on('end', () => {
      if (hasExceededLimit) return
      try {
        resolve(JSON.parse(body))
      } catch {
        reject(
          Object.assign(new Error('Dữ liệu gửi lên không hợp lệ.'), {
            statusCode: 400,
          }),
        )
      }
    })
    request.on('error', reject)
  })
}

async function readObjectBody(request) {
  const payload = await readJsonBody(request)
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw Object.assign(new Error('Dữ liệu gửi lên không hợp lệ.'), {
      statusCode: 400,
    })
  }
  return payload
}

async function readAccounts() {
  let source
  try {
    source = await readFile(accountsFile, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }

  if (!source.startsWith(accountsPrefix) || !source.trimEnd().endsWith(';')) {
    throw new Error('src/data/accounts.js không đúng định dạng dữ liệu.')
  }

  const serializedAccounts = source
    .slice(accountsPrefix.length)
    .trimEnd()
    .slice(0, -1)
    .trim()
  const accounts = JSON.parse(serializedAccounts)
  if (!Array.isArray(accounts)) {
    throw new Error('Danh sách tài khoản trong src/data/accounts.js không hợp lệ.')
  }

  return accounts
}

async function writeAccounts(accounts) {
  const temporaryFile = `${accountsFile}.${randomBytes(8).toString('hex')}.tmp`
  await writeFile(
    temporaryFile,
    `${accountsPrefix}${JSON.stringify(accounts, null, 2)};\n`,
    'utf8',
  )
  await rename(temporaryFile, accountsFile)
}

function serializeAccountOperation(operation) {
  const result = accountOperations.then(operation)
  accountOperations = result.then(
    () => undefined,
    () => undefined,
  )
  return result
}

function sanitizeText(value) {
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

function validateRegistration(payload) {
  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : ''
  const password = typeof payload.password === 'string' ? payload.password : ''
  const name = typeof payload.name === 'string' ? sanitizeText(payload.name) : ''
  const phone =
    typeof payload.phone === 'string'
      ? payload.phone.replace(/[^\d+]/g, '')
      : ''

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw Object.assign(new Error('Vui lòng nhập địa chỉ email hợp lệ.'), {
      statusCode: 400,
    })
  }
  if (password.length < 8 || password.length > 128) {
    throw Object.assign(new Error('Mật khẩu cần từ 8 đến 128 ký tự.'), {
      statusCode: 400,
    })
  }
  if (name.length < 2 || name.length > 60) {
    throw Object.assign(new Error('Tên cần từ 2 đến 60 ký tự.'), {
      statusCode: 400,
    })
  }
  if (!/^(?:\+?84|0)\d{9}$/.test(phone)) {
    throw Object.assign(
      new Error('Vui lòng nhập số điện thoại Việt Nam hợp lệ.'),
      { statusCode: 400 },
    )
  }

  return { email, password, name, phone }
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

function createPasswordHash(password) {
  const salt = randomBytes(16).toString('hex')
  const passwordHash = scryptSync(password, salt, 64).toString('hex')
  return { passwordSalt: salt, passwordHash }
}

function verifyPassword(password, account) {
  const candidateHash = scryptSync(password, account.passwordSalt, 64)
  const savedHash = Buffer.from(account.passwordHash, 'hex')
  return (
    savedHash.length === candidateHash.length &&
    timingSafeEqual(savedHash, candidateHash)
  )
}

function getSessionId(request) {
  const cookieHeader = request.headers.cookie || ''
  const sessionCookie = cookieHeader
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${sessionCookieName}=`))

  return sessionCookie?.slice(sessionCookieName.length + 1) || ''
}

function sessionCookie(value, maxAge) {
  return `${sessionCookieName}=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`
}

function createSession(account, response) {
  const sessionId = randomBytes(32).toString('hex')
  sessions.set(sessionId, toPublicAccount(account))
  response.setHeader('Set-Cookie', sessionCookie(sessionId, 86_400))
  return toPublicAccount(account)
}

function localAccountsApi() {
  return {
    name: 'local-accounts-api',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const pathname = new URL(request.url || '/', 'http://localhost').pathname
        if (!pathname.startsWith('/api/')) {
          next()
          return
        }

        try {
          if (pathname === '/api/auth/session' && request.method === 'GET') {
            const account = sessions.get(getSessionId(request)) || null
            sendJson(response, 200, { account })
            return
          }

          if (pathname === '/api/auth/logout' && request.method === 'POST') {
            sessions.delete(getSessionId(request))
            sendJson(
              response,
              200,
              { success: true },
              { 'Set-Cookie': sessionCookie('', 0) },
            )
            return
          }

          if (pathname === '/api/auth/register' && request.method === 'POST') {
            const payload = await readObjectBody(request)
            const registration = validateRegistration(payload)
            const account = await serializeAccountOperation(async () => {
              const accounts = await readAccounts()
              if (accounts.some((savedAccount) => savedAccount.email === registration.email)) {
                throw Object.assign(new Error('Email này đã được đăng ký.'), {
                  statusCode: 409,
                })
              }

              const savedAccount = {
                email: registration.email,
                ...createPasswordHash(registration.password),
                name: registration.name,
                phone: registration.phone,
                avatarUrl: 'profile-avatar.svg',
                bio: 'Đang học tập và chia sẻ cùng cộng đồng.',
                course: 'Ứng dụng Web',
              }
              await writeAccounts([...accounts, savedAccount])
              return savedAccount
            })

            const publicAccount = createSession(account, response)
            sendJson(response, 201, { account: publicAccount })
            return
          }

          if (pathname === '/api/auth/login' && request.method === 'POST') {
            const payload = await readObjectBody(request)
            const email =
              typeof payload.email === 'string'
                ? payload.email.trim().toLowerCase()
                : ''
            const password =
              typeof payload.password === 'string' ? payload.password : ''
            const accounts = await readAccounts()
            const account = accounts.find(
              (savedAccount) => savedAccount.email === email,
            )

            if (
              !account ||
              password.length > 128 ||
              !verifyPassword(password, account)
            ) {
              throw Object.assign(
                new Error('Email hoặc mật khẩu không chính xác.'),
                { statusCode: 401 },
              )
            }

            const publicAccount = createSession(account, response)
            sendJson(response, 200, { account: publicAccount })
            return
          }

          sendJson(response, 404, { message: 'Không tìm thấy API.' })
        } catch (error) {
          if (error.statusCode) {
            sendJson(response, error.statusCode, { message: error.message })
            return
          }

          console.error('Local accounts API error:', error)
          sendJson(response, 500, {
            message: 'Lỗi API local. Kiểm tra terminal để biết thêm chi tiết.',
          })
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), localAccountsApi()],
  base: '/letters-social/',
})
