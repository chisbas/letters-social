import { POST_TOPICS } from '../data/posts'

function FeedSidebar({
  posts,
  selectedTopic,
  onTopicChange,
  sortMode,
  onSortChange,
  likedOnly,
  onLikedOnlyChange,
  myPostsOnly,
  onMyPostsChange,
}) {
  const topicCounts = posts.reduce((counts, post) => {
    counts[post.topic] = (counts[post.topic] || 0) + 1
    return counts
  }, {})
  const allTopics = ['Tất cả', ...POST_TOPICS]

  return (
    <aside className="feed-sidebar" aria-label="Bộ lọc bài viết">
      <section className="sidebar-section">
        <h2>KHÁM PHÁ</h2>
        <button
          aria-pressed={sortMode === 'latest' && !likedOnly && !myPostsOnly}
          className={
            sortMode === 'latest' && !likedOnly && !myPostsOnly
              ? 'sidebar-filter is-active'
              : 'sidebar-filter'
          }
          onClick={() => onSortChange('latest')}
          type="button"
        >
          <span aria-hidden="true">◷</span>
          <span>Mới nhất</span>
        </button>
        <button
          aria-pressed={sortMode === 'popular' && !likedOnly && !myPostsOnly}
          className={
            sortMode === 'popular' && !likedOnly && !myPostsOnly
              ? 'sidebar-filter is-active'
              : 'sidebar-filter'
          }
          onClick={() => onSortChange('popular')}
          type="button"
        >
          <span aria-hidden="true">♥</span>
          <span>Nổi bật · nhiều likes</span>
        </button>
        <button
          aria-pressed={likedOnly}
          className={likedOnly ? 'sidebar-filter is-active' : 'sidebar-filter'}
          onClick={() => onLikedOnlyChange(!likedOnly)}
          type="button"
        >
          <span aria-hidden="true">♡</span>
          <span>Bài đã thích</span>
        </button>
        <button
          aria-pressed={myPostsOnly}
          className={
            myPostsOnly ? 'sidebar-filter is-active' : 'sidebar-filter'
          }
          onClick={() => onMyPostsChange(!myPostsOnly)}
          type="button"
        >
          <span aria-hidden="true">♙</span>
          <span>Bài viết của tôi</span>
        </button>
      </section>

      <section className="sidebar-section">
        <h2>CHỦ ĐỀ</h2>
        <div className="sidebar-topics">
          {allTopics.map((topic) => (
            <button
              key={topic}
              aria-pressed={selectedTopic === topic}
              className={
                selectedTopic === topic
                  ? 'sidebar-topic is-active'
                  : 'sidebar-topic'
              }
              onClick={() => onTopicChange(topic)}
              type="button"
            >
              <span>{topic}</span>
              <span className="sidebar-count">
                {topic === 'Tất cả' ? posts.length : topicCounts[topic] || 0}
              </span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  )
}

export default FeedSidebar
