function Header({ account, onLogout }) {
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
