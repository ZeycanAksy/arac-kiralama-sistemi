/**
 * Kampanyalar: backend'de genel bir kampanya ucu yok; burada yalnızca sistemde GERÇEKTEN var olan
 * özellikler listelenir (kupon kodu seed verisinde tanımlı, paketler fiyat motorunda, kasko ek hizmet).
 */
export const CAMPAIGNS = [
  {
    id: 'hosgeldin',
    tag: 'Kupon',
    title: 'İlk kiralamada %10 indirim',
    text: 'Rezervasyon sırasında kupon alanına kodu girin; indirim toplam tutardan sunucu tarafında düşülür.',
    code: 'HOSGELDIN10',
  },
  {
    id: 'paketler',
    tag: 'Fiyatlandırma',
    title: 'Uzun kiralamada en ucuz paket',
    text: 'Süreniz günlük, haftalık ve aylık paketlerin en uygun kombinasyonuyla hesaplanır. Örneğin 9 gün, 1 hafta + 2 gün olarak fiyatlanır.',
  },
  {
    id: 'kasko',
    tag: 'Güvence',
    title: 'Tam kasko ile rahat yolculuk',
    text: 'Ek hizmet olarak tam kasko ekleyin; toplam tutarı ödemeden önce görürsünüz, gizli ücret yoktur.',
  },
]
