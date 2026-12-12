# Ôn. — Phòng học ITE302c

Trang chủ có **360 câu ITE302c** từ FA25 FE, FA25 RE, SP26 FE, SP26 RE, SU26 FE và SU26 RE. Mỗi câu có phần diễn đạt tiếng Việt, liên kết đến ảnh gốc, đáp án tham khảo và giải thích. Mở ảnh FuExam để đọc các lựa chọn, sau đó chọn chữ cái tương ứng trên web. Một số ảnh có in đáp án. Có thể tìm theo tên đề như `FA25 RE`, theo mã câu trong ngân hàng hoặc theo chủ đề.

Dữ liệu ITE302c nằm trong `src/data/questions.json`. FuExam cung cấp ảnh gốc. Đáp án lấy theo ảnh đã kiểm tra hoặc bản chữ đối chiếu của Qiz HUB. Các câu có nguồn mâu thuẫn được ghi chú trong phần giải thích.

Bộ **MLN122** gồm 555 câu vẫn có thể mở tại `/?mon=mln122`. Tiến độ của hai môn lưu riêng. Các hướng dẫn dành riêng cho ngân hàng 555 câu bên dưới áp dụng cho bản MLN122.

## Chạy trên Windows

Máy đã có sẵn dependencies. Mở terminal và chạy:

```powershell
Set-Location 'D:\FPT_University_Study\FPT_FALL2026\MLN122-QUIZZ\MLN-QUIZZ'
npm.cmd run dev
```

Mở địa chỉ Local được in ra, thường là **http://127.0.0.1:5173**. Hoặc nhấp đúp **CHAY_WEB.bat** để khởi động và mở trình duyệt. Giữ cửa sổ terminal mở trong lúc dùng; Ctrl+C để dừng.

Nếu chuyển dự án sang máy khác, cài Node.js 22.12 trở lên và chạy `npm.cmd ci` trước. Đã kiểm tra bằng Node.js 24.15.0.

## Cách sử dụng

- **Ôn tập:** chọn một hoặc nhiều phương án rồi nhấn **Kiểm tra đáp án**. Web hiển thị đáp án theo nhãn hiện tại và đoạn **Vì sao đáp án này đúng?**. **Làm lại** xóa lựa chọn của câu đó và xáo lại nội dung đáp án; nhãn luôn theo A, B, C, D (hoặc E).
- **Điều hướng:** dùng Câu trước/Câu tiếp, bản đồ câu hỏi hoặc tìm kiếm. Nhập số từ 1 đến 555 để đến câu tương ứng; cũng có thể tìm bằng từ khóa không dấu. Các câu 527–555 là những câu độc lập tách từ ghi chú, có lựa chọn và đáp án riêng.
- **Xáo câu hỏi:** đổi thứ tự ôn tập, vẫn giữ lựa chọn, thứ tự đáp án và kết quả, kể cả sau khi tải lại hoặc mở lại web. Khi chưa có tiến độ hợp lệ, web mới khởi tạo thứ tự đáp án ngẫu nhiên cho toàn bộ câu; nút Làm lại vẫn xáo lại đáp án của câu đó.
- **Về thứ tự ban đầu:** xuất hiện cạnh nút xáo khi thứ tự câu đã thay đổi. Khôi phục thứ tự bộ câu hỏi, xóa từ khóa và về câu 1; vẫn giữ lựa chọn, kết quả và thứ tự đáp án của từng câu.
- **Reset tất cả:** nút cạnh các thao tác xáo câu trong phần ôn tập. Sau khi xác nhận, xóa lựa chọn và kết quả của tất cả câu, bỏ tìm kiếm, về thứ tự ban đầu/câu 1 và xáo lại đáp án cho toàn bộ câu hỏi. Tiến độ trống được tự động lưu nên tải lại web vẫn bắt đầu từ đầu. Bài thi thử đang lưu và hạn giờ được giữ nguyên. Chọn Quay lại hoặc đóng hộp xác nhận để giữ tiến độ hiện tại; nút Làm lại từng câu vẫn chỉ reset câu đó.
- **Thi thử:** tạo đề gồm 60 câu ngẫu nhiên không trùng từ **toàn bộ 555 câu**, làm trong 50 phút. Mỗi đề mới xáo nội dung đáp án, giữ nhãn A–B–C–D–E. Quay lại câu hoặc tải lại trang giữ nguyên thứ tự, lựa chọn và hạn giờ. Đáp án và giải thích chỉ hiện sau khi nộp hoặc hết giờ.
- **Nộp bài:** hiển thị xác nhận, điểm thang 10, số câu đúng/sai/chưa trả lời và đáp án từng câu. Mỗi câu đúng có trọng số bằng nhau; câu nhiều đáp án chỉ đúng khi chọn đủ và không chọn thừa.
- **Hết giờ:** tự động nộp, kể cả khi đang ở chế độ ôn tập. Khi quay lại tab hoặc tải lại trang, thời gian được tính từ thời điểm hết hạn cố định.
- **Khôi phục:** tiến độ ôn tập tự động lưu vào localStorage riêng với bài thi: câu đang xem, thứ tự câu hỏi và đáp án, lựa chọn, kết quả đã kiểm tra và từ khóa tìm kiếm. F5, đóng tab hoặc đóng rồi mở lại trình duyệt trên cùng địa chỉ sẽ tiếp tục phần đang học. Nếu còn bài thi chưa nộp, web ưu tiên mở bài thi; chuyển sang Ôn tập để tiếp tục câu đã lưu. Bài thi vẫn giữ hạn giờ tuyệt đối và không được cộng thêm thời gian khi đóng web. Đề mới chỉ thay bài thi trước, không xóa tiến độ ôn tập.

