import { Injectable, NotFoundException } from '@nestjs/common';
import { MAX_PAGE_LIMIT } from './dto/search-facilities.dto';
import { FacilitiesRepository } from './facilities.repository';
import {
  Facility,
  FacilitySummary,
  PaginatedResult,
} from './interfaces/facility.interface';

export interface FacilitySearchQuery {
  search?: string;
  amenities?: string[];
  page: number;
  limit: number;
}

const tokenize = (text: string): string[] =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/**
 * In-memory search index built once at startup.
 *
 * Facilities are referred to by their position (ordinal) in the dataset so results
 * keep a stable order. Name search uses a sorted array of unique lowercase name words
 * plus a word -> ordinals map: a query word is resolved with a binary search for the
 * range of words it prefixes, so lookup cost is O(log W + matches) rather than a scan
 * of every facility.
 */
@Injectable()
export class FacilitiesService {
  private readonly facilities: readonly Facility[];
  private readonly ordinalById = new Map<string, number>();
  private readonly sortedWords: string[];
  private readonly ordinalsByWord = new Map<string, Set<number>>();
  private readonly ordinalsByAmenity = new Map<string, Set<number>>();

  constructor(repository: FacilitiesRepository) {
    this.facilities = repository.findAll();

    this.facilities.forEach((facility, ordinal) => {
      this.ordinalById.set(facility.id, ordinal);
      for (const word of tokenize(facility.name)) {
        addToIndex(this.ordinalsByWord, word, ordinal);
      }
      for (const amenity of facility.facilities) {
        addToIndex(this.ordinalsByAmenity, amenity.toLowerCase(), ordinal);
      }
    });

    this.sortedWords = [...this.ordinalsByWord.keys()].sort();
  }

  search(query: FacilitySearchQuery): PaginatedResult<FacilitySummary> {
    const limit = Math.min(query.limit, MAX_PAGE_LIMIT);
    const page = query.page;

    const filters: Set<number>[] = [];
    for (const word of tokenize(query.search ?? '')) {
      filters.push(this.matchNamePrefix(word));
    }
    if (query.amenities?.length) {
      filters.push(this.matchAnyAmenity(query.amenities));
    }

    const ordinals = filters.length
      ? [...intersect(filters)].sort((a, b) => a - b)
      : null;
    const total = ordinals ? ordinals.length : this.facilities.length;

    const start = (page - 1) * limit;
    const pageOrdinals = ordinals
      ? ordinals.slice(start, start + limit)
      : range(start, Math.min(start + limit, total));

    return {
      data: pageOrdinals.map((ordinal) => toSummary(this.facilities[ordinal])),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  findById(id: string): Facility {
    const ordinal = this.ordinalById.get(id);
    if (ordinal === undefined) {
      throw new NotFoundException(`Facility "${id}" not found`);
    }
    return this.facilities[ordinal];
  }

  private matchNamePrefix(prefix: string): Set<number> {
    const matches = new Set<number>();
    for (
      let i = lowerBound(this.sortedWords, prefix);
      i < this.sortedWords.length;
      i++
    ) {
      const word = this.sortedWords[i];
      if (!word.startsWith(prefix)) break;
      for (const ordinal of this.ordinalsByWord.get(word)!)
        matches.add(ordinal);
    }
    return matches;
  }

  /** OR semantics: a facility matches if it offers at least one requested amenity. */
  private matchAnyAmenity(amenities: string[]): Set<number> {
    const matches = new Set<number>();
    for (const amenity of amenities) {
      const ordinals = this.ordinalsByAmenity.get(amenity.toLowerCase());
      ordinals?.forEach((ordinal) => matches.add(ordinal));
    }
    return matches;
  }
}

function addToIndex(
  index: Map<string, Set<number>>,
  key: string,
  ordinal: number,
): void {
  let ordinals = index.get(key);
  if (!ordinals) {
    ordinals = new Set();
    index.set(key, ordinals);
  }
  ordinals.add(ordinal);
}

function lowerBound(sorted: string[], target: string): number {
  let lo = 0;
  let hi = sorted.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (sorted[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function intersect(sets: Set<number>[]): Set<number> {
  const [smallest, ...rest] = [...sets].sort((a, b) => a.size - b.size);
  const result = new Set<number>();
  for (const value of smallest) {
    if (rest.every((set) => set.has(value))) result.add(value);
  }
  return result;
}

function range(start: number, end: number): number[] {
  return end > start
    ? Array.from({ length: end - start }, (_, i) => start + i)
    : [];
}

function toSummary({ id, name, address }: Facility): FacilitySummary {
  return { id, name, address };
}
