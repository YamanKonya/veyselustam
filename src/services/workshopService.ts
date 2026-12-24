import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  DocumentReference,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  Transaction,
  where,
  writeBatch,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import {
  CashAccount,
  CashEntry,
  CastOrder,
  CastOrderLine,
  Caster,
  CasterLedgerLine,
  CasterLedgerType,
  MovementType,
  Order,
  PaymentMethod,
  Product,
  SaleChannel,
  StockGroup,
  StockMovement,
  Supplier,
  SupplierLedgerLine,
  SupplierLedgerType,
  WorkshopCase,
  WorkshopJob,
  WorkshopSettings,
} from "@/types";
import { saveStockGroup } from "./stockService";
import { formatMoney, useSilverStore } from "@/store/useSilverStore";

// Atölye: case cards (code, gram, reorder level), casters and a ledger of every
// stock movement. All three collections are admin-only; the sellable count of
// a case stays in the public stockGroups doc so checkout keeps working as is.

const CASES = "workshopCases";
const CASTERS = "casters";
const MOVEMENTS = "stockMovements";
const GROUPS = "stockGroups";
const PRODUCTS = "products";
const CAST_ORDERS = "castOrders";
const LEDGER = "casterLedger";
const CASH = "cashbook";
const JOBS = "workshopJobs";
const SUPPLIERS = "suppliers";
const SUPPLIER_LEDGER = "supplierLedger";
const SETTINGS_DOC = ["settings", "workshop"] as const;

export const MOVEMENT_LABELS: Record<MovementType, string> = {
  dokum: "Döküm geldi",
  alim: "Tedarikçiden geldi",
  uretim: "Yüzük yapıldı",
  satis: "Elden satış",
  fire: "Fire / bozuk",
  iade: "İade geldi",
  sayim: "Sayım düzeltme",
};

export const CHANNEL_LABELS: Record<SaleChannel, string> = {
  dukkan: "Atölye / Dükkân",
  web: "Web sitesi",
  instagram: "Instagram",
  facebook: "Facebook",
  whatsapp: "WhatsApp",
  etsy: "Etsy",
  amazon: "Amazon",
  diger: "Diğer",
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  nakit: "Nakit",
  kart: "Kart",
  havale: "Havale",
  diger: "Diğer",
};

/* ---------- live subscriptions ---------- */

type Listener<T> = { data: T; loaded: boolean; error: string };

const useCollection = <T>(subscribe: (ok: (d: T) => void, fail: (e: unknown) => void) => () => void, empty: T) => {
  const [state, setState] = useState<Listener<T>>({ data: empty, loaded: false, error: "" });
  useEffect(() => {
    const unsub = subscribe(
      (data) => setState({ data, loaded: true, error: "" }),
      (err) => {
        console.warn("Atölye listener:", err);
        const code = (err as { code?: string })?.code;
        setState((s) => ({
          ...s,
          loaded: true,
          error: code === "permission-denied" ? "permission-denied" : "network",
        }));
      }
    );
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return state;
};

export const useWorkshopCases = () =>
  useCollection<WorkshopCase[]>(
    (ok, fail) =>
      onSnapshot(
        collection(db, CASES),
        (snap) => ok(snap.docs.map((d) => ({ id: d.id, code: "", ...d.data() }) as WorkshopCase)),
        fail
      ),
    []
  );

export const useCasters = () =>
  useCollection<Caster[]>(
    (ok, fail) =>
      onSnapshot(
        collection(db, CASTERS),
        (snap) =>
          ok(
            snap.docs
              .map((d) => ({ id: d.id, name: "", ...d.data() }) as Caster)
              .sort((a, b) => a.name.localeCompare(b.name, "tr"))
          ),
        fail
      ),
    []
  );

/** Ledger lines of the last `days` days, newest first */
export const useMovements = (days = 120) =>
  useCollection<StockMovement[]>((ok, fail) => {
    const since = new Date(Date.now() - days * 86400000).toISOString();
    return onSnapshot(
      query(collection(db, MOVEMENTS), where("at", ">=", since), orderBy("at", "desc"), limit(2000)),
      (snap) => ok(snap.docs.map((d) => ({ ...(d.data() as StockMovement), id: d.id }))),
      fail
    );
  }, []);

/* ---------- case codes ---------- */

export const formatCaseCode = (n: number) => `K-${String(n).padStart(3, "0")}`;

const codeNumber = (code: string) => {
  const m = /^K-(\d+)$/i.exec(code.trim());
  return m ? Number(m[1]) : 0;
};

/** The next free K-number after every code already given */
export const nextCaseCode = (cases: WorkshopCase[]) =>
  formatCaseCode(Math.max(0, ...cases.map((c) => codeNumber(c.code || ""))) + 1);

/**
 * Gives every case that has no workshop card yet a card with the next K-code,
 * in alphabetical order of the case name. Returns how many were created.
 */
export const assignCaseCodes = async (groups: StockGroup[], cases: WorkshopCase[]) => {
  const have = new Set(cases.filter((c) => c.code).map((c) => c.id));
  const missing = groups.filter((g) => !have.has(g.id)).sort((a, b) => a.name.localeCompare(b.name, "tr"));
  let next = Math.max(0, ...cases.map((c) => codeNumber(c.code || "")));
  for (const g of missing) {
    next += 1;
    await setDoc(doc(db, CASES, g.id), { code: formatCaseCode(next) }, { merge: true });
  }
  return missing.length;
};

export const normalizeCaseCode = (code: string) => code.trim().toLocaleUpperCase("tr").replace(/\s+/g, "-");

/** Saves the given fields; a field passed as undefined was emptied, so it is removed */
export const saveWorkshopCase = async (id: string, fields: Partial<Omit<WorkshopCase, "id">>) => {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (typeof v === "number" && Number.isNaN(v)) continue;
    clean[k] = v === undefined ? deleteField() : v;
  }
  await setDoc(doc(db, CASES, id), clean, { merge: true });
};

/** Sets (or, when undefined, removes) the stone cost of one model of a case */
export const saveStoneCost = (caseId: string, productId: string, value: number | undefined) =>
  setDoc(doc(db, CASES, caseId), { stoneCosts: { [productId]: value ?? deleteField() } }, { merge: true });

/** Creates a new case: public stock group plus its workshop card */
export const createCase = async (id: string, name: string, stock: number, code: string) => {
  await saveStockGroup(id, name, 0);
  await saveWorkshopCase(id, { code });
  if (stock > 0) await recordMovement({ type: "sayim", groupId: id, qty: stock, note: "Açılış sayımı" });
};

/** Fields of a form for a merge write: on an existing record an emptied field is removed */
const formFields = (fields: Record<string, unknown>, existing: boolean) => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v !== undefined && v !== "") out[k] = v;
    else if (existing) out[k] = deleteField();
  }
  return out;
};

