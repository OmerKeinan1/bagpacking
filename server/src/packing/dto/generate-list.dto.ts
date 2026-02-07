import { IsArray, IsOptional, IsString, MaxLength, Matches, IsIn, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateListDto {
  @ApiProperty({
    description: 'Gender of the traveler',
    enum: ['male', 'female', 'other'],
    example: 'male',
  })
  @IsString()
  @IsIn(['male', 'female', 'other'])
  gender: string;

  @ApiProperty({
    description: 'Age of the traveler',
    minimum: 1,
    maximum: 120,
    example: 30,
  })
  @IsNumber()
  @Min(1)
  @Max(120)
  age: number;

  @ApiProperty({
    description: 'Type of packing style',
    enum: ['backpack', 'hikingpack', 'suitcase', 'trolley'],
    example: 'backpack',
  })
  @IsString()
  @IsIn(['backpack', 'hikingpack', 'suitcase', 'trolley'])
  packingStyle: string;

  @ApiProperty({
    description: 'List of destination locations',
    type: [String],
    example: ['Paris', 'London'],
  })
  @IsArray()
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  destination: string[];

  @ApiProperty({
    description: 'Trip start date in YYYY-MM-DD format',
    example: '2024-06-15',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$',
  })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'startDate must be in YYYY-MM-DD format',
  })
  startDate: string;

  @ApiProperty({
    description: 'Trip end date in YYYY-MM-DD format',
    example: '2024-06-22',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$',
  })
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'endDate must be in YYYY-MM-DD format',
  })
  endDate: string;

  @ApiProperty({
    description: 'List of activities planned for the trip',
    type: [String],
    required: false,
    example: ['hiking', 'swimming', 'dining'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  activities?: string[];

  @ApiProperty({
    description: 'Custom notes or special requirements',
    required: false,
    maxLength: 500,
    example: 'Need items for cold weather',
  })
  @IsString()
  @MaxLength(500)
  @IsOptional()
  customNotes?: string;

  @ApiProperty({
    description: 'Locale for generated content',
    enum: ['en', 'he'],
    required: false,
    example: 'en',
  })
  @IsString()
  @IsIn(['en', 'he'])
  @IsOptional()
  locale?: string;
}
