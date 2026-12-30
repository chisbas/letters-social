import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import AuthForm from './components/AuthForm'
import CreatePostForm from './components/CreatePostForm'
import FeedSidebar from './components/FeedSidebar'
import Footer from './components/Footer'
import Header from './components/Header'
import NewsFeed from './components/NewsFeed'
import ProfileSidebar from './components/ProfileSidebar'
import ScrollToTopButton from './components/ScrollToTopButton'
import { clearSession, getCurrentAccount } from './api/accounts'
import { initialPosts, POST_TOPICS } from './data/posts'
import { getPosts, sendPost } from './services/postService'

const MapView = lazy(() => import('./components/MapView'))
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
    typeof post.liked === 'boolean' &&
    (post.authorEmail === undefined || typeof post.authorEmail === 'string') &&
    (post.location === undefined ||
      (post.location !== null &&
        typeof post.location === 'object' &&
        Number.isFinite(post.location.lng) &&
        post.location.lng >= -180 &&
        post.location.lng <= 180 &&
        Number.isFinite(post.location.lat) &&
        post.location.lat >= -90 &&
        post.location.lat <= 90))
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

function isApiPost(post) {
  return typeof post.id === 'string' && post.id.startsWith('api-')
}

function mergeApiPosts(currentPosts, apiPosts) {
  return [...currentPosts.filter((post) => !isApiPost(post)), ...apiPosts]
}