/* ---------- casters ---------- */

export const saveCaster = async (caster: Omit<Caster, "id"> & { id?: string }) => {
  const ref = caster.id ? doc(db, CASTERS, caster.id) : doc(collection(db, CASTERS));
  const { id: _, ...fields } = caster;
  await setDoc(ref, formFields(fields, !!caster.id), { merge: true });
  return ref.id;
};

export const deleteCaster = (id: string) => deleteDoc(doc(db, CASTERS, id));

/* ---------- the ledger ---------- */

/** What a line keeps so that undoing it puts back exactly what was there */
export type LedgerMovement = StockMovement & {
  /** real change of the model's own count (a sale never takes it below 0) */
  productDelta?: number;
  /** alim: the case's supplier and price before and after this purchase */
  caseBefore?: { supplierId?: string; buyPrice?: number; lastBuyId?: string };
  caseAfter?: { supplierId?: string; buyPrice?: number };
  /** cast order delivery: every movement of the same delivery and its caster line */
  receiptIds?: string[];
  receiptLedgerId?: string;
};

export interface MovementInput {
  type: MovementType;
  groupId: string;
  /** pieces; for "sayim" it is the counted total */
  qty: number;
  product?: Product;
  caster?: Caster;
  grams?: number;
  /** satis: money taken; iade: money given back (both go in the cash book); alim: total price */
  amount?: number;
  channel?: SaleChannel;
  payment?: PaymentMethod;
  note?: string;
  /** alim: who it was bought from; amount = total price. payFrom pays it at once */
  supplier?: Supplier;
  payFrom?: CashAccount;
  /** a sale that delivers a job: the job is marked delivered in the same transaction */
  job?: { id: string; customer?: string };
}

const OUT: MovementType[] = ["satis", "fire"];
const IN: MovementType[] = ["dokum", "alim", "iade"];

export class NotEnoughStockError extends Error {
  constructor(public available: number) {
    super("not-enough-stock");
  }
}

/**
 * Writes one ledger line and applies it to the case stock (and, for a sale or
 * a return of a specific model, to that model's own stone count) in a single
 * transaction, so the ledger and the counts never drift apart.
 */
export const recordMovement = async (input: MovementInput) => {
  const qty = Math.max(0, Math.floor(input.qty));
  if (input.type !== "sayim" && qty <= 0) throw new Error("qty");
  const ref = doc(collection(db, MOVEMENTS));

  await runTransaction(db, async (tx) => {
    const groupRef = doc(db, GROUPS, input.groupId);
    const caseRef = doc(db, CASES, input.groupId);
    const productRef = input.product?.id ? doc(db, PRODUCTS, input.product.id) : null;
    const jobRef = input.job ? doc(db, JOBS, input.job.id) : null;
    const [groupSnap, caseSnap, productSnap, jobSnap] = await Promise.all([
      tx.get(groupRef),
      tx.get(caseRef),
      productRef ? tx.get(productRef) : Promise.resolve(null),
      jobRef ? tx.get(jobRef) : Promise.resolve(null),
    ]);
    if (!groupSnap.exists()) throw new Error("no-case");
    // Two phones open at once must not deliver (and deduct) the same job twice
    if (jobRef && (!jobSnap?.exists() || jobSnap.data().status === "teslim")) throw new JobAlreadyDeliveredError();
    const stock = Number(groupSnap.data().stock) || 0;

    let delta = 0;
    if (IN.includes(input.type)) delta = qty;
    else if (OUT.includes(input.type)) delta = -qty;
    else if (input.type === "sayim") delta = qty - stock;
    if (stock + delta < 0) throw new NotEnoughStockError(stock);

    if (delta !== 0) tx.update(groupRef, { stock: stock + delta });

    // The model's own count (its stones) moves with a sale or a return
    let productDelta: number | undefined;
    const productStock = productSnap?.exists() ? productSnap.data().stock : undefined;
    if (productRef && typeof productStock === "number" && (input.type === "satis" || input.type === "iade")) {
      const next = input.type === "satis" ? Math.max(0, productStock - qty) : productStock + qty;
      productDelta = next - productStock;
      tx.update(productRef, { stock: next });
    }

    // A delivery with a caster and grams also goes on that caster's account
    let ledgerId: string | undefined;
    if (input.type === "dokum" && input.caster && input.grams) {
      ledgerId = writeDelivery(tx, input.caster, input.grams, { movementId: ref.id, note: input.note });
    }

    // A purchase from a supplier goes on their account (and is paid at once if asked)
    let cashId: string | undefined;
    let supplierLineIds: string[] | undefined;
    let caseBefore: LedgerMovement["caseBefore"];
    let caseAfter: LedgerMovement["caseAfter"];
    if (input.type === "alim" && input.supplier) {
      const s = input.supplier;
      const at = new Date().toISOString();
      const by = auth?.currentUser?.email || undefined;
      const base = {
        supplierId: s.id,
        supplierName: s.name,
        qty,
        groupId: input.groupId,
        groupName: groupSnap.data().name ?? input.groupId,
        caseCode: caseSnap.exists() ? caseSnap.data().code : undefined,
        movementId: ref.id,
        note: input.note?.trim(),
        by,
      };
      const amount = round(Math.max(0, input.amount || 0));
      const buyRef = doc(collection(db, SUPPLIER_LEDGER));
      supplierLineIds = [buyRef.id];
      tx.set(buyRef, clean({ ...base, type: "alim", tl: amount, at }));
      if (amount > 0 && input.payFrom) {
        const payRef = doc(collection(db, SUPPLIER_LEDGER));
        const cashRef = doc(collection(db, CASH));
        supplierLineIds.push(payRef.id);
        cashId = cashRef.id;
        tx.set(payRef, clean({ ...base, type: "odeme", tl: -amount, cashId, at }));
        tx.set(
          cashRef,
          clean({
            type: "gider",
            account: input.payFrom,
            category: "Hazır ürün alımı",
            amount,
            note: [s.name, `${qty} × ${groupSnap.data().name ?? ""}`, input.note?.trim()].filter(Boolean).join(" · "),
            source: "tedarikci",
            refId: payRef.id,
            at,
            by,
          })
        );
      }
      // The case remembers where it comes from and its last price (for cost and profit)
      const was = caseSnap.exists() ? caseSnap.data() : {};
      const buyPrice = amount > 0 ? round(amount / qty) : was.buyPrice;
      caseBefore = clean({ supplierId: was.supplierId, buyPrice: was.buyPrice, lastBuyId: was.lastBuyId });
      caseAfter = clean({ supplierId: s.id, buyPrice });
      tx.set(caseRef, { ...caseAfter, lastBuyId: ref.id }, { merge: true });
    }

    // An in-person sale with an amount goes into the cash book too
    if (input.type === "satis" && input.amount && input.amount > 0) {
      const cashRef = doc(collection(db, CASH));
      cashId = cashRef.id;
      tx.set(
        cashRef,
        clean({
          type: "gelir",
          account: accountFor(input.payment),
          category: "Elden satış",
          amount: round(input.amount),
          note: [input.product?.title || groupSnap.data().name, input.job?.customer, input.channel ? CHANNEL_LABELS[input.channel] : ""]
            .filter(Boolean)
            .join(" · "),
          source: "satis",
          refId: ref.id,
          at: new Date().toISOString(),
          by: auth?.currentUser?.email || undefined,
        })
      );
    }

    // Money given back for a return is an expense
    if (input.type === "iade" && input.amount && input.amount > 0) {
      const cashRef = doc(collection(db, CASH));
      cashId = cashRef.id;
      tx.set(
        cashRef,
        clean({
          type: "gider",
          account: accountFor(input.payment),
          category: "Müşteri iadesi",
          amount: round(input.amount),
          note: [input.product?.title || groupSnap.data().name, input.note?.trim()].filter(Boolean).join(" · "),
          source: "satis",
          refId: ref.id,
          at: new Date().toISOString(),
          by: auth?.currentUser?.email || undefined,
        })
      );
    }

    const line: Record<string, unknown> = {
      type: input.type,
      ledgerId,
      cashId,
      jobId: input.job?.id,
      groupId: input.groupId,
      groupName: groupSnap.data().name ?? input.groupId,
      caseCode: caseSnap.exists() ? caseSnap.data().code : undefined,
      qty: input.type === "sayim" ? Math.abs(delta) : qty,
      delta,
      stockAfter: stock + delta,
      productId: input.product?.id,
      productTitle: input.product?.title,
      productCode: input.product?.code,
      productDelta,
      casterId: input.caster?.id,
      casterName: input.caster?.name,
      supplierId: input.supplier?.id,
      supplierName: input.supplier?.name,
      supplierLineIds,
      caseBefore,
      caseAfter,
      grams: input.grams,
      amount: input.amount,
      channel: input.channel,
      payment: input.payment,
      note: input.note?.trim() || undefined,
      at: new Date().toISOString(),
      by: auth?.currentUser?.email || undefined,
    };
    for (const k of Object.keys(line)) if (line[k] === undefined || line[k] === "") delete line[k];
    tx.set(ref, line);

    if (jobRef) {
      tx.update(
        jobRef,
        clean({
          status: "teslim",
          deliveredAt: new Date().toISOString(),
          movementId: ref.id,
          cashId,
          payment: input.payment,
          amount: input.amount,
        })
      );
    }
  });

  return ref.id;
};

