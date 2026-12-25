# Veysel Ustam: proje notları

Konya'da el yapımı 925 ayar gümüş yüzük satan Veysel Ustam'ın sitesi: veyselustam.com.
Projede iki kişi çalışıyor, ikisi de Claude Code kullanıyor. Sohbetler kişinin kendi
bilgisayarında kalır, bu yüzden kalıcı kurallar ve kararlar bu dosyada tutulur.
Yanıtları samimi ve sade Türkçeyle ver.

Depo herkese açık. Bu dosyaya ve koda şifre, anahtar, müşteri bilgisi veya güvenlik
açığı notu yazma.

## Ortak çalışma

- İşe başlamadan önce `git pull`, bitince commit ve push. `main`'e gönderilen kod Vercel
  üzerinden siteye çıkar.
- Aynı dosyada aynı anda çalışmayın. Çakışma olursa diğer kişinin değişikliğini silmeden
  birleştir.
- Önemli bir karar alınınca veya kalıcı bir kural çıkınca bu dosyayı güncelle.
- `.env.local` depoda yok, `.env.local.example` dosyasından oluşturulur.

## Kurallar

- Yalnızca ücretsiz araçlar. Ücretli API veya abonelik önerme.
- Sahibin admin şifresini kullanma. API anahtarını veya şifreyi üçüncü taraf panellere girme.
- Gerçek sipariş verme. Canlı veritabanına onay almadan yazma. Canlı sitede deneme hesabı açma.
- Müşteri yorumları yalnızca müşterinin izniyle ve değiştirilmeden kullanılır.
- Ürün görselleri:
  - İlk görsel gerçek fotoğraf olur, yapay zekâ görselleri ondan sonra gelir.
  - Görsellerde el olmaz. Düz arka plan yerine premium sahneler kullanılır
    (kadife ve fener, ıslak kayrak, antika kutu).
  - Yapay zekânın yazdığı yazı asla yayınlanmaz. Yazılı taşlarda gerçek taş görsele
    yerleştirilir (`scripts/ai_scenes/stone_swap.py`).
  - Ticari kullanımı yasak modeller kullanılmaz (FLUX.1 dev/Kontext dev gibi).
- "Yemen akik" ifadesi müşteriye gösterilmez, hep "Horasan akik" yazılır
  (`src/lib/horasanWording.ts`).

## Teknik yapı

- Next.js 14 App Router, Tailwind, Firebase (Auth ve Firestore), zustand.
- Firebase Storage bu planda çalışmıyor. Admin'den yüklenen fotoğraflar tarayıcıda
  küçültülür (`src/lib/imageCompress.ts`), Firestore `media` koleksiyonuna yazılır ve
  `/api/media/<id>` üzerinden sunulur.
- Admin'den yüklenen videolar yalnızca yükleyen tarayıcıda durur. Kalıcı video için
  `public/videos/` kullanılır.
- Firestore ücretsiz planında günlük okuma sınırı var; dolunca admin'den yüklenen görseller
  de açılmaz. Ziyaretçi anasayfası ürünleri `/api/products` üzerinden alır (Vercel'de 30 dakika
  önbellek; fiyat ve stok değişikliği ziyaretçiye gecikmeli yansır), yönetici canlı okur (ürün dinleyicisi sekme açık kaldıkça kapanmaz, sayfa değişince baştan okunmaz). Admin
  bakım işleri tek okumayı paylaşır (`allProductDocs`). Bütün ürünleri okuyan yeni kod eklerken
  okuma sayısını hesaba kat.
- `firestore.rules` otomatik yayınlanmaz. Değişince Firebase konsolundan elle yayınlanmalı.
- Online satış anahtarı: `src/lib/shop.ts` içindeki `SALES_OPEN`. Şu an açık. Kapıda ödeme
  veya havalede sipariş sonrası müşteriyle iletişime geçilir.
- Stoğu biten ürün "Tükendi" yazmaz: düğme "Sipariş Ver" olur ve ürün bilgisi hazır WhatsApp mesajı
  açar (`src/lib/orderRequest.ts`). Sepete girmez, çünkü stoksuz ürünü ödeme adımı kabul etmez.
