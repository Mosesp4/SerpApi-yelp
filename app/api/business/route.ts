import { getJson } from "serpapi";
import { NextRequest, NextResponse } from "next/server";
import type {
  UnifiedProfile,
  GoogleLocalResult,
  YelpResult,
  GoogleMapsResult,
  HoursEntry,
  Photo,
} from "@/types/business";

const KEY = process.env.SERPAPI_KEY;

// ── Fetch helpers ─────────────────────────────────────────────

async function fetchGoogleLocal(
  name: string,
  location: string
): Promise<{ data: GoogleLocalResult | null; error: string | null }> {
  try {
    const res = await getJson({
      engine: "google_local",
      api_key: KEY,
      q: `${name} ${location}`,
      hl: "en",
      gl: "us",
    });

    const place = res.local_results?.[0];
    if (!place) return { data: null, error: "No Google Local results found" };

    return {
      data: {
        title: place.title,
        rating: place.rating,
        reviews: place.reviews,
        address: place.address,
        phone: place.phone,
        website: place.website,
        type: place.type,
        hours: place.hours?.schedule?.map((h: { day: string; time: string }) => ({
          day: h.day,
          hours: h.time,
        })),
        thumbnail: place.thumbnail,
        gps_coordinates: place.gps_coordinates,
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Google Local fetch failed",
    };
  }
}

async function fetchYelp(
  name: string,
  location: string
): Promise<{ data: YelpResult | null; error: string | null }> {
  try {
    const searchRes = await getJson({
      engine: "yelp",
      api_key: KEY,
      find_desc: name,
      find_loc: location,
    });

    const topResult = searchRes.organic_results?.[0];
    if (!topResult) return { data: null, error: "No Yelp results found" };

    // Fetch place detail if we have a place ID
    let detail: Record<string, unknown> = {};
    if (topResult.place_ids?.[0]) {
      try {
        const detailRes = await getJson({
          engine: "yelp_reviews",
          api_key: KEY,
          place_id: topResult.place_ids[0],
        });
        detail = detailRes;
      } catch {
        // detail fetch failed — use search result only
      }
    }

    return {
      data: {
        title: topResult.name,
        rating: topResult.rating,
        reviews: topResult.reviews,
        address: Array.isArray(topResult.neighborhoods)
          ? topResult.neighborhoods.join(", ")
          : topResult.neighborhoods || topResult.address || null,
        phone: topResult.phone,
        website: topResult.website,
        categories: topResult.categories?.map((c: { title: string }) => c.title) || [],
        price: topResult.price,
        photos: topResult.photos || [],
        popular_dishes: (detail.popular_dishes as string[]) || [],
        amenities: (detail.amenities as Record<string, string>) || {},
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Yelp fetch failed",
    };
  }
}

async function fetchGoogleMaps(
  name: string,
  location: string
): Promise<{ data: GoogleMapsResult | null; error: string | null }> {
  try {
    const res = await getJson({
      engine: "google_maps",
      api_key: KEY,
      q: `${name} ${location}`,
      type: "search",
      hl: "en",
    });

    const place = res.local_results?.[0];
    if (!place) return { data: null, error: "No Google Maps results found" };

    return {
      data: {
        title: place.title,
        rating: place.rating,
        reviews: place.reviews,
        address: place.address,
        phone: place.phone,
        website: place.website,
        type: place.type,
        hours: place.hours?.schedule?.map((h: { day: string; time: string }) => ({
          day: h.day,
          hours: h.time,
        })),
        thumbnail: place.thumbnail,
        photos: place.photos?.map((p: { image: string }) => p.image) || [],
      },
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Google Maps fetch failed",
    };
  }
}

// ── Merge into unified profile ────────────────────────────────

function mergeProfile(
  name: string,
  location: string,
  google: GoogleLocalResult | null,
  yelp: YelpResult | null,
  maps: GoogleMapsResult | null,
  errors: { source: string; message: string }[]
): UnifiedProfile {
  // Best-available rating — average of available sources
  const availableRatings = [google?.rating, yelp?.rating, maps?.rating].filter(
    Boolean
  ) as number[];
  const avgRating =
    availableRatings.length > 0
      ? Math.round(
          (availableRatings.reduce((a, b) => a + b, 0) / availableRatings.length) * 10
        ) / 10
      : null;

  // Photos merged from all sources
  const photos: Photo[] = [
    ...(google?.thumbnail ? [{ url: google.thumbnail, source: "google" as const }] : []),
    ...(maps?.thumbnail ? [{ url: maps.thumbnail, source: "maps" as const }] : []),
    ...(maps?.photos?.map((url) => ({ url, source: "maps" as const })) || []),
    ...(yelp?.photos?.map((url) => ({ url, source: "yelp" as const })) || []),
  ].filter((p, i, arr) => arr.findIndex((x) => x.url === p.url) === i); // deduplicate

  // Hours — prefer Google Local, fallback to Maps, then Yelp
  const hours: HoursEntry[] =
    google?.hours || maps?.hours || yelp?.hours || [];

  // Categories from Yelp, type from Google as fallback
  const categories =
    yelp?.categories?.length
      ? yelp.categories
      : [google?.type || maps?.type].filter(Boolean) as string[];

  return {
    name: google?.title || yelp?.title || maps?.title || name,
    location,
    rating: avgRating,
    totalReviews:
      (google?.reviews || 0) + (yelp?.reviews || 0) + (maps?.reviews || 0) || null,
    address: google?.address || maps?.address || yelp?.address || null,
    phone: google?.phone || maps?.phone || yelp?.phone || null,
    website: google?.website || maps?.website || yelp?.website || null,
    categories,
    price: yelp?.price || null,
    hours,
    photos,
    popularDishes: yelp?.popular_dishes || [],
    ratings: {
      google: google?.rating || null,
      yelp: yelp?.rating || null,
      maps: maps?.rating || null,
    },
    reviewCounts: {
      google: google?.reviews || null,
      yelp: yelp?.reviews || null,
      maps: maps?.reviews || null,
    },
    sources: { google, yelp, maps },
    fetchedAt: new Date().toISOString(),
    errors,
  };
}

// ── Route Handler ─────────────────────────────────────────────

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const name = searchParams.get("name")?.trim();
  const location = searchParams.get("location")?.trim();

  if (!name || !location) {
    return NextResponse.json(
      { error: "Both 'name' and 'location' parameters are required." },
      { status: 400 }
    );
  }

  if (!KEY) {
    return NextResponse.json(
      { error: "SERPAPI_KEY is not configured. Add it to .env.local." },
      { status: 500 }
    );
  }

  // Fetch all three engines in parallel
  const [googleResult, yelpResult, mapsResult] = await Promise.all([
    fetchGoogleLocal(name, location),
    fetchYelp(name, location),
    fetchGoogleMaps(name, location),
  ]);

  const errors = [
    googleResult.error && { source: "google", message: googleResult.error },
    yelpResult.error && { source: "yelp", message: yelpResult.error },
    mapsResult.error && { source: "maps", message: mapsResult.error },
  ].filter(Boolean) as { source: string; message: string }[];

  // If all three failed, return error
  if (!googleResult.data && !yelpResult.data && !mapsResult.data) {
    return NextResponse.json(
      { error: "No results found across any source. Try a different business name or location.", errors },
      { status: 404 }
    );
  }

  const profile = mergeProfile(
    name,
    location,
    googleResult.data,
    yelpResult.data,
    mapsResult.data,
    errors
  );

  return NextResponse.json(profile);
}