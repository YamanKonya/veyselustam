export type UserRole = 'admin' | 'customer';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  phone?: string;
  name?: string;
  createdAt?: string;
}

/** The product template's facts as the owners typed them (see urun-sablonu.md) */
export interface ProductBrief {
  stone?: string;
  stoneLook?: string;
  inscription?: string;
  sacred?: boolean;
  grams?: string;
  craft?: string;
  story?: string;
  note?: string;
}

export interface Product {
  id?: string;
  title: string;
  title_en?: string;
  title_es?: string;
  title_de?: string;
  title_ar?: string;
  title_ru?: string;
  description: string;
  description_en?: string;
  description_es?: string;
  description_de?: string;
  description_ar?: string;
  description_ru?: string;
  /** translationSourceKey of the Turkish text the stored translations were made from */
  i18nSource?: string;
  /** set by the admin form when the piece was given text of its own; the hand-written
   *  catalogue text is then no longer shown in its place */
  customText?: boolean;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  isCampaign?: boolean;
  isFeatured?: boolean;
  /** when the piece was put in the showcase; the newest one comes first */
  featuredAt?: string;
  /** the owners' facts from the product template (admin form), the source for the polished text */
  brief?: ProductBrief;
  /** saved from the template and waiting for Claude to polish and translate its text */
  needsPolish?: boolean;
  /** version of the polished text the code last wrote into this product (see polishedTexts.ts) */
  textVersion?: number;
  isActive?: boolean;
  images: string[];
  videoUrl?: string;
  category: string;
  ringSize: string[];
  stock: number;
  /** id of a shared stock group (e.g. the "Sidre" ring case); when set, the
   *  group's stock is what can be sold and every sale draws from it */
  stockGroup?: string;
  /** price shown to signed-in members (lower than price) */
  memberPrice?: number;
  /** header menus this piece appears under; empty = guessed from its category */
  menus?: string[];
  submenus?: string[];
  code?: number; // short product code shown as VU-1001 (admin list, product page, WhatsApp) // stone subcategories under a menu (e.g. Hematit under Erkek Yüzük)
  /** bumped in the catalogue when its image set changes; the admin panel then
   *  copies the new image list to Firestore once */
  imagesVersion?: number;
  originalUrl?: string;
  createdAt?: string;
  updatedAt?: string; // last change, for the "last edited" sort in admin
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  ringSize?: string;
  image?: string;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  district: string;
  address: string;
  notes?: string;
}

export interface Order {
  id?: string;
  userId: string;
  customerInfo: ShippingAddress;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
  /** stock taken by this order, so it can be returned if the order is cancelled */
  stockDeductions?: StockDeductions;
  restocked?: boolean;
  /** the stock-only record written with this order ("" = none); firestore.rules lets
   *  the order page open only orders that have this field */
  claimId?: string;
  /** the contract texts the customer accepted: version, time and page language */
  consent?: { version: string; at: string; lang: string };
  /** how the customer chose to pay; missing = kapida (old orders) */
  paymentMethod?: OrderPaymentMethod;
  /** written by the admin panel after the server confirmed the card payment with iyzico */
  payment?: OrderPayment;
}

export type OrderPaymentMethod = "kapida" | "kart";

export interface OrderPayment {
  status: "paid";
  provider: "iyzico";
  paymentId: string;
  /** amount the card was charged, TL */
  paidPrice: number;
  at: string;
}

export interface StockDeductions {
  groups: Record<string, number>;
  products: Record<string, number>;
}

/** A shared stock pool, e.g. one ring case sold with different stones */
export interface StockGroup {
  id: string;
  name: string;
  stock: number;
}

/* ---------- Atölye (workshop) ---------- */

/** Workshop-only details of a ring case. Same id as its StockGroup; kept in an
 *  admin-only collection because stockGroups is publicly readable. */
export interface WorkshopCase {
  id: string;
  /** short case code, e.g. "K-001"; editable */
  code: string;
  /** silver weight of one cast case, in grams */
  gram?: number;
  /** below or at this count the case shows as "azaldı" (reorder) */
  minStock?: number;
  /** casters who make this case */
  casterIds?: string[];
  note?: string;
  /** other cost of one finished ring besides silver and casting (polish, box…), TL */
  extraCost?: number;
  /** stone cost per variant (product id → TL) */
  stoneCosts?: Record<string, number>;
  /** the model is bought ready from this supplier (another master or workshop), not cast */
  supplierId?: string;
  /** last purchase price of one piece from the supplier, TL */
  buyPrice?: number;
}

/** A master or workshop we buy ready models from (Atölye → Tedarikçiler) */
export interface Supplier {
  id: string;
  name: string;
  phone?: string;
  note?: string;
}

/** Supplier account, TL; + we owe more.
 *  alim: goods came (stock +), odeme: we paid, iade: goods sent back (we owe less),
 *  acilis: balance from before the system, duzeltme: manual correction */
export type SupplierLedgerType = "acilis" | "alim" | "odeme" | "iade" | "duzeltme";

export interface SupplierLedgerLine {
  id: string;
  supplierId: string;
  supplierName: string;
  type: SupplierLedgerType;
  tl: number;
  qty?: number;
  groupId?: string;
  groupName?: string;
  caseCode?: string;
  /** the stock movement this purchase wrote */
  movementId?: string;
  /** cash book line written with a payment */
  cashId?: string;
  note?: string;
  at: string;
  by?: string;
}

/** A caster (dökümcü) the workshop sends silver to */
export interface Caster {
  id: string;
  name: string;
  phone?: string;
  /** labour per gram, TL */
  laborPerGram?: number;
  /** fineness of the cast silver, e.g. 925 */
  milyem?: number;
  /** casting loss the caster charges, percent of the pure silver used */
  firePercent?: number;
  note?: string;
}

