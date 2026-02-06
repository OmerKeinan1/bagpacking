import { IsArray, IsOptional, IsString, MaxLength, Matches, IsIn, IsNumber, Min, Max } from 'class-validator';

export class GenerateListDto {
  @IsString()
  @IsIn(['male', 'female', 'other'])
  gender: string;

  @IsNumber()
  @Min(1)
  @Max(120)
  age: number;

  @IsString()
  @IsIn(['backpack', 'hikingpack', 'suitcase', 'trolley'])
  packingStyle: string;

  @IsArray()
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  destination: string[];

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'startDate must be in YYYY-MM-DD format',
  })
  startDate: string;

  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'endDate must be in YYYY-MM-DD format',
  })
  endDate: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  activities?: string[];

  @IsString()
  @MaxLength(500)
  @IsOptional()
  customNotes?: string;

  @IsString()
  @IsIn(['en', 'he'])
  @IsOptional()
  locale?: string;
}