function normalizeSearchText(value) {
  return value
    .toLocaleLowerCase('vi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
}

function App() {
  const [restoredPosts] = useState(readStoredPosts)
  const [posts, setPosts] = useState(restoredPosts.posts)
  const postsRef = useRef(restoredPosts.posts)
  const [postStorageError, setPostStorageError] = useState(restoredPosts.error)
  const [showFeed, setShowFeed] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [postLocation, setPostLocation] = useState(null)
  const [selectedTopic, setSelectedTopic] = useState('Tất cả')
  const [likedOnly, setLikedOnly] = useState(false)
  const [myPostsOnly, setMyPostsOnly] = useState(false)
  const [sortMode, setSortMode] = useState('latest')
  const [searchQuery, setSearchQuery] = useState('')
  const [account, setAccount] = useState(null)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [isLoadingPosts, setIsLoadingPosts] = useState(true)
  const [postLoadError, setPostLoadError] = useState('')
  const [isSendingPost, setIsSendingPost] = useState(false)
  const [sendPostError, setSendPostError] = useState('')
  const normalizedSearchQuery = normalizeSearchText(searchQuery.trim())
  const filteredPosts = posts.filter(
    (post) =>
      (selectedTopic === 'Tất cả' || post.topic === selectedTopic) &&
      (!likedOnly || post.liked) &&
      (!myPostsOnly ||
        post.authorEmail === account?.email ||
        post.author === account?.name) &&
      (!normalizedSearchQuery ||
        normalizeSearchText(
          `${post.author} ${post.topic} ${post.content}`,
        ).includes(normalizedSearchQuery)),
  )
  const displayedPosts = [...filteredPosts].sort((first, second) =>
    sortMode === 'popular' ? second.likes - first.likes : 0,
  )

  function savePosts(nextPosts) {
    try {
      const storedPosts = nextPosts
        .filter((post) => !isApiPost(post))
        .map((post) => {
          const storedPost = { ...post }
          delete storedPost.location
          return storedPost
        })
      window.localStorage.setItem(
        POSTS_STORAGE_KEY,
        JSON.stringify(storedPosts),
      )
      setPostStorageError('')
    } catch {
      setPostStorageError(
        'Không thể lưu bài viết vào trình duyệt. Các thay đổi có thể mất khi tải lại trang.',
      )
    }
  }

  async function loadApiPosts(signal) {
    setIsLoadingPosts(true)
    setPostLoadError('')

    try {
      const apiPosts = await getPosts(signal)
      const nextPosts = mergeApiPosts(postsRef.current, apiPosts)
      postsRef.current = nextPosts
      setPosts(nextPosts)
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) {
        setPostLoadError(
          error instanceof Error ? error.message : 'Không tải được bài viết',
        )
      }
    } finally {
      if (!signal?.aborted) setIsLoadingPosts(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    async function loadInitialPosts() {
      try {
        const apiPosts = await getPosts(controller.signal)
        if (!controller.signal.aborted) {
          const nextPosts = mergeApiPosts(postsRef.current, apiPosts)
          postsRef.current = nextPosts
          setPosts(nextPosts)
        }
      } catch (error) {
        if (
          !controller.signal.aborted &&
          !(error instanceof Error && error.name === 'AbortError')
        ) {
          setPostLoadError(
            error instanceof Error ? error.message : 'Không tải được bài viết',
          )
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingPosts(false)
      }
    }

    loadInitialPosts()
    return () => controller.abort()
  }, [])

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
    const nextPosts = postsRef.current.map((post) =>
      post.id === id
        ? {
            ...post,
            liked: !post.liked,
            likes: post.likes + (post.liked ? -1 : 1),
          }
        : post,
    )
    postsRef.current = nextPosts
    setPosts(nextPosts)
    savePosts(nextPosts)
  }

  async function handleAddPost(postData) {
    setIsSendingPost(true)
    setSendPostError('')

    try {
      await sendPost(postData)
      const now = new Date()
      const newPost = {
        id: Date.now(),
        ...postData,
        authorEmail: account.email,
        time: now.toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        likes: 0,
        liked: false,
      }

      const nextPosts = [newPost, ...postsRef.current]
      postsRef.current = nextPosts
      setPosts(nextPosts)
      savePosts(nextPosts)
      setShowForm(false)
      setPostLocation(null)
      setShowFeed(true)
      setSelectedTopic('Tất cả')
      setLikedOnly(false)
      setMyPostsOnly(false)
      setSortMode('latest')
      return true
    } catch (error) {
      setSendPostError(
        error instanceof Error ? error.message : 'Gửi bài viết thất bại',
      )
      return false
    } finally {
      setIsSendingPost(false)
    }
  }

  function handleLogin(nextAccount) {
    setAccount(nextAccount)
    setSessionError('')
  }

  async function handleLogout() {
    try {
      await clearSession()
      setAccount(null)
      setSelectedLocation(null)
      setPostLocation(null)
      setMyPostsOnly(false)
      setLikedOnly(false)
      setSortMode('latest')
      setSelectedTopic('Tất cả')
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

  const apiPostCount = posts.filter(isApiPost).length

  return (
    <>
      <Header
        account={account}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <main className={account ? 'page is-authenticated' : 'page'}>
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
            <div className="content-layout">
              <FeedSidebar
                posts={posts}
                selectedTopic={selectedTopic}
                onTopicChange={setSelectedTopic}
                sortMode={sortMode}
                onSortChange={(mode) => {
                  setSortMode(mode)
                  setLikedOnly(false)
                  setMyPostsOnly(false)
                }}
                likedOnly={likedOnly}
                onLikedOnlyChange={(isLikedOnly) => {
                  setLikedOnly(isLikedOnly)
                  setMyPostsOnly(false)
                }}
                myPostsOnly={myPostsOnly}
                onMyPostsChange={(isMyPostsOnly) => {
                  setMyPostsOnly(isMyPostsOnly)
                  setLikedOnly(false)
                }}
              />
              <section className="content-main" aria-label="Bảng tin cộng đồng">
                <button
                  className="secondary-button form-toggle"
                  type="button"
                  aria-expanded={showForm}
                  onClick={() => setShowForm((isVisible) => !isVisible)}
                >
                  {showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
                </button>
                {showForm && (
                  <>
                    {isSendingPost && (
                      <p className="loading-panel" role="status">
                        Đang gửi bài viết...
                      </p>
                    )}
                    {sendPostError && (
                      <p className="form-notice is-error" role="alert">
                        {sendPostError}
                      </p>
                    )}
                    <CreatePostForm
                      authorName={account.name}
                      onAddPost={handleAddPost}
                      isSubmitting={isSendingPost}
                      location={postLocation}
                      onRemoveLocation={() => setPostLocation(null)}
                    />
                  </>
                )}
                <div className="feed-toolbar">
                  <div className="feed-toolbar-copy">
                    <span className="eyebrow">
                      {sortMode === 'popular' ? 'BÀI VIẾT NỔI BẬT' : 'TIN MỚI NHẤT'}
                    </span>
                    <p>Những chia sẻ từ cộng đồng lớp học</p>
                    <p>
                      Bài API: {apiPostCount} · Bài cục bộ:{' '}
                      {posts.length - apiPostCount}
                    </p>
                  </div>
                  <div className="feed-toolbar-buttons">
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => loadApiPosts()}
                      disabled={isLoadingPosts}
                    >
                      {isLoadingPosts ? 'Đang tải...' : 'Tải lại từ API'}
                    </button>
                    <button
                      className="secondary-button"
                      type="button"
                      onClick={() => setShowFeed((isVisible) => !isVisible)}
                      aria-expanded={showFeed}
                    >
                      {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
                    </button>
                  </div>
                </div>
                {isLoadingPosts && (
                  <p className="loading-panel" role="status">
                    Đang tải bài viết từ API...
                  </p>
                )}
                {postLoadError && (
                  <p className="form-notice is-error" role="alert">
                    {postLoadError}. Đang dùng dữ liệu hiện có.
                  </p>
                )}
                {showFeed && (
                  <NewsFeed
                    posts={displayedPosts}
                    onLike={handleLike}
                    emptyMessage={
                      normalizedSearchQuery
                        ? 'Không tìm thấy bài viết phù hợp.'
                        : myPostsOnly
                          ? 'Bạn chưa đăng bài viết nào.'
                          : 'Chưa có bài viết nào. Hãy đăng bài viết đầu tiên!'
                    }
                  />
                )}
              </section>
              <ProfileSidebar
                account={account}
                posts={posts}
                onShowAllPosts={() => {
                  setSelectedTopic('Tất cả')
                  setLikedOnly(false)
                  setMyPostsOnly(true)
                  setSortMode('latest')
                  setSearchQuery('')
                  setShowFeed(true)
                }}
              />
            </div>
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
      <ScrollToTopButton />
      <Footer>
        {account && !isCheckingSession && (
          <section
            className="footer-map"
            id="community-map"
            aria-labelledby="community-map-title"
          >
            <div className="section-heading">
              <div>
                <span className="eyebrow">CÙNG KHÁM PHÁ</span>
                <h2 id="community-map-title">Bản đồ cộng đồng</h2>
              </div>
            </div>
            <Suspense
              fallback={
                <p className="loading-panel" role="status">
                  Đang tải bản đồ...
                </p>
              }
            >
              <MapView
                onLocationChange={setSelectedLocation}
                selectedLocation={selectedLocation}
              />
            </Suspense>
            {selectedLocation ? (
              <div className="map-location-row">
                <p>
                  Đã chọn: {selectedLocation.lat.toFixed(5)},{' '}
                  {selectedLocation.lng.toFixed(5)}
                </p>
                <button
                  className="primary-button"
                  type="button"
                  onClick={() => {
                    setPostLocation(selectedLocation)
                    setShowForm(true)
                  }}
                >
                  Sử dụng vị trí này cho bài đăng
                </button>
              </div>
            ) : import.meta.env.VITE_MAPBOX_TOKEN ? (
              <p className="map-hint">
                Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí.
              </p>
            ) : null}
          </section>
        )}
      </Footer>
    </>
  )
}

export default App
