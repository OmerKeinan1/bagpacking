import { Module } from '@nestjs/common';
import { VertexAiService } from './vertex-ai.service';
import { InputSanitizerService } from './input-sanitizer.service';

@Module({
  providers: [VertexAiService, InputSanitizerService],
  exports: [VertexAiService, InputSanitizerService],
})
export class AiModule {}
