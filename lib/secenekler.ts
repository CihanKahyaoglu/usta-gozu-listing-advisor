export const YAKITLAR = ["Benzin", "Dizel", "LPG & Benzin", "Hibrit", "Elektrik"];
export const VITESLER = ["Manuel", "Otomatik", "Yarı Otomatik"];
export const KASALAR = ["Sedan", "Hatchback", "SUV", "Station Wagon", "Coupe", "Cabrio", "MPV", "Pick-up"];
export const KONUT_TIPLERI = ["Daire", "Rezidans", "Müstakil Ev", "Villa", "Yazlık"];
export const ODALAR = ["1+0", "1+1", "2+1", "3+1", "4+1", "5+1"];
export const ISITMALAR = ["Kombi (Doğalgaz)", "Merkezi", "Merkezi (Pay Ölçer)", "Yerden Isıtma", "Klima", "Soba", "Yok"];

/** Öneri listeleri; serbest yazım da kabul edilir. */
export const SERILER: Record<string, string[]> = {
  Dacia: ["Duster", "Sandero"],
  Fiat: ["Egea", "Fiorino", "500"],
  Ford: ["Focus", "Fiesta", "Kuga"],
  Honda: ["Civic", "City", "CR-V"],
  Hyundai: ["i20", "Bayon", "Tucson"],
  Opel: ["Astra", "Corsa"],
  Peugeot: ["208", "308", "3008"],
  Renault: ["Clio", "Megane", "Captur"],
  Skoda: ["Octavia", "Superb"],
  Toyota: ["Corolla", "Yaris", "C-HR"],
  Volkswagen: ["Golf", "Polo", "Passat"],
};

export const ILLER =
  "Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kırıkkale,Kırklareli,Kırşehir,Kilis,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak".split(",");

export const ILCELER: Record<string, string[]> = {
  İstanbul: ["Ataşehir", "Beşiktaş", "Kadıköy", "Kartal", "Maltepe", "Şişli", "Ümraniye", "Üsküdar"],
  Ankara: ["Çankaya", "Etimesgut", "Keçiören", "Yenimahalle"],
  İzmir: ["Bornova", "Buca", "Karşıyaka", "Konak"],
  Bursa: ["Nilüfer", "Osmangazi"],
  Antalya: ["Konyaaltı", "Muratpaşa"],
};
export const MAHALLELER: Record<string, string[]> = {
  Kadıköy: ["Göztepe"], Ataşehir: ["Barbaros"], Çankaya: ["Ayrancı"], Etimesgut: ["Eryaman"],
  Karşıyaka: ["Bostanlı"], Bornova: ["Kazımdirik"], Nilüfer: ["Görükle"], Muratpaşa: ["Fener"],
};

/** Kaporta çizimindeki parçalar. */
export const PARCALAR = [
  "Ön Tampon", "Motor Kaputu", "Tavan", "Bagaj Kapağı", "Arka Tampon",
  "Sol Ön Çamurluk", "Sol Ön Kapı", "Sol Arka Kapı", "Sol Arka Çamurluk",
  "Sağ Ön Çamurluk", "Sağ Ön Kapı", "Sağ Arka Kapı", "Sağ Arka Çamurluk",
];
/** Taşıyıcı ya da pahalı işlem sayılan yerler. */
export const KRITIK_PARCA = /tavan|direk|sasi|podye/;
