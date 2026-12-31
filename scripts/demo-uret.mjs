// Demo ilanları ve çizimleri üretir. Sabit tohumlu olduğu için her çalıştırmada aynı sonucu verir.
import { mkdirSync, writeFileSync } from "node:fs";

let t = 20261227;
const r = () => { t = (t + 0x6d2b79f5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const ara = (a, b) => Math.round(a + r() * (b - a));
const sec = (l) => l[Math.floor(r() * l.length)];
const olasi = (p) => r() < p;
const yuvarla = (n, k) => Math.round(n / k) * k;
const tarih = () => new Date(Date.UTC(2026, 11, 26) - ara(0, 40) * 864e5).toISOString().slice(0, 10);
const dosyaAdi = (s) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-");

// ---------- Araba ----------
const YAN = ["Sol Ön Çamurluk", "Sol Ön Kapı", "Sol Arka Kapı", "Sol Arka Çamurluk", "Sağ Ön Çamurluk", "Sağ Ön Kapı", "Sağ Arka Kapı", "Sağ Arka Çamurluk", "Ön Tampon", "Arka Tampon", "Motor Kaputu", "Bagaj Kapağı"];
const MODELLER = [
  { marka: "Fiat", seri: "Egea", kasa: "Sedan", sifir: 1_420_000, don: ["Easy", "Urban", "Lounge"], mot: [["1.4 Fire", "Benzin", "1368 cc", "95 hp", ["Manuel"]], ["1.3 Multijet", "Dizel", "1248 cc", "95 hp", ["Manuel"]], ["1.6 Multijet", "Dizel", "1598 cc", "130 hp", ["Manuel", "Otomatik"]]] },
  { marka: "Renault", seri: "Clio", kasa: "Hatchback", sifir: 1_560_000, don: ["Joy", "Touch", "Icon"], mot: [["1.0 TCe", "Benzin", "999 cc", "90 hp", ["Manuel", "Otomatik"]], ["1.5 dCi", "Dizel", "1461 cc", "85 hp", ["Manuel"]]] },
  { marka: "Volkswagen", seri: "Golf", kasa: "Hatchback", sifir: 2_550_000, don: ["Midline", "Comfortline", "Highline"], mot: [["1.0 TSI", "Benzin", "999 cc", "110 hp", ["Manuel", "Yarı Otomatik"]], ["1.6 TDI", "Dizel", "1598 cc", "115 hp", ["Manuel", "Yarı Otomatik"]]] },
  { marka: "Toyota", seri: "Corolla", kasa: "Sedan", sifir: 2_050_000, don: ["Vision", "Dream", "Flame", "Passion"], mot: [["1.5", "Benzin", "1490 cc", "125 hp", ["Manuel", "Otomatik"]], ["1.8 Hybrid", "Hibrit", "1798 cc", "122 hp", ["Otomatik"]]] },
  { marka: "Honda", seri: "Civic", kasa: "Sedan", sifir: 2_350_000, don: ["Elegance", "Executive"], mot: [["1.6 i-VTEC Eco", "LPG & Benzin", "1597 cc", "125 hp", ["Manuel", "Otomatik"]], ["1.5 VTEC Turbo", "Benzin", "1498 cc", "182 hp", ["Otomatik"]]] },
  { marka: "Dacia", seri: "Duster", kasa: "SUV", sifir: 1_850_000, don: ["Comfort", "Prestige"], mot: [["1.5 BlueDCI", "Dizel", "1461 cc", "115 hp", ["Manuel", "Otomatik"]], ["1.3 TCe", "Benzin", "1332 cc", "150 hp", ["Otomatik"]]] },
  { marka: "Hyundai", seri: "i20", kasa: "Hatchback", sifir: 1_380_000, don: ["Jump", "Style", "Elite"], mot: [["1.4 MPI", "Benzin", "1368 cc", "100 hp", ["Manuel", "Otomatik"]], ["1.0 T-GDI", "Benzin", "998 cc", "100 hp", ["Otomatik"]]] },
  { marka: "Ford", seri: "Focus", kasa: "Hatchback", sifir: 2_000_000, don: ["Trend X", "Titanium"], mot: [["1.5 TDCi", "Dizel", "1499 cc", "120 hp", ["Manuel", "Otomatik"]], ["1.6 Ti-VCT", "Benzin", "1596 cc", "125 hp", ["Manuel", "Otomatik"]]] },
];
const RENK = { Beyaz: "#e9edf0", Gri: "#8d979f", Siyah: "#2b3036", Mavi: "#33619b", Kırmızı: "#a8322d" };
const YER = [["İstanbul", "Kadıköy"], ["İstanbul", "Ümraniye"], ["İstanbul", "Kartal"], ["Ankara", "Çankaya"], ["Ankara", "Yenimahalle"], ["İzmir", "Bornova"], ["İzmir", "Karşıyaka"], ["Bursa", "Nilüfer"], ["Antalya", "Muratpaşa"]];

const arabalar = [];
MODELLER.forEach((m) => {
  for (let j = 0; j < 9; j++) {
    const sifir = j === 0;
    const yil = sifir ? 2026 : 2015 + ((j * 4 + ara(0, 2)) % 11);
    const yas = 2026 - yil;
    const km = sifir ? 0 : yuvarla(Math.max(4000, yas * ara(9000, 21000) + ara(0, 9000)), 500);
    // İlk iki motor/vites ağırlıklı olsun ki aynı modelden karşılaştırılabilir ilanlar çıksın.
    const [ad, yakit, hacim, guc, vitesler] = m.mot[j % 3 === 2 ? m.mot.length - 1 : 0];
    const vites = sec(vitesler);
    const d = ara(0, m.don.length - 1);
    let boyali = [], degisen = [], tramer = 0, agir = false;
    if (!sifir && olasi(0.7)) {
      const karisik = [...YAN].sort(() => r() - 0.5);
      boyali = karisik.slice(0, ara(0, 4));
      degisen = karisik.slice(6, 6 + ara(0, 2));
      if (olasi(0.1)) boyali = [...boyali, "Tavan"];
      tramer = yuvarla(boyali.length * ara(3000, 9000) + degisen.length * ara(12000, 28000), 100);
      if (yas > 4 && olasi(0.12)) { agir = true; degisen = [...new Set([...degisen, "Tavan", "Ön Tampon"])]; tramer += ara(140, 260) * 1000; boyali = boyali.filter((p) => p !== "Tavan"); }
    }
    let f = m.sifir * Math.pow(0.935, yas) * (1 - Math.min(0.22, km / 1_400_000)) * (1 + d * 0.03) * (vites === "Manuel" ? 1 : 1.05);
    f *= 1 - boyali.length * 0.008 - degisen.length * 0.02 - (agir ? 0.18 : 0);
    f *= 0.96 + r() * 0.08;
    const renk = sec(Object.keys(RENK));
    const [il, ilce] = j < 5 ? YER[(MODELLER.indexOf(m) + j) % 4] : sec(YER);
    const bilinmez = !sifir && olasi(0.14);
    const tramerYok = !sifir && olasi(0.12);
    const model = `${ad} ${m.don[d]}`;
    const cumle = [
      sifir ? "Araç sıfır kilometredir, plaka ve tescil masrafı alıcıya aittir." : sec(["Aile aracı olarak kullanıldı.", "Şehirler arası yolda kullanıldı.", "İkinci sahibinden, garajda duruyor.", "Uzun süredir aynı kişide."]),
      sifir ? "" : bilinmez ? "Boya ve değişen durumu ekspertizde görülebilir." : boyali.length + degisen.length ? "Boya ve değişen durumu ilan bilgilerinde yazılıdır." : "Boyası ve değişeni yoktur.",
      sifir ? "" : sec(["Son bakımı Kasım 2026'da yapıldı.", ...(km > 95_000 ? ["Triger seti 90.000 km'de değişti."] : ["Lastikleri yeni sayılır."]), "Dört lastik 2025 üretimi.", "Periyodik bakımları yetkili serviste yapıldı.", "Muayenesi 2028'e kadar geçerli."]),
      agir ? "Ağır hasar kaydı vardır, fiyat buna göre belirlenmiştir." : "",
    ].filter(Boolean).join(" ");
    arabalar.push({
      id: `a${String(arabalar.length + 1).padStart(3, "0")}`, tur: "araba",
      baslik: `${yil} ${m.marka} ${m.seri} ${model}${vites === "Manuel" ? "" : " Otomatik"}`,
      fiyat: yuvarla(f, 5000), paraBirimi: "TL", il, ilce, mahalle: null, ilanTarihi: tarih(), aciklama: cumle,
      gorseller: [`/demo/araba-${dosyaAdi(m.kasa)}-${dosyaAdi(renk)}.svg`, `/demo/araba-on-${dosyaAdi(renk)}.svg`],
      kaynakUrl: null, saticiTipi: sifir ? "Yetkili Bayiden" : sec(["Sahibinden", "Sahibinden", "Galeriden"]),
      marka: m.marka, seri: m.seri, model, yil, km, durum: sifir ? "sıfır" : "ikinci el", yakit, vites,
      kasaTipi: m.kasa, motorHacmi: hacim, motorGucu: guc, cekis: "Önden Çekiş", renk,
      boyaliParcalar: bilinmez ? null : boyali, degisenParcalar: bilinmez ? null : degisen,
      tramerTutari: tramerYok ? null : tramer, agirHasarKayitli: bilinmez ? null : agir,
      garanti: sifir ? true : yas <= 2 ? true : olasi(0.1) ? null : false, takas: olasi(0.15) ? null : olasi(0.4),
    });
  }
});
// Usta'nın yakalaması gereken iki durum: şüpheli düşük fiyat ve açıklama/alan çelişkisi.
const ucuz = arabalar.find((a) => a.marka === "Toyota" && a.yil < 2023 && !a.agirHasarKayitli);
ucuz.fiyat = yuvarla(ucuz.fiyat * 0.72, 5000); ucuz.aciklama += " Acil satılıktır.";
const celiski = arabalar.find((a) => a.marka === "Volkswagen" && a.boyaliParcalar?.length > 1);
if (celiski) celiski.aciklama = "Araç tamamen hatasız ve boyasızdır. Şehir içinde kullanıldı.";

// ---------- Ev ----------
const SEMTLER = [
  ["İstanbul", "Kadıköy", "Göztepe", 175_000, 560], ["İstanbul", "Ataşehir", "Barbaros", 135_000, 480],
  ["Ankara", "Çankaya", "Ayrancı", 78_000, 310], ["Ankara", "Etimesgut", "Eryaman", 52_000, 230],
  ["İzmir", "Karşıyaka", "Bostanlı", 118_000, 400], ["İzmir", "Bornova", "Kazımdirik", 72_000, 300],
  ["Bursa", "Nilüfer", "Görükle", 50_000, 220], ["Antalya", "Muratpaşa", "Fener", 92_000, 370],
];
const ODA = { "1+1": [48, 62], "2+1": [72, 95], "3+1": [98, 135], "4+1": [140, 175] };
const evler = [];
for (const [il, ilce, mahalle, m2f, m2k] of SEMTLER)
  for (let j = 0; j < 11; j++) {
    const kiralik = j >= 7;
    const oda = ["3+1", "2+1", "3+1", "3+1", "2+1", "4+1", "1+1", "2+1", "3+1", "2+1", "1+1"][j];
    const net = ara(...ODA[oda]);
    const yas = j === 0 ? 0 : sec([1, 3, 5, 8, 12, 16, 22, 28, 34]);
    const katS = yas > 20 ? ara(4, 7) : ara(5, 14);
    const kat = ara(0, katS);
    const site = yas < 14 && olasi(0.6);
    const asansor = yas < 20 || olasi(0.3), otopark = yas < 15 ? olasi(0.8) : olasi(0.2);
    const esyali = kiralik && olasi(0.3);
    let f = net * (kiralik ? m2k : m2f) * (1.18 - yas * 0.011) * (asansor ? 1.02 : 1) * (otopark ? 1.03 : 1) * (kat === 0 ? 0.92 : 1) * (esyali ? 1.15 : 1) * (0.94 + r() * 0.12);
    f = yuvarla(f, kiralik ? 500 : 25_000);
    const isitma = yas > 25 ? sec(["Kombi (Doğalgaz)", "Merkezi"]) : sec(["Kombi (Doğalgaz)", "Kombi (Doğalgaz)", "Merkezi (Pay Ölçer)", "Yerden Isıtma"]);
    const kredi = yas > 30 ? olasi(0.4) : olasi(0.94);
    const depozito = kiralik ? f * sec([1, 2]) : null;
    const cephe = sec(["Güney", "Güney, Doğu", "Kuzey", "Batı", "Doğu", "Güney, Batı"]);
    evler.push({
      id: `e${String(evler.length + 1).padStart(3, "0")}`, tur: "ev",
      baslik: `${mahalle} ${kiralik ? "kiralık" : "satılık"} ${oda} ${esyali ? "eşyalı " : ""}daire, net ${net} m²`,
      fiyat: f, paraBirimi: "TL", il, ilce, mahalle, ilanTarihi: tarih(),
      aciklama: [
        `${mahalle} Mahallesi'nde, ${kat === 0 ? "giriş katında" : `${katS} katlı binanın ${kat}. katında`} ${oda} daire.`,
        yas === 0 ? "Bina 2026'da tamamlandı, iskânı alındı." : yas > 25 ? "Mutfak ve banyo 2024'te yenilendi." : sec(["Toplu ulaşıma yürüyüş mesafesinde.", "Okul ve market yakınında.", "Ara sokakta, sessiz bir konumda."]),
        kiralik ? sec(["Evcil hayvan kabul edilir.", "En az bir yıl sözleşme yapılacaktır.", "Ocak başında boşalacaktır."]) : sec(["Daire boş, hemen teslim edilir.", "İçinde kiracı vardır, sözleşmesi haziranda bitiyor.", "Mal sahibi oturuyor, iki ay içinde boşaltılır."]),
      ].join(" "),
      gorseller: [`/demo/bina-${katS > 8 ? "yuksek" : katS > 5 ? "orta" : "alcak"}.svg`, `/demo/plan-${oda.replace("+", "-")}.svg`],
      kaynakUrl: null, saticiTipi: yas === 0 ? "İnşaat Firmasından" : sec(["Sahibinden", "Emlak Ofisinden", "Emlak Ofisinden"]),
      islem: kiralik ? "kiralık" : "satılık", konutTipi: site && olasi(0.15) ? "Rezidans" : "Daire",
      brutM2: Math.round(net * 1.2), netM2: net, odaSayisi: oda, binaYasi: olasi(0.06) ? null : yas,
      durum: yas === 0 ? "sıfır" : "ikinci el", bulunduguKat: kat === 0 ? "Giriş Katı" : String(kat), katSayisi: katS,
      isitma, banyoSayisi: net > 120 ? 2 : 1, balkon: olasi(0.85), asansor, otopark: olasi(0.08) ? null : otopark,
      esyali, siteIcinde: site, aidat: olasi(0.14) ? null : yuvarla((site ? 2200 : 700) + net * ara(4, 12), 50),
      depozito, tapuDurumu: kiralik ? null : olasi(0.12) ? null : yas < 2 ? "Kat İrtifakı" : sec(["Kat Mülkiyeti", "Kat Mülkiyeti", "Kat İrtifakı"]),
      krediyeUygun: kiralik ? null : olasi(0.08) ? null : kredi, cephe,
    });
  }

mkdirSync("veri", { recursive: true });
const yaz = (ad, l) => writeFileSync(`veri/${ad}.json`, "[\n" + l.map((x) => JSON.stringify(x)).join(",\n") + "\n]\n");
yaz("araba", arabalar); yaz("ev", evler);

// ---------- Çizimler (fotoğraf değil, demo görseli) ----------
mkdirSync("public/demo", { recursive: true });
const svg = (ic) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#d5dde1"/>${ic}</svg>`;
const zemin = '<rect y="300" width="640" height="100" fill="#b7c2c8"/>';
const GOVDE = {
  sedan: ["M70 265v-38q0-18 22-23l88-14 62-50q10-8 26-8h110q18 0 32 12l54 46 82 10q24 4 24 26v39z", "M210 188l46-38q6-5 14-5h42v43zM326 145h48q12 0 22 8l40 35H326z"],
  hatchback: ["M80 265v-40q0-18 22-23l80-14 58-52q12-10 30-10h150q22 0 34 18l36 58 28 10q14 5 14 20v33z", "M212 186l46-41q6-5 16-5h40v46zM328 140h86q12 0 18 10l22 36H328z"],
  suv: ["M74 262v-56q0-16 20-21l84-15 52-52q12-12 30-12h170q22 0 32 18l32 58 32 10q16 5 16 22v48z", "M206 168l42-42q6-6 16-6h48v48zM326 120h104q12 0 18 10l20 38H326z"],
};
for (const [ad, hex] of Object.entries(RENK)) {
  for (const [kasa, [govde, cam]] of Object.entries(GOVDE))
    writeFileSync(`public/demo/araba-${kasa}-${dosyaAdi(ad)}.svg`, svg(`${zemin}<ellipse cx="320" cy="312" rx="260" ry="12" fill="#97a4ab"/><path d="${govde}" fill="${hex}" stroke="#1d2329" stroke-width="3"/><path d="${cam}" fill="#4a5c68"/><path d="M319 190v70M240 200l-12 60M432 196l18 62" stroke="#1d232955" stroke-width="3" fill="none"/><path d="M74 224h26v14H74zM538 220h26v16h-26z" fill="#f3e3a8"/>${[172, 462].map((x) => `<circle cx="${x}" cy="266" r="44" fill="#1d2329"/><circle cx="${x}" cy="266" r="24" fill="#aab4ba"/><circle cx="${x}" cy="266" r="7" fill="#1d2329"/>`).join("")}`));
  writeFileSync(`public/demo/araba-on-${dosyaAdi(ad)}.svg`, svg(`${zemin}<ellipse cx="320" cy="314" rx="190" ry="12" fill="#97a4ab"/><path d="M190 260h36v50h-36zM414 260h36v50h-36z" fill="#1d2329"/><path d="M170 276v-62q0-20 20-28l34-10 28-58q6-12 20-12h96q14 0 20 12l28 58 34 10q20 8 20 28v62q0 10-10 10H180q-10 0-10-10z" fill="${hex}" stroke="#1d2329" stroke-width="3"/><path d="M242 174l22-46q3-6 10-6h92q7 0 10 6l22 46z" fill="#4a5c68"/><path d="M188 208h52l-10 22h-42zM452 208h-52l10 22h42z" fill="#f3e3a8" stroke="#1d2329" stroke-width="2"/><path d="M254 212h132v22H254zM222 250h196v16H222z" fill="#2b3036"/>`));
}
for (const [ad, kat, en] of [["alcak", 5, 5], ["orta", 7, 5], ["yuksek", 11, 4]]) {
  const h = 250 / kat, w = 260, x0 = 190;
  let p = "";
  for (let k = 0; k < kat; k++) for (let e = 0; e < en; e++) {
    const gx = x0 + 16 + e * ((w - 20) / en), gy = 56 + k * h;
    p += k === kat - 1 && e === Math.floor(en / 2) ? `<rect x="${gx}" y="${gy}" width="${w / en - 18}" height="${h + 4}" fill="#3d4a53"/>` : `<rect x="${gx}" y="${gy}" width="${w / en - 18}" height="${h * 0.58}" fill="${(k * 3 + e) % 5 === 0 ? "#f3e3a8" : "#5d7482"}"/>`;
  }
  writeFileSync(`public/demo/bina-${ad}.svg`, svg(`${zemin}<path d="M40 310V190h110v120zM490 310V150h120v160z" fill="#c4ced3"/><rect x="${x0}" y="40" width="${w}" height="272" fill="#eef1f2" stroke="#1d2329" stroke-width="3"/>${p}`));
}
const PLAN = {
  "1-1": ["M330 60v280M330 220h190", [["Salon", 225, 205], ["Yatak", 425, 145], ["Banyo", 425, 285]]],
  "2-1": ["M300 60v280M300 200h220M410 200v140", [["Salon", 210, 205], ["Yatak", 410, 135], ["Oda", 355, 275], ["Banyo", 465, 275]]],
  "3-1": ["M280 60v280M280 180h240M400 60v280M120 240h160", [["Salon", 200, 155], ["Mutfak", 200, 295], ["Yatak", 340, 125], ["Oda", 460, 125], ["Oda", 340, 265], ["Banyo", 460, 265]]],
  "4-1": ["M270 60v280M270 200h250M352 60v280M436 60v280M120 230h150", [["Salon", 195, 150], ["Mutfak", 195, 290], ["Yatak", 311, 135], ["Oda", 394, 135], ["Oda", 478, 135], ["Oda", 311, 275], ["Banyo", 394, 275], ["WC", 478, 275]]],
};
for (const [ad, [yol, odalar]] of Object.entries(PLAN))
  writeFileSync(`public/demo/plan-${ad}.svg`, svg(`<rect x="120" y="60" width="400" height="280" fill="#f6f8f9" stroke="#1d2329" stroke-width="8"/><path d="${yol}" stroke="#1d2329" stroke-width="5" fill="none"/>${odalar.map(([a, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="sans-serif" font-size="17" fill="#3d4a53">${a}</text>`).join("")}`));
console.log(arabalar.length, "araba,", evler.length, "ev");