Không cần tài khoản, API key, cơ sở dữ liệu hoặc backend ứng dụng. Dữ liệu không gửi đến dịch vụ bên ngoài. Nên làm bài trong một tab; đổi trình duyệt, xóa dữ liệu trình duyệt hoặc đổi cổng/địa chỉ sẽ dùng vùng lưu khác. Nếu trình duyệt chặn lưu hoặc hết dung lượng, web hiện cảnh báo và vẫn cho học trong trang đang mở. Tiến độ không đồng bộ giữa các thiết bị; xóa dữ liệu trang hoặc đóng phiên duyệt riêng tư có thể làm mất bản lưu. Bản lưu ôn tập không hợp lệ hoặc không còn khớp câu hỏi/đáp án sẽ được bỏ qua; chỉ sửa đoạn giải thích không làm mất tiến độ.

Chấm điểm dựa trên định danh lựa chọn, không dựa vào chữ cái hiển thị sau xáo. Cụm “phương án trên”/“đáp án trên” được hiển thị thành “phương án còn lại”/“đáp án còn lại” khi đã xáo. Không còn chữ cái đáp án PDF hoặc liên kết mở PDF trong giao diện.

Theo yêu cầu người dùng, cả 15 câu từng được đánh dấu rà soát đã trở lại chấm điểm và thi thử. Giữ nguyên khóa đáp án hiện có và giải thích theo nội dung học phần **Kinh tế chính trị Mác–Lênin**. Tất cả 555 câu đều được tính vào độ chính xác; không còn nhãn cần làm rõ trong bộ hiện tại.

Bản này hiệu chỉnh nội dung và một số đáp án nên dùng vùng lưu bài thi **v2** để tránh chấm lại bài cũ bằng đáp án mới. Dữ liệu bài v1 vẫn nằm nguyên trong trình duyệt nhưng không được nạp vào bộ câu đã sửa.

## Nội dung và biên tập

`src/data/mln122-questions.json` là ngân hàng MLN122 dùng trong web, mỗi câu có lựa chọn, đáp án, giải thích và trạng thái đủ dữ kiện. Không có ghi chú “Kiểu hỏi khác” hay số trang PDF cần xử lý lúc chạy.

