import type { Language } from "@/i18n/translations";
import type { Clause } from "./sales";

// Gizlilik ve KVKK aydınlatma metni. Sitede hangi veri işleniyorsa burada yazar:
// yeni bir araç, ağ hizmeti ya da takip eklenince 6 dil birlikte güncellenir.
export const PRIVACY_UPDATED = "24.12.2026";

export type PrivacyText = {
  title: string;
  updated: string;
  intro: string;
  sections: Clause[];
  controller: string;
  optOutTitle: string;
  optOutText: string;
  optOutOn: string;
  optOutOff: string;
  optOutOffState: string;
};

export const PRIVACY_TEXT: Record<Language, PrivacyText> = {
  tr: {
    title: "Gizlilik ve KVKK Aydınlatma Metni",
    updated: "Son güncelleme",
    intro:
      "Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (KVKK) 10. maddesi uyarınca hangi kişisel verilerinizi, neden ve nasıl işlediğimizi anlatır. Veri sorumlusu, bilgileri aşağıda bulunan satıcıdır.",
    controller: "Veri sorumlusu ve iletişim",
    sections: [
      {
        h: "Sipariş ve üyelik bilgileri",
        p: [
          "Sipariş verirken yazdığınız ad, telefon, e-posta, teslimat adresi, sipariş notu ve aldığınız ürünler; siparişi hazırlamak, göndermek, sizinle iletişim kurmak ve yasal kayıtları tutmak için işlenir. Hukuki sebep: sözleşmenin kurulması ve ifası ile yasal yükümlülüğümüz (KVKK m. 5/2-c ve ç).",
          "Üye olursanız ad, e-posta ve üyelik bilgileriniz hesabınızı yürütmek için işlenir. Yorum yazarsanız adınız ve yorumunuz onaylandıktan sonra ürün sayfasında görünür.",
          "Sipariş sayfanızın bağlantısı yalnızca size verilir. Sayfada teslimat bilgileriniz bulunduğu için bu bağlantıyı başkalarıyla paylaşmayın.",
        ],
      },
      {
        h: "Ziyaret istatistikleri",
        p: [
          "Sitenin nasıl kullanıldığını anlamak için şunları kaydederiz: açılan sayfa ve ürünler, kalma süresi, zaman, cihaz türü, dil, sizi yönlendiren site veya kampanya, ülke ve şehir düzeyinde yaklaşık konum. Hukuki sebep: temel haklarınıza zarar vermemek kaydıyla meşru menfaatimiz (KVKK m. 5/2-f).",
          "Aynı ziyaretçiyi iki kez saymamak için tarayıcınızda kalıcı, rastgele bir kimlik saklanır. IP adresinizi kaydetmeyiz; ondan, her gün değişen ve geri çevrilmesi amaçlanmayan kısaltılmış bir iz üretiriz. Bu kayıtları adınızla veya siparişinizle eşleştirmeyiz ve reklam için kullanmayız.",
          "Aşağıdaki düğmeyle bu kaydı istediğiniz zaman kapatabilirsiniz.",
        ],
      },
      {
        h: "Tarayıcınızda saklananlar",
        p: [
          "Sepetiniz, dil ve para birimi seçiminiz, oturumunuz ve yukarıdaki ziyaret kimliği tarayıcınızın yerel deposunda tutulur. Reklam çerezi kullanmıyoruz. Tarayıcınızın site verilerini temizleyince hepsi silinir.",
          "\"Parmağımda Gör\" özelliğinde el fotoğrafınız yalnızca cihazınızda işlenir, bize gönderilmez ve saklanmaz.",
        ],
      },
      {
        h: "Kimlerle paylaşılır",
        p: [
          "Teslimat bilgileriniz kargo firmasıyla paylaşılır. Kartla ödeme seçilirse ödeme, iyzico'nun güvenli sayfasında alınır; kart bilgileriniz bize ulaşmaz, siparişin tamamlanması için ad, iletişim, adres ve sepet bilgisi iyzico'ya iletilir. Yasal bir talep olursa yetkili kurumlara bilgi verilir.",
          "Site Vercel üzerinde yayınlanır; üyelik ve sipariş kayıtları Google Firebase'de tutulur. Bazı ürün görselleri ikas ve Etsy sunucularından, \"Parmağımda Gör\" özelliğinin dosyaları jsDelivr ve Google sunucularından yüklenir; bu sunucular bağlantı kurduğunuzda IP adresinizi görür. WhatsApp veya Instagram'dan yazarsanız o hizmetlerin kendi koşulları geçerlidir.",
          "Bu hizmetlerin sunucuları yurt dışında olabileceğinden verileriniz, KVKK'nın 9. maddesi çerçevesinde yurt dışına aktarılabilir. Verilerinizi kimseye satmayız.",
        ],
      },
      {
        h: "Nasıl toplanır, ne kadar saklanır",
        p: [
          "Veriler, sitedeki formlar ve sitenin kendisi aracılığıyla elektronik ortamda, WhatsApp veya telefonla yazdığınızda ise doğrudan sizden toplanır.",
          "Sipariş ve fatura kayıtları ilgili mevzuattaki süreler (ticari defter ve belgelerde 10 yıl) boyunca, üyelik bilgileri üyeliğiniz sürdükçe, ziyaret kayıtları istatistik amacı için gerekli olduğu sürece saklanır; sonra silinir veya anonim hâle getirilir.",
        ],
      },
      {
        h: "Haklarınız",
        p: [
          "KVKK'nın 11. maddesi uyarınca verilerinizin işlenip işlenmediğini ve amacını öğrenme, bilgi isteme, yurt içinde veya yurt dışında kimlere aktarıldığını bilme, eksik veya yanlış verinin düzeltilmesini, silinmesini veya yok edilmesini ve bunun aktarılan kişilere bildirilmesini isteme, otomatik analiz sonucu aleyhinize çıkan sonuca itiraz etme ve kanuna aykırı işleme nedeniyle zararınızın giderilmesini isteme haklarına sahipsiniz.",
          "Talebinizi aşağıdaki bilgilerden bize iletebilirsiniz; en geç 30 gün içinde ücretsiz yanıtlarız. Yanıtı yeterli bulmazsanız Kişisel Verileri Koruma Kuruluna şikâyette bulunabilirsiniz.",
        ],
      },
    ],
    optOutTitle: "Ziyaret istatistiği tercihi",
    optOutText: "Bu tarayıcıda ziyaret kaydı açık.",
    optOutOffState: "Bu tarayıcıda ziyaret kaydı kapalı. Kimliğiniz silindi.",
    optOutOff: "Ziyaret kaydını kapat",
    optOutOn: "Yeniden aç",
  },
  en: {
    title: "Privacy Notice",
    updated: "Last updated",
    intro:
      "This notice explains which personal data we process, why and how, under Article 10 of the Turkish Personal Data Protection Law No. 6698 (KVKK). The data controller is the seller named below.",
    controller: "Data controller and contact",
    sections: [
      {
        h: "Orders and accounts",
        p: [
          "The name, phone number, email, delivery address, order note and products you enter when ordering are processed to prepare and ship the order, to contact you and to keep the records required by law. Legal basis: forming and performing the contract, and our legal obligations (KVKK Art. 5/2-c and ç).",
          "If you sign up, your name, email and account details are processed to run your account. If you write a review, your name and review appear on the product page after approval.",
          "The link to your order page is given only to you. It shows your delivery details, so please do not share it.",
        ],
      },
      {
        h: "Visit statistics",
        p: [
          "To understand how the site is used we record: pages and products opened, time spent, time of visit, device type, language, the referring site or campaign, and approximate location at country and city level. Legal basis: our legitimate interest, provided it does not harm your fundamental rights (KVKK Art. 5/2-f).",
          "A persistent random ID is kept in your browser so that one visitor is not counted twice. We do not record your IP address; we derive from it a shortened trace that changes every day and is not meant to be reversed. We do not link these records to your name or order, and do not use them for advertising.",
          "You can switch this off at any time with the button below.",
        ],
      },
      {
        h: "What is stored in your browser",
        p: [
          "Your cart, language and currency choice, your session and the visit ID above are kept in your browser's local storage. We use no advertising cookies. Clearing the site data in your browser removes all of it.",
          "With the ring try-on feature, the photo of your hand is processed only on your device. It is never sent to us or stored.",
        ],
      },
      {
        h: "Who receives your data",
        p: [
          "Your delivery details are shared with the courier. If you pay by card, payment is taken on iyzico's secure page: your card details never reach us, and your name, contact details, address and cart are passed to iyzico to complete the order. Authorities receive information where the law requires it.",
          "The site is hosted on Vercel; accounts and orders are kept on Google Firebase. Some product images load from ikas and Etsy servers, and the ring try-on files from jsDelivr and Google servers; these servers see your IP address when you connect. If you write to us on WhatsApp or Instagram, the terms of those services apply.",
          "Because these servers may be outside Türkiye, your data may be transferred abroad under Article 9 of KVKK. We never sell your data.",
        ],
      },
      {
        h: "How it is collected and how long it is kept",
        p: [
          "Data is collected electronically through the forms on the site and the site itself, or directly from you when you write or call.",
          "Order and invoice records are kept for the periods set by law (10 years for commercial records), account details for as long as you have an account, and visit records for as long as the statistics need them. They are then deleted or anonymised.",
        ],
      },
      {
        h: "Your rights",
        p: [
          "Under Article 11 of KVKK you may learn whether and why your data is processed, request information, know to whom it is transferred in Türkiye or abroad, ask for it to be corrected, deleted or destroyed and for recipients to be told, object to a result against you produced solely by automated analysis, and claim compensation for damage caused by unlawful processing.",
          "Send your request using the details below; we reply free of charge within 30 days. If you are not satisfied, you may complain to the Turkish Personal Data Protection Board.",
        ],
      },
    ],
    optOutTitle: "Visit statistics preference",
    optOutText: "Visit recording is on in this browser.",
    optOutOffState: "Visit recording is off in this browser. Your ID has been deleted.",
    optOutOff: "Turn off visit recording",
    optOutOn: "Turn on again",
  },
  es: {
    title: "Aviso de privacidad",
    updated: "Última actualización",
    intro:
      "Este aviso explica qué datos personales tratamos, por qué y cómo, conforme al artículo 10 de la Ley turca n.º 6698 de Protección de Datos Personales (KVKK). El responsable del tratamiento es el vendedor indicado más abajo.",
    controller: "Responsable y contacto",
    sections: [
      {
        h: "Pedidos y cuentas",
        p: [
          "El nombre, teléfono, correo, dirección de entrega, nota y productos que indica al hacer un pedido se tratan para prepararlo y enviarlo, comunicarnos con usted y llevar los registros exigidos por la ley. Base jurídica: celebración y ejecución del contrato y nuestras obligaciones legales (KVKK art. 5/2-c y ç).",
          "Si se registra, su nombre, correo y datos de cuenta se tratan para gestionar su cuenta. Si escribe una reseña, su nombre y la reseña aparecen en la página del producto tras su aprobación.",
          "El enlace a la página de su pedido se le entrega solo a usted. Contiene sus datos de entrega, así que no lo comparta.",
        ],
      },
      {
        h: "Estadísticas de visitas",
        p: [
          "Para entender cómo se usa el sitio registramos: páginas y productos abiertos, tiempo de permanencia, momento de la visita, tipo de dispositivo, idioma, sitio o campaña de origen y ubicación aproximada a nivel de país y ciudad. Base jurídica: nuestro interés legítimo, siempre que no perjudique sus derechos fundamentales (KVKK art. 5/2-f).",
          "En su navegador se guarda un identificador aleatorio permanente para no contar dos veces al mismo visitante. No registramos su dirección IP; a partir de ella generamos una huella abreviada que cambia cada día y no está pensada para revertirse. No vinculamos estos registros con su nombre ni su pedido, ni los usamos para publicidad.",
          "Puede desactivarlo en cualquier momento con el botón de abajo.",
        ],
      },
      {
        h: "Qué se guarda en su navegador",
        p: [
          "Su carrito, el idioma y la moneda elegidos, su sesión y el identificador de visita se guardan en el almacenamiento local de su navegador. No usamos cookies publicitarias. Al borrar los datos del sitio en su navegador se elimina todo.",
          "En la prueba virtual del anillo, la foto de su mano se procesa solo en su dispositivo. No se nos envía ni se guarda.",
        ],
      },
      {
        h: "Quién recibe sus datos",
        p: [
          "Sus datos de entrega se comparten con la empresa de mensajería. Si paga con tarjeta, el pago se realiza en la página segura de iyzico: los datos de su tarjeta no nos llegan, y su nombre, contacto, dirección y carrito se transmiten a iyzico para completar el pedido. Las autoridades reciben información cuando la ley lo exige.",
          "El sitio se aloja en Vercel; las cuentas y los pedidos se guardan en Google Firebase. Algunas imágenes se cargan desde servidores de ikas y Etsy, y los archivos de la prueba virtual desde servidores de jsDelivr y Google; esos servidores ven su dirección IP al conectarse. Si nos escribe por WhatsApp o Instagram, se aplican las condiciones de esos servicios.",
          "Como estos servidores pueden estar fuera de Turquía, sus datos pueden transferirse al extranjero conforme al artículo 9 de la KVKK. Nunca vendemos sus datos.",
        ],
      },
      {
        h: "Cómo se recogen y cuánto se conservan",
        p: [
          "Los datos se recogen electrónicamente mediante los formularios y el propio sitio, o directamente de usted cuando nos escribe o llama.",
          "Los registros de pedidos y facturas se conservan durante los plazos legales (10 años para los documentos comerciales), los datos de cuenta mientras tenga cuenta y los registros de visitas mientras la estadística los necesite. Después se eliminan o anonimizan.",
        ],
      },
      {
        h: "Sus derechos",
        p: [
          "Conforme al artículo 11 de la KVKK puede saber si se tratan sus datos y con qué fin, pedir información, conocer a quién se transfieren en Turquía o en el extranjero, solicitar su corrección, supresión o destrucción y que se comunique a los destinatarios, oponerse a un resultado desfavorable obtenido solo por análisis automático y reclamar una indemnización por un tratamiento ilícito.",
          "Envíenos su solicitud con los datos de abajo; respondemos gratis en un máximo de 30 días. Si la respuesta no le satisface, puede reclamar ante la Autoridad turca de Protección de Datos Personales.",
        ],
      },
    ],
    optOutTitle: "Preferencia sobre estadísticas",
    optOutText: "El registro de visitas está activado en este navegador.",
    optOutOffState: "El registro de visitas está desactivado en este navegador. Su identificador se ha eliminado.",
    optOutOff: "Desactivar el registro",
    optOutOn: "Volver a activar",
  },
  de: {
    title: "Datenschutzhinweise",
    updated: "Zuletzt aktualisiert",
    intro:
      "Diese Hinweise erklären gemäß Artikel 10 des türkischen Datenschutzgesetzes Nr. 6698 (KVKK), welche personenbezogenen Daten wir warum und wie verarbeiten. Verantwortlich ist der unten genannte Verkäufer.",
    controller: "Verantwortlicher und Kontakt",
    sections: [
      {
        h: "Bestellungen und Konten",
        p: [
          "Name, Telefon, E-Mail, Lieferadresse, Bestellnotiz und die gekauften Produkte verarbeiten wir, um die Bestellung vorzubereiten und zu versenden, Sie zu kontaktieren und gesetzliche Aufzeichnungen zu führen. Rechtsgrundlage: Abschluss und Erfüllung des Vertrags sowie unsere gesetzlichen Pflichten (KVKK Art. 5/2-c und ç).",
          "Wenn Sie sich registrieren, verarbeiten wir Name, E-Mail und Kontodaten zur Führung Ihres Kontos. Wenn Sie eine Bewertung schreiben, erscheinen Ihr Name und die Bewertung nach der Freigabe auf der Produktseite.",
          "Den Link zu Ihrer Bestellseite erhalten nur Sie. Die Seite zeigt Ihre Lieferdaten, bitte teilen Sie den Link nicht.",
        ],
      },
      {
        h: "Besuchsstatistik",
        p: [
          "Um zu verstehen, wie die Seite genutzt wird, erfassen wir: geöffnete Seiten und Produkte, Verweildauer, Zeitpunkt, Gerätetyp, Sprache, verweisende Seite oder Kampagne sowie den ungefähren Standort auf Länder- und Stadtebene. Rechtsgrundlage: unser berechtigtes Interesse, sofern Ihre Grundrechte nicht verletzt werden (KVKK Art. 5/2-f).",
          "In Ihrem Browser wird eine dauerhafte Zufallskennung gespeichert, damit derselbe Besucher nicht doppelt gezählt wird. Ihre IP-Adresse speichern wir nicht; wir leiten daraus eine gekürzte Spur ab, die sich täglich ändert und nicht zurückgerechnet werden soll. Wir verknüpfen diese Daten nicht mit Ihrem Namen oder Ihrer Bestellung und nutzen sie nicht für Werbung.",
          "Mit der Schaltfläche unten können Sie dies jederzeit abschalten.",
        ],
      },
      {
        h: "Was in Ihrem Browser gespeichert wird",
        p: [
          "Warenkorb, Sprach- und Währungswahl, Ihre Anmeldung und die Besuchskennung liegen im lokalen Speicher Ihres Browsers. Werbe-Cookies verwenden wir nicht. Wenn Sie die Websitedaten im Browser löschen, wird alles entfernt.",
          "Bei der Ring-Anprobe wird das Foto Ihrer Hand nur auf Ihrem Gerät verarbeitet. Es wird weder an uns gesendet noch gespeichert.",
        ],
      },
      {
        h: "Wer Ihre Daten erhält",
        p: [
          "Ihre Lieferdaten geben wir an den Paketdienst weiter. Bei Kartenzahlung erfolgt die Zahlung auf der sicheren Seite von iyzico: Ihre Kartendaten erreichen uns nicht; Name, Kontaktdaten, Adresse und Warenkorb werden zur Abwicklung an iyzico übermittelt. Behörden erhalten Auskunft, wenn das Gesetz es verlangt.",
          "Die Website läuft bei Vercel; Konten und Bestellungen liegen bei Google Firebase. Einige Produktbilder werden von Servern von ikas und Etsy geladen, die Dateien der Ring-Anprobe von jsDelivr und Google; diese Server sehen beim Verbinden Ihre IP-Adresse. Schreiben Sie uns über WhatsApp oder Instagram, gelten deren Bedingungen.",
          "Da diese Server außerhalb der Türkei stehen können, werden Ihre Daten gegebenenfalls nach Artikel 9 KVKK ins Ausland übermittelt. Wir verkaufen Ihre Daten nicht.",
        ],
      },
      {
        h: "Erhebung und Speicherdauer",
        p: [
          "Die Daten werden elektronisch über die Formulare und die Website selbst erhoben oder direkt bei Ihnen, wenn Sie uns schreiben oder anrufen.",
          "Bestell- und Rechnungsdaten bewahren wir für die gesetzlichen Fristen auf (10 Jahre für Geschäftsunterlagen), Kontodaten, solange Ihr Konto besteht, und Besuchsdaten, solange die Statistik sie benötigt. Danach werden sie gelöscht oder anonymisiert.",
        ],
      },
      {
        h: "Ihre Rechte",
        p: [
          "Nach Artikel 11 KVKK können Sie erfahren, ob und wozu Ihre Daten verarbeitet werden, Auskunft verlangen, die Empfänger im In- und Ausland erfahren, Berichtigung, Löschung oder Vernichtung sowie die Mitteilung an Empfänger verlangen, einem nachteiligen Ergebnis rein automatischer Analyse widersprechen und Schadenersatz bei rechtswidriger Verarbeitung fordern.",
          "Senden Sie Ihre Anfrage an die Kontaktdaten unten; wir antworten kostenlos innerhalb von 30 Tagen. Sind Sie nicht zufrieden, können Sie sich bei der türkischen Datenschutzbehörde beschweren.",
        ],
      },
    ],
    optOutTitle: "Einstellung zur Besuchsstatistik",
    optOutText: "Die Besuchserfassung ist in diesem Browser aktiv.",
    optOutOffState: "Die Besuchserfassung ist in diesem Browser aus. Ihre Kennung wurde gelöscht.",
    optOutOff: "Besuchserfassung ausschalten",
    optOutOn: "Wieder einschalten",
  },
  ar: {
    title: "إشعار الخصوصية",
    updated: "آخر تحديث",
    intro:
      "يوضح هذا الإشعار البيانات الشخصية التي نعالجها وسبب ذلك وكيفيته، وفقًا للمادة 10 من قانون حماية البيانات الشخصية التركي رقم 6698 (KVKK). المسؤول عن البيانات هو البائع المذكور أدناه.",
    controller: "المسؤول عن البيانات والتواصل",
    sections: [
      {
        h: "الطلبات والعضوية",
        p: [
          "نعالج الاسم والهاتف والبريد الإلكتروني وعنوان التسليم وملاحظة الطلب والمنتجات التي اشتريتموها لتجهيز الطلب وشحنه والتواصل معكم وحفظ السجلات التي يفرضها القانون. الأساس القانوني: إبرام العقد وتنفيذه والتزاماتنا القانونية (KVKK المادة 5/2-c و ç).",
          "إذا أنشأتم حسابًا نعالج الاسم والبريد وبيانات الحساب لإدارته. وإذا كتبتم تقييمًا يظهر اسمكم وتقييمكم في صفحة المنتج بعد الموافقة عليه.",
          "رابط صفحة طلبكم يُعطى لكم وحدكم، وهو يعرض بيانات التسليم، فلا تشاركوه مع أحد.",
        ],
      },
      {
        h: "إحصاءات الزيارة",
        p: [
          "لفهم كيفية استخدام الموقع نسجل: الصفحات والمنتجات المفتوحة، ومدة البقاء، ووقت الزيارة، ونوع الجهاز، واللغة، والموقع أو الحملة المُحيلة، والموقع التقريبي على مستوى الدولة والمدينة. الأساس القانوني: مصلحتنا المشروعة بشرط عدم الإضرار بحقوقكم الأساسية (KVKK المادة 5/2-f).",
          "يُحفظ في متصفحكم معرّف عشوائي دائم حتى لا يُحسب الزائر نفسه مرتين. لا نسجل عنوان IP؛ بل ننتج منه أثرًا مختصرًا يتغير كل يوم ولا يُقصد عكسه. لا نربط هذه السجلات باسمكم أو طلبكم ولا نستخدمها للإعلانات.",
          "يمكنكم إيقاف ذلك في أي وقت بالزر أدناه.",
        ],
      },
      {
        h: "ما يُحفظ في متصفحكم",
        p: [
          "تُحفظ السلة واختيار اللغة والعملة وجلسة الدخول ومعرّف الزيارة في التخزين المحلي للمتصفح. لا نستخدم ملفات تعريف ارتباط إعلانية. عند مسح بيانات الموقع من المتصفح يُحذف كل ذلك.",
          "في ميزة تجربة الخاتم تُعالج صورة يدكم على جهازكم فقط، ولا تُرسل إلينا ولا تُحفظ.",
        ],
      },
      {
        h: "مع من تُشارك",
        p: [
          "تُشارك بيانات التسليم مع شركة الشحن. وعند الدفع بالبطاقة يتم الدفع على صفحة iyzico الآمنة: لا تصل إلينا بيانات البطاقة، ويُنقل الاسم وبيانات التواصل والعنوان والسلة إلى iyzico لإتمام الطلب. وتُقدَّم المعلومات إلى الجهات المختصة عندما يفرض القانون ذلك.",
          "يُستضاف الموقع على Vercel، وتُحفظ الحسابات والطلبات في Google Firebase. تُحمَّل بعض صور المنتجات من خوادم ikas وEtsy، وملفات تجربة الخاتم من خوادم jsDelivr وGoogle، وترى هذه الخوادم عنوان IP عند الاتصال. وإذا راسلتمونا عبر واتساب أو إنستغرام فتسري شروط تلك الخدمات.",
          "قد تكون هذه الخوادم خارج تركيا، لذا قد تُنقل بياناتكم إلى الخارج في إطار المادة 9 من KVKK. لا نبيع بياناتكم لأحد.",
        ],
      },
      {
        h: "كيفية الجمع ومدة الحفظ",
        p: [
          "تُجمع البيانات إلكترونيًا عبر نماذج الموقع والموقع نفسه، أو منكم مباشرة عند المراسلة أو الاتصال.",
          "تُحفظ سجلات الطلبات والفواتير للمدد القانونية (10 سنوات للسجلات التجارية)، وبيانات الحساب ما دام الحساب قائمًا، وسجلات الزيارة ما دامت لازمة للإحصاء، ثم تُحذف أو تُجعل مجهولة الهوية.",
        ],
      },
      {
        h: "حقوقكم",
        p: [
          "بموجب المادة 11 من KVKK يحق لكم معرفة ما إذا كانت بياناتكم تُعالج ولأي غرض، وطلب معلومات عنها، ومعرفة الجهات التي تُنقل إليها داخل تركيا أو خارجها، وطلب تصحيحها أو حذفها أو إتلافها وإبلاغ من نُقلت إليهم بذلك، والاعتراض على نتيجة ضدكم صدرت عن تحليل آلي فقط، وطلب التعويض عن الضرر الناتج عن معالجة غير قانونية.",
          "أرسلوا طلبكم عبر البيانات أدناه وسنرد مجانًا خلال 30 يومًا على الأكثر. وإن لم يكن الرد كافيًا يمكنكم تقديم شكوى إلى هيئة حماية البيانات الشخصية التركية.",
        ],
      },
    ],
    optOutTitle: "تفضيل إحصاءات الزيارة",
    optOutText: "تسجيل الزيارات مفعّل في هذا المتصفح.",
    optOutOffState: "تسجيل الزيارات متوقف في هذا المتصفح، وقد حُذف المعرّف.",
    optOutOff: "إيقاف تسجيل الزيارات",
    optOutOn: "تفعيل من جديد",
  },
  ru: {
    title: "Уведомление о конфиденциальности",
    updated: "Последнее обновление",
    intro:
      "Это уведомление объясняет, какие персональные данные мы обрабатываем, зачем и как, в соответствии со статьёй 10 турецкого Закона о защите персональных данных № 6698 (KVKK). Оператор данных — продавец, указанный ниже.",
    controller: "Оператор данных и контакты",
    sections: [
      {
        h: "Заказы и учётные записи",
        p: [
          "Имя, телефон, эл. почта, адрес доставки, примечание и купленные товары обрабатываются, чтобы подготовить и отправить заказ, связаться с вами и вести предусмотренный законом учёт. Правовое основание: заключение и исполнение договора и наши юридические обязанности (KVKK ст. 5/2-c и ç).",
          "Если вы регистрируетесь, имя, эл. почта и данные учётной записи обрабатываются для её ведения. Если вы пишете отзыв, ваше имя и отзыв появляются на странице товара после одобрения.",
          "Ссылка на страницу заказа даётся только вам. На ней видны данные доставки, поэтому не передавайте её другим.",
        ],
      },
      {
        h: "Статистика посещений",
        p: [
          "Чтобы понимать, как используется сайт, мы записываем: открытые страницы и товары, время на странице, время визита, тип устройства, язык, сайт или кампанию, с которых вы пришли, и примерное местоположение на уровне страны и города. Правовое основание: наш законный интерес при условии, что он не нарушает ваши основные права (KVKK ст. 5/2-f).",
          "В браузере хранится постоянный случайный идентификатор, чтобы не считать одного посетителя дважды. IP-адрес мы не записываем; из него создаётся сокращённый след, который меняется каждый день и не предназначен для обратного восстановления. Мы не связываем эти записи с вашим именем или заказом и не используем их для рекламы.",
          "Вы можете отключить это в любое время кнопкой ниже.",
        ],
      },
      {
        h: "Что хранится в браузере",
        p: [
          "Корзина, выбранные язык и валюта, сеанс входа и идентификатор посещения хранятся в локальном хранилище браузера. Рекламные cookie мы не используем. При очистке данных сайта в браузере всё это удаляется.",
          "При примерке кольца фото вашей руки обрабатывается только на вашем устройстве, нам не отправляется и не сохраняется.",
        ],
      },
      {
        h: "Кому передаются данные",
        p: [
          "Данные доставки передаются курьерской службе. При оплате картой платёж проходит на защищённой странице iyzico: данные карты к нам не поступают, а имя, контакты, адрес и корзина передаются iyzico для завершения заказа. Государственным органам сведения предоставляются, если этого требует закон.",
          "Сайт размещён на Vercel; учётные записи и заказы хранятся в Google Firebase. Часть изображений загружается с серверов ikas и Etsy, файлы примерки кольца — с серверов jsDelivr и Google; при подключении эти серверы видят ваш IP-адрес. Если вы пишете нам в WhatsApp или Instagram, действуют условия этих сервисов.",
          "Эти серверы могут находиться за пределами Турции, поэтому данные могут передаваться за границу в рамках статьи 9 KVKK. Мы не продаём ваши данные.",
        ],
      },
      {
        h: "Как собираются и сколько хранятся данные",
        p: [
          "Данные собираются в электронном виде через формы и сам сайт либо напрямую от вас, когда вы пишете или звоните.",
          "Записи о заказах и счетах хранятся в течение установленных законом сроков (10 лет для коммерческих документов), данные учётной записи — пока она существует, записи о посещениях — пока они нужны для статистики. Затем они удаляются или обезличиваются.",
        ],
      },
      {
        h: "Ваши права",
        p: [
          "По статье 11 KVKK вы можете узнать, обрабатываются ли ваши данные и с какой целью, запросить сведения, узнать, кому они передаются в Турции или за рубежом, потребовать их исправления, удаления или уничтожения и уведомления получателей, возразить против неблагоприятного результата, полученного только автоматическим анализом, и потребовать возмещения ущерба от незаконной обработки.",
          "Отправьте запрос по контактам ниже; мы бесплатно ответим не позднее 30 дней. Если ответ вас не устроит, вы можете подать жалобу в Совет по защите персональных данных Турции.",
        ],
      },
    ],
    optOutTitle: "Настройка статистики посещений",
    optOutText: "Запись посещений в этом браузере включена.",
    optOutOffState: "Запись посещений в этом браузере выключена. Идентификатор удалён.",
    optOutOff: "Отключить запись посещений",
    optOutOn: "Включить снова",
  },
};
