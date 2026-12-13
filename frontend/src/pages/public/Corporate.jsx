import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgePercent,
  CalendarCheck,
  Car,
  CheckCircle2,
  Clock,
  FileText,
  Headphones,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import { Container, Seo } from '../../components/ui'
import { ROUTES } from '../../utils/constants'

const VALUES = [
  {
    icon: BadgePercent,
    title: 'Şeffaf Fiyatlandırma',
    desc: 'Günlük, haftalık ve aylık kademelerde gizli ek maliyet olmadan net kiralama bedelini ödeme öncesinde görüntüleyin.',
    accent: 'bg-rose-50 text-primary',
  },
  {
    icon: ShieldCheck,
    title: 'Tam Kasko ve Güvence',
    desc: 'Tüm araçlarımız periyodik bakımlı, zorunlu trafik sigortalı ve kapsamlı rent a car kaskosu güvencesiyle teslim edilir.',
    accent: 'bg-sky-50 text-sky-600',
  },
  {
    icon: CalendarCheck,
    title: 'Anlık Müsaitlik Garantisi',
    desc: 'Tarih çakışması yaşanmayan dijital rezervasyon altyapımızla seçtiğiniz tarihlerde müsait araçları anında listeleyin.',
    accent: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Headphones,
    title: '7/24 Kesintisiz Destek',
    desc: 'Rezervasyon öncesinden aracın iadesine kadar tüm süreçlerde müşteri destek hattımızla yanınızdayız.',
    accent: 'bg-emerald-50 text-emerald-600',
  },
]

const RENTAL_CONDITIONS = [
  {
    badge: 'Sürücü Koşulları',
    title: 'Yaş ve Ehliyet Şartları',
    desc: 'Güvenli sürüş standartları kapsamında araç segmentine göre asgari yaş ve ehliyet süresi kuralları uygulanır.',
    items: [
      'Ekonomik ve Konfor sınıflarında en az 21 yaş ve 1 yıllık ehliyet',
      'SUV ve Premium sınıflarında en az 25 yaş ve 3 yıllık ehliyet',
      'Teslimat sırasında geçerli sürücü belgesi ve kimlik ibrazı',
    ],
  },
  {
    badge: 'Teslimat & İade',
    title: 'Şube ve Tarih Esnekliği',
    desc: 'Seçtiğiniz teslim alma ve iade şubeleri arasında kiralama planınıza uygun esnek teslimat seçenekleri sunuyoruz.',
    items: [
      'Aynı şubeye veya farklı şubeye iade edebilme imkânı',
      'Teslimat öncesi araç durum kontrolü ve dijital onay süreci',
      'Kiralama koşulları kapsamında kolay iptal ve durum takibi',
    ],
  },
  {
    badge: 'Ödeme & Güvence',
    title: 'Kademeli Fiyat ve Ek Hizmetler',
    desc: 'Kiralama sürenize göre en avantajlı paket otomatik hesaplanır; ihtiyacınıza göre ek hizmetler ekleyebilirsiniz.',
    items: [
      'Günlük, haftalık (7 gün) ve aylık (30 gün) avantajlı paketler',
      'Bebek koltuğu, ek sürücü ve tam güvence gibi isteğe bağlı ek hizmetler',
      'Kampanya kuponlarıyla anında indirim uygulama desteği',
    ],
  },
]

const CONTACT_ITEMS = [
  {
    icon: MapPin,
    title: 'Genel Merkez',
    detail: 'Merkez Şube & Operasyon Ofisi, Türkiye',
    sub: 'Tüm havalimanı ve şehir merkezi şubelerimizle hizmetinizdeyiz.',
  },
  {
    icon: Phone,
    title: '7/24 Müşteri Hizmetleri',
    detail: '0850 000 00 00',
    sub: 'Rezervasyon, yol yardım ve acil destek hattı.',
  },
  {
    icon: Mail,
    title: 'E-posta Desteği',
    detail: 'destek@rentgo.example',
    sub: 'Görüş, öneri ve bilgi talepleriniz için bize ulaşın.',
  },
  {
    icon: Clock,
    title: 'Çalışma Saatleri',
    detail: 'Haftanın 7 Günü: 08:00 – 22:00',
    sub: 'Havalimanı şubelerimiz ve çevrimiçi rezervasyon 7/24 açıktır.',
  },
]

