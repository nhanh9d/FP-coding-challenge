import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AuthModule } from '../auth/auth.module';
import { FacilitiesController } from './facilities.controller';
import {
  DEFAULT_FACILITIES_DATA_PATH,
  FACILITIES_DATA_PATH,
  FacilitiesRepository,
} from './facilities.repository';
import { FacilitiesService } from './facilities.service';

@Module({
  imports: [AuthModule],
  controllers: [FacilitiesController],
  providers: [
    {
      provide: FACILITIES_DATA_PATH,
      inject: [ConfigService],
      useFactory: (config: ConfigService): string =>
        config.get<string>(FACILITIES_DATA_PATH) ??
        DEFAULT_FACILITIES_DATA_PATH,
    },
    FacilitiesRepository,
    FacilitiesService,
  ],
})
export class FacilitiesModule {}
