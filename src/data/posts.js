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
  {
    id: 6,
    author: 'Nguyễn Minh Anh',
    time: '14:10',
    content:
      'Mẹo học React của mình: bắt đầu từ component nhỏ, đặt tên rõ nghĩa và chỉ đưa state lên component cha khi thật sự cần chia sẻ.',
    topic: 'Chia sẻ học tập',
    likes: 12,
    liked: false,
  },
  {
    id: 7,
    author: 'Trần Quốc Bảo',
    time: '14:35',
    content:
      'Mọi người thường kiểm tra giao diện responsive bằng những kích thước màn hình nào? Mình đang thử trên điện thoại, tablet và màn hình laptop.',
    topic: 'UI/UX',
    likes: 6,
    liked: false,
  },
  {
    id: 8,
    author: 'Lê Hoài Nam',
    time: '15:05',
    content:
      'JavaScript: dùng map khi cần biến đổi từng phần tử, filter khi muốn giữ lại các phần tử thỏa điều kiện. Nhớ trả về dữ liệu mới để tránh sửa state trực tiếp nhé!',
    topic: 'JavaScript',
    likes: 15,
    liked: false,
  },
  {
    id: 9,
    author: 'Phạm Thu Hà',
    time: '15:40',
    content:
      'Buổi hôm nay mình đã hoàn thành phần tìm kiếm không phân biệt dấu và bộ lọc theo chủ đề. Tiếp theo sẽ kiểm tra trải nghiệm trên màn hình nhỏ.',
    topic: 'React',
    likes: 9,
    liked: false,
  },
  {
    id: 10,
    author: 'Võ Gia Huy',
    time: '16:15',
    content:
      'Đừng quên kiểm tra trạng thái loading và thông báo lỗi khi gọi API. Giao diện dễ hiểu giúp mọi người biết chuyện gì đang diễn ra.',
    topic: 'Công nghệ',
    likes: 4,
    liked: false,
  },
]
