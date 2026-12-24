import type { Language } from "@/i18n/translations";

// Ön Bilgilendirme Formu, Mesafeli Satış Sözleşmesi ve Teslimat/İade sayfasının ortak
// maddeleri. Aynı cümle üç yerde ayrı ayrı durmasın diye tek kaynaktan gelir.
// Metin değişince LEGAL_VERSION ve LEGAL_UPDATED yükseltilir; siparişe bu sürüm yazılır.
export const LEGAL_VERSION = "2026-12-24";
export const LEGAL_UPDATED = "24.12.2026";

export type Clause = { h: string; p: string[] };

export type SalesText = {
  updated: string;
  preInfoTitle: string;
  contractTitle: string;
  returnsTitle: string;
  contactTitle: string;
  contactIntro: string;
  preInfoIntro: string;
  contractIntro: string;
  returnsIntro: string;
  /** Yalnızca Türkçe olmayan sürümlerde: Türkçe metin esastır */
  prevails?: string;
  seller: string;
  buyer: string;
  order: string;
  orderGeneric: string;
  size: string;
  total: string;
  taxNote: string;
  payment: string;
  date: string;
  orderNo: string;
  delivery: Clause;
  withdrawal: Clause;
  exception: Clause;
  defect: Clause;
  disputes: Clause;
  acceptance: Clause;
  print: string;
};

