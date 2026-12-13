export interface GeoLocation {
  latitude: number;
  longitude: number;
}

export interface Facility {
  id: string;
  name: string;
  address: string;
  location: GeoLocation;
  /** Amenities offered, e.g. "Pool", "Sauna". Name kept to match the source data. */
  facilities: string[];
}

export type FacilitySummary = Pick<Facility, 'id' | 'name' | 'address'>;

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