/** Removes a ledger line written by mistake and undoes what it did to the stock */
export const undoMovement = async (movement: StockMovement) => {
  const m = movement as LedgerMovement;
  await runTransaction(db, async (tx) => {
    const ref = doc(db, MOVEMENTS, m.id);
    const groupRef = doc(db, GROUPS, m.groupId);
    const productRef = m.productId ? doc(db, PRODUCTS, m.productId) : null;
    const jobRef = m.jobId ? doc(db, JOBS, m.jobId) : null;
    const caseRef = m.caseAfter ? doc(db, CASES, m.groupId) : null;
    const [snap, groupSnap, productSnap, jobSnap, caseSnap] = await Promise.all([
      tx.get(ref),
      tx.get(groupRef),
      productRef ? tx.get(productRef) : Promise.resolve(null),
      jobRef ? tx.get(jobRef) : Promise.resolve(null),
      caseRef ? tx.get(caseRef) : Promise.resolve(null),
    ]);
    if (!snap.exists()) return;
    // A purchase set the case's supplier and price: put the old ones back, unless a
    // later purchase or a hand edit has changed them since
    const now = caseSnap?.exists() ? caseSnap.data() : null;
    if (
      caseRef &&
      now &&
      now.lastBuyId === m.id &&
      now.supplierId === m.caseAfter?.supplierId &&
      now.buyPrice === m.caseAfter?.buyPrice
    ) {
      tx.update(caseRef, {
        supplierId: m.caseBefore?.supplierId ?? deleteField(),
        buyPrice: m.caseBefore?.buyPrice ?? deleteField(),
        lastBuyId: m.caseBefore?.lastBuyId ?? deleteField(),
      });
    }
    // The sale delivered a job: the job goes back to "made, not handed over"
    if (jobRef && jobSnap?.exists()) tx.update(jobRef, UNDELIVERED);
    if (m.ledgerId) tx.delete(doc(db, LEDGER, m.ledgerId));
    for (const id of m.supplierLineIds || []) tx.delete(doc(db, SUPPLIER_LEDGER, id));
    if (m.cashId) tx.delete(doc(db, CASH, m.cashId));
    if (groupSnap.exists() && m.delta !== 0) {
      const stock = Number(groupSnap.data().stock) || 0;
      tx.update(groupRef, { stock: Math.max(0, stock - m.delta) });
    }
    const productStock = productSnap?.exists() ? productSnap.data().stock : undefined;
    if (productRef && typeof productStock === "number" && (m.type === "satis" || m.type === "iade")) {
      // Older lines did not keep the real change; for them the quantity is the best guess
      const change = m.productDelta ?? (m.type === "satis" ? -m.qty : m.qty);
      tx.update(productRef, { stock: Math.max(0, productStock - change) });
    }
    tx.delete(ref);
  });
};

/**
 * Takes back one whole delivery of a casting order: every case it added, its lines
 * in the ledger, the caster account line and the received counts of the order.
 */
