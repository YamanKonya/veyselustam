import type { Language } from "@/i18n/translations";

// Ödeme adımı ve sipariş sayfasındaki kısa yasal metinler. {pre}, {contract} ve
// {privacy} yerine tıklanabilir başlıklar gelir.
export type LegalUi = {
  consent: string;
  pre: string;
  contract: string;
  privacyNote: string;
  privacy: string;
  mustAccept: string;
  /** Yasal olarak düğmede ödeme yükümlülüğü açıkça yazmalı */
  orderButton: string;
  beforeOrder: string;
  close: string;
  showContract: string;
  reviewRules: string;
  aiNote: string;
};

export const LEGAL_UI: Record<Language, LegalUi> = {
  tr: {
    consent: "{pre} ve {contract} metinlerini okudum, onaylıyorum.",
    pre: "Ön Bilgilendirme Formu",
    contract: "Mesafeli Satış Sözleşmesi",
    privacyNote: "Kişisel verilerinizin nasıl işlendiği {privacy} sayfasında anlatılır.",
    privacy: "Gizlilik ve KVKK Aydınlatma Metni",
    mustAccept: "Sipariş vermek için ön bilgilendirme formunu ve sözleşmeyi onaylamanız gerekir.",
    orderButton: "Ödeme yükümlülüğüyle sipariş ver",
    beforeOrder: "Vergiler dâhil, Türkiye içi kargo ücretsiz. En geç 30 günde teslim, 14 gün içinde cayma hakkı.",
    close: "Kapat",
    showContract: "Sözleşmeyi göster",
    reviewRules: "Yorumları üyelerimiz yazar. Yayına almadan önce siteden o ürünü aldıklarını sipariş kayıtlarından kontrol ederiz. Olumlu, olumsuz ayrımı yapmayız; yalnızca hakaret, kişisel veri ya da reklam içeren yorumları yayınlamayız.",
    aiNote: "Ürünün gerçek fotoğrafı ilk görseldir. Sahne görsellerinin bir kısmı yapay zekâ ile hazırlanmıştır; ürün küçük farklar gösterebilir.",
  },
  en: {
    consent: "I have read and accept the {pre} and the {contract}.",
    pre: "Pre-contract Information Form",
    contract: "Distance Sales Contract",
    privacyNote: "How your personal data is processed is explained in the {privacy}.",
    privacy: "Privacy Notice",
    mustAccept: "To place an order you need to accept the information form and the contract.",
    orderButton: "Order with obligation to pay",
    beforeOrder: "Taxes included, free shipping within Türkiye. Delivery within 30 days, 14-day right of withdrawal.",
    close: "Close",
    showContract: "Show the contract",
    reviewRules: "Reviews are written by our members. Before publishing one we check in our order records that the member bought the piece here. We treat positive and negative reviews alike and leave out only insults, personal data and advertising.",
    aiNote: "The first image is the real photo of the piece. Some of the scene images were made with artificial intelligence; the piece may differ slightly.",
  },
  es: {
    consent: "He leído y acepto los textos «{pre}» y «{contract}».",
    pre: "Información precontractual",
    contract: "Contrato de venta a distancia",
    privacyNote: "El tratamiento de sus datos personales se explica en el {privacy}.",
    privacy: "Aviso de privacidad",
    mustAccept: "Para hacer el pedido debe aceptar el formulario de información y el contrato.",
    orderButton: "Pedido con obligación de pago",
    beforeOrder: "Impuestos incluidos, envío gratuito dentro de Turquía. Entrega en un máximo de 30 días y 14 días para desistir.",
    close: "Cerrar",
    showContract: "Ver el contrato",
    reviewRules: "Las reseñas las escriben nuestros miembros. Antes de publicarlas comprobamos en nuestros pedidos que compraron esa pieza aquí. Tratamos igual las positivas y las negativas; solo excluimos insultos, datos personales y publicidad.",
    aiNote: "La primera imagen es la foto real de la pieza. Algunas imágenes de ambiente se crearon con inteligencia artificial; la pieza puede variar ligeramente.",
  },
  de: {
    consent: "Ich habe „{pre}“ und „{contract}“ gelesen und akzeptiere beides.",
    pre: "Vorvertragliche Informationen",
    contract: "Fernabsatzvertrag",
    privacyNote: "Wie Ihre personenbezogenen Daten verarbeitet werden, steht in den {privacy}.",
    privacy: "Datenschutzhinweisen",
    mustAccept: "Bitte akzeptieren Sie das Informationsblatt und den Vertrag, um zu bestellen.",
    orderButton: "Zahlungspflichtig bestellen",
    beforeOrder: "Inklusive Steuern, kostenloser Versand innerhalb der Türkei. Lieferung in höchstens 30 Tagen, 14 Tage Widerrufsrecht.",
    close: "Schließen",
    showContract: "Vertrag anzeigen",
    reviewRules: "Bewertungen schreiben unsere Mitglieder. Vor der Veröffentlichung prüfen wir in unseren Bestellungen, ob das Stück hier gekauft wurde. Positive und negative Bewertungen behandeln wir gleich; nur Beleidigungen, persönliche Daten und Werbung lassen wir weg.",
    aiNote: "Das erste Bild ist das echte Foto des Stücks. Einige Szenenbilder wurden mit künstlicher Intelligenz erstellt; das Stück kann leicht abweichen.",
  },
  ar: {
    consent: "قرأتُ {pre} و{contract} وأوافق عليهما.",
    pre: "نموذج المعلومات المسبقة",
    contract: "عقد البيع عن بعد",
    privacyNote: "تجدون كيفية معالجة بياناتكم الشخصية في {privacy}.",
    privacy: "إشعار الخصوصية",
    mustAccept: "لإتمام الطلب يجب الموافقة على نموذج المعلومات والعقد.",
    orderButton: "اطلب مع الالتزام بالدفع",
    beforeOrder: "الضرائب مشمولة والشحن مجاني داخل تركيا. التسليم خلال 30 يومًا كحد أقصى، وحق الانسحاب خلال 14 يومًا.",
    close: "إغلاق",
    showContract: "عرض العقد",
    reviewRules: "يكتب التقييمات أعضاؤنا. قبل النشر نتحقق من سجلات الطلبات أن العضو اشترى القطعة من موقعنا. نعامل التقييمات الإيجابية والسلبية بالتساوي، ولا نستبعد إلا الإساءة والبيانات الشخصية والإعلانات.",
    aiNote: "الصورة الأولى هي الصورة الحقيقية للقطعة. بعض صور المشاهد أُعدّت بالذكاء الاصطناعي، وقد تختلف القطعة اختلافًا طفيفًا.",
  },
  ru: {
    consent: "Я прочитал(а) и принимаю документы: {pre} и {contract}.",
    pre: "Преддоговорная информация",
    contract: "Договор дистанционной продажи",
    privacyNote: "Как обрабатываются ваши персональные данные, описано на странице «{privacy}».",
    privacy: "Уведомление о конфиденциальности",
    mustAccept: "Чтобы оформить заказ, примите преддоговорную информацию и договор.",
    orderButton: "Заказать с обязательством оплаты",
    beforeOrder: "Налоги включены, доставка по Турции бесплатная. Доставка не позднее 30 дней, 14 дней на отказ.",
    close: "Закрыть",
    showContract: "Показать договор",
    reviewRules: "Отзывы пишут наши участники. Перед публикацией мы проверяем по заказам, что изделие куплено у нас. Положительные и отрицательные отзывы рассматриваем одинаково; не публикуем только оскорбления, личные данные и рекламу.",
    aiNote: "Первое изображение — настоящее фото изделия. Часть сюжетных изображений создана с помощью искусственного интеллекта; изделие может немного отличаться.",
  },
};
