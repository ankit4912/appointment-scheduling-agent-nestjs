import { Module } from '@nestjs/common';
import { AgentService } from './agent.service';
import { AgentController } from './agent.controller';
import { RagModule } from 'src/rag/rag.module';
import { CalendlyModule } from 'src/calendly/calendly.module';
import { SchedulingModule } from 'src/scheduling/scheduling.module';

@Module({
  imports: [RagModule, CalendlyModule, SchedulingModule],
  controllers: [AgentController],
  providers: [AgentService],
})
export class AgentModule {}