export const SALES_TEXT: Record<Language, SalesText> = {
  tr: {
    updated: "Son güncelleme",
    preInfoTitle: "Ön Bilgilendirme Formu",
    contractTitle: "Mesafeli Satış Sözleşmesi",
    returnsTitle: "Teslimat, Cayma Hakkı ve İade",
    contactTitle: "İletişim",
    contactIntro: "Sorularınız, siparişiniz, iade ve şikâyetleriniz için bize aşağıdaki bilgilerden ulaşabilirsiniz.",
    preInfoIntro: "Bu form, siparişinizi onaylamadan önce sizi 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca bilgilendirmek için hazırlanmıştır.",
    contractIntro: "Bu sözleşme, aşağıda bilgileri bulunan satıcı ile alıcı arasında, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümlerine göre elektronik ortamda kurulur.",
    returnsIntro: "Siparişinizin nasıl teslim edildiğini, hangi durumda vazgeçebileceğinizi ve kusurlu bir üründe haklarınızı burada bulabilirsiniz.",
    seller: "Satıcı",
    buyer: "Alıcı ve teslimat adresi",
    order: "Ürün ve bedel",
    orderGeneric: "Ürünün temel nitelikleri ürün sayfasında; adı, ölçüsü, adedi ve ödenecek toplam bedel ödeme adımındaki sipariş özetinde gösterilir ve bu metnin ayrılmaz parçasıdır.",
    size: "Ölçü",
    total: "Ödenecek toplam",
    taxNote: "Fiyatlara bütün vergiler dâhildir. Kargo ücretsizdir, başka bir masraf eklenmez.",
    payment: "Ödeme yöntemi",
    date: "Tarih",
    orderNo: "Sipariş no",
    delivery: {
      h: "Teslimat",
      p: [
        "Sipariş, Türkiye içinde bildirdiğiniz adrese kargo ile ücretsiz gönderilir ve en geç 30 gün içinde teslim edilir. Yurt dışı gönderimi için sipariş vermeden önce bize yazın.",
        "Kişiye özel yapılan ürünlerde teslim süresi sipariş sırasında ayrıca kararlaştırılır. Ürün size veya gösterdiğiniz kişiye teslim edilene kadar kayıp ve hasardan satıcı sorumludur.",
        "Ürün süresinde teslim edilemezse sözleşmeyi feshedebilirsiniz; ödediğiniz bedel yasal süresi içinde iade edilir.",
      ],
    },
    withdrawal: {
      h: "Cayma hakkı (14 gün)",
      p: [
        "Ürünü teslim aldığınız günden itibaren 14 gün içinde, hiçbir gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilirsiniz. Teslimden önce de cayabilirsiniz.",
        "Caymak için bu süre içinde telefon, WhatsApp veya iletişim sayfasındaki diğer yollardan bize açık bir bildirim göndermeniz yeterlidir. Bildirimin size kanıt olması için yazılı göndermenizi öneririz.",
        "Ürünü bildiriminizden sonraki 14 gün içinde geri gönderin. İade için size bildirdiğimiz kargo firmasını kullanırsanız iade kargosu için ücret ödemezsiniz.",
        "Ödediğiniz bütün bedel, ürün bu kargoya verildiği tarihten itibaren 14 gün içinde ödeme yaptığınız yöntemle, tek seferde iade edilir. Başka bir kargoyla gönderirseniz süre ürünün bize ulaşmasıyla başlar.",
        "Ürünü denemeniz cayma hakkınızı kaldırmaz. Olağan inceleme dışındaki kullanımdan doğan değişiklik ve bozulmalardan sorumlu olursunuz.",
      ],
    },
    exception: {
      h: "Cayma hakkının olmadığı ürünler",
      p: [
        "Yalnızca sizin isteğinize göre hazırlanan ürünlerde (örneğin adınız veya seçtiğiniz yazı işlenen, taşı ya da kasası sizin için değiştirilen yüzük) Yönetmeliğin 15. maddesinin birinci fıkrasının (b) bendi uyarınca cayma hakkı yoktur. Böyle bir siparişte bunu üretime başlamadan önce size ayrıca bildiririz.",
        "Sitede hazır bulunan yüzüklerde cayma hakkınız vardır.",
      ],
    },
    defect: {
      h: "Ayıplı (kusurlu) ürün",
      p: [
        "Ürün kusurlu, siparişinizden farklı veya kargoda hasar görmüş gelirse seçim hakkı sizindir: ücretsiz onarım, ayıpsız benzeriyle değişim, ayıp oranında bedel indirimi ya da sözleşmeden dönerek bedelin tamamının iadesi. Bu haklar teslimden itibaren 2 yıl sürer ve masrafları satıcıya aittir.",
        "Paket hasarlıysa mümkünse kargo görevlisine tutanak tutturun ve fotoğrafını bize gönderin. Tutanak olmaması yasal haklarınızı ortadan kaldırmaz.",
      ],
    },
    disputes: {
      h: "Şikâyet ve uyuşmazlık",
      p: [
        "Şikâyetinizi önce bize iletebilirsiniz. Anlaşmazlıkta, Ticaret Bakanlığının her yıl ilan ettiği parasal sınırlar içinde yerleşim yerinizdeki veya ürünü aldığınız yerdeki Tüketici Hakem Heyetine, bu sınırların üzerinde Tüketici Mahkemesine başvurabilirsiniz.",
      ],
    },
    acceptance: {
      h: "Onay ve saklama",
      p: [
        "Alıcı, ödeme adımında bu metinleri okuyup onaylayarak sipariş verir; sipariş ödeme yükümlülüğü doğurur. Onayın tarihi ve metnin sürümü siparişle birlikte kaydedilir. Metne sipariş sayfanızdan yeniden ulaşabilir, yazdırabilir veya PDF olarak saklayabilirsiniz.",
      ],
    },
    print: "Yazdır / PDF olarak kaydet",
  },
  en: {
    updated: "Last updated",
    preInfoTitle: "Pre-contract Information Form",
    contractTitle: "Distance Sales Contract",
    returnsTitle: "Delivery, Right of Withdrawal and Returns",
    contactTitle: "Contact",
    contactIntro: "You can reach us with the details below for questions, orders, returns and complaints.",
    preInfoIntro: "This form informs you before you confirm your order, as required by the Turkish Consumer Protection Law No. 6502 and the Regulation on Distance Contracts.",
    contractIntro: "This contract is concluded electronically between the seller and the buyer named below under the Turkish Consumer Protection Law No. 6502 and the Regulation on Distance Contracts.",
    returnsIntro: "How your order is delivered, when you can change your mind, and your rights if a product is faulty.",
    prevails: "This is a translation for your convenience. The Turkish text prevails if there is a difference.",
    seller: "Seller",
    buyer: "Buyer and delivery address",
    order: "Product and price",
    orderGeneric: "The main features of the product are on its product page. Its name, size, quantity and the total price to pay are shown in the order summary at checkout and form part of this text.",
    size: "Size",
    total: "Total to pay",
    taxNote: "Prices include all taxes. Shipping is free and no other cost is added.",
    payment: "Payment method",
    date: "Date",
    orderNo: "Order no.",
    delivery: {
      h: "Delivery",
      p: [
        "Orders are sent free of charge by courier to the address you give in Türkiye and delivered within 30 days at the latest. For delivery abroad, please write to us before ordering.",
        "For custom-made pieces the delivery time is agreed separately when you order. The seller bears loss and damage until the product is handed to you or to the person you name.",
        "If the product is not delivered in time you may cancel the contract, and the amount you paid is refunded within the legal period.",
      ],
    },
    withdrawal: {
      h: "Right of withdrawal (14 days)",
      p: [
        "You may withdraw from the contract within 14 days of receiving the product, without giving a reason and without penalty. You may also withdraw before delivery.",
        "It is enough to send us a clear notice within this period by phone, WhatsApp or any other channel on the contact page. We suggest writing, so that you have proof.",
        "Send the product back within 14 days of your notice. If you use the courier we tell you about, you pay nothing for the return.",
        "The full amount you paid is refunded in one payment, by the method you used, within 14 days of the product being handed to that courier. If you use another courier, the period starts when the product reaches us.",
        "Trying the product on does not remove your right. You are responsible for changes caused by use beyond normal inspection.",
      ],
    },
    exception: {
      h: "Products without a right of withdrawal",
      p: [
        "There is no right of withdrawal only for pieces made to your personal request (for example a ring engraved with your name or chosen text, or with a stone or case changed for you), under Article 15(1)(b) of the Regulation. We tell you this separately before we start making such an order.",
        "You do have the right of withdrawal for rings that are ready in the shop.",
      ],
    },
    defect: {
      h: "Faulty products",
      p: [
        "If the product is faulty, different from your order or damaged in transit, the choice is yours: free repair, replacement, a price reduction, or cancelling the contract with a full refund. These rights last 2 years from delivery and the seller pays the costs.",
        "If the parcel is damaged, ask the courier to write a damage report if possible and send us a photo. Not having a report does not remove your legal rights.",
      ],
    },
    disputes: {
      h: "Complaints and disputes",
      p: [
        "You can send us your complaint first. In a dispute you may apply to the Consumer Arbitration Committee where you live or where you bought the product, within the monetary limits announced each year by the Turkish Ministry of Trade, and to the Consumer Court above those limits.",
      ],
    },
    acceptance: {
      h: "Consent and storage",
      p: [
        "The buyer reads and accepts these texts at checkout and then orders; the order creates an obligation to pay. The date of consent and the version of the text are saved with the order. You can open the text again from your order page, print it or save it as a PDF.",
      ],
    },
    print: "Print / save as PDF",
  },
  es: {
    updated: "Última actualización",
    preInfoTitle: "Información precontractual",
    contractTitle: "Contrato de venta a distancia",
    returnsTitle: "Entrega, derecho de desistimiento y devoluciones",
    contactTitle: "Contacto",
    contactIntro: "Puede contactarnos con los datos siguientes para preguntas, pedidos, devoluciones y reclamaciones.",
    preInfoIntro: "Este formulario le informa antes de confirmar su pedido, conforme a la Ley turca de Protección del Consumidor n.º 6502 y al Reglamento de Contratos a Distancia.",
    contractIntro: "Este contrato se celebra electrónicamente entre el vendedor y el comprador indicados abajo, conforme a la Ley turca de Protección del Consumidor n.º 6502 y al Reglamento de Contratos a Distancia.",
    returnsIntro: "Cómo se entrega su pedido, cuándo puede cambiar de opinión y sus derechos si un producto es defectuoso.",
    prevails: "Esta traducción se ofrece para su comodidad. En caso de diferencia prevalece el texto en turco.",
    seller: "Vendedor",
    buyer: "Comprador y dirección de entrega",
    order: "Producto y precio",
    orderGeneric: "Las características principales figuran en la página del producto. El nombre, la talla, la cantidad y el precio total se muestran en el resumen del pedido al pagar y forman parte de este texto.",
    size: "Talla",
    total: "Total a pagar",
    taxNote: "Los precios incluyen todos los impuestos. El envío es gratuito y no se añade ningún otro coste.",
    payment: "Forma de pago",
    date: "Fecha",
    orderNo: "N.º de pedido",
    delivery: {
      h: "Entrega",
      p: [
        "El pedido se envía gratis por mensajería a la dirección que indique en Turquía y se entrega en un plazo máximo de 30 días. Para envíos al extranjero, escríbanos antes de pedir.",
        "En las piezas personalizadas el plazo se acuerda aparte al hacer el pedido. El vendedor responde de la pérdida y los daños hasta que el producto se entregue a usted o a la persona que indique.",
        "Si el producto no se entrega a tiempo puede cancelar el contrato y se le devolverá lo pagado dentro del plazo legal.",
      ],
    },
    withdrawal: {
      h: "Derecho de desistimiento (14 días)",
      p: [
        "Puede desistir del contrato en los 14 días siguientes a la recepción del producto, sin dar motivos y sin penalización. También puede desistir antes de la entrega.",
        "Basta con enviarnos un aviso claro dentro de ese plazo por teléfono, WhatsApp u otra vía de la página de contacto. Le recomendamos hacerlo por escrito para tener prueba.",
        "Devuelva el producto en los 14 días siguientes a su aviso. Si usa la empresa de mensajería que le indiquemos, la devolución no le cuesta nada.",
        "Le devolvemos todo lo pagado en un solo pago y por el mismo medio, en los 14 días siguientes a la entrega del producto a esa mensajería. Si usa otra, el plazo empieza cuando el producto nos llega.",
        "Probarse el producto no elimina este derecho. Usted responde de los cambios causados por un uso que exceda la inspección normal.",
      ],
    },
    exception: {
      h: "Productos sin derecho de desistimiento",
      p: [
        "Solo las piezas hechas según su petición personal (por ejemplo, un anillo grabado con su nombre o el texto elegido, o con la piedra o la montura cambiada para usted) carecen de este derecho, según el artículo 15(1)(b) del Reglamento. Se lo comunicamos aparte antes de empezar a fabricarlas.",
        "Los anillos ya disponibles en la tienda sí tienen derecho de desistimiento.",
      ],
    },
    defect: {
      h: "Productos defectuosos",
      p: [
        "Si el producto es defectuoso, distinto de su pedido o llega dañado, usted elige: reparación gratuita, sustitución, rebaja del precio o cancelación con reembolso total. Estos derechos duran 2 años desde la entrega y los gastos corren a cargo del vendedor.",
        "Si el paquete está dañado, pida al mensajero un parte de daños si es posible y envíenos una foto. No tener el parte no elimina sus derechos legales.",
      ],
    },
    disputes: {
      h: "Reclamaciones y litigios",
      p: [
        "Puede enviarnos primero su reclamación. En caso de litigio puede acudir al Comité de Arbitraje de Consumo de su lugar de residencia o de compra, dentro de los límites que anuncia cada año el Ministerio de Comercio de Turquía, y al Tribunal de Consumo por encima de ellos.",
      ],
    },
    acceptance: {
      h: "Aceptación y conservación",
      p: [
        "El comprador lee y acepta estos textos al pagar y después realiza el pedido, que implica obligación de pago. La fecha de aceptación y la versión del texto se guardan con el pedido. Puede volver a abrir el texto desde la página de su pedido, imprimirlo o guardarlo en PDF.",
      ],
    },
    print: "Imprimir / guardar como PDF",
  },
  de: {
    updated: "Letzte Aktualisierung",
    preInfoTitle: "Vorvertragliche Informationen",
    contractTitle: "Fernabsatzvertrag",
    returnsTitle: "Lieferung, Widerrufsrecht und Rückgabe",
    contactTitle: "Kontakt",
    contactIntro: "Bei Fragen, Bestellungen, Rückgaben und Beschwerden erreichen Sie uns über die folgenden Angaben.",
    preInfoIntro: "Dieses Formular informiert Sie vor Ihrer Bestellung gemäß dem türkischen Verbraucherschutzgesetz Nr. 6502 und der Verordnung über Fernabsatzverträge.",
    contractIntro: "Dieser Vertrag wird zwischen dem unten genannten Verkäufer und Käufer elektronisch nach dem türkischen Verbraucherschutzgesetz Nr. 6502 und der Verordnung über Fernabsatzverträge geschlossen.",
    returnsIntro: "So wird Ihre Bestellung geliefert, so können Sie widerrufen, und das sind Ihre Rechte bei einem mangelhaften Produkt.",
    prevails: "Diese Übersetzung dient Ihrer Information. Bei Abweichungen gilt der türkische Text.",
    seller: "Verkäufer",
    buyer: "Käufer und Lieferadresse",
    order: "Produkt und Preis",
    orderGeneric: "Die wesentlichen Merkmale stehen auf der Produktseite. Name, Größe, Menge und Gesamtpreis werden in der Bestellübersicht an der Kasse angezeigt und sind Teil dieses Textes.",
    size: "Größe",
    total: "Gesamtbetrag",
    taxNote: "Alle Preise enthalten sämtliche Steuern. Der Versand ist kostenlos, weitere Kosten kommen nicht hinzu.",
    payment: "Zahlungsart",
    date: "Datum",
    orderNo: "Bestellnr.",
    delivery: {
      h: "Lieferung",
      p: [
        "Die Bestellung wird kostenlos per Kurier an Ihre Adresse in der Türkei gesendet und spätestens innerhalb von 30 Tagen zugestellt. Für Lieferungen ins Ausland schreiben Sie uns bitte vor der Bestellung.",
        "Bei Sonderanfertigungen wird die Lieferzeit bei der Bestellung gesondert vereinbart. Bis zur Übergabe an Sie oder die von Ihnen benannte Person haftet der Verkäufer für Verlust und Schäden.",
        "Wird nicht rechtzeitig geliefert, können Sie vom Vertrag zurücktreten; der gezahlte Betrag wird innerhalb der gesetzlichen Frist erstattet.",
      ],
    },
    withdrawal: {
      h: "Widerrufsrecht (14 Tage)",
      p: [
        "Sie können den Vertrag innerhalb von 14 Tagen nach Erhalt des Produkts ohne Angabe von Gründen und ohne Vertragsstrafe widerrufen. Ein Widerruf ist auch vor der Lieferung möglich.",
        "Es genügt eine eindeutige Mitteilung innerhalb dieser Frist per Telefon, WhatsApp oder über einen anderen Weg auf der Kontaktseite. Wir empfehlen die Schriftform als Nachweis.",
        "Senden Sie das Produkt innerhalb von 14 Tagen nach Ihrer Mitteilung zurück. Mit dem von uns genannten Kurier ist die Rücksendung für Sie kostenlos.",
        "Der gesamte gezahlte Betrag wird innerhalb von 14 Tagen nach Übergabe an diesen Kurier in einer Summe und über Ihre Zahlungsart erstattet. Bei einem anderen Kurier beginnt die Frist mit dem Eingang bei uns.",
        "Das Anprobieren hebt Ihr Recht nicht auf. Für Veränderungen durch eine Nutzung, die über die übliche Prüfung hinausgeht, haften Sie.",
      ],
    },
    exception: {
      h: "Produkte ohne Widerrufsrecht",
      p: [
        "Nur bei Stücken, die nach Ihrem persönlichen Wunsch gefertigt werden (zum Beispiel ein Ring mit Ihrem Namen oder Wunschtext oder mit für Sie geändertem Stein oder Gehäuse), besteht nach Artikel 15 Absatz 1 Buchstabe b der Verordnung kein Widerrufsrecht. Wir teilen Ihnen dies vor Beginn der Fertigung gesondert mit.",
        "Für Ringe, die im Shop vorrätig sind, haben Sie ein Widerrufsrecht.",
      ],
    },
    defect: {
      h: "Mangelhafte Produkte",
      p: [
        "Ist das Produkt mangelhaft, weicht es von Ihrer Bestellung ab oder wurde es beim Transport beschädigt, haben Sie die Wahl: kostenlose Reparatur, Ersatz, Preisminderung oder Rücktritt mit voller Erstattung. Diese Rechte gelten 2 Jahre ab Lieferung, die Kosten trägt der Verkäufer.",
        "Bei beschädigtem Paket lassen Sie möglichst ein Protokoll vom Kurier aufnehmen und senden Sie uns ein Foto. Ein fehlendes Protokoll hebt Ihre gesetzlichen Rechte nicht auf.",
      ],
    },
    disputes: {
      h: "Beschwerden und Streitigkeiten",
      p: [
        "Sie können sich zunächst an uns wenden. Im Streitfall können Sie innerhalb der jährlich vom türkischen Handelsministerium bekannt gegebenen Wertgrenzen die Verbraucherschiedsstelle an Ihrem Wohn- oder Kaufort anrufen, darüber das Verbrauchergericht.",
      ],
    },
    acceptance: {
      h: "Zustimmung und Aufbewahrung",
      p: [
        "Der Käufer liest und akzeptiert diese Texte an der Kasse und bestellt danach; die Bestellung ist zahlungspflichtig. Datum der Zustimmung und Textfassung werden mit der Bestellung gespeichert. Sie können den Text auf Ihrer Bestellseite erneut öffnen, drucken oder als PDF speichern.",
      ],
    },
    print: "Drucken / als PDF speichern",
  },
  ar: {
    updated: "آخر تحديث",
    preInfoTitle: "نموذج المعلومات المسبقة",
    contractTitle: "عقد البيع عن بعد",
    returnsTitle: "التسليم وحق العدول والإرجاع",
    contactTitle: "اتصل بنا",
    contactIntro: "يمكنكم التواصل معنا عبر البيانات التالية للاستفسارات والطلبات والإرجاع والشكاوى.",
    preInfoIntro: "يهدف هذا النموذج إلى إعلامكم قبل تأكيد الطلب وفقاً لقانون حماية المستهلك التركي رقم 6502 ولائحة العقود عن بعد.",
    contractIntro: "يُبرم هذا العقد إلكترونياً بين البائع والمشتري المذكورين أدناه وفقاً لقانون حماية المستهلك التركي رقم 6502 ولائحة العقود عن بعد.",
    returnsIntro: "تجدون هنا كيفية تسليم طلبكم، ومتى يمكنكم العدول عن الشراء، وحقوقكم إذا كان المنتج معيباً.",
    prevails: "هذه ترجمة لتسهيل الفهم، ويُعتمد النص التركي عند وجود أي اختلاف.",
    seller: "البائع",
    buyer: "المشتري وعنوان التسليم",
    order: "المنتج والثمن",
    orderGeneric: "الخصائص الأساسية للمنتج مذكورة في صفحته. ويظهر اسمه ومقاسه وكميته والمبلغ الإجمالي في ملخص الطلب عند الدفع، وهي جزء لا يتجزأ من هذا النص.",
    size: "المقاس",
    total: "المبلغ الإجمالي",
    taxNote: "الأسعار شاملة جميع الضرائب. الشحن مجاني ولا تضاف أي تكلفة أخرى.",
    payment: "طريقة الدفع",
    date: "التاريخ",
    orderNo: "رقم الطلب",
    delivery: {
      h: "التسليم",
      p: [
        "يُرسل الطلب مجاناً بواسطة شركة الشحن إلى العنوان الذي تحددونه داخل تركيا، ويُسلَّم خلال 30 يوماً كحد أقصى. للشحن خارج تركيا يرجى مراسلتنا قبل الطلب.",
        "في القطع المصنوعة حسب الطلب يُتفق على مدة التسليم عند الطلب. ويتحمل البائع مسؤولية الفقدان والتلف حتى تسليم المنتج إليكم أو إلى الشخص الذي تحددونه.",
        "إذا لم يُسلَّم المنتج في موعده يحق لكم فسخ العقد، ويُعاد المبلغ المدفوع خلال المدة القانونية.",
      ],
    },
    withdrawal: {
      h: "حق العدول (14 يوماً)",
      p: [
        "يمكنكم العدول عن العقد خلال 14 يوماً من استلام المنتج دون إبداء أي سبب ودون أي غرامة. ويمكنكم العدول أيضاً قبل التسليم.",
        "يكفي أن ترسلوا إلينا إشعاراً واضحاً خلال هذه المدة عبر الهاتف أو واتساب أو أي وسيلة أخرى في صفحة الاتصال. وننصح بأن يكون الإشعار مكتوباً ليكون دليلاً لكم.",
        "أعيدوا المنتج خلال 14 يوماً من إشعاركم. وإذا استخدمتم شركة الشحن التي نحددها لكم فلن تدفعوا أي رسوم للإرجاع.",
        "يُعاد كامل المبلغ دفعة واحدة وبطريقة الدفع نفسها خلال 14 يوماً من تسليم المنتج إلى تلك الشركة. وإذا استخدمتم شركة أخرى تبدأ المدة عند وصول المنتج إلينا.",
        "تجربة المنتج لا تُسقط حقكم. وتتحملون مسؤولية التغيرات الناتجة عن استعمال يتجاوز الفحص المعتاد.",
      ],
    },
    exception: {
      h: "المنتجات التي لا يشملها حق العدول",
      p: [
        "لا يوجد حق العدول فقط في القطع المصنوعة وفق طلبكم الشخصي (مثل خاتم نُقش عليه اسمكم أو نص اخترتموه، أو غُيّر حجره أو هيكله من أجلكم) بموجب المادة 15 الفقرة 1 البند (ب) من اللائحة. ونخبركم بذلك بشكل منفصل قبل بدء التصنيع.",
        "أما الخواتم الجاهزة في المتجر فلكم فيها حق العدول.",
      ],
    },
    defect: {
      h: "المنتج المعيب",
      p: [
        "إذا كان المنتج معيباً أو مختلفاً عن طلبكم أو تضرر أثناء الشحن فالاختيار لكم: إصلاح مجاني، أو استبدال، أو تخفيض في الثمن، أو فسخ العقد واسترداد كامل المبلغ. تستمر هذه الحقوق سنتين من التسليم ويتحمل البائع تكاليفها.",
        "إذا كانت العبوة متضررة فاطلبوا من مندوب الشحن تحرير محضر إن أمكن وأرسلوا لنا صورة. عدم وجود المحضر لا يُسقط حقوقكم القانونية.",
      ],
    },
    disputes: {
      h: "الشكاوى والنزاعات",
      p: [
        "يمكنكم إرسال شكواكم إلينا أولاً. وعند النزاع يمكنكم التقدم إلى هيئة تحكيم المستهلك في مكان إقامتكم أو مكان الشراء ضمن الحدود المالية التي تعلنها وزارة التجارة التركية سنوياً، وإلى محكمة المستهلك فيما يتجاوزها.",
      ],
    },
    acceptance: {
      h: "الموافقة والحفظ",
      p: [
        "يقرأ المشتري هذه النصوص ويوافق عليها عند الدفع ثم يقدم الطلب، ويترتب على الطلب التزام بالدفع. يُحفظ تاريخ الموافقة ونسخة النص مع الطلب. ويمكنكم فتح النص مجدداً من صفحة طلبكم أو طباعته أو حفظه بصيغة PDF.",
      ],
    },
    print: "طباعة / حفظ PDF",
  },
  ru: {
    updated: "Последнее обновление",
    preInfoTitle: "Преддоговорная информация",
    contractTitle: "Договор дистанционной продажи",
    returnsTitle: "Доставка, право на отказ и возврат",
    contactTitle: "Контакты",
    contactIntro: "По вопросам, заказам, возвратам и жалобам свяжитесь с нами по указанным ниже данным.",
    preInfoIntro: "Эта форма информирует вас до подтверждения заказа согласно Закону Турции о защите прав потребителей № 6502 и Положению о дистанционных договорах.",
    contractIntro: "Договор заключается в электронной форме между указанными ниже продавцом и покупателем согласно Закону Турции о защите прав потребителей № 6502 и Положению о дистанционных договорах.",
    returnsIntro: "Как доставляется заказ, когда можно отказаться от покупки и какие у вас права, если товар с дефектом.",
    prevails: "Это перевод для вашего удобства. При расхождениях действует турецкий текст.",
    seller: "Продавец",
    buyer: "Покупатель и адрес доставки",
    order: "Товар и цена",
    orderGeneric: "Основные характеристики указаны на странице товара. Название, размер, количество и общая сумма показаны в сводке заказа при оформлении и являются частью этого текста.",
    size: "Размер",
    total: "Итого к оплате",
    taxNote: "Цены включают все налоги. Доставка бесплатная, других расходов нет.",
    payment: "Способ оплаты",
    date: "Дата",
    orderNo: "№ заказа",
    delivery: {
      h: "Доставка",
      p: [
        "Заказ бесплатно отправляется курьером по указанному вами адресу в Турции и доставляется не позднее чем через 30 дней. О доставке за границу напишите нам до заказа.",
        "Для изделий на заказ срок согласуется отдельно при оформлении. До передачи товара вам или указанному вами лицу за утрату и повреждение отвечает продавец.",
        "Если товар не доставлен вовремя, вы можете расторгнуть договор, и уплаченная сумма будет возвращена в законный срок.",
      ],
    },
    withdrawal: {
      h: "Право на отказ (14 дней)",
      p: [
        "Вы можете отказаться от договора в течение 14 дней после получения товара без объяснения причин и без штрафа. Отказаться можно и до доставки.",
        "Достаточно в этот срок чётко сообщить нам по телефону, в WhatsApp или другим способом со страницы контактов. Советуем писать, чтобы у вас было подтверждение.",
        "Отправьте товар обратно в течение 14 дней после сообщения. Если вы используете указанную нами курьерскую службу, возврат для вас бесплатный.",
        "Вся уплаченная сумма возвращается одним платежом тем же способом в течение 14 дней после передачи товара этой службе. Если вы выбрали другую службу, срок начинается с получения товара нами.",
        "Примерка не лишает вас этого права. За изменения из-за использования сверх обычного осмотра отвечаете вы.",
      ],
    },
    exception: {
      h: "Товары без права на отказ",
      p: [
        "Права на отказ нет только у изделий, сделанных по вашему личному пожеланию (например, кольцо с вашим именем или выбранной надписью, с заменённым для вас камнем или корпусом), согласно статье 15(1)(b) Положения. Мы отдельно сообщим об этом до начала изготовления.",
        "На готовые кольца из магазина право на отказ распространяется.",
      ],
    },
    defect: {
      h: "Товар с дефектом",
      p: [
        "Если товар с дефектом, отличается от заказа или повреждён при перевозке, выбор за вами: бесплатный ремонт, замена, снижение цены или отказ от договора с полным возвратом денег. Эти права действуют 2 года со дня доставки, расходы несёт продавец.",
        "Если посылка повреждена, по возможности попросите курьера составить акт и пришлите нам фото. Отсутствие акта не лишает вас законных прав.",
      ],
    },
    disputes: {
      h: "Жалобы и споры",
      p: [
        "Сначала вы можете обратиться к нам. При споре можно обратиться в Арбитражный комитет по делам потребителей по месту жительства или покупки в пределах сумм, ежегодно объявляемых Министерством торговли Турции, а сверх них — в Потребительский суд.",
      ],
    },
    acceptance: {
      h: "Согласие и хранение",
      p: [
        "Покупатель читает и принимает эти тексты при оформлении, после чего делает заказ, который обязывает к оплате. Дата согласия и версия текста сохраняются вместе с заказом. Текст можно снова открыть на странице заказа, распечатать или сохранить в PDF.",
      ],
    },
    print: "Печать / сохранить в PDF",
  },
};
