import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { BearerAuthGuard } from '../auth/bearer-auth.guard';
import { SearchFacilitiesDto } from './dto/search-facilities.dto';
import { FacilitiesService } from './facilities.service';
import {
  Facility,
  FacilitySummary,
  PaginatedResult,
} from './interfaces/facility.interface';

@Controller('facilities')
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  @UseGuards(BearerAuthGuard)
  @Get()
  search(
    @Query() query: SearchFacilitiesDto,
  ): PaginatedResult<FacilitySummary> {
    return this.facilitiesService.search(query);
  }

  @UseGuards(BearerAuthGuard)
  @Get(':id')
  findOne(@Param('id') id: string): Facility {
    return this.facilitiesService.findById(id);
  }
}
