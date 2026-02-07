import { Injectable, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { VertexAiService } from '../ai/vertex-ai.service';
import { GenerateListDto, PackingListResponse, PackingItem } from './dto';

@Injectable()
export class PackingService {
  private readonly logger = new Logger(PackingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiService: VertexAiService,
  ) {}

  async getTemplates() {
    return this.prisma.template.findMany();
  }

  async generateList(dto: GenerateListDto): Promise<PackingListResponse> {
    // Calculate trip duration
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    const durationDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // Let AI generate the complete packing list
    const destinationsString = dto.destination.join(', ');
    const aiResult = await this.aiService.generatePackingList(
      dto.gender,
      dto.age,
      dto.packingStyle,
      destinationsString,
      dto.startDate,
      dto.endDate,
      durationDays,
      dto.activities || [],
      dto.customNotes || '',
      dto.locale || 'en',
    );

    // Build response from AI items
    const packingItemsMap = new Map<string, PackingItem[]>();

    for (const aiItem of aiResult.items) {
      const categoryName = aiItem.category || 'Other';
      if (!packingItemsMap.has(categoryName)) {
        packingItemsMap.set(categoryName, []);
      }
      packingItemsMap.get(categoryName)!.push({
        id: uuidv4(),
        name: aiItem.name,
        category: categoryName,
        essential: aiItem.essential,
        quantity: aiItem.quantity || 1,
        emoji: aiItem.emoji,
      });
    }

    // Sort categories by predefined order
    const categoryOrder: Record<string, number> = {
      'Clothing': 1,
      'Toiletries': 2,
      'Electronics': 3,
      'Documents': 4,
      'Medications': 5,
      'Accessories': 6,
      'Entertainment': 7,
      'Other': 8,
    };

    const sortedCategories = Array.from(packingItemsMap.entries()).sort((a, b) => {
      const orderA = categoryOrder[a[0]] ?? 999;
      const orderB = categoryOrder[b[0]] ?? 999;
      return orderA - orderB;
    });

    this.logger.log(`Generated packing list with ${aiResult.items.length} items for ${durationDays}-day trip to ${destinationsString}`);

    return {
      preFlightTasks: [],
      packingItems: sortedCategories.map(([category, items]) => ({
        category,
        items,
      })),
    };
  }
}
