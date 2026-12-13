import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom scrollTo'yu uygulamaz; ScrollRestoration çağırdığında uyarı basmasın
if (typeof window !== 'undefined') window.scrollTo = vi.fn()

// jsdom IntersectionObserver'ı uygulamaz; kaydırınca beliren bölümler (Framer whileInView) ve filo vitrini ister
if (typeof window !== 'undefined' && !window.IntersectionObserver) {
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
}

afterEach(() => {
  cleanup()
  try {
    localStorage.clear()
  } catch {
    /* node ortamında localStorage yok */
  }
})
