function Header({ account, onLogout, searchQuery, onSearchChange }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <span aria-hidden="true" className="brand-mark">
            L
          </span>
          <span>
            <strong>Letters Social</strong>
            <small>MINI COMMUNITY</small>
          </span>
        </div>
        {account && (
          <label className="header-search">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              focusable="false"
            >
              <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2" />
              <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="2" />
            </svg>
            <input
              aria-label="Tìm kiếm bài viết"
              type="search"
              placeholder="Tìm kiếm bài viết..."
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </label>
        )}
        <div className="header-actions">
          <span className="community-label">
            Bảng tin lớp Ứng dụng Web
          </span>
          {account && (
            <div className="account-menu">
              <span className="account-greeting">
                Xin chào, <strong>{account.name}</strong>
              </span>
              <button
                className="logout-button"
                type="button"
                onClick={onLogout}
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
