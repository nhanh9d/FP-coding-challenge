import { Controller, Get, Query } from '@nestjs/common';
import { SearchFacilitiesDto } from './dto/search-facilities.dto';
import { FacilitiesService } from './facilities.service';
import { FacilitySummary } from './interfaces/facility.interface';

@Controller('facilities')
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  @Get()
  search(@Query() query: SearchFacilitiesDto): FacilitySummary[] {
    return this.facilitiesService.search(query);
  }
}
