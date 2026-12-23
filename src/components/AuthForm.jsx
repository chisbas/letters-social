import { useState } from 'react'
import { authenticateAccount, registerAccount } from '../api/accounts'

function sanitizeText(value) {
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254
}

function AuthForm({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isRegistering = mode === 'register'

  function changeMode(nextMode) {
    setMode(nextMode)
    setErrors({})
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const cleanEmail = email.trim().toLowerCase()
    const cleanName = sanitizeText(name)
    const cleanPhone = phone.replace(/[^\d+]/g, '')
    const nextErrors = {}

    if (!validateEmail(cleanEmail)) {
      nextErrors.email = 'Vui lòng nhập địa chỉ email hợp lệ.'
    }

    if (!password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu.'
    } else if (isRegistering && (password.length < 8 || password.length > 128)) {
      nextErrors.password = 'Mật khẩu cần từ 8 đến 128 ký tự.'
    }

    if (isRegistering) {
      if (cleanName.length < 2) {
        nextErrors.name = 'Tên cần có ít nhất 2 ký tự.'
      } else if (cleanName.length > 60) {
        nextErrors.name = 'Tên không được vượt quá 60 ký tự.'
      }

      if (!/^(?:\+?84|0)\d{9}$/.test(cleanPhone)) {
        nextErrors.phone = 'Vui lòng nhập số điện thoại Việt Nam hợp lệ.'
      }
    }

    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setIsSubmitting(true)
    try {
      const account = isRegistering
        ? await registerAccount({
            email: cleanEmail,
            password,
            name: cleanName,
            phone: cleanPhone,
          })
        : await authenticateAccount(cleanEmail, password)

      onLogin(account)
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'Không thể xử lý yêu cầu. Vui lòng thử lại.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-heading">
        <span className="eyebrow">CỘNG ĐỒNG HỌC TẬP</span>
        <h2 id="auth-title">
          {isRegistering ? 'Tạo tài khoản mới' : 'Chào mừng trở lại'}
        </h2>
        <p>
          {isRegistering
            ? 'Tham gia chia sẻ và kết nối cùng lớp học.'
            : 'Đăng nhập để chia sẻ bài viết cùng mọi người.'}
        </p>
      </div>

      <div className="auth-tabs" role="tablist" aria-label="Tài khoản">
        <button
          aria-selected={!isRegistering}
          className={!isRegistering ? 'auth-tab is-active' : 'auth-tab'}
          onClick={() => changeMode('login')}
          role="tab"
          type="button"
        >
          Đăng nhập
        </button>
        <button
          aria-selected={isRegistering}
          className={isRegistering ? 'auth-tab is-active' : 'auth-tab'}
          onClick={() => changeMode('register')}
          role="tab"
          type="button"
        >
          Tạo tài khoản
        </button>
      </div>

      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        {isRegistering && (
          <div className="form-group">
            <label htmlFor="account-name">Họ và tên</label>
            <input
              autoComplete="name"
              id="account-name"
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
              placeholder="Nguyễn Văn An"
              value={name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <small className="error-text" id="name-error" role="alert">
                {errors.name}
              </small>
            )}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="account-email">Email</label>
          <input
            autoComplete="email"
            id="account-email"
            maxLength={254}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="ban@example.com"
            type="email"
            value={email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
          />
          {errors.email && (
            <small className="error-text" id="email-error" role="alert">
              {errors.email}
            </small>
          )}
        </div>

        {isRegistering && (
          <div className="form-group">
            <label htmlFor="account-phone">Số điện thoại</label>
            <input
              autoComplete="tel"
              id="account-phone"
              inputMode="tel"
              maxLength={20}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="0912 345 678"
              type="tel"
              value={phone}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
            />
            {errors.phone && (
              <small className="error-text" id="phone-error" role="alert">
                {errors.phone}
              </small>
            )}
          </div>
        )}

        <div className="form-group">
          <label htmlFor="account-password">Mật khẩu</label>
          <input
            autoComplete={isRegistering ? 'new-password' : 'current-password'}
            id="account-password"
            maxLength={128}
            onChange={(event) => setPassword(event.target.value)}
            placeholder={isRegistering ? 'Tối thiểu 8 ký tự' : 'Nhập mật khẩu'}
            type="password"
            value={password}
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
          />
          {errors.password && (
            <small className="error-text" id="password-error" role="alert">
              {errors.password}
            </small>
          )}
        </div>

        {formError && (
          <p className="form-notice is-error" role="alert">
            {formError}
          </p>
        )}
        <button className="primary-button auth-submit" disabled={isSubmitting}>
          {isSubmitting
            ? 'Đang xử lý...'
            : isRegistering
              ? 'Tạo tài khoản'
              : 'Đăng nhập'}
        </button>
      </form>

      <p className="storage-note">
        Local lưu trong accounts.js; bản GitHub Pages lưu trong trình duyệt này.
      </p>
    </section>
  )
}

export default AuthForm
