"use client";
import { useState, useCallback, useEffect } from "react";

export type HouseInput = {
  square_footage: number; bedrooms: number; bathrooms: number;
  year_built: number; lot_size: number; distance_to_city_center: number; school_rating: number;
};

export type Estimate = HouseInput & { predicted_price: number; id: string; ts: number };

// Talks to the Python backend (App1), which proxies to the ML model container.
export function usePrediction() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const predict = useCallback(async (input: HouseInput): Promise<number> => {
    setLoading(true); setError(null);
    try {
      const res = await fetch("/api/app1/estimate", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error((await res.json()).detail ?? "Prediction failed");
      const data = await res.json();
      return data.predicted_price as number;
    } catch (e: any) {
      setError(e.message); throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  return { predict, loading, error };
}

// Local history persisted in the browser (no backend storage needed for this demo).
export function useHistory() {
  const [items, setItems] = useState<Estimate[]>([]);

  useEffect(() => {
    const raw = localStorage.getItem("estimate_history");
    if (raw) setItems(JSON.parse(raw));
  }, []);

  const add = useCallback((e: Estimate) => {
    setItems((prev) => {
      const next = [e, ...prev].slice(0, 50);
      localStorage.setItem("estimate_history", JSON.stringify(next));
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    localStorage.removeItem("estimate_history");
    setItems([]);
  }, []);

  return { items, add, clear };
}
