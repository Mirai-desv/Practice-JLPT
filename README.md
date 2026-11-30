# JLPT N3 – Phân loại theo tài liệu Tổng hợp ngữ pháp N3

## Nguồn
- `TỔNG HỢP NGỮ PHÁP TIẾNG NHẬT N3` (PDF 87 trang, người dùng cung cấp).
- Bộ 25 đề luyện thi ngữ pháp N3 (PDF 337 trang, đã trích xuất 625 câu ở bước trước).

## Cấu trúc
- `data/grammar.json`: danh mục 114 mẫu duy nhất trong mục lục (mục lục có 117 số thứ tự; 3 mẫu được lặp lại ở nhiều mục).
- `data/<grammarId>.json`: câu hỏi được gán chắc chắn vào mẫu tương ứng.
- `data/unclassified.json`: câu chưa thể gán chắc chắn theo dấu hiệu trong đáp án đúng.
- `data/needs_review.json`: câu cần rà soát thủ công; hiện gồm 問題2 do dữ liệu trích xuất trước đó chưa khôi phục đáp án theo thứ tự.
- `data/all_questions.json`: bản trích xuất gốc của 625 câu.
- `data/classified_questions.json`: các câu đã gán nhóm.
- `data/passages.json`: dữ liệu đoạn văn đã có từ lần trích xuất trước.
- `data/original_grammar_files/`: bản sao nguyên trạng các JSON ngữ pháp người dùng đã cung cấp trước đó.

## Nguyên tắc phân loại
Phân loại theo mẫu ngữ pháp xuất hiện trong đáp án đúng, không theo đáp án nhiễu. Chỉ gán khi có dấu hiệu hình thức khớp rõ với danh mục trong tài liệu ngữ pháp. Những câu không đủ bằng chứng được giữ trong `unclassified.json`, không ép gán vào nhóm gần nghĩa.

## Lưu ý tích hợp ứng dụng
Các file câu hỏi giữ nguyên trường dữ liệu từ lần trích xuất trước và bổ sung `grammarId` cùng `classificationNote` trong các file đã phân loại. Đây là bộ phân loại bảo thủ, chưa phải xác nhận ngữ nghĩa thủ công cho toàn bộ 625 câu. Cần hoàn thiện dữ liệu 問題2 trước khi đưa toàn bộ vào chế độ luyện tập.
