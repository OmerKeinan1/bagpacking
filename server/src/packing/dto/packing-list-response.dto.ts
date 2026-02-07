import { ApiProperty } from '@nestjs/swagger';

export class PackingItem {
  @ApiProperty({
    description: 'Unique identifier for the packing item',
    example: 'item_123',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the packing item',
    example: 'T-shirt',
  })
  name: string;

  @ApiProperty({
    description: 'Category of the item',
    example: 'Clothing',
  })
  category: string;

  @ApiProperty({
    description: 'Whether the item is essential',
    example: true,
  })
  essential: boolean;

  @ApiProperty({
    description: 'Quantity of the item',
    required: false,
    example: 3,
  })
  quantity?: number;

  @ApiProperty({
    description: 'Emoji icon for the item',
    required: false,
    example: '👕',
  })
  emoji?: string;
}

export class PreFlightTaskItem {
  @ApiProperty({
    description: 'Unique identifier for the task',
    example: 'task_123',
  })
  id: string;

  @ApiProperty({
    description: 'Name of the pre-flight task',
    example: 'Check passport validity',
  })
  name: string;

  @ApiProperty({
    description: 'Detailed description of the task',
    example: 'Ensure your passport is valid for at least 6 months',
  })
  description: string;
}

export class PackingCategory {
  @ApiProperty({
    description: 'Category name',
    example: 'Clothing',
  })
  category: string;

  @ApiProperty({
    description: 'List of items in this category',
    type: [PackingItem],
  })
  items: PackingItem[];
}

export class PackingListResponse {
  @ApiProperty({
    description: 'List of pre-flight tasks',
    type: [PreFlightTaskItem],
  })
  preFlightTasks: PreFlightTaskItem[];

  @ApiProperty({
    description: 'Packing items grouped by category',
    type: [PackingCategory],
  })
  packingItems: PackingCategory[];
}
