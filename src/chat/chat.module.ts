import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { RagModule } from 'src/rag/rag.module';
import { CalendlyModule } from 'src/calendly/calendly.module';
import { SchedulingModule } from 'src/scheduling/scheduling.module';

@Module({
  imports: [RagModule, CalendlyModule, SchedulingModule],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
