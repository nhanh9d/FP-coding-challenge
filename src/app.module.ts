import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FacilitiesModule } from './facilities/facilities.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), FacilitiesModule],
})
export class AppModule {}
