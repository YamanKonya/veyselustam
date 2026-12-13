import { Language } from "@/i18n/translations";

/**
 * Polished titles and descriptions Claude wrote for products saved from the admin
 * form's template ("Claude düzenlesin"). The owners' facts (`brief` on the product)
 * are the source: the wording is improved, the facts are never changed or added to.
 *
 * Opening /admin writes each entry into its Firestore product (`syncPolishedTexts`)
 * when `version` is higher than the product's `textVersion`, clears `needsPolish` and
 * leaves a waiting product hidden for the owner to activate. Raise `version` to push
 * a corrected text again.
 * Keyed by the Firestore product id.
 */
export interface PolishedText {
  version: number;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export const POLISHED_TEXTS: Record<string, PolishedText> = {
  // Es-Selam model (vu-prod-38): red agate, Ya-Sin 36:58 in thuluth calligraphy, handwork, 14 g
  "vu-prod-38": {
    version: 1,
    title: {
      tr: "Es-Selam Model Yâsîn Suresi 58. Ayet Sülüs Hat Yazılı Kızıl Akik Taşlı El İşçiliği 925 Ayar Gümüş Erkek Yüzüğü",
      en: "Es-Selam Red Agate Men's Ring in 925 Silver, Surah Ya-Sin 36:58 in Thuluth Calligraphy, Handcrafted",
      es: "Anillo de hombre Es-Selam en plata 925 con ágata roja y la aleya 36:58 (Ya-Sin) en caligrafía thuluth, hecho a mano",
      de: "Herrenring Es-Selam aus 925er Silber mit rotem Achat und Vers 36:58 (Ya-Sin) in Thuluth-Kalligrafie, Handarbeit",
      ar: "خاتم رجالي «السلام» من الفضة عيار 925 بحجر العقيق الأحمر منقوش عليه الآية 58 من سورة يس بخط الثلث، صناعة يدوية",
      ru: "Мужское кольцо «Эс-Селям» из серебра 925 пробы с красным агатом и 58-м аятом суры Йа-Син почерком сульс, ручная работа",
    },
    description: {
      tr: [
        "Kızıl akik taşlı, el işçiliği 925 ayar gümüş erkek yüzüğü: Es-Selam modelinin taşına Yâsîn Suresi'nin 58. ayet-i kerimesi sülüs hat sanatıyla kazınmıştır: “Selâmün kavlen min rabbin rahîm” — Çok merhametli bir Rab'den, söz olarak selam.",
        "Kızıl akiğin sıcak rengi ve ustanın elinden çıkan özel işçilik, bu yüzüğü anlamlı bir ayeti elinde taşımak isteyenler için kendine ya da sevdiğine değerli bir hediye yapar.",
        [
          "• Malzeme: 925 ayar gümüş",
          "• Taş: Kızıl akik",
          "• Yazı: Yâsîn Suresi 58. ayet, sülüs hat",
          "• Ağırlık: yaklaşık 14 g",
          "• İşçilik: El işçiliği, özel yapım",
          "• Gönderim: 1–3 iş gününde ücretsiz kargo; yurt dışına gönderim yapılır",
        ].join("\n"),
        "Üzerinde mübarek yazı bulunduğundan, tuvalet gibi yerlere girerken takıyı çıkarmanızı rica ederiz.",
      ].join("\n\n"),
      en: [
        "A handcrafted 925 sterling silver men's ring set with red agate: on the stone of the Es-Selam model, verse 58 of Surah Ya-Sin is engraved in thuluth calligraphy: “Salamun qawlan min rabbin rahim” — “Peace,” a word from a Merciful Lord.",
        "The warm colour of red agate and the master's careful handwork make this ring a meaningful gift for yourself or a loved one who wishes to carry a blessed verse.",
        [
          "• Material: 925 sterling silver",
          "• Stone: Red agate",
          "• Inscription: Surah Ya-Sin, verse 58, in thuluth calligraphy",
          "• Weight: approx. 14 g",
          "• Craftsmanship: Handcrafted, custom-made",
          "• Shipping: Free shipping within 1–3 business days; we ship worldwide",
        ].join("\n"),
        "As it bears a sacred inscription, we kindly ask that you remove the piece before entering the restroom.",
      ].join("\n\n"),
      es: [
        "Anillo de hombre en plata de ley 925 hecho a mano con ágata roja: en la piedra del modelo Es-Selam está grabada en caligrafía thuluth la aleya 58 de la sura Ya-Sin: «Salamun qawlan min rabbin rahim», «Paz», palabra de un Señor Misericordioso.",
        "El cálido color del ágata roja y el cuidadoso trabajo artesanal del maestro hacen de este anillo un regalo valioso para usted o para un ser querido que desee llevar una aleya bendita.",
        [
          "• Material: Plata de ley 925",
          "• Piedra: Ágata roja",
          "• Inscripción: Sura Ya-Sin, aleya 58, en caligrafía thuluth",
          "• Peso: aprox. 14 g",
          "• Elaboración: Hecho a mano, por encargo",
          "• Envío: Envío gratuito en 1–3 días hábiles; enviamos a todo el mundo",
        ].join("\n"),
        "Al llevar una inscripción sagrada, le rogamos que se quite la pieza antes de entrar al baño.",
      ].join("\n\n"),
      de: [
        "Handgefertigter Herrenring aus 925er Sterlingsilber mit rotem Achat: In den Stein des Modells Es-Selam ist Vers 58 der Sure Ya-Sin in Thuluth-Kalligrafie graviert: „Salamun qawlan min rabbin rahim“ – „Friede!“, als Wort von einem barmherzigen Herrn.",
        "Die warme Farbe des roten Achats und die sorgfältige Handarbeit des Meisters machen diesen Ring zu einem wertvollen Geschenk für Sie selbst oder einen geliebten Menschen, der einen gesegneten Vers bei sich tragen möchte.",
        [
          "• Material: 925er Sterlingsilber",
          "• Stein: Roter Achat",
          "• Inschrift: Sure Ya-Sin, Vers 58, in Thuluth-Kalligrafie",
          "• Gewicht: ca. 14 g",
          "• Verarbeitung: Handarbeit, Einzelanfertigung",
          "• Versand: Kostenloser Versand in 1–3 Werktagen; wir liefern weltweit",
        ].join("\n"),
        "Da das Schmuckstück eine heilige Inschrift trägt, bitten wir Sie, es vor dem Betreten der Toilette abzulegen.",
      ].join("\n\n"),
      ar: [
        "خاتم رجالي من الفضة عيار 925 مصنوع يدويًا بحجر العقيق الأحمر: نُقشت على حجر موديل «السلام» الآية 58 من سورة يس بخط الثلث: «سَلَامٌ قَوْلًا مِّن رَّبٍّ رَّحِيمٍ».",
        "اللون الدافئ للعقيق الأحمر والصنعة اليدوية المتقنة على يد الحرفي يجعلان هذا الخاتم هدية قيّمة لك أو لمن تحب ممن يرغب في حمل آية مباركة.",
        [
          "• الخامة: فضة عيار 925",
          "• الحجر: عقيق أحمر",
          "• النقش: الآية 58 من سورة يس بخط الثلث",
          "• الوزن: حوالي 14 غرام",
          "• الصنعة: صناعة يدوية خاصة حسب الطلب",
          "• الشحن: شحن مجاني خلال 1–3 أيام عمل، ونشحن إلى جميع أنحاء العالم",
        ].join("\n"),
        "لأن القطعة تحمل نقشًا مباركًا، نرجو خلعها قبل دخول دورة المياه.",
      ].join("\n\n"),
      ru: [
        "Мужское кольцо ручной работы из серебра 925 пробы с красным агатом: на камне модели «Эс-Селям» каллиграфическим почерком сульс выгравирован 58-й аят суры Йа-Син: «Саламун кавлан мин раббин рахим» — «Мир», слово Милосердного Господа.",
        "Тёплый цвет красного агата и тщательная ручная работа мастера делают это кольцо ценным подарком себе или близкому человеку, который хочет носить с собой благословенный аят.",
        [
          "• Материал: Серебро 925 пробы",
          "• Камень: Красный агат",
          "• Надпись: Сура Йа-Син, 58-й аят, почерк сульс",
          "• Вес: около 14 г",
          "• Изготовление: Ручная работа, на заказ",
          "• Доставка: Бесплатная доставка за 1–3 рабочих дня; отправляем по всему миру",
        ].join("\n"),
        "Так как на изделии есть священная надпись, просим снимать его перед посещением туалета.",
      ].join("\n\n"),
    },
  },
  // Ajurlu Erkek Yüzük (VU-1098): red agate, Ya-Sin 58 hand-engraved, openwork body, 22 g
  "vu-prod-1796064484606": {
    version: 1,
    title: {
      tr: "Yâsîn Suresi 58. Ayet Yazılı Kızıl Akik Taşlı Ajurlu Gümüş Erkek Yüzüğü",
      en: "Surah Ya-Sin 36:58 Engraved Red Agate Openwork Silver Men's Ring",
      es: "Anillo de hombre en plata calada con ágata roja y la aleya 36:58 (Ya-Sin) grabada",
      de: "Durchbrochener Herrenring aus Silber mit rotem Achat und eingraviertem Vers 36:58 (Ya-Sin)",
      ar: "خاتم رجالي من الفضة المخرّمة بحجر العقيق الأحمر منقوش عليه الآية 58 من سورة يس",
      ru: "Ажурное мужское серебряное кольцо с красным агатом и гравировкой суры Йа-Син 36:58",
    },
    description: {
      tr: [
        "Kızıl akik taşın üzerine Yâsîn Suresi'nin 58. ayeti el oymasıyla nakşedilmiştir: “Selâmün kavlen min rabbin rahîm” — Çok merhametli bir Rab'den, söz olarak selam. Taşı taşıyan gümüş gövde ajur işçiliğiyle süslenmiştir. Usta elinden çıkan, tamamen el yapımı bir erkek yüzüğüdür.",
        [
          "• Malzeme: 925 ayar gümüş",
          "• Taş: Doğal kızıl akik",
          "• Ağırlık: yaklaşık 22 g",
          "• İşçilik: Tamamen el yapımı",
          "• Gönderim: 1–3 iş gününde ücretsiz kargo; yurt dışına gönderim yapılır",
        ].join("\n"),
        "Taş ve yazı kişiye özel yapılabilir; detaylar için bizimle iletişime geçin.\nÜzerinde mübarek yazı bulunduğundan, tuvalet gibi yerlere girerken takıyı çıkarmanızı rica ederiz.",
      ].join("\n\n"),
      en: [
        "Verse 58 of Surah Ya-Sin is hand-engraved onto the red agate: “Salamun qawlan min rabbin rahim” — “Peace,” a word from a Merciful Lord. The silver body that holds the stone is finished in openwork. A fully handmade men's ring, the work of a master craftsman.",
        [
          "• Material: 925 sterling silver",
          "• Stone: Natural red agate",
          "• Weight: approx. 22 g",
          "• Craftsmanship: Entirely handmade",
          "• Shipping: Free shipping within 1–3 business days; we ship worldwide",
        ].join("\n"),
        "The stone and inscription can be personalised; contact us for details.\nAs it bears a sacred inscription, we kindly ask that you remove the piece before entering the restroom.",
      ].join("\n\n"),
      es: [
        "La aleya 58 de la sura Ya-Sin está grabada a mano en el ágata roja: «Salamun qawlan min rabbin rahim», «Paz», palabra de un Señor Misericordioso. El cuerpo de plata que sostiene la piedra está trabajado en calado. Un anillo de hombre hecho totalmente a mano, obra de un maestro artesano.",
        [
          "• Material: Plata de ley 925",
          "• Piedra: Ágata roja natural",
          "• Peso: aprox. 22 g",
          "• Elaboración: Totalmente hecho a mano",
          "• Envío: Envío gratuito en 1–3 días hábiles; enviamos a todo el mundo",
        ].join("\n"),
        "La piedra y la inscripción pueden personalizarse; contáctenos para más detalles.\nAl llevar una inscripción sagrada, le rogamos que se quite la pieza antes de entrar al baño.",
      ].join("\n\n"),
      de: [
        "Vers 58 der Sure Ya-Sin ist von Hand in den roten Achat graviert: „Salamun qawlan min rabbin rahim“ – „Friede!“, als Wort von einem barmherzigen Herrn. Der silberne Ringkörper, der den Stein trägt, ist in Durchbrucharbeit gestaltet. Ein vollständig handgefertigter Herrenring aus Meisterhand.",
        [
          "• Material: 925er Sterlingsilber",
          "• Stein: Natürlicher roter Achat",
          "• Gewicht: ca. 22 g",
          "• Verarbeitung: Vollständig von Hand gefertigt",
          "• Versand: Kostenloser Versand in 1–3 Werktagen; wir liefern weltweit",
        ].join("\n"),
        "Stein und Inschrift können individuell gestaltet werden; sprechen Sie uns gerne an.\nDa das Schmuckstück eine heilige Inschrift trägt, bitten wir Sie, es vor dem Betreten der Toilette abzulegen.",
      ].join("\n\n"),
      ar: [
        "نُقشت الآية 58 من سورة يس يدويًا على حجر العقيق الأحمر: «سَلَامٌ قَوْلًا مِّن رَّبٍّ رَّحِيمٍ». جسم الخاتم الفضي الذي يحمل الحجر مشغول بأسلوب التخريم. خاتم رجالي مصنوع يدويًا بالكامل على يد حرفي ماهر.",
        [
          "• الخامة: فضة عيار 925",
          "• الحجر: عقيق أحمر طبيعي",
          "• الوزن: حوالي 22 غرام",
          "• الصنعة: مصنوع يدويًا بالكامل",
          "• الشحن: شحن مجاني خلال 1–3 أيام عمل، ونشحن إلى جميع أنحاء العالم",
        ].join("\n"),
        "يمكن تخصيص الحجر والنقش حسب الطلب؛ تواصل معنا لمزيد من التفاصيل.\nلأن القطعة تحمل نقشًا مباركًا، نرجو خلعها قبل دخول دورة المياه.",
      ].join("\n\n"),
      ru: [
        "На красном агате вручную выгравирован стих 58 суры Йа-Син: «Саламун кавлан мин раббин рахим» — «Мир», слово Милосердного Господа. Серебряный корпус, в который вставлен камень, выполнен в ажурной технике. Мужское кольцо полностью ручной работы, созданное мастером.",
        [
          "• Материал: Серебро 925 пробы",
          "• Камень: Натуральный красный агат",
          "• Вес: около 22 г",
          "• Изготовление: Полностью ручная работа",
          "• Доставка: Бесплатная доставка за 1–3 рабочих дня; отправляем по всему миру",
        ].join("\n"),
        "Камень и надпись можно изготовить на заказ; свяжитесь с нами, чтобы обсудить детали.\nПоскольку на украшении священная надпись, просим снимать его перед посещением туалета.",
      ].join("\n\n"),
    },
  },
  // Red Khorasan agate, "Hasbiyallah wa ni'mal wakil" carved in relief in Kufic script, 23 g
  "vu-prod-1796071064381": {
    version: 1,
    title: {
      tr: "Hasbiyallah Kufi Hat Yazılı Horasan Akik Taşlı El Yapımı Gümüş Erkek Yüzüğü",
      en: "Handmade Silver Men's Ring with Khorasan Agate, Hasbiyallah in Kufic Calligraphy",
      es: "Anillo de plata para hombre hecho a mano con ágata de Jorasán y Hasbiyallah en caligrafía cúfica",
      de: "Handgefertigter Herrenring aus Silber mit Chorasan-Achat und Hasbiyallah in kufischer Kalligrafie",
      ar: "خاتم رجالي من الفضة صناعة يدوية بعقيق خراساني منقوش عليه «حسبي الله» بالخط الكوفي",
      ru: "Мужское серебряное кольцо ручной работы с хорасанским агатом и надписью «Хасбияллах» куфическим письмом",
    },
    description: {
      tr: [
        "El yapımı 925 ayar gümüş erkek yüzüğü: bordo, oval Horasan akik taşın üzerine kûfi hat ile “Hasbiyallâhü ve ni'mel vekîl” yazısı kabartma olarak işlenmiştir — Allah bana yeter; O ne güzel vekildir. Usta işi nakkaş kabartmasıyla hazırlanan bu yüzük, anlamlı bir yazıyı elinde taşımak isteyenler için kendine ya da sevdiğine özel bir hediyedir.",
        [
          "• Malzeme: 925 ayar gümüş",
          "• Taş: Horasan akiki (bordo, oval)",
          "• Ağırlık: yaklaşık 23 g",
          "• İşçilik: El yapımı, usta işi nakkaş kabartma",
          "• Gönderim: 1–3 iş gününde ücretsiz kargo; yurt dışına gönderim yapılır",
        ].join("\n"),
        "Taş ve yazı kişiye özel yapılabilir; detaylar için bizimle iletişime geçin.\nÜzerinde mübarek yazı bulunduğundan, tuvalet gibi yerlere girerken takıyı çıkarmanızı rica ederiz.",
      ].join("\n\n"),
      en: [
        "A handmade 925 sterling silver men's ring: “Hasbiyallahu wa ni'mal wakil” is carved in relief in Kufic calligraphy on a deep red, oval Khorasan agate — Allah is sufficient for me, and He is the best disposer of affairs. Finished with master engraver's relief work, it is a special gift for yourself or a loved one who wishes to carry meaningful words on the hand.",
        [
          "• Material: 925 sterling silver",
          "• Stone: Khorasan agate (deep red, oval)",
          "• Weight: approx. 23 g",
          "• Craftsmanship: Handmade, master engraver's relief work",
          "• Shipping: Free shipping within 1–3 business days; we ship worldwide",
        ].join("\n"),
        "The stone and inscription can be personalised; contact us for details.\nAs it bears a sacred inscription, we kindly ask that you remove the piece before entering the restroom.",
      ].join("\n\n"),
      es: [
        "Anillo de hombre en plata de ley 925 hecho a mano: sobre un ágata de Jorasán ovalada de color rojo oscuro está tallado en relieve, en caligrafía cúfica, «Hasbiyallahu wa ni'mal wakil»: Allah me basta, y Él es el mejor protector. Acabado con relieve de maestro grabador, es un regalo especial para usted o para un ser querido que desee llevar en la mano unas palabras llenas de significado.",
        [
          "• Material: Plata de ley 925",
          "• Piedra: Ágata de Jorasán (rojo oscuro, ovalada)",
          "• Peso: aprox. 23 g",
          "• Elaboración: Hecho a mano, relieve de maestro grabador",
          "• Envío: Envío gratuito en 1–3 días hábiles; enviamos a todo el mundo",
        ].join("\n"),
        "La piedra y la inscripción pueden personalizarse; contáctenos para más detalles.\nAl llevar una inscripción sagrada, le rogamos que se quite la pieza antes de entrar al baño.",
      ].join("\n\n"),
      de: [
        "Handgefertigter Herrenring aus 925er Sterlingsilber: Auf einem dunkelroten, ovalen Chorasan-Achat ist „Hasbiyallahu wa ni'mal wakil“ in kufischer Kalligrafie als Relief gearbeitet – Allah genügt mir, und Er ist der beste Sachwalter. Mit meisterlicher Reliefgravur gefertigt, ist er ein besonderes Geschenk für Sie selbst oder einen lieben Menschen, der bedeutungsvolle Worte an der Hand tragen möchte.",
        [
          "• Material: 925er Sterlingsilber",
          "• Stein: Chorasan-Achat (dunkelrot, oval)",
          "• Gewicht: ca. 23 g",
          "• Verarbeitung: Handgefertigt, meisterliche Reliefgravur",
          "• Versand: Kostenloser Versand in 1–3 Werktagen; wir liefern weltweit",
        ].join("\n"),
        "Stein und Inschrift können individuell gestaltet werden; sprechen Sie uns gerne an.\nDa das Schmuckstück eine heilige Inschrift trägt, bitten wir Sie, es vor dem Betreten der Toilette abzulegen.",
      ].join("\n\n"),
      ar: [
        "خاتم رجالي من الفضة عيار 925 مصنوع يدويًا: على حجر عقيق خراساني بيضاوي بلون أحمر داكن نُقشت بالخط الكوفي البارز عبارة «حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ». بنقش بارز من عمل حرفي ماهر، وهو هدية مميزة لك أو لمن تحب ممن يرغب في حمل كلمات ذات معنى في يده.",
        [
          "• الخامة: فضة عيار 925",
          "• الحجر: عقيق خراساني (أحمر داكن، بيضاوي)",
          "• الوزن: حوالي 23 غرام",
          "• الصنعة: صناعة يدوية بنقش بارز متقن",
          "• الشحن: شحن مجاني خلال 1–3 أيام عمل، ونشحن إلى جميع أنحاء العالم",
        ].join("\n"),
        "يمكن تخصيص الحجر والنقش حسب الطلب؛ تواصل معنا لمزيد من التفاصيل.\nلأن القطعة تحمل نقشًا مباركًا، نرجو خلعها قبل دخول دورة المياه.",
      ].join("\n\n"),
      ru: [
        "Мужское кольцо ручной работы из серебра 925 пробы: на овальном темно-красном хорасанском агате рельефно вырезана куфическим письмом надпись «Хасбияллаху ва ни'маль вакиль» — «Мне достаточно Аллаха, и Он — наилучший Покровитель». Рельефная гравировка выполнена мастером; это особенный подарок себе или близкому человеку, который хочет носить на руке слова, полные смысла.",
        [
          "• Материал: Серебро 925 пробы",
          "• Камень: Хорасанский агат (темно-красный, овальный)",
          "• Вес: около 23 г",
          "• Изготовление: Ручная работа, рельефная гравировка мастера",
          "• Доставка: Бесплатная доставка за 1–3 рабочих дня; отправляем по всему миру",
        ].join("\n"),
        "Камень и надпись можно изготовить на заказ; свяжитесь с нами, чтобы обсудить детали.\nПоскольку на украшении священная надпись, просим снимать его перед посещением туалета.",
      ].join("\n\n"),
    },
  },
  // Jasper, the Prophet's seal engraved with surrounding ornament, engraved shoulders, 23 g
  "vu-prod-1796073046531": {
    version: 1,
    title: {
      tr: "Mühr-i Şerif Gravürlü Casper Taşlı El İşlemesi Gümüş Erkek Yüzüğü",
      en: "Hand-Engraved Silver Men's Ring with the Noble Seal of the Prophet on Jasper",
      es: "Anillo de plata para hombre grabado a mano con el Noble Sello del Profeta en jaspe",
      de: "Handgravierter Herrenring aus Silber mit dem edlen Siegel des Propheten auf Jaspis",
      ar: "خاتم رجالي من الفضة منقوش يدويًا بالختم النبوي الشريف على حجر اليشب",
      ru: "Мужское серебряное кольцо ручной гравировки с благородной печатью Пророка на яшме",
    },
    description: {
      tr: [
        "Emsalsiz bir işçilikle hazırlanan el yapımı 925 ayar gümüş erkek yüzüğü: orijinal casper taşın üzerine, gravür süslemeler arasında Mühr-i Şerif (Mühr-i Nebî), “Allah Resulü Muhammed” yazısı aslına uygun biçimde işlenmiştir. Yüzüğün yan gravürleri de usta elinden, el işçiliğiyle çıkmıştır. Anlamlı ve gösterişli bir yüzük arayanlar için kendine ya da sevdiğine özel bir hediyedir.",
        [
          "• Malzeme: 925 ayar gümüş",
          "• Taş: Orijinal casper (jasper)",
          "• Ağırlık: yaklaşık 23 g",
          "• İşçilik: El yapımı, gravür ve el işçiliği",
          "• Gönderim: 1–3 iş gününde ücretsiz kargo; yurt dışına gönderim yapılır",
        ].join("\n"),
        "Taş ve yazı kişiye özel yapılabilir; detaylar için bizimle iletişime geçin.\nÜzerinde mübarek yazı bulunduğundan, tuvalet gibi yerlere girerken takıyı çıkarmanızı rica ederiz.",
      ].join("\n\n"),
      en: [
        "A handmade 925 sterling silver men's ring of exceptional workmanship: on genuine jasper, set among engraved ornaments, the Noble Seal of the Prophet, “Muhammad, Messenger of Allah”, is engraved faithful to its original form. The engravings on the sides of the ring are also the hand work of a master. A special gift for yourself or a loved one looking for a meaningful and striking ring.",
        [
          "• Material: 925 sterling silver",
          "• Stone: Genuine jasper",
          "• Weight: approx. 23 g",
          "• Craftsmanship: Handmade, engraving and hand work",
          "• Shipping: Free shipping within 1–3 business days; we ship worldwide",
        ].join("\n"),
        "The stone and inscription can be personalised; contact us for details.\nAs it bears a sacred inscription, we kindly ask that you remove the piece before entering the restroom.",
      ].join("\n\n"),
      es: [
        "Anillo de hombre en plata de ley 925 hecho a mano, de una elaboración excepcional: sobre jaspe auténtico, entre adornos grabados, está tallado fiel a su forma original el Noble Sello del Profeta, «Muhammad, Mensajero de Allah». Los grabados de los laterales también son obra manual de un maestro. Un regalo especial para usted o para un ser querido que busque un anillo con significado y presencia.",
        [
          "• Material: Plata de ley 925",
          "• Piedra: Jaspe auténtico",
          "• Peso: aprox. 23 g",
          "• Elaboración: Hecho a mano, grabado y trabajo manual",
          "• Envío: Envío gratuito en 1–3 días hábiles; enviamos a todo el mundo",
        ].join("\n"),
        "La piedra y la inscripción pueden personalizarse; contáctenos para más detalles.\nAl llevar una inscripción sagrada, le rogamos que se quite la pieza antes de entrar al baño.",
      ].join("\n\n"),
      de: [
        "Handgefertigter Herrenring aus 925er Sterlingsilber in außergewöhnlicher Handwerkskunst: Auf echtem Jaspis ist inmitten gravierter Ornamente das edle Siegel des Propheten, „Muhammad, der Gesandte Allahs“, originalgetreu eingraviert. Auch die Gravuren an den Seiten des Rings stammen aus Meisterhand. Ein besonderes Geschenk für Sie selbst oder einen lieben Menschen, der einen bedeutungsvollen und eindrucksvollen Ring sucht.",
        [
          "• Material: 925er Sterlingsilber",
          "• Stein: Echter Jaspis",
          "• Gewicht: ca. 23 g",
          "• Verarbeitung: Handgefertigt, Gravur und Handarbeit",
          "• Versand: Kostenloser Versand in 1–3 Werktagen; wir liefern weltweit",
        ].join("\n"),
        "Stein und Inschrift können individuell gestaltet werden; sprechen Sie uns gerne an.\nDa das Schmuckstück eine heilige Inschrift trägt, bitten wir Sie, es vor dem Betreten der Toilette abzulegen.",
      ].join("\n\n"),
      ar: [
        "خاتم رجالي من الفضة عيار 925 مصنوع يدويًا بصنعة فريدة: على حجر يشب أصلي، وبين الزخارف المحفورة، نُقش الختم النبوي الشريف «محمد رسول الله» على هيئته الأصلية. كما أن النقوش على جانبي الخاتم من عمل يد حرفي ماهر. هدية مميزة لك أو لمن تحب ممن يبحث عن خاتم ذي معنى وحضور لافت.",
        [
          "• الخامة: فضة عيار 925",
          "• الحجر: يشب أصلي",
          "• الوزن: حوالي 23 غرام",
          "• الصنعة: صناعة يدوية بالحفر والنقش",
          "• الشحن: شحن مجاني خلال 1–3 أيام عمل، ونشحن إلى جميع أنحاء العالم",
        ].join("\n"),
        "يمكن تخصيص الحجر والنقش حسب الطلب؛ تواصل معنا لمزيد من التفاصيل.\nلأن القطعة تحمل نقشًا مباركًا، نرجو خلعها قبل دخول دورة المياه.",
      ].join("\n\n"),
      ru: [
        "Мужское кольцо ручной работы из серебра 925 пробы, выполненное с исключительным мастерством: на подлинной яшме среди гравированных узоров вырезана в первоначальном виде благородная печать Пророка — «Мухаммад — Посланник Аллаха». Гравировка по бокам кольца также выполнена мастером вручную. Особенный подарок себе или близкому человеку, который ищет выразительное кольцо, полное смысла.",
        [
          "• Материал: Серебро 925 пробы",
          "• Камень: Подлинная яшма",
          "• Вес: около 23 г",
          "• Изготовление: Ручная работа, гравировка",
          "• Доставка: Бесплатная доставка за 1–3 рабочих дня; отправляем по всему миру",
        ].join("\n"),
        "Камень и надпись можно изготовить на заказ; свяжитесь с нами, чтобы обсудить детали.\nПоскольку на украшении священная надпись, просим снимать его перед посещением туалета.",
      ].join("\n\n"),
    },
  },
  // Black onyx, "Hasbiyallah wa ni'mal wakil" in Kufic relief, Sufi cap on the sides, As-Saffat 7 inside, 23 g
  "vu-prod-1796075141212": {
    version: 1,
    title: {
      tr: "Hasbiyallah Yazılı Siyah Oniks Taşlı Sufi Sikkeli El Oyması Gümüş Erkek Yüzüğü",
      en: "Hand-Carved Sufi Silver Men's Ring with Black Onyx and Hasbiyallah Calligraphy",
      es: "Anillo sufí de plata para hombre tallado a mano con ónix negro y caligrafía Hasbiyallah",
      de: "Handgeschnitzter Sufi-Herrenring aus Silber mit schwarzem Onyx und Hasbiyallah-Kalligrafie",
      ar: "خاتم رجالي صوفي من الفضة منقوش يدويًا بحجر الأونيكس الأسود وعبارة «حسبي الله»",
      ru: "Мужское суфийское серебряное кольцо ручной резьбы с черным ониксом и надписью «Хасбияллах»",
    },
    description: {
      tr: [
        "Sufilik, koruma ve tevekkül temalı, el yapımı 925 ayar gümüş erkek yüzüğü: siyah oniks taşın üzerine kûfi hat ile “Hasbiyallâhü ve ni'mel vekîl” yazısı el oyması kabartma olarak işlenmiştir — Allah bana yeter; O ne güzel vekildir. Yüzüğün yanlarında sufi sikkesi, iç kısmında ise Sâffât Suresi'nin 7. ayeti yer alır: “Ve hıfzan min külli şeytânin mârid” — Onu her türlü inatçı şeytandan koruduk. Anlam yüklü bir yüzük arayanlar için kendine ya da sevdiğine özel bir hediyedir.",
        [
          "• Malzeme: 925 ayar gümüş",
          "• Taş: Siyah oniks",
          "• Ağırlık: yaklaşık 23 g",
          "• İşçilik: El yapımı, kûfi hat ile el oyması kabartma",
          "• Gönderim: 1–3 iş gününde ücretsiz kargo; yurt dışına gönderim yapılır",
        ].join("\n"),
        "Taş ve yazı kişiye özel yapılabilir; detaylar için bizimle iletişime geçin.\nÜzerinde mübarek yazı bulunduğundan, tuvalet gibi yerlere girerken takıyı çıkarmanızı rica ederiz.",
      ].join("\n\n"),
      en: [
        "A handmade 925 sterling silver men's ring on the themes of Sufism, protection and trust in God: “Hasbiyallahu wa ni'mal wakil” is hand-carved in relief in Kufic calligraphy on black onyx — Allah is sufficient for me, and He is the best disposer of affairs. A Sufi dervish cap adorns the sides, and the inside carries verse 7 of Surah As-Saffat: “Wa hifzan min kulli shaytanin marid” — And as protection against every rebellious devil. A special gift for yourself or a loved one looking for a ring full of meaning.",
        [
          "• Material: 925 sterling silver",
          "• Stone: Black onyx",
          "• Weight: approx. 23 g",
          "• Craftsmanship: Handmade, hand-carved Kufic relief calligraphy",
          "• Shipping: Free shipping within 1–3 business days; we ship worldwide",
        ].join("\n"),
        "The stone and inscription can be personalised; contact us for details.\nAs it bears a sacred inscription, we kindly ask that you remove the piece before entering the restroom.",
      ].join("\n\n"),
      es: [
        "Anillo de hombre en plata de ley 925 hecho a mano, con el sufismo, la protección y la confianza en Dios como temas: sobre ónix negro está tallado a mano en relieve, en caligrafía cúfica, «Hasbiyallahu wa ni'mal wakil»: Allah me basta, y Él es el mejor protector. Los laterales llevan el gorro de los derviches sufíes y el interior, la aleya 7 de la sura As-Saffat: «Wa hifzan min kulli shaytanin marid», Y como protección contra todo demonio rebelde. Un regalo especial para usted o para un ser querido que busque un anillo lleno de significado.",
        [
          "• Material: Plata de ley 925",
          "• Piedra: Ónix negro",
          "• Peso: aprox. 23 g",
          "• Elaboración: Hecho a mano, caligrafía cúfica en relieve tallada a mano",
          "• Envío: Envío gratuito en 1–3 días hábiles; enviamos a todo el mundo",
        ].join("\n"),
        "La piedra y la inscripción pueden personalizarse; contáctenos para más detalles.\nAl llevar una inscripción sagrada, le rogamos que se quite la pieza antes de entrar al baño.",
      ].join("\n\n"),
      de: [
        "Handgefertigter Herrenring aus 925er Sterlingsilber zu den Themen Sufismus, Schutz und Gottvertrauen: Auf schwarzem Onyx ist „Hasbiyallahu wa ni'mal wakil“ in kufischer Kalligrafie von Hand als Relief geschnitzt – Allah genügt mir, und Er ist der beste Sachwalter. Die Seiten zeigen die Derwischmütze der Sufis, im Inneren steht Vers 7 der Sure As-Saffat: „Wa hifzan min kulli shaytanin marid“ – Und zum Schutz vor jedem aufsässigen Satan. Ein besonderes Geschenk für Sie selbst oder einen lieben Menschen, der einen bedeutungsvollen Ring sucht.",
        [
          "• Material: 925er Sterlingsilber",
          "• Stein: Schwarzer Onyx",
          "• Gewicht: ca. 23 g",
          "• Verarbeitung: Handgefertigt, handgeschnitzte kufische Reliefkalligrafie",
          "• Versand: Kostenloser Versand in 1–3 Werktagen; wir liefern weltweit",
        ].join("\n"),
        "Stein und Inschrift können individuell gestaltet werden; sprechen Sie uns gerne an.\nDa das Schmuckstück eine heilige Inschrift trägt, bitten wir Sie, es vor dem Betreten der Toilette abzulegen.",
      ].join("\n\n"),
      ar: [
        "خاتم رجالي من الفضة عيار 925 مصنوع يدويًا بروح التصوف والحفظ والتوكل: على حجر أونيكس أسود نُقشت يدويًا بالخط الكوفي البارز عبارة «حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ». يزيّن جانبي الخاتم رسم القلنسوة الصوفية، وفي باطنه الآية 7 من سورة الصافات: «وَحِفْظًا مِّن كُلِّ شَيْطَانٍ مَّارِدٍ». هدية مميزة لك أو لمن تحب ممن يبحث عن خاتم غني بالمعاني.",
        [
          "• الخامة: فضة عيار 925",
          "• الحجر: أونيكس أسود",
          "• الوزن: حوالي 23 غرام",
          "• الصنعة: صناعة يدوية بنقش كوفي بارز محفور باليد",
          "• الشحن: شحن مجاني خلال 1–3 أيام عمل، ونشحن إلى جميع أنحاء العالم",
        ].join("\n"),
        "يمكن تخصيص الحجر والنقش حسب الطلب؛ تواصل معنا لمزيد من التفاصيل.\nلأن القطعة تحمل نقشًا مباركًا، نرجو خلعها قبل دخول دورة المياه.",
      ].join("\n\n"),
      ru: [
        "Мужское кольцо ручной работы из серебра 925 пробы на темы суфизма, защиты и упования на Бога: на черном ониксе вручную рельефно вырезана куфическим письмом надпись «Хасбияллаху ва ни'маль вакиль» — «Мне достаточно Аллаха, и Он — наилучший Покровитель». По бокам изображена шапка суфийского дервиша, а на внутренней стороне — 7-й аят суры Ас-Саффат: «Ва хифзан мин кулли шайтанин марид» — «И для защиты от всякого мятежного дьявола». Особенный подарок себе или близкому человеку, который ищет кольцо, полное смысла.",
        [
          "• Материал: Серебро 925 пробы",
          "• Камень: Черный оникс",
          "• Вес: около 23 г",
          "• Изготовление: Ручная работа, куфическая рельефная резьба вручную",
          "• Доставка: Бесплатная доставка за 1–3 рабочих дня; отправляем по всему миру",
        ].join("\n"),
        "Камень и надпись можно изготовить на заказ; свяжитесь с нами, чтобы обсудить детали.\nПоскольку на украшении священная надпись, просим снимать его перед посещением туалета.",
      ].join("\n\n"),
    },
  },
  // Red agate, Seal of David with 12 prophets' names and An-Naml 30, twin swords and Jerusalem gate on the sides, 34 g
  "vu-prod-1796076939642": {
    version: 2,
    title: {
      tr: "Mühr-ü Davud Yazılı Kızıl Akik Taşlı Kudüs Kapısı El Oyması 925 Ayar Gümüş Erkek Yüzüğü",
      en: "Seal of David Engraved Red Agate Men's Ring in 925 Silver, Hand-Carved Jerusalem Gate",
      es: "Anillo de hombre en plata 925 con ágata roja grabada con el Sello de David y la Puerta de Jerusalén tallada a mano",
      de: "Herrenring aus 925er Silber mit rotem Achat, graviertem Siegel Davids und handgeschnitztem Jerusalemer Tor",
      ar: "خاتم رجالي من الفضة عيار 925 بحجر العقيق الأحمر منقوش عليه خاتم داود وباب القدس محفور يدويًا",
      ru: "Мужское кольцо из серебра 925 пробы с красным агатом, гравировкой «Печать Давуда» и резными Иерусалимскими вратами",
    },
    description: {
      tr: [
        "Kızıl akik taşlı, el oyması 925 ayar gümüş erkek yüzüğü: taşın üzerine Hz. Davud'un (as) tılsımlı mührü, Mühr-ü Davud işlenmiştir. Mührün içinde Davud, Süleyman, Eyyüb, Salih, İlyas, Şuayb, İsa, Musa, İbrahim, Lût, Nuh ve Hud peygamberlerin isimleri ile Neml Suresi'nin 30. ayet-i kerimesi yazılıdır: “İnnehû min Süleymâne ve innehû bismillâhirrahmânirrahîm” — O, Süleyman'dandır ve o, Rahmân ve Rahîm olan Allah'ın adıyladır.",
        "Yüzüğün iki yanında çift kılıç ve Kudüs kapısı el oymasıyla nakşedilmiştir. Usta elinden çıkan bu özel yapım yüzük, anlamlı bir mührü elinde taşımak isteyenler için kendine ya da sevdiğine değerli bir hediyedir.",
        [
          "• Malzeme: 925 ayar gümüş",
          "• Taş: Kızıl akik",
          "• Ağırlık: yaklaşık 34 g",
          "• İşçilik: El oyması, özel yapım",
          "• Gönderim: 1–3 iş gününde ücretsiz kargo; yurt dışına gönderim yapılır",
        ].join("\n"),
        "Taş ve yazı kişiye özel yapılabilir; detaylar için bizimle iletişime geçin.\nÜzerinde mübarek yazı bulunduğundan, tuvalet gibi yerlere girerken takıyı çıkarmanızı rica ederiz.",
      ].join("\n\n"),
      en: [
        "A hand-carved 925 sterling silver men's ring set with red agate: the stone bears the talismanic seal of the Prophet David (peace be upon him), the Seal of David. Within the seal are the names of the prophets David, Solomon, Job, Salih, Elijah, Shuayb, Jesus, Moses, Abraham, Lot, Noah and Hud, together with verse 30 of Surah An-Naml: “Innahu min Sulaymana wa innahu bismillahir-rahmanir-rahim” — It is from Solomon, and it is: In the name of Allah, the Most Gracious, the Most Merciful.",
        "Both sides of the ring are hand-carved with twin swords and the gate of Jerusalem. Custom-made by a master craftsman, it is a meaningful gift for yourself or a loved one who wishes to carry a seal full of meaning.",
        [
          "• Material: 925 sterling silver",
          "• Stone: Red agate",
          "• Weight: approx. 34 g",
          "• Craftsmanship: Hand-carved, custom-made",
          "• Shipping: Free shipping within 1–3 business days; we ship worldwide",
        ].join("\n"),
        "The stone and inscription can be personalised; contact us for details.\nAs it bears a sacred inscription, we kindly ask that you remove the piece before entering the restroom.",
      ].join("\n\n"),
      es: [
        "Anillo de hombre en plata de ley 925 tallado a mano con ágata roja: en la piedra está grabado el sello talismánico del profeta David (la paz sea con él), el Sello de David. Dentro del sello figuran los nombres de los profetas David, Salomón, Job, Salih, Elías, Shuayb, Jesús, Moisés, Abraham, Lot, Noé y Hud, junto con la aleya 30 de la sura An-Naml: «Innahu min Sulaymana wa innahu bismillahir-rahmanir-rahim», «Es de Salomón, y dice: En el nombre de Dios, el Clemente, el Misericordioso».",
        "A ambos lados del anillo están tallados a mano dos espadas cruzadas y la puerta de Jerusalén. Hecho por encargo en manos de un maestro artesano, es un regalo valioso para usted o para un ser querido que desee llevar un sello lleno de significado.",
        [
          "• Material: Plata de ley 925",
          "• Piedra: Ágata roja",
          "• Peso: aprox. 34 g",
          "• Elaboración: Tallado a mano, hecho por encargo",
          "• Envío: Envío gratuito en 1–3 días hábiles; enviamos a todo el mundo",
        ].join("\n"),
        "La piedra y la inscripción pueden personalizarse; contáctenos para más detalles.\nAl llevar una inscripción sagrada, le rogamos que se quite la pieza antes de entrar al baño.",
      ].join("\n\n"),
      de: [
        "Handgeschnitzter Herrenring aus 925er Sterlingsilber mit rotem Achat: Auf dem Stein ist das talismanische Siegel des Propheten David (Friede sei mit ihm), das Siegel Davids, eingraviert. Im Siegel stehen die Namen der Propheten David, Salomo, Hiob, Salih, Elias, Schuaib, Jesus, Moses, Abraham, Lot, Noah und Hud sowie Vers 30 der Sure An-Naml: „Innahu min Sulaymana wa innahu bismillahir-rahmanir-rahim“ – „Es ist von Salomo, und es lautet: Im Namen Allahs, des Allerbarmers, des Barmherzigen.“",
        "Beide Seiten des Rings zeigen handgeschnitzte Doppelschwerter und das Tor von Jerusalem. Als Einzelanfertigung aus Meisterhand ist er ein wertvolles Geschenk für Sie selbst oder einen geliebten Menschen, der ein bedeutungsvolles Siegel tragen möchte.",
        [
          "• Material: 925er Sterlingsilber",
          "• Stein: Roter Achat",
          "• Gewicht: ca. 34 g",
          "• Verarbeitung: Von Hand geschnitzt, Einzelanfertigung",
          "• Versand: Kostenloser Versand in 1–3 Werktagen; wir liefern weltweit",
        ].join("\n"),
        "Stein und Inschrift können individuell gestaltet werden; sprechen Sie uns gerne an.\nDa das Schmuckstück eine heilige Inschrift trägt, bitten wir Sie, es vor dem Betreten der Toilette abzulegen.",
      ].join("\n\n"),
      ar: [
        "خاتم رجالي من الفضة عيار 925 محفور يدويًا بحجر العقيق الأحمر: نُقش على الحجر خاتم نبي الله داود عليه السلام. وفي داخل الخاتم أسماء الأنبياء داود وسليمان وأيوب وصالح وإلياس وشعيب وعيسى وموسى وإبراهيم ولوط ونوح وهود، مع الآية 30 من سورة النمل: «إِنَّهُ مِن سُلَيْمَانَ وَإِنَّهُ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ».",
        "يزيّن جانبي الخاتم سيفان متقابلان وباب القدس محفوران يدويًا. خاتم مصنوع حسب الطلب على يد حرفي ماهر، وهدية قيّمة لك أو لمن تحب ممن يرغب في حمل خاتم غني بالمعاني.",
        [
          "• الخامة: فضة عيار 925",
          "• الحجر: عقيق أحمر",
          "• الوزن: حوالي 34 غرام",
          "• الصنعة: محفور يدويًا، صناعة خاصة حسب الطلب",
          "• الشحن: شحن مجاني خلال 1–3 أيام عمل، ونشحن إلى جميع أنحاء العالم",
        ].join("\n"),
        "يمكن تخصيص الحجر والنقش حسب الطلب؛ تواصل معنا لمزيد من التفاصيل.\nلأن القطعة تحمل نقشًا مباركًا، نرجو خلعها قبل دخول دورة المياه.",
      ].join("\n\n"),
      ru: [
        "Мужское кольцо из серебра 925 пробы с ручной резьбой и красным агатом: на камне выгравирована талисманная печать пророка Давуда (мир ему) — «Печать Давуда». Внутри печати — имена пророков Давуда, Сулеймана, Айюба, Салиха, Ильяса, Шуайба, Исы, Мусы, Ибрахима, Лута, Нуха и Худа, а также 30-й аят суры Ан-Намль: «Иннаху мин Сулеймана ва иннаху бисмилляхи-р-рахмани-р-рахим» — «Оно от Сулеймана, и оно гласит: Во имя Аллаха, Милостивого, Милосердного».",
        "С обеих сторон кольца вручную вырезаны два скрещенных меча и врата Иерусалима. Кольцо изготовлено мастером на заказ и станет ценным подарком себе или близкому человеку, который хочет носить печать, полную смысла.",
        [
          "• Материал: Серебро 925 пробы",
          "• Камень: Красный агат",
          "• Вес: около 34 г",
          "• Изготовление: Ручная резьба, изготовлено на заказ",
          "• Доставка: Бесплатная доставка за 1–3 рабочих дня; отправляем по всему миру",
        ].join("\n"),
        "Камень и надпись можно изготовить на заказ; свяжитесь с нами, чтобы обсудить детали.\nПоскольку на украшении священная надпись, просим снимать его перед посещением туалета.",
      ].join("\n\n"),
    },
  },
  // Double-headed Seljuk eagle (Etsy import vu-etsy-011): octagonal red agate, hand-carved, 23.5 g
  "vu-etsy-011": {
    version: 1,
    title: {
      tr: "Çift Başlı Selçuklu Kartalı El Oyması Kızıl Akik Taşlı Sekizgen 925 Ayar Gümüş Erkek Yüzüğü",
      en: "Double-Headed Seljuk Eagle Carved Red Agate Octagonal Men's Ring in 925 Silver, Hand-Engraved",
      es: "Anillo de hombre octogonal en plata 925 con ágata roja y águila bicéfala selyúcida tallada a mano",
      de: "Achteckiger Herrenring aus 925er Silber mit rotem Achat und handgeschnittenem seldschukischem Doppeladler",
      ar: "خاتم رجالي مثمّن من الفضة عيار 925 بحجر العقيق الأحمر منقوش عليه النسر السلجوقي ذو الرأسين، نقش يدوي",
      ru: "Восьмиугольное мужское кольцо из серебра 925 пробы с красным агатом и резным сельджукским двуглавым орлом, ручная гравировка",
    },
    description: {
      tr: [
        "El oyması 925 ayar gümüş erkek yüzüğü: sekizgen kızıl akik taşın üzerine çift başlı Selçuklu kartalı işlenmiştir. Yüzüğün gövdesi usta elinden gravür oymayla, taş ise yine mikroskop altında elle oyulmuştur.",
        "Osman Bey dizisinde oynayan oyuncunun parmağındaki yüzük modelidir. Selçuklu kartalının gücünü elinde taşımak isteyenler için kendine ya da sevdiğine değerli bir hediye.",
        [
          "• Malzeme: 925 ayar gümüş",
          "• Taş: Kızıl akik, sekizgen",
          "• Motif: Çift başlı Selçuklu kartalı",
          "• Ağırlık: yaklaşık 23,5 g",
          "• İşçilik: El oyması gravür, mikroskop altında taş oyması",
          "• Gönderim: 1–3 iş gününde ücretsiz kargo; yurt dışına gönderim yapılır",
        ].join("\n"),
      ].join("\n\n"),
      en: [
        "A hand-carved 925 sterling silver men's ring: a double-headed Seljuk eagle is carved on an octagonal red agate. The ring is engraved by the master's hand, and the stone is also hand-carved under a microscope.",
        "This is the ring model worn by the actor in the Osman Bey series. A meaningful gift for yourself or a loved one who wishes to carry the strength of the Seljuk eagle.",
        [
          "• Material: 925 sterling silver",
          "• Stone: Red agate, octagonal",
          "• Motif: Double-headed Seljuk eagle",
          "• Weight: approx. 23.5 g",
          "• Craftsmanship: Hand engraving; stone carved under a microscope",
          "• Shipping: Free shipping within 1–3 business days; we ship worldwide",
        ].join("\n"),
      ].join("\n\n"),
      es: [
        "Anillo de hombre en plata de ley 925 tallado a mano: sobre un ágata roja octogonal está tallada el águila bicéfala selyúcida. El anillo está grabado a mano por el maestro y la piedra se talla también a mano bajo microscopio.",
        "Es el modelo de anillo que lleva el actor de la serie Osman Bey. Un regalo valioso para usted o para un ser querido que desee llevar la fuerza del águila selyúcida.",
        [
          "• Material: Plata de ley 925",
          "• Piedra: Ágata roja, octogonal",
          "• Motivo: Águila bicéfala selyúcida",
          "• Peso: aprox. 23,5 g",
          "• Elaboración: Grabado a mano; piedra tallada bajo microscopio",
          "• Envío: Envío gratuito en 1–3 días hábiles; enviamos a todo el mundo",
        ].join("\n"),
      ].join("\n\n"),
      de: [
        "Handgravierter Herrenring aus 925er Sterlingsilber: In den achteckigen roten Achat ist der seldschukische Doppeladler geschnitten. Der Ring wird vom Meister von Hand graviert, der Stein ebenfalls von Hand unter dem Mikroskop geschnitten.",
        "Es ist das Ringmodell, das der Schauspieler in der Serie Osman Bey trägt. Ein wertvolles Geschenk für Sie selbst oder einen geliebten Menschen, der die Stärke des seldschukischen Adlers bei sich tragen möchte.",
        [
          "• Material: 925er Sterlingsilber",
          "• Stein: Roter Achat, achteckig",
          "• Motiv: Seldschukischer Doppeladler",
          "• Gewicht: ca. 23,5 g",
          "• Verarbeitung: Handgravur; Stein unter dem Mikroskop geschnitten",
          "• Versand: Kostenloser Versand in 1–3 Werktagen; weltweite Lieferung",
        ].join("\n"),
      ].join("\n\n"),
      ar: [
        "خاتم رجالي من الفضة الإسترلينية عيار 925 بنقش يدوي: نُقش على حجر العقيق الأحمر المثمّن النسر السلجوقي ذو الرأسين. نُقش الخاتم بيد المعلّم، ونُقش الحجر يدويًا أيضًا تحت المجهر.",
        "إنه طراز الخاتم الذي يرتديه الممثل في مسلسل عثمان بك. هدية قيّمة لك أو لمن تحب ممن يرغب في حمل قوة النسر السلجوقي.",
        [
          "• المادة: فضة إسترلينية عيار 925",
          "• الحجر: عقيق أحمر مثمّن",
          "• الزخرفة: النسر السلجوقي ذو الرأسين",
          "• الوزن: نحو 23.5 غ",
          "• الصنعة: نقش يدوي، والحجر منقوش تحت المجهر",
          "• الشحن: شحن مجاني خلال 1–3 أيام عمل؛ نشحن إلى جميع أنحاء العالم",
        ].join("\n"),
      ].join("\n\n"),
      ru: [
        "Мужское кольцо из серебра 925 пробы с ручной гравировкой: на восьмиугольном красном агате вырезан сельджукский двуглавый орёл. Кольцо гравирует мастер вручную, камень также вырезан вручную под микроскопом.",
        "Это модель кольца, которое носит актёр в сериале «Осман Бей». Ценный подарок себе или близкому человеку, который хочет носить с собой силу сельджукского орла.",
        [
          "• Материал: серебро 925 пробы",
          "• Камень: красный агат, восьмиугольный",
          "• Мотив: сельджукский двуглавый орёл",
          "• Вес: около 23,5 г",
          "• Работа: ручная гравировка; камень вырезан под микроскопом",
          "• Доставка: бесплатная доставка за 1–3 рабочих дня; отправляем по всему миру",
        ].join("\n"),
      ].join("\n\n"),
    },
  },
};
