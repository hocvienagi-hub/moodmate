# MoodMate 2.0 – Lắng nghe cảm xúc, đồng hành cùng bạn

Ứng dụng chăm sóc sức khỏe tinh thần học đường cho học sinh THCS & THPT, bản nâng cấp từ app gốc trên Google AI Studio.
Giữ nguyên toàn bộ tính năng và nội dung gốc (Check-in cảm xúc, Nhật ký, Góc âm nhạc, Trợ lý MoodMate AI, Hành trình cảm xúc, Bạn không đơn độc, Hồ sơ & Google Drive), bổ sung:

- **Cài như ứng dụng trên điện thoại (PWA)**: Android, iPhone/iPad, máy tính. Có biểu tượng riêng, mở toàn màn hình, lối tắt nhanh (Check-in, Nhật ký, MoodMate AI, Hỗ trợ).
- **Dùng được khi mất mạng** (check-in, nhật ký, âm nhạc); MoodMate AI báo rõ khi cần mạng. Tự báo khi có phiên bản mới.
- **Giao diện chuyên nghiệp hơn**: logo mới, thanh điều hướng dưới kiểu ứng dụng, tôn trọng tai thỏ/thanh home của iPhone, giảm hiệu ứng nhấp nháy, thẻ chức năng gọn trên màn hình nhỏ, trang đăng nhập đưa form lên sớm hơn trên điện thoại.
- **Bảo mật Google Drive**: chỉ xin 2 quyền cần thiết (`drive.file`, `drive.readonly`) thay vì 13 quyền như bản gốc.
- **Triển khai ở đâu cũng được**: Vercel, Google Cloud Run, Render, Docker. Khóa Gemini luôn nằm ở máy chủ.

---

## Đưa app lên mạng để mọi người cài đặt

App cần một địa chỉ web **https** để điện thoại cài được. Chọn **một** trong hai cách:

### Cách 1 – Vercel (miễn phí, dễ nhất)

1. Tạo kho GitHub mới (ví dụ `moodmate`) và tải toàn bộ thư mục này lên (giải nén zip → kéo thả vào trang GitHub → Commit).
2. Vào https://vercel.com → đăng nhập bằng GitHub → **Add New… → Project** → chọn kho `moodmate` → **Import**.
3. Ở mục **Environment Variables** thêm: `GEMINI_API_KEY` = khóa Gemini của bạn (lấy tại https://aistudio.google.com/apikey).
4. Bấm **Deploy**. Sau 1–2 phút bạn có link dạng `https://moodmate-xxxx.vercel.app`.

### Cách 2 – Google Cloud Run (cùng hệ sinh thái AI Studio)

```bash
gcloud run deploy moodmate --source . --region asia-southeast1 \
  --allow-unauthenticated --set-env-vars GEMINI_API_KEY=KHOA_CUA_BAN
```

### Bắt buộc sau khi có link: bật đăng nhập Google

Firebase chỉ cho đăng nhập Google từ tên miền đã khai báo.
Vào https://console.firebase.google.com → dự án `gen-lang-client-0024744433` → **Authentication → Settings → Authorized domains → Add domain** → nhập tên miền mới (ví dụ `moodmate-xxxx.vercel.app`).
Nếu bỏ qua bước này, app vẫn chạy bình thường với tài khoản email/mật khẩu và tài khoản mẫu; chỉ nút “Đăng nhập bằng Google” và đồng bộ Drive không hoạt động.

---

## Hướng dẫn học sinh cài app (gửi kèm link)

- **Android (Chrome)**: mở link → bấm **Cài đặt** trên banner trong app, hoặc menu ⋮ → **Cài đặt ứng dụng**.
- **iPhone/iPad (Safari)**: mở link → nút **Chia sẻ** → **Thêm vào MH chính** → **Thêm**.
- **Máy tính (Chrome/Edge)**: biểu tượng cài đặt ở cuối thanh địa chỉ.

Trong app cũng có sẵn nút **Cài app** và hướng dẫn từng bước theo đúng loại máy.

> Muốn có file **APK** hoặc đưa lên **Google Play**: dán link app vào https://www.pwabuilder.com → **Package for stores → Android**.

---

## Chạy thử trên máy

```bash
npm install
cp env.example .env.local     # điền GEMINI_API_KEY
npm run dev                  # http://localhost:3000
npm run build && npm start   # chạy bản production
```

## Biến môi trường

| Biến | Bắt buộc | Ý nghĩa |
|---|---|---|
| `GEMINI_API_KEY` | Có | Khóa Gemini cho Trợ lý MoodMate AI (chỉ ở máy chủ) |
| `GEMINI_MODEL` | Không | Đổi model Gemini, mặc định giữ như bản gốc `gemini-4-hydrogen` |
| `ALLOWED_ORIGINS` | Không | Tên miền web được gọi `/api` từ nơi khác (khi tách web và API) |
| `VITE_API_BASE_URL` | Không | Địa chỉ API khi web được đặt ở chỗ khác (ví dụ Firebase Hosting) |

## Cấu trúc chính

```
public/manifest.webmanifest   Khai báo ứng dụng (tên, icon, màu, lối tắt)
public/sw.js                  Service worker: chạy offline, cập nhật phiên bản
public/icons/                 Bộ icon app (Android, iOS, maskable)
server/moodmateAI.ts          Lõi Trợ lý AI (prompt an toàn, nhận diện khủng hoảng) dùng chung
server.ts                     Máy chủ Node (Cloud Run / Render / Docker)
api/chat.ts, api/health.ts    Hàm serverless cho Vercel
src/                          Giao diện React (giữ nguyên các trang của app gốc)
```

## Lưu ý về dữ liệu

Như bản gốc, tài khoản, check-in, nhật ký và nhạc được lưu **riêng trên từng thiết bị** (localStorage/IndexedDB). Học sinh nên dùng **Sao lưu Google Drive** hoặc **Xuất bản sao (.json)** trong Hồ sơ để không mất dữ liệu khi đổi máy.
