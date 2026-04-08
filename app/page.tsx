"use client";

import { useState, useCallback } from "react";
import SearchForm from "./components/SearchForm";
import BusinessProfile from "./components/BusinessProfile";
import type { UnifiedProfile } from "@/types/business";

export default function Home() {
  const [profile, setProfile] = useState<UnifiedProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (name: string, location: string) => {
    setLoading(true);
    setError(null);
    setProfile(null);

    try {
      const res = await fetch(
        `/api/business?name=${encodeURIComponent(name)}&location=${encodeURIComponent(location)}`
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Search failed");
      setProfile(data as UnifiedProfile);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <main className="min-h-screen" style={{ background: "var(--bg)" }}>
      <div className="max-w-2xl mx-auto px-5 py-14">

        {/* Header */}
        <header className="mb-10 animate-fade-up">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="pulse-dot" />
            <span className="text-[11px] font-mono text-[#555a72] tracking-widest uppercase">
              bizscout · serpapi · google · yelp
            </span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#e8eaf0] mb-2">
            Business Intelligence
          </h1>
          <p className="text-sm font-mono text-[#555a72]">
            Unified profiles from Google Local, Yelp, and Google Maps — one search
          </p>
        </header>

        {/* Search */}
        <div className="mb-8 animate-fade-up" style={{ animationDelay: "0.05s" }}>
          <SearchForm onSearch={search} loading={loading} />
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex items-center gap-3 text-sm font-mono text-[#555a72] py-8">
            <div className="spinner" />
            Fetching from Google Local, Yelp, and Google Maps…
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="animate-fade-up bg-red-950/30 border border-red-500/20 rounded-xl p-4 text-sm font-mono text-red-400">
            ✗ {error}
          </div>
        )}

        {/* Results */}
        {profile && !loading && <BusinessProfile profile={profile} />}

        {/* Empty state */}
        {!profile && !loading && !error && (
          <div className="text-center py-16 animate-fade-up" style={{ animationDelay: "0.1s" }}>
            <div className="text-3xl mb-3 opacity-20">◎</div>
            <p className="text-sm font-mono text-[#555a72]">
              Enter a business name and location to get a unified profile
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {[
                ["McDonald's", "Lagos, Nigeria"],
                ["Chicken Republic", "Abuja, Nigeria"],
                ["KFC", "New York, USA"],
              ].map(([name, loc]) => (
                <button
                  key={name}
                  onClick={() => search(name, loc)}
                  className="text-xs font-mono px-3 py-1.5 rounded-full bg-[#13151f] border border-[#252836] text-[#6b7280] hover:border-[#4f8ef7] hover:text-[#4f8ef7] transition-colors"
                >
                  {name}, {loc}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 pt-6 border-t border-[#252836] flex items-center justify-between">
          <p className="text-[11px] font-mono text-[#333650]">
            Built by{" "}
            <a
              href="https://moses-echela.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#4f8ef7] hover:underline"
            >
              Moses Echela
            </a>
          </p>
          <div className="flex items-center gap-4 text-[11px] font-mono text-[#333650]">
            <a href="https://medium.com/@echelamoses" target="_blank" rel="noopener noreferrer" className="hover:text-[#4f8ef7] transition-colors">Article ↗</a>
            <a href="https://github.com/Mosesp4" target="_blank" rel="noopener noreferrer" className="hover:text-[#4f8ef7] transition-colors">GitHub ↗</a>
            <a href="https://serpapi.com" target="_blank" rel="noopener noreferrer" className="hover:text-[#4f8ef7] transition-colors">SerpApi ↗</a>
          </div>
        </footer>
      </div>
    </main>
  );
}
