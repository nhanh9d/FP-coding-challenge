import { NotFoundException } from '@nestjs/common';
import { FacilitiesRepository } from './facilities.repository';
import { FacilitiesService } from './facilities.service';
import { Facility } from './interfaces/facility.interface';

const facility = (
  id: string,
  name: string,
  amenities: string[] = [],
): Facility => ({
  id,
  name,
  address: `${id} address`,
  location: { latitude: 0, longitude: 0 },
  facilities: amenities,
});

const FIXTURE: Facility[] = [
  facility('f1', 'City Fitness Central', ['Pool', 'Sauna']),
  facility('f2', 'Suburban Strength & Co', ['Free Weights']),
  facility('f3', 'Melbourne Central Fitness', ['Sauna', 'Parking']),
  facility('f4', 'Fitzroy Strength Lab', ['Parking']),
  facility('f5', 'Harbour View Wellness', ['Pool']),
];

const createService = (data: Facility[] = FIXTURE): FacilitiesService =>
  new FacilitiesService({
    findAll: () => data,
  } as unknown as FacilitiesRepository);

const ids = (result: { data: { id: string }[] }): string[] =>
  result.data.map((f) => f.id);

describe('FacilitiesService', () => {
  let service: FacilitiesService;

  beforeEach(() => {
    service = createService();
  });

  describe('search by name', () => {
    it('matches a partial word as a prefix ("City" -> "City Fitness Central")', () => {
      const result = service.search({ search: 'City', page: 1, limit: 20 });
      expect(result.data).toEqual([
        { id: 'f1', name: 'City Fitness Central', address: 'f1 address' },
      ]);
    });

    it('is case-insensitive and matches prefixes of any word in the name', () => {
      expect(
        ids(service.search({ search: 'cent', page: 1, limit: 20 })),
      ).toEqual(['f1', 'f3']);
    });

    it('treats "fit" as a prefix of both "Fitness" and "Fitzroy"', () => {
      expect(
        ids(service.search({ search: 'FIT', page: 1, limit: 20 })),
      ).toEqual(['f1', 'f3', 'f4']);
    });

    it('requires every query word to match (AND semantics)', () => {
      expect(
        ids(service.search({ search: 'central fit', page: 1, limit: 20 })),
      ).toEqual(['f1', 'f3']);
      expect(
        ids(service.search({ search: 'melb central', page: 1, limit: 20 })),
      ).toEqual(['f3']);
      expect(
        ids(service.search({ search: 'city strength', page: 1, limit: 20 })),
      ).toEqual([]);
    });

    it('does not match substrings in the middle of a word', () => {
      expect(
        ids(service.search({ search: 'ness', page: 1, limit: 20 })),
      ).toEqual([]);
    });

    it('returns everything for a blank search', () => {
      const result = service.search({ search: '   ', page: 1, limit: 20 });
      expect(result.meta.total).toBe(FIXTURE.length);
    });
  });

  describe('amenity filter', () => {
    it('matches facilities that have at least one requested amenity, case-insensitively', () => {
      expect(
        ids(
          service.search({
            amenities: ['pool', 'Parking'],
            page: 1,
            limit: 20,
          }),
        ),
      ).toEqual(['f1', 'f3', 'f4', 'f5']);
    });

    it('combines with name search using AND', () => {
      expect(
        ids(
          service.search({
            search: 'strength',
            amenities: ['Parking'],
            page: 1,
            limit: 20,
          }),
        ),
      ).toEqual(['f4']);
    });

    it('returns nothing for an unknown amenity', () => {
      expect(
        service.search({ amenities: ['Helipad'], page: 1, limit: 20 }).meta
          .total,
      ).toBe(0);
    });
  });

  describe('pagination', () => {
    it('slices results and reports meta', () => {
      const result = service.search({ page: 2, limit: 2 });
      expect(ids(result)).toEqual(['f3', 'f4']);
      expect(result.meta).toEqual({
        total: 5,
        page: 2,
        limit: 2,
        totalPages: 3,
      });
    });

    it('returns a partial last page', () => {
      expect(ids(service.search({ page: 3, limit: 2 }))).toEqual(['f5']);
    });

    it('returns an empty page beyond the last page', () => {
      const result = service.search({ page: 10, limit: 2 });
      expect(result.data).toEqual([]);
      expect(result.meta.total).toBe(5);
    });

    it('paginates filtered results', () => {
      const result = service.search({ search: 'fit', page: 2, limit: 2 });
      expect(ids(result)).toEqual(['f4']);
      expect(result.meta).toEqual({
        total: 3,
        page: 2,
        limit: 2,
        totalPages: 2,
      });
    });

    it('caps limit at 100', () => {
      const many = Array.from({ length: 150 }, (_, i) =>
        facility(`id-${i}`, `Gym ${i}`),
      );
      const result = createService(many).search({ page: 1, limit: 500 });
      expect(result.data).toHaveLength(100);
      expect(result.meta).toEqual({
        total: 150,
        page: 1,
        limit: 100,
        totalPages: 2,
      });
    });
  });

  describe('findById', () => {
    it('returns full facility details', () => {
      expect(service.findById('f3')).toEqual(FIXTURE[2]);
    });

    it('throws NotFoundException for an unknown id', () => {
      expect(() => service.findById('missing')).toThrow(NotFoundException);
    });
  });
});
