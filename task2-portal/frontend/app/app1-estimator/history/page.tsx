"use client";
import { useHistory } from "@/lib/hooks";

export default function HistoryPage() {
  const { items, clear } = useHistory();
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Estimate History</h1>
        <button onClick={clear} className="text-sm text-red-600">Clear all</button>
      </div>
      <table className="w-full bg-white rounded-xl shadow text-sm">
        <thead className="bg-gray-100 text-left">
          <tr>{["Sqft","Bed","Bath","Year","Lot","Dist(km)","School","Price"].map(h=>(
            <th key={h} className="p-3">{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.id} className="border-t">
              <td className="p-3">{i.square_footage}</td>
              <td className="p-3">{i.bedrooms}</td>
              <td className="p-3">{i.bathrooms}</td>
              <td className="p-3">{i.year_built}</td>
              <td className="p-3">{i.lot_size}</td>
              <td className="p-3">{i.distance_to_city_center}</td>
              <td className="p-3">{i.school_rating}</td>
              <td className="p-3 font-semibold">${i.predicted_price.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
