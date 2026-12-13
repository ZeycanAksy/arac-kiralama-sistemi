export const DEFAULT_CAMPAIGN_BANNERS = [
    {
      id: 'aylik-firsat',
      badge: 'AYLIK KİRALAMA FIRSATI',
      title: 'Aylık Kiralamaya Özel Fırsatlar RentGo’da',
      highlight: '%25’e Varan',
      subHighlight: 'Uzun Dönem İndirimi!',
      description: '30 günlük paketlerde günlük fiyata göre büyük avantaj, ücretsiz bakım ve 7/24 yol yardım dahil.',
      code: 'AYLIK25',
      footerTitle: 'Aylık Kiralama Kampanyası',
      gradient: 'from-blue-900 via-blue-700 to-sky-600',
    },
    {
      id: 'hosgeldin-10',
      badge: 'İLK KİRALAMAYA ÖZEL',
      title: 'İlk Rezervasyonunda Anında İndirim',
      highlight: '%10 İndirim',
      subHighlight: 'Kupon Kodu: HOSGELDIN10',
      description: 'Üye ol, dilediğin aracı seç ve ödeme adımında kupon kodunu girerek anında indirim kazan.',
      code: 'HOSGELDIN10',
      footerTitle: 'İlk Kiralama Kampanyası',
      gradient: 'from-slate-900 via-rose-900 to-red-700',
    },
    {
      id: 'haftalik-kasko',
      badge: 'GÜVENLİ YOLCULUK PAKETİ',
      title: 'Haftalık Kiralamalarda Tam Kasko Avantajı',
      highlight: '7 Gün +',
      subHighlight: 'En Uygun Paket Fiyatı!',
      description: 'Haftalık ve üzeri kiralamalarda en ekonomik paket kombinasyonu otomatik hesaplanır.',
      code: 'HAFTA7',
      footerTitle: 'Haftalık & Tam Kasko Kampanyası',
      gradient: 'from-indigo-950 via-purple-900 to-indigo-700',
    },
  ]
  
  const EXTRA_GRADIENTS = [
    'from-emerald-950 via-teal-800 to-emerald-600',
    'from-amber-950 via-orange-800 to-amber-600',
    'from-slate-900 via-zinc-800 to-neutral-700',
  ]
  
  /** Backend'den gelen aktif kuponları vitrin kampanyalarıyla birleştirir */
  export function mergeCampaignsWithCoupons(apiCoupons = []) {
    const baseCodes = new Set(DEFAULT_CAMPAIGN_BANNERS.map((c) => c.code.toUpperCase()))
  
    const dynamicFromAdmin = (apiCoupons || [])
      .filter((c) => c.is_active && !baseCodes.has((c.code || '').toUpperCase()))
      .map((c, index) => {
        const discountLabel =
          c.discount_type === 'percent' ? `%${Number(c.value)} İndirim` : `₺${Number(c.value)} İndirim`
        return {
          id: `coupon-${c.id}`,
          badge: 'ÖZEL KUPON FIRSATI',
          title: `${c.code} Kodu ile Anında Avantaj`,
          highlight: discountLabel,
          subHighlight: `Kupon Kodu: ${c.code}`,
          description: `Rezervasyon ödeme adımında "${c.code}" kupon kodunu kullanarak ${discountLabel.toLowerCase()} fırsatından yararlanın.`,
          code: c.code,
          footerTitle: `${c.code} Kampanyası`,
          gradient: EXTRA_GRADIENTS[index % EXTRA_GRADIENTS.length],
        }
      })
  
    return [...DEFAULT_CAMPAIGN_BANNERS, ...dynamicFromAdmin]
  }