import { useState } from 'react'

function PostCard({ post, onLike }) {
  const [expanded, setExpanded] = useState(false)
  const isLongPost = post.content.length > 120

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author">
          <span aria-hidden="true" className="avatar">
            {post.author.charAt(0).toUpperCase()}
          </span>
          <div>
            <strong>{post.author}</strong>
            {post.topic && <span className="topic-badge">{post.topic}</span>}
          </div>
        </div>
        {post.time && <span>{post.time}</span>}
      </div>
      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : `${post.content.slice(0, 120)}...`}
      </p>
      {post.location && (
        <p className="post-location">
          <span aria-hidden="true">📍</span> Có vị trí đính kèm
        </p>
      )}
      {isLongPost && (
        <button
          className="read-more-button"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((isExpanded) => !isExpanded)}
        >
          {expanded ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
      <div className="post-actions">
        <button
          className={post.liked ? 'like-button is-liked' : 'like-button'}
          type="button"
          aria-pressed={post.liked}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? '❤️ Đã thích' : '♡ Thích'} ({post.likes})
        </button>
      </div>
    </article>
  )
}

export default PostCard
