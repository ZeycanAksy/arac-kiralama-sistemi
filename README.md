# 🚗 RentGo — Full-Stack Araç Kiralama ve Filo Yönetim Platformu

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django_REST_Framework-092E20?style=for-the-badge&logo=django&logoColor=white)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JWT](https://img.shields.io/badge/JWT_Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

**RentGo**, bireysel müşteriler ile araç kiralama firmaları arasında uçtan uca dijital bir köprü kuran; tarih çakışmalarını engelleyen akıllı müsaitlik kontrolüne, kademeli dinamik fiyatlandırma motoruna ve rol bazlı yetkilendirme (RBAC) mimarisine sahip modern bir **Full-Stack Web Uygulamasıdır**.

---

## 🎯 Projenin Amacı ve Çözdüğü Problemler

Geleneksel araç kiralama süreçlerinde rezervasyonların manuel tablolar, telefon veya e-posta üzerinden takip edilmesi; **aynı aracın aynı tarihlere çifte kiralanması (double-booking)**, yanlış fiyat hesaplamaları ve operasyonel zaman kaybı gibi kritik sorunlara yol açmaktadır.

**RentGo** bu problemleri aşağıdaki çekirdek çözümlerle ortadan kaldırır:
* **Sıfır Tarih Çakışması:** Veritabanı seviyesinde eşzamanlılık (concurrency) kontrolleri ve tarih aralığı kesişim algoritmaları ile aynı aracın çakışan tarihlerde kiralanmasını engeller.
* **Şeffaf ve Dinamik Fiyatlandırma:** Günlük (1–6 gün), haftalık (7 gün paket) ve aylık (30 gün paket) kademeleri otomatik hesaplayarak müşteriye en avantajlı paket kombinasyonunu, ek hizmetleri ve kupon indirimlerini net döküm halinde sunar.
* **Çok Rollü Ekosistem:** Ziyaretçi, Müşteri, Firma Sahibi, Personel ve Sistem Yöneticisi rollerini birbirinden izole yetki sınırlarıyla tek platformda buluşturur.

---

## ✨ Öne Çıkan Özellikler

### 👤 1. Ziyaretçi ve Müşteri Deneyimi
* **Gelişmiş Müsaitlik Arama:** Teslim alma / iade şubesi (farklı şubeye iade desteği) ve tarih aralığı seçildiğinde yalnızca o tarihlerde müsait olan aktif araçların listelenmesi.
* **Çok Boyutlu Filtreleme:** Kategori (*Ekonomik, Konfor, SUV, Premium*), fiyat aralığı kaydırıcısı, gövde tipi, vites, yakıt türü ve koltuk sayısına göre anlık filtreleme ve sıralama.
* **Sürücü Uygunluk Doğrulaması:** Kayıt sırasında alınan doğum tarihi ve ehliyet alım tarihine göre araç kategorisinin gerektirdiği **asgari sürücü yaşı** ve **asgari ehliyet yılı** kurallarının otomatik denetimi.
* **Rezervasyon ve Ödeme Akışı:** Ek hizmet seçimi (tam kasko, çocuk koltuğu, ek sürücü vb.), kampanya/kupon kodu uygulama ve adım adım rezervasyon yaşam döngüsü takibi (*Oluşturuldu → Onaylandı → Kirada → İade Edildi → Tamamlandı*).
* **Değerlendirme ve Yorum Sistemi:** Yalnızca ilgili aracı kiralayıp teslim etmiş müşterilerin puan ve yorum bırakabilmesi.

### 🏢 2. Firma Sahibi (Company Owner) Paneli
* Sisteme kendi araç filosunu tanımlama, teknik özellik ve fotoğraf ekleme.
* Eklenen araçların yönetici onay sürecini (`Pending / Approved / Rejected`) ve aktif/pasif durumlarını takip etme.

### 🛡️ 3. Yönetici (Admin) ve Personel Paneli
* **Operasyonel Dashboard:** Toplam araç sayısı, aktif kiralamalar, günlük teslim/iade hareketleri ve son rezervasyon özetleri.
* **Kapsamlı Kayıt Yönetimi:** Araçlar, şubeler, kategoriler ve fiyat kademeleri, ek hizmetler, kampanya/kupon kodları, kullanıcılar, müşteri yorumları ve iletişim mesajları için tam CRUD yönetimi.
* **Rezervasyon ve Filo Onay Mekanizması:** Gelen kiralama taleplerini ve firma sahiplerinin eklediği araçları çakışma kontrollerinden geçirerek onaylama veya reddetme; aktif rezervasyonu bulunan araçların silinmesini engelleyip pasife alma koruması.

---

## 🛠️ Teknoloji Yığını ve Mimari

### Backend
* **Dil & Framework:** Python 3.11+, Django & Django REST Framework (DRF)
* **Kimlik Doğrulama & Güvenlik:** JWT (JSON Web Token) tabanlı kimlik doğrulama, parola hashleme, rol tabanlı özel izin sınıfları (`Permissions`), ORM tabanlı SQL Injection koruması ve merkezi hata yönetimi (`middleware` & özel istisnalar).
* **Veritabanı:** İlişkisel veritabanı mimarisi (Geliştirme ortamında SQLite; üretim/Docker ortamında PostgreSQL / MySQL uyumlu yapı).
* **Modüler Katmanlı Yapı:** `models`, `serializers`, `selectors` (okuma sorguları), `services` (iş mantığı ve fiyat/çakışma motoru), `validators` ve `views` ayrımı.

### Frontend
* **Kütüphane & Araçlar:** React 18, Vite, React Router
* **Stil & Tasarım:** Tailwind CSS ile masaüstü, tablet ve mobil cihazlara tam uyumlu (Responsive) arayüz mimarisi.
* **Durum ve API Yönetimi:** Merkezi HTTP istemcisi, token yenileme mekanizması, URL tabanlı filtre senkronizasyonu ve şema doğrulama.

### Test ve Dokümantasyon
* **Otomatik Testler:** Backend birim, güvenlik, API ve eşzamanlı rezervasyon testleri (`test_concurrency.py`, `test_availability.py`, `test_security.py`, `test_e2e.py`) ile Frontend bileşen/rota testleri.
* **API & Tasarım Dokümanları:** OpenAPI spesifikasyonu (`docs/openapi.yml`), HTTP test koleksiyonu (`api.http`), kullanıcı akış diyagramları ve arayüz prototipleri (`docs/prototip/`).

---

## 📂 Proje Dizin Yapısı

```text
RentGo-Arac-Kiralama-Sistemi/
├── apps/
│   ├── accounts/          # Kullanıcı modelleri, roller, JWT auth, profil ve firma yönetimi
│   ├── core/              # Şubeler, kampanyalar, iletişim, seed komutları ve güvenlik testleri
│   ├── reservations/      # Rezervasyon iş mantığı, kademeli fiyat motoru ve çakışma testleri
│   ├── reviews/           # Teslim sonrası müşteri puanlama ve yorum modülü
│   └── vehicles/          # Araç, kategori, müsaitlik sorguları ve onay mekanizması
├── config/
│   ├── settings/          # Ortam bazlı ayarlar (base.py, dev.py, prod.py)
│   └── urls.py            # Ana API yönlendirmeleri
├── frontend/
│   ├── public/            # Araç görselleri ve statik varlıklar
│   └── src/
│       ├── api/           # Backend REST API istemci servisleri
│       ├── components/    # Rezervasyon paneli, filtreler, layout ve UI bileşenleri
│       ├── context/       # Kimlik doğrulama ve oturum yönetimi (AuthProvider)
│       ├── hooks/         # Özel React hook'ları ve URL filtre yönetimi
│       ├── pages/         # Public, Müşteri, Firma Sahibi ve Admin sayfaları
│       └── routes/        # Rol ve oturum tabanlı korumalı rota yapısı
├── docs/                  # OpenAPI dokümanı, kullanıcı akış şemaları ve prototip çizimleri
├── scripts/               # Veritabanı yardımcı betikleri
├── api.http               # REST API uç nokta test istekleri
├── docker-compose.yml     # Konteyner tabanlı veritabanı ve servis yapılandırması
├── manage.py              # Django yönetim arayüzü
└── requirements.txt       # Python bağımlılıkları
```

---

## 🚀 Kurulum ve Çalıştırma

Projeyi yerel ortamınızda çalıştırmak için aşağıdaki adımları izleyebilirsiniz:

### 1. Depoyu Klonlayın
```bash
git clone https://github.com/busra3442/RentGo-Arac-Kiralama-Sistemi.git
cd RentGo-Arac-Kiralama-Sistemi
```

### 2. Backend Kurulumu (Django REST API)
```bash
# Sanal ortam oluşturun ve aktif edin
python3 -m venv .venv
source .venv/bin/activate        # macOS / Linux
# .venv\Scripts\activate         # Windows

# Bağımlılıkları yükleyin
pip install -r requirements.txt

# Ortam değişkenlerini oluşturun
cp .env.example .env

# Veritabanı tablolarını oluşturun ve örnek verileri yükleyin
python manage.py migrate
python manage.py seed

# Backend sunucusunu başlatın (http://127.0.0.1:8000)
python manage.py runserver
```

### 3. Frontend Kurulumu (React + Vite)
Yeni bir terminal sekmesi açarak `frontend` dizinine geçin:
```bash
cd frontend

# Bağımlılıkları yükleyin
npm install

# Frontend geliştirme sunucusunu başlatın (http://localhost:5173)
npm run dev
```

---

## 🧪 Testlerin Çalıştırılması

Sistemdeki iş kurallarının, tarih çakışma kontrollerinin ve rol yetkilendirmelerinin doğruluğunu test etmek için:

```bash
# Backend test paketi
python manage.py test

# Frontend test paketi
cd frontend && npm test
```

