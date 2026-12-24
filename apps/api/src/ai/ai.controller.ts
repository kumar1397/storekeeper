import { Controller, Get } from '@nestjs/common';
import { GeminiService } from './gemini.service';

@Controller('ai')
export class AiController {
  constructor(private readonly geminiService: GeminiService) {}

  @Get('test')
  async testGemini() {
    const response = await this.geminiService.testConnection();

    return {
      success: true,
      message: response,
    };
  }
}