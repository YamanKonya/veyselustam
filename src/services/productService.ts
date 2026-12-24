import {
  collection,
  addDoc,
  setDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  QuerySnapshot,
  deleteField,
  FieldValue,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { compressImage } from "@/lib/imageCompress";
import { nextCode } from "@/lib/productCode";
import { Product } from "@/types";
import { INITIAL_VEYSELUSTAM_PRODUCTS } from "@/data/initialProducts";
import { POLISHED_TEXTS } from "@/data/polishedTexts";
import { saveVideoBlob, getVideoBlobUrl } from "./videoStorage";
import { toHorasanWording } from "@/lib/horasanWording";
import { translationSourceKey, usesCatalogText } from "@/i18n/productTranslations";

const PRODUCTS_COLLECTION = "products";
const STORAGE_KEY = "vu_products_catalog_v4";

// Helper to strip undefined values so Firestore never throws unsupported field value errors
const sanitizeForFirestore = (obj: Record<string, any>): Record<string, any> => {
  const clean: Record<string, any> = {};
  Object.keys(obj).forEach((key) => {
    if (obj[key] !== undefined) {
      clean[key] = obj[key];
    }
  });
  // blob: URLs only live in the uploading browser and huge data URLs exceed the doc size limit
  if (typeof clean.videoUrl === "string" && (clean.videoUrl.startsWith("blob:") || clean.videoUrl.length > 500000)) {
    delete clean.videoUrl;
  }
  delete clean.id;
  return clean;
};

// ---- Firestore write error reporting ----
// Writes run in the background after the optimistic local update, so failures are
// pushed to listeners (the admin panel shows them as a toast) instead of being swallowed.
const writeErrorListeners: Array<(message: string) => void> = [];

export const subscribeProductWriteErrors = (cb: (message: string) => void) => {
  writeErrorListeners.push(cb);
  return () => {
    const idx = writeErrorListeners.indexOf(cb);
    if (idx > -1) writeErrorListeners.splice(idx, 1);
  };
};

export const describeFirestoreError = (err: unknown): string => {
  const code = (err as { code?: string })?.code || "";
  if (code === "permission-denied") {
    return "Yetki reddedildi: bu hesap Firestore'da yönetici (admins) olarak kayıtlı değil veya oturum kapanmış.";
  }
  if (code === "unavailable") {
    return "Firebase'e ulaşılamadı (internet bağlantısını kontrol edin).";
  }
  if (code === "resource-exhausted") {
    return "Firebase'in ücretsiz günlük sınırı doldu. Sınır her gün saat 11:00 civarında yenilenir; sonra tekrar deneyin.";
  }
  if (code === "invalid-argument") {
    return "Ürün verisi çok büyük (fotoğraf/video). Daha küçük dosya deneyin.";
  }
  return (err as { message?: string })?.message || String(err);
};

const reportWriteError = (action: string, err: unknown) => {
  console.error(`Firestore ${action} failed:`, err);
  const message = `Kaydedilemedi (${action}): ${describeFirestoreError(err)}`;
  writeErrorListeners.forEach((cb) => cb(message));
};

// Writes changed fields to products/{id}. If the doc does not exist yet (product only
// lives in initialProducts / localStorage) or is a partial doc without createdAt, the
// full product is written so it shows up for every visitor.
const writeProductDoc = async (
  id: string,
  fields: Record<string, unknown | FieldValue>
): Promise<void> => {
  const productRef = doc(db, PRODUCTS_COLLECTION, id);
  const snap = await getDoc(productRef);
  const existing = snap.exists() ? snap.data() : null;

  if (existing && existing.createdAt && existing.title) {
    await setDoc(productRef, fields, { merge: true });
    return;
  }

  const local =
    localProductsStore.find((p) => p.id === id) ||
    INITIAL_VEYSELUSTAM_PRODUCTS.find((p) => p.id === id);
  if (!local) {
    await setDoc(productRef, fields, { merge: true });
    return;
  }

  await setDoc(
    productRef,
    {
      ...sanitizeForFirestore(local),
      ...(existing || {}),
      ...fields,
      createdAt: local.createdAt || existing?.createdAt || new Date().toISOString(),
    },
    { merge: true }
  );
};

// Every change also records when it happened ("last edited" sort in the admin list)
const syncProductInBackground = (action: string, id: string, fields: Record<string, unknown | FieldValue>) => {
  const updatedAt = new Date().toISOString();
  localProductsStore = localProductsStore.map((p) => (p.id === id ? { ...p, updatedAt } : p));
  writeProductDoc(id, { ...fields, updatedAt }).catch((err) => reportWriteError(action, err));
};

// Helper to load catalog from localStorage (persists discounts & custom products)
/** The shop list this browser saved on its last visit, or null */
const storedCatalog = (): Product[] | null => {
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= INITIAL_VEYSELUSTAM_PRODUCTS.length) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Failed to load products from localStorage:", e);
    }
  }
  return null;
};

