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
};
