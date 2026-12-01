# JLPT N3 Grammar Library

Ứng dụng luyện ngữ pháp JLPT N3 bằng HTML/CSS/JavaScript thuần. Danh sách ngữ pháp được hiển thị dạng thẻ; mỗi mẫu ngữ pháp có một file JSON câu hỏi riêng.

## Cấu trúc thư mục

```text
n3-grammar-project/
├── index.html
├── style.css
├── app.js
├── validate_data.py
└── data/
    ├── grammar.json          # Danh mục + thông tin hiển thị của các mẫu ngữ pháp
    ├── passages.json         # Đoạn văn dùng chung cho 問題3
    └── questions/
        ├── wake.json         # Câu hỏi riêng của 〜わけにはいかない
        ├── wakede.json
        ├── bakari.json
        └── ...               # Mỗi grammarId có một file riêng
```

## Cách chạy trên Windows

1. Giải nén thư mục project.
2. Mở thư mục bằng VS Code.
3. Mở Terminal tại thư mục chứa `index.html`.
4. Chạy:

   ```bash
   python -m http.server 8000
   ```

5. Mở trình duyệt tại `http://localhost:8000`.

Không mở `index.html` bằng cách double-click (`file://`), vì trình duyệt có thể chặn việc đọc các file JSON.

## Cách hoạt động

- Click một thẻ ngữ pháp: chỉ tải file `data/questions/<grammarId>.json` tương ứng và luyện riêng mẫu đó.
- Tick checkbox ở nhiều thẻ rồi chọn **Luyện mục đã chọn**: gộp câu hỏi của các mẫu đã chọn và xáo trộn.
- Chọn **Luyện tổng hợp tất cả**: tải toàn bộ file câu hỏi, gộp và xáo trộn ngẫu nhiên.
- `data/passages.json` chứa đoạn văn dùng chung; các câu hỏi 問題3 tham chiếu bằng `passageId`.

## Thêm một mẫu ngữ pháp mới

Thêm một mục vào `data/grammar.json`. Ví dụ:

```json
"noni": {
  "name": "〜のに",
  "category": "Đối lập",
  "meaning": "Mặc dù ~ nhưng ~",
  "formation": "V/A thể thường + のに",
  "order": 15,
  "chapter": "Chặng 1",
  "volume": 5,
  "set": "Tập 5",
  "example": "雨が降っているのに、出かけます。",
  "exampleTranslation": "Mặc dù trời đang mưa nhưng tôi vẫn ra ngoài."
}
```

Sau đó tạo file `data/questions/noni.json` (nếu chưa có câu hỏi thì để mảng rỗng `[]`).

## Thêm câu hỏi

Mọi câu hỏi của một mẫu ngữ pháp phải nằm trong file JSON có cùng `grammarId`.

### 問題1 – Chọn đáp án

```json
[
  {
    "id": "noni-001",
    "type": 1,
    "prompt": "雨が降っている（　）、出かけます。",
    "options": ["のに", "ので", "ために", "ように"],
    "answer": "のに",
    "explanation": "Giải thích đáp án đúng.",
    "wrongExplanation": "Giải thích các đáp án nhiễu.",
    "translation": "Mặc dù trời đang mưa nhưng tôi vẫn ra ngoài."
  }
]
```

### 問題2 – Chọn phần ở ô ★

```json
[
  {
    "id": "noni-002",
    "type": 2,
    "prefix": "彼は忙しい",
    "parts": ["のに", "毎日", "時間を作って", "勉強している"],
    "answerParts": ["のに", "毎日", "時間を作って", "勉強している"],
    "starIndex": 2,
    "explanation": "Giải thích thứ tự.",
    "translation": "..."
  }
]
```

### 問題3 – Điền từ đoạn văn

Thêm đoạn văn vào `data/passages.json`, sau đó thêm câu hỏi vào file của mẫu ngữ pháp:

```json
[
  {
    "id": "noni-003",
    "type": 3,
    "passageId": "p001",
    "blankNumber": 1,
    "options": ["のに", "ので", "ために", "ように"],
    "answer": "のに",
    "explanation": "Giải thích đáp án.",
    "translation": "..."
  }
]
```

## Kiểm tra dữ liệu

Chạy lệnh sau trong thư mục project:

```bash
python validate_data.py
```
--------------------------------------------------------------------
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


## Chạy trên localhost (Windows)

1. Giải nén thư mục project.
2. Mở terminal tại thư mục chứa `index.html`.
3. Chạy:

```bash
python -m http.server 8000
```

4. Mở `http://localhost:8000`.

Không mở trực tiếp `index.html` bằng `file://`, vì trình duyệt có thể chặn `fetch()` đọc JSON.


## Furigana (振り仮名)

Để hiển thị cách đọc nhỏ phía trên kanji, thêm ký hiệu `《》` sau cụm kanji trong nội dung JSON. Ví dụ:

```json
{
  "prompt": "泥棒《どろぼう》に財布を盗まれた。"
}
```

Trên giao diện, phần `どろぼう` sẽ nằm phía trên `泥棒`. Có thể dùng trong `name`, `example`, `prompt`, `options`, `explanation`, `translation` và nội dung passage. Chỉ những chỗ được ghi rõ bằng `漢字《かな》` mới có furigana; ứng dụng không tự đoán cách đọc kanji vì một chữ có thể có nhiều cách đọc tùy ngữ cảnh.


## Server preparation

See [SERVER_PREPARATION.md](SERVER_PREPARATION.md) and the SQL migration under `supabase/migrations/`. These are preparation files only; no database has been deployed and the `data/` directory is unchanged.

#Xây docker
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
