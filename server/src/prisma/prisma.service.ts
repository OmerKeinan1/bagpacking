import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'info' },
        { emit: 'stdout', level: 'warn' },
        { emit: 'stdout', level: 'error' },
      ],
    });
  }

  async onModuleInit() {
    // Retry connection with backoff to handle Cloud SQL Proxy startup delay
    const maxRetries = 10;
    const retryDelayMs = 2000;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await this.$connect();
        this.logger.log(`Prisma connected to database (attempt ${attempt}/${maxRetries})`);
        return; // Success, exit
      } catch (error) {
        if (attempt < maxRetries) {
          this.logger.warn(
            `Database connection attempt ${attempt}/${maxRetries} failed, retrying in ${retryDelayMs}ms...`,
            error instanceof Error ? error.message : error,
          );
          await new Promise(resolve => setTimeout(resolve, retryDelayMs));
        } else {
          this.logger.error(
            'Failed to connect to database after all retries - server will start in degraded mode',
            error instanceof Error ? error.message : error,
          );
        }
      }
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Prisma disconnected from database');
  }

  async isHealthy(): Promise<boolean> {
    try {
      await this.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}
