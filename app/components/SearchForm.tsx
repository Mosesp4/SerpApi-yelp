"use client";

import { useState, FormEvent } from "react";

interface SearchFormProps {
  onSearch: (name: string, location: string) => void;
  loading: boolean;
}

export default function SearchForm({ onSearch, loading }: SearchFormProps) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (name.trim() && location.trim()) {
      onSearch(name.trim(), location.trim());
    }
  }

  const inputClass =
    "flex-1 bg-[#13151f] border border-[#252836] rounded-xl px-4 py-3 text-sm text-[#e8eaf0] placeholder:text-[#555a72] focus:outline-none focus:border-[#4f8ef7] transition-colors font-mono";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Business name — e.g. McDonald's"
        autoFocus
        autoComplete="off"
        className={inputClass}
      />
      <input
        type="text"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location — e.g. Lagos, Nigeria"
        autoComplete="off"
        className={inputClass}
      />
      <button
        type="submit"
        disabled={loading || !name.trim() || !location.trim()}
        className="px-6 py-3 bg-[#4f8ef7] text-white text-sm font-semibold rounded-xl disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 active:scale-95 transition-all whitespace-nowrap"
      >
        {loading ? "Searching…" : "Search →"}
      </button>
    </form>
  );
}
