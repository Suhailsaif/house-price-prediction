import EstimatorForm from "./EstimatorForm";

// Server Component: initial data load (model metadata) happens on the server.
async function getModelInfo() {
  try {
    const res = await fetch(`${process.env.APP1_BACKEND_URL || "http://localhost:9001"}/model-info`, { cache: "no-store" });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export default async function App1Page() {
  const info = await getModelInfo();
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Property Value Estimator</h1>
      <p className="text-gray-500 mb-6 text-sm">
        {info ? `Model R² ${info.metrics?.r2_score} · MAE $${info.metrics?.mae}` : "Model metrics unavailable (start the backends)."}
      </p>
      <EstimatorForm />
    </div>
  );
}
