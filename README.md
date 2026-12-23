# Letters Social Mini

Ứng dụng bảng tin lớp học dùng React và Vite, có đăng ký/đăng nhập, đăng bài và
tương tác thích bài viết.

## Chạy dự án

```sh
npm install
npm run dev
```

## Tính năng

- Đăng ký bằng email, mật khẩu, họ tên và số điện thoại; sau khi đăng ký sẽ tự
  động đăng nhập.
- Đăng nhập và đăng xuất; bài viết mới dùng tên của tài khoản hiện tại.
- Tạo bài viết có chủ đề, kiểm tra dữ liệu và làm sạch nội dung trước khi thêm
  vào đầu bảng tin.
- Ẩn/hiện biểu mẫu đăng bài và bảng tin; thông báo khi bảng tin không có bài.
- Xem thêm/thu gọn bài dài, lọc theo chủ đề hoặc chỉ xem bài đã thích; có thể
  thích và bỏ thích bài viết.
- Bài viết và trạng thái thích được lưu trong trình duyệt, vẫn còn sau khi tải
  lại trang trên cùng trình duyệt/thiết bị.
- Đăng ký/đăng nhập qua API local khi phát triển; trên bản static, tài khoản
  được lưu riêng trong `localStorage` của trình duyệt.
- Tiêu đề tab đồng bộ với số lượng bài viết.

API local được cài bằng middleware của Vite và chỉ hoạt động với `npm run dev`.
Khi chạy local, tài khoản lưu trong `src/data/accounts.js` và mật khẩu được băm
trước khi ghi file. Tệp dữ liệu này bị Git bỏ qua và không nên đưa lên GitHub.
Trên GitHub Pages, do không có backend, tài khoản và phiên
được lưu trong `localStorage` của trình duyệt hiện tại; không đồng bộ giữa thiết
bị hoặc trình duyệt. Đây là chế độ học tập, không thay thế backend production.
