import { Controller, Get, Patch, Post, Param, Query } from '@nestjs/common';

import { IncidentsService } from './incidents.service';

@Controller('incidents')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Get()
  findAll(
    @Query('status') status?: string,
    @Query('severity') severity?: string,
    @Query('type') type?: string,
  ) {
    return this.incidentsService.findAll({
      status,
      severity,
      type,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.incidentsService.findOne(id);
  }

  @Patch(':id/resolve')
  resolve(@Param('id') id: string) {
    return this.incidentsService.resolve(id);
  }

  @Post(':id/retry')
  retry(@Param('id') id: string) {
    return this.incidentsService.retry(id);
  }

  @Get(':id/analyze')
  async analyze(@Param('id') id: string) {
    return this.incidentsService.analyze(id);
  }

  @Post(':id/ai-recover')
  async analyzeAndRecover(@Param('id') id: string) {
    return this.incidentsService.analyzeAndRecover(id);
  }
}