export const undoCastReceipt = async (movement: StockMovement) => {
  const m = movement as LedgerMovement;
  if (!m.castOrderId || !m.receiptIds?.length) throw new Error("no-receipt");
  const orderId = m.castOrderId;
  const ids = m.receiptIds;
  await runTransaction(db, async (tx) => {
    const orderRef = doc(db, CAST_ORDERS, orderId);
    const [orderSnap, ...snaps] = await Promise.all([
      tx.get(orderRef),
      ...ids.map((id) => tx.get(doc(db, MOVEMENTS, id))),
    ]);
    const lines = snaps.filter((s) => s.exists()).map((s) => ({ ...(s.data() as LedgerMovement), id: s.id }));
    if (!lines.length) return;
    const groupSnaps = await Promise.all(lines.map((l) => tx.get(doc(db, GROUPS, l.groupId))));

    lines.forEach((l, i) => {
      const g = groupSnaps[i];
      if (g.exists()) tx.update(g.ref, { stock: Math.max(0, (Number(g.data().stock) || 0) - l.delta) });
      tx.delete(doc(db, MOVEMENTS, l.id));
    });
    if (m.receiptLedgerId) tx.delete(doc(db, LEDGER, m.receiptLedgerId));
    if (orderSnap.exists()) {
      const next = ((orderSnap.data().lines || []) as CastOrderLine[]).map((l) => ({
        ...l,
        received: Math.max(0, (l.received || 0) - (lines.find((x) => x.groupId === l.groupId)?.qty || 0)),
      }));
      tx.update(orderRef, {
        lines: next,
        status: next.some((l) => l.received) ? "kismi" : "verildi",
        updatedAt: new Date().toISOString(),
        ledgerIds: ((orderSnap.data().ledgerIds as string[]) || []).filter((id) => id !== m.receiptLedgerId),
      });
    }
  });
};

/* ---------- jobs (İşler): what is to be made and handed over ---------- */

export class JobAlreadyDeliveredError extends Error {
  constructor() {
    super("job-already-delivered");
  }
}

const UNDELIVERED = {
  status: "yapildi",
  deliveredAt: deleteField(),
  movementId: deleteField(),
  cashId: deleteField(),
  payment: deleteField(),
  amount: deleteField(),
};

export const JOB_STATUS_LABELS: Record<WorkshopJob["status"], string> = {
  bekliyor: "Yapılacak",
  yapildi: "Yapıldı",
  teslim: "Teslim edildi",
  iptal: "İptal",
};

export const useJobs = () =>
  useCollection<WorkshopJob[]>(
    (ok, fail) =>
      onSnapshot(
        query(collection(db, JOBS), orderBy("createdAt", "desc"), limit(1000)),
        (snap) => ok(snap.docs.map((d) => ({ ...(d.data() as WorkshopJob), id: d.id }))),
        fail
      ),
    []
  );

/** Creates a job, or saves the edited fields of an existing one */
export const saveJob = async (job: Partial<WorkshopJob> & { title: string; qty: number }) => {
  if (job.id) {
    const { id, ...fields } = job;
    const update: Record<string, unknown> = {};
    // an emptied field must be removed, not kept
    for (const [k, v] of Object.entries(fields)) update[k] = v === undefined || v === "" ? deleteField() : v;
    await setDoc(doc(db, JOBS, id), update, { merge: true });
    return id;
  }
  const ref = doc(collection(db, JOBS));
  await setDoc(
    ref,
    clean({ ...job, status: "bekliyor", createdAt: new Date().toISOString(), by: auth?.currentUser?.email || undefined })
  );
  return ref.id;
};

/**
 * Turns a website order into jobs, one per ordered piece, so the craftsman sees what to
 * make. Ring case, product code and size come from the order; the customer is the
 * buyer. Returns how many jobs were made (0 when the order already has its jobs).
 */
export const createJobsFromOrder = async (
  order: Order,
  info: { products: Product[]; groups: StockGroup[]; cases: Record<string, WorkshopCase> }
) => {
  if (!order.id) return 0;
  const existing = await getDocs(query(collection(db, JOBS), where("orderId", "==", order.id)));
  if (!existing.empty) return 0;
  const no = order.id.slice(0, 6).toUpperCase();
  const batch = writeBatch(db);
  const now = new Date().toISOString();
  for (const item of order.items) {
    const product = info.products.find((p) => p.id === item.productId);
    const group = product?.stockGroup ? info.groups.find((g) => g.id === product.stockGroup) : undefined;
    batch.set(
      doc(collection(db, JOBS)),
      clean({
        title: item.title,
        customer: order.customerInfo.fullName,
        phone: order.customerInfo.phone,
        source: "web",
        groupId: group?.id,
        groupName: group?.name,
        caseCode: group ? info.cases[group.id]?.code || undefined : undefined,
        productId: item.productId,
        productCode: product?.code,
        qty: item.quantity,
        size: item.ringSize,
        price: item.price * item.quantity,
        note: [`Site siparişi #${no}`, order.customerInfo.notes].filter(Boolean).join(" · "),
        orderId: order.id,
        status: "bekliyor",
        createdAt: now,
        by: auth?.currentUser?.email || undefined,
      })
    );
  }
  await batch.commit();
  return order.items.length;
};

/** bekliyor ↔ yapildi ↔ iptal (delivery has its own function: it moves stock and money) */
export const setJobStatus = (job: WorkshopJob, status: "bekliyor" | "yapildi" | "iptal") =>
  setDoc(
    doc(db, JOBS, job.id),
    { status, madeAt: status === "yapildi" ? new Date().toISOString() : deleteField() },
    { merge: true }
  );

/**
 * A website order was cancelled: its jobs that are not handed over yet are cancelled too.
 * Returns how many jobs were changed.
 */
export const cancelOpenJobsForOrder = async (orderId: string): Promise<number> => {
  if (!orderId) return 0;
  const snap = await getDocs(query(collection(db, JOBS), where("orderId", "==", orderId)));
  const open = snap.docs.filter((d) => d.data().status === "bekliyor" || d.data().status === "yapildi");
  if (!open.length) return 0;
  const batch = writeBatch(db);
  for (const d of open) batch.update(d.ref, { status: "iptal", madeAt: deleteField() });
  await batch.commit();
  return open.length;
};

export const deleteJob = (id: string) => deleteDoc(doc(db, JOBS, id));

/**
 * Hands a job over. A job tied to a case is a sale: the case (and the model's own count)
 * drops, the ledger gets a line and the payment goes into the cash book, all in one
 * transaction with the job itself. A job outside the stock only records the payment.
 */