const loadProductsFromStorage = (): Product[] => storedCatalog() || [...INITIAL_VEYSELUSTAM_PRODUCTS];

/** Where a product list came from: "seed" = only the list built into the code (its
 *  showcase flags and hidden pieces may be out of date), "cache" = this browser's
 *  copy from the last visit, undefined = fresh from the server */
export type ProductListSource = "seed" | "cache" | undefined;
type ProductListener = (products: Product[], source?: ProductListSource) => void;

// Helper to save catalog to localStorage
const saveProductsToStorage = (products: Product[]) => {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    } catch (e) {
      console.warn("Failed to save products to localStorage:", e);
    }
  }
};

// Local in-memory store initialized with localStorage or scraped products dataset
let localProductsStore: Product[] = loadProductsFromStorage();

// Active subscribers list for instant local state sync
const subscribers: Array<(products: Product[]) => void> = [];

const notifySubscribers = () => {
  saveProductsToStorage(localProductsStore);
  subscribers.forEach((cb) => cb([...localProductsStore]));
};

// Photos uploaded in the admin panel. Firebase Storage is not available on this
// project's free plan, so each photo is shrunk in the browser (lib/imageCompress)
// and kept in its own Firestore document in "media": a 1600 px copy and a 720 px
// copy for cards. The site serves them from /api/media/<id> with a long cache.
// (Before this, photos were written into the product itself as text, which
// soon hit Firestore's 1 MB limit per product: "Ürün verisi çok büyük".)
const MEDIA_COLLECTION = "media";
export const MEDIA_PREFIX = "/api/media/";

const blobToBase64 = (blob: Blob): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const saveMedia = async (id: string, blob: Blob) =>
  setDoc(doc(db, MEDIA_COLLECTION, id), {
    data: await blobToBase64(blob),
    type: blob.type,
    size: blob.size,
    createdAt: new Date().toISOString(),
  });

export const uploadImageToStorage = async (file: File | Blob): Promise<string> => {
  const { full, small } = await compressImage(file as File);
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  try {
    await saveMedia(`${id}_s`, small);
    await saveMedia(id, full);
  } catch (err) {
    const code = (err as { code?: string })?.code;
    throw new Error(
      code === "permission-denied"
        ? "Fotoğraf kaydedilemedi: Firebase kurallarının güncel hâli (media bölümü) yayınlanmamış."
        : `Fotoğraf kaydedilemedi: ${describeFirestoreError(err)}`
    );
  }
  return `${MEDIA_PREFIX}${id}`;
};

