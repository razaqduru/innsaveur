import { useState } from "react";

export interface AddressFormData {
  street: string;
  city: string;
  instructions: string;
}

export function AddressForm({ onSubmit }: { onSubmit: (data: AddressFormData) => void }) {
  const [form, setForm] = useState<AddressFormData>({ street: "", city: "", instructions: "" });
  const update = (key: keyof AddressFormData, value: string) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSubmit(form); }} className="space-y-3">
      <input required value={form.street} onChange={(e) => update("street", e.target.value)} placeholder="Street / building" className="w-full rounded-lg border p-3" />
      <input required value={form.city} onChange={(e) => update("city", e.target.value)} placeholder="City" className="w-full rounded-lg border p-3" />
      <textarea value={form.instructions} onChange={(e) => update("instructions", e.target.value)} placeholder="Delivery instructions (optional)" className="w-full rounded-lg border p-3" />
      <button className="rounded-lg bg-orange-500 px-5 py-3 text-white">Save address</button>
    </form>
  );
}
