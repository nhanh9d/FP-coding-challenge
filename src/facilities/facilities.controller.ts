import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { BearerAuthGuard } from '../auth/bearer-auth.guard';
import {
  FacilityDto,
  PaginatedFacilitiesDto,
} from './dto/facility-response.dto';
import { SearchFacilitiesDto } from './dto/search-facilities.dto';
import { FacilitiesService } from './facilities.service';

@ApiTags('facilities')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Missing or invalid bearer token' })
@Controller('facilities')
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  @UseGuards(BearerAuthGuard)
  @Get()
  @ApiOperation({
    summary: 'Search facilities by name and/or amenities (paginated)',
  })
  @ApiOkResponse({ type: PaginatedFacilitiesDto })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  search(@Query() query: SearchFacilitiesDto): PaginatedFacilitiesDto {
    return this.facilitiesService.search(query);
  }

  @UseGuards(BearerAuthGuard)
  @Get(':id')
  @ApiOperation({ summary: 'Get full details for a facility' })
  @ApiOkResponse({ type: FacilityDto })
  @ApiNotFoundResponse({ description: 'Facility not found' })
  findOne(@Param('id') id: string): FacilityDto {
    return this.facilitiesService.findById(id);
  }
}
