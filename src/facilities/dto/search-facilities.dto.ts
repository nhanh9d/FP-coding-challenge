import { IsOptional, IsString, MaxLength } from 'class-validator';

export class SearchFacilitiesDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
