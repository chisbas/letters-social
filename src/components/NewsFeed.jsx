import PostCard from './PostCard'

function NewsFeed({ posts, onLike, emptyMessage }) {
  return (
    <section className="feed">
      <h2>Bảng tin ({posts.length} bài viết)</h2>
      {posts.length === 0 ? (
        <p className="empty-feed">{emptyMessage}</p>
      ) : (
        posts.map((post) => (
          <PostCard key={post.id} post={post} onLike={onLike} />
        ))
      )}
    </section>
  )
}

export default NewsFeed