export type MovementType = "dokum" | "alim" | "uretim" | "satis" | "fire" | "iade" | "sayim";

export type SaleChannel = "dukkan" | "web" | "instagram" | "facebook" | "whatsapp" | "etsy" | "amazon" | "diger";
export type PaymentMethod = "nakit" | "kart" | "havale" | "diger";

/** One line in the workshop ledger. Stock-changing lines update the case stock
 *  in the same transaction. */
export interface StockMovement {
  id: string;
  type: MovementType;
  groupId: string;
  groupName: string;
  caseCode?: string;
  /** number of pieces the line is about (always positive) */
  qty: number;
  /** change applied to the case stock (+ in, − out, 0 for uretim) */
  delta: number;
  stockAfter: number;
  productId?: string;
  productTitle?: string;
  productCode?: number;
  casterId?: string;
  casterName?: string;
  /** total grams delivered by the caster (dokum) */
  grams?: number;
  /** total sale amount, TL (satis) */
  amount?: number;
  channel?: SaleChannel;
  payment?: PaymentMethod;
  note?: string;
  supplierId?: string;
  supplierName?: string;
  /** supplier account lines written with a purchase (the purchase, and its payment if paid at once) */
  supplierLineIds?: string[];
  /** casting order this delivery belongs to */
  castOrderId?: string;
  /** caster account line written with this delivery */
  ledgerId?: string;
  /** cash book line written with this sale */
  cashId?: string;
  /** job (İşler) this sale delivered */
  jobId?: string;
  /** ISO time */
  at: string;
  by?: string;
}

/** A job to do (Atölye → İşler): a piece to make and hand over.
 *  bekliyor → yapildi → teslim. Delivery takes the piece out of stock and writes the
 *  payment into the cash book in one transaction. */
export type JobStatus = "bekliyor" | "yapildi" | "teslim" | "iptal";

export interface WorkshopJob {
  id: string;
  /** what is to be made (the product title, or free text for work outside the stock) */
  title: string;
  customer?: string;
  phone?: string;
  /** where the customer came from (Etsy, Instagram, the workshop…); becomes the sale channel on delivery */
  source?: SaleChannel;
  /** case the piece comes out of; empty = work that does not touch the stock */
  groupId?: string;
  groupName?: string;
  caseCode?: string;
  productId?: string;
  productCode?: number;
  qty: number;
  size?: string;
  /** agreed total, TL */
  price?: number;
  /** when it should be ready (ISO) */
  dueAt?: string;
  note?: string;
  status: JobStatus;
  createdAt: string;
  madeAt?: string;
  deliveredAt?: string;
  /** set on delivery */
  payment?: PaymentMethod;
  amount?: number;
  movementId?: string;
  cashId?: string;
  by?: string;
  /** made from a website order: its stock already dropped when the order came in and
   *  its money is entered with "Tahsil edildi", so delivery moves neither */
  orderId?: string;
}

export type CastOrderStatus = "verildi" | "kismi" | "teslim" | "iptal";

export interface CastOrderLine {
  groupId: string;
  groupName: string;
  caseCode?: string;
  qty: number;
  received?: number;
}

/** An order of cases sent to a caster */
export interface CastOrder {
  id: string;
  casterId: string;
  casterName: string;
  lines: CastOrderLine[];
  status: CastOrderStatus;
  note?: string;
  createdAt: string;
  updatedAt?: string;
  by?: string;
}

/** Caster account: pure silver (has) in grams and labour in TL.
 *  hasVerildi: we gave pure silver (+gram at caster)
 *  teslim: caster delivered cases (−gram used, +TL labour owed)
 *  hasIade: caster returned pure silver to us (−gram)
 *  odeme: we paid labour (−TL owed)
 *  duzeltme: manual correction of either
 *  acilis: balance carried over from before the system (old debt) */
export type CasterLedgerType = "acilis" | "hasVerildi" | "teslim" | "hasIade" | "odeme" | "duzeltme";

export interface CasterLedgerLine {
  id: string;
  casterId: string;
  casterName: string;
  type: CasterLedgerType;
  /** change of pure silver held by the caster, grams (+ more at caster) */
  hasGram: number;
  /** change of labour we owe, TL (+ we owe more) */
  tl: number;
  /** delivered 925 grams (teslim) */
  grams?: number;
  castOrderId?: string;
  movementId?: string;
  /** cash book line written with a labour payment */
  cashId?: string;
  note?: string;
  at: string;
  by?: string;
}

/** Admin-only workshop settings (settings/workshop) */
export interface WorkshopSettings {
  /** price of 1 gram pure silver, TL */
  hasPrice?: number;
  hasPriceAt?: string;
  /** recent prices, newest first */
  hasPriceHistory?: { price: number; at: string }[];
}

/* ---------- Atölye: cash book ---------- */

export type CashAccount = "nakit" | "banka";
export type CashType = "gelir" | "gider" | "transfer";

/** One line of the money book. Sales and caster payments write their line
 *  automatically (source + refId); the rest is entered by hand. */
export interface CashEntry {
  id: string;
  type: CashType;
  /** account the money went into or out of (for transfer: the source) */
  account: CashAccount;
  /** transfer only: destination */
  toAccount?: CashAccount;
  category: string;
  /** always positive, TL */
  amount: number;
  note?: string;
  source?: "manual" | "satis" | "siparis" | "dokumcu" | "tedarikci" | "is";
  /** movement id, order id, caster ledger id or job id */
  refId?: string;
  at: string;
  by?: string;
}
