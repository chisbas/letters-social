import { useState } from 'react'
import { POST_TOPICS } from '../data/posts'

const MAX_CONTENT_LENGTH = 250

function sanitizeText(rawText) {
  return rawText.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
}

function CreatePostForm({
  authorName,
  onAddPost,
  isSubmitting,
  location,
  onRemoveLocation,
}) {
  const [topic, setTopic] = useState(POST_TOPICS[0])
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState({})

  async function handleSubmit(event) {
    event.preventDefault()

    const cleanAuthor = sanitizeText(authorName)
    const cleanContent = sanitizeText(content)
    const nextErrors = {}

    if (cleanAuthor.length < 2) {
      nextErrors.author = 'Tên tác giả cần có ít nhất 2 ký tự.'
    }

    if (!cleanContent) {
      nextErrors.content = 'Nội dung bài viết không được để trống.'
    } else if (cleanContent.length < 5) {
      nextErrors.content = 'Nội dung bài viết cần tối thiểu 5 ký tự.'
    } else if (cleanContent.length > MAX_CONTENT_LENGTH) {
      nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const wasAdded = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
      ...(location ? { location } : {}),
    })
    if (!wasAdded) return

    setTopic(POST_TOPICS[0])
    setContent('')
    setErrors({})
  }

  return (
    <section className="post-form-card" aria-labelledby="create-post-title">
      <div className="section-heading">
        <div>
          <span className="eyebrow">CHIA SẺ CÙNG LỚP</span>
          <h2 id="create-post-title">Tạo bài viết mới</h2>
        </div>
        <span aria-hidden="true" className="heading-mark">
          ✦
        </span>
      </div>
      <form
        className="post-form"
        noValidate
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
      >
        <div className="form-group">
          <label htmlFor="post-author">Tên tác giả</label>
          <input
            id="post-author"
            readOnly
            value={authorName}
            aria-invalid={Boolean(errors.author)}
            aria-describedby={errors.author ? 'post-author-error' : undefined}
          />
          {errors.author && (
            <small className="error-text" id="post-author-error" role="alert">
              {errors.author}
            </small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="post-topic">Chủ đề</label>
          <select
            id="post-topic"
            onChange={(event) => setTopic(event.target.value)}
            value={topic}
          >
            {POST_TOPICS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="post-content">
            Nội dung bài viết ({content.length}/{MAX_CONTENT_LENGTH})
          </label>
          <textarea
            id="post-content"
            onChange={(event) => {
              setContent(event.target.value)
              if (errors.content) {
                setErrors((previousErrors) => ({
                  ...previousErrors,
                  content: '',
                }))
              }
            }}
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            rows={4}
            value={content}
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? 'post-content-error' : undefined}
          />
          {errors.content && (
            <small className="error-text" id="post-content-error" role="alert">
              {errors.content}
            </small>
          )}
        </div>
        {location && (
          <div className="attached-location">
            <p>
              Đã đính kèm vị trí: {location.lat.toFixed(5)},{' '}
              {location.lng.toFixed(5)}
            </p>
            <button
              className="read-more-button"
              type="button"
              onClick={onRemoveLocation}
            >
              Bỏ vị trí
            </button>
          </div>
        )}
        <div className="form-submit-row">
          <span className="form-hint">Bài viết sẽ xuất hiện ngay trên bảng tin.</span>
          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang gửi...' : 'Đăng bài'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreatePostForm
