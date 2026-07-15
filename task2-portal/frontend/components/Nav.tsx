"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/app1-estimator", label: "Property Value Estimator" },
  { href: "/app2-market", label: "Market Analysis" },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <nav className="bg-brand-700 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 flex gap-6 h-14 items-center">
        <span className="font-semibold">🏠 House Portal</span>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`text-sm px-3 py-1.5 rounded transition-colors ${
              pathname === l.href ? "bg-white/20" : "hover:bg-white/10"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
