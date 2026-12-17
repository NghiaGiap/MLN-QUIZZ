# Ôn. — ITE302c

Web React thuần frontend với **240 câu ITE302c, Course 1–6**, nhập từ PDF người dùng cung cấp: **167 câu chọn một đáp án, 73 câu chọn nhiều đáp án**. Giữ nội dung và đáp án tiếng Anh của bộ đề; giao diện điều khiển bằng tiếng Việt. Không thêm định nghĩa hoặc giải thích đáp án.

## Chạy trên Windows

Mở terminal tại thư mục có `package.json`, hiện là `D:\FPT_University_Study\FPT_FALL2026\MLN122-QUIZZ\MLN-QUIZZ`:

```powershell
npm.cmd ci
npm.cmd run dev
```

Mở địa chỉ Local được in ra, thường là http://127.0.0.1:5173. Có thể dùng `CHAY_WEB.bat`. Cần Node.js 22.12 trở lên; đã kiểm tra bằng Node.js 24.15.0.

## Chức năng

- **Ôn tập:** chọn đáp án rồi nhấn Kiểm tra đáp án để xem đúng/sai và đáp án đúng theo nhãn hiện tại. Câu nhiều đáp án phải chọn đủ, không chọn thừa. Không có phần định nghĩa hay giải thích thêm.
- **Tìm kiếm:** nhập nội dung hoặc số câu 1–240; điều hướng bằng Câu trước/Câu tiếp và bản đồ câu hỏi.
- **Xáo câu hỏi:** đổi thứ tự câu, giữ các câu đã làm. Về thứ tự ban đầu khôi phục thứ tự, xóa tìm kiếm và về câu 1.
- **Xáo đáp án:** nội dung đáp án được xáo nhưng nhãn luôn A–B–C–D–E. Khi chuyển câu hoặc reload, thứ tự hiện tại được giữ.
- **Làm lại từng câu:** xóa lựa chọn và kết quả của riêng câu đó, xáo lại đáp án.
- **Reset tất cả:** có xác nhận; xóa toàn bộ tiến độ ôn tập, tìm kiếm, khôi phục thứ tự và câu 1, xáo lại đáp án của mọi câu. Bài thi đang lưu được giữ riêng.
- **Thi thử:** 60 câu ngẫu nhiên không trùng trong 50 phút. Đề mới xáo lại đáp án, kể cả câu trùng với đề trước. Nộp hoặc hết giờ sẽ hiện điểm thang 10 và đáp án từng câu.
- **Lưu tiến độ:** tự động giữ câu đang học, tìm kiếm, thứ tự câu/đáp án, lựa chọn và kết quả qua reload hoặc mở lại cùng trình duyệt và địa chỉ web. Bài thi giữ deadline tuyệt đối; đóng web không cộng thêm thời gian. Nếu còn bài chưa nộp, web ưu tiên mở bài thi; chuyển Ôn tập để tiếp tục phần đã lưu.

ITE dùng vùng lưu `ite302c-study-v2` và `ite302c-exam-v2`, độc lập với tiến độ MLN cũ và bộ ITE 360 câu trước đây. Vùng lưu cũ vẫn được giữ, không chấm lại theo bộ câu mới. Không có tài khoản hoặc đồng bộ đa thiết bị. Xóa dữ liệu trình duyệt hoặc đổi địa chỉ web sẽ không đọc được vùng lưu trước. Khi trình duyệt chặn lưu, web cảnh báo và vẫn cho học trong trang đang mở.

## Dữ liệu

`src/data/questions.json` là dữ liệu duy nhất được import khi chạy: ID, câu hỏi, lựa chọn và khóa đáp án. PDF lưu tại `data/reference/ITE.pdf`, ngoài `public/`, không được phục vụ trong bản build.

Tạo lại dữ liệu khi cần biên tập:

```powershell
python -m pip install -r scripts/requirements.txt
npm.cmd run data:build
```

Python/PyMuPDF chỉ cần cho bước nhập lại PDF. Chạy và deploy web dùng JSON đã có sẵn, không cần Python hay API key. Script kiểm tra đủ 240 số câu, định dạng lựa chọn và đối chiếu toàn bộ khóa với cột đáp án trong PDF. Chi tiết tại [CONTENT_REVIEW.md](CONTENT_REVIEW.md) và `data/ite-content-report.json`.

Bộ 360 câu trước, dữ liệu MLN, chế độ chọn môn cũ, liên kết ảnh đề, phần giải thích và công cụ biên soạn cũ đã được gỡ khỏi mã nguồn hiện tại. Web chỉ dùng bộ PDF 240 câu; `data:build` chạy `scripts/extract_ite.py`. Lịch sử Git vẫn giữ các phiên bản trước.

## Kiểm thử và build

```powershell
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run preview
```

- 21 kiểm thử logic/dữ liệu: đủ câu, khóa gốc, một/nhiều đáp án, xáo, chấm, deadline, lưu/khôi phục/reset và tách vùng lưu ITE.
- 14 luồng Playwright trên Microsoft Edge: ôn, kiểm tra, tìm kiếm, reset, reload, thi, nộp, tự nộp, thứ tự đáp án, 3–5 lựa chọn, không có giải thích và responsive 320/390/768/1024/1440px.
- Deploy Vercel: Framework Vite, Install `npm ci`, Build `npm run build`, Output `dist`, Node.js 24.x. Không cần biến môi trường.
