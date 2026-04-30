import Link from "next/link";
import SearchForm from "@/components/SearchForm";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-emerald-100/40">
      <main className="mx-auto max-w-5xl px-6 py-12">
        <header className="mb-6">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            Fly for less, Guaranteed!
          </h1>
        </header>

        <SearchForm />

        <div className="mt-6 rounded-md bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
          <strong>Demo disclaimer:</strong> This is a flight search MVP with mock data. Booking is not available.
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href="/explore"
            className="rounded-lg border border-slate-200 bg-white p-6 hover:shadow-md transition-shadow"
          >
            <h3 className="font-semibold text-slate-900">Explore Destinations</h3>
            <p className="text-sm text-slate-600 mt-1">
              Discover the cheapest flights from your airport
            </p>
          </Link>

          <div className="rounded-lg border border-slate-200 bg-white/60 p-6">
            <h3 className="font-semibold text-slate-900">Recent Searches</h3>
            <p className="text-sm text-slate-600 mt-1">
              Your searches appear here (coming soon)
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
