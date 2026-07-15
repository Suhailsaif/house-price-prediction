"use client";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { usePrediction, useHistory, HouseInput } from "@/lib/hooks";

const FIELDS: { key: keyof HouseInput; label: string; min: number; max?: number }[] = [
  { key: "square_footage", label: "Square Footage (sqft)", min: 100 },
  { key: "bedrooms", label: "Bedrooms", min: 0, max: 15 },
  { key: "bathrooms", label: "Bathrooms", min: 0, max: 15 },
  { key: "year_built", label: "Year Built", min: 1800, max: 2026 },
  { key: "lot_size", label: "Lot Size (sqft)", min: 0 },
  { key: "distance_to_city_center", label: "Distance to City Center (km)", min: 0 },
  { key: "school_rating", label: "School Rating (0-10)", min: 0, max: 10 },
];

const empty: HouseInput = {
  square_footage: 1800, bedrooms: 3, bathrooms: 2, year_built: 2005,
  lot_size: 7000, distance_to_city_center: 5, school_rating: 7.5,
};

export default function EstimatorForm() {
  const [form, setForm] = useState<HouseInput>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<number | null>(null);
  const { predict, loading, error } = usePrediction();
  const { items, add, clear } = useHistory();

  function validate(): boolean {
    const errs: Record<string, string> = {};
    for (const f of FIELDS) {
      const v = form[f.key];
      if (v === undefined || Number.isNaN(v)) errs[f.key] = "Required";
      else if (v < f.min) errs[f.key] = `Must be ≥ ${f.min}`;
      else if (f.max !== undefined && v > f.max) errs[f.key] = `Must be ≤ ${f.max}`;
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const price = await predict(form);
    setResult(price);
    add({ ...form, predicted_price: price, id: crypto.randomUUID(), ts: Date.now() });
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <form onSubmit={onSubmit} className="bg-white p-6 rounded-xl shadow space-y-4" noValidate>
        <h3 className="font-semibold text-lg">Property Details</h3>
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="block text-sm font-medium mb-1" htmlFor={f.key}>{f.label}</label>
            <input
              id={f.key}
              type="number"
              step="any"
              value={form[f.key]}
              aria-invalid={!!errors[f.key]}
              aria-describedby={errors[f.key] ? `${f.key}-err` : undefined}
              onChange={(e) => setForm({ ...form, [f.key]: parseFloat(e.target.value) })}
              className="w-full border rounded px-3 py-2 focus:ring-2 focus:ring-brand-500 outline-none"
            />
            {errors[f.key] && <p id={`${f.key}-err`} className="text-red-600 text-xs mt-1">{errors[f.key]}</p>}
          </div>
        ))}
        <button disabled={loading} className="w-full bg-brand-600 text-white py-2.5 rounded hover:bg-brand-700 disabled:opacity-50">
          {loading ? "Predicting…" : "Estimate Price"}
        </button>
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </form>

      <div className="space-y-6">
        {result !== null && (
          <div className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-semibold text-lg mb-2">Result</h3>
            <table className="w-full text-sm mb-4">
              <tbody>
                <tr><td className="py-1 text-gray-500">Predicted Price</td><td className="text-right font-bold text-brand-700">${result.toLocaleString()}</td></tr>
                <tr><td className="py-1 text-gray-500">Price / sqft</td><td className="text-right">${(result / form.square_footage).toFixed(0)}</td></tr>
              </tbody>
            </table>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={[{ name: "Estimate", price: result }]}>
                <XAxis dataKey="name" /><YAxis /><Tooltip />
                <Bar dataKey="price" fill="#2f6fed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="bg-white p-6 rounded-xl shadow">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-lg">History</h3>
            <div className="flex gap-3 text-sm">
              <a href="/app1-estimator/compare" className="text-brand-600 hover:underline">Compare →</a>
              <button onClick={clear} className="text-gray-400 hover:text-red-600">Clear</button>
            </div>
          </div>
          <ul className="divide-y max-h-64 overflow-auto text-sm">
            {items.length === 0 && <li className="py-3 text-gray-400">No estimates yet.</li>}
            {items.map((i) => (
              <li key={i.id} className="py-2 flex justify-between">
                <span>{i.square_footage} sqft, {i.bedrooms}bd/{i.bathrooms}ba</span>
                <span className="font-medium">${i.predicted_price.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
