function PostCard({ post, onLike }) {
  console.log('Render PostCard:', post.id)

  return (
    <article className="post-card">
      <div className="post-meta">
        <strong>{post.author}</strong>
        <span>{post.time}</span>
      </div>
      <p className="post-content">{post.content}</p>
      <div className="post-actions">
        <span>{post.likes} lượt thích</span>
        <button
          className={post.liked ? 'like-button is-liked' : 'like-button'}
          type="button"
          aria-pressed={post.liked}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? 'Hủy thích' : 'Thích'}
        </button>
      </div>
    </article>
  )
}

export default PostCard
