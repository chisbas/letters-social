import { useEffect, useState } from 'react'
import AuthForm from './components/AuthForm'
import CreatePostForm from './components/CreatePostForm'
import Footer from './components/Footer'
import Header from './components/Header'
import NewsFeed from './components/NewsFeed'
import { clearSession, getCurrentAccount } from './api/accounts'
import { initialPosts, POST_TOPICS } from './data/posts'

const POSTS_STORAGE_KEY = 'letters-social:posts'

function isStoredPost(post) {
  return (
    post !== null &&
    typeof post === 'object' &&
    Number.isFinite(post.id) &&
    typeof post.author === 'string' &&
    typeof post.time === 'string' &&
    typeof post.content === 'string' &&
    POST_TOPICS.includes(post.topic) &&
    Number.isInteger(post.likes) &&
    post.likes >= 0 &&
    typeof post.liked === 'boolean'
  )
}

function readStoredPosts() {
  try {
    const savedPosts = window.localStorage.getItem(POSTS_STORAGE_KEY)
    if (savedPosts === null) return { posts: initialPosts, error: '' }

    const parsedPosts = JSON.parse(savedPosts)
    if (Array.isArray(parsedPosts) && parsedPosts.every(isStoredPost)) {
      return { posts: parsedPosts, error: '' }
    }

    return {
      posts: initialPosts,
      error: 'Dữ liệu bài viết đã lưu không hợp lệ. Đang dùng dữ liệu mẫu.',
    }
  } catch {
    return {
      posts: initialPosts,
      error: 'Không thể đọc dữ liệu bài viết đã lưu. Đang dùng dữ liệu mẫu.',
    }
  }
}

function App() {
  const [restoredPosts] = useState(readStoredPosts)
  const [posts, setPosts] = useState(restoredPosts.posts)
  const [postStorageError, setPostStorageError] = useState(restoredPosts.error)
  const [showFeed, setShowFeed] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState('Tất cả')
  const [likedOnly, setLikedOnly] = useState(false)
  const [account, setAccount] = useState(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const filteredPosts = posts.filter(
    (post) =>
      (selectedTopic === 'Tất cả' || post.topic === selectedTopic) &&
      (!likedOnly || post.liked),
  )

  function savePosts(nextPosts) {
    try {
      window.localStorage.setItem(
        POSTS_STORAGE_KEY,
        JSON.stringify(nextPosts),
      )
      setPostStorageError('')
    } catch {
      setPostStorageError(
        'Không thể lưu bài viết vào trình duyệt. Các thay đổi có thể mất khi tải lại trang.',
      )
    }
  }

  useEffect(() => {
    let isCurrent = true

    getCurrentAccount()
      .then((currentAccount) => {
        if (isCurrent) setAccount(currentAccount)
      })
      .catch((error) => {
        if (isCurrent) {
          setSessionError(
            error instanceof Error
              ? error.message
              : 'Không thể kết nối API tài khoản local.',
          )
        }
      })
      .finally(() => {
        if (isCurrent) setIsCheckingSession(false)
      })

    return () => {
      isCurrent = false
    }
  }, [])

  function handleLike(id) {
    const nextPosts = posts.map((post) =>
      post.id === id
        ? {
            ...post,
            liked: !post.liked,
            likes: post.likes + (post.liked ? -1 : 1),
          }
        : post,
    )
    setPosts(nextPosts)
    savePosts(nextPosts)
  }

  function handleAddPost(postData) {
    const now = new Date()
    const newPost = {
      id: Date.now(),
      ...postData,
      time: now.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      likes: 0,
      liked: false,
    }

    const nextPosts = [newPost, ...posts]
    setPosts(nextPosts)
    savePosts(nextPosts)
  }

  function handleLogin(nextAccount) {
    setAccount(nextAccount)
    setSessionError('')
  }

  async function handleLogout() {
    try {
      await clearSession()
      setAccount(null)
      setSessionError('')
    } catch (error) {
      setSessionError(
        error instanceof Error
          ? error.message
          : 'Không thể đăng xuất. Vui lòng thử lại.',
      )
    }
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

  return (
    <>
      <Header account={account} onLogout={handleLogout} />
      <main className="page">
        {postStorageError && (
          <p className="form-notice is-error" role="alert">
            {postStorageError}
          </p>
        )}
        {isCheckingSession ? (
          <div className="loading-panel" role="status">
            Đang kiểm tra phiên đăng nhập...
          </div>
        ) : account ? (
          <>
            {sessionError && (
              <p className="form-notice is-error" role="alert">
                {sessionError}
              </p>
            )}
            <button
              className="secondary-button form-toggle"
              type="button"
              aria-expanded={showForm}
              onClick={() => setShowForm((isVisible) => !isVisible)}
            >
              {showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
            </button>
            {showForm && (
              <CreatePostForm
                authorName={account.name}
                onAddPost={handleAddPost}
              />
            )}
            <div className="feed-toolbar">
              <div>
                <span className="eyebrow">TIN MỚI NHẤT</span>
                <p>Những chia sẻ từ cộng đồng lớp học</p>
              </div>
              <button
                className="secondary-button"
                type="button"
                onClick={() => setShowFeed((isVisible) => !isVisible)}
              >
                {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
              </button>
            </div>
            {showFeed && (
              <>
                <div className="feed-filters">
                  <label htmlFor="topic-filter">Chủ đề:</label>
                  <select
                    id="topic-filter"
                    value={selectedTopic}
                    onChange={(event) => setSelectedTopic(event.target.value)}
                  >
                    <option value="Tất cả">Tất cả</option>
                    {POST_TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                  <label className="liked-filter">
                    <input
                      type="checkbox"
                      checked={likedOnly}
                      onChange={(event) => setLikedOnly(event.target.checked)}
                    />
                    Chỉ xem bài đã thích
                  </label>
                </div>
                <NewsFeed posts={filteredPosts} onLike={handleLike} />
              </>
            )}
          </>
        ) : (
          <>
            {sessionError && (
              <p className="form-notice is-error session-error" role="alert">
                {sessionError}
              </p>
            )}
            <AuthForm onLogin={handleLogin} />
            <section className="welcome-panel">
              <span className="eyebrow">LETTERS SOCIAL MINI</span>
              <h2>Nơi những ý tưởng nhỏ cùng lớn lên.</h2>
              <p>
                Đăng nhập để chia sẻ hành trình học tập, khám phá React và kết
                nối với bạn bè trong lớp.
              </p>
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  )
}

export default App
