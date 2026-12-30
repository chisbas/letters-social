function getAvatarUrl(avatarUrl) {
  if (typeof avatarUrl !== 'string' || !avatarUrl.trim()) {
    return `${import.meta.env.BASE_URL}profile-avatar.svg`
  }

  if (/^https?:\/\//i.test(avatarUrl) || avatarUrl.startsWith('data:image/')) {
    return avatarUrl
  }

  return `${import.meta.env.BASE_URL}${avatarUrl.replace(/^\/+/, '')}`
}

function ProfileSidebar({ account, posts, onShowAllPosts }) {
  const ownPosts = posts.filter(
    (post) =>
      post.authorEmail === account.email || post.author === account.name,
  )
  const recentPosts = ownPosts.slice(0, 3)

  return (
    <aside className="profile-sidebar" aria-label="Trang cá nhân">
      <section className="profile-card">
        <div className="profile-cover" aria-hidden="true" />
        <img
          alt={`Ảnh đại diện của ${account.name}`}
          className="profile-avatar"
          src={getAvatarUrl(account.avatarUrl)}
        />
        <div className="profile-card-content">
          <h2>{account.name}</h2>
          <p className="profile-bio">
            {account.bio || 'Thành viên cộng đồng Letters Social.'}
          </p>
          <dl className="profile-details">
            <div>
              <dt>Email</dt>
              <dd>{account.email}</dd>
            </div>
            {account.phone && (
              <div>
                <dt>Điện thoại</dt>
                <dd>{account.phone}</dd>
              </div>
            )}
            {account.course && (
              <div>
                <dt>Lớp học</dt>
                <dd>{account.course}</dd>
              </div>
            )}
          </dl>
          <p className="profile-post-count">
            <strong>{ownPosts.length}</strong> bài viết đã đăng
          </p>
        </div>
      </section>

      <section className="profile-posts">
        <div className="profile-posts-heading">
          <h2>Bài viết của tôi</h2>
          <span>{ownPosts.length}</span>
        </div>
        {recentPosts.length > 0 ? (
          <ul>
            {recentPosts.map((post) => (
              <li key={post.id}>
                <span className="profile-post-topic">{post.topic}</span>
                <p>{post.content}</p>
                <span className="profile-post-likes">♥ {post.likes}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="profile-empty-posts">
            Bài viết bạn đăng sẽ xuất hiện tại đây.
          </p>
        )}
        {ownPosts.length > recentPosts.length && (
          <button
            className="profile-all-posts"
            onClick={onShowAllPosts}
            type="button"
          >
            Xem tất cả bài viết
          </button>
        )}
      </section>
    </aside>
  )
}

export default ProfileSidebar
