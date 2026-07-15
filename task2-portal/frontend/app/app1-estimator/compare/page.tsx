"use client";
import { useState } from "react";
import { useHistory } from "@/lib/hooks";

export default function ComparePage() {
  const { items } = useHistory();
  const [selected, setSelected] = useState<string[]>([]);
  const chosen = items.filter((i) => selected.includes(i.id));

  function toggle(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id].slice(-4)));
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Compare Properties (up to 4)</h1>
      <div className="flex flex-wrap gap-2 mb-6">
        {items.map((i) => (
          <button key={i.id} onClick={() => toggle(i.id)}
            className={`text-xs px-3 py-1.5 rounded-full border ${selected.includes(i.id) ? "bg-brand-600 text-white" : "bg-white"}`}>
            {i.square_footage}sqft · ${i.predicted_price.toLocaleString()}
          </button>
        ))}
      </div>
      {chosen.length > 0 && (
        <div className="overflow-auto bg-white rounded-xl shadow">
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr><th className="p-3 text-left">Metric</th>{chosen.map((c) => <th key={c.id} className="p-3">#{c.id.slice(0,4)}</th>)}</tr>
            </thead>
            <tbody>
              {(["square_footage","bedrooms","bathrooms","year_built","lot_size","distance_to_city_center","school_rating","predicted_price"] as const).map((k) => (
                <tr key={k} className="border-t">
                  <td className="p-3 text-gray-500">{k}</td>
                  {chosen.map((c) => <td key={c.id} className="p-3 text-center">{k === "predicted_price" ? `$${c[k].toLocaleString()}` : c[k]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
