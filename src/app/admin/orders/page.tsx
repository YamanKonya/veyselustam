"use client";

import React, { useState, useEffect, useRef } from "react";
import { Order, OrderStatus } from "@/types";
import { subscribeOrders } from "@/services/orderService";
import { OutOfStockError, setOrderStatus, useStockGroups } from "@/services/stockService";
import { cancelOpenJobsForOrder, createJobsFromOrder, findOrderIncome, recordCardPayment, useJobs, useWorkshopCases } from "@/services/workshopService";
import { matchesSearch } from "@/lib/search";
import { cardPaymentStatus } from "@/lib/cardPayment";
import { describeFirestoreError, subscribeProducts } from "@/services/productService";
import { Product } from "@/types";
import { 
  ShoppingBag, 
  Clock, 
  CheckCircle, 
  Truck, 
  XCircle, 
  Search, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  Loader2,
  Eye,
  ChevronDown,
  Hammer,
  X
} from "lucide-react";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("Hepsi");
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);

  // "Atölyeye iş ekle": the order becomes jobs in Atölye → İşler
  const jobs = useJobs();
  const workshopCases = useWorkshopCases();
  const { groups } = useStockGroups();
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => subscribeProducts(setProducts), []);
  const [addingJobs, setAddingJobs] = useState<string | null>(null);
  const [jobNotice, setJobNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const jobCount = (orderId?: string) => (orderId ? jobs.data.filter((j) => j.orderId === orderId).length : 0);

  const addJobs = async (order: Order) => {
    if (!order.id) return;
    setAddingJobs(order.id);
    setJobNotice(null);
    try {
      const cases = Object.fromEntries(workshopCases.data.map((c) => [c.id, c]));
      const made = await createJobsFromOrder(order, { products, groups, cases });
      setJobNotice(
        made
          ? { text: `${order.customerInfo.fullName} siparişi Atölye → İşler sekmesine ${made} iş olarak eklendi.` }
          : { text: "Bu siparişin işleri zaten Atölye'de var." }
      );
    } catch (err) {
      console.error(err);
      const denied = String((err as { code?: string })?.code || "").includes("permission");
      setJobNotice({
        text: denied
          ? "İş eklenemedi: Firebase kuralları yayınlanmamış (İşler için gerekli)."
          : "İş eklenemedi, tekrar deneyin.",
        error: true,
      });
    } finally {
      setAddingJobs(null);
    }
  };

  const jobButton = (order: Order) => {
    const count = jobCount(order.id);
    if (order.status === "cancelled") return null;
    return count ? (
      <a
        href="/admin/atolye"
        className="px-3 py-1.5 bg-emerald-950 border border-emerald-800 text-emerald-300 rounded-xl text-xs font-medium inline-flex items-center gap-1.5"
      >
        <Hammer className="w-3.5 h-3.5" /> İşlerde ({count})
      </a>
    ) : (
      <button
        type="button"
        disabled={addingJobs === order.id || !jobs.loaded}
        onClick={() => addJobs(order)}
        className="px-3 py-1.5 bg-brass-600 hover:bg-brass-500 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition disabled:opacity-60"
      >
        {addingJobs === order.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Hammer className="w-3.5 h-3.5" />}
        Atölyeye iş ekle
      </button>
    );
  };

  // Card orders not yet marked paid: ask iyzico (through our server) once per visit;
  // a paid one is marked "Ödendi" and its money goes into the cash book (bank).
  const payChecked = useRef(new Set<string>());
  const [payState, setPayState] = useState<Record<string, "checking" | "unpaid" | "error" | "refund">>({});
  useEffect(() => {
    const since = Date.now() - 14 * 86400000;
    const todo = orders.filter(
      (o) =>
        o.id &&
        o.paymentMethod === "kart" &&
        o.payment?.status !== "paid" &&
        new Date(o.createdAt).getTime() > since &&
        !payChecked.current.has(o.id)
    );
    if (!todo.length) return;
    todo.forEach((o) => payChecked.current.add(o.id!));
    (async () => {
      for (const o of todo) {
        setPayState((s) => ({ ...s, [o.id!]: "checking" }));
        const r = await cardPaymentStatus(o.id!);
        if (r?.paid && o.status === "cancelled") {
          setPayState((s) => ({ ...s, [o.id!]: "refund" })); // money taken, order cancelled
        } else if (r?.paid) {
          try {
            await recordCardPayment(o, { paymentId: r.paymentId || "", paidPrice: r.paidPrice || o.totalAmount });
            setPayState((s) => {
              const n = { ...s };
              delete n[o.id!];
              return n;
            });
          } catch (err) {
            console.error(err);
            setPayState((s) => ({ ...s, [o.id!]: "error" }));
          }
        } else {
          setPayState((s) => ({ ...s, [o.id!]: r ? "unpaid" : "error" }));
        }
      }
    })();
  }, [orders]);

  const payBadge = (order: Order) => {
    if (order.paymentMethod !== "kart") {
      return <span className="block text-[10px] font-medium text-panel-500 mt-0.5">Kapıda / havale</span>;
    }
    if (order.payment?.status === "paid") {
      return <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-950 border border-emerald-800 text-emerald-300">Kartla ödendi</span>;
    }
    const st = order.id ? payState[order.id] : undefined;
    if (st === "refund") {
      return <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-950 border border-red-800 text-red-300">İptal ama kart ödemesi alınmış: iade edin</span>;
    }
    if (order.status === "cancelled" && !st) return null;
    const label = st === "checking" ? "Kart: kontrol ediliyor" : st === "error" ? "Kart: kontrol edilemedi" : "Kart: ödenmedi";
    return <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-950 border border-amber-800 text-amber-300">{label}</span>;
  };

  useEffect(() => {
    const unsubscribe = subscribeOrders(
      (data) => {
        setOrders(data);
        setLoading(false);
      },
      () => setLoadFailed(true)
    );

    return () => unsubscribe();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.status === newStatus) return;
    const name = order.customerInfo.fullName;
    if (newStatus === "cancelled" && !confirm(`${name} siparişi iptal edilsin mi? Yüzükler stoğa geri eklenir.`)) return;
    if (order.status === "cancelled" && !confirm(`${name} siparişi yeniden açılsın mı? Yüzükler stoktan tekrar düşülür.`)) return;
    setSavingId(orderId);
    setJobNotice(null);
    try {
      await setOrderStatus(orderId, newStatus);
      if (newStatus === "cancelled") {
        const notes: string[] = ["Sipariş iptal edildi, yüzükler stoğa geri eklendi."];
        const closed = await cancelOpenJobsForOrder(orderId).catch(() => -1);
        if (closed > 0) notes.push(`Atölye'deki ${closed} iş de kaldırıldı.`);
        if (closed < 0) notes.push("Atölye'deki işleri kaldırılamadı, İşler sekmesinden kontrol edin.");
        const income = await findOrderIncome(orderId).catch(() => []);
        if (order.payment?.status === "paid") notes.push("Kartla ödenmişti: iadeyi iyzico panelinden yapın.");
        if (income.length) notes.push("Parası Para defterinde duruyor: iade ettiyseniz gider olarak girin.");
        setJobNotice({ text: notes.join(" "), error: closed < 0 });
      }
    } catch (error) {
      console.error("Error updating order status:", error);
      setJobNotice({
        text:
          error instanceof OutOfStockError
            ? "Sipariş yeniden açılamadı: üründen stokta yeterince kalmamış. Önce stoğu düzeltin."
            : `Durum kaydedilemedi, sipariş eski hâlinde kaldı. ${describeFirestoreError(error)}`,
        error: true,
      });
    } finally {
      setSavingId(null);
    }
  };

  // The prices in an order come from the customer's browser: show the ones that are
  // below what the site asks today
  const priceDifferences = (order: Order) =>
    order.items.flatMap((item) => {
      const p = products.find((x) => x.id === item.productId);
      if (!p) return products.length ? [`${item.title}: bu ürün sitede bulunamadı.`] : [];
      const lowest = Math.min(p.price, p.memberPrice || Infinity);
      return item.price < lowest
        ? [`${item.title}: siparişte ${item.price.toLocaleString("tr-TR")} TL, sitede ${lowest.toLocaleString("tr-TR")} TL.`]
        : [];
    });

  const statusOptions: { value: OrderStatus; label: string; style: string }[] = [
    { value: "pending", label: "Bekliyor", style: "bg-brass-500/10 text-brass-400 border-brass-500/20" },
    { value: "processing", label: "Hazırlanıyor", style: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
    { value: "shipped", label: "Kargolandı", style: "bg-purple-500/10 text-purple-400 border-purple-500/20" },
    { value: "delivered", label: "Teslim Edildi", style: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    { value: "cancelled", label: "İptal Edildi", style: "bg-red-500/10 text-red-400 border-red-500/20" },
  ];

  const filteredOrders = orders.filter((order) => {
    const digits = searchTerm.replace(/\D/g, "").replace(/^(0090|90|0)(?=5)/, "");
    const found =
      matchesSearch([order.customerInfo.fullName, order.customerInfo.city, order.id, ...order.items.map((i) => i.title)], searchTerm) ||
      (digits.length >= 4 && order.customerInfo.phone.replace(/\D/g, "").includes(digits));

    const matchesStatus =
      selectedStatusFilter === "Hepsi" || order.status === selectedStatusFilter;

    return found && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 text-panel-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-panel-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Sipariş Yönetimi</h1>
          <p className="text-panel-400 text-sm mt-1">
            Müşteriler tarafından verilen siparişleri görüntüleyin, statülerini güncelleyin ve adres bilgilerini inceleyin.
          </p>
        </div>
      </div>

      {jobNotice && (
        <div
          role="status"
          className={`p-3 rounded-xl text-sm border flex items-center justify-between gap-3 ${
            jobNotice.error ? "bg-red-950 border-red-800 text-red-300" : "bg-emerald-950 border-emerald-800 text-emerald-300"
          }`}
        >
          <span>{jobNotice.text}</span>
          <button type="button" onClick={() => setJobNotice(null)} aria-label="Kapat" className="p-1 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-panel-900 border border-panel-800 p-4 rounded-2xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-panel-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Müşteri adı, telefon veya sipariş no ara..."
            className="w-full pl-9 pr-4 py-2 bg-panel-950 border border-panel-800 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-brass-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-panel-400 font-medium">Statü Filtresi:</span>
          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="px-3 py-2 bg-panel-950 border border-panel-800 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-brass-500"
          >
            <option value="Hepsi">Hepsi</option>
            <option value="pending">Bekliyor</option>
            <option value="processing">Hazırlanıyor</option>
            <option value="shipped">Kargolandı</option>
            <option value="delivered">Teslim Edildi</option>
            <option value="cancelled">İptal Edildi</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-panel-900 border border-panel-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="py-16 text-center text-panel-400 flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-brass-500" />
            <p className="text-sm font-medium">Siparişler Yükleniyor...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center text-panel-400 flex flex-col items-center gap-2">
            <ShoppingBag className="w-10 h-10 text-panel-600 mb-1" />
            <p className="text-base font-semibold text-panel-300">
              {loadFailed ? "Siparişler okunamadı" : orders.length ? "Aramaya uyan sipariş yok" : "Sipariş Bulunmuyor"}
            </p>
            <p className="text-xs text-panel-500">
              {loadFailed
                ? "Sipariş olmadığı anlamına gelmez. Yönetici girişini ve interneti kontrol edip sayfayı yenileyin."
                : orders.length
                ? "Arama yazısını veya statü filtresini değiştirin."
                : "Müşterileriniz sipariş oluşturduğunda burada listelenecektir."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-panel-300">
              <thead className="bg-panel-950/60 border-b border-panel-800 text-xs font-semibold text-panel-400 uppercase tracking-wider">
                <tr>
                  <th className="py-4 px-6">Sipariş ID & Tarih</th>
                  <th className="py-4 px-6">Müşteri Bilgisi</th>
                  <th className="py-4 px-6">Ürün Sayısı</th>
                  <th className="py-4 px-6">Tutar</th>
                  <th className="py-4 px-6">Durum (Statü)</th>
                  <th className="py-4 px-6 text-right">İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-panel-800">
                {filteredOrders.map((order) => {
                  const currentStatusConfig = statusOptions.find((s) => s.value === order.status) || statusOptions[0];
                  return (
                    <tr key={order.id} className="hover:bg-panel-800/40 transition">
                      <td className="py-4 px-6">
                        <span className="font-mono text-xs text-brass-400 font-bold block">{order.id}</span>
                        <span className="text-[11px] text-panel-500">
                          {new Date(order.createdAt).toLocaleString("tr-TR")}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        <p className="font-semibold text-panel-100 text-sm">{order.customerInfo.fullName}</p>
                        <p className="text-xs text-panel-400">{order.customerInfo.phone}</p>
                      </td>

                      <td className="py-4 px-6 font-medium text-panel-200">
                        {order.items.reduce((acc, item) => acc + item.quantity, 0)} Ürün
                      </td>

                      <td className="py-4 px-6 font-extrabold text-emerald-400">
                        ₺{order.totalAmount.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}
                        {payBadge(order)}
                      </td>

                      <td className="py-4 px-6">
                        <select
                          value={order.status}
                          disabled={savingId === order.id}
                          aria-label="Sipariş durumu"
                          onChange={(e) => order.id && handleStatusChange(order.id, e.target.value as OrderStatus)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border focus:outline-none bg-panel-950 cursor-pointer ${currentStatusConfig.style}`}
                        >
                          {statusOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-2">
                        {jobButton(order)}
                        <button
                          onClick={() => setSelectedOrderDetails(order)}
                          className="px-3 py-1.5 bg-panel-800 hover:bg-panel-700 text-panel-200 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 transition"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detay
                        </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-panel-900 border border-panel-800 rounded-2xl shadow-2xl text-panel-100 p-6 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-panel-800 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                Sipariş Detayı - <span className="font-mono text-brass-400">{selectedOrderDetails.id}</span>
              </h2>
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="p-1.5 text-panel-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Customer Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-panel-950 p-4 rounded-xl border border-panel-800">
              <div>
                <span className="text-brass-500 font-bold uppercase tracking-wider block mb-1">Müşteri Bilgileri</span>
                <p className="font-semibold text-white">{selectedOrderDetails.customerInfo.fullName}</p>
                <p className="text-panel-400">{selectedOrderDetails.customerInfo.phone}</p>
                <p className="text-panel-400">{selectedOrderDetails.customerInfo.email}</p>
              </div>

              <div>
                <span className="text-brass-500 font-bold uppercase tracking-wider block mb-1">Teslimat Adresi</span>
                <p className="text-panel-300">{selectedOrderDetails.customerInfo.address}</p>
                <p className="text-panel-400">
                  {selectedOrderDetails.customerInfo.district} / {selectedOrderDetails.customerInfo.city}
                </p>
                {selectedOrderDetails.customerInfo.notes && (
                  <p className="text-brass-400/90 italic mt-1">Not: "{selectedOrderDetails.customerInfo.notes}"</p>
                )}
              </div>
            </div>

            {/* Item List */}
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-panel-400">Sipariş Edilen Ürünler</span>
              <div className="divide-y divide-panel-800 border border-panel-800 rounded-xl overflow-hidden bg-panel-950">
                {selectedOrderDetails.items.map((item, idx) => (
                  <div key={idx} className="p-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-3">
                      {item.image && <img src={item.image} alt={item.title} className="w-10 h-10 rounded-lg object-cover" />}
                      <div>
                        <p className="font-semibold text-panel-100">{item.title}</p>
                        {item.ringSize && (
                          <span className="text-[10px] text-brass-400 font-mono">Parmak Ölçüsü: {item.ringSize} No</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-panel-400">{item.quantity} Adet</p>
                      <p className="font-bold text-emerald-400">₺{(item.price * item.quantity).toLocaleString("tr-TR")}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {priceDifferences(selectedOrderDetails).length > 0 && (
              <div role="alert" className="p-3 rounded-xl text-xs border bg-amber-950 border-amber-800 text-amber-300">
                <p className="font-bold mb-1">Siparişteki fiyat, sitedeki bugünkü fiyattan farklı. Göndermeden önce kontrol edin:</p>
                {priceDifferences(selectedOrderDetails).map((d) => (
                  <p key={d}>{d}</p>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <div className="text-xs">{payBadge(selectedOrderDetails)}</div>
              {jobButton(selectedOrderDetails)}
            </div>

            {/* Total */}
            <div className="flex justify-between items-center border-t border-panel-800 pt-4 text-sm font-bold">
              <span>Toplam Sipariş Tutarı</span>
              <span className="text-emerald-400 text-lg">
                ₺{selectedOrderDetails.totalAmount.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