Phần giải thích được biên soạn theo nội dung từng câu, có phân biệt công thức, giả định và điểm dễ nhầm. Các biến thể được tách thành 29 câu với đáp án độc lập, không sao chép máy móc chữ cái từ câu cha. Đã ghi nhận 63 mục hiệu chỉnh câu chữ, dữ kiện hoặc lựa chọn, trong đó 12 mục thay khóa đáp án. Phần giải thích ưu tiên khái niệm, thuật ngữ và cách phân nhóm của học phần Kinh tế chính trị Mác–Lênin. Khi đáp án quy ước và nội dung lý luận không khớp hoàn toàn, giải thích phân biệt hai phần thay vì khẳng định sai kiến thức.

Tài liệu tham khảo và phạm vi đối chiếu nằm trong [CONTENT_REVIEW.md](CONTENT_REVIEW.md). Giải thích là nội dung hỗ trợ ôn tập, không thay thế yêu cầu của giảng viên hoặc một vòng thẩm định học thuật độc lập.

Tạo lại bộ dữ liệu đã biên soạn từ JSON, không cần PDF:

```powershell
npm.cmd run data:build
npm.cmd test
```

Lệnh biên tập dữ liệu cần Python 3.10 trở lên; chạy web thông thường chỉ cần Node.js. Bộ câu hỏi đã được tạo sẵn và lưu trong dự án.

## Kiểm thử và build

```powershell
npm.cmd test
npm.cmd run test:e2e
npm.cmd run build
npm.cmd run preview
```

- Node test runner: 20 kiểm tra dữ liệu, giải thích, tách biến thể, khôi phục 15 câu theo đáp án học phần và cơ chế lọc dữ liệu giả lập, lấy mẫu, xáo đáp án, chấm điểm, thời gian và khôi phục.
- Playwright: 12 luồng trình duyệt với Microsoft Edge, gồm reset tất cả có xác nhận, giữ reset từng câu và bài thi đang làm, lưu/khôi phục tiến độ ôn tập sau F5 và mở lại tab, xử lý dữ liệu lưu hỏng và chặn lưu, tìm kiếm, phục hồi thứ tự, thi/nộp/tạo đề mới, tải lại, hết giờ, giải thích, chấm đủ 15 câu được đưa lại vào bộ và responsive 320/390/768/1024/1440px. Cần cài Microsoft Edge; đổi `channel` trong `playwright.config.js` nếu dùng Chromium khác.
- `dist/` là bản tĩnh sau build. Dùng `npm.cmd run preview` để xem; không mở bằng cách nhấp đúp `dist/index.html`.
- Định dạng code: `npx prettier --write src tests e2e *.js package.json`.

## Cấu trúc

```text
src/App.jsx               Điều phối chế độ học và thi
src/useExam.js            Lưu bài, đồng hồ, khóa bài và tự nộp
src/components/           Câu hỏi, bản đồ, thiết lập thi, kết quả, hộp xác nhận
src/lib/quiz.js           Nghiệp vụ xáo câu, tạo đề, chấm và khôi phục
src/lib/study.js          Tạo và kiểm tra bản lưu tiến độ ôn tập
src/data/questions.json   360 câu ITE302c và liên kết ảnh từng câu
src/data/mln122-questions.json  555 câu MLN122 dùng ở /?mon=mln122
src/styles.css            Giao diện responsive
data/explanations/        Giải thích biên soạn cho 526 câu ban đầu
data/alternate-questions.json  29 câu tách riêng
data/editorial-updates.json   Nội dung hiệu chỉnh và lý do
data/content-report.json      Tổng hợp biên tập và số câu tham gia thi
data/original-questions.json  Lưu trữ bộ câu ban đầu, không nhập trong web
data/reference/           Bản gốc lưu ngoài public để đối chiếu biên tập
scripts/                  Công cụ biên tập; không cần để chạy web
tests/                    Kiểm thử logic và dữ liệu
e2e/                      Kiểm thử trình duyệt
```

Tài liệu nền tảng: [React useEffect](https://react.dev/reference/react/useEffect), [Vite](https://vite.dev/guide/).
