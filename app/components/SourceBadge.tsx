const SOURCES = {
  google: { label: "Google Local", color: "#4285F4" },
  yelp:   { label: "Yelp",         color: "#D32323" },
  maps:   { label: "Google Maps",  color: "#34A853" },
};

interface SourceBadgeProps {
  source: keyof typeof SOURCES;
  active: boolean;
}

export default function SourceBadge({ source, active }: SourceBadgeProps) {
  const { label, color } = SOURCES[source];
  return (
    <span
      className="text-[11px] font-mono px-2 py-0.5 rounded-full border"
      style={{
        borderColor: active ? color : "#252836",
        color: active ? color : "#555a72",
        background: active ? color + "15" : "transparent",
      }}
    >
      {label}
    </span>
  );
}