- Kartla ödeme (karar: iyzico, 2 Aralık 2026): iyzico'nun 3D Secure ödeme sayfası
  (`src/lib/iyzico.ts`, `/api/payment/start|callback|status`). Kart bilgisi bizim siteye girmez.
  Sipariş önce `paymentMethod: "kart"` ile yazılır (stok o an düşer), sunucu tutarı
  Firestore'daki güncel fiyatlarla kontrol edip ödeme sayfasını açar. Ödendi bilgisi iyzico'ya
  sorularak öğrenilir; admin Siparişler sayfası açılınca ödenen kart siparişine `payment`
  yazılır ve para defterine banka geliri girilir (`recordCardPayment`). Servis hesabı anahtarı
  gerekmez. Anahtarlar yalnızca Vercel ortam değişkenlerinde: `IYZICO_API_KEY`,
  `IYZICO_SECRET_KEY`, `IYZICO_BASE_URL` (sandbox/canlı); "Kartla öde" seçeneği
  `NEXT_PUBLIC_CARD_PAYMENT=1` olunca görünür. Ödenmemiş kart siparişi stoğu tutar; sahibi
  iptal edince stok geri gelir.

## Ürünler ve dil

- Ürün ekleme adımları için `urun-ekle` becerisine bak. Ürün bilgileri `urun-sablonu.md`
  şablonuyla gelir; metin güzelleştirilir ama verilen bilgiler değiştirilmez, yeni bilgi eklenmez.
  Aynı şablon admin ürün formunda da var ("3. Ürün Bilgileri"). "Claude düzenlesin" işaretliyse ürün
  gizli kaydedilir (`needsPolish`); Claude `scripts/read_briefs.py` ile okur, metni
  `src/data/polishedTexts.ts` içine yazar; `/admin` açılınca metin ürüne yazılır. Ürün gizli kalır,
  sahibi kontrol edip kendisi yayına alır.
- Aynı formdaki "Hemen düzenle ve kaydet" tuşu metni Google Gemini'ye (ücretsiz katman) o anda
  6 dilde yazdırıp kaydeder (`/api/polish`, yalnızca yönetici). Anahtar yalnızca Vercel'de
  `GEMINI_API_KEY`; faturalandırma açılmaz. Ücretsiz katmanda Google gönderilen metni
  kullanabilir: bu rotaya yalnızca ürün bilgisi gönderilir, müşteri bilgisi asla.
