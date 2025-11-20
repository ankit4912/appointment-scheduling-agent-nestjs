import { Module } from '@nestjs/common';
import { SchedulingService } from './scheduling.service';
import { CalendlyModule } from 'src/calendly/calendly.module';

@Module({
  imports: [CalendlyModule],
  providers: [SchedulingService],
  exports: [SchedulingService],
})
export class SchedulingModule {}
