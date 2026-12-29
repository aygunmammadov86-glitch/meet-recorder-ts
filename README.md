# Meet Recorder Pro (TypeScript)

Google Meet konfranslarını tab audiosu + videosu (istəyə bağlı mikrofonla) ilə WebM formatında qeydə alan Chrome uzantısı (Manifest V3).

## Quraşdırma (build lazımsız — dist/ repo-ya daxildir)
```bash
git clone https://github.com/aygunmammadov86-glitch/meet-recorder-ts.git
```
1. Chrome/Edge-də `chrome://extensions` aç → **Developer mode** aktiv et.
2. **Load unpacked** → `meet-recorder-ts` qovluğunu seç.

## TypeScript-dən build
```bash
npm install
npm run build
```

## İstifadə
- Meet tab-ında uzantı ikonu → **Qeydə başla** (və ya səhifədəki **🔴 Qeyd et** düyməsi).
- **Durdur və endir** → `.webm` faylı yadda saxlanılır.
- **Mikrofonu da yaz** seçilərsə sənin səsin də tab səsi ilə qarışdırılır.

## Lisenziya
[MIT](./LICENSE)

## Qeyd
Görüşü yazmadan əvvəl iştirakçıların razılığını al.
