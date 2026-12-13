import { motion } from 'framer-motion'
import { Award, CheckCircle2, ShieldCheck } from 'lucide-react'
import BookingPanel from '../booking/BookingPanel'
import { pageLoad, stagger } from '../../styles/motion'

export default function HomeHero({ initial, onSubmit }) {
  return (
    <section
      aria-label="Rezervasyon"
      className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white"
    >
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-site px-4 py-10 sm:px-6 lg:py-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Sol Kolon: Rezervasyon Arama Kartı */}
          <motion.div
            className="lg:col-span-5"
            variants={stagger(0.1, 0.05)}
            initial="hidden"
            animate="show"
          >
            <motion.div
              variants={pageLoad}
              className="rounded-xl border border-slate-200/80 bg-white p-5 text-text shadow-2xl sm:p-6"
            >
              <div className="mb-1 flex items-center justify-between">
                <h1 className="text-[24px] font-bold text-text">Hemen Araç Kirala</h1>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Anında Onay
                </span>
              </div>
              <p className="mb-5 text-sm text-muted">
                Şube ve tarih aralığını seçin, müsait araçları anında karşılaştırın.
              </p>
              <BookingPanel bare initial={initial} onSubmit={onSubmit} />
            </motion.div>
          </motion.div>

          {/* Sağ Kolon: Modern Hero İçerik & Görsel */}
          <motion.div
            className="space-y-6 lg:col-span-7"
            variants={pageLoad}
            initial="hidden"
            animate="show"
          >
            <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Yolculuğunuza <span className="text-primary">güvenle</span> ve{' '}
              <span className="text-sky-400">esneklikle</span> başlayın.
            </h2>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Bireysel yolculuklarınız için geniş araç seçenekleri tek platformda. Gizli ücret olmadan şeffaf fiyatlarla dilediğiniz aracı saniyeler içinde rezerve edin.
            </p>

            <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 backdrop-blur-sm">
                <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
                <span className="text-xs font-medium text-slate-200">Tam Kasko &amp; Güvence</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 backdrop-blur-sm">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-sky-400" />
                <span className="text-xs font-medium text-slate-200">Yönetici Onaylı Filo</span>
              </div>
              <div className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/5 px-3.5 py-2.5 backdrop-blur-sm">
                <Award className="h-5 w-5 shrink-0 text-amber-400" />
                <span className="text-xs font-medium text-slate-200">7/24 Kesintisiz Destek</span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-white/15 bg-slate-900/60 shadow-2xl">
              <img
                src="/images/hero-arac.webp"
                alt="Araç Kiralama Filosu"
                width="1920"
                height="1280"
                fetchpriority="high"
                className="h-[210px] w-full object-cover object-center sm:h-[260px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-slate-200">
                <span>Ekonomik, Konfor, SUV ve Premium Segmentler</span>
                <span className="rounded bg-white/15 px-2 py-0.5 font-semibold backdrop-blur-sm">
                  Ücretsiz İptal Seçeneği
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}