export const deliverJob = async (
  job: WorkshopJob,
  opts: { amount?: number; payment: PaymentMethod; product?: Product }
) => {
  // A website order's job: the stock dropped with the order, the money comes in with
  // "Tahsil edildi". Delivery only marks the job done.
  if (job.orderId) {
    await setDoc(doc(db, JOBS, job.id), { status: "teslim", deliveredAt: new Date().toISOString() }, { merge: true });
    return;
  }
  if (job.groupId) {
    return recordMovement({
      type: "satis",
      groupId: job.groupId,
      qty: job.qty,
      product: opts.product,
      amount: opts.amount,
      payment: opts.payment,
      channel: job.source || "dukkan",
      note: [job.customer, job.size ? `Ölçü ${job.size}` : "", job.note].filter(Boolean).join(" · "),
      job: { id: job.id, customer: job.customer },
    });
  }
  await runTransaction(db, async (tx) => {
    const jobRef = doc(db, JOBS, job.id);
    const snap = await tx.get(jobRef);
    if (!snap.exists() || snap.data().status === "teslim") throw new JobAlreadyDeliveredError();
    let cashId: string | undefined;
    if (opts.amount && opts.amount > 0) {
      const cashRef = doc(collection(db, CASH));
      cashId = cashRef.id;
      tx.set(
        cashRef,
        clean({
          type: "gelir",
          account: accountFor(opts.payment),
          category: "Diğer gelir",
          amount: round(opts.amount),
          note: [job.title, job.customer].filter(Boolean).join(" · "),
          source: "is",
          refId: job.id,
          at: new Date().toISOString(),
          by: auth?.currentUser?.email || undefined,
        })
      );
    }
    tx.update(
      jobRef,
      clean({ status: "teslim", deliveredAt: new Date().toISOString(), cashId, payment: opts.payment, amount: opts.amount })
    );
  });
};

/** Takes a delivery back: the stock returns, the cash line is removed, the job is "made" again */
export const undoJobDelivery = async (job: WorkshopJob) => {
  if (job.movementId) {
    const snap = await getDoc(doc(db, MOVEMENTS, job.movementId));
    if (snap.exists()) return undoMovement({ ...(snap.data() as StockMovement), id: snap.id });
  }
  await runTransaction(db, async (tx) => {
    const jobRef = doc(db, JOBS, job.id);
    const snap = await tx.get(jobRef);
    if (!snap.exists()) return;
    if (job.cashId) tx.delete(doc(db, CASH, job.cashId));
    tx.update(jobRef, UNDELIVERED);
  });
};

/* ---------- helpers for the summary ---------- */

export const startOfDay = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const startOfWeek = (d = new Date()) => {
  const s = startOfDay(d);
  const day = (s.getDay() + 6) % 7; // Monday = 0
  s.setDate(s.getDate() - day);
  return s;
};
export const startOfMonth = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), 1);

/** Formats a TL amount in the currency picked in the admin bar (TL or USD at the live rate) */
export const tl = (n: number) => {
  const { currency, quote } = useSilverStore.getState();
  return formatMoney(n, currency, quote?.usdTry);
};

export const isLow = (stock: number, wc?: WorkshopCase) =>
  stock <= 0 || (typeof wc?.minStock === "number" && stock <= wc.minStock);

/* ---------- casting orders and caster accounts ---------- */

const clean = (o: Record<string, unknown>) => {
  for (const k of Object.keys(o)) if (o[k] === undefined || o[k] === "") delete o[k];
  return o;
};

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

/** Pure silver used and labour owed for `grams` of cast silver from this caster */
export const casterUsage = (caster: Pick<Caster, "milyem" | "firePercent" | "laborPerGram">, grams: number) => {
  const milyem = caster.milyem || 925;
  const fire = caster.firePercent || 0;
  return {
    has: round(grams * (milyem / 1000) * (1 + fire / 100)),
    labor: round(grams * (caster.laborPerGram || 0)),
  };
};

/** Writes a "teslim" line on the caster account inside a transaction; returns its id */
function writeDelivery(
  tx: Transaction,
  caster: Caster,
  grams: number,
  extra: { movementId?: string; castOrderId?: string; note?: string; has?: number; labor?: number }
) {
  const usage = casterUsage(caster, grams);
  const ref = doc(collection(db, LEDGER));
  tx.set(
    ref,
    clean({
      casterId: caster.id,
      casterName: caster.name,
      type: "teslim",
      hasGram: -(extra.has ?? usage.has),
      tl: extra.labor ?? usage.labor,
      grams,
      movementId: extra.movementId,
      castOrderId: extra.castOrderId,
      note: extra.note?.trim(),
      at: new Date().toISOString(),
      by: auth?.currentUser?.email || undefined,
    })
  );
  return ref.id;
}

export const useCastOrders = () =>
  useCollection<CastOrder[]>(
    (ok, fail) =>
      onSnapshot(
        query(collection(db, CAST_ORDERS), orderBy("createdAt", "desc"), limit(300)),
        (snap) => ok(snap.docs.map((d) => ({ ...(d.data() as CastOrder), id: d.id }))),
        fail
      ),
    []
  );

export const useCasterLedger = () =>
  useCollection<CasterLedgerLine[]>(
    (ok, fail) =>
      onSnapshot(
        query(collection(db, LEDGER), orderBy("at", "desc"), limit(3000)),
        (snap) => ok(snap.docs.map((d) => ({ ...(d.data() as CasterLedgerLine), id: d.id }))),
        fail
      ),
    []
  );

export const useWorkshopSettings = () =>
  useCollection<WorkshopSettings>(
    (ok, fail) => onSnapshot(doc(db, ...SETTINGS_DOC), (snap) => ok((snap.data() as WorkshopSettings) || {}), fail),
    {}
  );

export const saveHasPrice = async (price: number, current: WorkshopSettings) => {
  const at = new Date().toISOString();
  const history = [{ price, at }, ...(current.hasPriceHistory || [])].slice(0, 60);
  await setDoc(doc(db, ...SETTINGS_DOC), { hasPrice: price, hasPriceAt: at, hasPriceHistory: history }, { merge: true });
};

/** Balance of one caster: pure silver they hold (g) and labour we owe (TL) */
export const casterBalance = (ledger: CasterLedgerLine[], casterId: string) => {
  let has = 0;
  let owed = 0;
  for (const l of ledger)
    if (l.casterId === casterId) {
      has += l.hasGram || 0;
      owed += l.tl || 0;
    }
  return { has: round(has), owed: round(owed) };
};

export const LEDGER_LABELS: Record<CasterLedgerType, string> = {
  hasVerildi: "Has verildi",
  teslim: "Döküm teslim",
  hasIade: "Has iade alındı",
  odeme: "İşçilik ödendi",
  duzeltme: "Düzeltme",
  acilis: "Eski bakiye (açılış)",
};

