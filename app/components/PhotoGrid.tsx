import type { Photo } from "./types/business";

const SOURCE_COLORS: Record<string, string> = {
  google: "#4285F4",
  yelp: "#D32323",
  maps: "#34A853",
};

export default function PhotoGrid({ photos }: { photos: Photo[] }) {
  if (!photos.length) return null;

  return (
    <div className="grid grid-cols-3 gap-2">
      {photos.slice(0, 6).map((photo, i) => (
        <div key={i} className="relative aspect-square rounded-lg overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt="Business photo"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <span
            className="absolute bottom-1 right-1 text-[10px] font-mono px-1 rounded"
            style={{
              background: SOURCE_COLORS[photo.source] + "cc",
              color: "#fff",
            }}
          >
            {photo.source}
          </span>
        </div>
      ))}
    </div>
  );
}
