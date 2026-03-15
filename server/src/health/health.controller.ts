import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('api/health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Liveness probe - checks if the service is running
   * Used by Kubernetes to determine if the pod should be restarted
   */
  @Get('liveness')
  liveness() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  /**
   * Readiness probe - checks if the service is ready to accept traffic
   * Used by Kubernetes to determine if the pod should receive traffic
   * Always returns 200 so traffic can flow; status "degraded" in body for monitoring
   */
  @Get('readiness')
  async readiness() {
    const checks: Record<string, boolean> = {
      database: await this.prisma.isHealthy(),
    };

    const allHealthy = Object.values(checks).every(Boolean);

    return {
      status: allHealthy ? 'ok' : 'degraded',
      checks,
      timestamp: new Date().toISOString(),
    };
  }
}
