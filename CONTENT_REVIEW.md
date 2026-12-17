# Nhập bộ câu hỏi ITE302c

## Kết quả

- Nguồn: `data/reference/ITE.pdf`, 69 trang, tiêu đề ITE302c- course 1-6 (đầy đủ).
- 240 ID liên tục, 167 câu một đáp án và 73 câu nhiều đáp án.
- 235 câu có 4 lựa chọn, 4 câu có 5 lựa chọn (23, 44, 91, 214), 1 câu có 3 lựa chọn (234).
- Mỗi bản ghi runtime chỉ có `id`, `question`, `options`, `correct`; không có định nghĩa, giải thích, ghi chú hoặc câu biên soạn thêm.

## Quy tắc nhập

Giữ câu hỏi và khóa gốc, chuẩn hóa chữ cái a–e sang A–E. Ghép câu/lựa chọn qua trang và từ bị ngắt dòng; bỏ tiêu đề, footer, nhãn điểm 1 point/1 / 1 point, Question N và số thứ tự thừa trong thân câu. Đã quan sát các trang mẫu 1, 16, 20, 28 và 69.

Câu 57 có nhãn d. nằm giữa “The American Medical” và “Association…” ngay trong PDF; đưa nhãn về đầu lựa chọn, giữ toàn bộ từ ngữ và khóa D. Câu 82 có nhãn “a .”, được đọc như A bình thường. Các chuẩn hóa này không thay kiến thức hoặc đáp án.

Ngoài đọc văn bản theo thứ tự, script trích độc lập các từ nằm trong cột đáp án bên trái ở tọa độ x ≈ 54 của PDF. Danh sách 240 khóa phải khớp hoàn toàn với dữ liệu nhập; nếu thiếu hoặc sai, script dừng thay vì sinh bộ câu không đủ.

SHA-256 nguồn: `b295bb69d6d5b522167e07b891a336c891e5190245ea389c5511955db9088e15`.

## Phạm vi

Theo yêu cầu, đây là nhập bộ đề và đáp án đã cung cấp, không biên soạn giải thích hoặc thẩm định lại nội dung học thuật. Tất cả 240 câu tham gia ôn tập và thi thử. Tiến độ được lưu riêng theo môn ITE. Bộ 360 câu cũ, dữ liệu MLN và code tương ứng đã được gỡ khỏi mã nguồn hiện tại. Không còn chế độ đổi môn hoặc phần giải thích.

Chạy `npm run data:build` để tái tạo `src/data/questions.json` và `data/ite-content-report.json` từ PDF được lưu trong dự án. Python chỉ cần cho bước biên tập, không cần để chạy web.
