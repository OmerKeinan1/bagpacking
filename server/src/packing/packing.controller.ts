import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { PackingService } from './packing.service';
import { GenerateListDto, PackingListResponse } from './dto';

@ApiTags('packing')
@Controller('api')
export class PackingController {
  constructor(private readonly packingService: PackingService) {}

  @Get('templates')
  @ApiOperation({ summary: 'Get packing templates' })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns list of packing templates from database',
  })
  async getTemplates() {
    return this.packingService.getTemplates();
  }

  @Post('generate')
  @ApiOperation({ summary: 'Generate a personalized packing list' })
  @ApiBody({ type: GenerateListDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Packing list generated successfully',
    type: PackingListResponse,
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 429, description: 'Rate limit exceeded' })
  async generateList(@Body() dto: GenerateListDto): Promise<PackingListResponse> {
    return this.packingService.generateList(dto);
  }
}
