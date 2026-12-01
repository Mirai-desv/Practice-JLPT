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
Downloaded official setup script. First 100 lines for review:
#!/bin/sh
#
# Bootstrap a self-hosted Supabase project on Linux (Debian/Ubuntu or RHEL/CentOS/Fedora).
#
# What it does:
#   1. Installs prerequisites: git, openssl, jq, ca-certificates
#   2. Installs Docker Engine + Compose plugin (if missing)
#   3. Optionally installs the AWS CLI v2 (--with-aws)
#   4. Sparse-clones the repo to extract the contents of ./docker
#   5. Creates a project directory in CWD and copies docker/* into it
#   6. Records the base version the deployment was set up from (.supabase-version)
#   7. Prompts for the main URLs and writes them to .env
#   8. Generates secrets and asymmetric API keys via utils/*.sh
#
# Usage:
#   sh setup.sh                            # interactive
#   sh setup.sh -y                         # accept defaults, no prompts
#   sh setup.sh --project-dir my-supabase  # name the project directory
#   sh setup.sh --skip-deps                # skip system-package installation
#   sh setup.sh --with-aws                 # also install the AWS CLI v2
#   sh setup.sh --ref self-hosted/v0.7.0   # clone docker/ from a specific git ref
#   sh setup.sh --head                     # clone docker/ from HEAD (skip tags)
#
#   curl -fsSL <url-to-this-script> | sh   # bootstrap from scratch in CWD
#
# By default the docker/ sources are cloned from the latest self-hosted release
# tag (self-hosted/v*), falling back to the default branch (HEAD) if none exist.
#

set -e

PROJECT_DIR="supabase-project"
SKIP_DEPS=0
WITH_AWS=0
ASSUME_YES=0
SOURCE_REF=""
FORCE_HEAD=0

print_help() {
    cat <<EOF
Usage: setup.sh [options]

Options:
  -p, --project-dir <name>  Name of the project directory (default: supabase-project)
      --skip-deps           Skip installation of system packages
      --with-aws            Install the AWS CLI v2
      --ref <tag|branch>    Clone docker/ from this git ref instead of the
                            latest self-hosted tag (no HEAD fallback)
      --head                Clone docker/ from the default branch (HEAD),
                            skipping self-hosted tag detection
  -y, --yes                 Non-interactive: accept defaults, no prompts
  -h, --help                Show this help and exit
EOF
}

while [ $# -gt 0 ]; do
    case "$1" in
        -p|--project-dir) PROJECT_DIR="$2"; shift 2 ;;
        --skip-deps) SKIP_DEPS=1; shift ;;
        --with-aws) WITH_AWS=1; shift ;;
        --ref) SOURCE_REF="$2"; shift 2 ;;
        --head) FORCE_HEAD=1; shift ;;
        -y|--yes) ASSUME_YES=1; shift ;;
        -h|--help) print_help; exit 0 ;;
        *) echo "Unknown option: $1" >&2; print_help; exit 1 ;;
    esac
done

# Interactive vs not: -y forces non-interactive; otherwise we're non-interactive
# when there's no controlling terminal to prompt on (e.g. curl | sh in CI).
if [ "$ASSUME_YES" = "1" ] || ! ( : < /dev/tty ) 2>/dev/null; then
    NON_INTERACTIVE=1
else
    NON_INTERACTIVE=0
fi

if [ "$(id -u)" = "0" ]; then
    SUDO=""
else
    SUDO="sudo"
fi

log()  { printf "===> %s\n" "$*"; }
warn() { printf "WARNING: %s\n" "$*" >&2; }
die()  { printf "ERROR: %s\n" "$*" >&2; exit 1; }

# Prompt with a default; echoes the chosen value on stdout.
# Reads from /dev/tty so prompts work even when stdin is a pipe (curl | sh).
# Falls back to the default with -y or when no controlling terminal exists.
ask() {
    # ask <prompt> <default>  -> echoes chosen value
    if [ "$NON_INTERACTIVE" = "1" ]; then
        printf '%s' "$2"
        return
    fi
    printf "%s [%s]: " "$1" "$2" > /dev/tty
    read -r reply < /dev/tty
    [ -z "$reply" ] && reply="$2"
    printf '%s' "$reply"
}

If you have reviewed it, type RUN-OFFICIAL-INSTALLER: 



Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
