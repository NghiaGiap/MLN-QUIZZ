# Kiểm chứng bản ITE302c

- `npm test`: 21/21 kiểm thử logic và dữ liệu đạt.
- `npm run test:e2e`: 13/13 luồng Microsoft Edge đạt.
- PDF 69 trang có đủ 240 câu liên tục; 167 câu một đáp án, 73 câu nhiều đáp án, 3–5 lựa chọn. Đối chiếu độc lập toàn bộ 240 khóa với cột đáp án trong PDF thành công.
- Bản sao PDF khớp SHA-256 nguồn: `b295bb69d6d5b522167e07b891a336c891e5190245ea389c5511955db9088e15`.

## Phạm vi

Kiểm tra các câu qua trang (8, 73), chữ hoa/thường, nhãn đặt sai ở 57, nhãn có khoảng trắng ở 82, các câu 5 lựa chọn và câu 234 có 3 lựa chọn đúng. Câu cuối 240 nhập đủ. Không có dữ liệu giải thích/định nghĩa bổ sung trong runtime.

Giữ hành vi chọn/check, chấm chính xác bộ nhiều đáp án, xáo câu, phục hồi thứ tự, xáo đáp án nhãn ABCDE, reset từng câu và reset toàn bộ có xác nhận. Lưu/khôi phục câu đang học, thứ tự và đáp án qua reload và đóng/mở tab. Hủy reset giữ nguyên tiến độ; reset toàn bộ không xóa bài thi hoặc deadline.

Đề thi 60 câu không trùng, 3.000 giây; giữ đáp án/thứ tự/deadline sau reload, tự nộp kể cả khi chuyển chế độ và khi mở lại đề quá hạn. Nộp hiển thị điểm/đáp án, không có phần giải thích. Khóa ITE riêng không đọc hoặc xóa bản lưu MLN trước đó.

Mô phỏng bản lưu hỏng và chặn đọc/ghi localStorage: web vẫn sử dụng được và có cảnh báo. Kiểm tra bàn phím, không tràn ngang ở 320, 390, 768, 1024, 1440px.

Kiểm thử xác nhận cấu trúc dữ liệu, so khớp khóa và hành vi ứng dụng; không xác nhận độc lập tính đúng đắn học thuật của đáp án nguồn. Đóng/mở tab được kiểm tra trong cùng browser context; không có đồng bộ đa thiết bị.
