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
        <button type="button" onClick={() => onLike(post.id)}>
          Thích
        </button>
      </div>
    </article>
  )
}

export default PostCard