// Videos stay in this browser only (IndexedDB); they are too large for Firestore.
export const uploadFileToStorage = async (file: File, _folderName: string = "products"): Promise<string> => {
  if (file.type && file.type.startsWith("video/")) {
    const videoKey = `vu_vid_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    return await saveVideoBlob(videoKey, file);
  }
  return uploadImageToStorage(file);
};

// All stored products for the upkeep tasks run when the admin panel opens. The panel
// already listens to this collection, and a second listener on it costs no extra reads
// (getDocs would read every product again for each task). Waits for the server's
// answer: acting on an empty cache could overwrite saved products.
const allProductDocs = (): Promise<QuerySnapshot> =>
  new Promise((resolve, reject) => {
    let done = false;
    let stop = () => {};
    const finish = (settle: () => void) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      setTimeout(() => stop(), 0);
      settle();
    };
    const timer = setTimeout(() => finish(() => reject(new Error("timeout"))), 20000);
    stop = onSnapshot(
      collection(db, PRODUCTS_COLLECTION),
      { includeMetadataChanges: true },
      (snapshot) => {
        if (!snapshot.metadata.fromCache) finish(() => resolve(snapshot));
      },
      (error) => finish(() => reject(error))
    );
  });

// Photos saved inside product documents by the old upload code ("data:" text):
// move them to "media" so product data stays small and the site loads faster.
export const migrateInlineImages = async (): Promise<number> => {
  const snapshot = await allProductDocs();
  let moved = 0;
  for (const d of snapshot.docs) {
    const images: string[] = Array.isArray(d.data().images) ? d.data().images : [];
    if (!images.some((u) => u.startsWith("data:image/"))) continue;
    const next: string[] = [];
    for (const url of images) {
      next.push(url.startsWith("data:image/") ? await uploadImageToStorage(await (await fetch(url)).blob()) : url);
    }
    await setDoc(d.ref, { images: next }, { merge: true });
    localProductsStore = localProductsStore.map((p) => (p.id === d.id ? { ...p, images: next } : p));
    moved++;
  }
  if (moved) notifySubscribers();
  return moved;
};

// Merge Firestore docs over the local catalog. Firestore is the source of truth for every
// product it holds (so admin edits reach all browsers); products not in Firestore yet
// (not seeded) fall back to the local / initial dataset.
// Videos shipped with the site (public/videos) for catalogue products; a video set
// in the admin panel takes precedence.
const SEED_VIDEOS = new Map(
  INITIAL_VEYSELUSTAM_PRODUCTS.filter((p) => p.id && p.videoUrl).map((p) => [p.id!, p.videoUrl!] as const)
);

// A catalogue product deleted in the admin leaves a small marker behind (deleteProduct),
// otherwise the copy built into the code would bring it back.
const isDeleted = (p: unknown) => (p as { deleted?: boolean })?.deleted === true;
const CATALOG = new Map(INITIAL_VEYSELUSTAM_PRODUCTS.filter((p) => p.id).map((p) => [p.id!, p] as const));

const mergeWithInitialProducts = (fetched: Product[]): Product[] => {
  const localVideos = new Map(loadProductsFromStorage().map((p) => [p.id, p.videoUrl] as const));
  const fetchedIds = new Set<string>();
  const merged: Product[] = [];
  for (const remote of fetched) {
    if (!remote.id) continue;
    fetchedIds.add(remote.id);
    if (isDeleted(remote)) continue;
    // Only what is stored counts (a field cleared in the admin must stay cleared). A record
    // without a title is partial, or a hidden piece in the visitors' list.
    const seed = CATALOG.get(remote.id);
    if (!remote.title && !seed) continue;
    const full = remote.title ? remote : { ...seed!, ...remote };
    merged.push({ ...full, videoUrl: remote.videoUrl || SEED_VIDEOS.get(remote.id) || localVideos.get(remote.id) });
  }
  merged.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

  // New catalogue products that the admin panel has not saved yet
  CATALOG.forEach((p, id) => {
    if (!fetchedIds.has(id)) merged.push(p);
  });
  return merged;
};

// Fetch all products with instant fallback
export const getProducts = async (): Promise<Product[]> => {
  localProductsStore = loadProductsFromStorage();
  try {
    const querySnapshot = await getDocs(collection(db, PRODUCTS_COLLECTION));

    if (!querySnapshot.empty) {
      const fetched = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];
      localProductsStore = mergeWithInitialProducts(fetched);
      notifySubscribers();
      return localProductsStore;
    }
  } catch (error) {
    console.warn("Firestore fetch failed, using local products dataset:", error);
  }

  return localProductsStore;
};

// Synchronous lookup in the local dataset, for rendering before Firestore answers
export const getLocalProductById = (id: string): Product | null => {
  localProductsStore = loadProductsFromStorage();
  return localProductsStore.find((p) => p.id === id) || null;
};

// Fetch a single product by ID
export const getProductById = async (id: string): Promise<Product | null> => {
  localProductsStore = loadProductsFromStorage();
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      if (isDeleted(data)) return null;
      return { ...(data.title ? {} : CATALOG.get(id) || {}), ...data, id: docSnap.id } as Product;
    }
  } catch (error) {
    console.warn("Firestore getDoc failed, searching local store:", error);
  }

  return localProductsStore.find((p) => p.id === id) || null;
};

// The admin's live product listener. It stays open for as long as the tab does: every
// new listener reads all products again (200+ reads of the daily free quota), so moving
// between admin pages must not close and reopen it. Only changes are billed after that.
let liveListener: (() => void) | null = null;
let hasLiveData = false;

const startLiveListener = () => {
  if (liveListener) return;
  try {
    liveListener = onSnapshot(
      collection(db, PRODUCTS_COLLECTION),
      (snapshot) => {
        if (!snapshot.empty) {
          const fetched = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Product[];
          localProductsStore = mergeWithInitialProducts(fetched);
          hasLiveData = true;
          notifySubscribers();
        }
      },
      (error) => {
        // Firestore closes a failed listener: the next subscriber opens a new one
        liveListener = null;
        hasLiveData = false;
        console.warn("Firestore subscription network fallback:", error);
      }
    );
  } catch (error) {
    console.warn("Firebase snapshot listener setup skipped:", error);
  }
};

// Real-time listener that guarantees INSTANT initial data delivery from localStorage
export const subscribeProducts = (onUpdate: ProductListener) => {
  if (hasLiveData) {
    onUpdate([...localProductsStore]);
  } else {
    const cached = storedCatalog();
    localProductsStore = cached || [...INITIAL_VEYSELUSTAM_PRODUCTS];
    onUpdate([...localProductsStore], cached ? "cache" : "seed");
  }
  subscribers.push(onUpdate);
  startLiveListener();

  return () => {
    const idx = subscribers.indexOf(onUpdate);
    if (idx > -1) subscribers.splice(idx, 1);
  };
};

// Shop visitors: the list comes from /api/products (cached on Vercel's CDN), so a visit
// doesn't cost one Firestore read per product. Admins use subscribeProducts (live).
// One request is shared for a minute: the home page can mount several times in a row
let shopRequest: { at: number; products: Promise<Product[]> } | null = null;

const fetchShopProducts = (): Promise<Product[]> => {
  if (!shopRequest || Date.now() - shopRequest.at > 60_000) {
    const products = fetch("/api/products").then(async (res) => {
      if (!res.ok) throw new Error(String(res.status));
      return ((await res.json()) as { products: Product[] }).products;
    });
    shopRequest = { at: Date.now(), products };
    products.catch(() => (shopRequest = null));
  }
  return shopRequest.products;
};

export const subscribeShopProducts = (onUpdate: ProductListener) => {
  const cached = storedCatalog();
  localProductsStore = cached || [...INITIAL_VEYSELUSTAM_PRODUCTS];
  onUpdate([...localProductsStore], cached ? "cache" : "seed");
  subscribers.push(onUpdate);

  fetchShopProducts()
    .then((products) => {
      if (!products.length) return;
      localProductsStore = mergeWithInitialProducts(products);
      notifySubscribers();
    })
    .catch((error) => {
      console.warn("Cached product list unavailable, reading Firestore:", error);
      getProducts();
    });

  return () => {
    const idx = subscribers.indexOf(onUpdate);
    if (idx > -1) subscribers.splice(idx, 1);
  };
};

// Add a new product manually
export const createProduct = async (
  productData: Omit<Product, "id">,
  imageFiles: File[] = [],
  uploadsFirst = false // a new photo was picked as the main image
): Promise<string> => {
  const uploaded: string[] = [];
  for (const file of imageFiles) {
    uploaded.push(await uploadImageToStorage(file));
  }
  const existing = productData.images || [];
  const uploadedImageUrls = uploadsFirst ? [...uploaded, ...existing] : [...existing, ...uploaded];

  const newId = `vu-prod-${Date.now()}`;
  const newProduct: Product = {
    id: newId,
    ...productData,
    code: nextCode(localProductsStore),
    images: uploadedImageUrls.length > 0 ? uploadedImageUrls : ["https://cdn.myikas.com/images/12b70023-d1d5-479c-951a-7f0a014982a9/3b66ab45-af5a-4152-8a16-a2e22d478adf/720/img-20240207-121651.webp"],
    createdAt: new Date().toISOString(),
  };

  // INSTANT LOCAL UPDATE (0ms)
  localProductsStore = [newProduct, ...localProductsStore];
  notifySubscribers();

  // Background non-blocking sync to Firestore
  setDoc(doc(db, PRODUCTS_COLLECTION, newId), sanitizeForFirestore(newProduct), { merge: true }).catch(
    (err) => reportWriteError("yeni ürün", err)
  );

  return newProduct.id!;
};

// Update an existing product
export const updateProduct = async (
  id: string,
  productData: Partial<Product>,
  newImageFiles: File[] = [],
  uploadsFirst = false // a new photo was picked as the main image
): Promise<void> => {
  const uploaded: string[] = [];
  for (const file of newImageFiles) {
    uploaded.push(await uploadImageToStorage(file));
  }
  const existing = productData.images || [];
  const uploadedImageUrls = uploadsFirst ? [...uploaded, ...existing] : [...existing, ...uploaded];

  const updatedFields = {
    ...productData,
    images: uploadedImageUrls,
    updatedAt: new Date().toISOString(),
  };

  // INSTANT LOCAL UPDATE (0ms)
  localProductsStore = localProductsStore.map((p) =>
    p.id === id ? { ...p, ...updatedFields } : p
  );
  notifySubscribers();

  // Clearing a field in the form must remove it from Firestore, not keep the old value
  const firestoreFields: Record<string, unknown | FieldValue> = sanitizeForFirestore(updatedFields);
  (["originalPrice", "discountPercent", "videoUrl", "memberPrice", "menus", "submenus", "customText", "needsPolish", "brief"] as const).forEach((key) => {
    if (key in productData && productData[key] === undefined) firestoreFields[key] = deleteField();
  });

  // Background non-blocking sync to Firestore
  syncProductInBackground("ürün güncelleme", id, firestoreFields);
};

// Delete a product
export const deleteProduct = async (id: string): Promise<void> => {
  const before = localProductsStore.find((p) => p.id === id);
  localProductsStore = localProductsStore.filter((p) => p.id !== id);
  notifySubscribers();

  const ref = doc(db, PRODUCTS_COLLECTION, id);
  const seed = CATALOG.get(id);
  // Pieces built into the code leave a marker, so they don't come back on the next visit
  const write = seed
    ? setDoc(ref, { title: seed.title, isActive: false, deleted: true, stock: 0, createdAt: seed.createdAt || new Date().toISOString() })
    : deleteDoc(ref);
  try {
    await write;
  } catch (err) {
    if (before) {
      localProductsStore = [before, ...localProductsStore];
      notifySubscribers();
    }
    reportWriteError("ürün silme", err);
    throw err;
  }
};

// Bulk apply percentage discount to selected products or category
export const applyBulkDiscount = async (
  percent: number,
  targetCategory?: string,
  selectedProductIds?: string[]
): Promise<number> => {
  if (percent <= 0 || percent >= 100) return 0;

  let count = 0;
  const changed: Product[] = [];
  localProductsStore = localProductsStore.map((product) => {
    const matchesCategory = !targetCategory || targetCategory === "Hepsi" || product.category === targetCategory;
    const matchesSelection = !selectedProductIds || selectedProductIds.length === 0 || (product.id && selectedProductIds.includes(product.id));

    if (matchesCategory && matchesSelection) {
      count++;
      const basePrice = product.originalPrice || product.price;
      const discountedPrice = Math.round(basePrice * (1 - percent / 100));

      const updated = {
        ...product,
        originalPrice: basePrice,
        price: discountedPrice,
        discountPercent: percent,
        isCampaign: true,
      };
      changed.push(updated);
      return updated;
    }
    return product;
  });

  notifySubscribers();
  await Promise.all(
    changed.map((p) =>
      writeProductDoc(p.id!, {
        originalPrice: p.originalPrice,
        price: p.price,
        discountPercent: p.discountPercent,
        isCampaign: true,
      })
    )
  );
  return count;
};

// Clear discount / reset prices for selected products or category
export const clearBulkDiscount = async (
  targetCategory?: string,
  selectedProductIds?: string[]
): Promise<number> => {
  let count = 0;
  const changed: Product[] = [];
  localProductsStore = localProductsStore.map((product) => {
    const matchesCategory = !targetCategory || targetCategory === "Hepsi" || product.category === targetCategory;
    const matchesSelection = !selectedProductIds || selectedProductIds.length === 0 || (product.id && selectedProductIds.includes(product.id));

    if (matchesCategory && matchesSelection && product.originalPrice) {
      count++;
      changed.push(product);
      return {
        ...product,
        price: product.originalPrice,
        originalPrice: undefined,
        discountPercent: undefined,
        isCampaign: false,
      };
    }
    return product;
  });

  notifySubscribers();
  await Promise.all(
    changed.map((p) =>
      writeProductDoc(p.id!, {
        price: p.originalPrice,
        originalPrice: deleteField(),
        discountPercent: deleteField(),
        isCampaign: false,
      })
    )
  );
  return count;
};

// Toggle Featured (Vitrin Ürünü)
export const toggleFeaturedProduct = async (id: string): Promise<boolean> => {
  let newStatus = false;
  // putting a piece in the showcase stamps the time, so it comes first there
  const featuredAt = new Date().toISOString();
  localProductsStore = localProductsStore.map((p) => {
    if (p.id === id) {
      newStatus = !p.isFeatured;
      return newStatus ? { ...p, isFeatured: true, featuredAt } : { ...p, isFeatured: false };
    }
    return p;
  });
  notifySubscribers();

  syncProductInBackground("vitrin", id, newStatus ? { isFeatured: true, featuredAt } : { isFeatured: false });
  return newStatus;
};

// Header menus and stone subcategories of one piece. Only the keys passed change;
// null hands that list back to automatic placement.
export const setProductPlacement = (id: string, change: { menus?: string[] | null; submenus?: string[] | null }) => {
  const local: Partial<Product> = {};
  const remote: Record<string, unknown | FieldValue> = {};
  (["menus", "submenus"] as const).forEach((key) => {
    if (!(key in change)) return;
    const value = change[key];
    local[key] = value ?? undefined;
    remote[key] = value ?? deleteField();
  });
  localProductsStore = localProductsStore.map((p) => (p.id === id ? { ...p, ...local } : p));
  notifySubscribers();
  syncProductInBackground("menü", id, remote);
};

// Atölye: link a piece to a ring case (null unlinks) or set its own stone count.
// Only the keys passed change.
export const setProductWorkshopFields = (id: string, change: { stockGroup?: string | null; stock?: number }) => {
  const local: Partial<Product> = {};
  const remote: Record<string, unknown | FieldValue> = {};
  if ("stockGroup" in change) {
    local.stockGroup = change.stockGroup ?? undefined;
    remote.stockGroup = change.stockGroup ?? deleteField();
  }
  if (typeof change.stock === "number") {
    local.stock = Math.max(0, Math.floor(change.stock));
    remote.stock = local.stock;
  }
  localProductsStore = localProductsStore.map((p) => (p.id === id ? { ...p, ...local } : p));
  notifySubscribers();
  syncProductInBackground("atölye", id, remote);
};

// Toggle Active / Passive (Aktif / Pasif)
export const toggleActiveProduct = async (id: string): Promise<boolean> => {
  let newStatus = false;
  localProductsStore = localProductsStore.map((p) => {
    if (p.id === id) {
      const current = p.isActive !== false; // varsayılan true
      newStatus = !current;
      return { ...p, isActive: newStatus };
    }
    return p;
  });
  notifySubscribers();

  syncProductInBackground("aktif/pasif", id, { isActive: newStatus });
  return newStatus;
};

// Seed every catalog product into Firestore products/{id} if it is missing (or only a
// partial doc without createdAt). Uses this browser's local copy so earlier local edits
// are kept; existing complete docs are never overwritten.
/**
 * Catalogue products whose image set was renewed in the code (higher
 * `imagesVersion`) get the new image list in Firestore. Runs when the admin opens
 * the panel; an image list edited by hand is only replaced when the catalogue
 * version is raised again. Returns how many products were updated.
 */
export const syncCatalogImages = async (): Promise<number> => {
  let updated = 0;
  const saved = new Map((await allProductDocs()).docs.map((d) => [d.id, d.data()] as const));
  for (const seed of INITIAL_VEYSELUSTAM_PRODUCTS) {
    if (!seed.id || !seed.imagesVersion) continue;
    const ref = doc(db, PRODUCTS_COLLECTION, seed.id);
    const data = saved.get(seed.id);
    if (!data || (data.imagesVersion || 0) >= seed.imagesVersion) continue;
    await setDoc(ref, { images: seed.images, imagesVersion: seed.imagesVersion }, { merge: true });
    localProductsStore = localProductsStore.map((p) =>
      p.id === seed.id ? { ...p, images: seed.images, imagesVersion: seed.imagesVersion } : p
    );
    updated++;
  }
  if (updated) notifySubscribers();
  return updated;
};

/**
 * Products saved from the template with "Claude düzenlesin" get the text Claude
 * polished (src/data/polishedTexts.ts) when the admin opens the panel: Turkish and
 * the five translations, marked current. A waiting product stays hidden: the owner
 * reads the text and turns it on.
 * Returns how many products were updated.
 */
export const syncPolishedTexts = async (): Promise<number> => {
  let updated = 0;
  const saved = new Map((await allProductDocs()).docs.map((d) => [d.id, d.data()] as const));
  for (const [id, text] of Object.entries(POLISHED_TEXTS)) {
    const ref = doc(db, PRODUCTS_COLLECTION, id);
    const data = saved.get(id);
    if (!data || (data.textVersion || 0) >= text.version) continue;
    const fields: Record<string, unknown> = {
      title: text.title.tr,
      description: text.description.tr,
      i18nSource: translationSourceKey(text.title.tr, text.description.tr),
      customText: true,
      textVersion: text.version,
    };
    (["en", "es", "de", "ar", "ru"] as const).forEach((l) => {
      fields[`title_${l}`] = text.title[l];
      fields[`description_${l}`] = text.description[l];
    });
    await setDoc(ref, { ...fields, needsPolish: deleteField() }, { merge: true });
    localProductsStore = localProductsStore.map((p) =>
      p.id === id ? ({ ...p, ...fields, needsPolish: undefined } as Product) : p
    );
    updated++;
  }
  if (updated) notifySubscribers();
  return updated;
};

/**
 * Products from the old Etsy shop (src/data/etsyImport.ts) are saved once, hidden, when
 * the admin opens the panel. A marker in settings/etsyImport keeps a product the owner
 * deleted from coming back. The list is loaded on demand so visitors never download it.
 * Returns how many products were created.
 */
export const importEtsyProducts = async (): Promise<number> => {
  const { ETSY_PRODUCTS, ETSY_IMPORT_VERSION } = await import("@/data/etsyImport");
  const marker = doc(db, "settings", "etsyImport");
  const done = await getDoc(marker);
  if ((done.data()?.version || 0) >= ETSY_IMPORT_VERSION) return 0;
  const saved = new Set((await allProductDocs()).docs.map((d) => d.id));
  const created: Product[] = [];
  for (const product of ETSY_PRODUCTS) {
    if (!product.id || saved.has(product.id)) continue;
    await setDoc(doc(db, PRODUCTS_COLLECTION, product.id), sanitizeForFirestore(product));
    created.push(product);
  }
  await setDoc(marker, { version: ETSY_IMPORT_VERSION, at: new Date().toISOString() });
  if (created.length) {
    const known = new Set(localProductsStore.map((p) => p.id));
    localProductsStore = [...localProductsStore, ...created.filter((p) => !known.has(p.id))];
    notifySubscribers();
  }
  return created.length;
};

// Saved products still worded "Horasan ve Yemen" / "Yemen akik": rewrite them as
// Khorasan agate in every language. Translations made from the old Turkish text
// were rewritten too, so they stay marked as current.
const WORDED_FIELDS = ["title", "description", "category", "title_en", "title_es", "title_de", "title_ar",
  "description_en", "description_es", "description_de", "description_ar"] as const;

export const migrateAgateWording = async (): Promise<number> => {
  const snapshot = await allProductDocs();
  let updated = 0;
  for (const d of snapshot.docs) {
    const data = d.data() as Partial<Product>;
    const fields: Record<string, unknown> = {};
    WORDED_FIELDS.forEach((key) => {
      const value = data[key];
      if (typeof value === "string" && toHorasanWording(value) !== value) fields[key] = toHorasanWording(value);
    });
    if (!Object.keys(fields).length) continue;
    if (data.i18nSource && data.i18nSource === translationSourceKey(data.title || "", data.description || "")) {
      fields.i18nSource = translationSourceKey(
        (fields.title as string) ?? data.title ?? "",
        (fields.description as string) ?? data.description ?? ""
      );
    }
    await setDoc(d.ref, fields, { merge: true });
    localProductsStore = localProductsStore.map((p) => (p.id === d.id ? { ...p, ...fields } : p));
    updated++;
  }
  if (updated) notifySubscribers();
  return updated;
};

// Pieces translated before Russian was added get their Russian text once (run from the
// admin panel). Catalogue pieces are skipped: their Russian text is in the catalogue.
export const fillMissingRussian = async (): Promise<number> => {
  const snapshot = await allProductDocs();
  let updated = 0;
  for (const d of snapshot.docs) {
    const data = { id: d.id, ...d.data() } as Product;
    const fresh = data.i18nSource && data.i18nSource === translationSourceKey(data.title || "", data.description || "");
    if (!fresh || data.title_ru || usesCatalogText(data)) continue;
    const res = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${await auth.currentUser?.getIdToken()}` },
      body: JSON.stringify({ texts: [data.title || "", data.description || ""], targets: ["ru"] }),
    });
    if (!res.ok) break; // translation service busy: try again next time the panel opens
    const [title_ru, description_ru] = (await res.json()).translations.ru as string[];
    const fields = sanitizeForFirestore({ title_ru: title_ru || undefined, description_ru: description_ru || undefined });
    await setDoc(d.ref, fields, { merge: true });
    localProductsStore = localProductsStore.map((p) => (p.id === d.id ? { ...p, ...fields } : p));
    updated++;
  }
  if (updated) notifySubscribers();
  return updated;
};

