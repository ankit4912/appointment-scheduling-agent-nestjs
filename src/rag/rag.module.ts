import { Module } from '@nestjs/common';
import { RagService } from './rag.service';

@Module({
  exports: [RagService],
  providers: [RagService],
})
export class RagModule {}
