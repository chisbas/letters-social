export const POST_TOPICS = [
  'React',
  'JavaScript',
  'UI/UX',
  'Chia sẻ học tập',
  'Công nghệ',
]

export const initialPosts = [
  {
    id: 1,
    author: 'Nguyễn Minh Anh',
    time: '08:30',
    content: 'Hôm nay bắt đầu học React!',
    topic: 'React',
    likes: 4,
    liked: false,
  },
  {
    id: 2,
    author: 'Trần Quốc Bảo',
    time: '09:15',
    content: 'Mình vừa tạo Component đầu tiên.',
    topic: 'JavaScript',
    likes: 7,
    liked: false,
  },
  {
    id: 3,
    author: 'Lê Hoài Nam',
    time: '10:00',
    content:
      'Props giúp tái sử dụng giao diện. Mình có thể truyền dữ liệu từ component cha xuống component con để các phần giao diện linh hoạt và dễ bảo trì hơn.',
    topic: 'React',
    likes: 2,
    liked: false,
  },
  {
    id: 4,
    author: 'Phạm Thu Hà',
    time: '11:20',
    content: 'State thay đổi, giao diện cập nhật.',
    topic: 'UI/UX',
    likes: 9,
    liked: false,
  },
  {
    id: 5,
    author: 'Võ Gia Huy',
    time: '13:45',
    content: 'Cùng xây dựng Letters Social Mini!',
    topic: 'Chia sẻ học tập',
    likes: 3,
    liked: false,
  },
]
