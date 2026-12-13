# Rotacar - Frontend

Online Araç Kiralama ve Rezervasyon Sistemi arayüzü. React 18 + Vite + Tailwind CSS 4 (JavaScript).
Backend (Django REST Framework + JWT) ayrı klasörde (`../`) çalışır; bu proje yalnızca onu tüketir.

> Tam dokümantasyon (ekran listesi, test hesapları, klasör yapısı) Faz 6'da tamamlanacaktır.

## Kurulum ve çalıştırma

```powershell
# 1) Backend'i başlatın (proje kök klasöründen)
powershell -ExecutionPolicy Bypass -File .\scripts\start-db.ps1     # yerel PostgreSQL
.\.venv\Scripts\python manage.py runserver                  # http://localhost:8000

# 2) Frontend
cd frontend
copy .env.example .env        # VITE_API_URL=http://localhost:8000/api/v1
npm install
npm run dev                   # http://localhost:5173
```

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | Üretim derlemesi (`dist/`) |
| `npm run lint` | oxlint |
| `npm test` | Birim ve bileşen testleri (Vitest) |
| `npm run test:live` | Gerçek backend'e karşı sözleşme testi (`LIVE_API=1` ile; backend çalışıyor olmalı) |

Geliştirme modunda `http://localhost:5173/_ui` adresinde tasarım sisteminin canlı vitrini vardır.

## Mimari notlar

- **API tek yerde:** sayfalar axios çağırmaz; yalnızca `src/api/*` içindeki fonksiyonlar kullanılır.
- **Token saklama:** access token yalnızca bellekte, refresh token localStorage'da (`src/api/tokenStore.js` içinde gerekçesiyle).
  401'de refresh token ile otomatik yenileme yapılır; eşzamanlı istekler tek bir yenileme isteğini paylaşır
  (backend refresh'i her kullanımda değiştirir).
- **Hata biçimi:** backend `{detail, code, errors}` döner; `src/utils/errors.js` alan hatalarını form alanlarına,
  genel hataları toast'a yazar.
- **Fiyat:** istemci tarafında hesaplanmaz, her zaman sunucudan (`/reservations/quote`) gelir.
- **Tasarım token'ları:** `src/index.css` (primary lacivert, accent turuncu, anlamsal renkler; koyu mod sistem temasını izler).
