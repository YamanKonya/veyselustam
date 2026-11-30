# Yeni ürün şablonu

**En kolayı:** Admin → Ürün Ekle formunda "3. Ürün Bilgileri" bölümü bu şablondur. Fotoğrafları,
fiyatı, stoğu girip bu bölümü doldurun, "Claude düzenlesin" işaretli kaydedin. Sonra Claude'a
"şablondaki ürünleri düzenle" deyin. Metin hazır olunca `/admin` panelini bir kez açın; metin
ürüne yazılır. Ürün gizli kalır, kontrol edip siz yayına alırsınız.

Formu kullanamıyorsanız aşağıdakini doldurup mesajla da gönderebilirsiniz.

Bu şablonu kopyalayıp doldurun, fotoğraflarla birlikte Claude'a gönderin ve "bu ürünü ekle"
deyin. Bilmediğiniz satırı boş bırakın; Claude fotoğraftan anlayabildiğini önerir, gerisini sorar.

Claude metni güzelleştirir ama sizin verdiğiniz bilgilerin dışına çıkmaz: taş, ayar, gram,
yazı, fiyat ve ölçüler aynen kalır, olmayan bir özellik uydurulmaz.

```
ÜRÜN ADI (model adı):
KASA (varsa, ör. K-003 Zülfikari Nakkaş):
NEREDE GÖRÜNSÜN: Erkek Yüzük / Bayan Yüzük / Kolye & Madalyon / Alyans / Broş & Rozet
TAŞ: (ör. Horasan akik, hematit, oniks, firuze, kızıl akik, taşsız)
TAŞ RENGİ / ŞEKLİ: (ör. bordo, oval)
TAŞTAKİ YAZI / İŞLEME: (ör. "Ya Hafız" yazılı, mühür, düz; yazı yoksa boş)
KUTSAL YAZI VAR MI: evet / hayır
GÜMÜŞ: 925 ayar
YAKLAŞIK GRAM:
İŞÇİLİK: (ör. el oyması, nakkaş işlemeli, kalemkâr)
FİYAT (TL):
ÜYE FİYATI (TL, varsa):
İNDİRİMDEN ÖNCEKİ FİYAT (TL, kampanya varsa):
STOK (adet):
ÖLÇÜLER: (ör. 15-30 arası hepsi, ya da sadece 18, 19, 20)
VİTRİNDE OLSUN MU: evet / hayır
HİKÂYESİ / ANLATMAK İSTEDİKLERİNİZ: (birkaç cümle, kendi sözlerinizle; anlamı, nereden
  esinlendiği, kime yakışır; Claude bunu düzeltip güzelleştirir)
FOTOĞRAFLAR: (ilki ana görsel olur; gerçek fotoğraf, el olmadan; dosyaları mesaja ekleyin)
NOT:
```

## Claude ne yapar

1. Fotoğraflara bakar, şablonla uyuşmayan bir şey görürse (ör. yazılan taş farklı görünüyorsa) sorar.
2. Başlığı sitedeki düzene göre kurar: "<Model> Model <Taş> Taşlı El Oyması Gümüş Erkek Yüzüğü".
3. Açıklamayı sizin hikâyenizden, sade ve sıcak bir dille yazar; 6 dile (tr, en, es, de, ar, ru) çevirir.
4. Görselleri hazırlar (ilk görsel gerçek fotoğraf), ürünü siteye ekler, kontrol edip yayınlar.
5. Size ürün bağlantısını verir. Sonra `/admin` panelini bir kez açmanız yeterli (stok takibi ve
   VU kodu o an başlar).

## Uyulan kurallar

- "Yemen akik" yazılmaz, "Horasan akik" yazılır.
- Yapay zekânın yazdığı yazı görselde yer almaz; taştaki yazı gerçek fotoğraftan gelir.
- Verilmeyen bilgi (gram, ayar, taşın kökeni, şifa iddiası vb.) eklenmez.
- Kutsal yazılı ürünlere bakım notu eklenir.
