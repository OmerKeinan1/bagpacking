import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, Min, validateSync } from 'class-validator';

enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

class EnvironmentVariables {
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @Min(1)
  PORT: number = 3001;

  @IsString()
  DATABASE_URL: string;

  @IsString()
  @IsOptional()
  VERTEX_AI_PROJECT?: string;

  @IsString()
  @IsOptional()
  VERTEX_AI_LOCATION?: string;

  @IsString()
  @IsOptional()
  VERTEX_AI_MODEL?: string;

  @IsString()
  CORS_ORIGINS: string = 'http://localhost:3000';

  @IsNumber()
  @IsOptional()
  RATE_LIMIT_TTL?: number = 60;

  @IsNumber()
  @IsOptional()
  RATE_LIMIT_MAX?: number = 100;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(
      `Environment validation failed:\n${errors.map((e) => Object.values(e.constraints || {}).join(', ')).join('\n')}`,
    );
  }
  return validatedConfig;
}
