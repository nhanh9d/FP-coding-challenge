import { Inject, Injectable, Logger } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Facility } from './interfaces/facility.interface';

export const FACILITIES_DATA_PATH = 'FACILITIES_DATA_PATH';

/** Two levels up from here (src/facilities or dist/facilities) is always the project root. */
export const DEFAULT_FACILITIES_DATA_PATH = join(
  __dirname,
  '..',
  '..',
  'assets',
  'facilities.json',
);

/** Loads the static dataset once at startup. Swap for a DB-backed source in production. */
@Injectable()
export class FacilitiesRepository {
  private readonly logger = new Logger(FacilitiesRepository.name);
  private readonly facilities: readonly Facility[];

  constructor(@Inject(FACILITIES_DATA_PATH) dataPath: string) {
    this.facilities = JSON.parse(readFileSync(dataPath, 'utf8')) as Facility[];
    this.logger.log(
      `Loaded ${this.facilities.length} facilities from ${dataPath}`,
    );
  }

  findAll(): readonly Facility[] {
    return this.facilities;
  }
}