export default function Corporate() {
  return (
    <div className="bg-white">
      <Seo
        title="Kurumsal & Hakkımızda"
        description="RentGo hakkında bilgi edinin; hizmet standartlarımızı, kiralama koşullarımızı ve iletişim kanallarımızı inceleyin."
      />

      {/* 1. Koyu Kurumsal / Hakkımızda Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-rose-950 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />

        <Container className="relative">
          <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.15]">
                Yolculuğunuzu <span className="text-rose-400">Hızlı, Şeffaf ve Güvenilir</span> Hale Getiriyoruz
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
                RentGo olarak bireysel müşterilerimiz ile araç kiralama operasyonları arasında uçtan uca dijital bir
                köprü kuruyoruz. İhtiyacınıza uygun segmentteki araçları tarih çakışması yaşamadan inceleyebilir,
                şeffaf fiyatlandırmayla dakikalar içinde rezervasyonunuzu tamamlayabilirsiniz.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={ROUTES.VEHICLES}
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/30 transition hover:bg-primary/90"
                >
                  <Car className="h-4 w-4" />
                  Araçlarımızı İnceleyin
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to={ROUTES.CONTACT}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  İletişim Bilgileri
                </Link>
              </div>
            </div>

            {/* Sağ Özet Kartları */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md">
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-3xl font-extrabold text-rose-400">4+</p>
                <p className="mt-1 text-xs font-medium text-slate-200">Farklı Araç Kategorisi (Ekonomi – SUV)</p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-3xl font-extrabold text-emerald-400">%100</p>
                <p className="mt-1 text-xs font-medium text-slate-200">Şeffaf &amp; Gizli Maliyetsiz Fiyat</p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-3xl font-extrabold text-sky-400">Anlık</p>
                <p className="mt-1 text-xs font-medium text-slate-200">Tarih Çakışmasız Müsaitlik Kontrolü</p>
              </div>
              <div className="rounded-xl bg-white/10 p-4">
                <p className="text-3xl font-extrabold text-amber-400">7/24</p>
                <p className="mt-1 text-xs font-medium text-slate-200">Yol Yardım ve Müşteri Desteği</p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* 2. Hizmet Standartlarımız (4 Kart) */}
      <Container className="py-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Hizmet Standartlarımız</span>
          <h2 className="mt-2 text-2xl font-extrabold text-text sm:text-3xl">
            Neden RentGo ile Yola Çıkmalısınız?
          </h2>
          <p className="mt-2 text-sm text-muted">
            Kiralama sürecinin her adımında güvenilirlik, hız ve kullanıcı memnuniyetini ön planda tutuyoruz.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((item) => {
            const Icon = item.icon
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary/30 hover:shadow-md"
              >
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${item.accent}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-bold text-text">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-muted">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </Container>

      {/* 3. Kiralama Koşulları & Süreç Özeti */}
      <section className="border-y border-border bg-slate-50 py-16">
        <Container>
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">Bilgilendirme</span>
            <h2 className="mt-2 text-2xl font-extrabold text-text sm:text-3xl">Temel Kiralama Koşulları</h2>
            <p className="mt-2 text-sm text-muted">
              Rezervasyon oluşturmadan önce bilmeniz gereken sürücü, teslimat ve ücretlendirme kuralları.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {RENTAL_CONDITIONS.map((item) => (
              <div
                key={item.title}
                className="flex flex-col justify-between rounded-2xl border border-border bg-white p-7 shadow-sm"
              >
                <div>
                  <span className="inline-block rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-primary">
                    {item.badge}
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-text">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{item.desc}</p>

                  <ul className="mt-5 space-y-2.5 border-t border-border pt-5">
                    {item.items.map((point) => (
                      <li key={point} className="flex items-start gap-2 text-xs font-medium text-text">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to={ROUTES.TERMS}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              Tüm Kiralama Koşullarını İncele
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Container>
      </section>

      {/* 4. İletişim Bilgileri & Yasal/SSS Yönlendirmesi */}
      <Container id="iletisim-bilgileri" className="py-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-primary">Bize Ulaşın</span>
          <h2 className="mt-2 text-2xl font-extrabold text-text sm:text-3xl">İletişim Kanallarımız</h2>
          <p className="mt-2 text-sm text-muted">
            Rezervasyon işlemleriniz, şube bilgilerimiz veya kiralama koşulları hakkında sorularınız için bizimle
            iletişime geçebilirsiniz.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_ITEMS.map((contact) => {
            const Icon = contact.icon
            return (
              <div
                key={contact.title}
                className="rounded-2xl border border-border bg-white p-6 shadow-sm"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-text">{contact.title}</h3>
                <p className="mt-1 text-sm font-extrabold text-primary">{contact.detail}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{contact.sub}</p>
              </div>
            )
          })}
        </div>

        {/* Alt Yasal & SSS Bilgi Bandı */}
        <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-slate-900 p-8 text-white lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-rose-400 sm:flex">
              <FileText className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold">Sıkça Sorulan Sorular ve Yasal Bilgilendirme</h3>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-300">
                İptal ve değişiklik süreleri, KVKK aydınlatma metni, gizlilik politikası ve ödeme yöntemleriyle ilgili
                detaylı yanıtlar için ilgili sayfalarımızı ziyaret edebilirsiniz.
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-rose-300">
                <Link to={ROUTES.KVKK} className="hover:text-white hover:underline">
                  KVKK Aydınlatma Metni
                </Link>
                <Link to={ROUTES.PRIVACY} className="hover:text-white hover:underline">
                  Gizlilik Politikası
                </Link>
                <Link to={ROUTES.CONTACT} className="hover:text-white hover:underline">
                  İletişim Formu
                </Link>
              </div>
            </div>
          </div>

          <Link
            to={ROUTES.FAQ}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-primary/90"
          >
            <HelpCircle className="h-4 w-4" />
            SSS ve Yardım Sayfası
          </Link>
        </div>
      </Container>
    </div>
  )
}