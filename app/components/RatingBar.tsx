"use client";

interface RatingBarProps {
  source: string;
  rating: number | null;
  reviews: number | null;
  color: string;
}

export default function RatingBar({ source, rating, reviews, color }: RatingBarProps) {
  if (!rating) return null;

  const pct = (rating / 5) * 100;

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs font-mono w-14 text-right" style={{ color }}>
        {source}
      </span>
      <div className="flex-1 bg-[#1c1f2e] rounded-full h-2">
        <div
          className="h-2 rounded-full transition-all"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
      <span className="text-sm font-semibold text-[#e8eaf0] w-8">{rating}</span>
      {reviews && (
        <span className="text-xs text-[#6b7280] w-20">
          ({reviews.toLocaleString()})
        </span>
      )}
    </div>
  );
}
