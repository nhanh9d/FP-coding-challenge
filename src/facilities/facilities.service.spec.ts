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

const ids = (result: { id: string }[]): string[] => result.map((f) => f.id);

describe('FacilitiesService', () => {
  let service: FacilitiesService;

  beforeEach(() => {
    service = createService();
  });

  describe('search by name', () => {
    it('matches a partial word as a prefix ("City" -> "City Fitness Central")', () => {
      expect(service.search({ search: 'City' })).toEqual([
        { id: 'f1', name: 'City Fitness Central', address: 'f1 address' },
      ]);
    });

    it('is case-insensitive and matches prefixes of any word in the name', () => {
      expect(ids(service.search({ search: 'cent' }))).toEqual(['f1', 'f3']);
    });

    it('treats "fit" as a prefix of both "Fitness" and "Fitzroy"', () => {
      expect(ids(service.search({ search: 'FIT' }))).toEqual([
        'f1',
        'f3',
        'f4',
      ]);
    });

    it('requires every query word to match (AND semantics)', () => {
      expect(ids(service.search({ search: 'central fit' }))).toEqual([
        'f1',
        'f3',
      ]);
      expect(ids(service.search({ search: 'melb central' }))).toEqual(['f3']);
      expect(ids(service.search({ search: 'city strength' }))).toEqual([]);
    });

    it('does not match substrings in the middle of a word', () => {
      expect(ids(service.search({ search: 'ness' }))).toEqual([]);
    });

    it('returns everything for a blank search', () => {
      expect(service.search({ search: '   ' })).toHaveLength(FIXTURE.length);
    });
  });

  describe('amenity filter', () => {
    it('matches facilities that have at least one requested amenity, case-insensitively', () => {
      expect(
        ids(service.search({ amenities: ['pool', 'Parking'] })),
      ).toEqual(['f1', 'f3', 'f4', 'f5']);
    });

    it('combines with name search using AND', () => {
      expect(
        ids(
          service.search({ search: 'strength', amenities: ['Parking'] }),
        ),
      ).toEqual(['f4']);
    });

    it('returns nothing for an unknown amenity', () => {
      expect(service.search({ amenities: ['Helipad'] })).toEqual([]);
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
