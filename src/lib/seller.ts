import type { Language } from "@/i18n/translations";
import { CONTACT } from "@/lib/contact";

// Satıcının yasal kimlik bilgileri. İletişim sayfası, Ön Bilgilendirme Formu ve Mesafeli
// Satış Sözleşmesi buradan beslenir. Boş alan sitede gösterilmez; sahibi bilgiyi verince
// buraya yazmak yeter. TC kimlik numarası yazılmaz (depo ve site herkese açık).
export const SELLER = {
  /** Ad soyad (esnaf) ya da şirket unvanı */
  legalName: "",
  /** Açık adres: mahalle, sokak, no, ilçe, il */
  address: "",
  email: "",
  taxOffice: "",
  taxNumber: "",
  /** Şirketse MERSİS numarası */
  mersis: "",
  /** Varsa KEP adresi */
  kep: "",
  /** Bağlı olunan meslek odası */
  chamber: "",
  /** ETBİS kayıt numarası ya da doğrulama bağlantısı */
  etbis: "",
};

type Labels = Record<"name" | "brand" | "address" | "phone" | "email" | "tax" | "mersis" | "kep" | "chamber" | "etbis", string>;

const LABELS: Record<Language, Labels> = {
  tr: { name: "Satıcı", brand: "İşletme adı", address: "Adres", phone: "Telefon / WhatsApp", email: "E-posta", tax: "Vergi dairesi ve numarası", mersis: "MERSİS no", kep: "KEP adresi", chamber: "Meslek odası", etbis: "ETBİS" },
  en: { name: "Seller", brand: "Business name", address: "Address", phone: "Phone / WhatsApp", email: "Email", tax: "Tax office and number", mersis: "MERSIS no.", kep: "Registered email (KEP)", chamber: "Professional chamber", etbis: "ETBIS" },
  es: { name: "Vendedor", brand: "Nombre comercial", address: "Dirección", phone: "Teléfono / WhatsApp", email: "Correo electrónico", tax: "Oficina y número fiscal", mersis: "N.º MERSIS", kep: "Correo certificado (KEP)", chamber: "Cámara profesional", etbis: "ETBIS" },
  de: { name: "Verkäufer", brand: "Geschäftsname", address: "Adresse", phone: "Telefon / WhatsApp", email: "E-Mail", tax: "Finanzamt und Steuernummer", mersis: "MERSIS-Nr.", kep: "Registrierte E-Mail (KEP)", chamber: "Berufskammer", etbis: "ETBIS" },
  ar: { name: "البائع", brand: "الاسم التجاري", address: "العنوان", phone: "الهاتف / واتساب", email: "البريد الإلكتروني", tax: "دائرة ورقم الضريبة", mersis: "رقم MERSIS", kep: "البريد الإلكتروني المسجل (KEP)", chamber: "الغرفة المهنية", etbis: "ETBIS" },
  ru: { name: "Продавец", brand: "Название", address: "Адрес", phone: "Телефон / WhatsApp", email: "Эл. почта", tax: "Налоговая инспекция и номер", mersis: "№ MERSIS", kep: "Заверенная эл. почта (KEP)", chamber: "Профессиональная палата", etbis: "ETBIS" },
};

/** Yalnızca dolu alanlar, sayfada gösterilecek sırayla. */
export function sellerRows(lang: Language): [string, string][] {
  const l = LABELS[lang] || LABELS.tr;
  const rows: [string, string][] = [
    [l.name, SELLER.legalName],
    [l.brand, "Veysel Ustam"],
    [l.address, SELLER.address || CONTACT.address],
    [l.phone, CONTACT.phoneDisplay],
    [l.email, SELLER.email],
    [l.tax, [SELLER.taxOffice, SELLER.taxNumber].filter(Boolean).join(" ")],
    [l.mersis, SELLER.mersis],
    [l.kep, SELLER.kep],
    [l.chamber, SELLER.chamber],
    [l.etbis, SELLER.etbis],
  ];
  return rows.filter(([, v]) => v);
}
