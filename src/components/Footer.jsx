import { useRef, useState } from "react";

const socialLinks = [
  {
    name: "Facebook",
    href: "https://www.facebook.com/",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path
          fill="currentColor"
          d="M13.4 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V4a22 22 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3H10v8h3.4Z"
        />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <rect
          x="3.25"
          y="3.25"
          width="17.5"
          height="17.5"
          rx="5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle
          cx="12"
          cy="12"
          r="4"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <circle cx="17.7" cy="6.4" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    href: "https://www.tiktok.com/",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path
          d="M14 4v10.2a3.3 3.3 0 1 1-2.6-3.2V8.3a6.5 6.5 0 1 0 5.8 6.5V9.2a8.1 8.1 0 0 0 3.1 1V7a5 5 0 0 1-4.1-3H14Z"
          fill="currentColor"
        />
      </svg>
    ),
  },
];

function Footer({ children }) {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");
  const hasMap = Boolean(children);

  function handleFeedbackSubmit(event) {
    event.preventDefault();
    const feedback = feedbackRef.current.value
      .replace(/<[^>]*>/g, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!feedback) {
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setNotice("Cảm ơn bạn, góp ý đã được ghi nhận.");
    feedbackRef.current.value = "";
  }

  return (
    <footer className="footer">
      <div className={hasMap ? "footer-inner has-map" : "footer-inner"}>
        {children}
        <div className="footer-info">
          <p>© 2026 Letters Social Mini</p>
          <div className="footer-dev">
            <strong>DEV</strong>
            <div className="footer-dev-links">
              <a
                href="https://github.com/chisbas/letters-social"
                className="footer-link"
              >
                GitHub
              </a>
              <div className="footer-socials" aria-label="Mạng xã hội">
                {socialLinks.map(({ name, href, icon }) => (
                  <a
                    key={name}
                    aria-label={name}
                    className="footer-social-link"
                    href={href}
                    rel="noreferrer"
                    target="_blank"
                    title={name}
                  >
                    {icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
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
  );
}

export default Footer;
