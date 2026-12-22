import { useState } from "react";
import { useSettingsStore } from "@/store";

export function AdminSettingsPage() {
  const settings = useSettingsStore((state) => state.settings);
  const updateSettings = useSettingsStore((state) => state.updateSettings);
  const resetSettings = useSettingsStore((state) => state.resetSettings);
  const [draft, setDraft] = useState(settings);
  const [saved, setSaved] = useState(false);

  const change = (key: keyof typeof draft, value: string | number | boolean) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateSettings(draft);
    setSaved(true);
  };

  const reset = () => {
    resetSettings();
    setDraft(useSettingsStore.getState().settings);
    setSaved(false);
  };

  const inputClass = "mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";
  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Platform Settings</h1>
        <p className="mt-1 text-sm text-gray-500">Manage InnSaveur platform configuration.</p>
      </div>

      <form onSubmit={save} className="space-y-6">
        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">General Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">Platform name
              <input className={inputClass} value={draft.name} onChange={(e) => change("name", e.target.value)} required />
            </label>
            <label className="text-sm">Support email
              <input className={inputClass} type="email" value={draft.supportEmail} onChange={(e) => change("supportEmail", e.target.value)} required />
            </label>
            <label className="text-sm sm:col-span-2">Description
              <textarea className={inputClass} rows={3} value={draft.description} onChange={(e) => change("description", e.target.value)} />
            </label>
          </div>
        </div>
        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Regional Settings</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="text-sm">Country
              <input className={inputClass} value={draft.country} onChange={(e) => change("country", e.target.value)} />
            </label>
            <label className="text-sm">Currency
              <input className={inputClass} value={draft.currency} onChange={(e) => change("currency", e.target.value.toUpperCase())} />
            </label>
            <label className="text-sm">Locale
              <input className={inputClass} value={draft.locale} onChange={(e) => change("locale", e.target.value)} />
            </label>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Order Controls</h2>
          <label className="flex items-center gap-3 text-sm">
            <input type="checkbox" checked={draft.acceptOrders} onChange={(e) => change("acceptOrders", e.target.checked)} className="h-4 w-4 accent-orange-600" />
            Accept new orders
          </label>
          <label className="mt-4 block max-w-sm text-sm">Estimated preparation time (minutes)
            <input className={inputClass} type="number" min="1" value={draft.preparationTime} onChange={(e) => change("preparationTime", Number(e.target.value))} />
          </label>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Delivery Settings</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">Delivery fee (TZS)
              <input className={inputClass} type="number" min="0" value={draft.deliveryFee} onChange={(e) => change("deliveryFee", Number(e.target.value))} />
            </label>
            <label className="text-sm">Free delivery threshold (TZS)
              <input className={inputClass} type="number" min="0" value={draft.freeDeliveryThreshold} onChange={(e) => change("freeDeliveryThreshold", Number(e.target.value))} />
            </label>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Payment Account Settings</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm">Payment account holder name
              <input className={inputClass} value={draft.paymentAccountName} onChange={(e) => change("paymentAccountName", e.target.value)} />
            </label>
            <label className="text-sm">Mobile Money Lipa Namba
              <input className={inputClass} value={draft.mobileMoneyNumber} onChange={(e) => change("mobileMoneyNumber", e.target.value)} placeholder="Enter payment number" />
            </label>
            <label className="text-sm">Bank name
              <input className={inputClass} value={draft.bankName} onChange={(e) => change("bankName", e.target.value)} />
            </label>
            <label className="text-sm">Bank account number
              <input className={inputClass} value={draft.bankAccountNumber} onChange={(e) => change("bankAccountNumber", e.target.value)} />
            </label>
            <label className="text-sm">Bank account holder name
              <input className={inputClass} value={draft.bankAccountName} onChange={(e) => change("bankAccountName", e.target.value)} />
            </label>
            <label className="text-sm sm:col-span-2">Payment instructions
              <textarea className={inputClass} rows={3} value={draft.paymentInstructions} onChange={(e) => change("paymentInstructions", e.target.value)} placeholder="Explain how customers should make and report payment." />
            </label>
          </div>
          <p className="mt-3 text-xs text-gray-500">These details will be displayed to customers at checkout. No automatic payment processing is enabled.</p>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <h2 className="mb-4 font-semibold">Branding Settings</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {([
              ["primaryColor", "Primary colour"],
              ["secondaryColor", "Secondary colour"],
              ["backgroundColor", "Background colour"],
            ] as const).map(([key, label]) => (
              <label key={key} className="text-sm">
                {label}
                <div className="mt-2 flex items-center gap-3">
                  <input type="color" value={draft[key]} onChange={(e) => change(key, e.target.value)} className="h-10 w-14 cursor-pointer rounded border p-1" />
                  <input className={inputClass} value={draft[key]} onChange={(e) => change(key, e.target.value)} />
                </div>
              </label>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <div className="h-12 w-20 rounded-lg border" style={{ backgroundColor: draft.primaryColor }} />
            <div className="h-12 w-20 rounded-lg border" style={{ backgroundColor: draft.secondaryColor }} />
            <div className="h-12 w-20 rounded-lg border" style={{ backgroundColor: draft.backgroundColor }} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={reset} className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">
            Reset to defaults
          </button>
          <div className="flex items-center gap-3">
            {saved && <span className="text-sm font-medium text-green-600">Settings saved successfully.</span>}
            <button type="submit" className="rounded-lg bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-700">
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
