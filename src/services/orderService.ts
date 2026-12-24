import { 
  collection, 
  addDoc, 
  doc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  query, 
  orderBy 
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Order } from "@/types";

const ORDERS_COLLECTION = "orders";

// The document's own id always wins over an "id" saved inside it, or updates would miss.
// Records that only carry stock amounts (stockService) are not orders. Anyone can write
// to this collection, so a record without the basic parts is filled in, not trusted.
const toOrders = (docs: { id: string; data: () => any }[]): Order[] =>
  docs
    .map((d) => ({ d, data: d.data() || {} }))
    .filter(({ data }) => data.kind !== "stok")
    .map(({ d, data }) => {
      const info = data.customerInfo && typeof data.customerInfo === "object" ? data.customerInfo : {};
      const text = (v: unknown) => (typeof v === "string" ? v : "");
      return {
        ...data,
        id: d.id,
        createdAt: text(data.createdAt),
        totalAmount: Number(data.totalAmount) || 0,
        customerInfo: {
          fullName: text(info.fullName),
          email: text(info.email),
          phone: text(info.phone),
          city: text(info.city),
          district: text(info.district),
          address: text(info.address),
          notes: text(info.notes),
        },
        items: (Array.isArray(data.items) ? data.items : [])
          .filter((i: unknown) => i && typeof i === "object")
          .map((i: any) => ({
            ...i,
            productId: text(i.productId),
            title: text(i.title),
            image: text(i.image),
            price: Number(i.price) || 0,
            quantity: Number(i.quantity) || 0,
          })),
      } as Order;
    });

// Fallback in-memory store for orders
let localOrdersStore: Order[] = [];

// Create a new order
export const createOrder = async (
  orderData: Omit<Order, "id" | "createdAt">
): Promise<string> => {
  const newOrderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
  const newOrder: Order = {
    id: newOrderId,
    ...orderData,
    status: orderData.status || "pending",
    createdAt: new Date().toISOString(),
  };

  // No silent fallback: an order that isn't in Firestore must not look placed
  const docRef = await addDoc(collection(db, ORDERS_COLLECTION), {
    ...newOrder,
    claimId: "",
  });
  newOrder.id = docRef.id;

  localOrdersStore = [newOrder, ...localOrdersStore];
  return newOrder.id!;
};

// Fetch all orders
export const getOrders = async (): Promise<Order[]> => {
  try {
    const q = query(collection(db, ORDERS_COLLECTION), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const fetched = toOrders(querySnapshot.docs);
      localOrdersStore = fetched;
      return fetched;
    }
  } catch (error) {
    console.warn("Firestore orders fetch fallback:", error);
  }

  return localOrdersStore;
};

// Real-time listener for orders
export const subscribeOrders = (onUpdate: (orders: Order[]) => void, onError?: (err: unknown) => void) => {
  try {
    const q = query(collection(db, ORDERS_COLLECTION), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snapshot) => {
        localOrdersStore = toOrders(snapshot.docs);
        onUpdate(localOrdersStore);
      },
      (error) => {
        console.warn("Firestore orders subscription error, using local dataset:", error);
        onError?.(error);
        onUpdate(localOrdersStore);
      }
    );
  } catch (error) {
    onUpdate(localOrdersStore);
    return () => {};
  }
};

// Fetch single order by ID
export const getOrderById = async (id: string): Promise<Order | null> => {
  try {
    const docRef = doc(db, ORDERS_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { ...docSnap.data(), id: docSnap.id } as Order;
    }
  } catch (error) {
    console.warn("Firestore getOrderById fallback:", error);
  }

  return localOrdersStore.find((o) => o.id === id) || null;
};
