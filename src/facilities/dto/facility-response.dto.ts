import { ApiProperty } from '@nestjs/swagger';
import {
  Facility,
  FacilitySummary,
  GeoLocation,
  PaginatedResult,
} from '../interfaces/facility.interface';

export class GeoLocationDto implements GeoLocation {
  @ApiProperty({ example: -33.8703 })
  latitude: number;

  @ApiProperty({ example: 151.208 })
  longitude: number;
}

export class FacilitySummaryDto implements FacilitySummary {
  @ApiProperty({ example: 'facility-001' })
  id: string;

  @ApiProperty({ example: 'City Fitness Central' })
  name: string;

  @ApiProperty({ example: '123 Market St, Sydney, NSW 2000' })
  address: string;
}

export class FacilityDto extends FacilitySummaryDto implements Facility {
  @ApiProperty({ type: GeoLocationDto })
  location: GeoLocationDto;

  @ApiProperty({
    type: [String],
    description: 'Amenities offered',
    example: ['Pool', 'Sauna', '24/7 Access'],
  })
  facilities: string[];
}

class PaginationMetaDto {
  @ApiProperty({ example: 1 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 1 })
  totalPages: number;
}

export class PaginatedFacilitiesDto implements PaginatedResult<FacilitySummaryDto> {
  @ApiProperty({ type: [FacilitySummaryDto] })
  data: FacilitySummaryDto[];

  @ApiProperty({ type: PaginationMetaDto })
  meta: PaginationMetaDto;
}
