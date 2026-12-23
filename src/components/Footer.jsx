import { useRef, useState } from 'react'

function Footer() {
  const feedbackRef = useRef(null)
  const [notice, setNotice] = useState('')

  function handleFeedbackSubmit(event) {
    event.preventDefault()
    const feedback = feedbackRef.current.value
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim()

    if (!feedback) {
      setNotice('Vui lòng nhập góp ý trước khi gửi.')
      return
    }

    setNotice('Cảm ơn bạn, góp ý đã được ghi nhận.')
    feedbackRef.current.value = ''
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>© 2026 Letters Social Mini</p>
        <form className="feedback-form" onSubmit={handleFeedbackSubmit}>
          <label className="visually-hidden" htmlFor="quick-feedback">
            Góp ý nhanh
          </label>
          <input
            id="quick-feedback"
            ref={feedbackRef}
            placeholder="Góp ý nhanh cho lớp học..."
            type="text"
          />
          <button className="secondary-button" type="submit">
            Gửi góp ý
          </button>
        </form>
        {notice && <p className="feedback-notice" role="status">{notice}</p>}
      </div>
    </footer>
  )
}

export default Footer