/**
 * Writes a manual caster account line. A labour payment ("odeme") paid from an
 * account also writes the matching expense in the cash book, in one batch.
 */
export const addLedgerLine = async (
  caster: Caster,
  type: CasterLedgerType,
  values: { hasGram?: number; tl?: number; note?: string; payFrom?: CashAccount }
) => {
  const batch = writeBatch(db);
  const ref = doc(collection(db, LEDGER));
  const at = new Date().toISOString();
  const by = auth?.currentUser?.email || undefined;
  let cashId: string | undefined;
  if (type === "odeme" && values.payFrom && values.tl) {
    const cashRef = doc(collection(db, CASH));
    cashId = cashRef.id;
    batch.set(
      cashRef,
      clean({
        type: "gider",
        account: values.payFrom,
        category: "Döküm işçiliği",
        amount: round(Math.abs(values.tl)),
        note: [caster.name, values.note?.trim()].filter(Boolean).join(" · "),
        source: "dokumcu",
        refId: ref.id,
        at,
        by,
      })
    );
  }
  batch.set(
    ref,
    clean({
      casterId: caster.id,
      casterName: caster.name,
      type,
      hasGram: round(values.hasGram || 0),
      tl: round(values.tl || 0),
      note: values.note?.trim(),
      cashId,
      at,
      by,
    })
  );
  await batch.commit();
};

export const deleteLedgerLine = async (line: CasterLedgerLine) => {
  const batch = writeBatch(db);
  batch.delete(doc(db, LEDGER, line.id));
  if (line.cashId) batch.delete(doc(db, CASH, line.cashId));
  await batch.commit();
};

export const createCastOrder = async (caster: Caster, lines: CastOrderLine[], note?: string) => {
  const ref = doc(collection(db, CAST_ORDERS));
  await setDoc(
    ref,
    clean({
      casterId: caster.id,
      casterName: caster.name,
      lines: lines.filter((l) => l.qty > 0).map((l) => clean({ ...l, received: 0 })),
      status: "verildi",
      note: note?.trim(),
      createdAt: new Date().toISOString(),
      by: auth?.currentUser?.email || undefined,
    })
  );
  return ref.id;
};

/** Closes an order: cancelled if nothing came, otherwise done with what came */
export const closeCastOrder = (o: CastOrder) =>
  setDoc(
    doc(db, CAST_ORDERS, o.id),
    { status: o.lines.some((l) => l.received) ? "teslim" : "iptal", updatedAt: new Date().toISOString() },
    { merge: true }
  );

/** WhatsApp text of a casting order */
export const castOrderText = (
  caster: Pick<Caster, "name">,
  lines: CastOrderLine[],
  cases: Record<string, WorkshopCase>,
  note?: string
) => {
  const rows = lines
    .filter((l) => l.qty > 0)
    .map((l) => {
      const gram = cases[l.groupId]?.gram;
      return `• ${l.caseCode ? l.caseCode + " " : ""}${l.groupName}: ${l.qty} adet${gram ? ` (~${gram} gr)` : ""}`;
    });
  const total = lines.reduce((n, l) => n + (l.qty > 0 ? l.qty : 0), 0);
  return [
    `Selamün aleyküm ${caster.name},`,
    "Veysel Ustam atölyesinden döküm siparişi:",
    ...rows,
    `Toplam: ${total} adet`,
    note?.trim() ? `Not: ${note.trim()}` : "",
    "Hayırlı işler.",
  ]
    .filter(Boolean)
    .join("\n");
};

export const whatsappLink = (phone: string | undefined, text: string) => {
  // 0532…, 532…, +90 532… and 0090 532… all become 90532…; foreign numbers stay as written
  let digits = (phone || "").replace(/\D/g, "").replace(/^00/, "");
  if (/^0\d/.test(digits)) digits = `9${digits}`;
  else if (/^5\d{9}$/.test(digits)) digits = `90${digits}`;
  digits = digits.replace(/^900/, "90");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
};

/** Why a delivery could not be saved, in words the form can show */
export class ReceiveError extends Error {}

/**
 * Receives (part of) a casting order: adds the cases to stock with a ledger
 * line each, writes one delivery line on the caster account and updates the
 * order, all in one transaction.
 */
export const receiveCastOrder = async (
  order: CastOrder,
  caster: Caster,
  received: Record<string, number>,
  totals: { grams: number; has: number; labor: number; note?: string }
) => {
  await runTransaction(db, async (tx) => {
    const orderRef = doc(db, CAST_ORDERS, order.id);
    const lines = order.lines.filter((l) => (received[l.groupId] || 0) > 0);
    const groupRefs: [CastOrderLine, DocumentReference][] = lines.map((l) => [l, doc(db, GROUPS, l.groupId)]);
    const [orderSnap, ...groupSnaps] = await Promise.all([tx.get(orderRef), ...groupRefs.map(([, r]) => tx.get(r))]);
    if (!orderSnap.exists()) throw new ReceiveError("Bu sipariş silinmiş.");
    if (orderSnap.data().status !== "verildi" && orderSnap.data().status !== "kismi")
      throw new ReceiveError("Bu sipariş kapanmış. Listeyi yenileyip yeniden bakın.");
    // Checked against the saved order, not the screen: the same delivery may have been
    // entered on another phone in the meantime
    const current = (orderSnap.data().lines || []) as CastOrderLine[];
    lines.forEach((l, i) => {
      if (!groupSnaps[i].exists()) throw new ReceiveError(`${l.groupName} kasası silinmiş. Adedini 0 yapıp kaydedin.`);
      const saved = current.find((c) => c.groupId === l.groupId);
      const left = Math.max(0, (saved?.qty || 0) - (saved?.received || 0));
      if (received[l.groupId] > left)
        throw new ReceiveError(
          `${l.groupName}: siparişte ${left} adet kaldı, ${received[l.groupId]} adet yazdınız. Teslim daha önce girilmiş olabilir; fazla geldiyse fazlasını “Hareket gir → Döküm geldi” ile ekleyin.`
        );
    });

    const totalQty = lines.reduce((n, l) => n + received[l.groupId], 0);
    const ledgerId =
      totals.grams > 0
        ? writeDelivery(tx, caster, totals.grams, {
            castOrderId: order.id,
            note: totals.note,
            has: totals.has,
            labor: totals.labor,
          })
        : undefined;
    const at = new Date().toISOString();
    const moveRefs = lines.map(() => doc(collection(db, MOVEMENTS)));
    const receiptIds = moveRefs.map((r) => r.id);

    groupRefs.forEach(([l, ref], i) => {
      const snap = groupSnaps[i];
      const qty = received[l.groupId];
      const stock = Number(snap.data()?.stock) || 0;
      tx.update(ref, { stock: stock + qty });
      tx.set(
        moveRefs[i],
        clean({
          type: "dokum",
          groupId: l.groupId,
          groupName: snap.data()?.name ?? l.groupName,
          caseCode: l.caseCode,
          qty,
          delta: qty,
          stockAfter: stock + qty,
          casterId: caster.id,
          casterName: caster.name,
          grams: totalQty && totals.grams ? round((totals.grams * qty) / totalQty) : undefined,
          castOrderId: order.id,
          receiptIds,
          receiptLedgerId: ledgerId,
          note: totals.note?.trim(),
          at,
          by: auth?.currentUser?.email || undefined,
        })
      );
    });

    const next = current.map((l) => ({ ...l, received: (l.received || 0) + (received[l.groupId] || 0) }));
    const complete = next.every((l) => (l.received || 0) >= l.qty);
    tx.update(orderRef, {
      lines: next,
      status: complete ? "teslim" : "kismi",
      updatedAt: at,
      ...(ledgerId ? { ledgerIds: [...((orderSnap.data().ledgerIds as string[]) || []), ledgerId] } : {}),
    });
  });
};