// Gives a product code to every saved product that has none yet, oldest first.
export const assignProductCodes = async (): Promise<number> => {
  const snapshot = await allProductDocs();
  const all = snapshot.docs.filter((d) => !isDeleted(d.data())).map((d) => ({ ref: d.ref, id: d.id, code: d.data().code as number | undefined, createdAt: String(d.data().createdAt || "") }));
  const missing = all.filter((p) => !p.code).sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
  let code = nextCode(all);
  for (const p of missing) {
    await setDoc(p.ref, { code }, { merge: true });
    const given = code++;
    localProductsStore = localProductsStore.map((x) => (x.id === p.id ? { ...x, code: given } : x));
  }
  if (missing.length) notifySubscribers();
  return missing.length;
};

export const seedProductsToFirestore = async (): Promise<{ created: number; skipped: number; products: Product[] }> => {
  const saved = new Map((await allProductDocs()).docs.map((d) => [d.id, d.data()] as const));
  const products: Product[] = [];
  for (const product of Array.from(CATALOG.values())) {
    const existing = saved.get(product.id!);
    if (existing && (isDeleted(existing) || (existing.createdAt && existing.title))) continue;
    await setDoc(
      doc(db, PRODUCTS_COLLECTION, product.id!),
      {
        ...sanitizeForFirestore(product),
        ...(existing || {}),
        createdAt: product.createdAt || new Date().toISOString(),
      },
      { merge: true }
    );
    products.push(product);
  }
  return { created: products.length, skipped: CATALOG.size - products.length, products };
};
