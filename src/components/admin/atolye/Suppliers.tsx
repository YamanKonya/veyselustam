"use client";

import React, { useState } from "react";
import { AlertCircle, ChevronDown, ChevronUp, Loader2, MessageCircle, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { CashAccount, Supplier, SupplierLedgerType } from "@/types";
import {
  ACCOUNT_LABELS,
  addSupplierLine,
  deleteSupplier,
  deleteSupplierLine,
  startOfMonth,
  SUPPLIER_LEDGER_LABELS,
  saveSupplier,
  supplierBalance,
  tl,
  whatsappLink,
} from "@/services/workshopService";
import { btnGhost, btnPrimary, card, caseLabel, dateTime, inputCls, labelCls, MovementPreset, WorkshopData } from "./shared";

// Tedarikçiler: other masters and workshops we buy ready models from. A purchase
// ("Mal geldi") adds to the case stock and to what we owe them; payments go into
// the cash book as an expense.

type Num = number | "";
const empty = { name: "", phone: "", note: "" };
const num = (v: string): Num => (v === "" ? "" : Number(v));

export default function Suppliers({
  data,
  onError,
  onMove,
  denied,
}: {
  data: WorkshopData;
  onError: (m: string) => void;
  onMove: (p: MovementPreset) => void;
  denied: boolean;
}) {
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  if (denied) {
    return (
      <div role="alert" className="p-3 rounded-xl text-sm flex items-start gap-2 border bg-amber-950 border-amber-800 text-amber-200">
        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
        <span>
          Tedarikçiler için Firebase izni yok. Depodaki güncel <b>firestore.rules</b> dosyası Firebase konsolundan
          yayınlanınca bu sekme çalışır.
        </span>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return onError("Tedarikçi adı girin.");
    setBusy(true);
    try {
      await saveSupplier({
        id: editId || undefined,
        name: form.name.trim(),
        phone: form.phone.trim() || undefined,
        note: form.note.trim() || undefined,
      });
      setForm(empty);
      setEditId(null);
    } catch (err) {
      console.error(err);
      onError("Tedarikçi kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  };

  const edit = (s: Supplier) => {
    setEditId(s.id);
    setForm({ name: s.name, phone: s.phone || "", note: s.note || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (s: Supplier) => {
    const b = supplierBalance(data.supplierLedger, s.id);
    const warn = b.owed ? `\nDikkat: açık borç var (${tl(b.owed)}).` : "";
    if (!window.confirm(`“${s.name}” silinsin mi? Geçmiş kayıtlar silinmez.${warn}`)) return;
    try {
      await deleteSupplier(s.id);
    } catch (err) {
      console.error(err);
      onError("Silinemedi.");
    }
  };

  const owedTotal = data.suppliers.reduce((t, s) => t + supplierBalance(data.supplierLedger, s.id).owed, 0);
  const monthStart = startOfMonth().toISOString();
  const monthPieces = data.supplierLedger
    .filter((l) => l.type === "alim" && l.at >= monthStart)
    .reduce((n, l) => n + (l.qty || 0), 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className={card}>
          <p className="text-xs text-panel-400">Tedarikçilere borç</p>
          <p className="text-2xl font-extrabold tabular-nums text-panel-50">{tl(owedTotal)}</p>
        </div>
        <div className={card}>
          <p className="text-xs text-panel-400">Bu ay alınan</p>
          <p className="text-2xl font-extrabold tabular-nums text-panel-50">{monthPieces} adet</p>
        </div>
      </div>

      <form onSubmit={submit} className={`${card} grid grid-cols-2 sm:grid-cols-6 gap-3 items-end`}>
        <label className="col-span-2">
          <span className={labelCls}>Tedarikçi adı (usta / atölye)</span>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
        </label>
        <label className="col-span-2 sm:col-span-1">
          <span className={labelCls}>Telefon</span>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="05xx…" className={inputCls} />
        </label>
        <label className="col-span-2 sm:col-span-3">
          <span className={labelCls}>Not</span>
          <input value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Ör. Kapalıçarşı, nakkaş işleri" className={inputCls} />
        </label>
        <div className="col-span-2 sm:col-span-6 flex gap-2">
          <button type="submit" disabled={busy} className={`${btnPrimary} flex-1`}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            {editId ? "Kaydet" : "Tedarikçi ekle"}
          </button>
          {editId && (
            <button type="button" onClick={() => { setEditId(null); setForm(empty); }} className={btnGhost}>
              Vazgeç
            </button>
          )}
        </div>
      </form>
      <p className="text-[11px] text-panel-500 -mt-2">
        Hazır alınan model için önce Kasalar sekmesinde kasasını açın, sonra burada “Mal geldi” deyin. Gelen adet kasa
        stoğuna eklenir, tutarı tedarikçinin carisine yazılır. Kasanın maliyeti alış fiyatından hesaplanır.
      </p>

      {data.suppliers.length === 0 && <p className="text-sm text-panel-400">Henüz tedarikçi yok.</p>}
      <div className="space-y-3">
        {data.suppliers.map((s) => (
          <SupplierCard
            key={s.id}
            s={s}
            data={data}
            open={openId === s.id}
            onToggle={() => setOpenId(openId === s.id ? null : s.id)}
            onEdit={() => edit(s)}
            onRemove={() => remove(s)}
            onMove={onMove}
            onError={onError}
          />
        ))}
      </div>
    </div>
  );
}

const ACTIONS: { type: Exclude<SupplierLedgerType, "alim">; label: string; sign: 1 | -1 | 0; help: string }[] = [
  { type: "odeme", label: "Ödeme yaptım", sign: -1, help: "Tedarikçiye ödenen tutar (TL)" },
  {
    type: "acilis",
    label: "Eski borç / açılış",
    sign: 0,
    help: "Sistemden önce kalan hesabı bir kere girin: tedarikçiye borcumuz (TL). Onun bize borcu varsa eksi yazın.",
  },
  { type: "iade", label: "İade / indirim", sign: -1, help: "Geri gönderilen mal ya da yapılan indirim; borcumuzdan düşer (TL). Stoğu ayrıca “Fire / bozuk” ya da “Sayım” ile düzeltin." },
  { type: "duzeltme", label: "Düzeltme", sign: 0, help: "Artı veya eksi yazın" },
];

function SupplierCard({
  s,
  data,
  open,
  onToggle,
  onEdit,
  onRemove,
  onMove,
  onError,
}: {
  s: Supplier;
  data: WorkshopData;
  open: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onMove: (p: MovementPreset) => void;
  onError: (m: string) => void;
}) {
  const b = supplierBalance(data.supplierLedger, s.id);
  const lines = data.supplierLedger.filter((l) => l.supplierId === s.id);
  const models = data.groups.filter((g) => data.caseById[g.id]?.supplierId === s.id);

  const [action, setAction] = useState<Exclude<SupplierLedgerType, "alim"> | null>(null);
  const [tlVal, setTlVal] = useState<Num>("");
  const [note, setNote] = useState("");
  const [payFrom, setPayFrom] = useState<CashAccount | "">("nakit");
  const [busy, setBusy] = useState(false);
  const a = ACTIONS.find((x) => x.type === action);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!a) return;
    const t = Number(tlVal) || 0;
    if (!t) return onError("Tutar girin.");
    setBusy(true);
    try {
      await addSupplierLine(s, a.type, {
        tl: a.sign === 0 ? t : a.sign * Math.abs(t),
        note,
        payFrom: a.type === "odeme" && payFrom ? payFrom : undefined,
      });
      setAction(null);
      setTlVal("");
      setNote("");
    } catch (err) {
      console.error(err);
      onError("Cari kaydı yazılamadı.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={card}>
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-bold text-panel-50">{s.name}</p>
          <p className="text-xs text-panel-400">
            {models.length} model · toplam {b.pieces} adet alındı
            {s.note ? ` · ${s.note}` : ""}
          </p>
        </div>
        {s.phone && (
          <a href={whatsappLink(s.phone, "")} target="_blank" rel="noreferrer" className="p-2 text-emerald-400" aria-label="WhatsApp">
            <MessageCircle className="w-4 h-4" />
          </a>
        )}
        <button type="button" onClick={onEdit} className="p-2 text-panel-400 hover:text-panel-100" aria-label="Düzenle">
          <Pencil className="w-4 h-4" />
        </button>
        <button type="button" onClick={onRemove} className="p-2 text-panel-500 hover:text-red-400" aria-label="Sil">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 p-2.5 rounded-xl bg-panel-950 border border-panel-800">
        <p className="text-[11px] text-panel-400">Tedarikçiye borcumuz</p>
        <p className={`text-lg font-extrabold tabular-nums ${b.owed < 0 ? "text-emerald-400" : "text-panel-50"}`}>{tl(b.owed)}</p>
        {b.owed < 0 && <p className="text-[11px] text-emerald-400">Fazla ödenmiş (alacaklıyız)</p>}
      </div>

      {models.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {models.map((g) => {
            const wc = data.caseById[g.id];
            return (
              <span key={g.id} className="text-[11px] px-2 py-1 rounded-md bg-panel-950 border border-panel-800 text-panel-200">
                {caseLabel(g, wc)} · elde {g.stock}
                {wc?.buyPrice ? ` · tanesi ${tl(wc.buyPrice)}` : ""}
              </span>
            );
          })}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => onMove({ type: "alim", supplierId: s.id })} className={`${btnGhost} !bg-teal-800 hover:!bg-teal-700 !text-white`}>
          <Package className="w-3.5 h-3.5" /> Mal geldi
        </button>
        {ACTIONS.map((x) => (
          <button
            key={x.type}
            type="button"
            onClick={() => setAction(action === x.type ? null : x.type)}
            className={`${btnGhost} ${action === x.type ? "!bg-brass-600 !text-white" : ""}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      {a && (
        <form onSubmit={save} className="mt-3 p-3 rounded-xl bg-panel-950 border border-panel-800 grid grid-cols-2 gap-3 items-end">
          <p className="col-span-2 text-xs text-panel-400">{a.help}</p>
          <label>
            <span className={labelCls}>Tutar (TL)</span>
            <input type="number" step="0.01" value={tlVal} onChange={(e) => setTlVal(num(e.target.value))} className={inputCls} />
          </label>
          {a.type === "odeme" && (
            <label>
              <span className={labelCls}>Nereden ödendi</span>
              <select value={payFrom} onChange={(e) => setPayFrom(e.target.value as CashAccount | "")} className={inputCls}>
                <option value="nakit">{ACCOUNT_LABELS.nakit}</option>
                <option value="banka">{ACCOUNT_LABELS.banka}</option>
                <option value="">Para defterine yazma</option>
              </select>
            </label>
          )}
          <label className="col-span-2">
            <span className={labelCls}>Not</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} className={inputCls} />
          </label>
          <button type="submit" disabled={busy} className={`${btnPrimary} col-span-2`}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} Kaydet
          </button>
        </form>
      )}

      <button type="button" onClick={onToggle} className="mt-3 text-xs text-brass-400 font-semibold flex items-center gap-1">
        {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />} Cari hareketleri ({lines.length})
      </button>
      {open && (
        <ul className="mt-2 space-y-1.5">
          {lines.length === 0 && <li className="text-xs text-panel-500">Kayıt yok.</li>}
          {lines.slice(0, 100).map((l) => (
            <li key={l.id} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-panel-950">
              <span className="w-24 text-panel-500 flex-shrink-0">{dateTime(l.at)}</span>
              <span className="flex-1 min-w-0 truncate text-panel-200">
                {SUPPLIER_LEDGER_LABELS[l.type]}
                {l.qty ? ` · ${l.qty} × ${l.caseCode ? l.caseCode + " " : ""}${l.groupName || ""}` : ""}
                {l.note ? ` · ${l.note}` : ""}
              </span>
              {l.tl !== 0 && (
                <span className={`tabular-nums ${l.tl > 0 ? "text-amber-300" : "text-emerald-300"}`}>
                  {l.tl > 0 ? "+" : ""}
                  {tl(l.tl)}
                </span>
              )}
              {l.movementId ? (
                <span className="w-3.5" title="Hareketler sekmesinden geri alınır" />
              ) : (
                <button
                  type="button"
                  aria-label="Kaydı sil"
                  onClick={() =>
                    window.confirm("Bu cari kaydı silinsin mi?") &&
                    deleteSupplierLine(l).catch(() => onError("Silinemedi."))
                  }
                  className="text-panel-600 hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {lines.some((l) => l.movementId) && open && (
        <p className="mt-2 text-[11px] text-panel-500">Mal girişi yanlışsa Hareketler sekmesinden geri alın; stok ve cari birlikte düzelir.</p>
      )}
    </div>
  );
}
