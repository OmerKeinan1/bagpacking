import { Controller, Get, Post, Body } from '@nestjs/common';
import { PackingService } from './packing.service';
import { GenerateListDto, PackingListResponse } from './dto';

@Controller('api')
export class PackingController {
  constructor(private readonly packingService: PackingService) {}

  @Get('templates')
  async getTemplates() {
    return this.packingService.getTemplates();
  }

  @Post('generate')
  async generateList(@Body() dto: GenerateListDto): Promise<PackingListResponse> {
    return this.packingService.generateList(dto);
  }
}
