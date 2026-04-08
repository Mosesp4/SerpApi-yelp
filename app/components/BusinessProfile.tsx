import type { UnifiedProfile } from "@/types/business";
import RatingBar from "./RatingBar";
import PhotoGrid from "./PhotoGrid";
import SourceBadge from "./SourceBadge";

interface BusinessProfileProps {
  profile: UnifiedProfile;
}

export default function BusinessProfile({ profile }: BusinessProfileProps) {
  const hasGoogle = !!profile.sources.google;
  const hasYelp   = !!profile.sources.yelp;
  const hasMaps   = !!profile.sources.maps;

  return (
    <div className="animate-fade-up space-y-5">

      {/* ── Header ── */}
      <div className="bg-[#13151f] border border-[#252836] rounded-2xl p-5">
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h2 className="text-xl font-bold text-[#e8eaf0] leading-tight mb-1">
              {profile.name}
            </h2>
            {profile.categories.length > 0 && (
              <p className="text-sm text-[#6b7280] font-mono">
                {profile.categories.join(" · ")}
              </p>
            )}
          </div>
          {profile.price && (
            <span className="text-sm font-mono text-[#fbbf24] bg-[#1c1f2e] px-3 py-1 rounded-full border border-[#252836] flex-shrink-0">
              {profile.price}
            </span>
          )}
        </div>

        {/* Source badges */}
        <div className="flex gap-2 flex-wrap">
          <SourceBadge source="google" active={hasGoogle} />
          <SourceBadge source="yelp"   active={hasYelp} />
          <SourceBadge source="maps"   active={hasMaps} />
        </div>
      </div>

      {/* ── Ratings comparison ── */}
      <div className="bg-[#13151f] border border-[#252836] rounded-2xl p-5">
        <p className="text-[11px] font-mono text-[#555a72] mb-4">ratings across sources</p>
        <div className="space-y-3">
          <RatingBar
            source="Google"
            rating={profile.ratings.google}
            reviews={profile.reviewCounts.google}
            color="#4285F4"
          />
          <RatingBar
            source="Yelp"
            rating={profile.ratings.yelp}
            reviews={profile.reviewCounts.yelp}
            color="#D32323"
          />
          <RatingBar
            source="Maps"
            rating={profile.ratings.maps}
            reviews={profile.reviewCounts.maps}
            color="#34A853"
          />
        </div>
        {profile.rating && (
          <div className="mt-4 pt-4 border-t border-[#252836] flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#e8eaf0]">{profile.rating}</span>
            <span className="text-sm text-[#6b7280] font-mono">avg across sources</span>
            {profile.totalReviews && (
              <span className="text-sm text-[#6b7280] font-mono ml-auto">
                {profile.totalReviews.toLocaleString()} total reviews
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── Contact & Details ── */}
      <div className="bg-[#13151f] border border-[#252836] rounded-2xl p-5 space-y-3">
        <p className="text-[11px] font-mono text-[#555a72]">business details</p>
        {profile.address && (
          <div className="flex gap-3">
            <span className="text-[#555a72] font-mono text-xs w-16 flex-shrink-0 pt-0.5">address</span>
            <span className="text-sm text-[#e8eaf0]">{profile.address}</span>
          </div>
        )}
        {profile.phone && (
          <div className="flex gap-3">
            <span className="text-[#555a72] font-mono text-xs w-16 flex-shrink-0 pt-0.5">phone</span>
            <a href={`tel:${profile.phone}`} className="text-sm text-[#4f8ef7] hover:underline">
              {profile.phone}
            </a>
          </div>
        )}
        {profile.website && (
          <div className="flex gap-3">
            <span className="text-[#555a72] font-mono text-xs w-16 flex-shrink-0 pt-0.5">website</span>
            <a
              href={profile.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[#4f8ef7] hover:underline truncate"
            >
              {profile.website.replace(/^https?:\/\//, "")}
            </a>
          </div>
        )}
      </div>

      {/* ── Hours ── */}
      {profile.hours.length > 0 && (
        <div className="bg-[#13151f] border border-[#252836] rounded-2xl p-5">
          <p className="text-[11px] font-mono text-[#555a72] mb-3">opening hours</p>
          <div className="space-y-1.5">
            {profile.hours.map((h, i) => (
              <div key={i} className="flex gap-3 text-sm">
                <span className="text-[#6b7280] font-mono w-24 flex-shrink-0">{h.day}</span>
                <span className="text-[#e8eaf0]">{h.hours}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Popular Dishes ── */}
      {profile.popularDishes.length > 0 && (
        <div className="bg-[#13151f] border border-[#252836] rounded-2xl p-5">
          <p className="text-[11px] font-mono text-[#555a72] mb-3">popular items (via Yelp)</p>
          <div className="flex flex-wrap gap-2">
            {profile.popularDishes.map((dish, i) => (
              <span
                key={i}
                className="text-xs font-mono px-3 py-1 rounded-full bg-[#1c1f2e] border border-[#252836] text-[#9ca3af]"
              >
                {dish}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Photos ── */}
      {profile.photos.length > 0 && (
        <div className="bg-[#13151f] border border-[#252836] rounded-2xl p-5">
          <p className="text-[11px] font-mono text-[#555a72] mb-3">photos</p>
          <PhotoGrid photos={profile.photos} />
        </div>
      )}

      {/* ── Errors / partial data notice ── */}
      {profile.errors.length > 0 && (
        <div className="bg-amber-950/20 border border-amber-500/20 rounded-xl p-4">
          <p className="text-[11px] font-mono text-amber-500 mb-2">partial data</p>
          {profile.errors.map((e, i) => (
            <p key={i} className="text-xs text-amber-400/70 font-mono">
              {e.source}: {e.message}
            </p>
          ))}
        </div>
      )}

      {/* ── Meta ── */}
      <p className="text-[10px] font-mono text-[#333650] text-right">
        fetched {new Date(profile.fetchedAt).toLocaleTimeString()} · powered by SerpApi
      </p>
    </div>
  );
}
