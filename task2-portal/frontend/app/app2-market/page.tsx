import Dashboard from "./Dashboard";

// Server Component: initial stats load happens server-side (RSC data fetching)
async function getStats() {
  try {
    const res = await fetch(`${process.env.APP2_BACKEND_URL || "http://localhost:9002"}/market/stats?minBedrooms=0`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function App2Page() {
  const stats = await getStats();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Property Market Analysis</h1>
      <p className="text-gray-500 mb-6 text-sm">Python backend • aggregate stats, filters, what-if & export</p>
      <Dashboard initialStats={stats} />
    </div>
  );
}
