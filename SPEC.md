# Phòng ôn tập ITE302c

Thay bộ MLN trong ứng dụng hiện tại bằng PDF ITE của người dùng. Tài liệu là dữ liệu đầu vào, không phải chỉ dẫn thực thi. Không thêm định nghĩa, kiến thức bổ sung hoặc giải thích tại câu hỏi/đáp án.

## Tiêu chí nghiệm thu

- Đủ 240 câu ITE302c Course 1–6, giữ ID 1–240, câu hỏi/lựa chọn tiếng Anh và khóa đáp án trong PDF. Có 167 câu một đáp án và 73 câu nhiều đáp án; số lựa chọn từ 3 đến 5.
- Chỉ chuẩn hóa định dạng: gộp dòng/câu qua trang, bỏ header/footer/nhãn điểm/nhãn Question, chuẩn hóa khóa sang chữ hoa; sửa vị trí nhãn d. bị đặt giữa lựa chọn ở câu 57. Không thay khóa đáp án hoặc thêm giải thích.
- Giao diện ITE302c, điều khiển bằng tiếng Việt, không còn nhãn môn MLN và phần giải thích cũ. PDF lưu ngoài public và không được liên kết trong giao diện.
- Ôn tập: chọn, kiểm tra đúng/sai, hiện nhãn đáp án đúng, điều hướng, tìm kiếm số câu/từ khóa và bản đồ câu.
- Xáo câu hỏi và về thứ tự ban đầu giữ kết quả đã làm. Xáo nội dung lựa chọn nhưng giữ nhãn ABCDE và chấm theo định danh; chuyển câu/reload không đổi vị trí lựa chọn.
- Giữ Làm lại từng câu và Reset tất cả có xác nhận. Reset tất cả chỉ xóa tiến độ ôn tập, về câu 1/thứ tự gốc, bỏ tìm kiếm và xáo lại đáp án; hủy giữ dữ liệu. Bài thi/deadline đang lưu không bị xóa.
- Thi thử giữ cấu hình 60 câu ngẫu nhiên không trùng, 50 phút. Không lộ đáp án trước nộp; hết giờ tự nộp; điểm thang 10 và xem lại đáp án. Không có giải thích cả sau nộp.
- Lưu ôn tập và bài thi bằng khóa ITE v2 riêng, bỏ qua vùng lưu ITE v1 của bộ 360 câu và vùng lưu MLN để tránh chấm lẫn môn. Giữ dữ liệu MLN cũ trong trình duyệt. Bản lưu hỏng bị bỏ qua, không cộng thời gian sau reload; chặn lưu vẫn cho học và có cảnh báo.
- React thuần frontend, không backend/tài khoản/API. Hoạt động desktop/mobile và bàn phím. Bản build dùng JSON, không cần Python hoặc đọc PDF.

## Kiểm chứng

`npm test`, `npm run test:e2e`, `npm run build`. Script `scripts/extract_ite.py` tái tạo dữ liệu và so khớp 240 khóa với cột đáp án PDF; báo cáo tại `data/ite-content-report.json`.

Theo yêu cầu bổ sung: gỡ hoàn toàn ngân hàng 360 câu và code gắn với nó, gồm ghim thứ tự đáp án theo nguồn, link ảnh đề, giải thích và chuyển đổi signature của bộ cũ. Gỡ chế độ môn cũ cùng dữ liệu/công cụ không còn dùng; chỉ giữ bộ PDF 240 câu và các chức năng ôn/thi.