/** Cases already on an open order, with the quantity still to come */
export const pendingByCase = (orders: CastOrder[]) => {
  const out: Record<string, number> = {};
  for (const o of orders)
    if (o.status === "verildi" || o.status === "kismi")
      for (const l of o.lines) out[l.groupId] = (out[l.groupId] || 0) + Math.max(0, l.qty - (l.received || 0));
  return out;
};

/* ---------- cost ---------- */

export interface VariantCost {
  /** bought ready from a supplier: the purchase price of one piece */
  buy: number;
  silver: number;
  labor: number;
  stone: number;
  extra: number;
  total: number;
  /** what is missing for a complete figure */
  missing: string[];
}

/** Cost of one finished ring of this case (and variant) at the saved silver price */
export const variantCost = (
  wc: WorkshopCase | undefined,
  casters: Caster[],
  settings: WorkshopSettings,
  productId?: string
): VariantCost => {
  const missing: string[] = [];
  const stoneCost = (productId && wc?.stoneCosts?.[productId]) || 0;
  // Bought ready: its cost is the purchase price, no silver or casting
  if (wc?.supplierId) {
    const buy = wc.buyPrice || 0;
    if (!buy) missing.push("alış fiyatı");
    const extra = wc.extraCost || 0;
    return { buy, silver: 0, labor: 0, stone: stoneCost, extra, total: round(buy + stoneCost + extra), missing };
  }
  const gram = wc?.gram || 0;
  if (!gram) missing.push("gram");
  if (!settings.hasPrice) missing.push("gümüş fiyatı");
  const caster = casters.find((c) => wc?.casterIds?.includes(c.id));
  if (!caster) missing.push("dökümcü");
  const usage = casterUsage(caster || {}, gram);
  const silver = round(usage.has * (settings.hasPrice || 0));
  const labor = usage.labor;
  const stone = (productId && wc?.stoneCosts?.[productId]) || 0;
  const extra = wc?.extraCost || 0;
  return { buy: 0, silver, labor, stone, extra, total: round(silver + labor + stone + extra), missing };
};

/* ---------- cash book ---------- */

export const ACCOUNT_LABELS: Record<CashAccount, string> = { nakit: "Nakit kasa", banka: "Banka" };

export const INCOME_CATEGORIES = ["Elden satış", "Site siparişi", "Açılış bakiyesi", "Diğer gelir"];
export const EXPENSE_CATEGORIES = [
  "Gümüş alımı",
  "Hazır ürün alımı",
  "Döküm işçiliği",
  "Taş",
  "Kargo",
  "Ambalaj",
  "Kira",
  "Fatura",
  "Maaş",
  "Ustama gönderim",
  "Müşteri iadesi",
  "Diğer gider",
];

/** Which account a payment method lands in */
export function accountFor(payment?: PaymentMethod): CashAccount {
  return payment === "kart" || payment === "havale" ? "banka" : "nakit";
}

export const useCashbook = () =>
  useCollection<CashEntry[]>(
    (ok, fail) =>
      onSnapshot(
        query(collection(db, CASH), orderBy("at", "desc"), limit(5000)),
        (snap) => ok(snap.docs.map((d) => ({ ...(d.data() as CashEntry), id: d.id }))),
        fail
      ),
    []
  );

export const addCashEntry = async (entry: Omit<CashEntry, "id" | "at" | "by"> & { at?: string }) => {
  const ref = doc(collection(db, CASH));
  await setDoc(
    ref,
    clean({
      ...entry,
      amount: round(Math.abs(entry.amount)),
      note: entry.note?.trim(),
      source: entry.source || "manual",
      at: entry.at || new Date().toISOString(),
      by: auth?.currentUser?.email || undefined,
    })
  );
  return ref.id;
};

export const deleteCashEntry = (id: string) => deleteDoc(doc(db, CASH, id));

/** Ledger lines between two ISO times (for monthly reports older than the live window) */
export const fetchMovementsBetween = async (from: string, to: string) => {
  const snap = await getDocs(
    query(collection(db, MOVEMENTS), where("at", ">=", from), where("at", "<", to), orderBy("at", "desc"))
  );
  return snap.docs.map((d) => ({ ...(d.data() as StockMovement), id: d.id }));
};

/** All-time balance of each account */
export const cashBalances = (entries: CashEntry[]) => {
  const b: Record<CashAccount, number> = { nakit: 0, banka: 0 };
  for (const e of entries) {
    if (e.type === "gelir") b[e.account] += e.amount;
    else if (e.type === "gider") b[e.account] -= e.amount;
    else if (e.type === "transfer" && e.toAccount) {
      b[e.account] -= e.amount;
      b[e.toAccount] += e.amount;
    }
  }
  return { nakit: round(b.nakit), banka: round(b.banka), toplam: round(b.nakit + b.banka) };
};

/** Cash book lines of a website order's money ("Tahsil edildi" or card payment) */
export const findOrderIncome = async (orderId: string): Promise<CashEntry[]> => {
  if (!orderId) return [];
  const snap = await getDocs(query(collection(db, CASH), where("refId", "==", orderId)));
  return snap.docs.map((d) => ({ ...(d.data() as CashEntry), id: d.id })).filter((e) => e.source === "siparis");
};

