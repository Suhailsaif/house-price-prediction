"use client";
import { useEffect, useMemo, useState } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

type Stats = {
  count: number; avg_price: number; median_price: number;
  by_bedrooms: { bedrooms: number; avg_price: number; count: number }[];
};

export default function Dashboard({ initialStats }: { initialStats: Stats | null }) {
  const [stats, setStats] = useState<Stats | null>(initialStats);
  const [minBeds, setMinBeds] = useState(0);
  const [whatIf, setWhatIf] = useState({ square_footage: 1800, bedrooms: 3, bathrooms: 2, year_built: 2005, lot_size: 7000, distance_to_city_center: 5, school_rating: 7.5 });
  const [whatIfPrice, setWhatIfPrice] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/app2/market/stats?minBedrooms=${minBeds}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setStats)
      .catch(() => setStats(null));
  }, [minBeds]);

  const chartData = useMemo(() => stats?.by_bedrooms.map((b) => ({ name: `${b.bedrooms}bd`, price: b.avg_price })) ?? [], [stats]);

  async function runWhatIf() {
    const res = await fetch("/api/app2/market/what-if", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(whatIf),
    });
    if (res.ok) setWhatIfPrice((await res.json()).predicted_price);
  }

  function exportCsv() {
    if (!stats) return;
    const rows = ["bedrooms,avg_price,count", ...stats.by_bedrooms.map((b) => `${b.bedrooms},${b.avg_price},${b.count}`)];
    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "market_stats.csv"; a.click();
  }

  function exportPdf() {
    window.print(); // simple print-to-PDF; swap for a PDF lib if needed
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4 items-center bg-white p-4 rounded-xl shadow">
        <label className="text-sm">Min bedrooms:
          <select value={minBeds} onChange={(e) => setMinBeds(+e.target.value)} className="ml-2 border rounded px-2 py-1">
            {[0,1,2,3,4,5].map((n) => <option key={n} value={n}>{n}+</option>)}
          </select>
        </label>
        <button onClick={exportCsv} className="text-sm px-3 py-1.5 bg-gray-100 rounded hover:bg-gray-200">Export CSV</button>
        <button onClick={exportPdf} className="text-sm px-3 py-1.5 bg-gray-100 rounded hover:bg-gray-200">Export PDF</button>
      </div>

      {stats && (
        <div className="grid sm:grid-cols-3 gap-4">
          <Stat label="Listings" value={stats.count} />
          <Stat label="Avg Price" value={`$${stats.avg_price.toLocaleString()}`} />
          <Stat label="Median Price" value={`$${stats.median_price.toLocaleString()}`} />
        </div>
      )}

      <div className="bg-white p-4 rounded-xl shadow">
        <h3 className="font-semibold mb-2">Avg Price by Bedrooms</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip />
            <Line type="monotone" dataKey="price" stroke="#2f6fed" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white p-4 rounded-xl shadow overflow-auto">
        <h3 className="font-semibold mb-2">Segment Table</h3>
        <table className="w-full text-sm">
          <thead className="bg-gray-100"><tr><th className="p-2 text-left">Bedrooms</th><th className="p-2">Count</th><th className="p-2">Avg Price</th></tr></thead>
          <tbody>
            {stats?.by_bedrooms.map((b) => (
              <tr key={b.bedrooms} className="border-t"><td className="p-2">{b.bedrooms}</td><td className="p-2 text-center">{b.count}</td><td className="p-2 text-center">${b.avg_price.toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white p-4 rounded-xl shadow">
        <h3 className="font-semibold mb-3">What-if Analysis</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          {Object.entries(whatIf).map(([k, v]) => (
            <input key={k} type="number" value={v} placeholder={k}
              onChange={(e) => setWhatIf({ ...whatIf, [k]: parseFloat(e.target.value) })}
              className="border rounded px-2 py-1 text-sm" />
          ))}
        </div>
        <button onClick={runWhatIf} className="mt-3 bg-brand-600 text-white px-4 py-2 rounded text-sm">Run</button>
        {whatIfPrice !== null && <p className="mt-2 font-semibold">Predicted: ${whatIfPrice.toLocaleString()}</p>}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white p-4 rounded-xl shadow text-center">
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-2xl font-bold text-brand-700">{value}</p>
    </div>
  );
}
