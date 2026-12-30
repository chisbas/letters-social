# Letters Social Mini

Ứng dụng bảng tin lớp học dùng React và Vite, có đăng ký/đăng nhập, đăng bài và
tương tác thích bài viết.

## Chạy dự án

```sh
npm install
npm run dev
```

## Deploy GitHub Pages

Workflow sẽ build và publish bằng GitHub Pages Actions, không đẩy bundle
Mapbox (có public token) lên nhánh `gh-pages`.

1. Trong **Settings → Pages**, chọn nguồn **GitHub Actions**.
2. Trong **Settings → Secrets and variables → Actions → Variables**, thêm
   `VITE_MAPBOX_TOKEN` với public token bắt đầu bằng `pk.`.
3. Commit các thay đổi vào `main`, sau đó chạy `npm run deploy` để push nhánh.
   GitHub Actions sẽ tự build và publish.

`npm run deploy` chỉ push các thay đổi đã commit, không tự commit file cục bộ.
Không đưa `.env.local` lên Git.

## Bản đồ cộng đồng

Ứng dụng dùng Mapbox GL JS và Mapbox Geocoder để chọn hoặc tìm địa điểm. Tạo
`.env.local` ở thư mục gốc và cấu hình public access token:

```env
VITE_MAPBOX_TOKEN=pk.DAN_PUBLIC_TOKEN_CUA_BAN
```

Tạo public token trong [Mapbox account](https://account.mapbox.com/access-tokens/).
Khởi động lại `npm run dev` sau khi cấu hình token. Không dùng secret token ở
frontend; public token có thể xuất hiện trong trình duyệt, nên hãy giới hạn URL
được phép và theo dõi mức sử dụng trong tài khoản Mapbox. Khi chưa có token,
bản đồ hiển thị thông báo hướng dẫn, các tính năng khác vẫn hoạt động.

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
- Bài viết mẫu và bài đăng trong ứng dụng được giữ cục bộ; bảng tin bổ sung
  bài từ JSONPlaceholder, có thể tải lại, lọc và thích như các bài khác.
- Bài đăng được gửi bằng POST tới JSONPlaceholder để mô phỏng API; dịch vụ này
  không lưu dữ liệu vĩnh viễn. Bài đăng vẫn được giữ trong `localStorage` của
  trình duyệt để tiếp tục hiển thị trong ứng dụng.
- Bản đồ cộng đồng TP.HCM hỗ trợ chọn vị trí bằng thao tác nhấn hoặc tìm kiếm.
  Bản đồ tự hiển thị dạng khung nhỏ trong footer sau khi đăng nhập. Vị trí có
  thể đính kèm vào bài viết và hiển thị trên bảng tin; vị trí chỉ được giữ trong
  state phiên hiện tại, không gửi/lưu ở API hoặc `localStorage`.

API local được cài bằng middleware của Vite và chỉ hoạt động với `npm run dev`.
Khi chạy local, tài khoản lưu trong `src/data/accounts.js` và mật khẩu được băm
trước khi ghi file. Tệp dữ liệu này bị Git bỏ qua và không nên đưa lên GitHub.
Trên GitHub Pages, do không có backend, tài khoản và phiên
được lưu trong `localStorage` của trình duyệt hiện tại; không đồng bộ giữa thiết
bị hoặc trình duyệt. Đây là chế độ học tập, không thay thế backend production.