/** One fixed id per order, so its money can never be booked twice */
const orderCashRef = (orderId: string) => doc(db, CASH, `siparis-${orderId}`);

/** Records the money of a website order once it is collected. Returns false if it was already in the book. */
export const collectOrder = async (
  order: { id?: string; totalAmount: number; customerInfo?: { fullName?: string } },
  account: CashAccount
) => {
  const id = order.id;
  if (!id) throw new Error("no-order");
  // Older lines have a random id
  if ((await findOrderIncome(id)).length) return false;
  return runTransaction(db, async (tx) => {
    const ref = orderCashRef(id);
    if ((await tx.get(ref)).exists()) return false;
    tx.set(
      ref,
      clean({
        type: "gelir",
        account,
        category: "Site siparişi",
        amount: round(Math.abs(order.totalAmount || 0)),
        note: `Sipariş ${id.slice(0, 6)}`,
        source: "siparis",
        refId: id,
        at: new Date().toISOString(),
        by: auth?.currentUser?.email || undefined,
      })
    );
    return true;
  });
};

/** A card order iyzico confirmed as paid: the order is marked paid and, once, its
 *  money goes into the cash book as bank income (like "Tahsil edildi"), both in one
 *  transaction: if either fails nothing is written and the next check tries again. Runs in the
 *  admin's browser after /api/payment/status said the payment went through. */
export const recordCardPayment = async (order: Order, info: { paymentId: string; paidPrice: number }) => {
  const id = order.id;
  if (!id || order.payment?.status === "paid") return;
  const at = new Date().toISOString();
  // Already collected by hand (older lines have a random id): only the order is marked
  const collected = (await findOrderIncome(id)).length > 0;
  await runTransaction(db, async (tx) => {
    const orderRef = doc(db, "orders", id);
    const cashRef = orderCashRef(id);
    const [orderSnap, cashSnap] = await Promise.all([tx.get(orderRef), tx.get(cashRef)]);
    if (!orderSnap.exists() || orderSnap.data().payment?.status === "paid") return;
    tx.set(
      orderRef,
      {
        payment: {
          status: "paid",
          provider: "iyzico",
          paymentId: info.paymentId,
          paidPrice: info.paidPrice || order.totalAmount,
          at,
        },
      },
      { merge: true }
    );
    if (collected || cashSnap.exists()) return;
    tx.set(
      cashRef,
      clean({
        type: "gelir",
        account: "banka",
        category: "Site siparişi",
        amount: round(info.paidPrice || order.totalAmount),
        note: `Kartla ödendi (iyzico) · Sipariş ${id.slice(0, 6)}`,
        source: "siparis",
        refId: id,
        at,
        by: auth?.currentUser?.email || undefined,
      })
    );
  });
};

/* ---------- suppliers (Tedarikçiler): ready models bought from other masters ---------- */

export const useSuppliers = () =>
  useCollection<Supplier[]>(
    (ok, fail) =>
      onSnapshot(
        collection(db, SUPPLIERS),
        (snap) =>
          ok(
            snap.docs
              .map((d) => ({ id: d.id, name: "", ...d.data() }) as Supplier)
              .sort((a, b) => a.name.localeCompare(b.name, "tr"))
          ),
        fail
      ),
    []
  );

export const useSupplierLedger = () =>
  useCollection<SupplierLedgerLine[]>(
    (ok, fail) =>
      onSnapshot(
        query(collection(db, SUPPLIER_LEDGER), orderBy("at", "desc"), limit(3000)),
        (snap) => ok(snap.docs.map((d) => ({ ...(d.data() as SupplierLedgerLine), id: d.id }))),
        fail
      ),
    []
  );

export const saveSupplier = async (s: Omit<Supplier, "id"> & { id?: string }) => {
  const ref = s.id ? doc(db, SUPPLIERS, s.id) : doc(collection(db, SUPPLIERS));
  const { id: _, ...fields } = s;
  await setDoc(ref, formFields(fields, !!s.id), { merge: true });
  return ref.id;
};

export const deleteSupplier = (id: string) => deleteDoc(doc(db, SUPPLIERS, id));

/** What we owe a supplier (TL) and how many pieces came from them */
export const supplierBalance = (ledger: SupplierLedgerLine[], supplierId: string) => {
  let owed = 0;
  let pieces = 0;
  for (const l of ledger)
    if (l.supplierId === supplierId) {
      owed += l.tl || 0;
      if (l.type === "alim") pieces += l.qty || 0;
    }
  return { owed: round(owed), pieces };
};

export const SUPPLIER_LEDGER_LABELS: Record<SupplierLedgerType, string> = {
  acilis: "Eski bakiye (açılış)",
  alim: "Mal geldi",
  odeme: "Ödeme yapıldı",
  iade: "İade / indirim",
  duzeltme: "Düzeltme",
};

/** A manual supplier account line; a payment from an account also writes the cash book */
export const addSupplierLine = async (
  supplier: Supplier,
  type: Exclude<SupplierLedgerType, "alim">,
  values: { tl: number; note?: string; payFrom?: CashAccount }
) => {
  const batch = writeBatch(db);
  const ref = doc(collection(db, SUPPLIER_LEDGER));
  const at = new Date().toISOString();
  const by = auth?.currentUser?.email || undefined;
  let cashId: string | undefined;
  if (type === "odeme" && values.payFrom && values.tl) {
    const cashRef = doc(collection(db, CASH));
    cashId = cashRef.id;
    batch.set(
      cashRef,
      clean({
        type: "gider",
        account: values.payFrom,
        category: "Hazır ürün alımı",
        amount: round(Math.abs(values.tl)),
        note: [supplier.name, values.note?.trim()].filter(Boolean).join(" · "),
        source: "tedarikci",
        refId: ref.id,
        at,
        by,
      })
    );
  }
  batch.set(
    ref,
    clean({
      supplierId: supplier.id,
      supplierName: supplier.name,
      type,
      tl: round(values.tl || 0),
      note: values.note?.trim(),
      cashId,
      at,
      by,
    })
  );
  await batch.commit();
};

export const deleteSupplierLine = async (line: SupplierLedgerLine) => {
  const batch = writeBatch(db);
  batch.delete(doc(db, SUPPLIER_LEDGER, line.id));
  if (line.cashId) batch.delete(doc(db, CASH, line.cashId));
  await batch.commit();
};
