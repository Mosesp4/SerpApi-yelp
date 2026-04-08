export interface BusinessQuery {
  name: string;
  location: string;
}

export interface Review {
  author?: string;
  rating?: number;
  text?: string;
  date?: string;
  source: "google" | "yelp" | "maps";
}

export interface Photo {
  url: string;
  source: "google" | "yelp" | "maps";
}

export interface HoursEntry {
  day: string;
  hours: string;
}

export interface GoogleLocalResult {
  title?: string;
  rating?: number;
  reviews?: number;
  address?: string;
  phone?: string;
  website?: string;
  type?: string;
  hours?: HoursEntry[];
  thumbnail?: string;
  gps_coordinates?: { latitude: number; longitude: number };
}

export interface YelpResult {
  title?: string;
  rating?: number;
  reviews?: number;
  address?: string;
  phone?: string;
  website?: string;
  categories?: string[];
  price?: string;
  hours?: HoursEntry[];
  photos?: string[];
  popular_dishes?: string[];
  amenities?: Record<string, string>;
}

export interface GoogleMapsResult {
  title?: string;
  rating?: number;
  reviews?: number;
  address?: string;
  phone?: string;
  website?: string;
  type?: string;
  hours?: HoursEntry[];
  thumbnail?: string;
  photos?: string[];
  popular_times?: Record<string, number[]>;
}

export interface UnifiedProfile {
  name: string;
  location: string;

  // Merged best-available data
  rating: number | null;
  totalReviews: number | null;
  address: string | null;
  phone: string | null;
  website: string | null;
  categories: string[];
  price: string | null;
  hours: HoursEntry[];
  photos: Photo[];
  popularDishes: string[];

  // Per-source ratings for comparison
  ratings: {
    google: number | null;
    yelp: number | null;
    maps: number | null;
  };
  reviewCounts: {
    google: number | null;
    yelp: number | null;
    maps: number | null;
  };

  // Raw source data
  sources: {
    google: GoogleLocalResult | null;
    yelp: YelpResult | null;
    maps: GoogleMapsResult | null;
  };

  // Meta
  fetchedAt: string;
  errors: { source: string; message: string }[];
}

export type SearchStatus = "idle" | "loading" | "success" | "error";
