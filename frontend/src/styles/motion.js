/**
 * Hareket sistemi: süreler, easing ve ortak varyantlar TEK yerde.
 * Kural: yalnızca transform + opacity animasyonu (GPU, 60fps). `prefers-reduced-motion` açıksa
 * <MotionConfig reducedMotion="user"> (App.jsx) transform animasyonlarını devre dışı bırakır.
 */
export const EASE = [0.22, 1, 0.36, 1] // yumuşak yavaşlayan (easeOutExpo benzeri)

export const DURATION = {
  fast: 0.15, // hover, buton basma
  base: 0.25, // menü açılışı, toast
  slow: 0.4, // sayfa yüklenirken giriş
  reveal: 0.5, // scroll ile görünme
}

/** Aşağıdan 20px yukarı kayarak belirme */
export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.reveal, ease: EASE } },
}

/** Sayfa yüklenirken hero öğeleri: en fazla 400ms */
export const pageLoad = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE } },
}

/** Çocukları sırayla (stagger) gösteren kapsayıcı */
export const stagger = (gap = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: gap, delayChildren: delay } },
})

/** Scroll ile görünme ayarı: yalnızca ilk görünüşte oynar, tekrar oynamaz */
export const VIEWPORT_ONCE = { once: true, amount: 0.2, margin: '0px 0px -40px 0px' }

/** Buton / kart basma efekti */
export const PRESS = { scale: 0.98 }
export const HOVER_LIFT = { y: -2 }
