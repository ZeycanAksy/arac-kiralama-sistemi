# Vize sunumu için proje özeti: RentGo, Online Araç Kiralama ve Rezervasyon Sistemi


## 1. Proje nedir?

Müşterilerin şube ve tarih seçip müsait araçları gördüğü, fiyatı önceden bildiği ve rezervasyon yaptığı bir web uygulaması.
Personel ve şube yöneticileri rezervasyonları onaylar, teslim eder ve iade alır; müşteri mesajlarını yanıtlar.

- **Marka adı:** RentGo (demo, gerçek bir şirket değil)
- **Roller:** Müşteri, Personel, Şube Yöneticisi, Yönetici (Admin)
- **Örnek veri:** 4 şube (İstanbul Havalimanı, Kadıköy, Ankara Esenboğa, İzmir Adnan Menderes), 4 araç kategorisi,
  12 araç, 4 ek hizmet, 2 kupon

## 2. Teknoloji ve mimari

| Katman | Teknoloji | Neden |
|---|---|---|
| Arka yüz | Python, Django 5.2, Django REST Framework | Olgun, güvenli, yetki ve doğrulama hazır |
| Veritabanı | PostgreSQL 17 | Hocanın isteği; eşzamanlı rezervasyonda satır kilidi (`select_for_update`) |
| Kimlik doğrulama | JWT (access 15 dk, refresh 7 gün, rotasyon + kara liste) | Durumsuz API, çalınan token'ın ömrü kısa |
| API belgesi | Swagger / OpenAPI (drf-spectacular) | Ön yüz ekibi uçları tek yerden görür |
| Ön yüz | React 18 + Vite, JavaScript | Hızlı geliştirme, bileşen tabanlı |
| Stil | Tailwind CSS v4 | Tasarım token'ları tek dosyada, tutarlı görünüm |
| Veri | TanStack Query | Önbellek, yeniden deneme, yükleniyor/hata durumları |
| Formlar | React Hook Form + Zod | Anlık doğrulama, sunucu hataları alan altında |
| Animasyon | Framer Motion | Yalnızca transform/opaklık; "hareketi azalt" tercihine uyar |

**Arka yüz katmanları:** görünüm (views) → doğrulama (serializers) → iş kuralı (services) → sorgu (selectors).
Neden: iş kuralları tek yerde; hem müşteri, hem personel, hem şube yöneticisi aynı kuralları kullanır.

## 3. Temel iş kuralları (backend)

- **Fiyat sunucuda hesaplanır.** İstemci tutar gönderemez. Süre, günlük / haftalık / aylık paketlerin **en ucuz
  kombinasyonuyla** fiyatlanır (örn. 9 gün = 1 hafta + 2 gün). Ek hizmetler eklenir, kupon düşülür.
- **Durum akışı:** Beklemede → Onaylandı → Teslim Edildi → Tamamlandı; Beklemede/Onaylandı → İptal.
  Geçersiz geçiş 409 hatası verir. Başlangıç tarihi gelmeden teslim edilemez.
- **Çift rezervasyon engeli:** Onay anında tarih çakışması, kilit altında yeniden denetlenir.
- **Sürücü uygunluğu:** Yaş ve ehliyet süresi kategorinin kuralına **kiralama başlangıç tarihinde** uymalı.
- **Kupon:** aktiflik, tarih ve kullanım limiti denetlenir; iptalde sayaç geri alınır.
- **Ödeme:** kart numarası ve CVV saklanmaz, yalnızca son 4 hane tutulur.
- **Yorum:** yalnızca aracı kiralayıp tamamlamış müşteri, her kiralama için bir kez yorum yapabilir.
- **Güvenlik:** giriş denemesi dakikada 5 ile sınırlı; iletişim formu saatte 5; birleşik hata formatı;
  rol denetimi hem ön yüzde hem sunucuda.

## 4. Ön yüz tasarımı (yeniden tasarım)

İlk sürüm genel görünüyordu; kurumsal araç kiralama sitelerinden ilham alınarak baştan tasarlandı.

