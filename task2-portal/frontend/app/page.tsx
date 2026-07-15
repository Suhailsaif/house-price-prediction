import Link from "next/link";

export default function Home() {
  return (
    <div className="grid md:grid-cols-2 gap-6">
      <Link href="/app1-estimator" className="block p-6 bg-white rounded-xl shadow hover:shadow-lg transition-shadow border">
        <h2 className="text-xl font-semibold text-brand-700">Property Value Estimator</h2>
        <p className="text-gray-500 mt-2 text-sm">Python backend • single & batch predictions, history, comparisons.</p>
      </Link>
      <Link href="/app2-market" className="block p-6 bg-white rounded-xl shadow hover:shadow-lg transition-shadow border">
        <h2 className="text-xl font-semibold text-brand-700">Property Market Analysis</h2>
        <p className="text-gray-500 mt-2 text-sm">Python backend • dashboards, filters, what-if analysis, export.</p>
      </Link>
    </div>
  );
}