- Ürün metni süslü ve satışa dönük yazılır: müşterinin arayacağı kelimeler (taş, "925 ayar gümüş
  yüzük", "el yapımı", işçilik, yazı) başlıkta ve ilk cümlelerde doğal biçimde geçer. Verilmeyen
  özellik, köken, şifa ya da kampanya iddiası eklenmez.
- Kod içindeki ürünler `src/data/initialProducts.ts` dosyasında. `/admin` açılınca eksik
  olanlar Firestore'a kopyalanır, ürün kodları da (VU-1001 ve sonrası) o sırada verilir.
- Site 6 dilde: tr, en, es, de, ar, ru. Sayfada karışık dil görünmemeli.
  - Arayüz metinleri: `src/i18n/translations.ts`
  - Katalog metinleri: `src/i18n/catalogContent.ts`
- Ürün başlıkları çevirilerle eşleştirildiği için rastgele değiştirilmemeli.
- Menüler ve alt kategoriler: `src/lib/menus.ts`.
- Dil adresleri: Türkçe adresler öneksiz (`/`, `/product/x`). Diğer diller önekli
  (`/en`, `/es`, `/de`, `/ar`, `/ru`, `/en/product/x`). Dil `src/lib/locale.ts` ile
  adresten okunur (`LanguageContext`). Her sayfanın hreflang ve canonical etiketleri
  `src/lib/localeSeo.tsx` ile üretilir, sitemap 6 dili birlikte listeler. `/tr` ana
  adrese yönlendirilir. Yalnızca anasayfa ve ürün sayfaları dil adresine sahip;
  admin, sepet, giriş ve yasal sayfalar Türkçe kalır. Yeni dil adresi gereken bir
  sayfa eklenirse `isLocalizablePath` ve `src/app/[lang]` altına eklenmeli.
- Eski Etsy mağazasının ilanları (`../../etsy/eski-magaza`, 110 ürün) `src/data/etsyImport.ts` içinde.
  `/admin` açılınca bir kez gizli ürün olarak yazılır (`importEtsyProducts`); `settings/etsyImport`
  işareti silinen ürünün geri gelmesini önler. Görseller Etsy'nin sunucusunda, metinler kısa Türkçe
  taslak, fiyat Etsy USD fiyatı × 51. Usta kontrol edip kendisi yayına alır.
- Pinterest ve Meta katalogları `/feed/meta.csv` üzerinden beslenir.
- Ziyaret takibi (`VisitTracker`, `/api/track`, admin "Ziyaretler"): kayıt ancak ziyaretçi bir şey
  yapınca (fare, dokunma, tuş) ya da sayfa 5 sn görünür kalınca yazılır; otomatik tarayıcılar,
  bot adları ve veri merkezi ağları (`x-vercel-ip-as-number`) sunucuda elenir. Kimlik
  `localStorage`'da: `sid` = `<kalıcı ziyaretçi>.<ziyaret>.<bağlantı izi>` (`src/lib/visitId.ts`). Bağlantı
  izini sunucu ekler: IP + gün + cihaz ailesinin kısaltılmış özeti; IP saklanmaz, iz her gün değişir.
  Aynı ziyaretçi kimliğini ya da aynı izi paylaşan kayıtlar tek kişidir (`groupVisits`), 30 dk
  hareketsizlik yeni ziyaret sayılır. Kural değişikliği gerekmedi. Süre sayfa açıkken de kaydedilir. Tek sayfalık,
  3 sn altı ziyaretler "anlık" sayılır ve Ziyaretler'de varsayılan olarak sayılmaz. Bu davranış
  değişirse gizlilik sayfasındaki cümle (6 dil) de güncellenmeli.
- "Parmağımda Gör" (yüzük deneme): müşteri elinin fotoğrafını çeker, yüzük parmağına
  yerleştirilir (`src/components/product/RingTryOn.tsx`). El tanıma tarayıcıda çalışır
  (MediaPipe, ücretsiz); fotoğraf sunucuya gönderilmez. Buton yalnızca
  `src/data/tryOn.ts` içinde görseli olan ürünlerde çıkar. Yeni yüzük eklemek için: tam
  üstten (taş kameraya bakar) çekilmiş fotoğrafın arka planı silinir, webp olarak
  `public/images/tryon/` altına konur ve o dosyaya bir satır eklenir.

## Yasal sayfalar, sipariş ve yorumlar

- Metinler 6 dilde `src/data/legal/` içinde (`sales.ts` ön bilgilendirme, sözleşme, iade; `privacy.ts`
  KVKK; `ui.ts` düğmeler). Sayfalar: `/on-bilgilendirme`, `/mesafeli-satis`, `/iade`, `/gizlilik`,
  `/iletisim`. Satıcı bilgisi tek yerde: `src/lib/seller.ts`; boş alan sayfada görünmez.
- Ödeme adımında sözleşme onayı zorunlu, siparişe `consent` olarak yazılır. Metin değişirse
  `LEGAL_VERSION` da artırılır.
- Kargo Türkiye içi ücretsiz; yurt dışı için "sipariş öncesi bize yazın" denir.
- Sipariş ve stok tek işlemde yazılır; düşen adet `stockDeductions` içinde durur, iptalde o kadarı
  geri gelir. Sipariş belgesine yeni alan eklenirse `firestore.rules` da güncellenmeli.
- Silinen katalog ürünü Firestore'da `deleted` işaretiyle kalır, yoksa `/admin` onu yeniden eklerdi.
- Yorumu yalnızca ürünü satın almış üye yazar; onaylarken satın alma kontrol edilir. Elle yorum eklenmez.
- Doğrulanmamış iddia yazılmaz (sertifika, ömür boyu garanti, "en iyi", şifa, nazar gibi).
- Ölçü kendiliğinden seçilmez. Birden fazla ölçüsü olan üründe kart düğmesi ürün sayfasına götürür.
- Sepete ürünün çevrilmemiş hâli konur, çeviri gösterirken yapılır. Ürün sayfası ilk hâlini
  sunucudan alır (`ProductSeed`).
- Ziyaretçi, gizlilik sayfasındaki düğmeyle ziyaret takibini kendisi için kapatabilir (`src/lib/visitId.ts`).

## Atölye (stok ve satış takibi)

Ustam Medine'den atölyeyi `/admin/atolye` sayfasından izler. Sekmeler: Özet, İşler, Kasalar,
Hareketler, Döküm, Dökümcüler, Tedarikçiler, Para, Maliyet, Rapor, QR Etiket.
- Kasa = yüzük kasa modeli (`stockGroups`, satılabilir adet burada). Atölyeye özel bilgiler
  (K-001 kodu, gram, uyarı sınırı, dökümcüler) yalnızca yöneticinin okuduğu
  `workshopCases` koleksiyonunda, aynı kimlikle. `stockGroups` herkese açık olduğu için
  gram, işçilik veya fiyat bilgisi oraya yazılmaz.
- Çeşit = kasaya bağlı sitedeki ürün (VU kodu). Ürünün kendi `stock` alanı taş adedidir.
- Her stok değişikliği `stockMovements` defterine yazılır (`recordMovement`, tek işlemde
  stokla birlikte): döküm geldi, yüzük yapıldı, elden satış, fire, iade, sayım. Site
  siparişleri defterde değil `orders` içinde, ekranda birlikte gösterilir.
- Kararlar: stok ölçü bazında değil toplam adet. Dökümcüye has gümüş verilir, gram başı
  işçilik ödenir. Dökümcü birden fazla. Elden satışlar girilir. Kasa kodları K-001 ile
  başlar, elle değiştirilebilir.
- Döküm sekmesi: dökümcüye sipariş (`castOrders`), WhatsApp metni wa.me bağlantısıyla
  gönderilir (API yok). Teslim alınca stok, hareket defteri ve dökümcü carisi tek işlemde
  güncellenir (`receiveCastOrder`).
- Dökümcü carisi (`casterLedger`): `hasGram` dökümcüdeki has gümüş değişimi, `tl` ödenecek
  işçilik değişimi. Teslimde has düşümü = gram × ayar/1000 × (1 + fire%), işçilik = gram ×
  gram işçiliği. Siparişsiz "Döküm geldi" hareketi de dökümcü ve gram girilirse cariye yazar.
- Tedarikçiler (`suppliers`, `supplierLedger`, yalnızca yönetici): bazı modeller döküm değil, başka
  usta/atölyeden hazır alınır. "Mal geldi" = `alim` hareketi (`recordMovement`): kasa stoğu artar,
  tutar tedarikçi carisine borç yazılır, "hemen ödendi" seçilirse para defterine gider de girer.
  Kasaya `supplierId` ve tane başı `buyPrice` yazılır; maliyeti gümüş/döküm yerine alış fiyatıdır.
  Yanlış girişi Hareketler sekmesinden geri almak stok, cari ve parayı birlikte geri çevirir.
- Gümüş fiyatı elle girilir (`settings/workshop`, yalnızca yönetici). Taş maliyeti ve diğer
  maliyetler `workshopCases` içinde; ürün belgelerine maliyet yazılmaz (ürünler herkese açık).
- Para defteri (`cashbook`): nakit kasa ve banka. Elden satış (tutar girildiyse) ve
  dökümcüye işçilik ödemesi kendi kaydıyla birlikte deftere kendiliğinden yazılır, geri
  alınınca o da silinir (`cashId`). Site siparişlerinin parası "Tahsil edildi" ile girilir
  (`source: siparis`, `refId` = sipariş). Ödeme yöntemi kart/havale ise banka, değilse nakit.
- Rapor sekmesi: seçilen ay için satış, kasa bazında tahmini kâr, dökümcüler, gelir/gider;
  CSV (Excel, `;` ayraçlı) ve yazdır. Tahmini maliyet bugünkü gümüş fiyatıyla hesaplanır.
- İşler sekmesi (`workshopJobs`, yalnızca yönetici): yapılacak işlerin hatırlatma listesi.
  İş eklerken önce kasa, sonra çeşit seçilir (stok dışı iş de girilebilir); müşteri, ölçü,
  hazır olma zamanı ve fiyat yazılır. Durumlar: Yapılacak → Yapıldı → Teslim edildi. Stok
  yalnızca teslimde düşer: `deliverJob` kasaya bağlı işi "Elden satış" hareketi olarak
  yazar (`recordMovement`, stok + hareket defteri + para defteri + iş tek işlemde). Ödeme
  nakit ise nakit kasaya, IBAN/havale ya da kredi kartı ise bankaya gelir yazılır. "Teslimi
  geri al" hepsini geri çevirir. Müşteri adı ve telefonu bu koleksiyonda durur, depoya yazılmaz.
  Siparişler sayfasındaki "Atölyeye iş ekle" düğmesi site siparişini her ürün için bir iş yapar
  (`createJobsFromOrder`, `orderId` ile). Bu işler teslimde stok ve para yazmaz: stok sipariş
  gelince düştü, parası "Tahsil edildi" ile girilir.
- QR etiket: `qrcode` paketiyle üretilir, `/admin/atolye?k=<kasa kimliği>` adresini açar.
- Anlık gümüş ve dolar: `/api/silver` (1 dk önbellek). Gümüş gold-api.com spot (USD/ons),
  dolar finans.truncgil.com veya Yahoo Finance `TRY=X` (hangisi önce cevap verirse, 3,5 sn
  zaman aşımı; truncgil dengesiz), ikisi de olmazsa TCMB günlük kuru. Gram TL = ons ÷ 31,1035 × USD/TRY. Bütün admin sayfalarının üstündeki şeritte
  (`SilverBar`) dakikada bir yenilenir. Aynı şeritteki TL/USD seçimi Atölye'deki tutarları
  anlık kurla çevirir (`tl()` → `useSilverStore`). Kayıtlar her zaman TL tutulur, giriş
  kutuları TL'dir. Maliyet hesabı kaydedilen has fiyatıyla yapılır, "Anlık fiyatı al" ile
  doldurulabilir.

## Kontrol ve yayın

1. `npx tsc --noEmit -p .` (`guzel/`, `scratch/` ve `scripts/` altındaki hatalar önemsenmez).
2. `npx next build`.
3. Görünen değişiklikleri `.claude/launch.json` içindeki `prod` önizlemesinde (port 3005) dene.
4. Commit ve `main`'e push. Vercel durumunun başarılı olduğunu kontrol et.

## Depoda olmayanlar

- Instagram ve Pinterest çalışma klasörleri (`veyselustaminstagram`, `veyselustampinterest`)
  büyük olduğu için depoda değil, ayrıca paylaşılıyor.
- Yerel yapay zekâ görsel kurulumu (ComfyUI ve Qwen-Image-Edit, bkz. `scripts/ai_scenes/`)
  bilgisayara özeldir, her makinede ayrıca kurulmalı.

## Bekleyen işler

Sahibin elle yapacakları:
- Satıcı bilgilerini vermek (ad/unvan, açık adres, e-posta, vergi dairesi ve no, ETBİS); `src/lib/seller.ts` içine yazılır.
- Yasal metinleri bir avukata okutmak.
- iyzico başvurusu (vergi levhası, IBAN, ETBİS kaydı gerekir). Onaydan önce sandbox hesabı
  (sandbox-merchant.iyzipay.com) açıp deneme anahtarlarını `.env.local`'a koymak; sonra
  canlı anahtarları Vercel'e eklemek.
- `firestore.rules` dosyasının güncel hâlini Firebase konsolundan yayınlamak (Atölye sayfası
  ve yeni "İşler" sekmesi bunsuz çalışmaz; `workshopJobs` kuralı 22 Kasım 2026'da,
  Tedarikçiler kuralları 3 Aralık 2026'da eklendi).
  Sonra Atölye'de "Kod ver" ile kasalara K-kodlarını vermek.
- `/admin` panelini bir kez açıp kayıt ve ürün kodu işlemlerinin bitmesini beklemek.
- Küçük bir deneme siparişiyle siparişin admin'e düştüğünü kontrol edip iptal etmek.
- Ortağı GitHub'a ve Firebase'e eklemek; Instagram ve Pinterest klasörlerini Drive'dan paylaşmak.

Kod tarafında:
- Yeni sipariş bildirimi (ör. müşterinin sipariş özetini WhatsApp'tan göndermesi).
- İngilizce "Free Worldwide Shipping" yazısının netleştirilmesi; formda ülke alanı yok.
- Hilal yüzüğündeki Osmanlıca yazının metni; Süleyman mührü ayetinin teyidi.
- Yemen Akik alt kategorisi kaldırılacak mı?
- İndirimler gerçekten yalnızca üyelere mi uygulanacak? (Şu an sadece not gösteriliyor.)