- **Açık tema, tek vurgu rengi kırmızı (#D4002A):** kırmızı yalnızca eylem düğmeleri, aktif menü ve fiyatlarda.
  Neden: sayfa sakin ve güven veren kurumsal bir görünümde kalır, kullanıcının gözü doğrudan eyleme gider.
- **Tam ekran giriş + rezervasyon paneli:** kullanıcının asıl işi (yer ve tarih seçmek) ilk ekranda, kaydırma gerekmez.
- **Filo karuseli:** arka planı kaldırılmış araç görselleri; otomatik geçiş, ok/klavye/sürükleme.
- **Araç listesi:** her araç yatay bir satırda (fotoğraf, özellikler, kilometre, günlük/haftalık/aylık fiyat);
  filtreler adres çubuğunda tutulur, link paylaşılınca aynı sonuç görünür.
- **Araç detayı:** anlık müsaitlik kontrolü; kesin fiyat sunucudan gelir.
- **Tutarlılık:** tüm iç sayfalar aynı başlık bandı ve 1200 px içerik genişliğini kullanır.
- **Erişilebilirlik:** tam klavye kullanımı, ekran okuyucu etiketleri, durum yalnızca renkle değil metinle de anlatılır.

## 5. Son eklenenler (bu dönemin yenilikleri)

### 5.1 Şube Yöneticisi rolü ve Şube Paneli
- Her şubeye ayrı bir yönetici hesabı (4 hesap). Kullanıcı modeline `role = manager` ve `branch` alanı eklendi.
- **Şube Özeti:** onay bekleyen, bugün teslim edilecek, bugün iade alınacak rezervasyonlar; yanıt bekleyen mesajlar.
- **Rezervasyonlar:** şubeden alınan veya şubeye iade edilecek rezervasyonlar ve durumları; yönetici buradan
  onaylar, gerekçeyle reddeder, teslim eder, kilometre ve hasar notuyla iade alır.
- **Mesajlar:** şubeye gelen müşteri mesajları; yönetici yanıtlar, müşteri yanıtı kendi hesabında görür.
- **Yetki kapsamı sunucuda uygulanır:** bir yönetici başka şubenin kaydını listede görmez, doğrudan isterse 404 alır.
  Neden: güvenlik ön yüze bırakılmaz; tarayıcıdan istek değiştirilse bile veri sızmaz.

### 5.2 Rezervasyonlarım (müşteri)
- Aktif / Geçmiş / Tümü sekmeleri; durum rozeti, tarih, şube, tutar.
- Detay sayfası: durum adımları (Talep alındı → Onaylandı → Teslim edildi → Tamamlandı), ücret özeti,
  iptal (yalnızca Beklemede/Onaylandı iken), reddedildiyse şubenin gerekçesi.
- **Şubeyle iletişim:** müşteri rezervasyonu hakkında yazar; mesaj otomatik olarak alış şubesine gider; yanıt aynı yerde görünür.
- **Yorum formu:** tamamlanan kiralamada 1–5 yıldız ve yorum; yorum araç sayfasında herkese görünür.

### 5.3 Düzeltilen hata
- Örnek veri komutu her başlatmada demo yorumları yeniden ekliyordu (5 yerine 25 kayıt). Düzeltildi, fazlalar temizlendi.

### 5.4 Rezervasyon oluşturma akışı (müşteri)
- 4 adım: Tarih ve şube → Ek hizmetler → Özet (sürücü bilgileri + kupon) → Ödeme; sonunda onay sayfası (yazdırılabilir).
- Müsaitlik anlık denetlenir; tutar her adımda sunucudan gelir (istemci hesaplamaz).
- Ödeme kartla veya şubede nakit. Kart reddedilirse rezervasyon ikinci kez oluşturulmaz; yalnızca ödeme tekrarlanır.
- Örnek: 3 gün BMW 320i (3 × 3.200) + tam kasko (900) − %10 kupon = 9.450 TL; ekrandaki ve veritabanındaki tutar aynı.

### 5.5 Profil, Personel Paneli ve Yönetim Paneli
- **Profilim:** kişisel bilgiler (doğum ve ehliyet tarihi dahil) ve parola değiştirme; parola değişince diğer oturumlar kapanır.
- **Personel Paneli:** Günlük Özet (onay bekleyen, bugün teslim, bugün iade), Bekleyen Talepler, Teslim ve İade.
- **Yönetim Paneli:** Dashboard (son 6 ay gelir grafiği, filo durumu, en çok kiralanan araçlar), Araçlar (görsel yükleme dahil),
  Kategoriler, Şubeler, Ek Hizmetler, Kampanyalar (kuponlar), Rezervasyonlar, Kullanıcılar (rol ve şube atama),
  Yorumlar, Mesajlar (tüm şubeler + genel form, yanıtlama).
- Personel, şube yöneticisi ve yönetici aynı rezervasyon tablosu bileşenini kullanır; yalnızca gördükleri veri kapsamı farklıdır
  (kapsam sunucuda belirlenir).

### 5.6 Prototip dosyaları
- Tıklanabilir HTML prototip (gerçek ekran görüntüleriyle), draw.io çizim tarzı tel kafes ve PDF.

## 6. Test ve kalite

- **Arka yüz:** 174 otomatik test, hepsi geçiyor (fiyat motoru, durum geçişleri, eşzamanlılık, güvenlik,
  şube yöneticisi yetki kapsamı, mesajlaşma).
- **Ön yüz:** 124 otomatik test geçiyor (formlar, listeler, rezervasyon akışı, Rezervasyonlarım, profil, paneller).
- Kod denetimi (lint) temiz, üretim derlemesi başarılı.
- Kayıt, giriş, yorum, mesajlaşma ve arayüzden rezervasyon + ödeme ayrıca gerçek tarayıcıda, canlı veritabanında uçtan uca denendi.

## 7. Durum ve geliştirilebilecekler

Planlanan tüm ekranlar tamamlandı (müşteri, personel, şube yöneticisi, yönetici). Geliştirilebilecekler (yapılmadı):
- E-posta bildirimleri
- Saat seçimi (sistem gün bazında çalışıyor)
- Canlı sunucuya yayın (şu an yerel bilgisayarda çalışıyor)

## 8. Canlı demo akışı (önerilen sıra)

Başlatma: proje klasöründe `powershell -ExecutionPolicy Bypass -File .\baslat.ps1`
(PostgreSQL, Django ve React'i açar; site http://localhost:5180, API belgesi http://localhost:8000/api/docs)

1. Ana sayfa → şube ve tarih seç → araç listesi → filtrele → araç detayı → (müşteri girişiyle) Rezerve Et → 4 adımda
   kupon `HOSGELDIN10` ve kart `4242 4242 4242 4242` ile rezervasyonu tamamla
2. `customer@example.com` / `Customer12345!` ile giriş → Rezervasyonlarım → bir rezervasyonun detayı,
   durum adımları, şubeye mesaj
3. `sube.kadikoy@example.com` / `Sube12345!` ile giriş → Şube Özeti → bekleyen rezervasyonu onayla → mesajı yanıtla
4. Tekrar müşteri hesabı → durumun değiştiğini ve şube yanıtını göster
5. Başka şubenin yöneticisiyle (`sube.ankara@example.com`) giriş yapıp Kadıköy'ün kayıtlarını göremediğini göster
6. `admin@example.com` / `Admin12345!` ile Yönetim Paneli: Dashboard grafiği, araç ekleme, kullanıcıyı şube yöneticisi yapma
7. Swagger sayfasında API uçlarını kısaca göster

## 9. Önerilen slayt planı

1. Başlık: RentGo, Online Araç Kiralama ve Rezervasyon Sistemi
2. Problem ve amaç
3. Roller ve kullanıcı akışı (Misafir → Müşteri; Personel; Şube Yöneticisi; Yönetici)
4. Teknoloji yığını ve mimari (neden bu seçimler)
5. Arka yüz iş kuralları (fiyat motoru, durum akışı, çakışma kontrolü)
6. Güvenlik (JWT, hız sınırı, sunucu tarafı yetki kapsamı)
7. Ön yüz tasarım kararları (tek vurgu rengi, tam ekran panel, tutarlılık, erişilebilirlik)
8. Yeni: Şube Yöneticisi ve Şube Paneli
9. Yeni: Rezervasyon akışı, Rezervasyonlarım, şubeyle mesajlaşma, yorum
9b. Yeni: Personel ve Yönetim panelleri
10. Test ve kalite (174 + 124 test)
11. Geliştirilebilecekler
12. Canlı demo / sorular
