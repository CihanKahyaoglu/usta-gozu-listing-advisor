/**
 * Ana sayfadaki örnek. Değerler demo verideki ilanlara öneri motorunun verdiği sonuçtur;
 * tests/cetvel.test.ts motorla ve demo veriyle uyumunu denetler.
 */
export const ORNEK = {
  secilen: { id: "a005", baslik: "2020 Fiat Egea 1.4 Fire Lounge", fiyat: 985_000 },
  benzer: { id: "a007", baslik: "2019 Fiat Egea 1.4 Fire Urban", fiyat: 855_000, puan: 83 },
  ust: {
    id: "a008", baslik: "2022 Fiat Egea 1.4 Fire Urban", fiyat: 1_070_000,
    kazanc: ["2 yaş daha yeni", "23.500 km daha az yol yapmış"],
    kayip: ["Hasar geçmişi daha yüklü", "Donanımı daha alt seviyede (1.4 Fire Urban)"],
  },
} as const;
