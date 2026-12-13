import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { BearerAuthGuard } from '../auth/bearer-auth.guard';
import { SearchFacilitiesDto } from './dto/search-facilities.dto';
import { FacilitiesService } from './facilities.service';
import { FacilitySummary } from './interfaces/facility.interface';

@Controller('facilities')
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  @UseGuards(BearerAuthGuard)
  @Get()
  search(@Query() query: SearchFacilitiesDto): FacilitySummary[] {
    return this.facilitiesService.search(query);
  }
}
